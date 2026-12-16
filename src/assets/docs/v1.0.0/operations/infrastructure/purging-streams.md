---
title: Purging Streams
pageType: guide
version: 1.0.0
category: Infrastructure
order: 9
description: >-
  Remove durable streams that should never have existed from one service's
  store: events, perspective rows and bookkeeping, in audited batches, with a
  dry run first, and keep them purged
tags: >-
  operations, purge, streams, cleanup, orphaned streams, audit, dry run, cli,
  IStreamPurger
codeReferences:
  - src/Whizbang.Core/Messaging/IStreamPurger.cs
  - src/Whizbang.Data.Postgres/PostgresStreamPurger.cs
  - src/Whizbang.Data.Postgres/Migrations/180_StreamPurge.sql
  - src/Whizbang.Data.Postgres/Migrations/260_StreamLifecycleLedger.sql
  - src/Whizbang.Core/Messaging/CollectiveStreamRetainedException.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveStreamRetention.cs
  - src/Whizbang.Data.Postgres/Migrations/1360_ACollectiveStreamKeepsItsHistoryWhileStampsNeedIt.sql
  - tools/Whizbang.CLI/Program.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Operations/StreamPurgeTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperStreamPurgeTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/StreamPurgeRequestTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveRetentionGateTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CollectiveStreamRetainedExceptionTests.cs
---

# Purging Streams

Whizbang destroys data on its own schedule: ephemeral events once consumed, rows past their TTL, history closed at a period boundary. None of those removes a **durable stream that should never have existed**, for example:

- events received for an entity the origin service does not have;
- the leftovers of a dead-letter batch replayed the wrong way, which created streams with fresh ids and no tenant.

Cleaning those up by hand means SQL across the event store, every perspective's rows, perspective work and cursors, snapshots and deduplication entries, and it is easy to leave them inconsistent. The stream purge does it in one supported step, for an explicit list of stream ids, from one service's store.

## What a purge removes

Everything keyed by the listed streams, in one transaction per batch:

| Area | Tables |
|---|---|
| Events | `wh_event_store`, `wh_event_body`, `wh_event_archive`, `wh_event_destruction_hold`, `wh_lifecycle_completions`, and the stream's [lifecycle ledger](../../fundamentals/events/stream-end-of-life.md#the-stream-lifecycle-ledger) row (`wh_stream_lifecycle`): a purged stream is gone, so no end-of-life sweep is left a row to act on |
| Perspectives | every registered perspective table's row for the stream, `wh_perspective_events`, `wh_perspective_cursors`, `wh_perspective_snapshots`, `wh_perspective_applied`, `wh_perspective_row_hold`, `wh_row_eviction_journal`, `wh_apply_fold_watermarks` |
| Messaging | `wh_outbox`, `wh_inbox`, `wh_inbox_state`, `wh_message_deduplication` (the stream's events and inbox messages), `wh_active_streams` |
| Collectives | the [stamps](../../fundamentals/messaging/collective-events.md#stamp-retention) of the records it removes, hot and archived (`wh_collective_stamps`, `wh_collective_stamps_archive`, reported as `wh_collective_stamps`) |
| Integrity | `wh_integrity_ledger`. The stream's `wh_stream_digests` buckets are kept, with their whole digest carried, and the epochs record what was removed, so the purge refolds nothing and bumps no generation; the buckets and the purge marker are the stream's tombstone, and a redelivered event of a purged stream is refused at the inbox ([cuts carry their digest](../../resilience/stream-integrity#cuts-carry-their-digest), #2363). The `wh_stream_digests` row of the result reports 0 |

Dead letters are left alone: maintenance settles a dead letter whose stream no longer exists.

A stream archived to Azure Blob Storage also loses its archive manifest rows (`wh_archive_manifest`, by cascade from the lifecycle row; the purge report does not count them), and its archive objects are queued for deletion in the same transaction; the Azure Blob archive store's maintenance step deletes them from storage. See [Purging a stream archived to blob](../../fundamentals/events/archive-store.md#purging-a-stream-archived-to-blob).

Then, so the purge holds:

- **Every purged stream is marked purged for every perspective** (`wh_stream_purge_markers`, perspective `*`). A later event on it is skipped by every perspective instead of recreating a row; see [Purge stays purged](../../fundamentals/perspectives/perspectives-with-actions.md#purge-stays-purged). Only an Apply that returns `Resurrect` brings a row back.
- **Each committed batch is audited** in `wh_stream_purge_audit`: the purge id, the batch, who asked, why, when, the stream ids, and the rows removed per table.

Deleting a stream's deduplication entries means a message of that stream delivered again is processed again. Stop whatever produces messages for the streams before you purge them.

## Collective streams {#collective-streams}

{verified: CollectiveRetentionGateTests.APurge_WithLiveStampsOrOpenAbsences_IsRefusedAsync, CollectiveRetentionGateTests.AForcedPurge_RecordsALossReport_AndPurgesAsync, CollectiveRetentionGateTests.AForcedDryRun_CountsTheLosses_AndRecordsNothingAsync, CollectiveStreamRetainedExceptionTests.TheRefusal_NamesEachApply_WhyItNeedsTheStream_AndHowToForceItAsync, CollectiveStampingRetentionTests.H21_CollectiveStreamPurgeWithLiveStamps_IsRefused_AndADeletedArchiveIsReportedAsync}

A [collective event](../../fundamentals/messaging/collective-events.md)'s stream holds the setters a replay folds into
every record the collective reached. So the purge first asks, for all its streams, whether an apply of a collective
stored on them still needs the payload: it holds a stamp, it is stamped and unfinished, or a record away from its table
awaits it ([a collective stream keeps its history](../../fundamentals/messaging/collective-events.md#a-collective-stream-keeps-its-history)).

- **Refused** (the default): before any batch runs, the purge throws
  [`CollectiveStreamRetainedException`](../diagnostics/error-reference.md#collective-stream-retained), whose
  `Dependents` name each apply, its stream and why it still needs it. Nothing is purged, one warning is logged, and
  `whizbang.collective.stream_purge_refused` counts it. A dry run is refused the same way, so the dry run tells you
  first, and is not counted.
- **Forced**: with `ForceCollectiveLoss = true`, each batch records a loss report first
  (`wh_collective_retention_losses`, one row per apply, and `payload_lost_at` on its apply record), counts the applies in
  `whizbang.collective.stream_purge_forced`, logs a warning naming the purge and the requester, and purges. The report's
  totals include `wh_collective_retention_losses`. A forced dry run counts the losses and records nothing.

```csharp{title="Forcing a purge past the collective gate" description="From CollectiveRetentionGateTests: the forced purge records the loss report and purges." framework="NET10" category="Operations" difficulty="ADVANCED" tags=["stream-purge", "collective-events", "ForceCollectiveLoss"] testFile="tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveRetentionGateTests.cs" testMethod="AForcedPurge_RecordsALossReport_AndPurgesAsync" tests=["CollectiveRetentionGateTests.AForcedPurge_RecordsALossReport_AndPurgesAsync"]}
var report = await purger.PurgeAsync(_request([stream]) with { ForceCollectiveLoss = true });
// report.Totals["wh_collective_retention_losses"] == 1
```

Force a purge only when losing the collective is the intent: every record it reached keeps its value live, but a
rewind or rebuild of one leaves the collective out, raises one error per collective naming it, and a rebuild ends
`CompletedWithRecordedLosses` ([a collective whose payload is gone](../../fundamentals/messaging/collective-events.md#a-collective-whose-payload-is-gone)).
Purging a stream whose records hold stamps (not a collective's own stream) needs no force: its stamps go with it.

## Run it from the CLI

Always look first. A dry run reports the rows per table that would go and changes nothing:

```bash{title="Dry run" description="Count what a purge would remove, change nothing" category="Operations" difficulty="BEGINNER" tags=["Operations", "Infrastructure", "Purge", "CLI"] tests=["StreamPurgeTests.DryRun_CountsWhatWouldGo_AndChangesNothingAsync"]}
whizbang streams purge \
  --connection "Host=...;Database=...;Username=..." \
  --schema public \
  --streams-file orphaned-streams.txt \
  --reason "created by a replay that minted fresh ids" \
  --dry-run
```

Then purge:

```bash{title="Purge" description="Remove the streams, audited, one transaction per batch" category="Operations" difficulty="BEGINNER" tags=["Operations", "Infrastructure", "Purge", "CLI"] tests=["StreamPurgeTests.Purge_RemovesEveryRowOfTheStreams_AndLeavesOthersAsync"]}
whizbang streams purge \
  --connection "Host=...;Database=...;Username=..." \
  --schema public \
  --streams-file orphaned-streams.txt \
  --reason "created by a replay that minted fresh ids" \
  --requested-by "ops-oncall"
```

| Option | Meaning |
|---|---|
| `--connection`, `-c` | The service's database |
| `--schema`, `-s` | The service's schema (default `public`) |
| `--stream <id>` | A stream to purge; repeat it for several |
| `--streams-file`, `-f` | A file of stream ids, one per line; `#` starts a comment |
| `--reason`, `-r` | Why, recorded in the audit (required) |
| `--requested-by`, `-u` | Who, recorded in the audit (default: the OS user) |
| `--dry-run` | Count, change nothing |
| `--batch-size`, `-b` | Streams per transaction (default 100) |
| `--purge-id`, `-p` | Resume an earlier purge: batches it committed are skipped |

The empty stream id is refused: it stands for "no stream", and purging it would reach every streamless row.

## Run it from a service

Both Postgres drivers register `IStreamPurger`. Inject it wherever an operator action lives, such as an admin endpoint:

```csharp{title="IStreamPurger" description="Purge streams from inside a service" category="Operations" difficulty="INTERMEDIATE" tags=["Operations", "Infrastructure", "Purge", "IStreamPurger"] tests=["StreamPurgeTests.Purge_RemovesEveryRowOfTheStreams_AndLeavesOthersAsync", "StreamPurgeRequestTests.Report_TotalsTheBatchesThatRan_AndFormatsThemAsync"]}
public sealed class PurgeEndpoint(IStreamPurger purger) {
  public async Task<string> PurgeAsync(IReadOnlyList<Guid> streamIds, string operatorName, string reason, bool dryRun) {
    var report = await purger.PurgeAsync(new StreamPurgeRequest {
      StreamIds = streamIds,
      RequestedBy = operatorName,
      Reason = reason,
      DryRun = dryRun,
    });
    return report.Format();   // rows per table, and any batch another instance already claimed
  }
}
```

## Only one instance runs a batch

Each batch takes the existing `PublishOnceAsync` claim (`wh_unique_emission_claims`) keyed by the purge id and the batch index, inside the batch's own transaction:

- a second instance running the same request finds the claim and skips the batch (the report shows it as not run);
- a crash rolls the claim back with the batch, so nothing is half done and nothing is left claimed;
- running the request again with the same `PurgeId` (`--purge-id`) skips the batches it committed and runs the rest.

```csharp{title="Resuming a purge" description="The same purge id skips what already committed" category="Operations" difficulty="INTERMEDIATE" tags=["Operations", "Infrastructure", "Purge"] tests=["StreamPurgeTests.Batches_AreClaimedOnce_AndARerunSkipsWhatCommittedAsync"]}
var request = new StreamPurgeRequest {
  StreamIds = streamIds, RequestedBy = "ops-oncall", Reason = "orphaned", BatchSize = 100,
};
var first = await purger.PurgeAsync(request);    // stopped partway: some batches committed
var resumed = await purger.PurgeAsync(request);  // the same PurgeId: committed batches are skipped
```

A dry run takes no claim.

## Afterwards

- A late event for a purged stream is skipped by every perspective and counted in `whizbang.perspective.purged_events_skipped`.
- The audit answers who removed what: `SELECT * FROM wh_stream_purge_audit WHERE purge_id = '...'`.
- A perspective that reads the stream's events keeps working: the events are gone from the store, so a rebuild never meets them, and the purge marker keeps a rebuild from recreating a row out of anything that arrives later.

## Refiling composite children {#refiling-composite-children}

A receiver once filed the children of a composite under a stream other than the one their producer stored them on, so
live apply folded each onto a row nobody reads (a ghost row) and the row the event is about never received it:

- a typed composite's children were filed under the composite's stream, whatever stream each child's `[StreamId]` named;
- the integrity re-delivery bundle named no stream at all, so every event it repaired was filed under the bundle
  envelope's own id, a random stream.

Receivers now file every child where its producer stored it (see [Stream identity](../../fundamentals/messaging/stream-identity.md)).
`IFanoutChildRefiler`, registered by both Postgres drivers, repairs what was stored before:

- a stored fan-out child whose payload names a stream is moved there, after that stream's tail, in producer order;
- a stored fan-out child whose payload names no stream and that sits on its composite's envelope id (the cause its
  lineage hop names) is moved onto its own id, where its producer stored it;
- its integrity digest, inbox and applied-ledger rows move with it; its pending perspective work, both streams'
  snapshots and any cursor naming it are dropped;
- composite streams the move leaves empty are purged with their ghost rows, in the same transaction.

```csharp{title="IFanoutChildRefiler" description="Refile misfiled composite children from inside a service" category="Operations" difficulty="INTERMEDIATE" tags=["Operations", "Infrastructure", "Purge", "IFanoutChildRefiler", "Composite events"] tests=["FanoutChildRefileSqlTests.Refile_MovesAChildToTheStreamItsPayloadNames_AfterThatStreamsTailAsync", "FanoutChildRefileSqlTests.Refile_ARedeliveredEventNamingNoStream_MovesOntoItsOwnIdAsync"]}
public sealed class RefileEndpoint(IFanoutChildRefiler refiler, IDispatcher dispatcher) {
  public async Task<string> RefileAsync(string operatorName, string reason, bool dryRun, string perspective) {
    var report = await refiler.RefileAsync(new FanoutChildRefileRequest {
      RequestedBy = operatorName,
      Reason = reason,
      DryRun = dryRun,      // a dry run does the whole repair and rolls it back, so its report is exact
    });
    if (!dryRun && report.StreamsToRebuild.Count > 0) {
      // The moved events reach their rows only through a rebuild of those streams.
      var rebuild = new RebuildPerspectiveCommand(
        PerspectiveNames: [perspective], Mode: RebuildMode.InPlace, IncludeStreamIds: [.. report.StreamsToRebuild]);
      foreach (var command in rebuild.SplitByStreams()) {   // a large selection is split across commands
        await dispatcher.SendAsync(command);
      }
    }
    return report.Format();
  }
}
```

Run a dry run first, then the repair, then the rebuild. It is safe to repeat: a child already on its own stream is left
alone. Migration 247 adds `wh_refile_events`, the function that moves the events.

A receiver that stored a stream's events out of its producer's order (before the receive-order fix) is repaired by a
different tool, which reorders events in place and rewinds the stream's perspectives itself: see
[re-sequencing received streams](resequencing-received-streams.md).

## Related

- [Re-sequencing received streams](resequencing-received-streams.md): the repair for received streams stored out of
  their origin's order
- [Perspectives with Actions: purge stays purged](../../fundamentals/perspectives/perspectives-with-actions.md#purge-stays-purged)
- [Migrations](migrations.md): migration 180 adds the purge function, the markers and the audit
- [Dead-letter recovery](../dead-letter-queue/recovery.md): the usual source of a replay worth cleaning up after

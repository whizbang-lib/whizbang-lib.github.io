---
title: Versioned Apply — Strict Cross-Pod Ordering
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Fundamentals
order: 5
description: >-
  Opt-in marker that gates a perspective model's UPSERT on the incoming event's
  position in its stream. Stops stale-read cross-pod writes from overwriting a
  row that a later event already advanced: the strand-prevention guard
  SagaItemModel needed beyond v0.740's stream-affinity gate.
tags: 'perspectives, sagas, cross-pod, strand, ordering, idempotency'
codeReferences:
  - src/Whizbang.Core/Perspectives/IVersionedApplyTarget.cs
  - src/Whizbang.Data.EFCore.Postgres/BaseUpsertStrategy.cs
  - src/Whizbang.Data.Postgres/Perspectives/PerspectiveRowVersionCommands.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRunnerBase.cs
  - src/Whizbang.Sagas/Models/SagaItemModel.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/VersionedApplyTargetTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CrossPodStaleReadRegressionRaceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveLateEventApplyTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/RunnerBase/RunnerBaseReplayTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveRewindLoopTests.IdOrder.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveRewindLoopTests.DerivedIdLiveApply.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/VersionedRebuildOrderingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveRowVersionCommandsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/StreamOrderOneImplementationGuardTests.cs
---

# Versioned Apply — Strict Cross-Pod Ordering

## When you need it

Two pods are processing the same per-item stream. Each loads the projection row at roughly the same time and both see "no row" (or an earlier state). Each applies its own event and writes back. The writes go through independent transactions. If the staler write commits *last*, the row regresses — Pod A's `Completed` write gets overwritten by Pod B's stale-read `Running` write a few milliseconds later.

This race produced a real production per-item saga strand that survived even the stream-affinity gate: 2 of 350 items stranded at `Running` even though both their `SagaItemStartedEvent` and `SagaItemCompletedEvent` were durably committed to `wh_event_store`. The framework reconciler healed the saga, but the projection itself stayed wrong.

The default storage contract is **deliberately permissive** for this case — see [`CrossPodStaleReadRegressionRaceTests`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Data.EFCore.Postgres.Tests/CrossPodStaleReadRegressionRaceTests.cs). Whizbang's chosen v0.740 solution was upstream: `PerspectiveWorker`'s `(streamId, perspectiveName)` affinity gate plus `wh_active_streams` cross-pod ownership. Together they pin a stream to one pod at a time. But the gate has narrow windows where the strand can still form (lease handoff during pod restarts, the gap between `wh_active_streams` row expiry and the next pod's claim, etc.).

`IVersionedApplyTarget` is the **opt-in** marker that closes those windows for models that can't tolerate them. It adds a stream-position check to the UPSERT `WHERE` clause: a write of an event the stream holds **before** the event the row is stamped at is dropped. The position is the version the event store holds each event at, the order the stream was written in and the order its live apply folds it in (#3153).

## How it works

```csharp{title="Opt in" tests=["VersionedApplyTargetTests.StaleEventWrite_OnVersionedTarget_DoesNotRegressTerminalRowAsync", "VersionedApplyTargetTests.NewerEventWrite_OnVersionedTarget_AdvancesRowAsync", "VersionedApplyTargetTests.WriteAtTheStoredEventId_OnVersionedTarget_LandsAsync", "VersionedApplyTargetTests.LiveWriteOfALaterStreamEventWithAnOlderId_OnVersionedTarget_LandsAsync"]}
using Whizbang.Core.Perspectives;

public class SagaItemModel : ISagaItem, IVersionedApplyTarget {
  // ... model fields unchanged
}
```

The Postgres atomic UPSERT path detects the marker at compile-time-pinned runtime check and substitutes the WHERE clause:

```sql{
title: "Default CommitSequence guard vs the IVersionedApplyTarget stream-position WHERE clause"
description: "Compares the permissive last-writer-wins CommitSequence UPSERT predicate against the opt-in guard that drops a write of an event the stream holds before the row's own event, by the versions the event store holds them at."
category: "Perspectives"
difficulty: "ADVANCED"
tags: ["versioned-apply", "cross-pod", "upsert", "stream-version", "strand-prevention"]
tests: ["PerspectiveRowVersionCommandsTests.OrderingGuard_Versioned_OrdersByTheStreamVersion_NeverByTheIdAsync", "VersionedApplyTargetTests.LiveWriteOfAnEarlierStreamEvent_OnVersionedTarget_IsRefusedAsync", "VersionedApplyTargetTests.LiveWriteOfAnotherStreamsEvent_IsOrderedByTheCommitSequence_OnVersionedTargetAsync"]
}
-- Default (non-opted-in models)
WHERE wh_per_X.metadata->>'CommitSequence' IS NULL
   OR EXCLUDED.metadata->>'CommitSequence' IS NULL
   OR (EXCLUDED.metadata->>'CommitSequence')::bigint >=
      (wh_per_X.metadata->>'CommitSequence')::bigint

-- IVersionedApplyTarget opt-in: the incoming event's version against the row's event's,
-- when both are events of one stream; else the CommitSequence guard above
WHERE wh_per_X.metadata->>'EventId' IS NULL
   OR COALESCE(
        (SELECT wb_in.version >= wb_at.version
         FROM wh_event_store wb_at, wh_event_store wb_in
         WHERE wb_at.event_id = <the row's EventId as a uuid>
           AND wb_in.event_id = <the incoming EventId as a uuid>
           AND wb_in.stream_id = wb_at.stream_id),
        <the CommitSequence guard above>)
```

**The position, never the id** (#3153). Until #3153 the guard compared the two `metadata.EventId` values as text, on
the idea that a UUIDv7 sorts by emission time. It does, but an id is minted by whoever produced the event, and an event
[derived](../identity/whizbang-ids#derived-ids) from an older cause carries an id that sorts before events stored ahead
of it. Its live apply was refused and the stream rewound once per such event. The guard now compares the versions the
event store holds the two events at, two primary-key probes made only when the write meets a stored row. Where the two
are not events of one stream, or the store no longer holds either, the commit sequence orders them, and an absent
sequence on either side is no opinion, as for every other model. A derived event appended after a newer id is applied
live, with no rewind, and the row is stamped at it.
{verified: VersionedApplyTargetTests.LiveWriteOfALaterStreamEventWithAnOlderId_OnVersionedTarget_LandsAsync, VersionedApplyTargetTests.LiveWriteOfAnEarlierStreamEvent_OnVersionedTarget_IsRefusedAsync, VersionedApplyTargetTests.LiveWriteOfAnotherStreamsEvent_IsOrderedByTheCommitSequence_OnVersionedTargetAsync, VersionedApplyTargetTests.LiveWriteOfAnotherStreamsEvent_WithNoCommitSequence_OnVersionedTarget_LandsAsync, PerspectiveRewindLoopTests.AVersionedTarget_ADerivedEventAppendedAfterANewerId_IsAppliedLiveWithoutARewind_AndTheRowIsStampedAtItAsync, SetBasedPerspectiveWriteSinkTests.VersionedTarget_ALaterStreamEventWithAnOlderId_IsWrittenOnEveryShapeAsync, SetBasedPerspectiveWriteSinkTests.VersionedTarget_AnEarlierStreamEvent_IsRefusedOnEveryShapeAsync, DapperPerspectiveRowVersionTests.VersionedTarget_LiveWriteOfALaterStreamEventWithAnOlderId_LandsAsync, DapperPerspectiveRowVersionTests.VersionedTarget_LiveWriteOfAnEarlierStreamEvent_IsRefusedAsync}

The same rule governs the history-change clause a rewind adds when it consults its row's change point (an incoming event
at or after the change point in the stream), and the guard reaches the event store through both drivers and the
set-based writer. `StreamOrderOneImplementationGuardTests` fails on an event id compared as a position anywhere,
including an id read from JSON (`->>'EventId'`) in SQL a C# path builds, on either side of a comparison or a cast.
{verified: PerspectiveRowVersionCommandsTests.HistoryChangeGuard_Versioned_AdmitsByTheStreamVersion_NeverByTheIdAsync, DapperRowHistoryChangeGuardTests.AReplayWriteOfAVersionedRow_LowersItsRecordedEvent_OnlyToOneAtOrAfterTheChangePointInTheStreamAsync, PerspectiveRowVersionCommandsTests.OrderingGuard_WithoutAPrefix_ReadsTheEventStoreThroughTheSearchPathAsync, StreamOrderOneImplementationGuardTests.NoCSharpPath_OrdersAStreamByItsOrigins_OutsideTheOneImplementationAsync}

**A write at the stored position lands.** When a stream's later event reaches the row first, the runner folds the earlier event onto the row by rewinding the stream, and the corrected row records the stream's last event, which is the event the row already holds. A strictly-greater check refused that correction, so the earlier event was reported applied and never reached the row ([#1608](https://github.com/whizbang-lib/whizbang/issues/1608)). Admitting the stored position lets the correction land. A live write the guard does refuse is re-folded from the batch's earliest event rather than reported applied.

**A rebuild's write takes the CommitSequence guard.** A rebuild re-derives the row from every event of the stream, folded from an empty model, so "has the row already moved past this event?" has no meaning for its write. When the guard compared ids, a stream appended out of id order made it refuse the only write that could repair the row ([#1819](https://github.com/whizbang-lib/whizbang/issues/1819)). A rebuild's write to an opted-in model therefore takes the default CommitSequence guard, which passes because a rebuild records the highest CommitSequence it folded. Live apply and the rewind take the versioned guard, and the row-version check still refuses a stale read in every mode.

**A rewind stamps the row at its last event by stream version** (#3153). A stream's event ids do not always rise with
its versions: events a retried handling returns [derive their ids from that older handling](../dispatcher/message-cascade#emission-identity),
so they can be stored after a newer event and carry lower ids. A replay therefore stamps the row it writes at the
replayed event with the highest version, the position the versioned guard compares, so the write that carries the
correction lands and the row is the fold in stream order. Stamped at the highest id it read, as it was, a replay of such
a stream named a position below the row's own and was refused. Before #3153 a rewind from a snapshot stamped the row at
the higher id of the snapshot's event and the replayed events ([#2519](https://github.com/whizbang-lib/whizbang/issues/2519));
that id frontier, taken with the snapshot's event, remains only for a store that gives no versions, where the id is the
one order left. The cursor keeps the replayed position either way. A row left behind by an earlier behavior is corrected
by the next rewind of its stream, or by a [rebuild](rebuild) of the perspective.
{verified: RunnerBaseReplayTests.AReplayFromASnapshotAtTheStreamsHighestId_StampsTheRowAtItsLastEventByVersionAsync, RunnerBaseReplayTests.AReplayOfUnversionedEventsFromASnapshotAtTheHighestId_StampsTheRowAtTheSnapshotsEventAsync, RunnerBaseReplayTests.AReplayFromASnapshotBelowTheEventsAfterIt_StampsTheRowAtTheHighestReplayedIdAsync, VersionedRebuildOrderingTests.RewindAndRunAsync_VersionedModelWithEventsAppendedOutOfIdOrder_StampsTheRowAtItsLastEventByVersionAsync, PerspectiveRewindLoopTests.OneService_ReturnedEventsDerivedBehindANewerEvent_WithASnapshotOnIt_ConvergeAfterOneRewindInStreamOrderAsync, PerspectiveRewindLoopTests.TwoServices_DerivedEventsBehindANewerEvent_WithASnapshotOnIt_ConvergeAfterOneRewindInProducerOrderAsync}

A redelivered event (a transport redelivery, a consumer retry) is still applied once: the runner's idempotency filter drops an event the row already carries before it reaches the store. A stale cross-pod read is still refused by the row-version check.

## Behavior summary

| Scenario | Default contract | Opt-in (`IVersionedApplyTarget`) |
|---|---|---|
| Newer event applied later | Wins | Wins |
| Stale event applied later (an earlier version of the row's stream) | **Wins (overwrites the row)** | **Skipped** |
| Later event of the stream whose id sorts lower (a derived id) | Wins | **Wins** (ordered by version, not id) |
| Write at the row's own event (a rewind's correction) | Wins | Wins |
| Rewind of a stream whose ids run against its versions | Wins | **Wins** (stamped at its last event by version) |
| Rebuild write | Wins | **Wins** (CommitSequence guard) |
| Event of another stream | Wins | Ordered by CommitSequence; an absent one on either side is no opinion |
| Same event redelivered | Dropped by the runner's idempotency filter | Dropped by the runner's idempotency filter |
| Null `metadata.EventId` on existing row | Initial write proceeds | Initial write proceeds |

## When to opt in

Opt in when **all** of:

- The model is updated from a per-item or other narrow stream where two pods can briefly race on the same row.
- The Apply transitions are state-machine-like — once advanced to a terminal state, regressing is wrong (e.g., a `SagaItemModel` going from `Completed` back to `Running`).
- Stamper-lag forwarding doesn't apply — the model's writes ship with `metadata.CommitSequence = null` and you can't rely on the CommitSequence-based legacy guard.

The first opt-in is `Whizbang.Sagas.Models.SagaItemModel` (2026-06-26 release). Other model authors can add the marker on the same release without further changes.

## When NOT to opt in

Don't opt in for:

- **Replay-driven models that depend on stamper-lag forwarding.** The forwarding contract assumes the storage layer is permissive when CommitSequence is null. Pinning to strict stream-position ordering breaks that.
- **Models with concurrent Apply paths that don't share a stream id.** Stream positions order only events of one stream; across streams the guard falls back to the CommitSequence guard, so the opt-in adds nothing there.
- **Aggregations / global perspectives.** These typically need event coalescing logic that per-stream ordering doesn't express.

If in doubt, leave the marker off. The default contract is the documented, locked-in behavior; the opt-in is the safety upgrade for the narrow class of streams that need it.

## Why opt-in, not default

The opt-in design preserves backward compatibility with three deliberate behaviors:

1. **Stamper-lag forwarding.** Existing consumers depend on the storage layer accepting null-CommitSequence writes so the runner's idempotency logic can decide whether to forward.
2. **Order-independent forward progress.** Two unrelated forward writes (e.g., `Running` first, `Completed` second) must converge to the most-advanced state regardless of arrival order. The default contract preserves this.
3. **Last-writer-wins regression test lock-ins** (`CrossPodStaleReadRegressionRaceTests`). A regression here would silently break consumers; the opt-in surfaces deliberate intent and isolates the change.

## Related

- [Completion Orchestration & Adaptive Watchdog](../sagas/completion-orchestration) — covers the saga-side framework that depends on `SagaItemModel`'s strict ordering for cross-pod strand prevention.
- [PublishOnceAsync](../dispatcher/publish-once) — the dispatcher-level exactly-once primitive sagas use for terminal-event emission.
- `Whizbang.Data.EFCore.Postgres.Tests/CrossPodStaleReadRegressionRaceTests.cs` — the lock-in tests for the **default** non-strict contract this opt-in deliberately bypasses.

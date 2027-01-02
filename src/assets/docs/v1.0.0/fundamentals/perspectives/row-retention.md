---
title: Perspective Row Retention
pageType: concept
version: 1.0.0
category: Perspectives
order: 14
description: >-
  Let a perspective's rows age out or stay under a per-scope cap while the read model stays a function
  of its events: what [RowTtl] and [RowCap] declare, how the maintenance sweeps and the stream-group
  cascade evict rows, what an eviction removes, and how the next event rebuilds an evicted row.
tags: >-
  perspectives, retention, row-ttl, row-cap, stream-groups, eviction, cursors, snapshots, rebuild,
  resurrection, maintenance, read-models, storage-economy
codeReferences:
  - src/Whizbang.Data.Postgres/Migrations/445_RowCapsPartitionByAModelProperty.sql
  - src/Whizbang.Core/Attributes/RowTtlAttribute.cs
  - src/Whizbang.Core/Attributes/RowCapAttribute.cs
  - src/Whizbang.Core/Attributes/StreamGroupAttribute.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRowEviction.cs
  - src/Whizbang.Core/Perspectives/PerspectiveTtlRegistry.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRowCapRegistry.cs
  - src/Whizbang.Core/Workers/MaintenanceWorker.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRunnerBase.cs
  - src/Whizbang.Data.Postgres/Migrations/211_EvictionRemovesItsCompanions.sql
  - src/Whizbang.Data.Postgres/PerspectiveRowRetentionSql.cs
  - src/Whizbang.Data.Dapper.Postgres/DapperWorkCoordinator.RowRetention.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRegistryPayloads.cs
  - src/Whizbang.Generators.Shared/Utilities/PerspectiveRegistryPayload.cs
  - src/Whizbang.Generators/PerspectiveSchemaGenerator.cs
  - src/Whizbang.Data.Dapper.Postgres/PostgresSchemaInitializer.cs
  - src/Whizbang.Core/Archival/ArchivedStreamRowPolicies.cs
  - src/Whizbang.Data.Postgres/Schema/PerspectiveRetentionIndexes.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveModelRegistrationSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EvictionCompanionCleanupSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperEvictionCompanionCleanupTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperRowRetentionTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperPerspectiveRegistryReconcileTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveSchemaGeneratorRegistryTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRegistryPayloadsTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/EvictedRowRebuildTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRowEvictionTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ResurrectionProbeIsPerspectiveAwareTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EnrolledRowReaperSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PerspectiveRowCapSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamGroupCascadeSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RetentionAutoAdoptionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedStreamRowsSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/RetentionUpdatedAtIndexReconcileTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EvictionCompanionCleanupSqlTests.cs
---

# Perspective Row Retention

Some read models are worth keeping only while they are in use: conversations, sessions, activity
feeds. Their streams are created constantly and stop mattering after a while, yet their rows would
accumulate forever unless the domain deletes each one. Row retention lets a perspective declare how
long its rows live, or how many it keeps, and lets maintenance remove the rest.

Retention reclaims **storage**. It never changes what the read model is: a row is the fold of its
stream's events, before an eviction and after one. When an evicted row's stream receives another
event, the row is rebuilt from the events, not started over from the one that just arrived.

Event-driven deletion (an `Apply` that returns a delete action on a lifecycle event) is still the
right tool when a deletion is a business fact. Retention is the time-based and size-based backstop
for rows that merely go stale.

## Declaring retention

### `[RowTtl]`: rows that age out

```csharp{title="A row TTL" description="Rows of this perspective expire 60 days after the last event applied to them" framework="NET10" category="Perspectives" difficulty="BEGINNER" tags=["row-retention", "row-ttl", "perspectives"] tests=["EnrolledRowReaperSqlTests.SlidingRule_ReapsIdleRowsWithNoStampedExpiryAsync", "ResurrectionProbeIsPerspectiveAwareTests.ReapedRow_OnStreamWithHandledHistory_StillResurrectsAsync"]}
[RowTtl(Days = 60)]
public class ConversationProjection : IPerspectiveFor<ConversationModel,
    MessageReceived, ReplySent> {
  // Apply methods...
}
```

The window slides: it starts from the **event time** of the last event applied to the row, not from
the moment it was applied. A rebuild therefore reproduces the same expiry the row had before: a row
idle since March rebuilds already expired, is never visible, and is removed on the next maintenance
pass. A rebuild cannot bring expired rows back to life.

Expiry has two phases. Reads filter an expired row out the moment it expires; maintenance deletes it
on its next cycle. The write path still loads an expired row that has not been deleted yet, so a late
event continues from the real state.

`Seconds` outranks `Days` when both are set. An explicit `[RowTtl]` outranks a TTL derived from the
perspective's `[Ephemeral(Storage = TransientStorage.TtlRow)]` events, and runtime configuration
outranks both (see [Configuration](#configuration)).

### `[RowCap]`: a bound on how many rows a scope keeps

```csharp{title="A row cap" description="Keep the 200 most recently active rows per user and evict the rest" framework="NET10" category="Perspectives" difficulty="BEGINNER" tags=["row-retention", "row-cap", "perspectives"] tests=["PerspectiveRowCapSqlTests.Cap_KeepsNewestPerScope_AndEvictsTheRestAsync"]}
[RowCap(PerScope = 200)]
public class RecentActivityProjection : IPerspectiveFor<RecentActivityModel, ActivityRecorded> {
  // Apply methods...
}
```

A TTL bounds how old rows get; a cap bounds how many there are. The cap ranks rows by business time
(`updated_at`), newest first, so "keep the newest N" means the N most recently active, and a rebuild
ranks them the same way. A cap is a complete policy on its own and needs no TTL.

### Per-property caps {#per-property-caps}

`PerScope` and `PerTenant` rank rows within a scope. A read model that must keep "the newest N rows per job" ranks
within the value of one of its own properties instead: `PerProperty` names the property and `Max` the number kept per
value.

```csharp{title="Keep the newest three snapshot rows per job" description="PerProperty with Max partitions the cap by a model property: the generator registers the key data:JobId, and the sweep keeps the three most recently active rows of each JobId value." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["row-retention", "row-cap", "perspectives", "per-property"] tests=["RowCapPerPropertyGeneratorTests.PerProperty_WithMax_RegistersTheDataKey_AndOutranksPerScopeAsync", "EvictionCompanionCleanupSqlTests.CapPerProperty_KeepsTheNewestRowsOfEachKeyValue_AndCleansCompanionsAsync"]}
public record JobSnapshotModel {
  [StreamId]
  public string Id { get; init; } = "";
  public string JobId { get; init; } = "";
}

[RowCap(PerProperty = nameof(JobSnapshotModel.JobId), Max = 3)]
public class JobSnapshotPerspective : IPerspectiveFor<JobSnapshotModel, SnapshotTaken> {
  public JobSnapshotModel Apply(JobSnapshotModel currentData, SnapshotTaken @event) => currentData;
}
```

- **The most specific partition wins.** `PerProperty` with `Max` outranks `PerScope`, which outranks `PerTenant`.
  `PerProperty` without `Max`, or with a blank name, is not a per-property cap; the other caps apply as declared.
- **The property is read from the stored document**, `data ->> '<name>'`, under the name you give it. Name a property
  stored in the document under its declared name; a property moved to a physical column is not in the document.
- **Eviction is the same as for the other caps.** The oldest rows by `updated_at` beyond `Max` in each value go, are
  journaled, and take their cursors and all but their latest snapshot with them; a row of another value is untouched
  however old it is. The rows of documents that lack the property rank together, as one value.
- **One mapping from the key to the partition.** The registry stores the cap's key (`u`, `t`, or `data:<name>`), and
  `_wh_row_cap_partition` turns it into the expression both the reap-target collection and the cap sweep partition by,
  so the rows a guard is offered are the rows the sweep removes.

{verified: RowCapPerPropertyGeneratorTests.PerProperty_WithMax_RegistersTheDataKey_AndOutranksPerScopeAsync, RowCapPerPropertyGeneratorTests.PerProperty_WithoutMax_FallsBackToTheOtherCapsAsync, EvictionCompanionCleanupSqlTests.CapPerProperty_KeepsTheNewestRowsOfEachKeyValue_AndCleansCompanionsAsync, EvictionCompanionCleanupSqlTests.Partition_MapsEachKeyForm_ToItsExpressionAsync}

### Stream groups: evicting related rows together {#stream-groups}

A perspective that joins a `[StreamGroup]` has its rows evicted when an announcing member of the
group evicts the row for the same stream, in the same maintenance cycle. A member can declare no
retention of its own and still lose rows this way. See the `StreamGroupAttribute` reference for
`Announce`, `Follow` and `Bridge`.

## How rows are evicted

Each maintenance cycle runs these, all in SQL so the Dapper and EF Core drivers behave the same:

| Path | Function | Removes |
|---|---|---|
| Row TTL and max age | `reap_enrolled_perspective_rows` | Rows past their sliding window or absolute age |
| Stamped expiry | `perform_maintenance` (task 9) | Rows whose own write path stamped an `expires_at` that has passed |
| Row cap | `reap_perspective_row_caps` | Rows ranked beyond the cap in their scope |
| Stream-group cascade | `cascade_delete_perspective_rows` | Rows of group members for the streams the sweeps evicted |

Every path honors [pre-destruction holds](pre-destruction-holds): a row a registered guard deferred or
canceled is skipped and offered again when the hold lapses. The TTL and cap sweeps are batched, so a large backlog drains
across cycles, and they are gated on adoption so a new declaration reports before it removes (see
[Adoption is automatic](#adoption-is-automatic)). Under `debug_mode` nothing is evicted.

### The `updated_at` index of an enrolled table {#updated-at-index}

The sliding-TTL sweep (`updated_at < now() - interval`, written with the arithmetic on the `now()` side
so it is sargable) and the row-cap sweep (rows ranked by `updated_at DESC` within a scope) both read
`updated_at`, so a table enrolled in retention keeps a btree on it. Measured at 300,000 rows, the sweep
took 1.5 ms with the btree and 7.3 ms with a BRIN index; unindexed it reads the whole table on every
maintenance cycle.

Every other perspective table has no such index by default, because every update rewrites
`updated_at` and an index on it keeps the update from being HOT. Enrollment is not known when a
table's schema is generated, so the managed-object reconcile reads it from
`wh_perspective_registry.row_retention_enrolled`, the same column these sweeps read, builds the index
on an enrolled table that lacks it, and keeps it. A table enrolled after its start's reconcile gets it
from the maintenance step within one claim window. See
[The `updated_at` index](perspective-indexes.md#the-updated_at-index).

BRIN was considered and not chosen: it cannot serve the cap sweep's `ORDER BY`, it degrades as in-place
updates scatter `updated_at` values across pages, and it stops blocking HOT updates only from
PostgreSQL 16.

{verified: RetentionUpdatedAtIndexReconcileTests.WithRetention_AMissingIndexIsBuilt_OnceAsync, RetentionUpdatedAtIndexReconcileTests.WithRetention_TheExistingIndexIsKeptAsync, StartupParityTests.TheUpdatedAtIndex_IsBuiltAndKeptForATableThatDeclaresRetentionAsync}

### On the Dapper driver {#dapper-driver}

{verified: DapperRowRetentionTests.TheMaintenanceCycle_AdoptsTheDeclaredWindow_SweepsExpiredRows_AndCascadesToTheGroupAsync, DapperRowRetentionTests.TheMaintenanceCycle_OffersExpiringRowsToTheGuard_AndADeferHoldsThemAsync, DapperRowRetentionTests.TheCapSweep_IsClaimedOncePerWindow_AndEvictsTheOverflowAsync, DapperRowRetentionTests.TheAdoptionGate_CountsTheBacklog_AndAcknowledgingOpensItAsync, DapperRowRetentionTests.ADeclarationWithNoRegistryRow_IsReportedAsync, DapperPerspectiveRegistryReconcileTests.Initializer_WithARegistryPayload_RecordsEachPerspectiveOfTheModelAsync, DapperPerspectiveRegistryReconcileTests.Host_StartedWithAddWhizbangPostgres_EnrollsADeclaredRetentionWindowAsync, PerspectiveSchemaGeneratorRegistryTests.Generator_RegistersThePayloadAtModuleLoadAsync}

The Dapper work coordinator runs the same sweeps, guard seam, stream-group cascade and presence reconcile as the EF Core driver, from the same SQL, in the schema the coordinator is configured for (see [Which schema the Dapper work coordinator uses](../../data/drivers.md#dapper-coordinator-schema)). Before this release every retention member on Dapper fell back to a no-op, so declared retention removed nothing.

Both sweeps act only on acknowledged perspectives, on either driver; with automatic adoption on, each cycle acknowledges eligible perspectives just before the TTL sweep. The cap sweep runs at most once per claim window across the whole service (the `row_cap_sweep_last_run` setting records the claim).

Enrollment matches each declaration against `wh_perspective_registry`, keyed by the model's CLR type name. The Dapper driver fills that table at startup, after it builds the perspective tables: each assembly that declares perspectives registers its registry payload when it loads (the generated `PerspectiveSchemas.RegistryJson`), and `AddWhizbangPostgres` reconciles every registered payload. The payload is built the same way as the EF Core driver's, so each row records the model, its table, the owning service and the perspectives that fold it, which the [eviction cleanup](#what-an-eviction-removes) reads.

A declaration that still matches no row is reported with a warning and stays un-enrolled: either the row is keyed in another form, or the assembly that declares the perspective registered no payload.

## What an eviction removes {#what-an-eviction-removes}

An eviction of row **R** of model **M** removes, in the same transaction as the row itself:

- **The row.** Its entry in the perspective table, and any hold that no longer has a row to hold.
- **The cursor of every perspective that folds M**, for stream R. Without a cursor, the next event on
  the stream is not treated as the continuation of a row that no longer exists.
- **Every snapshot of R except the latest**, per perspective of M. The latest snapshot is the floor
  the rebuild restores from. "Latest" means the one a rewind would restore: the highest stream
  version, and a snapshot that records no version (written before snapshots carried one) only when
  there is no versioned one.

It leaves alone:

- **Other perspectives' cursors and snapshots on the same stream.** A stream can feed several models;
  evicting one model's row says nothing about the others.
- **The events.** The event log is the authority the row is rebuilt from. Event retention is a
  separate axis (see [ephemeral event retention](../../operations/configuration/configuration-reference.md#ephemeraloptions)).
- **The row's [collective stamps](../messaging/collective-events.md#stamp-retention).** Its events stay hot, so the
  wake that rebuilds it, and any rebuild, still fold them.

When a [collective](../messaging/collective-events.md) handler names the model, the eviction also records the row's
[absence](../messaging/collective-events.md#absences) in the same transaction, so an apply that passes the row while it
is evicted (under `EvictedRows = Defer`, the default) is caught up when it wakes, before the events that woke it. A
model no handler names records nothing: each collective model is
[registered when its host starts](../messaging/collective-events.md#collective-model-registration), and only a
registered model that is not retired records an absence.
{verified: CollectiveStampingRetentionTests.H26_EvictedRow_KeepsItsStamps_ForTheReplaysItsHistoryStillAllowsAsync, CollectiveModelRegistrationSqlTests.AnEvictedRecord_OfAModelNoCollectiveCovers_RecordsNoAbsenceAsync, CollectiveModelRegistrationSqlTests.AnEvictedRecord_OfAModelRegisteredBeforeItsFirstApply_RecordsItsAbsenceAsync, CollectiveCoverageAbsenceTests.H38_EvictedRowWokenByAnEvent_CaughtUpBeforeTheWakingEvent_OrNotAsync}

The SQL learns which perspectives fold a model from the perspective registry: at startup,
`reconcile_perspective_registry` records each model's perspectives (their CLR type names, the form
cursors and snapshots are keyed by) in `wh_perspective_registry.perspective_names` (migration 211). A registry row
written before the names were recorded has none, and an eviction from it removes only the row until
the next startup records them. {verified: EvictionCompanionCleanupSqlTests.TtlReap_RemovesTheEvictedRowsCursors_KeepsItsLatestSnapshot_LeavesTheRestAsync, EvictionCompanionCleanupSqlTests.CapReap_RemovesTheEvictedRowsCursors_KeepsItsLatestSnapshot_LeavesTheRestAsync, EvictionCompanionCleanupSqlTests.Cascade_RemovesTheEvictedRowsCursors_KeepsItsLatestSnapshot_LeavesTheRestAsync, EvictionCompanionCleanupSqlTests.StampedExpiryReap_RemovesTheEvictedRowsCursors_KeepsItsLatestSnapshot_LeavesTheRestAsync, EvictionCompanionCleanupSqlTests.Eviction_KeepsTheSnapshotARewindCanPlace_NotANewerVersionlessOneAsync, EvictionCompanionCleanupSqlTests.Eviction_ModelWithNoKnownPerspectives_RemovesOnlyTheRowAsync, EvictionCompanionCleanupSqlTests.Reconcile_RecordsEveryPerspectiveOfTheModelAsync, DapperEvictionCompanionCleanupTests.Cascade_OnADapperMigratedDatabase_RemovesCursor_KeepsLatestSnapshotAsync}

### An eviction records how far the row had folded {#an-eviction-records-how-far-the-row-folded}

{verified: EvictedRowCoverageSqlTests.ATtlEvictedRow_IsNoCoverageGap_UntilAnEventPastTheEvictionArrivesAsync, EvictedRowCoverageSqlTests.ARowEvictedAgain_IsCoveredThroughThePositionOfItsLatestEvictionAsync, EvictedRowCoverageSqlTests.AnEvictionOnlyTheJournalRemembers_IsRecordedWhenTheJournalIsDrainedAsync, MaintenanceWorkerStreamGroupCascadeTests.WithNoGroupsRegistered_NothingCascades_AndTheJournalIsStillDrainedAsync, MaintenanceWorkerStreamGroupCascadeTests.WithNoGroupsRegistered_JournalRowsDoNotAccumulateAcrossCyclesAsync, MaintenanceWorkerStreamGroupCascadeTests.WithNoGroupsRegistered_ACycleDrainsABoundedNumberOfBatchesAsync}

An eviction also records how far the evicted row had folded, in `wh_perspective_evictions` (one row per evicted stream and
perspective, migration 854, #2726): the **highest commit sequence** among the events the perspective had folded (migration
1955, #3444). A later eviction of the same pair moves it to the new position. The [integrity coverage audit](../../resilience/stream-integrity#phase-l-local-perspective-coverage-audit)
treats the stream as covered for that perspective until an event past that point arrives, so an evicted row is neither
reported as a coverage gap nor rebuilt by auto-repair, which would undo retention. A later event rebuilds the row
through the runner, as before. A cursor with no stored last event records nothing, and the pair stays a gap.

**The highest is not always the last version's.** Commit sequences follow the order in which events are stored here, and
versions follow the order at the origin. An event that arrives late takes a later commit sequence at a low version. Take a
stream whose first event arrived last:

| Version | Commit sequence | |
|---|---|---|
| 1 | 30 | arrived late |
| 2 | 10 | |
| 3 | 20 | the last version |

A row that folded all three is recorded at 30. An earlier release recorded 20, the last version's. The audit then saw the
event at 30 as owed, had the row rebuilt, and retention evicted it again, in a loop.
{verified: EvictedRowCoverageSqlTests.AStreamWhoseFirstVersionHasTheHighestCommitSequence_IsNoGapOnceEvicted_UntilAnEventArrivesAsync, DapperEvictionRecordTests.AnEviction_RecordsTheHighestCommitSequenceFolded_NotTheLastVersionsAsync}

- **The record stays below any event the row had not folded**: one still queued for the perspective, or one past the
  cursor. Such an event stays owed, even when a folded event has a higher commit sequence. Only events of the types the
  perspective folds count.
  {verified: EvictedRowCoverageSqlTests.AnEventTheRowHadNotFolded_StaysAGap_WhenAnEarlierVersionHasAHigherCommitSequenceAsync, EvictedRowCoverageSqlTests.AnEventStillQueuedAtTheEviction_IsNotRecordedAsFoldedAsync, EvictedRowCoverageSqlTests.AnEventOfATypeThePerspectiveDoesNotFold_DoesNotMoveTheRecordAsync}
- **Past the cursor is judged in the order the events were folded** (migration 1985, #3524). A received stream whose
  events carry no origin stream version is [replayed in another order](../../operations/infrastructure/resequencing-received-streams#the-order)
  than its versions, so a rebuild can leave the cursor below the highest version. An event counts as not folded only when
  it is past the cursor by version **and** in replay order: a live fold leaves the cursor on the highest version, a rebuild
  on the last event it replayed. Judged by version alone, the record stopped below events the rebuild had folded, and the
  row was reported, rebuilt and evicted again at every audit. The order is read from the one SQL function that defines it,
  `wh_received_stream_order`.
  {verified: EvictedRowCoverageSqlTests.AReceivedStreamWithNoOriginVersions_RebuiltOutOfVersionOrder_IsNoGapOnceEvictedAsync, EvictedRowCoverageSqlTests.AStreamMixingEventsWithAndWithoutAnOriginVersion_IsJudgedInTheOrderTheReplayUsesAsync, EvictedRowCoverageSqlTests.ALiveCursorAtTheHighestVersion_CoversTheEventsTheReplayOrderPutsAfterItAsync, EvictedRowCoverageSqlTests.ThePlacesAnEvictionReads_AreThoseOfTheOneOrder_AndAreReadOnlyWhereTheyCanMatterAsync}
- **An event stored after the rebuild stays owed**, even where its place is before the cursor's event: a replay that ended
  before the event was stored cannot have folded it.
  {verified: EvictedRowCoverageSqlTests.AnEventStoredAfterTheReplayAndBeforeTheEviction_StaysAGapAsync}
- **An earlier release's record is corrected when a coverage audit reads it** (migration 1956), before the audit reports
  the row. It is raised only where the stored events prove that the row had folded them: every event past the record is of
  a lower version than the event it names, was stored before the eviction by more than the audit's settle window, and is
  not queued. Nothing is walked at the upgrade.
  {verified: EvictedRowCoverageSqlTests.ARecordAnEarlierReleaseStored_IsCorrectedWhenTheAuditReadsIt_AndIsNoGapAsync}
- **A record that cannot be proven is left as it is.** Its row is reported and rebuilt once more, and its next eviction
  records the right position. This includes the records migration 1955 left too low for a stream replayed out of
  version order: such a record does not say where the cursor stood, so raising it could hide an event the row never folded.
  {verified: EvictedRowCoverageSqlTests.AnEarlierRecord_IsLeftAlone_WhereItCannotBeToldThatTheRowHadFoldedTheEventAsync, EvictedRowCoverageSqlTests.AnEarlierRecord_IsNotRaisedPastAnEventStillQueuedAsync, EvictedRowCoverageSqlTests.ARecordWrittenByTheRuleInForce_IsNeverCorrectedAsync, EvictedRowCoverageSqlTests.ALowRecordOfTheVersionRule_IsNotRaised_AndHealsWithOneRebuildAsync, ConvergenceLocalRebuildTests.RowsRetentionEvicted_FromStreamsReplayedOutOfVersionOrder_SettleAndStayEvictedAsync}

The eviction journal (`wh_row_eviction_journal`) is drained every maintenance cycle, whether or not a stream group is
registered, at most 20 batches of `RowCascadeDrainLimit` per cycle. Each drained eviction is recorded the same way.
{verified: EvictedRowCoverageSqlTests.AJournaledEviction_RecordsTheHighestCommitSequenceOfTheEventsThePerspectiveFoldsAsync, DapperEvictionRecordTests.ADrainedJournalRow_RecordsTheHighestCommitSequenceFoldedAsync}

### The next event rebuilds the row

When an event arrives for a stream whose row is missing, the generated runner asks the event store
whether the stream already holds events of the types this perspective folds. For a perspective whose
rows can be evicted (a TTL, a cap, or a stream-group membership), that question tells a new stream
from an evicted row:

| Situation | What the runner does |
|---|---|
| No earlier event of a folded type | A new stream: the row starts from the incoming event |
| Earlier events, durable history | Restores the latest snapshot, replays the events after it (the incoming one included), and writes the whole row |
| Earlier events, ephemeral history, a snapshot survives | The same: the snapshot is the floor, and the events after it are still readable |
| Earlier events, ephemeral history, no snapshot | Nothing can rebuild the row: it starts from the incoming event, and the runner logs a warning that the row is starting fresh |
| Earlier events, ephemeral history, the surviving snapshot is in an older format | The same as no snapshot: the snapshot cannot be read and the history is reaped, so the row starts from the incoming event, the batch is applied and the cursor advances. The warning names the unreadable snapshot's event id and the event the row restarts from |

The probe runs only for perspectives whose rows can be evicted, or whose rows an archive removes (an
[`[ArchivedStreamRows]`](../events/archive-store#perspective-rows) policy of `Drop` or `Archive`, declared or
configured), so a perspective that declares none of these pays nothing on first contact. It is perspective-aware: a stream shared
by several contracts holds history this perspective never folded, and that history is not a sign of
an evicted row. {verified: EvictedRowRebuildTests.CappedPerspective_EvictedRow_NextEventRebuildsTheWholeRowFromHistoryAsync, EvictedRowRebuildTests.CappedPerspective_EvictedRowWithSnapshot_RestoresTheSnapshotAndReplaysTheTailAsync, EvictedRowRebuildTests.CascadedGroupMember_EvictedRow_NextEventRebuildsTheWholeRowFromHistoryAsync, EvictedRowRebuildTests.EphemeralPerspective_EvictedRowWithSnapshot_RestoresTheSnapshotAndReplaysTheTailAsync, EvictedRowRebuildTests.EphemeralPerspective_EvictedRowWithoutSnapshot_StartsFreshAndWarnsAsync, EvictedRowRebuildTests.EphemeralPerspective_EvictedRowWithStaleSnapshot_StartsFreshFromTheIncomingBatchAndWarnsAsync, EvictedRowRebuildTests.UnretainedPerspective_MissingRow_NeverProbesTheLogAsync, ResurrectionProbeIsPerspectiveAwareTests.FirstContact_OnStreamWithUnhandledHistory_CreatesRow_DoesNotRewindAsync}

### Deleted records {#deleted-records}

{verified: EvictionCompanionCleanupSqlTests.CapReap_CountsStreams_ByTheirLiveRecord_AndEvictsEveryLifeOfAStreamItEvictsAsync}

A perspective that [soft-deletes](perspectives-with-actions.md#soft-delete) keeps a stream's deleted records beside its
live record. A [row cap](#rowcap-a-bound-on-how-many-rows-a-scope-keeps) works on **streams**, not on records:

- **A row cap counts streams**, ranking each stream once, by its live record (or, for a stream with only deleted
  records, by its most recently deleted one). Deleted records never take a place in the cap that a live stream needs.
- **A stream the cap evicts loses every life**: its live record and all its deleted records go together, with the
  companions listed above.

A deleted record that has its own retention leaves the table on its own schedule: see
[retention of deleted records](perspectives-with-actions.md#retention-of-deleted-records).

### Rows of archived streams {#archived-stream-rows}

A whole-stream archive can drop a perspective's rows too, when the perspective declares
[`[ArchivedStreamRows(ArchivedStreamRowPolicy.Drop)]`](../events/archive-store#perspective-rows). That drop is an
eviction whose stream happens to be archived: it removes exactly what an eviction removes (the row, the cursors of the
model's perspectives, parked by the archive, and every snapshot but the latest), and the stream's next event after a
restore or a new generation rebuilds the row the same way. {verified: ArchivedStreamRowsSqlTests.Drop_RemovesTheRow_ItsParkedCursors_AndAllButTheLatestSnapshot_AndLeavesAnotherModelAloneAsync, EvictedRowRebuildTests.DroppedRowsPerspective_ARowDroppedWithItsArchivedStream_IsRebuiltFromHistoryAsync}

## Rebuild, rewind and replay

| Operation | Behavior on a perspective with row retention |
|---|---|
| Live apply | Row upserted; a TTL window slides from the applied event's time |
| Rebuild | Deterministic: active rows rebuild live, rows idle past their TTL rebuild already expired and are removed next cycle |
| Rewind | Deterministic: the same events produce the same expiry |
| Row expired, not yet deleted | Invisible to reads; the write path still sees it; a new event revives it |
| Row evicted | Row, cursor and all but the latest snapshot removed; events kept |
| New event after eviction | Latest snapshot plus the events after it; the row returns whole |

## Configuration {#configuration}

```csharp{title="Perspective row retention options" description="The runtime rung of the retention ladder: the kill switch, the automatic adoption gate, and per-model TTL overrides that win over the attribute without a redeploy." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["row-retention", "row-ttl", "perspectives", "configuration", "auto-adoption"] tests=["MaintenanceWorkerRetentionAdoptionTests.AutoAcknowledge_DefaultsToOnAsync", "RetentionAutoAdoptionTests.MaintenanceCycle_WithAutoAcknowledgeOff_KeepsTheGateAsync"]}
services.Configure<PerspectiveRowRetentionOptions>(o => {
  o.Enabled = true;                                          // kill switch for row TTLs
  o.AutoAcknowledge = true;                                  // maintenance opens the adoption gate itself
  o.Overrides["MyApp.Chat.ConversationModel"] = 7_776_000;   // TTL override in seconds
  o.Overrides["MyApp.Feed.RecentActivityModel"] = null;      // null disables the TTL for one model
});
```

- **`Enabled`** turns row TTLs off at one consult point, so stamping, the read filter and the TTL side
  of the rebuild probe stand down together. Caps and stream groups are separate declarations and are
  not affected.
- **`AutoAcknowledge`** (default `true`) lets the maintenance cycle open each perspective's adoption
  gate itself. `false` keeps the manual gate.
- **`Overrides`** maps a model's CLR type name to a TTL in seconds, or to `null` to disable it, without
  a redeploy.
- Keeping the latest snapshot on eviction is unconditional; it is what the rebuild restores from.
- The cadence is `MaintenanceWorkerOptions.IntervalMinutes`; the batch size is
  `MaintenanceWorkerOptions.RowReapBatchSize` (default 5000).

### Adoption is automatic {#adoption-is-automatic}

A newly declared window would otherwise drain a historical backlog on the first deploy. The enrolled
sweeps are therefore gated per perspective on `wh_perspective_registry.retention_enforcement_acknowledged`:
until a perspective is acknowledged, its backlog is reported and nothing is removed.

With `AutoAcknowledge` on, the maintenance worker calls `adopt_enrolled_perspective_retention()`
immediately before the enrolled sweep each cycle. For every enrolled, unacknowledged perspective it
reads the backlog, opens the gate and returns one row; the worker logs one Information line (EventId 55)
and records `whizbang.maintenance.retention_adopted` tagged by `perspective`. Rows are taken
`FOR UPDATE SKIP LOCKED`, so instances adopting in the same window split the work, and a second cycle
reports nothing. The batch size paces the drain. {verified: RetentionAutoAdoptionTests.MaintenanceCycle_DrainsADeclaredWindowWithoutAnAcknowledgeCallAsync, RetentionAutoAdoptionTests.Adopt_SecondCycle_ReportsNothingAsync, MaintenanceWorkerRetentionAdoptionTests.Adoption_RunsImmediatelyBeforeTheEnrolledReap_AndLogsEachPerspectiveAsync}

With `AutoAcknowledge` off, the operator opens the gate with
`IWorkCoordinator.AcknowledgeRetentionEnforcementAsync`.

## Observability

On the `Whizbang.Maintenance` meter:

- `whizbang.maintenance.rows_affected` (counter, tagged by `task`): rows a maintenance task removed.
- `whizbang.maintenance.task_duration` (histogram, ms, tagged by `task`): each task's wall time per cycle.
- `whizbang.maintenance.retention_adopted` (counter, tagged by `perspective`): the backlog at the moment
  a perspective's retention was adopted.

A rebuild after eviction logs at Information ("is missing but the stream has history: resurrecting via re-fold") and runs as a
rewind, so it appears in the rewind span family and the rewind system events. A row that starts fresh
because its ephemeral history is gone logs a Warning.

The "does the stream have history" check also counts history an [archive](../events/archive-store#version-questions)
holds: a stream whose earlier events were archived, or whose archive was deleted, is a woken stream, not a new one, so
its row is rebuilt through the archive rather than folded from the new events alone (#1933).

## AOT

Everything is source-generated or plain code. The attributes are read by the perspective-runner
generator at compile time and registered through `[ModuleInitializer]` into type-keyed registries; the
perspective names reach the registry through the payload the EF Core generator emits; configuration
binds through standard options. Nothing inspects attributes or scans types at runtime.

## Related

- [Pre-Destruction Holds](pre-destruction-holds): guard rows that reference external resources before they are evicted.
- [Perspective Snapshots](snapshots): the floor an evicted row is rebuilt from.
- [Perspective Rewind](rewind): the machinery the rebuild runs on.
- [Perspective Registry](registry): where the model, its table and its perspectives are recorded.
- [ephemeral event retention](../../operations/configuration/configuration-reference.md#ephemeraloptions): retention for the event log, the other axis.

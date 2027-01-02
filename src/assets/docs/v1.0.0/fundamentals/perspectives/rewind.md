---
title: Perspective Rewind
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
description: >-
  How Whizbang detects and repairs out-of-order (late-arriving) events in
  perspective processing — the RewindRequired flag, snapshot-or-full replay, the
  bounded catch-up loop, startup scan, and rewind observability.
order: 13
tags: >-
  perspectives, rewind, late-arriving-events, out-of-order, replay, snapshots,
  startup-scan, observability, operational, cursor-generation, origin-marks
codeReferences:
  - src/Whizbang.Core/Perspectives/ReplayEventOrder.cs
  - src/Whizbang.Core/Perspectives/StreamOrderRule.cs
  - src/Whizbang.Data.Postgres/Migrations/1202_AnEventAfterTheCursorIsJudgedByTheStreamOrderRuleInForce.sql
  - src/Whizbang.Core/Perspectives/PerspectiveRewindOptions.cs
  - src/Whizbang.Core/Perspectives/PerspectiveSnapshotOptions.cs
  - src/Whizbang.Core/Workers/PerspectiveWorker.cs
  - src/Whizbang.Core/Workers/PerspectiveWorker.ClaimedGroups.cs
  - src/Whizbang.Core/Lifecycle/LifecycleTrackingState.cs
  - src/Whizbang.Core/Messaging/ReceptorInvoker.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRunnerBase.cs
  - src/Whizbang.Core/Events/System/SystemEvents.cs
  - src/Whizbang.Core/Observability/PerspectiveMetrics.cs
  - src/Whizbang.Data.Postgres/Migrations/022_StorePerspectiveEvents.sql
  - src/Whizbang.Data.Postgres/Migrations/005_CreateCompletePerspectiveCheckpointFunction.sql
  - src/Whizbang.Core/Attributes/OverwriteOnlyAttribute.cs
  - src/Whizbang.Core/Perspectives/LastInReplayOrder.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveSnapshotStore.cs
  - src/Whizbang.Core/Archival/ArchiveAwareEventStoreDecorator.cs
  - src/Whizbang.Core/Perspectives/ICollectiveReplayApplier.cs
  - src/Whizbang.Core/Perspectives/CollectiveReplayStart.cs
  - src/Whizbang.Core/Perspectives/FollowsCursorOrder.cs
  - src/Whizbang.Data.Postgres/Migrations/1052_AnEventAfterTheCursorInItsOriginsOrderIsAppliedWithoutARewind.sql
  - src/Whizbang.Data.Postgres/Migrations/1053_AReceivedEventIsJudgedAgainstAppliedEventsWithNeitherPositionNorVersion.sql
  - src/Whizbang.Core/Archival/IArchivedStreamExtents.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Core/Workers/StartupRewindSet.cs
  - src/Whizbang.Core/Workers/RewindRepeatGuard.cs
  - src/Whizbang.Core/Workers/PerspectiveCursorCache.cs
  - src/Whizbang.Data.Postgres/Migrations/455_StaleCopiesAboveTheNewestAreRewalked.sql
  - src/Whizbang.Core/Perspectives/StreamReadAnchor.cs
  - src/Whizbang.Core/Perspectives/ReplayFloor.cs
  - src/Whizbang.Core/Perspectives/FoldedVersionPrefix.cs
  - src/Whizbang.Data.Postgres/Migrations/466_FlaggedCursorsBelowTheirStreamAreQueued.sql
  - src/Whizbang.Data.Postgres/Migrations/901_ALateEventWithoutAPositionIsComparedWithEveryAppliedEventOfItsOrigin.sql
  - src/Whizbang.Data.Postgres/Migrations/902_ARewindAskedForWhileAWorkerAppliesTheStreamIsNotClearedByIt.sql
  - src/Whizbang.Data.Postgres/Migrations/903_AStragglerIsJudgedFromTheCursorsOriginMarks.sql
  - src/Whizbang.Data.Postgres/Migrations/1431_AFlaggedStragglerIsConfirmedByTheOneOrder.sql
  - src/Whizbang.Core/Workers/PerspectiveWorker.DrainGroups.cs
  - src/Whizbang.Core/Perspectives/PerspectiveOrderGuarantee.cs
  - src/Whizbang.Core/Perspectives/StrictPerspectiveCollectiveValidator.cs
  - src/Whizbang.Core/Workers/FlaggedRewindCarryStep.cs
  - src/Whizbang.Core/Workers/ReplayOrderCatchUpOptions.cs
  - src/Whizbang.Data.Postgres/ReplayOrderCatchUpStep.cs
  - src/Whizbang.Data.Postgres/Migrations/906_AStrictPerspectiveHoldsItsCursorOnEveryWriteAndRebuild.sql
  - src/Whizbang.Data.Postgres/Migrations/916_AFlaggedRewindIsCarriedWithoutQueuedWork.sql
  - src/Whizbang.Data.Postgres/Migrations/917_AReadModelOutOfReplayOrderIsRewoundOnce.sql
  - src/Whizbang.Data.Postgres/Migrations/1392_AResequenceRewindsFromTheFirstEventItMoved.sql
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CursorOriginMarksSqlTests.FollowsOriginOrder.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CursorOriginMarksSqlTests.VersionFirst.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReplayEventOrderVersionFirstTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/FollowsCursorOrderTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveReplayReadsAfterStartTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReplayEventOrderTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRewindOptionsTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveSnapshotAndRewindTests.cs
  - tests/Whizbang.Core.Component.Tests/Perspectives/PerspectiveRewindCompletionGapTests.cs
  - tests/Whizbang.Core.Tests/Observability/PerspectiveRewindMetricsTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerRewindTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathReplayTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathChannelTests.BranchCoverage.cs
  - tests/Whizbang.Core.Tests/Observability/PerspectiveMetricsTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathDrainTests.StragglerDropped.cs
  - tests/Whizbang.Core.Tests/Events/System/StreamRewindEventTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/OverwriteOnlyRewindTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathChannelTests.RewindFailure.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/LastInReplayOrderTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveRunnerOverwriteOnlyTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/CollectiveReplayRunnerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/CollectiveReplayRebuildIntegrationTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/RewindDeletedArchiveTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/ArchiveReadThroughIntegrationTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/StartupRewindSetTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerStartupRewindBarrierTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerStartupAndMaintenanceTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/RewindRepeatGuardTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathChannelTests.RewindRepeat.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveRewindLoopTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Cursors/PerspectiveCursorOneOrderSqlTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathDrainTests.OneOrder.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/PerspectiveCursorCacheReplayedThroughTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRewindWriteCheckTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveRewindLoopTests.IdOrder.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EventStoreReadAfterVersionTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/StreamReadAnchorTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReplayFloorTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/FoldedVersionPrefixTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/UnpositionedStragglerDeclarationSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CursorOriginMarksSqlTests.ConfirmedByTheOrder.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CursorGenerationSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CursorOriginMarksSqlTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathDrainTests.CursorGeneration.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/PerspectiveCursorCacheGenerationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveRewindLoopTests.UnpositionedLateEvent.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveOrderGuaranteeTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveOrderGuaranteeGeneratorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StrictOrderWriteFenceSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StrictOrderRebuildHoldSqlTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderStrictHoldTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/StrictOrderWritePathGuardTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathDrainTests.StrictOrder.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathDrainTests.StrictRebuildHold.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/FlaggedRewindCarrySqlTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/FlaggedRewindCarryStepTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReplayOrderCatchUpStepTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.Guard.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.RewindScope.cs
---

# Perspective Rewind

Rewind is the mechanism that keeps a perspective correct in the face of **out-of-order events**. Perspective events are ordered by their UUID7 `event_id` (UUID7 encodes a timestamp in its most-significant bits). When a **newly-stored** event has an `event_id` that is *older* than the position the perspective's cursor has already advanced past, the perspective would otherwise miss that event forever. Rewind detects this, replays the stream's events — restoring from a [snapshot](snapshots.md) when one is available — and re-applies them in correct chronological order so the read model converges on the right state.

Rewind builds on two neighbouring subsystems:

- [Snapshots](snapshots.md) — the periodic model-state captures a rewind restores from, so replay does not always start at event zero.
- [Stream Locking](stream-locking.md) — the per-stream lock a rewind holds so live event application cannot interleave with the replay.

## How Rewind Works

A rewind has two halves: **detection** (a SQL flag set when the late event lands) and **execution** (the C# worker + generated runner that replay the stream).

### Detection

Detection lives in the `store_perspective_events` SQL function, which inserts newly-arriving perspective-event work items. For each event that was *newly* stored (not a duplicate), it compares the event against the perspective cursor's last applied event **by stream version** (migration 578, [#2551](https://github.com/whizbang-lib/whizbang/issues/2551)), and keeps the earliest trigger by version. The snippet below is the original id comparison, kept for the shape of the flag; an id never decides lateness now: the received-event path below judges by origin order, and the cursor completion by version ([one order for a stream](#one-order-for-a-stream)):

```sql{title="Out-of-order detection" description="store_perspective_events flags RewindRequired when a newly-stored event is older than the cursor, keeping the earliest late event" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Rewind", "Detection"]}
-- Out-of-order detection: if event_id is older than the cursor's last_event_id,
-- the perspective missed this event and needs a rewind from snapshot.
IF EXISTS (
  SELECT 1 FROM wh_perspective_cursors pc
  WHERE pc.stream_id = v_event.v_stream_id
    AND pc.perspective_name = v_event.v_perspective_name
    AND pc.last_event_id IS NOT NULL
    AND v_event.v_event_id < pc.last_event_id
) THEN
  UPDATE wh_perspective_cursors
  SET status = status | 32,               -- RewindRequired flag (1 << 5)
      rewind_trigger_event_id = v_event.v_event_id
  WHERE stream_id = v_event.v_stream_id
    AND perspective_name = v_event.v_perspective_name
    AND (rewind_trigger_event_id IS NULL OR v_event.v_event_id < rewind_trigger_event_id);
END IF;
```

Two guarantees fall out of this:

- The **RewindRequired flag** is bit `32` (`1 << 5`) OR-ed onto the cursor `status`.
- `rewind_trigger_event_id` always holds the **earliest** late event seen — the `WHERE` clause only overwrites it with a *smaller* id — so the replay reaches back far enough to cover every late arrival.

There is a second, belt-and-suspenders detection path in `complete_perspective_cursor_work` (the function that records a runner's completion). After marking the events a runner actually processed, it looks for any still-unprocessed perspective event with an id *below* the cursor — an event that slipped in during processing and was never applied — and flags RewindRequired for it too. That same completion function **clears** `rewind_trigger_event_id`, `rewind_flagged_at`, and `rewind_first_flagged_at` on a successful run, resetting the cursor so a repaired stream does not rewind in a loop.

The **inbox emit chain** (`_emit_event_store_chain_for_inbox`, migration 100) declares the rewind for *received* events, the path every cross-service delivery and every stream-integrity backfill takes. This matters most for **reconciliation**: a backfilled event keeps its origin position, so the moment its work item is created the system already knows it slots below the cursor, while its freshly stamped local `commit_sequence` sits *above* the cursor, which makes the straggler invisible to any later runtime inversion comparison. Reconcile therefore **self-declares** the rewind at work-item creation; no heuristic detection is possible or needed.

**The straggler is found by the replay's order** ([#2551](https://github.com/whizbang-lib/whizbang/issues/2551), migration 574; [#2788](https://github.com/whizbang-lib/whizbang/issues/2788), migrations 901 and 903). A replay moves a received event only within its own origin's places, so a stored event is a straggler exactly when the replay folds it before an event of its origin that the cursor already applied (one at or below the cursor's version). Between two events that both carry an origin position, the positions decide: an event whose id sorts above the cursor's but whose position is below it is a straggler, and an event of another origin with a lower id is not. When either event has no origin position, the comparison is the replay's own rule over every applied event of the origin, read from the cursor's [origin marks](#origin-marks). The earliest straggler, and the earlier of it and an existing trigger, are chosen by stream version. See [receive order](../event-store/version-ordering#receive-order).
{verified: ReconcileRewindDeclarationSqlTests.InboxEmitChain_LateEventBelowCursor_DeclaresRewindOnTheCursorAsync, ReconcileRewindDeclarationSqlTests.InboxEmitChain_EventAboveCursor_DoesNotDeclareRewindAsync, ReconcileRewindDeclarationSqlTests.InboxEmitChain_AnotherOriginsEvent_WithALowerId_DoesNotDeclareRewindAsync}

**Why every applied event, and not only the cursor's last** (#2788). The replay merges an event without an origin position among all of its origin's events by id ([replay ordering](#replay-ordering)). Before migration 901 the receive chain compared such an event with the cursor's last applied event of its origin alone. An origin stores the events of one millisecond with ids in no order relative to their positions, so a late creating event could sort above the cursor's last update and below an earlier one: the replay folded it first, the chain declared nothing, and the row kept its arrival-order fold. For a perspective that keeps no row for a stream it has not seen created, every update before the creating event was lost. Keeping the cursor's fold equal to the replay's order is also what lets the later [position fill](../../resilience/stream-integrity#filling-missing-origin-positions) repair the row: the fill rewinds when the replay order before the fill differs from the order after it, which is the right test only while the cursor folded the "before" order. An unpositioned event whose id sorts above every applied event of its origin is folded last by the replay, as it arrived, so it declares nothing and costs no rewind.
{verified: UnpositionedStragglerDeclarationSqlTests.UnpositionedLateEvent_WhoseIdSortsBetweenTheAppliedEvents_DeclaresTheRewindAsync, UnpositionedStragglerDeclarationSqlTests.PositionedLateEvent_BeforeAnAppliedPosition_WhileTheCursorsLastEventHasNone_DeclaresTheRewindAsync, UnpositionedStragglerDeclarationSqlTests.UnpositionedLateEvent_WhoseIdSortsAboveEveryAppliedEvent_DoesNotDeclareAsync, UnpositionedStragglerDeclarationSqlTests.UnpositionedLateEvent_AnotherOriginsAppliedEventWithAHigherId_DoesNotDeclareAsync, UnpositionedStragglerDeclarationSqlTests.PositionedLateEvent_AfterTheAppliedPositions_DoesNotDeclare_WhateverTheIdsAsync, PerspectiveRewindLoopTests.AnUnpositionedCreatingEvent_WhoseIdSortsBetweenTheAppliedUpdates_IsFoldedFirstByTheRewindItDeclaresAsync}

### The cursor generation {#cursor-generation}

A perspective worker keeps a stream's cursor in memory once it has read it, for as long as the stream stays busy (`PerspectiveStreamAffinityOptions.IdleEvictionWindow`, 15 minutes by default). A rewind that another writer asks for afterwards (the receive chain's [straggler declaration](#detection), the [position fill](../../resilience/stream-integrity#filling-missing-origin-positions), a repair) is written to the cursor row, which that worker would not read again: it applied the stream live, and its completion settled the flag. The rewind was lost (#2788).

Each cursor row carries a **generation** (migration 902). A trigger raises it whenever a writer asks for a rewind: the flag is set, a trigger event is named, a flag time is stamped, or the replay frontier is cleared. A cursor inserted already flagged starts at generation 1. Settling a rewind, or advancing a position, never raises it, so an ordinary completion never invokes the trigger.

- **The worker sees it on every row it fetches.** The drain fetch returns each row's cursor generation, read once per stream and perspective inside the fetch's own statement. When it differs from the one the worker read, the worker drops its cached cursor and reads it again, once for the stream and perspective in that batch, and a flag the cursor now carries is rewound before anything is applied. Each such re-read is counted on `whizbang.perspective.cursor_generation_mismatches` ([metrics](#metrics)).
- **A completion names the generation its run read.** When the stored generation has moved on, a writer asked for a rewind while the run applied the stream: the completion leaves the cursor as it is, its flag, trigger and position included, and only retires the run's events (the rewind replays them from the store). The stream is worked again through the rewind. Both completion paths, the immediate one and the batched one, apply this fence.
- **Rolling deploys are safe.** A completion that names no generation, as from an instance that predates the column, is written as before. A cursor restored from an archive's parked record names no generation either; a missing generation reads as 0.

```mermaid{caption="A rewind asked for after the worker cached the cursor raises the generation. The worker sees the newer generation on the fetched row, reads the cursor again and rewinds; a completion that names the older generation would leave the cursor as it is." tests=["PerspectiveWorkerDeepPathDrainTests.DrainMode_ARewindAskedForAfterTheCursorWasCached_IsSeenOnTheFetchedRow_AndRewoundAsync", "CursorGenerationSqlTests.ABatchedCompletion_WithAStaleGeneration_LeavesTheNewerRewindAndThePosition_ACurrentOneIsWrittenAsync"]}
sequenceDiagram
    participant Chain as Receive chain
    participant Cursor as Cursor row
    participant Worker as Perspective worker
    Worker->>Cursor: read cursor (generation 4)
    Note over Worker: cursor cached
    Chain->>Cursor: flag a rewind for a late event
    Note over Cursor: trigger raises generation to 5
    Worker->>Cursor: drain fetch (each row carries generation 5)
    Note over Worker: 5 differs from cached 4:<br/>count a mismatch, drop the cache
    Worker->>Cursor: read cursor again (flagged, generation 5)
    Worker->>Worker: rewind, then apply
    Worker->>Cursor: completion naming generation 5 is written
    Note over Cursor: a completion naming 4 would<br/>leave flag, trigger and position
```

A rewind asked for between a worker's fetch and its write can still show the row folded in arrival order until the rewind runs, as any [declared rewind](#detection) does. A perspective that must never show that row opts into [the strict order guarantee](#order-guarantee).

| Writer | Raises the generation |
|---|---|
| Receive chain declares a straggler | Yes |
| Position fill reorders a perspective's events | Yes |
| A repair or an operator flags a cursor | Yes |
| Worker completion (live or rewind) | No |

{verified: CursorGenerationSqlTests, PerspectiveWorkerDeepPathDrainTests.DrainMode_ARewindAskedForAfterTheCursorWasCached_IsSeenOnTheFetchedRow_AndRewoundAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AFetchedGenerationEqualToTheCachedOne_ReadsNoCursorAgainAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AGenerationTheReReadDoesNotReach_IsReadOnceForThePair_AndTheDrainCompletesAsync, PerspectiveCursorCacheGenerationTests}

### Order guarantee {#order-guarantee}
{verified: PerspectiveOrderGuaranteeTests.WorkerOptions_DefaultToRepairsAfterAsync, PerspectiveOrderGuaranteeTests.ADeclaredGuarantee_OverridesTheServices_AndAnUndeclaredPerspectiveTakesItAsync, PerspectiveOrderGuaranteeGeneratorTests.APerspectiveThatDeclaresNeverShowsStaleOrder_IsRegisteredWithItAsync, PerspectiveOrderGuaranteeGeneratorTests.APerspectiveThatDeclaresRepairsAfter_IsRegisteredWithIt_SoAStrictServiceDoesNotOverrideItAsync, StrictOrderWriteFenceSqlTests.AfterARewindIsAskedFor_RepairsAfterWritesTheArrivalOrderRow_NeverShowsStaleOrderWritesNothingAsync, StrictOrderWriteFenceSqlTests.TheSink_AStaleFence_LandsNowhere_ACurrentOne_AndAnUnfencedOne_AreWrittenAsync, StrictOrderWriteFenceSqlTests.ThePerPairUpsert_AStaleFenceThrows_ACurrentOneWrites_AndAPairWithNoCursorWritesAtZeroAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AStrictPair_AppliesWithItsCursorFenceInScope_ARelaxedOneWithNoneAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AStrictWriteWhoseCursorMoved_IsRedoneThroughTheRewind_NotFailedAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AStrictPairWhoseRedoIsStoppedToo_TakesTheFailurePath_OnceAsync}

A rewind can be asked for while the worker is applying a stream: the receive chain judges a late event a straggler, or
an origin position moves an event elsewhere in the replay. [The cursor generation](#cursor-generation) makes sure the
rewind runs, but a row written in that moment still shows its events in arrival order until it does. Each perspective
chooses what its rows promise meanwhile ([#2788](https://github.com/whizbang-lib/whizbang/issues/2788)).

| Guarantee | What a reader can see | Cost |
|---|---|---|
| `RepairsAfter` (default) | A row written while a rewind was being asked for can show its events in arrival order until the rewind runs and repairs it | None |
| `NeverShowsStaleOrder` (opt-in) | Never a row the stream has been told is in the wrong order | One probe of the cursor's key per row write, and a share lock on the cursor row until the write commits; other perspectives' writes are unchanged |

Under `NeverShowsStaleOrder` each row write carries the cursor generation the worker read and checks it in its own
statement (`wh_hold_cursor_generation`, migration 906), on every write path: set-based writes, per-stream writes, purges
and rewinds. A write whose cursor moved on lands nowhere (SQLSTATE `WHF03`). That is not a failure: the worker reads the
cursor again and redoes the stream through the rewind it now finds, once; a second stop in the same pass takes the
normal failure path.

```mermaid{caption="Under NeverShowsStaleOrder a row write prepared before a rewind was asked for lands nowhere, and the worker redoes the stream through the rewind; under RepairsAfter the arrival-order row is written and repaired later." tests=["StrictOrderWriteFenceSqlTests.AfterARewindIsAskedFor_RepairsAfterWritesTheArrivalOrderRow_NeverShowsStaleOrderWritesNothingAsync", "PerspectiveWorkerDeepPathDrainTests.DrainMode_AStrictWriteWhoseCursorMoved_IsRedoneThroughTheRewind_NotFailedAsync"]}
sequenceDiagram
    participant Worker as Perspective worker
    participant Cursor as Cursor row
    participant Chain as Receive chain
    Worker->>Cursor: read cursor (generation 4)
    Worker->>Worker: fold the stream in arrival order
    Chain->>Cursor: flag a rewind (generation 5)
    Worker->>Cursor: row write holding generation 4
    Note over Cursor: 4 is not 5: the write lands nowhere
    Worker->>Cursor: read cursor again (flagged, generation 5)
    Worker->>Worker: rewind, fold in replay order
    Worker->>Cursor: row write holding generation 5 lands
```

Choose it per perspective with the attribute, or for the whole service with
`Whizbang:Workers:Perspective:OrderGuarantee`. A perspective's own `[PerspectiveOrderGuarantee]` wins over the service's
setting in either direction: one that declares `RepairsAfter` keeps it in a strict service.

```csharp{title="A perspective that never shows a stale order" description="Opt one perspective into the strict order guarantee; the generator registers it so the worker knows it without reflection" category="Configuration" difficulty="INTERMEDIATE" tags=["Perspectives", "Rewind", "Order Guarantee"] tests=["PerspectiveOrderGuaranteeGeneratorTests.APerspectiveThatDeclaresNeverShowsStaleOrder_IsRegisteredWithItAsync"]}
[PerspectiveOrderGuarantee(PerspectiveOrderGuarantee.NeverShowsStaleOrder)]
public class OrderPerspective : IPerspectiveFor<OrderModel, OrderPlaced> {
  public OrderModel Apply(OrderModel currentData, OrderPlaced @event) => currentData;
}
```

```json{title="The service's default" description="Every perspective that declares no guarantee takes the service's" category="Configuration" difficulty="BEGINNER" tags=["Perspectives", "Configuration", "Order Guarantee"]}
{
  "Whizbang": {
    "Workers": {
      "Perspective": {
        "OrderGuarantee": "NeverShowsStaleOrder"
      }
    }
  }
}
```

#### Under a rebuild {#order-guarantee-rebuild}
{verified: PerspectiveRebuilderStrictHoldTests.Rebuild_OfAStrictPerspective_HoldsEachBatchBeforeWritingIt_AndEveryWriteCarriesItsHoldAsync, PerspectiveRebuilderStrictHoldTests.Rebuild_InPlaceOfEveryStream_AndTheAuditsRebuildOfOneStream_HoldTheirStreamsAsync, PerspectiveRebuilderStrictHoldTests.Rebuild_OfAPerspectiveStrictByTheServicesOption_HoldsItsStreamsAsync, PerspectiveRebuilderStrictHoldTests.Rebuild_OfAPerspectiveThatIsNotStrict_TakesNoHold_AndWritesAsBeforeAsync, PerspectiveRebuilderStrictHoldTests.Rebuild_OfAStrictPerspective_WithNoHoldsRegistered_IsRefused_AndWritesNothingAsync, PerspectiveRebuilderStrictHoldTests.Rebuild_AStreamWhoseHoldWasLostBeforeItsCursor_FailsThatStream_AndKeepsTheOthersAsync, PerspectiveRebuilderStrictHoldTests.Rebuild_AStreamThatFails_IsReleased_SoAWorkerResumesItAtOnceAsync, PerspectiveRebuilderStrictHoldTests.Rebuild_AHeldStreamWithNothingToReplay_IsReleased_NotWrittenThroughItsHoldAsync, StrictOrderRebuildHoldSqlTests.TakingAHold_RaisesTheGeneration_AndGivesAStreamWithNoCursorOneAtGenerationOneAsync, StrictOrderRebuildHoldSqlTests.WhileHeld_AWorkersWriteIsRefusedAtAnyGeneration_TheRebuildsIsWrittenAsync, StrictOrderRebuildHoldSqlTests.ALapsedHold_OrAnotherRebuildsHold_RefusesTheRebuildsWrite_AndALapsedOneLetsTheWorkerWriteAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AStrictPairARebuildHolds_IsLeft_AndItsCursorIsReadAgainOnTheNextLapAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AFlaggedRewindOfACursorARebuildHolds_Waits_NeitherRewoundNorFailedAsync}

A rebuild in place of a strict perspective (every stream, named streams, or the integrity audit's rebuild of one)
holds each batch of streams before it writes them (`wh_take_rebuild_holds`). Taking the hold raises the cursor's
generation, so a worker's write that read the cursor before the rebuild is refused, and while the hold is live any
worker write is refused. A worker that meets a held cursor leaves the stream (drain, claimed path or flagged rewind)
without counting a failure, and reads it again once the rebuild releases it or the hold lapses. The rebuild writes each
held stream's cursor through its hold, which releases it; a stream that fails or replays nothing is released.

A rebuild that stalls past `Whizbang:Perspectives:Rebuild:StrictHoldTimeout` (default 2 minutes) loses its holds. Its own
late writes are then refused, and its streams are reported failed rather than written over a worker that resumed.

A blue-green rebuild needs no hold: it writes a shadow table no worker writes. A host with no rebuild holds registered
refuses to rebuild a strict perspective in place ([the error](../../operations/diagnostics/error-reference#strict-perspective-rebuild-without-holds));
both storage drivers register them.

#### What strict mode refuses {#order-guarantee-refusals}
{verified: StrictPerspectiveCollectiveAnalyzerTests.AStrictPerspective_WhoseModelACollectiveIsAppliedTo_IsAnError_NamingThePerspectiveAndTheEventAsync, StrictPerspectiveCollectiveValidatorTests.AServiceWideStrictGuarantee_RefusesTheHost_NamingThePerspectiveAndTheCollectiveEventAsync, StrictPerspectiveCollectiveValidatorTests.ADeclaredStrictPerspective_IsRefusedToo_WhateverTheServiceSetsAsync}

A [collective event](../messaging/collective-events) is written by predicate over many rows, outside any stream's
cursor, so a strict perspective cannot have one applied to its model. The build refuses it
([WHIZ301](../../operations/diagnostics/whiz301)); when strictness comes from the service-wide option, which the build
cannot see, the host refuses to start and names each perspective and the collective event
([the error](../../operations/diagnostics/error-reference#strict-perspective-with-a-collective-event)).

#### Every write path {#order-guarantee-paths}
{verified: StrictOrderWritePathGuardTests.EveryTypeThatWritesPerspectiveRows_CarriesTheCursorFence_OrIsExemptWithAReasonAsync, StrictOrderWritePathGuardTests.EveryFunctionThatWritesATableNamedAtRunTime_CarriesTheCursorFence_OrIsExemptWithAReasonAsync, StrictOrderWritePathGuardTests.TheGuard_FlagsAnUnfencedPath_AndAStaleExemption_AndPassesAFencedOneAsync}

A guard test finds every path that writes perspective rows by machine and fails unless it carries the fence or is
exempt with a reason: the set-based sink and writer, the per-stream stores of both drivers (writes and purges), the
upsert strategies, the collective executors (refused, above), the stream purger and the table swapper (removals and the
blue-green shadow), and each SQL function that writes a table named at run time (removals, archive moves, ledger and
partition maintenance). A new writer cannot opt out by forgetting.

### Origin marks {#origin-marks}

The receive chain decides whether a late event is a straggler from the cursor row it already reads (migration 903). For each origin whose events the perspective applied, the cursor keeps four high-water marks:

| Mark | What it holds |
|---|---|
| Position | The highest origin position applied |
| Id | The highest id applied |
| Unpositioned id | The highest id among applied events that came without a position |
| Positioned id | The highest id among applied events that came with one |

The stream's first origin is kept in columns; any other origin is kept in a small map on the same row. With the four marks the test is the replay's own rule ([replay ordering](#replay-ordering)), exactly:

- **A late event with a position** is a straggler when an applied position comes after its own, or when an applied event without a position has an id above both its own and every applied positioned id (the replay then places that event after the late one).
- **A late event without a position** is a straggler when any applied event of its origin has a higher id.
- **Another origin's marks** never decide: the replay keeps the arrival order between origins.

```mermaid{caption="How the receive chain judges a late event of an origin: from the cursor's marks when they are complete, otherwise by walking the applied events of the origin." tests=["CursorOriginMarksSqlTests.WithCompleteMarks_AnUnpositionedNewcomerBelowTheHighestAppliedId_DeclaresAsync", "CursorOriginMarksSqlTests.WithCompleteMarks_APositionedNewcomer_BeforeAnUnpositionedEventTheReplayPlacesLater_DeclaresAsync", "CursorOriginMarksSqlTests.ACursorFromAnotherWriter_StaysIncomplete_UntilARewindRecomputesItFromThePerspectivesEventsAsync"]}
flowchart TD
    Late["Late event of origin O stored"] --> Complete{"Cursor's marks<br/>complete?"}
    Complete -->|No| Walk["901's check: walk the applied<br/>events of O at or below the cursor"]
    Complete -->|Yes| Positioned{"Late event has<br/>a position?"}
    Positioned -->|Yes| P["Straggler when O's position mark is after it,<br/>or O's unpositioned-id mark is above<br/>its id and O's positioned-id mark"]
    Positioned -->|No| U["Straggler when O's id mark<br/>is above its id"]
    P --> Flag["Flag the rewind"]
    U --> Flag
    Walk --> Flag
```

**Under stream order rule 2** ([origin version order](../event-store/origin-version-order), migration 1201) two events of an origin that both carry an origin stream version are ordered by it, so the test reads the version marks first: with every applied event of the origin versioned, a versioned late event is a straggler exactly when an applied version is after its own, whatever the commit sequences say. An update that arrives after its creating event is then no straggler though its commit sequence is the lower one. Elsewhere the test above stands, which declares when either position places an applied event after the late one. While an instance of an earlier release is live, rule 1 is in force and the test is the one above, unchanged.
{verified: CursorOriginMarksSqlTests.UnderRuleTwo_AnUpdateArrivingAfterItsCreatingEvent_IsNoStraggler_ThoughItsSequenceIsLowerAsync, CursorOriginMarksSqlTests.UnderRuleTwo_TheMarks_DeclareWhenTheReplayNeedsIt_AndExactlyThatWhenEveryEventIsVersionedAsync}

**The marks are a screen; the one order decides** (migration 1431, #3165). The tests above are cheap and stay on the
inbox hot path, but they are a screen, not the verdict. When an origin's commit sequences run against its stream
versions they flag events the replay does not move: under rule 2, a newcomer at origin version 5 after an applied
version 4, whose sequence 10 sits below an applied 11, was flagged, and each such flag cost a rewind. So the receive
chain confirms only the events the screen flags, against `wh_received_stream_order`, the one SQL implementation of a
stream's order ([the order](../../operations/infrastructure/resequencing-received-streams#the-order)), over the event
types the perspective reads: a flagged event is a straggler only when the order places an event of its origin at or
below the cursor's version after it. The confirmation is the `THEN` of a `CASE` on the screen, so an **unflagged
receipt reads and writes exactly what it did**, row for row; a flagged one adds one read of the stream. A property test
receives each late event under the earlier definition and under 1431's and holds 1431's verdict to "the screen flagged
it and the replay needs it", under both rules, on complete marks and on incomplete cursors. On an incomplete cursor
the screen itself is unchanged, and under rule 1 it can still miss a straggler: a known follow-up. A guard test fails if
the receive chain stops confirming through the one order.
{verified: CursorOriginMarksSqlTests.TheVerdict_IsTheScreensFlagConfirmedByTheReplay_UnderEachRule_WhateverTheMarksAsync, CursorOriginMarksSqlTests.UnderRuleTwo_AnEventAfterTheAppliedVersion_WithALowerSequence_IsNoStraggler_OnCompleteMarksAsync, CursorOriginMarksSqlTests.UnderRuleTwo_AnEventAfterTheAppliedVersion_WithALowerSequence_IsNoStraggler_OnAnIncompleteCursorAsync, CursorOriginMarksSqlTests.UnderRuleTwo_AnEventBeforeTheAppliedVersion_IsStillDeclared_OnAnIncompleteCursorAsync, CursorOriginMarksSqlTests.AnUnflaggedReceipt_ReadsWhatItReadBeforeTheConfirmation_AndAFlaggedOneReadsTheStreamOnceAsync, StreamOrderOneImplementationGuardTests.TheReceiveChain_ConfirmsEveryFlaggedStraggler_ThroughTheOneOrderAsync}

The completion writes the marks in the statement that already writes the cursor: a live run's merged in, a rewind's recomputed from the events it replayed. A cursor made by the perspective's first run has complete marks. One made by another writer, or one that existed before the marks did, has none yet: for it the chain still walks the stream's applied events of the origin, as migration 901 does, until its next rewind recomputes them. Wherever the cursor's fold is the replay's order, the marks and the walk decide alike.

Reading the marks costs the same at any stream length: measured at 100 to 100,000 applied events, 8 shared buffers for the whole check (the cursor row included), against 12 for the earlier one-event probe and up to 4,744 for the walk.

{verified: CursorOriginMarksSqlTests, CursorOriginMarksSqlTests.TheMarks_DeclareExactlyWhenTheReplayNeedsIt_AndAs898sWalkDoesAsync, PerspectiveRewindLoopTests.AnUnpositionedCreatingEvent_WhoseIdSortsBelowTheAppliedUpdates_IsFoldedFirstByTheRewindItDeclaresAsync}

### A rewind never reaches below the reap floor {#reap-floor}

A rewind replays stored events, so it can only start where they can still be read. An
[ephemeral](../events/ephemeral-events#reap-gates) stream keeps its pointer rows after the reap has deleted its bodies,
and a path that decides from those rows alone (the [origin-position fill](../../resilience/stream-integrity#filling-missing-origin-positions)
is one) can name a trigger whose body is gone. `_wh_rewind_perspectives_from` therefore starts each rewind at the
**reap floor** (#2591, migration 600): the first event at or after the trigger that still has a body and that the
perspective reads. When there is none, the rewind is skipped: the cursor is not flagged, its snapshots stay, and
nothing is queued. When the floor is above the trigger, the replay starts from the snapshot below the floor. That is the
best state available, not a full refold of the reaped history: the reaped events stay folded in the order they were
first applied, because their bodies are gone. See [the reap floor](../../resilience/stream-integrity#a-rewind-never-reaches-below-the-reap-floor)
for the cases and the counter, and [unreadable stored events](../../operations/workers/perspective-worker#unreadable-stored-events)
for what the worker does with a row queued without its body by any other path.
{verified: OriginPositionFillSqlTests.Fill_ThatReordersAStreamWhoseBodiesWereAllReaped_QueuesNoReplay_AndLeavesTheCursorAndItsSnapshotAsync, OriginPositionFillSqlTests.Fill_ThatReordersAStreamWhoseEarliestBodiesWereReaped_RewindsFromTheFirstEventWithABodyAsync, OriginPositionFillSqlTests.Rewind_FromAReapedTrigger_WithNothingReadableAfterIt_FlagsDeletesAndQueuesNothingAsync}

### A rewind starts only from an event the perspective reads {#read-floor}

The reap floor counts only events of a type the perspective's association rows name (#2601, migration 660). A trigger the
perspective does not read moves up to the first event at or after it that it does read, and a perspective with no
association rows reads nothing, so no rewind is raised for it. A rewind flagged from an unread event used to be queued
for a perspective no drain pair ever formed for, so it never ran. See
[the read floor](../../resilience/stream-integrity#a-rewind-starts-only-from-an-event-the-perspective-reads) for the
rules, why a perspective with no association rows reads nothing, and the one-off repair of what a database already holds.

### A flagged rewind with nothing to apply {#a-flagged-rewind-with-nothing-to-apply}
{verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_AFlaggedCursorWhoseRowHoldsATypeThisServiceDoesNotRegister_IsRewound_AndItsRowCompletedAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AFlaggedCursorWhoseRowHoldsAKnownTypeItDoesNotRead_IsRewound_AndItsRowCompletedAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AnUnflaggedCursorsRowItDoesNotRead_IsLeftAsBefore_WithNoRewindAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AFlaggedCursorWhoseRewindThrows_FailsItsRowsForTheBoundedRetryAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AFlaggedCursorWhoseRewindDoesNotComplete_LeavesItsRowsPendingAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AFlaggedCursorOfAPerspectiveWithNoRunnerHere_IsNotRewoundHereAsync, ReapedBodyBatchIsolationTests.ARewindFromAnEventThePerspectiveDoesNotRead_Completes_AndTheCursorIsNoLongerFlaggedAsync}

A drain pair forms only for an event its perspective applies, so a cursor flagged RewindRequired whose queued rows hold
no such event (a type this service does not register, or one it registers that the perspective does not read) would
never be rewound by the pair path. The drain therefore looks, after reading a batch, for the (stream, perspective) rows
their perspective does not apply, reads those streams' stored cursors in one batch, and for each one flagged with a
trigger runs the rewind from the stored trigger, in its own scope and under the pair's affinity gate, as a drain pair's
rewind runs (EventId 93, Information):

| The rewind | Its rows |
| --- | --- |
| Completes | Completed, and the cursor's completion reported, which clears the flag |
| Finds no event to apply | Completed together with clearing the flag. See [A replay with nothing to apply](#a-replay-with-nothing-to-apply) |
| Is refused because the history it needs is gone | Completed together with clearing the flag. See [A refused rewind](#a-refused-rewind) |
| Throws | Failed (EventId 58), so the bounded retry and the dead-letter bound apply |
| Does not complete (a stream lock held elsewhere) | Left for the next lease |

Only a flagged cursor takes this path, so a batch in which every row's perspective applies its event pays one lookup per
row and nothing else. An unflagged row of a type the perspective does not read is left as before: a newer instance may
read it during a rolling deploy. A perspective with no runner here is left to
[the cleanup step](#perspectives-no-longer-registered).

### A replay with nothing to apply {#a-replay-with-nothing-to-apply}
{verified: ReapedBodyBatchIsolationTests.AFlaggedStreamAPerspectiveReadsNothingOf_IsReplayedAtMostOnce_AndIsFinishedAsync, ReapedBodyBatchIsolationTests.AnUpgrade_FinishesTheRewindsWithNothingToReplay_ThatTheEarlierRepairDidNotSeeAsync, EmptyRewindSettleSqlTests.Settle_ARewindWithNothingToApply_ClearsTheFlag_CompletesItsRow_AndMovesNothingElseAsync, EmptyRewindSettleSqlTests.Settle_AfterANewerFlag_ChangesNothingAsync, EmptyRewindSettleSqlTests.Settle_WhenTheStoreHoldsAnEventThePerspectiveReadsAfterTheTrigger_ChangesNothingAsync, EmptyRewindSettleSqlTests.Repair_ClearsTheCursorsWithNothingToReplay_LeavesTheRest_AndRunsOnceAsync}

A flagged stream may hold no event its perspective reads. This happens when a perspective once read the stream's event
types and was later changed to read others: its cursor and its row remain, and nothing on the stream applies any more.
A rewind of such a stream reads to the end and applies nothing.

That rewind is finished, once. The store clears the flag and completes the rows the rewind ran for in one transaction
(`wh_settle_empty_rewind`, migration 1881), and the worker logs EventId 104. The read model's row and the cursor's
position stay as they are: no event says they should change.

The flag and the rows finish together because a newer flag from the same trigger queues no row of its own. Completing
the row alone would lose that rewind. So nothing is written (EventId 105), and the rows wait for the next lease, when:

- the cursor was flagged again while the replay ran (its [generation](#cursor-generation) moved on); or
- the store holds an event at or after the trigger, or a queued row's event, that the perspective's association rows
  name and that has a body. It was stored while the replay ran, or, during a rolling deploy, a newer instance reads it
  and the instance that replayed does not.

The next lease asks the store again and does not replay a stream that has not changed.

Such a rewind used to be reported as neither completed nor failed. The flag and the rows stayed, and the stream was
replayed on every lease without end, with no failure for the dead-letter bound to count
([#3464](https://github.com/whizbang-lib/whizbang/issues/3464)). An upgrade settles the cursors already in that state
once per database (migration 1882).

A custom `IWorkCoordinator` implements `SettleEmptyRewindAsync` to finish these rewinds. Its default settles nothing and
leaves the rows for the next lease.

### A refused rewind {#a-refused-rewind}
{verified: EmptyRewindSettleSqlTests.SettleRefused_ARefusedRewind_ClearsTheFlag_CompletesItsRow_AndMovesNothingElse_WhateverElseTheStreamHoldsAsync, EmptyRewindSettleSqlTests.SettleRefused_AfterANewerFlag_ChangesNothingAsync, EmptyRewindSettleSqlTests.SettleRefused_AQueuedRowANewerInstanceReads_StaysQueued_AndTheFlagStillGoesAsync}

A rewind is refused when the history it needs is gone: an ephemeral stream that was reaped with no snapshot before the
late event, or a stream whose [archive was deleted](#deleted-archive). The late event is dropped and nothing is replayed.

When the flag came from an event the perspective does not read, the store clears the flag and completes the rows in one
transaction (`wh_settle_refused_rewind`, migration 2000). The dropped event is counted on
`whizbang.perspective.stragglers_dropped` and logged once (EventId 106). The read model's row and the cursor's position
stay as they are.

What else the stream holds does not matter, because a refused rewind did not read it. If a rewind was asked for again
meanwhile, nothing is written (EventId 107) and the next lease asks again. A queued row that only a newer instance reads,
during a rolling deploy, stays queued for it.

Before, such a flag and its rows stayed, and every lease asked for the same rewind
([#3478](https://github.com/whizbang-lib/whizbang/issues/3478)). A custom `IWorkCoordinator` implements
`SettleRefusedRewindAsync` to finish these rewinds.

### A flag with no queued work {#a-flag-with-no-queued-work}
{verified: FlaggedRewindCarrySqlTests.Carry_AFlaggedCursorWithNoQueuedWork_QueuesItsTrigger_ClearsItsFrontier_AndDropsTheSnapshotsFromTheTriggerAsync, FlaggedRewindCarrySqlTests.Carry_LeavesACursorWithQueuedWork_AnUnflaggedOne_TheCollectiveSinks_AndOneWhoseTriggerTheStoreDoesNotHoldAsync, FlaggedRewindCarrySqlTests.Carry_AFlagWithNothingReplayable_IsCleared_AndATriggerWithoutABody_IsMovedToItsFloorAsync, FlaggedRewindCarrySqlTests.Carry_TakesAtMostItsBound_TheNextPassTakesTheRest_AndACarriedFlagWaitsForItsRetryAsync, FlaggedRewindCarrySqlTests.Carry_SkipsACursorAnotherTransactionHolds_AndABoundOfZeroCarriesNothingAsync, FlaggedRewindCarryStepTests.Carry_AsksTheCoordinatorWithTheConfiguredBoundAndRetry_AndCountsAndLogsWhatItCarriedAsync, FlaggedRewindCarryStepTests.Carry_AFlagItCleared_IsLoggedAtWarning_AndCountedAsync, FlaggedRewindCarryStepTests.Carry_IsSkipped_WhenRewindsAreOff_TheBoundIsZero_OrThereIsNoCoordinatorAsync}

A rewind runs from a drain pair, and a drain pair forms only when perspective work is queued for the stream. A cursor
can be flagged `RewindRequired` while nothing is queued for its stream: an operator sets the flag by hand, a maintenance
step declares it, or the queued row that carried it was dead-lettered. Such a cursor was never rewound until a new event
happened to arrive ([#2811](https://github.com/whizbang-lib/whizbang/issues/2811)). The flag itself is now the request:
the work that carries it is queued for it (`wh_carry_flagged_rewinds`, migration 916).

- **At startup**, the [rewind scan](#startup-scan) queues the trigger of every flagged cursor it finds with nothing
  queued. In Blocking mode the read-model barrier then clears as those cursors are rewound, instead of waiting to its cap.
- **While running**, the `flagged-rewind-carry` maintenance step does the same each maintenance pass, for flags raised
  after the start. It runs in the maintenance cycle, so it is housekeeping-gated and runs on the maintainer.

Carrying a flag declares the rewind again from the cursor's own trigger, the same way every rewind is declared:

1. The trigger is floored to the first event at or after it that still has a body and that the perspective reads
   ([the reap floor](#reap-floor)). A flag whose trigger has no such event can never replay anything, so it is
   **cleared**, logged at Warning and counted on `whizbang.perspective.flagged_rewinds_cleared`; the read model keeps
   what it holds.
2. The perspective's snapshots at the trigger's version or above are dropped.
3. The cursor's replay frontier is cleared. A frontier at or above the trigger would mark the queued trigger as already
   replayed, and the drain would complete it without rewinding.
4. The trigger is queued at background priority, at its stream version. A drain pair forms and rewinds the stream.

```mermaid{caption="A flagged cursor with no queued work is carried: its trigger is floored, the snapshots and frontier cleared, and the trigger queued, so a drain pair forms and rewinds the stream." tests=["FlaggedRewindCarrySqlTests.Carry_AFlaggedCursorWithNoQueuedWork_QueuesItsTrigger_ClearsItsFrontier_AndDropsTheSnapshotsFromTheTriggerAsync", "FlaggedRewindCarrySqlTests.Carry_AFlagWithNothingReplayable_IsCleared_AndATriggerWithoutABody_IsMovedToItsFloorAsync"]}
flowchart TD
  A[Cursor flagged RewindRequired] --> B{work queued for<br/>the stream?}
  B -- yes --> C[left to the drain pair]
  B -- no --> D{an event at or after the trigger<br/>with a body the perspective reads?}
  D -- no --> E[flag cleared, Warning,<br/>flagged_rewinds_cleared]
  D -- yes --> F[drop snapshots from the floor,<br/>clear the replay frontier]
  F --> G[queue the trigger at background priority]
  G --> H[drain pair forms and rewinds]
```

**Across instances.** The carry takes the flagged cursors `FOR UPDATE SKIP LOCKED`, so two instances never carry the
same cursor and neither waits on the other. The queued row is claimed under the claim's normal partition ownership, so
one instance rewinds the pair. A cursor whose work is already queued, or leased by a running drain, is left to that
drain; so are the collective sink's cursor and one whose trigger the event store does not hold.

A carried flag is carried again only after `FlaggedRewindCarryRetryInterval`, so a rewind that fails until its row is
dead-lettered is retried at that cadence rather than on every pass.

| Key (`Whizbang:Perspectives:Rewind:`) | Default | Meaning |
|---|---|---|
| `MaxFlaggedRewindsCarriedPerPass` | `1000` | The most flagged cursors one maintenance pass carries, and the size of each statement the startup scan carries them in. Zero or less carries none. |
| `FlaggedRewindCarryRetryInterval` | `01:00:00` | How long a carried flag waits before it is carried again. |

`Enabled = false` carries nothing, as it rewinds nothing.

**Cost.** A partial index holds only the flagged cursors (`idx_perspective_cursors_rewind_required`, migration 916), so a
pass with nothing flagged reads one index page, and the startup scan's read of the flag uses the same index. The index
changes no completion's write: a completion that keeps its status is still a HOT update. Nothing is added to the drain
or the claim.

**Rolling deploys.** An older instance never calls the carry; the row a newer one queues is an ordinary pending
perspective row any instance drains, rewinding from the flag.

### Execution

The `PerspectiveWorker` picks up a stream whose cursor carries the RewindRequired flag and runs `_executeRewindPathAsync`:

1. **Acquire a stream lock** (`reason = "rewind"`) via `IPerspectiveStreamLocker`. If the lock is held by another instance, the worker logs and **defers** — the stream retries on a later cycle (it does not fail).
2. **Start a keepalive task** that renews the lock while the replay runs.
3. Call `runner.RewindAndRunAsync(streamId, perspectiveName, triggeringEventId, ct)`.
4. The generated runner looks for the **latest snapshot before the trigger** (see [Snapshot selection](#snapshot-selection)). If found, it restores that model and replays forward from the snapshot; if not, it replays from event zero (a full replay).
5. The replay is **in-memory** — events are applied without intermediate DB writes, so Lenses keep seeing the pre-replay model. It is not a single pass: a bounded **catch-up loop** re-reads the event store after each apply pass so events that land *during* the replay window are not lost (see [Catch-up loop](#catch-up-loop)).
6. A **single atomic write** of the model + cursor happens once the loop drains, and then the **keepalive stops and the lock is released** (always, in a `finally`).

```csharp{title="Rewind execution path" description="PerspectiveWorker acquires the rewind lock, runs the generated runner, and releases the lock in a finally" framework="NET10" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Rewind", "Execution"] unverified="PerspectiveWorker rewind lock-and-release execution path; its candidate class PerspectiveWorkerRewindTests has no code-tests-map entry"}
var lockAcquired = await _streamLocker.TryAcquireLockAsync(
    streamId, perspectiveName, _instanceProvider.InstanceId, "rewind", ct);
if (!lockAcquired) {
    // Another instance holds the lock — defer, retry next cycle
    return (Deferred, LockSkipped: true);
}
try {
    using var keepaliveCts = CancellationTokenSource.CreateLinkedTokenSource(ct);
    var keepaliveTask = _startLockKeepaliveAsync(streamId, perspectiveName, keepaliveCts.Token);

    // Restore-from-snapshot-or-full-replay happens inside the runner
    var result = await runner.RewindAndRunAsync(streamId, perspectiveName, rewindTriggerEventId, ct);

    await keepaliveCts.CancelAsync();
} finally {
    await _streamLocker.ReleaseLockAsync(streamId, perspectiveName, _instanceProvider.InstanceId, ct);
}
```

### Snapshot selection {#snapshot-selection}

{verified: ReplayFloorTests, FoldedVersionPrefixTests, PerspectiveRewindLoopTests.AStreamWhoseFirstEventHasTheHighestId_WithASnapshotThere_ConvergesAfterOneRewindAsync, PerspectiveRewindLoopTests.TwoServices_AConsumerStreamWhoseFirstEventHasTheHighestId_ConvergesAfterOneRewind_AndAuditCyclesNeverRewindItAgainAsync}

Inside `RewindAndRunAsync`, the runner restores the nearest snapshot that sits before the late event **in the order the
replay folds the stream** ([replay ordering](#replay-ordering)), then replays from there:

- **What a snapshot holds.** A snapshot is taken at the event with the highest version it holds, and it holds every
  event of the stream up to that version. A live apply snapshots at the highest version it applied. A rewind snapshots
  at the highest version it read, and its intermediate snapshots are taken only where the fold so far is every event up
  to some version (a fold in origin order can hold version 5 before version 4).
- **The candidate.** The store returns the newest snapshot below the late event's version
  (`GetSnapshotFloorAsync`). Commit sequence and event id run backward against the stream for retroactively stamped
  rows and can name a snapshot later than the trigger (#1355).
- **The check.** The runner reads the stream as a full replay reads it and asks `ReplayFloor.Qualifies`: the events the
  snapshot holds must be exactly the first ones in replay order, and the late event must come after them. A
  single-origin stream replays in origin order, which can put an event above the snapshot's version before one it
  holds; such a snapshot holds a fold the replay never produces.
- If the candidate does not qualify, or none exists, or its serialization version is stale, the runner performs a
  **full replay**. It never falls back to a floor chosen in another order: that answer arrives exactly when the floor
  cannot be placed, and a wrong restore point leaves a read model with nothing pending to repair.
- **One exception: a refused tip falls back to the floor.** A perspective that applies ephemeral and durable events
  keeps a [tip snapshot](../events/ephemeral-events#the-tip-snapshot) beside its floor. When the candidate is that tip
  and it cannot be read, or `ReplayFloor.Qualifies` refuses it, the runner restores from the floor below it
  (`GetFloorSnapshotAsync`), judged by the same `ReplayFloor` rule; a floor that does not qualify either means a full
  replay, as before. The tip was only ever a shortcut past the floor, so falling back to the floor never drops the late
  event. A rewind also removes a tip at or above its late event (`DeleteTipSnapshotFromAsync`), as the
  trigger on the cursor table does when the rewind is flagged.
  {verified: TipSnapshotRunnerTests.ATipTheRewindCannotRead_FallsBackToTheFloor_InsteadOfDroppingTheLateEventAsync, TipSnapshotRunnerTests.ATipThatIsNoFloorInReplayOrder_FallsBackToTheFloorAsync, TipSnapshotRunnerTests.ALateEventBelowTheTip_RewindsFromTheFloor_AndTheTipThatMissedItGoesAsync, TipSnapshotSqlTests.ACursorFlaggedForALateEvent_DropsTheTipAtOrAboveIt_AndKeepsTheFloorAsync}
- When that replay needs archived history and the stream's archive was deleted, it refuses instead of replaying (see [A deleted archive](#deleted-archive)).

**Why the floor follows the replay's order (#2379).** A producer emitted three Started events and then a Completed
one within two seconds. The broker dead-lettered the Started events and recovery delivered them up to 85 minutes later,
so the consumer stored Completed at version 1 and the Started events at versions 2 to 4. A replay had folded version 2
then version 1 in origin order and snapshotted the result at version 1. Placed by version alone, that snapshot was a
floor for a trigger at version 2: the rewind restored it and folded the Started events after Completed. Judged by the
replay's order it is not (version 2 comes before version 1 there), the rewind replays in full, and the row ends as the
producer's order gives it: three Started, then Completed. The cost is one extra read of the stream for each rewind
that has a candidate snapshot.

The runner logs the decision it actually made at **Warning** (`Restoring … from snapshot at …` versus `… performing full replay …`). This is the authoritative record of the snapshot-vs-full outcome — the worker-emitted `replay_source`/`has_snapshot` observability signals report something subtly different (see [Snapshot-usage caveat](#snapshot-usage-caveat)).

Snapshots are created automatically during normal processing every `SnapshotEveryNEvents` events applied to the stream since its newest snapshot (default 100) and — during a rewind replay — at additional historical points every `RewindSnapshotIntervalEvents` events (default 10), so future rewinds for "very late" events still find something to roll back to. See [Perspective Snapshots](snapshots.md) for the store interface, `PerspectiveSnapshotOptions`, and tuning.

### A snapshot an archive covers {#archived-snapshot}

{verified: PerspectiveRewindWriteCheckTests.ARewindFromASnapshotTheArchiveCovers_ReadsThroughTheArchive_AboveTheSnapshotsVersionAsync, PerspectiveRewindWriteCheckTests.ARewindFromASnapshotNoArchiveCovers_ReadsOnlyTheHotEventsAfterItAsync, PerspectiveRewindWriteCheckTests.AMarkedSnapshotWithNoVersion_IsNotUsed_TheRewindReplaysFromTheStartAsync}

When part of the stream has been [archived](../events/archive-store#read-through), the snapshot the runner restores may
sit below the archive's cut: its row records how far the archive reaches (`archived_through_version`). The replay's
first pass then reads the archived events above the snapshot's version before the hot events after it
(`IEventStore.ReadPolymorphicThroughArchiveAsync`), so nothing between the snapshot and the cut is skipped. A snapshot no
archive covers reads only hot events, and a covered snapshot that records no stream version is not used: the rewind
replays from the start, which reads through the archive by its gap. A rewind to a perspective's latest snapshot never
needs the archive, because a prefix archive never takes it ([the archive rules](../events/archive-store#the-archive-rules)).

### A deleted archive {#deleted-archive}

{verified: RewindDeletedArchiveTests.ARewindFromTheStreamsStart_OfAStreamWhoseArchiveWasDeleted_IsRefused_AndNamesTheLateEventDroppedAsync, RewindDeletedArchiveTests.ARewindFromASnapshotAnArchiveCovers_OfAStreamWhoseArchiveWasDeleted_IsRefusedAsync, ArchiveReadThroughIntegrationTests.Rewind_WithoutASnapshot_OfAStreamWhosePrefixArchiveWasDeleted_IsRefused_AndLeavesTheRowAsItWasAsync}

A rewind reads through the archive whenever its replay needs archived history:

- **From the stream's start.** With no usable snapshot (none before the late event, one this build cannot read, a
  covered one that records no version, or no snapshot store at all), the replay starts at the stream's first event,
  and the event store reads the archived prefix back through the gap.
- **From a snapshot an archive covers.** The replay reads the archived events after the snapshot explicitly
  ([above](#archived-snapshot)).

When the stream's archive was [deleted](../events/archive-store#deleting-an-archive), that history is gone, and a
replay would fold the hot events alone and write a partial history as the row. So before it replays, the runner asks
the stream lifecycle ledger (`IArchivedStreamExtents`) how much of the stream's archive remains. When the answer is
`PrefixDeleted` or `WholeDeleted`, the rewind **refuses**:

- The row and the cursor are left as they are. Nothing is replayed or written.
- One Warning names the perspective, the stream, the late event and the deleted extent (`Refusing rewind of ... the
  replay needs the stream's archived history and its archive was deleted (PrefixDeleted) ...`). No "performing full
  replay" or "Restoring ... from snapshot" line is logged, because no replay runs.
- The late event is reported dropped (`PerspectiveCursorCompletion.DroppedStragglers`). The worker retires its pending
  work and counts it once on [`whizbang.perspective.stragglers_dropped`](#metrics), exactly as it does for an
  [ephemeral straggler](../events/ephemeral-events#runtime-guards).

| Choice | Reason | Verified |
|---|---|---|
| A rewind whose replay needs archived history refuses when that archive was deleted, whether it replays from the stream's start (no snapshot, a stale one, no snapshot store) or from a snapshot an archive covers, for a prefix and a whole deletion alike. | Rewinds always read through the archive (only rebuilds choose whether to), so a rewind behaves like a rebuild that opts in to archived data, and that rebuild [skips such a stream](rebuild#archived-data-deleted) and leaves its row as it is. Replaying the hot events alone would write part of the stream's history as the whole. | {verified: RewindDeletedArchiveTests.ARewindFromTheStreamsStart_OfAStreamWhoseArchiveWasDeleted_IsRefused_AndNamesTheLateEventDroppedAsync, RewindDeletedArchiveTests.ARewindFromASnapshotAnArchiveCovers_OfAStreamWhoseArchiveWasDeleted_IsRefusedAsync, ArchiveReadThroughIntegrationTests.Rewind_WithoutASnapshot_OfAStreamWhosePrefixArchiveWasDeleted_IsRefused_AndLeavesTheRowAsItWasAsync} |
| The rewind does not fall back to the stream's newest live snapshot, as a default rebuild does. | That snapshot sits after the late event, so restoring it would skip the very event the rewind exists to fold. Applying the late event onto the current row without a replay would fold it out of order, the defect a rewind corrects. | {verified: RewindDeletedArchiveTests.ARewindFromTheStreamsStart_OfAStreamWhoseArchiveWasDeleted_IsRefused_AndNamesTheLateEventDroppedAsync} |
| The late event is named in `DroppedStragglers`, so its work is retired and counted on `stragglers_dropped`. | Left pending, every claim would find the same event and refuse it again without end. The drop shares one completion with the ephemeral straggler's, so the worker treats both the same. | {verified: RewindDeletedArchiveTests.ARewindFromTheStreamsStart_OfAStreamWhoseArchiveWasDeleted_IsRefused_AndNamesTheLateEventDroppedAsync, PerspectiveRunnerTemplateInvariantTests.EphemeralRewind_SkippedRewindNamesTheStragglerItDropsAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_RunThatDropsAStragglerBelowTheRow_RetiresItAndAppliesTheRestAsync} |
| A refusal logs exactly one Warning, and the lines that announce a replay are logged only once the rewind knows it replays. | One event, one line: a second line announcing a full replay that never runs would mislead the reader. | {verified: RewindDeletedArchiveTests.ARewindFromTheStreamsStart_OfAStreamWhoseArchiveWasDeleted_IsRefused_AndNamesTheLateEventDroppedAsync} |
| A rewind from a snapshot no archive covers replays as before and never asks the ledger. | Every event after that snapshot is hot, so a deleted archive held nothing it needs, and a rewind that never reads the archive pays no lookup. | {verified: RewindDeletedArchiveTests.ARewindFromASnapshotNoArchiveCovers_ReplaysTheHotEvents_EvenWhenThePrefixArchiveWasDeleted_AndAsksTheLedgerNothingAsync} |
| A stream whose archive is intact (`Prefix`, `Whole`) or that was never archived (`None`) replays from its start as before. | The archive still holds the history, and the read-through returns it. | {verified: RewindDeletedArchiveTests.ARewindFromTheStreamsStart_OfAStreamWhoseArchiveWasNotDeleted_ReplaysFromItsStartAsync} |
| A host with no ledger registered (no archive) replays as before. | With no archive there is nothing to delete. | {verified: RewindDeletedArchiveTests.ARewindFromTheStreamsStart_InAHostWithNoArchiveLedger_ReplaysFromItsStartAsync} |

To bring the row up to date after a refusal, restore the stream's history if a copy exists, or accept the row as it
stands: the late event's effect on earlier state is lost with the deleted archive. A prefix archive deleted before
migration 274 left no record in the ledger, so a rewind cannot detect it, as a [rebuild cannot](rebuild#archived-data-deleted).

### Catch-up loop

The in-memory replay is **not a single pass**. `RunFromModelAsync` wraps the apply loop in a bounded catch-up loop: after applying a batch it re-reads the event store from the last event it applied, and if new events arrived during the apply window it applies those too. The loop exits when a read returns zero new events (the store is quiescent with respect to what the rewind has applied), and is bounded by `MAX_REWIND_CATCH_UP_ITERATIONS` (100) as a safety valve against a pathological append rate.

```csharp{title="Rewind catch-up loop" description="The runner re-reads the event store after each apply pass so events appended during the replay window are picked up, not dropped" framework="NET10" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "Rewind", "Catch-up"] unverified="Generated-runner catch-up loop; PerspectiveRewindCompletionGapTests that pins it has no code-tests-map entry"}
const int MAX_REWIND_CATCH_UP_ITERATIONS = 100;
var anchorEventId = replayFromEventId;   // snapshot event id, or null = from event zero
var iterations = 0;

while (true) {
    if (++iterations > MAX_REWIND_CATCH_UP_ITERATIONS) break; // sustained appends outrun apply

    // Read only the delta appended since the last event we applied.
    var events = await ReadPolymorphicAsync(streamId, anchorEventId, eventTypes, ct);
    if (events.Count == 0) break;         // quiescent — caught up to HEAD-at-commit

    foreach (var envelope in ReplayEventOrder.Order(events))   // the replay order, never by id
        (updatedModel, _) = ApplyEvent(perspective, updatedModel, envelope.Payload);

    // Advance the anchor so the next read returns only newer events.
    anchorEventId = lastSuccessfulEventId ?? events[^1].MessageId.Value;
}

// Single atomic write of model + cursor happens AFTER the loop drains.
```

This is the fix for an earlier defect: the original implementation read the event list **once** and applied that fixed set, so events appended between `PerspectiveRewindStarted` and `PerspectiveRewindCompleted` were silently dropped (a bulk import could complete the projection short a handful of items even though every event was durable). With the catch-up loop, the completed cursor reflects **HEAD-at-commit** rather than HEAD-when-the-replay-began. The behaviour is pinned by `PerspectiveRewindCompletionGapTests` (`FixedRewind_EventsAppendedDuringWindow_AreAppliedTooAsync` and `FixedRewind_NoLateAppends_StillTerminatesAsync`).

### Replay ordering: slotting reconciled events {#replay-ordering}

Each apply pass orders its batch in two steps (`ReplayEventOrder`).

**First, the local order**, one comparator per batch, chosen by what the batch can prove:

1. **Stream order**, when every event carries the version its stream appended it at (`LocalStreamVersion`, set by the replay read). This is the order the stream was written in and the order the live apply folded it in. A local `commit_sequence` only records when the stamper reached a row: rows stamped after the fact can carry sequences that run backward against their versions, and a replay in that order applied a stream's last write first and left the row holding an older value.
2. **Local commit order**, otherwise, when every event carries its local `commit_sequence` stamp (a store whose read does not carry the version). An id-ordered replay would silently undo newer writes, because same-millisecond UUIDv7 ids can disagree with the order events were stored in.
3. **Event-id order**, the fallback when any event is unstamped (stamper lag); a partial mix of comparators would interleave two orderings.

**Then, origin order within each origin's places (#2257).** An event received from another service carries its origin (`SourceServiceId`, non-empty) and its position there (`SourceCommitSequence`, positive). A receiver stores events in arrival order, which delivery across topics and partitions, and integrity redelivery, do not keep in the origin's order: an update the origin committed before a delete can arrive after it, and a reconciled straggler keeps its original origin slot but lands with an arrival-fresh **local** sequence. So the places each origin's events hold in the local order are kept, and that origin's events are dealt into those places in origin order (ties broken on the event id):

| Events in the batch | Replay order |
|---|---|
| One origin throughout | Pure origin order: the backfilled event lands at its intended position, so the final model equals what a never-missed history would have produced |
| One origin among local events | The origin's events take origin order in their own places; the local events keep theirs |
| Several origins | Each origin's events follow that origin's order in its own places; the interleaving of different origins stays the arrival order, the only order the receiver knows between them |
| No origins (local events only) | Pure local order |

{verified: ReplayEventOrderTests.Order_WhenCommitSequencesRunBackwardAgainstVersions_FollowsTheStreamsVersionsAsync, ReplayEventOrderTests.Order_WhenOneOriginStampsEveryEvent_FollowsOriginOrderOverVersionOrderAsync, ReplayEventOrderTests.Order_WhenAnOriginsEventsArriveOutOfOrderAmongLocalEvents_PutsThemInOriginOrderInTheirSlotsAsync, ReplayEventOrderTests.Order_WhenTwoOriginsInterleave_EachFollowsItsOwnOriginOrder_AndTheInterleavingIsArrivalAsync, ReplayEventOrderTests.Order_WhenStreamVersionsDecideTheLocalOrder_OriginEventsStillTakeOriginOrderInTheirSlotsAsync, ReplayEventOrderTests.Order_AMixedStream_GivesTheSameResultForEveryArrangementOfTheBatchAsync, ReplayEventOrderTests.Order_WhenOneOriginsSequencesTieInAMixedStream_BreaksOnTheIdAsync, PerspectiveApplyIdempotencyTests.RewindAndRun_StampsRunBackwardAgainstTheStream_FoldsInStreamOrderAsync}

**Which position is the origin's order (#2994).** An origin's event carries two positions: the commit sequence above and the stream version the origin appended it at (`SourceStreamVersion`). Which is read first is the [stream order rule](../event-store/origin-version-order) in force, asked once at the start of each replay:

| Rule in force | One origin's events, in its places |
|---|---|
| 2, once every live instance of the service has reached it | By origin stream version for two events that both carry one. An event without a version goes before the first versioned event it precedes: by commit sequence when both carry one, by id otherwise |
| 1, until then | By commit sequence. An event without one is placed by its origin stream version, or by its id when neither carries a version |

Commit sequences stamped before the origin's stamper followed a stream's versions can be inverted within a stream: a creating event with a higher sequence than a later update. Rule 1 replayed the update first, and a perspective that ignores an update for a stream with no row dropped it. Rule 2 replays the creating event first. A stream whose events carry no versions replays exactly as before.
{verified: ReplayEventOrderVersionFirstTests.Order_ACreatingEventStampedAfterItsUpdate_ReplaysFirst_ByItsOriginVersionAsync, ReplayEventOrderVersionFirstTests.Order_ACreatingEventStampedAfterItsUpdate_ARowThatDropsUpdatesWithoutARow_EndsWithTheUpdatesValueAsync, ReplayEventOrderVersionFirstTests.Order_AStreamWhoseEventsCarryNoOriginVersions_StillOrdersByTheOriginsSequenceAsync, ReplayEventOrderVersionFirstTests.Order_TwoOriginsOnOneStream_KeepTheirInterleaving_EachInItsOwnVersionOrderAsync}

**An origin's event with no origin position (#2379)** is still that origin's event. A producer that publishes before
its stamper reaches the row sends a position of 0; such an event is dealt into its origin's places too, merged among the
positioned ones on its id, which the origin minted when it produced the event (events of one millisecond carry ids in no
particular order): it goes before the first positioned event whose id sorts after its own. Before, it kept its arrival
place, so an older event delivered late (from a dead letter, say) replayed after the newer one it preceded.

The id is a guess, not a position: until the event's position is filled the merge can place it anywhere among the
events of that millisecond. Two things keep that guess from leaving a wrong row for good (#2788): the receive chain
declares a rewind whenever the merge folds a late event before an applied one ([detection](#detection)), so the cursor
always holds the merge's fold; and the
[position fill](../../resilience/stream-integrity#filling-missing-origin-positions) rewinds a perspective whenever the
true position moves the event elsewhere in the replay. A creating event that arrives after its updates, with an id above
all of theirs, is folded last until its position is filled, and first from then on.
{verified: ReplayEventOrderTests.Order_WhenAnEventHasNoOriginSequence_TakesItsPlaceInTheOriginByIdAsync, ReplayEventOrderTests.Order_OneOriginsEventsWithNoOriginPosition_TakeTheirPlacesByIdAsync, ReplayEventOrderTests.Order_UnpositionedEventsOfAnOrigin_MergeByIdAmongItsPositionedOnesAsync, LastInReplayOrderTests, PerspectiveRewindLoopTests.AnUnpositionedCreatingEvent_WhoseIdSortsAboveTheAppliedUpdates_IsFoldedFirstOnceTheFillPlacesItAsync, PerspectiveRewindLoopTests.AnUnpositionedCreatingEvent_WhoseIdSortsBelowTheAppliedUpdates_IsFoldedFirstByTheRewindItDeclaresAsync}

Cross-origin events on one stream have **no defined total order** (concurrent writers, per-origin sequence spaces: the numbers collide by design), so origin sequences are only ever compared *within* one origin, and the places between origins are never reordered. Before #2257 a mixed stream fell back to local order entirely, so a single origin's reordered events in a stream that also held local events replayed in arrival order. The purge marker stays the backstop for what replay cannot reorder: see [purge stays purged](perspectives-with-actions#purge-stays-purged).

### Repair rewinds yield to live work {#repair-rewinds-yield-to-live-work}

A rewind holds the consumer loop that runs it until its replay ends. Most rewinds are live work: a late event arrived,
or the stream also holds an event past the cursor, and that event is visible only once the rewind has run. Some are
**repairs**: a writer flagged the cursor on a stream that holds no new event for the perspective. The
[received-stream re-sequence](../../operations/infrastructure/resequencing-received-streams.md), a
[position fill](../../resilience/stream-integrity#filling-missing-origin-positions) and a
[carried flag](#a-flag-with-no-queued-work) declare them, often for many idle streams at once. A sweep of such repairs used
to take every consumer loop for the length of its replays, and live work on other streams waited behind them.

The worker tells the two apart by one rule, decided in one place for every rewind it runs (the drain's, and the
[flagged rewind with nothing to apply](#a-flagged-rewind-with-nothing-to-apply)):

- **A repair** is flagged by a writer (the cursor carries `RewindRequired`), and every event the pair holds sits at or
  below the cursor's commit sequence, so none is new to the perspective. An instance runs at most
  `Whizbang:Perspectives:Rewind:MaxConcurrentRepairRewinds` of them at a time (default 1). Past it, the pair is left as it
  is: nothing is applied, reported or failed, its rows stay leased, and a later claim offers the stream again. Each one
  left is counted in `whizbang.perspective.repair_rewinds_deferred` (tagged `perspective_name`) and logged at Debug.
- **Anything else is live work** and runs at once: an inversion a live event found, a flagged stream that also holds an
  event past the cursor, or a pair whose position cannot be told (a cursor with no commit sequence, an event not stamped
  yet). The rewind takes the priority of the work waiting on it. A live event that reaches a stream whose repair was left
  pending is fetched with the repair's row, so that stream's rewind is live work from then on.

Zero or less puts no bound on repair rewinds, the earlier behavior. A repair's rows are leased to the instance while it
waits, so the claim offers the stream again only to that instance until the lease lapses; the budget is per instance,
and a fleet runs at most that many repairs on each instance.
{verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_ASweepOfRepairRewinds_TakesOneConsumerAtATime_AndLiveWorkOnAnotherStreamStillCompletesAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AFlaggedStreamWithALiveEvent_RewindsAtOnce_EvenWhileARepairRewindHoldsTheBudgetAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_WithNoBoundOnRepairRewinds_RunsEveryRepairAtOnce_AsBeforeAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AFlaggedPairWithNothingToApply_IsARepair_LeftPendingWhileTheBudgetIsTaken_AndCountedAsync, PerspectiveWorkerRepairRewindTests}

**Why a budget, and not a lower priority.** Every rewind trigger is queued at background priority, and the claim already
offers a stream in the band of its most urgent row: a stream with a live row is claimed with live work, and its rewind
runs inline. Priority decides which stream is claimed next, not how long a claimed replay holds its loop, so a sweep that
the claim gave its share of the batch still held every loop. The budget bounds the loops repairs can hold, whatever
their priority, and never applies to a rewind live work waits on.

### A re-sequence rewinds from the first event it moved {#a-re-sequence-rewinds-from-the-start}

The [received-stream re-sequence](../../operations/infrastructure/resequencing-received-streams.md) stores a stream that
was stored out of its origin's order in the order a replay folds it, and rewinds from the first event it moved, not from
the stream's start (migration 1392, #3134). Every slot below the lowest version it moved still holds the event it held,
so a fold below that slot is still the replay's fold, as a
[position fill](../../resilience/stream-integrity#filling-missing-origin-positions) reasons. So the re-sequence:

- removes the stream's snapshots at the first moved version or above, each a fold in the old order, and any snapshot
  that records no version; the snapshots below it are kept;
- flags each perspective that reads the event now at the first moved slot, or a later one (the collective sink's cursor
  excepted). The trigger is the first such event the perspective reads, its replay frontier is cleared, and the trigger
  is queued at its new version. A perspective that reads none of them is not rewound and keeps its snapshots
  ([#3464](https://github.com/whizbang-lib/whizbang/issues/3464), migration 1880). A cursor already flagged from a
  lower version keeps its trigger, since its rewind replays the moved slots too;
- removes nothing and rewinds nothing for a plan that moves no event.

The snapshot floor sits below the trigger, so the rewind restores the latest kept snapshot and replays the moved tail in
the new order. Only when the stream's first slot moved does nothing sit below the trigger, and the rewind replays the
whole stream. Such a replay also folds every [collective](../messaging/collective-events.md) of the row's tenant again
(each counted among the events it replays), and runs as a [repair rewind](#repair-rewinds-yield-to-live-work). A completion of work claimed before the re-sequence cannot settle the flag: the queued trigger is below
its cursor and is flagged again as a straggler. The scheduled re-sequence declares at most `Whizbang:ReceivedStreamResequence:MaxRewindsPerPass` of these
rewinds a pass (default 100), so a store with many streams to repair drains over several passes
([mode and the cap on rewinds](../../operations/infrastructure/resequencing-received-streams#on-a-schedule)).
A stream that the scheduled re-sequence finds out of order again with no new received event since it last re-sequenced
it is rewound once more at most (`Whizbang:ReceivedStreamResequence:MaxRepeatsWithoutNewEvents`, default 1); after that
it is [held](../../operations/infrastructure/resequencing-received-streams#a-stream-that-keeps-coming-back) and its
perspectives are not rewound again until a new received event reaches it.
{verified: ReceivedStreamResequenceSqlTests.Resequence_ATailOnlyMove_KeepsTheSnapshotsBelowTheFirstMovedEvent_AndRewindsFromItAsync, ReceivedStreamResequenceSqlTests.Resequence_AMoveAtTheStreamsStart_StillRewindsFromTheStartAsync, ReceivedStreamResequenceSqlTests.Resequence_ACursorFlaggedBelowTheFirstMovedEvent_KeepsItsTrigger_AndOneFlaggedAboveItTakesTheNewOneAsync, ReceivedStreamResequenceSqlTests.Apply_APlanThatMovesNoEvent_RemovesNoSnapshot_AndRewindsNothingAsync, ReceivedStreamResequenceSqlTests.Resequence_RewindsEveryPerspectiveOfTheStreamFromItsStart_AndLeavesTheCollectiveSinkAloneAsync, ReceivedStreamResequenceSqlTests.Apply_ACompletionThatRacesTheFlag_LeavesTheRewindAskedForAsync, ReceivedStreamResequenceSqlTests.Guard_PastTheBound_AStreamIsHeld_NotRewoundAgain_AndReportedEveryPassAsync}

### Below the row's position: the runner rewinds too {#below-position}

{verified: PerspectiveApplyIdempotencyTests.RunWithEvents_EventBelowTheRowsPositionNeverFolded_IsRewoundIntoTheRowAsync, PerspectiveApplyIdempotencyTests.RunWithEvents_TheRowsOwnLastEventRedelivered_IsDroppedWithoutARewindAsync, PerspectiveApplyIdempotencyTests.RunWithEvents_AnOlderFoldedEventRedelivered_RewindsAndLeavesTheRowAsItWasAsync, NeverAppliedEventsAreNotDroppedTests.NoCursorRow_RowAheadOfTheBatch_AnEventTheFilterDiscardsWasAnsweredByDetectionAsync}

The worker detects a late event against the stream's **cursor**. The generated runner's [idempotency filter](apply-exactly-once#idempotency-filter) compares against the **row's own recorded position**. A stream with no cursor row, or with a cursor behind the row, gives the worker nothing to compare, and the filter used to drop every event below the row's position as already applied, including events the row had never folded.

So the runner checks first. When a batch holds an event **strictly below** the row's recorded commit sequence, it rewinds from the earliest such event instead of filtering the batch, and logs `[diag.filter.rewind-below-position]`. Together with the worker's check, detection anchors on the **later of the cursor and the row's position**.

- **The row's own event, redelivered at its position,** is still dropped. That is the common, benign redelivery.
- **An older event the row did fold** cannot be told apart from one it never folded, so it is rewound too. The re-fold leaves the row exactly as it was. The cost of the conservative answer is a re-fold, never a changed row.
- **An unstamped event** is not compared by sequence; the filter defers on it and applies it, as before.

### A rewind covers what it replayed {#a-rewind-covers-what-it-replayed}

{verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_EventsTheRewindAlreadyReplayed_DoNotRewindAgainAsync, PerspectiveCursorCacheReplayedThroughTests}

The rows that triggered a rewind stay pending until the completion flush deletes them, and the same events can be delivered again under new work rows. The cooldown cache recognizes a row only by its work id, so a redelivered row used to read as fresh, sit behind the cursor, and trigger another full replay on every lap of the drain loop.

The worker now remembers which events a completed rewind was run for, per stream and perspective. When any of them comes back, it is taken out of the batch before the inversion check: its rows are completed and its lifecycle signaled with nothing applied, and the worker logs that the events were already replayed. Only those events are covered. An event the rewind was not run for keeps its own inversion check, even when it sorts below where the rewind left the stream. The memory is bounded per stream and perspective, and forgotten with the stream's other cached state.

**An event stored while the rewind ran still fires its stage.** {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_AnEventStoredWhileARewindRan_StillFiresPostPerspectiveInline_OnceAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AReceptorThatThrowsForAnEventStoredWhileARewindRan_FailsItsRowForRetry_AndTheRetryFiresTheStageAsync}
A rewind reads its stream to the end, so it also applies an event stored after it started. When that event's own row is
drained there is nothing left to apply, but no drain has handled the event yet, so `PostPerspectiveInline` fires for it
once and its row then completes. If a receptor throws there, the row fails and is retried with backoff. Which events are
owed the stage is held in memory: after a restart between the rewind and the event's drain, the row completes without it.

### A repeated rewind is settled {#a-repeated-rewind-is-settled}

{verified: PerspectiveWorkerDeepPathChannelTests.Rewind_AskedAgainOnAnUnchangedStream_IsSettledWithoutReplaying_CountedAndWarnedOnceAsync, PerspectiveWorkerDeepPathChannelTests.Rewind_AskedAgainAfterAnEventWasStored_ReplaysAgainAsync, PerspectiveWorkerDeepPathChannelTests.Rewind_OnAStreamWhoseVersionIsUnknown_AlwaysReplaysAsync, PerspectiveWorkerDeepPathChannelTests.Rewind_ThatDidNotComplete_IsNotRememberedAsAnOutcomeAsync, RewindRepeatGuardTests}

A rewind replays the stream's events. Asked again for the same trigger on a stream with nothing stored since the last
completed rewind, it reads the same events in the same order and can only reach the same state. A stream something
keeps flagging (for example one holding older copies stored after its newest, which replay in the same order every
time) would otherwise rewind forever: a full replay and a rewind-started and rewind-completed pair each time.

The worker remembers, per stream and perspective, the trigger and the stream's last version of its last completed
rewind. A request that matches both is settled with that rewind's completion without replaying: its rows complete and
the cursor's flag clears as they would after the rewind, `whizbang.perspective.rewind_repeats` counts it, and once the
repeats reach `PerspectiveRewindOptions.RepeatWarningThreshold` (10 by default) one warning names the perspective, the
stream and the trigger.

- **Same input, not same output.** Comparing the result would mean running the replay to find out it was pointless.
  The input (trigger and last version) is known before it runs, and a deterministic replay of the same input cannot
  differ.
- **An empty replay counts too.** A rewind that [found nothing to apply](#a-replay-with-nothing-to-apply) is remembered,
  and answers a later request only when that request's rows also hold nothing the perspective applies.
- **Only when the version is known.** A stream whose last version the store cannot give is always replayed, and so is
  any rewind that did not complete: nothing proves those inputs unchanged.
- **Bounded memory.** At most 10,000 streams are remembered per worker; past that the memory is cleared, which costs at
  most one more rewind per stream.

### A settled flag names no trigger {#a-settled-flag-names-no-trigger}

{verified: PerspectiveRewindFlagSettleSqlTests.CompletePerspective_RetiringTheLastRowSettlesTheFlag_ClearsItsTriggerAndTimesAsync, PerspectiveRewindFlagSettleSqlTests.CompletePerspective_ACursorCompletionWithNothingPending_ClearsTheTriggerAndTimesItSettlesAsync, PerspectiveRewindFlagSettleSqlTests.SettleStaleRewindFlags_ClearsTheTriggerAndTimesOfEveryFlagItSettlesAsync}

A cursor's flag is three things: the RewindRequired status bit, the trigger event the rewind starts from
(`rewind_trigger_event_id`), and when it was flagged (`rewind_flagged_at`, and `rewind_first_flagged_at` for the first
time since the flag was last clear). A cursor without the bit holds none of the other three.

The flag is settled in several places: a completion with nothing left pending, the retirement of a pair's last pending
row, and the sweep for flags with no work. Each used to clear the bit alone and leave the trigger and times behind.
Every reader tests the bit, so the leftovers looked harmless, but the writers that raise a new flag test the trigger
column:

- **The rewind started too early.** A new late event is merged with a stored trigger, keeping the earlier of the two,
  so a new flag inherited a trigger the cursor had already settled and the rewind replayed from that older event.
- **A stale tip snapshot stayed.** The tip snapshot at or above a late event is dropped when the trigger column changes
  ([the tip snapshot](../events/ephemeral-events#the-tip-snapshot)). A new flag that kept the old trigger changed
  nothing, so the tip taken without the late event was kept.
- **The first-flagged time was wrong.** It dated from the settled flag rather than the new one.

**Why a table trigger, not each settling path.** A trigger on `wh_perspective_cursors` clears the three columns of any
row written without the bit (migration 664). Clearing them in each settling function would leave the next path that
settles a flag to remember to do the same, and an instance running an older build would still leave them behind. The
trigger's condition is evaluated before any function is called, so an ordinary cursor write, with no bit and no
trigger, costs nothing extra.

**Existing rows are cleaned once.** The cursors an older build settled without clearing their trigger are cleared when
the migration runs on startup. Nothing read those columns, so the cleanup changes no rewind already decided, and
running it again finds nothing.

**It asks for no catch-up either.** A record that returned from an absence keeps its cursor flagged until its collective
catch-up has run. Clearing the flag another way now clears that request in the same write (migration 2002), so the next
completion does not flag the cursor again with no trigger.

### One order for a stream {#one-order-for-a-stream}

{verified: PerspectiveRewindLoopTests.AStuckCursorOnTheHighestIdAtTheLowestVersion_ConvergesAfterOneRewind_AndARequeuedCopyIsNotRewoundAsync, PerspectiveRewindLoopTests.AStuckCursorRepairedOnDeploy_IsResolvedByExactlyOneRewind_AndNeverASecondAsync, PerspectiveRewindWriteCheckTests.ARewind_ReportsTheReplayedEventLastByVersion_NotTheHighestIdAsync, PerspectiveCursorOneOrderSqlTests, PerspectiveWorkerDeepPathDrainTests.DrainMode_ACursorFlaggedForARewind_IsRewound_NotAppliedLiveAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AnEventTheStoredReplayFrontierCovers_IsCompletedWithoutARewindAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AfterAReplayFromTheStart_AnEventBelowItsFrontier_IsNotRewoundAgainAsync, PerspectiveCursorCacheReplayedThroughTests}

A stream's events have one order: their **version**, the position the local store appended each at, which is the
order a replay folds in. A replay's **commit-sequence frontier** (the highest commit sequence it read) says how far it
read. Every decision about a cursor uses these two, and nothing else.

**Why it matters.** A stream can hold events whose ids disagree with their versions: older copies of an event, stored
after a newer one (a redelivery that landed above the newest). The newest event then has the highest id and the
lowest version. When different steps used different orders, such a stream rewound forever (#2366):

1. A rewind reported the largest id it applied together with the largest commit sequence it applied: a position no
   event has.
2. `complete_perspective_cursor_work` set the cursor to that id unconditionally, moving it back to the highest-id
   event at the lowest version, and flagged a pending row as a straggler because its id sorted lower.
3. The drain path judged a copy queued again against the mixed position, found an inversion, and rewound. The
   rewind reported the same mixed position, and the cycle repeated.

**The rule, at each step:**

| Step | What it does now |
| --- | --- |
| A rewind's report | The replayed event last by version, with the replay's commit-sequence frontier. The row's checkpoint stays at the id frontier, which the runner's idempotency filter compares against. |
| The cursor completion (both paths) | Never moves the cursor back by version, and creates a missing cursor at the reported event when the store holds it. The immediate path (`complete_perspective_cursor_work`) and the batched path (`update_perspective_cursors`) agree; before, the immediate path only updated, so a stream completed only there never had a cursor. |
| A straggler | A pending row below the cursor **by version**, never by id. A row a completed replay read is never a straggler. |
| The rewind flag | Cleared only once the cursor is at or past its trigger by version, or a completed replay read the trigger. |
| The drain path | Honors the flag: a flagged cursor is resolved by a rewind, never by applying its pending events live and clearing the flag. |

**Why the immediate path creates a missing cursor.** The instant completion strategy reports every completion through
`complete_perspective_cursor_work` and never through the batched `update_perspective_cursors`. When only the batched
path created cursors, a stream completed instantly never got one: every apply read from the stream's start, and no
inversion or late arrival could be judged against a position. Both paths now create the same cursor, at the reported
event, and only when the store holds that event.
{verified: PerspectiveCursorOneOrderSqlTests.CompleteCursor_AStreamWithNoCursor_GetsTheSameCursorOnTheImmediateAndTheBatchedPathAsync, PerspectiveCursorOneOrderSqlTests.CompleteCursorWork_AStreamWithNoCursor_GetsOneAtTheReportedEventAsync, PerspectiveCursorOneOrderSqlTests.CompleteCursorWork_AnEventTheStoreDoesNotHold_CreatesNoCursorAsync}

**What a replay read stays read.** A rewind from the stream's start reads every event stamped at or below its frontier
(a commit sequence is assigned only after the event commits, so none can be missing). The cursor stores that frontier
(`wh_perspective_cursors.replayed_through_commit_sequence`, never lowered), and the worker holds it in its cursor cache.
A work row for an event at or below it, whether the rewind's own row not yet flushed or the same event queued again
under a new row, is completed without a rewind. Because the frontier is stored, this holds after a restart and after a
rewind on the claimed path too, not only in the memory of the instance that ran the rewind
([a rewind covers what it replayed](#a-rewind-covers-what-it-replayed) is the per-instance half). A rewind from a
snapshot reads only the events after the snapshot's version, which says nothing about a stamp below its frontier, so
it records none. On a flagged cursor, such covered rows are the one exception: they complete, and only the rest wait for
the rewind.

**Cursors already stuck.** Migration 455 repairs every cursor left in the stuck shape on deploy: flagged for a
trigger stored after the cursor's event (a higher version) whose id sorts below it. The repair only places the
cursor: it moves to the last event of its stream by version that sits before the first event still pending for it,
never back and never past pending work. It **keeps the flag**. A genuine late arrival the receive chain flagged has the
same id and version shape, and an older build may have retired its work row by a live apply that changed nothing, so a
flag the repair cleared could be a rewind still owed. The fixed code resolves each kept flag with exactly one rewind,
and nothing rewinds the stream again. A pair left with no pending work gets its trigger queued, so that rewind runs at
once instead of waiting for the stream's next event (and holding a blocking [startup scan](#startup-scan) meanwhile);
a trigger whose processed row is not purged yet (debug mode keeps it) has that row made pending again. The queueing is
bounded: one row per stuck pair with no pending work, none for any other cursor. `wh_settle_id_ordered_rewind_flags()`
runs once in the migration and is idempotent: a re-run finds every placed cursor out of the shape and queues nothing.

{verified: PerspectiveCursorOneOrderSqlTests.Repair_QueuesOneRowPerStuckPairWithNoPendingWork_NothingElse_AndARerunQueuesNothingAsync, PerspectiveCursorOneOrderSqlTests.Repair_ATriggerWhoseProcessedRowIsNotYetPurged_IsQueuedAgainOnThatRowAsync, PerspectiveCursorOneOrderSqlTests.Repair_AGenuineLateArrivalWhoseRowIsRetired_KeepsItsFlag_AndQueuesItsRewindAsync}

**Reading after the snapshot, by version.** {verified: PerspectiveRewindLoopTests.AStreamWhoseFirstEventHasTheHighestId_WithASnapshotThere_ConvergesAfterOneRewindAsync, PerspectiveRewindLoopTests.TwoServices_AConsumerStreamWhoseFirstEventHasTheHighestId_ConvergesAfterOneRewind_AndAuditCyclesNeverRewindItAgainAsync, EventStoreReadAfterVersionTests, StreamReadAnchorTests} The one order
holds for the reads a rewind makes too. A rewind restores the snapshot placed before its trigger (by version) and reads
the events after it, and the event store reads those after the snapshot event's **version**
([reading after an event](../events/event-store#read-after)). Each catch-up pass resumes after the event it read last
in stream order (`StreamReadAnchor`), not the highest id it read. Before #2379 both reads went by id. A stream whose
first event carried its highest id (version 1 stored first, the later versions minted earlier) then rewound forever
once a snapshot existed at version 1: the read after the snapshot's id returned nothing, nothing was applied, the cursor
stayed on version 2, the pending work stayed pending, and the next pass refused the live write and rewound again, about
900 times a minute. Now one rewind replays versions 2 onward and settles the stream.

Converging is not enough: the row must be the fold in the producer's order. The floor therefore follows the
replay's order too ([snapshot selection](#snapshot-selection)), and an origin's events without an origin position take
their places by id ([replay ordering](#replay-ordering)). The regression tests assert the row equals the fold in
producer order (three Started, then Completed) after exactly one rewind, and that it differs from the fold in stored
order.
{verified: PerspectiveRewindLoopTests.AStreamWhoseFirstEventHasTheHighestId_WithASnapshotThere_ConvergesAfterOneRewindAsync, PerspectiveRewindLoopTests.TwoServices_AConsumerStreamWhoseFirstEventHasTheHighestId_ConvergesAfterOneRewind_AndAuditCyclesNeverRewindItAgainAsync}

**Streams left looping.** A looping stream that still has pending work needs nothing on upgrade: its next claim
settles it with one rewind. One whose work was retired keeps its cursor below its stream's last version, flagged, with
nothing to claim, so the flag would wait for the stream's next event and hold a blocking
[startup scan](#startup-scan) meanwhile. Migration 485 runs `wh_queue_unreachable_rewinds()` once: for every cursor
flagged RewindRequired that sits below its stream's last version with no pending work, it queues the flag's trigger,
unleased (a processed row not purged yet is made pending again), and keeps the flag. A pair with pending work, a cursor
at its stream's last version, an unflagged cursor and a flag whose trigger its stream does not hold are left alone, and
a re-run queues nothing.
{verified: PerspectiveCursorOneOrderSqlTests.QueueUnreachable_QueuesOnePerFlaggedPairBelowItsStreamWithNoWork_NothingElse_AndARerunQueuesNothingAsync, PerspectiveCursorOneOrderSqlTests.QueueUnreachable_ATriggerWhoseProcessedRowIsNotYetPurged_IsQueuedAgainOnThatRowAsync, PerspectiveRewindLoopTests.AStreamWhoseFirstEventHasTheHighestId_WithItsWorkRetired_IsQueuedOnUpgrade_AndConvergesAfterOneRewindAsync}

**Reading between checkpoints, by version.** The read that hands a perspective's lifecycle receptors their batch
follows the same order: the events after the previous checkpoint's version through the new checkpoint's, in stream
order ([reading between checkpoints](../events/event-store#read-between)). Before #2381 it selected by id, so a stream
whose first event carried its highest id delivered the wrong events to `PostPerspective*` receptors. A checkpoint the
stream does not hold is compared by id.
{verified: EventStoreReadAfterVersionTests.GetEventsBetweenPolymorphicAsync_AfterTheFirstEvent_WhoseIdIsTheHighest_ReadsThroughTheUpperVersionAsync, InMemoryEventStoreReplayOrderTests.GetEventsBetweenPolymorphicAsync_BetweenTwoEvents_ReadsByTheirVersionsInStreamOrderAsync}

**What still compares ids, and why.** Three places keep event ids on purpose. The receive chain flags a stored event as
late when its id sorts below the cursor's: the question it asks is whether an event arrived after one minted later, and
the flag only asks for a rewind, which now converges by version. A model that opts into event-id ordering is guarded on
the id, by its own choice. The row's checkpoint is the id frontier the idempotency filter compares when no commit
sequence is available. None of them selects what a rewind reads or where a cursor moves.

The [repeat guard](#a-repeated-rewind-is-settled) stays as a backstop.

### After the cursor in its origin's order {#after-the-cursor-in-its-origins-order}

{verified: CursorOriginMarksSqlTests.TheFollowsRule_AgreesWithTheReplay_ForEveryPendingEventOfTheCursorsOriginAsync, CursorOriginMarksSqlTests.TheFollowsRule_IsFalse_ForALocalEvent_AndForAnAppliedEventAsync, CursorOriginMarksSqlTests.TheDrainFetch_NamesTheCursorsSequence_ForARowBelowItThatFollowsItInItsOriginsOrder_AndNoneOtherwiseAsync, PerspectiveRewindLoopTests.AnEventAfterTheCursorByOriginPosition_StoredWithALowerLocalSequence_IsAppliedWithoutARewindAsync, PerspectiveRewindLoopTests.AnEventBeforeTheCursorByOriginPosition_StoredWithALowerLocalSequence_IsRewoundAsync}

A received stream's order is its events' origin positions ([receive order](../event-store/version-ordering#receive-order)):
a replay deals each origin's events into the places that origin holds, in the origin's order. Four checks judged a
pending event by a **local** key instead: the worker's inversion detector by local commit sequence, the immediate
completion's straggler test and the batched completion's gate by stream version, and the runner's idempotency check by
the row's recorded commit sequence. An event the consumer stored before another, but that its origin placed after it,
was then rewound for when it waited while the other was applied, although applying it live is applying it in order
([#2933](https://github.com/whizbang-lib/whizbang/issues/2933)).

Each check now asks the receive chain's own rule, read from the cursor's [origin marks](#origin-marks)
(`_wh_follows_origin_marks`, migration 1052). A pending event below the cursor **follows** it when:

- **the cursor's event is of the pending event's origin**, and
- **the pending event comes after every applied event of that origin** by the marks: strict (an applied event never
  follows itself) and sound (true only where the marks prove it; under rule 1 a pending event without a position is
  judged to follow only when nothing applied of its origin carries a position or a version, and
  [under rule 2](../event-store/origin-version-order#an-event-without-a-version-is-never-judged-to-follow) one without
  a version never is).

| Check | What it does with an event that follows |
|---|---|
| The drain fetch (`get_stream_events_with_origin_order`) | Returns the commit sequence of the cursor's event on the row (`FollowsCursorAt`), in the statement it already runs; null otherwise. |
| The worker's inversion detector | Applies the row live, trusting the verdict only when it names the commit sequence its own cached cursor holds. |
| The immediate completion (`complete_perspective_cursor_work`) | Does not count the row as a straggler. |
| The batched completion (`update_perspective_cursors`) | Does not hold the cursor before the row. |
| The runner's idempotency filter | Applies the event, neither dropping it as applied nor rewinding for it, only when the verdict names the commit sequence its row records; the row's checkpoint never records less, so every event at or below it still reads as applied. |

**Under stream order rule 2** (migration 1202) the same function judges by the
[rule in force](../event-store/origin-version-order#every-place-that-decides-a-position), in which two versioned events
are ordered by their versions alone:

| Pending event | Follows when |
|---|---|
| Carries a version | No applied version is at or after its own, **and** either every applied event of its origin is versioned and positioned, or its position is above every applied position and no applied unpositioned id sorts above its own |
| Carries no version | Never. The rewind decides, as it did before #2933 |

An event without a version is placed against the origin's versioned events by all of them, applied or not. A versioned
event the cursor has not applied yet can sit between it and an applied event, and the marks hold neither, so the marks
cannot prove that it follows. A producer of this release always sends a version, so this covers only history and
events from a producer of an earlier release. The rule stays sound: where the marks cannot tell, the answer is no and
the caller keeps the rewind, which is correct, only not always needed. Under rule 1 the rule above stands, unchanged.
The function keeps its signature, so the checks in the table call it as they did.
{verified: CursorOriginMarksSqlTests.TheFollowsRule_UnderRuleTwo_AgreesWithTheReplay_ForEveryPendingEventOfTheCursorsOriginAsync}

**Why the cursor's event must be of the row's origin.** A replay keeps local events, and the interleaving of different
origins, where they were stored. A row stored below a local event, or below another origin's, that the run applied
comes before it in every replay, so it stays a straggler. With the cursor's event of the row's origin, the row,
following every applied event of that origin, is dealt into a place after it. An event **before** the cursor in its
origin's order carries no verdict and is rewound for, as before.

```mermaid{caption="A pending row below the cursor by local commit sequence is applied live only when the cursor's event is of the row's origin and the row follows every applied event of that origin; otherwise it is a straggler and the perspective rewinds." tests=["CursorOriginMarksSqlTests.AnInstantCompletion_APendingRowBelowTheCursorThatFollowsItInItsOriginsOrder_IsNoStragglerAsync", "CursorOriginMarksSqlTests.AnInstantCompletion_APendingRowBelowACursorOnAnotherOrigin_IsAStragglerAsync", "CursorOriginMarksSqlTests.AnInstantCompletion_APendingRowBeforeAnAppliedEventOfItsOrigin_IsAStragglerAsync"]}
flowchart TD
    R["Pending row below the cursor<br/>by local commit sequence"] --> O{"Cursor's event of<br/>the row's origin?"}
    O -->|No| S["Straggler: rewind"]
    O -->|Yes| F{"Row follows every applied<br/>event of that origin (marks)?"}
    F -->|No| S
    F -->|Yes| A["Apply live: no rewind"]
```

**What it costs.** The fetch reads the row's origin columns from the event-store row it already reads, and the cursor's
event from the cursor row it already joins. The completions write three more columns in the cursor write they already
make (`at_event_id`, `at_origin`, `at_commit_sequence`: the cursor's event as the completion that placed it read it),
read from the event-store rows they already read. No statement, read or write is added. The fetch trusts those columns
only while `at_event_id` is the cursor's `last_event_id`, so a writer that moves the cursor without them makes the fetch
judge nothing.
{verified: CursorOriginMarksSqlTests.ABatchedCompletion_APendingRowThatFollowsTheReportedEventInItsOriginsOrder_DoesNotHoldTheCursorAsync, CursorOriginMarksSqlTests.ABatchedCompletion_APendingRowBeforeAnAppliedEventOfItsOrigin_HoldsTheCursorBeforeItAsync, CursorOriginMarksSqlTests.ABatchedCompletion_APendingRowBelowAnEventOfAnotherOrigin_HoldsTheCursorBeforeItAsync, CursorInversionDetectorTests.AnEventTheFetchFoundAfterTheCursor_IsNoInversion_OnlyAgainstTheSameCursorAsync, RunnerBaseFollowsCursorTests.AnEventAfterTheRowInTheStreamsOrder_StoredBelowIt_IsApplied_AndTheRowKeepsItsSequenceAsync, RunnerBaseFollowsCursorTests.AVerdictJudgedAgainstAnotherPosition_IsNotTrusted_AndTheStreamIsRewoundAsync, RunnerBaseFollowsCursorTests.ABatchWithALaterEventToo_RecordsTheLaterEventsSequenceAsync, PerspectiveIdempotencyFilterTests.FindRewindAnchor_TheRowsOwnEventBelowTheSequenceItRecords_IsNoAnchorAsync}

**A received event is judged against applied events with neither position nor version** (migration 1053,
[#2945](https://github.com/whizbang-lib/whizbang/issues/2945)). The receive chain judged an arriving event that carries
both an origin position and an origin version against the applied positions, versions and positioned ids of its origin,
but not against applied events that carry neither. The replay places such an event by id, so after the arrival when its
id sorts above it, and the arrival was applied live out of its origin's order. The chain now also declares the rewind
when an applied event of the origin, at or below the cursor, carries neither a position nor a version and has an id
above the arrival's. The walk that confirms it is a range probe of the stream, run only when the cursor's
unpositioned-id mark is above the arrival's id, so the chain stays exact where every event carries a version. The
completions' rule above is not used here: it is sound but reads the unpositioned-id mark as placing by id even when that
event carries a version, so where every event is versioned it would declare rewinds the replay does not need.
{verified: ReceiveOriginVersionSqlTests.APositionedVersionedEvent_ArrivingAfterUnpositionedUnversionedOnesWithHigherIds_DeclaresWhatTheReplayNeedsAsync, ReceiveOriginVersionSqlTests.TheMarks_DeclareWhenTheReplayNeedsIt_WithVersionsAsync, CursorOriginMarksSqlTests.TheMarks_DeclareExactlyWhenTheReplayNeedsIt_AndAs898sWalkDoesAsync}

**Rolling deploys.** An older instance keeps the earlier fetch (`get_stream_events_with_cursor_generation`, unchanged)
and judges by its local keys, so it rewinds where a newer one applies: the rewind is correct, only not needed. The
completion functions and the receive chain keep their signatures, so the database holds one definition of each for every
instance.

### Collective events in a rewind {#collective-events}

{verified: CollectiveReplayRunnerTests.ARewindWithoutASnapshot_FoldsTheCollectivesFromTheStreamsStart_WithoutMovingTheCheckpointAsync, CollectiveReplayRunnerTests.ARewindFromASnapshot_FoldsTheCollectivesCommittedAfterTheSnapshotsEventAsync, CollectiveReplayRebuildIntegrationTests.Rewind_FromASnapshot_FoldsTheCollectivesCommittedAfterItAsync, CollectiveReplayRebuildIntegrationTests.Rewind_FromASnapshot_DoesNotFoldAgainACollectiveCommittedBeforeItAsync, CollectiveReplayRunnerTests.ARewindsCatchUpPasses_FoldEachCollectiveOnce_AndNeverAnchorTheReadOnOneAsync}

A rewind folds the row's [collective events](../messaging/collective-events#collective-replay-from-a-start) as a
rebuild does, merged among the stream's events in commit order. A rewind from the stream's start folds every one; a
rewind from a snapshot folds only the ones the snapshot does not hold, as below. Each one folds only as far as the
live sink applied it: into every row once its apply completed, into the rows its committed batches reached while it is
partway or dead-lettered, and into none while it is queued and not started
([how far each collective folds](../messaging/collective-events#collective-replay-from-a-start)). A rewind that folds a
collective still in flight takes no final snapshot {verified: CollectiveReplayRebuildIntegrationTests.Rewind_WhileACollectiveIsQueuedAndNotStarted_DoesNotFoldIt_AsTheLiveRowDoesNotHoldItYetAsync, CollectiveReplayRebuildIntegrationTests.Rewind_WhileACollectiveIsMidApply_FoldsItOnlyIntoTheRowsItReachedAsync, CollectiveReplayRebuildIntegrationTests.Rewind_ThatMeetsACollectiveStillInFlight_TakesNoSnapshotAsync}. A collective moves neither the checkpoint nor the frontier below, and it never anchors the catch-up
read, which re-reads the row's own stream. Each collective folds once across the catch-up passes. The snapshot a
rewind ends with is the row at its last event, before the collectives committed after that event
([why](snapshots#a-replays-snapshot-and-collectives)).

A live snapshot of a row with collectives records a mark: every collective of the row stamped at or below it was
complete when the snapshot was taken. A rewind from such a snapshot starts from the mark, not the snapshot's event: it
folds the collectives stamped past the mark and every unstamped one, so a collective that was in flight when the
snapshot was taken folds once, whichever side of the snapshot's event it committed on. A snapshot written before
migration 275 records no mark and keeps the snapshot-event rule. See
[snapshots of a row with collectives](snapshots#collectives) (#1963).
{verified: CollectiveReplayRunnerTests.ARewindFromASnapshotThatRecordsItsCollectives_StartsFromItsMarkAsync, CollectiveReplayRebuildIntegrationTests.Rewind_FromASnapshotThatRecordsItsCollectives_FoldsACollectiveCommittedBeforeItsEvent_ThatWasInFlightAsync, CollectiveReplayRebuildIntegrationTests.Rewind_FromASnapshotThatRecordsItsCollectives_DoesNotFoldAgainACollectiveCommittedAfterItsEvent_ThatItHoldsAsync}

**A rewind reads only the collectives after its start** ([#2936](https://github.com/whizbang-lib/whizbang/issues/2936)).
Rewinding one row used to read back every collective stream of the tenant, one stream at a time, and only then drop
the collectives committed before the rewind's start: hundreds of reads and thousands of events per rewind. The replay
now reads the positions first and reads back only the collective streams holding a collective the replay
folds from its start, together, through the event store's batched read where the store offers one. The folded result
is unchanged.
{verified: CollectiveReplayReadsAfterStartTests.AReplayStartingAfterNineOfTenCollectives_ReadsOnlyTheOneAfterItAsync, CollectiveReplayReadsAfterStartTests.AReplayFromTheStart_ReadsTheTenantsCollectiveStreams_InAtMostThreeStoreReadsAsync}

### Fan-out events in a rewind {#fan-out-events}

A rewind of a row another stream [fans out to](multi-stream#fan-out-on-rebuild-and-rewind) folds the foreign events
of the streams its keys hold, as it folds collectives: from the snapshot for a key the snapshot's row holds, from the
event that set it for a key a replayed event sets, and only while the key holds that stream. A rewind is also how a
fan-out the sink applied after a newer event of the row is put back in commit order
([live comes out as replay](multi-stream#live-comes-out-as-replay)).
{verified: FanOutReplayIntegrationTests.Rewind_FromASnapshot_DoesNotFoldARenameCommittedBeforeItsEventAsync, FanOutReplayIntegrationTests.Rewind_FromASnapshot_FoldsARenameCommittedAfterIt_ForTheKeyTheSnapshotHoldsAsync, CollectiveReplayRunnerTests.ARewindsCatchUpPass_FoldsEachFanOutOnce_FromWhereTheKeyWasTakenAsync}

### Frontier checkpoint

The replay checkpoints at the **frontier** — the *maximum* event id and *maximum* local `commit_sequence` applied — not the origin-order-last event's stamp. The idempotency floor's meaning is "everything at or below this is applied", and under origin-order replay the final event applied can carry a *lower* local stamp than a backfilled straggler it slotted. A below-floor checkpoint would also be refused by the perspective store's cross-pod lost-update guard, silently discarding the very correction the rewind computed. The catch-up anchor is the event read last in stream order (#2379), and the store reads after its version, so a refetch never re-serves the window's tail and never skips past an event stored between. Pinned by `ReconcileRewindScenarioTests` (`RewindReplay_BackfilledStraggler_SlotsIntoOriginOrder_NewerWriterWinsAsync`, `Reconcile_OlderConflictingWriterBackfilled_DeclaredRewindRestoresIntendedOrderAsync`, `Reconcile_LateInitializer_DeclaredRewindMergesBothWritersInOriginOrderAsync`) and `ReconcileRewindDeclarationSqlTests`.

The row is stamped at its **last event by stream version** (#3153), the position a
[versioned apply target](versioned-apply)'s guard compares, and at the id frontier only for a store that gives no
versions; the **cursor** the rewind reports is not the id frontier either. It is the replayed event last by version, with the commit-sequence frontier ([one order for a stream](#one-order-for-a-stream)).

## Overwrite-only perspectives {#overwrite-only}

:::new
`[OverwriteOnly]` marks a perspective whose every `Apply` builds the row from its event alone. A rewind of it applies only the stream's last event instead of the whole stream.
:::

Some perspectives fold nothing. Each `Apply` builds the row from the event it is handed and ignores the current model, so the row after any event is that event's: a user's whole permission set, a document's latest published version, a device's last reported state. The runner cannot know that by itself, so every rewind of such a perspective (a late event, an event [below the row's position](#below-position), a refused write, a row waking after eviction) replayed the whole stream: it loaded every event's body and applied every one of them, to produce a row only the last one decides.

That cost is linear in the stream's length, and it adds up. A service whose streams held hundreds of large events per user ran out of memory when several of those streams rewound side by side, each holding every event body to fold.

Mark the perspective with `[OverwriteOnly]` (namespace `Whizbang.Core.Attributes`) to tell the runner:

```csharp{title="An overwrite-only perspective" description="Every Apply builds the row from its event alone; the marker lets a rewind apply only the stream's last event" framework="NET10" category="Core Concepts" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Rewind", "OverwriteOnly"] tests=["OverwriteOnlyRewindTests.ARewindOfAnOverwriteOnlyPerspective_AppliesOnlyTheLastEvent_AndWritesTheRowAFullReplayWritesAsync", "PerspectiveRunnerOverwriteOnlyTests.AMarkedPerspective_IsOverwriteOnly_AndItsModelReturningAppliesDecideTheRowAloneAsync"]}
using Whizbang.Core.Attributes;
using Whizbang.Core.Perspectives;

[OverwriteOnly]
public sealed class PermissionSetPerspective : IPerspectiveFor<PermissionSetModel, PermissionsSet> {
  // Builds the row from the event alone; never reads currentData.
  public PermissionSetModel Apply(PermissionSetModel currentData, PermissionsSet @event) =>
    new() { UserId = @event.UserId, Revision = @event.Revision, Permissions = @event.Permissions };
}
```

The marker is **explicit**: the generator never infers it, even when no `Apply` of a perspective reads its model. An `Apply` of a marked perspective that does read its current-model parameter contradicts the marker and is reported as [WHIZ108](../../operations/diagnostics/whiz108).

{verified: PerspectiveRunnerOverwriteOnlyTests.AnUnmarkedPerspective_IsNotOverwriteOnly_EvenWhenNoApplyReadsItsModelAsync, OverwriteOnlyAnalyzerTests.AnOverwriteOnlyApplyThatReadsItsCurrentModel_IsWarnedAsync}

### What the rewind does {#overwrite-only-rewind}

The rewind of a marked perspective still **reads every event** of the stream, from the snapshot or from the start, exactly as a full replay reads it. It **applies one**: the last event in the order a full replay folds the stream (origin order, stream order, commit order or event-id order, chosen by the same rules as [Replay ordering](#replay-ordering)), applied to an empty model. The events before it are counted, never held in memory or applied. The row is written through the same write a full replay ends with, cursor, frontier and snapshot included, so the row it writes is the row a full replay writes. Each [catch-up pass](#catch-up-loop) over events appended while the rewind runs applies its own last event.

| A rewind of a 40-event stream | Unmarked perspective | `[OverwriteOnly]` perspective |
|---|---|---|
| Events read | 40 | 40 |
| Event bodies held to fold | 40 | 1 |
| `Apply` calls | 40 | 1 |
| Row written | the last event's | the same row |

The rewind still reports every event it read as replayed (`whizbang.perspective.rewind.events_replayed`, and the completion log's count), so the metric measures the stream, not the work saved.

{verified: OverwriteOnlyRewindTests.ARewindOfAnOverwriteOnlyPerspective_AppliesOnlyTheLastEvent_AndWritesTheRowAFullReplayWritesAsync, OverwriteOnlyRewindTests.TheLastEvent_IsTheLastInTheOrderAFullReplayFolds_NotTheLastReadAsync, OverwriteOnlyRewindTests.ARewindFromASnapshot_WritesTheRowAFullReplayFromThatSnapshotWritesAsync, OverwriteOnlyRewindTests.AnEventAppendedWhileTheRewindRuns_IsAppliedByTheCatchUpPass_AsAFullReplayAppliesItAsync, LastInReplayOrderTests.Last_IsTheEventAFullReplayFoldsLastAsync}

**Receptors of skipped events do not run.** A rewind rebuilds state; it does not re-deliver events. The events the rewind counts but does not apply run no receptor during the rewind.

{verified: OverwriteOnlyRewindTests.ARewind_RunsNoReceptorForTheEventsItSkipsAsync}

**Already-processed events preserve `IsNewEvent = false` and skip tag hooks.** During a rewind, `PerspectiveWorker` preserves `IsNew` state from `IPerspectiveReplayReader` into `PostPerspectiveInline` and coordinator terminal stages, skipping tag hook execution for already-processed historical events while firing tag hooks once for newly pending trigger events.

{verified: PerspectiveWorkerDeepPathReplayTests.Worker_RewindWithReplayReader_AlreadyProcessedEventInProcessedSet_SuppressesTagsAndMarksNotNewAsync}

### When it replays in full {#overwrite-only-fallback}

The last event cannot always decide the row alone. The rewind then folds the stream in full and writes the row a full replay always wrote, as if the perspective were unmarked:

| The stream... | Why the last event is not enough |
|---|---|
| holds an event whose `Apply` returns an action, a tuple or an `ApplyResult<TModel>` | that `Apply` can purge or decline, which only a fold in order can honor |
| ends with an event whose `Apply` returns no model | the row is then what the events before it left |
| ends with an event whose `Apply` throws | the full fold logs and handles the failure as any replay does |
| starts purged | only the fold knows whether a later `Apply` resurrects the row |
| belongs to a model that has [collective events](../messaging/collective-events#collective-replay-from-a-start) | a collective committed after the last event changes the row the last event alone would write |

The check happens before anything is written, so a rewind that falls back never writes a partial row.

{verified: OverwriteOnlyRewindTests.AStreamHoldingAnEventThatCanPurge_IsReplayedInFull_AndEndsAsAFullReplayEndsAsync, OverwriteOnlyRewindTests.ALastEventWhoseApplyReturnsNoModel_IsReplayedInFull_AndWritesTheRowAFullReplayWritesAsync, PerspectiveRunnerOverwriteOnlyTests.AMarkedPerspectiveWhoseAppliesAllReturnActions_DecidesNothingAloneAsync}

**A model with collective events is folded in full.** The model has collectives when a collective replay applier is
registered and names a collective event for it. The rewind then folds every event and merges the collectives as any
rewind does, because the last event alone would drop the collectives committed after it. A marked perspective whose
model has no collectives keeps the last-event-only rewind, even when the service registers an applier for other
models.
{verified: CollectiveReplayRunnerTests.ARewindOfAnOverwriteOnlyPerspective_WhoseModelHasCollectives_FoldsEveryEventAndTheCollectivesAsync, CollectiveReplayRunnerTests.ARewindOfAnOverwriteOnlyPerspective_WhoseModelHasNoCollectives_StillAppliesOnlyTheLastEventAsync}

**An explicit rebuild still folds every event.** The marker shortens a rewind only. A [rebuild](rebuild.md) of an overwrite-only perspective reads and applies every event, because it must read every event anyway to route re-keyed ones.

## Perspectives no longer registered {#perspectives-no-longer-registered}
{verified: UnregisteredPerspectiveCleanupStepTests.Clean_RemovesTheCursorsRowsAndSnapshotsOfAPerspectiveNothingRuns_AndLeavesTheRestAsync, UnregisteredPerspectiveCleanupStepTests.Clean_TakesBatchesWithinTheCycleBudget_AndTheNextCycleTakesTheRestAsync, UnregisteredPerspectiveCleanupStepTests.Clean_IsSkipped_WhenTurnedOff_OrWithoutAPerspectiveRegistryAsync, UnregisteredPerspectiveCleanupStepTests.ThePostgresDriver_RegistersTheStepAsync}

A perspective removed from its service leaves its cursors, queued rows and snapshots behind, and a flagged one among
them holds a Blocking startup to its cap on every start, since nothing will ever rewind it (#2601). The Postgres
drivers register a maintenance step, `UnregisteredPerspectiveCleanupStep`, that removes them, a bounded batch at a time
(`wh_remove_unregistered_perspective_cursors`).

A perspective counts as **no longer registered** only when both hold:

- the running service's perspective registry does not list it, and
- no service's association rows name it.

Each service writes its perspectives' association rows at its startup and deletes the rest, so a name with none is one
no running service in the schema registers. This is not the rolling-deploy hedge for an unknown event type: an older
instance cannot tell an event type a newer instance reads, but a newer instance that runs a perspective has written its
association rows before it processes anything, so its cursors are never taken. The collective sink (`__collective__`) is
never touched, and a service with no perspective registry runs no perspectives and is skipped. The step runs in the
maintenance cycle, after startup, idle-gated like every step, and logs each cycle that removed anything at Warning
(`UnregisteredPerspectiveCleanupStep` EventId 1), naming the perspectives, and counts the cursors on
`whizbang.perspective.unregistered_cursors_removed`.

| Setting (`Whizbang:Workers:Perspective:UnregisteredPerspectiveCleanup:`) | Default | Meaning |
| --- | --- | --- |
| `Enabled` | `true` | Run the step; `false` keeps every leftover cursor |
| `BatchCursors` | `1000` | Cursors one batch removes, with their queued rows and snapshots |
| `MaxBatchesPerCycle` | `10` | Batches one maintenance cycle runs |
| `BatchRows` | `1000` | Queued rows one batch removes of [event types no longer read](#event-types-no-longer-read) |
| `UnreadRowMinAge` | `1.00:00:00` | How old such a row must be before it is removed |

## Event types no longer read {#event-types-no-longer-read}
{verified: UnregisteredPerspectiveCleanupStepTests.Clean_RemovesTheRowsOfATypeNoLiveInstanceReads_AndLeavesTheRestAsync, UnregisteredPerspectiveCleanupStepTests.Clean_WhileAnotherReleaseIsLive_LeavesTheRows_AndRemovesThemOnceItIsGoneAsync, ReapedBodyBatchIsolationTests.AnOlderPodThatRegistersItsOwnSetAgain_LeavesTheNewerReleasesRows_AndTheyAreAppliedAsync}

The same step removes queued rows nobody reads: rows of an event type their perspective no longer reads, and rows of a
removed perspective that never had a cursor. It does so only when both hold:

- every live instance of the service announces in its heartbeat that its perspectives read the same (`perspective_reads`
  in the instance's metadata), and
- the row is older than `UnreadRowMinAge`, which covers a release whose instances are all down for a while.

During a rolling deploy the releases announce different sets, so the rows stay for the release that reads them. An
instance of an earlier release announces nothing and holds the removal back until it is replaced. The startup
registration never deletes queued rows.

Services that share a name but run different perspectives never announce the same set, so their unread rows stay queued.

## Replay-order catch-up (transitional) {#replay-order-catch-up}
{verified: ReplayOrderCatchUpStepTests.TheDefault_IsDeclare_AndAnUnconfiguredHostDeclaresTheRewindsAsync, ReplayOrderCatchUpStepTests.DryRun_CountsAndLogsPerPerspective_WritesNothing_AndCompletesOnceAsync, ReplayOrderCatchUpStepTests.Declare_AfterADryRun_RewalksAndDeclaresARewindAtTheEarliestOutOfPlaceEventAsync, ReplayOrderCatchUpStepTests.Declare_StopsAtTheRewindCap_AndTheNextPassResumesAtTheCursorItStoppedAtAsync, ReplayOrderCatchUpStepTests.TheWalk_SkipsTheCollectiveSink_ACursorWithCompleteMarks_AndReadsNothingForOneWithoutAPositionAsync, ReplayOrderCatchUpStepTests.TheOrder_IsReadFromThePerspectivesOwnTypes_AtOrBelowTheCursorAsync, ReplayOrderCatchUpStepTests.AnOriginsEventsPublishedBeforeTheirStamp_AreJudgedByTheirOriginStreamVersion_AsTheReplayPlacesThemAsync, ReplayOrderCatchUpStepTests.APass_StopsAtItsBatchBudget_AndIsSkipped_WhenTurnedOffAsync, ReplayOrderCatchUpStepTests.ThePostgresDriver_RegistersTheStepAsync}

:::warning
**Transitional: removed before the 1.0 release.** This pass repairs history written by releases before the ordering
fixes. It, its options and the objects of migration 917 will be removed before 1.0. Data written since keeps the replay
order at write time and never needs it.
:::

Read models applied before the ordering fixes can hold rows built in arrival order rather than replay order, and
nothing revisits a settled stream: a rewind is declared only when a new event arrives for it
([#2810](https://github.com/whizbang-lib/whizbang/issues/2810)). The `replay-order-catch-up` maintenance step walks every
perspective cursor once and, for each whose applied order differs from the replay order, declares a rewind.

**How it decides.**

- The live apply folds a stream in **stream order** (by version). A replay folds it in the **replay order**: each
  origin's events dealt, in the origin's order, into the places that origin holds ([one order for a
  stream](#one-order-for-a-stream)).
- For each cursor it reads the events its perspective applied (of the types the perspective reads, at or below the
  cursor) and compares the two orders, placing each event by [the precedence](../event-store/version-ordering#the-precedence)
  of the stream order rule in force, as the replay does. The first event whose place differs is the trigger: a rewind
  from it replays every misplaced event.
- A cursor whose [origin marks](#origin-marks) are complete was replayed, or straggler-checked, under the current rule
  and is skipped. So is the collective sink's cursor, and one whose last event the store no longer holds.

The declaration is the one every writer uses: the cursor flagged `RewindRequired` at the earlier of the trigger and any
trigger it already holds, the snapshots from the trigger dropped, the replay frontier cleared and the trigger queued.

The walk is batched and resumable: it moves through the cursors by key from a mark stored in the database
(`wh_replay_order_catch_up`), each batch in its own transaction, so it survives restarts and a second instance waits
instead of repeating a batch. Once it has walked every cursor in a mode it does nothing more in that mode; changing the
mode starts the walk again.

| Key (`Whizbang:Workers:Perspective:ReplayOrderCatchUp:`) | Default | Meaning |
|---|---|---|
| `Mode` | `Declare` | `Declare` (repair: declare the rewinds, capped per pass), `DryRun` (count and log per perspective, write nothing) or `Off`. |
| `BatchCursors` | `200` | Cursors one batch reads, with their streams. |
| `MaxBatchesPerPass` | `10` | Batches one maintenance pass runs. |
| `MaxRewindsPerPass` | `100` | Rewinds one pass declares in `Declare` mode. The walk stops at the cursor that would exceed it and resumes there next pass. |

**Running it.** It repairs on first deploy, with no configuration. The default mode, `Declare`, walks every cursor once
and declares the rewinds it finds, at most `MaxRewindsPerPass` per maintenance pass, so a large backlog drains over
several passes without flooding the workers. Each pass logs, per perspective, how many cursors it found out of order
(`Replay-order catch-up ({Mode}): {Count} cursor(s) of {Perspective} applied their stream in an order other than the
replay order`), and a completion line totals the walk.

To only count, without writing anything, set `Whizbang:Workers:Perspective:ReplayOrderCatchUp:Mode` to `DryRun` before
deploying; the dry run's per-perspective lines say what a repair would rewind. Setting the mode back to `Declare` walks
the cursors again and repairs. `Off` stops the pass.

Metrics (meter `Whizbang.Perspectives`): `whizbang.perspective.replay_order_catch_up.remaining` (cursors the walk has
still to read), `whizbang.perspective.replay_order_catch_up.out_of_order` and
`whizbang.perspective.replay_order_catch_up.declared`.

**Cost.** One read of the cursor table's count when a walk starts; then per batch, a keyset range of the cursor primary
key, and per cursor one range of its stream's events by (stream, version). Nothing on any hot path.

**A known limit.** A rewind starts only from an event the perspective's association rows name
([the read floor](#read-floor)), and a type-change upcaster's source type is never among them, though the replay reads it
through the read seam. A rewind declared from upcast history (by a straggler, the fill, the carry or this catch-up) is
therefore skipped. This predates the catch-up.

## Configuration

Rewind detection and execution are governed by `PerspectiveRewindOptions`:

```csharp{title="PerspectiveRewindOptions" description="Configuration record for rewind enablement, startup repair mode, concurrency, and the debounce knobs" framework="NET10" category="Configuration" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Rewind", "Configuration"] tests=["PerspectiveRewindOptionsTests.Defaults_AllFieldsHaveExpectedValuesAsync", "PerspectiveRewindOptionsTests.RewindStartupMode_HasExpectedValuesAsync"]}
public class PerspectiveRewindOptions {
  // Master switch for rewind detection and execution.
  // When disabled, out-of-order events are detected but not replayed. Default: true.
  public bool Enabled { get; set; } = true;

  // Scan for and repair streams needing rewind on service startup. Default: true.
  public bool StartupScanEnabled { get; set; } = true;

  // Whether lens reads wait for the startup rewinds or start at once. Default: Blocking.
  public RewindStartupMode StartupRewindMode { get; set; } = RewindStartupMode.Blocking;

  // Maximum concurrent rewind operations. Default: 3.
  public int MaxConcurrentRewinds { get; set; } = 3;

  // Debounce window before executing a rewind. Default: 5 seconds.
  public TimeSpan DebounceWindow { get; set; } = TimeSpan.FromSeconds(5);

  // Hard cap on debounce duration. Default: 30 seconds.
  public TimeSpan MaxDebounceWindow { get; set; } = TimeSpan.FromSeconds(30);
}

public enum RewindStartupMode { Blocking = 0, Background = 1 }
```

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `Enabled` | bool | `true` | Master switch for rewind detection and execution |
| `StartupScanEnabled` | bool | `true` | Scan for streams needing rewind on service startup |
| `StartupRewindMode` | `RewindStartupMode` | `Blocking` | `Blocking`: the consumer loops start at once and only lens reads (the read-model barrier) wait until the cursors flagged at scan time are rewound, for at most 100 polling intervals. `Background`: reads open after the scan and the rewinds run on the consumer loops. See [Startup modes](#startup-modes) |
| `MaxConcurrentRewinds` | int | `3` | Intended limit on parallel rewind operations |
| `DebounceWindow` | TimeSpan | `5s` | Intended window before a rewind executes (see [Debounce](#debounce)) |
| `MaxDebounceWindow` | TimeSpan | `30s` | Intended hard cap on the debounce window |
| `MaxFlaggedRewindsCarriedPerPass` | int | `1000` | The most flagged cursors with no queued work one maintenance pass carries, and the statement size the startup scan carries them in; zero or less carries none. See [a flag with no queued work](#a-flag-with-no-queued-work) |
| `FlaggedRewindCarryRetryInterval` | TimeSpan | `01:00:00` | How long a carried flag waits before it is carried again |

Two more settings shape a rewind: `Whizbang:Workers:Perspective:OrderGuarantee` (`PerspectiveWorkerOptions`, default
`RepairsAfter`; see [order guarantee](#order-guarantee)) and `Whizbang:Perspectives:Rebuild:StrictHoldTimeout`
(`PerspectiveRebuildOptions`, default 2 minutes; see [under a rebuild](#order-guarantee-rebuild)). The transitional
`Whizbang:Workers:Perspective:ReplayOrderCatchUp` keys are listed under [replay-order catch-up](#replay-order-catch-up).

:::updated
At commit `0bc6065b`, `MaxConcurrentRewinds`, `DebounceWindow`, and `MaxDebounceWindow` are defined and unit-tested for their defaults, but no consuming code path reads them — only `StartupScanEnabled` and `StartupRewindMode` are honoured by `PerspectiveWorker`. Treat the debounce/concurrency knobs as present-but-not-yet-wired.
:::

The neighbouring `PerspectiveSnapshotOptions` (`Enabled=true`, `SnapshotEveryNEvents=100`, `MaxSnapshotsPerStream=5`, `RewindSnapshotIntervalEvents=10`) and `PerspectiveStreamLockOptions` (`LockTimeout=30s`, `KeepAliveInterval=10s`) govern the snapshot store a rewind restores from and the lock it holds during replay. See [Perspective Snapshots](snapshots.md) and [Perspective Stream Locking](stream-locking.md).

## Startup Scan {#startup-scan}
{verified: PerspectiveWorkerStartupAndMaintenanceTests.Startup_RewindScanClean_QueriesExactlyOnceAsync, PerspectiveWorkerStartupAndMaintenanceTests.Startup_RewindScanBlockingMode_StartsConsumersAndHoldsOnlyTheBarrierAsync, PerspectiveWorkerStartupAndMaintenanceTests.Startup_RewindScanDisabled_NeverQueriesAsync, PerspectiveWorkerStartupRewindBarrierTests.CleanScan_OpensTheBarrierAtOnce_WithNoRereadAsync}

On startup the worker runs `_scanAndRepairRewindsOnStartupAsync`, which queries `wh_perspective_cursors` for rows carrying the RewindRequired flag (`(status & 32) = 32`). This catches rewinds that were flagged but never executed, for example if the service crashed before processing them. The scan reads the cursor table **once**. When nothing is flagged it logs EventId 57 and the read-model barrier (`StartupScanComplete`) opens at once. If the scan itself throws, the worker logs a warning (EventId 56), the barrier opens, and the flagged rewinds are still processed by the consumer loops.

The scan also queues the work that carries each flag it found with nothing queued ([a flag with no queued work](#a-flag-with-no-queued-work)), in statements of `MaxFlaggedRewindsCarriedPerPass` cursors; the consumer loops then rewind them. A carry that fails is logged at Warning, and the `flagged-rewind-carry` maintenance step carries what it did not.

### Startup modes {#startup-modes}
{verified: PerspectiveWorkerStartupRewindBarrierTests.Blocking_BarrierHeldUntilEveryScanTimeCursorClears_RereadingOnlyThoseStreamsAsync, PerspectiveWorkerStartupRewindBarrierTests.Blocking_ThisWorkersRewindOfTheScanTimeCursor_OpensTheBarrierWithoutAPollAsync, PerspectiveWorkerStartupRewindBarrierTests.Blocking_FlagRaisedAfterTheScan_DoesNotExtendTheWaitAsync, PerspectiveWorkerStartupRewindBarrierTests.Blocking_ConsumerLoopsRunWhileTheBarrierIsHeldAsync, PerspectiveWorkerStartupRewindBarrierTests.Blocking_AtTheCap_OpensTheBarrierAndWarnsNamingWhatIsStillRewindingAsync, PerspectiveWorkerStartupRewindBarrierTests.Blocking_RereadThrows_LogsAndOpensTheBarrierAsync, PerspectiveWorkerStartupRewindBarrierTests.Blocking_RereadOnDisposedServices_SettlesTheBarrierCanceledAsync, PerspectiveWorkerStartupRewindBarrierTests.Blocking_StopWhileWaiting_SettlesTheBarrierCanceledAndStopsCleanlyAsync, PerspectiveWorkerStartupRewindBarrierTests.BackgroundMode_OpensTheBarrierAfterTheScan_WithNoRereadAsync}

`PerspectiveRewindOptions.StartupRewindMode` decides whether lens reads wait for the cursors the scan found flagged. In both modes the consumer loops start right after the scan, and the consumer loops are what perform the rewinds.

- **Blocking mode** (default): the scan records the cursors flagged **at that moment** (a fixed set of (stream, perspective) keys) and logs EventId 54. The consumer loops start right away; only the read-model barrier (`StartupScanComplete`) waits, and only for that scan-time set. A cursor leaves the set in one of two ways:
  - **this worker finishes its rewind**, leaving the cursor completed and no longer flagged: a signal, so the barrier opens without waiting for a poll when that was the last one;
  - **a by-key re-read finds it cleared**: once per polling interval (`PollingIntervalMilliseconds`), the worker re-reads only the streams still pending (`GetPerspectiveCursorsBatchAsync`), and a cursor no longer flagged, or gone because its stream was purged, leaves the set. This is what catches a rewind another instance performed.

  When the set is empty the barrier opens and EventId 55 reports how many of the flagged cursors cleared and how long that took. A cursor flagged **after** the scan never joins the set, so later flags cannot extend the wait; they are rewound by the consumer loops like any other. The wait is bounded: after **100 re-reads** without the set emptying, reads open anyway with a Warning (EventId 62) naming up to 20 of the stream/perspective pairs still rewinding and counting the rest. A pair whose queued row the drain fetched during the wait is named with how often that row was leased and how often it failed (`stream/perspective (queued row leased 62 times, 0 failures)`), so a rewind nothing runs is told from a slow one (#2601). A re-read that fails is logged (EventId 56) and opens reads, as a failed scan does. A worker stopped while waiting settles the barrier as canceled rather than opening it on unrepaired cursors.
- **Background mode**: the worker logs the summary and the barrier opens after the scan; the consumer loops pick the rewinds up with no re-read. Reads start sooner, but a projection may be briefly stale until its rewind runs. Unchanged by #2214.

**Why start the consumers and hold only the barrier.** The rewinds run on the existing path: a flagged cursor is rewound by the consumer loops, the same code that rewinds a cursor flagged at runtime, so startup has no second rewind mechanism to keep correct. Reads stay protected, because the read-model barrier is the seam lens resolution already waits on, and it does not open until every cursor that was flagged when the service started has been repaired or the cap is reached. And there is no dead wait: before [#2214](https://github.com/whizbang-lib/whizbang/issues/2214) the scan re-polled for flagged cursors **before** the consumer loops had started, so nothing could rewind them, and any flagged cursor held every lens read for the full bound of about 100 polling intervals on every start, with nothing rewound. Fixing the set at scan time is what keeps the wait finite on a busy service: new late events keep flagging cursors, and a wait for "no flagged cursors anywhere" could last as long as the traffic does. The cap of 100 is the bound the scan's re-poll loop always had.

{verified: StartupRewindSetTests.Construction_CountsDistinctKeysAndStreams_AndIsNotClearedAsync, StartupRewindSetTests.Construction_WithNothingFlagged_IsClearedAtOnceAsync, StartupRewindSetTests.MarkRewound_Completed_RemovesTheKey_AndTheLastOneClearsTheSetAsync, StartupRewindSetTests.MarkRewound_ForAKeyTheScanDidNotFlag_IsIgnoredAsync, StartupRewindSetTests.MarkRewound_ThatDidNotComplete_LeavesTheKeyAsync, StartupRewindSetTests.RemainingStreamIds_NamesEachRemainingStreamOnceAsync, StartupRewindSetTests.ClearUnflagged_RemovesKeysNoLongerFlaggedOrGone_KeepsFlagged_AndIgnoresNewFlagsAsync, StartupRewindSetTests.DescribeRemaining_ListsStreamAndPerspective_UpToTheLimitAsync, StartupRewindSetTests.DescribeRemaining_NamesHowOftenTheQueuedRowWasLeased_ForAKeyThatRecordedLeasesAsync}

## Observability

### Log entries

Rewind logs are split across **two logger categories** so their levels can be tuned independently.

**`Whizbang.Core.Workers.PerspectiveWorker`** — runtime rewind operations:

| Level | EventId | When |
|-------|---------|------|
| Warning | 52 | `Perspective rewind required for {PerspectiveName} stream {StreamId} — cursor at {CursorEventId}, late event {TriggerEventId} ({EventsBehind} events behind)` |
| Warning | 53 | `Perspective rewind completed for {PerspectiveName} stream {StreamId} — replayed {EventsReplayed} events in {DurationMs}ms (from {ReplaySource})` |
| Warning | 58 | `Perspective rewind failed for {PerspectiveName} stream {StreamId}, trigger event {TriggerEventId}. Its rows are failed and retried with backoff, and dead-lettered once their failures pass MaxPerspectiveEventAttempts.` See [Error Handling](#error-handling). |
| Warning | 43 | `Failed to acquire stream lock for rewind on {PerspectiveName} stream {StreamId}, deferring` |
| Information | 93 | `Cursor for stream {StreamId} / perspective {PerspectiveName} is flagged for a rewind (trigger {TriggerEventId}) and its {RowCount} queued row(s) hold no event it applies: rewinding from the stored trigger`. See [A flagged rewind with nothing to apply](#a-flagged-rewind-with-nothing-to-apply) |
| Information | 104 | `Rewind of {PerspectiveName} on stream {StreamId} (trigger {TriggerEventId}) found no event to apply: its flag is cleared and its {RowCount} queued row(s) completed; the row and the cursor's position are left as they are`. See [A replay with nothing to apply](#a-replay-with-nothing-to-apply) |
| Debug | 105 | The same rewind when the store holds a newer flag or an event the perspective reads: its rows are left for the next lease |
| Information | 106 | `Rewind of {PerspectiveName} on stream {StreamId} was refused and its late event {DroppedEventId} dropped`: its flag is cleared and its queued rows are settled ([A refused rewind](#a-refused-rewind)) |
| Debug | 107 | The same rewind when another was asked for meanwhile: its rows are left for the next lease |
| Warning | (none) | `Cursor for stream {StreamId} / perspective {PerspectiveName} is flagged for a rewind (trigger {TriggerEventId}); triggering rewind instead of applying its {PendingCount} pending event(s) live`: a writer flagged the cursor, so nothing was compared |
| Warning | (none) | `Inversion diagnostics: stream={StreamId} perspective={PerspectiveName} anchor={AnchorEventId} cursorEventId={CachedCursor} pendingSeq={PendingSeq} cursorSeq={CursorSeq} ...`: written for a detected inversion only |
| Warning | 94 | A queued row leased `LeasedWithoutFailureWarningAttempts` times with no failure. See [rows leased without a failure](../../operations/workers/perspective-worker#rows-leased-without-a-failure) |

A flagged rewind and a detected inversion are told apart in the logs ([#2934](https://github.com/whizbang-lib/whizbang/issues/2934)). The worker used to write its `Inversion diagnostics` line, with a pending and a cursor sequence, for every rewind of a drain pair, including one a writer had flagged, where nothing was compared and the "pending" sequence was only the trigger's own. A flagged rewind now logs only the flag and its trigger.
{verified: PerspectiveRewindLoopTests.AFlaggedRewind_IsLoggedAsFlagged_NotAsAnInversionWithSequenceNumbersAsync}

> The EventId 53 `{ReplaySource}` token resolves to `"snapshot store available"` or `"no snapshot store"` — it reflects whether a snapshot store is configured, **not** whether this rewind actually restored from a snapshot (see [Snapshot-usage caveat](#snapshot-usage-caveat)). The *actual* snapshot-vs-full decision is on the runner's own Warning lines described under [Snapshot selection](#snapshot-selection).

**`Whizbang.Core.Workers.PerspectiveStartupScan`** — startup scan (configure independently):

| Level | EventId | When |
|-------|---------|------|
| Information | 54 | `Startup rewind scan started: {StreamCount} streams require rewind across {PerspectiveCount} perspectives` |
| Information | 55 | `Startup rewind scan completed: {ClearedCount} of {PerspectiveCount} flagged cursors on {StreamCount} streams cleared in {DurationMs}ms; lens reads resume` (Blocking mode, when every scan-time cursor cleared) |
| Information | 57 | `Startup rewind scan: no streams require rewind` |
| Warning | 56 | `Error during startup rewind scan — rewinds will be processed during normal polling` |
| Warning | 62 | `Startup rewind wait reached its cap after {DurationMs}ms: {RemainingCount} of {PerspectiveCount} flagged cursors are still rewinding, and lens reads resume now. Still rewinding: {StillRewinding}` (Blocking mode, after 100 re-reads; names up to 20 `stream/perspective` pairs, then "and N more") |

```json{title="Log levels to see all rewind + startup-scan messages" description="Enable both rewind logger categories so runtime rewinds and the startup scan are visible" category="Configuration" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Rewind", "Logging"]}
"Whizbang.Core.Workers.PerspectiveWorker": "Warning",
"Whizbang.Core.Workers.PerspectiveStartupScan": "Information"
```

### OTel metrics {#metrics}

Meter: **`Whizbang.Perspectives`** (defined in `PerspectiveMetrics`).

| Instrument | Type | Tags | Description |
|-----------|------|------|-------------|
| `whizbang.perspective.rewinds` | Counter | `perspective_name`, `has_snapshot` | Rewind operations that completed (the name is kept so existing panels keep reading) |
| `whizbang.perspective.rewinds_triggered` | Counter | `perspective_name` | Rewinds started, counted before the replay runs |
| `whizbang.perspective.rewinds_failed` | Counter | `perspective_name` | Rewinds that threw, including a rewind whose write was refused under every replay ([concurrent writers](perspectives.md#concurrent-writers-rewinds)) |
| `whizbang.perspective.rewinds_in_flight` | Gauge | | Rewinds running right now |
| `whizbang.perspective.rewind.duration` | Histogram (ms) | `perspective_name` | Replay duration |
| `whizbang.perspective.rewind.events_replayed` | Histogram | `perspective_name` | Events replayed per rewind |
| `whizbang.perspective.rewind.events_behind` | Histogram | `perspective_name` | Events behind the cursor when the rewind triggered |
| `whizbang.perspective.rows_leased_without_failure` | Counter | `perspective_name` | Queued rows leased past the warning bound with no failure recorded, each once per process ([rows leased without a failure](../../operations/workers/perspective-worker#rows-leased-without-a-failure)) |
| `whizbang.perspective.unregistered_cursors_removed` | Counter | | Cursors of perspectives no service runs that the maintenance cycle removed ([perspectives no longer registered](#perspectives-no-longer-registered)) |
| `whizbang.perspective.stragglers_dropped` | Counter | `perspective_name` | Late events a rewind dropped instead of replaying: an ephemeral perspective's, because no readable snapshot floor preceded them, or any perspective's, because the replay needed an archive that was [deleted](#deleted-archive) |
| `whizbang.perspective.flagged_rewinds_carried` | Counter | | Rewind flags with no queued work whose trigger was queued, by the startup scan or the maintenance step ([a flag with no queued work](#a-flag-with-no-queued-work)) |
| `whizbang.perspective.flagged_rewinds_cleared` | Counter | | Rewind flags cleared because nothing at or after the trigger can be replayed |
| `whizbang.perspective.replay_order_catch_up.remaining` | Gauge | | Cursors the transitional replay-order catch-up's walk has still to read ([replay-order catch-up](#replay-order-catch-up)) |
| `whizbang.perspective.replay_order_catch_up.out_of_order` | Counter | | Cursors the catch-up found applied in an order other than the replay order |
| `whizbang.perspective.replay_order_catch_up.declared` | Counter | | Rewinds the catch-up declared |
| `whizbang.perspective.received_stream_resequence.out_of_order` | Counter | `mode` | Received streams the scheduled [re-sequence](../../operations/infrastructure/resequencing-received-streams#on-a-schedule) found out of their origins' order: `declare` (it stored them) or `dry_run` (it only counted) |
| `whizbang.perspective.received_stream_resequence.declared` | Counter | `perspective_name` | Perspective rewinds the scheduled re-sequence declared, by the perspective each flagged |
| `whizbang.perspective.repair_rewinds_deferred` | Counter | `perspective_name` | Repair rewinds left pending for a later claim while the instance's budget of them ran ([repair rewinds yield to live work](#repair-rewinds-yield-to-live-work)) |
| `whizbang.perspective.received_stream_resequence.repeats` | Counter | `mode` | Received streams the scheduled re-sequence re-sequenced again with no new received event since their previous re-sequence ([a stream that keeps coming back](../../operations/infrastructure/resequencing-received-streams#a-stream-that-keeps-coming-back)) |
| `whizbang.perspective.received_stream_resequence.held` | Counter | `mode` | Received streams the scheduled re-sequence held instead of re-sequencing and rewinding them again, counted on every pass that reaches them |
| `whizbang.perspective.cursor_generation_mismatches` | Counter | `perspective_name` | Fetched work whose cursor generation differed from the cursor the worker held: a writer asked for a rewind after the worker read the cursor, so the worker read it again ([the cursor generation](#cursor-generation)). A rate close to the rate of rewinds other writers ask for is expected; one far above it names a writer that raises the generation with no rewind following |

The `has_snapshot` tag on the `rewinds` counter reflects snapshot-**store** availability, not actual usage (see [Snapshot-usage caveat](#snapshot-usage-caveat)). A failed rewind also increments the shared `whizbang.perspective.errors` counter.

A rewind that drops its late event (an ephemeral perspective with no snapshot floor before it, or a replay that needs a [deleted archive](#deleted-archive)) still counts in `rewinds`; `stragglers_dropped` also counts it, once, so the two together tell a replay from a drop. See [Ephemeral Events](../events/ephemeral-events.md#runtime-guards).
{verified: PerspectiveMetricsTests.PerspectiveMetrics_StragglersDropped_CountsUnderItsNameWithThePerspectiveTagAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_RewindThatCompletes_CountsNoDroppedStragglerAsync}

### OTel span tags

Activity name: **`Perspective RewindAndRunAsync`** (emitted when perspective spans are enabled).

| Tag | Description |
|-----|-------------|
| `whizbang.perspective.name` | Perspective name |
| `whizbang.stream.id` | Stream being rewound |
| `whizbang.perspective.rewind_trigger_event_id` | Late event that triggered the rewind |
| `whizbang.perspective.rewind.events_behind` | Count at trigger time |
| `whizbang.perspective.rewind.events_replayed` | Count after completion |
| `whizbang.perspective.rewind.has_snapshot` | Whether a snapshot **store** was available |
| `whizbang.perspective.rewind.replay_source` | `"snapshot"` or `"full"` — derived from store availability, not actual replay path |

On failure, the span is set to `Error` status and tagged `whizbang.perspective.rewind.error` with the exception message.

#### Snapshot-usage caveat

The worker computes `hasSnapshot = _snapshotStore is not null` and feeds that single value into the `has_snapshot` metric tag, the span's `rewind.has_snapshot` / `rewind.replay_source` tags, and the EventId 53 log's replay-source token. That is **store availability**, not the decision the runner actually made: `replay_source` will read `"snapshot"` even when the runner performed a **full replay** because no qualifying snapshot existed for that stream, or the snapshot's serialization version was stale. When an operator needs the real answer:

- The runner's own **Warning** logs are authoritative — `Restoring {PerspectiveName} stream {StreamId} from snapshot at {SnapshotEventId} …` versus `… performing full replay …`.
- The `PerspectiveRewindStarted` system event's `HasSnapshot` property carries the runner's *actual* decision (it is set true only when a snapshot was loaded and applied), unlike the worker's store-availability tags.

### System events

The generated runner publishes a pair of system events around each perspective replay:

| Event | Properties | When |
|-------|-----------|------|
| `PerspectiveRewindStarted` | `StreamId`, `PerspectiveName`, `TriggeringEventId`, `ReplayFromSnapshotEventId`, `HasSnapshot`, `StartedAt` | Before replay begins |
| `PerspectiveRewindCompleted` | `StreamId`, `PerspectiveName`, `TriggeringEventId`, `FinalEventId`, `EventsReplayed`, `StartedAt`, `CompletedAt` | After replay finishes |

Both are marked `[AuditEvent(Exclude = true)]` — they run in a background context with no ambient user security, so they are excluded from the audit pipeline. Publish failures are swallowed at `Debug` level and never abort the rewind.

:::updated
Two stream-level bracketing events — `StreamRewindStarted` and `StreamRewindCompleted` (carrying `PerspectiveNames[]` and `TotalEventsReplayed`) — are defined in `SystemEvents.cs` and have serialization + type tests, but at commit `0bc6065b` no publishing call site exists. They are reserved/not-yet-emitted rather than live observability signals.
:::

## Error Handling {#error-handling}
{verified: PerspectiveWorkerDeepPathChannelTests.Rewind_ThatThrows_FailsItsRowsForRetry_InsteadOfCompletingThemAsync, PerspectiveWorkerDeepPathChannelTests.Rewind_ThatThrows_LogsTheAttemptAtWarningWithItsExceptionAsync}

Rewind failures are **isolated per stream**: one stream's rewind throwing does not crash the perspective worker or
the other groups in its batch. A rewind that throws (any exception other than cancellation):

- Counts in `whizbang.perspective.rewinds_failed` and sets `Error` status on the rewind span, tagged
  `whizbang.perspective.rewind.error`.
- Logs the attempt at **Warning** (EventId 58) with the perspective name, stream id, trigger event id and the
  exception.
- Stops the lock keepalive and releases the rewind lock.
- **Fails the group's rows for retry.** The exception reaches the group's failure handler, which records the failure
  against every leased row, reports the cursor failure and increments `whizbang.perspective.errors`. The rows are
  re-claimed after their backoff and the rewind is tried again; each failure counts toward
  `MaxPerspectiveEventAttempts`, so a rewind that keeps failing ends in a dead letter with the one
  [dead-letter record](../../operations/observability/logging-categories#dead-lettered-messages). The drain path
  treats a rewind that throws the same way.

Before, the per-event path logged the failure at Error and returned an empty completion: the group's rows were
completed with nothing applied, no failure was recorded, and the cursor kept its RewindRequired flag, so the next
work on the stream retried the rewind, failed again and discarded its rows too, with no bound. An alert keyed on
EventId 58 at Error stops firing; alert on the dead-letter record, EventId 1901. See
[Perspective Worker: a rewind that fails](../../operations/workers/perspective-worker#rewind-failures).

## The same-instance apply lock {#apply-lock}
{verified: PerspectiveApplyCoordinatorLifetimeTests.DistinctStreams_AfterEveryApplyReleases_CoordinatorHoldsNoEntriesAsync, PerspectiveApplyCoordinatorLifetimeTests.QueuedWaiter_KeepsTheKeysLock_AndStillSerializesWithTheNextAcquireAsync, PerspectiveApplyCoordinatorLifetimeTests.CanceledWaiter_ReleasesItsReference_SoTheLockIsDroppedWithTheHolderAsync}

Within one instance, a rewind and a live apply of the same stream and perspective never run at once:
`PerspectiveApplyCoordinator` holds one lock per (stream, perspective) key while an apply runs. A key's lock exists
only while a holder or a waiter references it. An acquire takes a reference before it waits; the holder's release,
or a wait that is canceled, gives it back; and the last reference out removes the key. A waiter queued on a key keeps
the lock alive, so a later acquire always waits on the same lock rather than being handed a fresh one. The
coordinator's memory therefore follows the applies in flight, not the number of distinct streams the process has
ever seen.

A wait that lasts longer than 30 seconds logs a Warning naming the key and the time waited, every 30 seconds, so a
holder that never releases is visible at once.

:::updated
The coordinator used to keep one lock for every key it had ever applied and never remove one, so a long-lived
process that projected many short streams held an idle lock per stream and perspective until it was restarted.
:::

## Security Context

Rewind system events fire as the **System user** across all tenants, published from the generated runner via the dispatcher's fluent security API:

```csharp{title="Rewind system-event dispatch" description="The generated runner publishes rewind events as the System principal with an explicit cross-tenant scope" framework="NET10" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Rewind", "Security"] unverified="Generated-runner system-event dispatch illustration; StreamRewindEventTests has no code-tests-map entry"}
await dispatcher.AsSystem().ForAllTenants()
    .PublishAsync(new PerspectiveRewindStarted(
        streamId, perspectiveName, triggeringEventId,
        replayFromEventId, hasSnapshot, startedAt));
```

`AsSystem()` establishes a system principal; `ForAllTenants()` sets an explicit cross-tenant scope, which is required here because the background rewind path has no ambient tenant context to inherit.

## Debounce

`PerspectiveRewindOptions` exposes a `DebounceWindow` (default 5s) and a `MaxDebounceWindow` hard cap (default 30s), and the cursor table carries a sliding `rewind_flagged_at` timestamp alongside a fixed `rewind_first_flagged_at` (preserved via `COALESCE` from the first detection). The intent is to coalesce a burst of late events on a hot stream into a **single** rewind rather than one per batch.

:::updated
At commit `0bc6065b` the debounce *columns and options exist* — `rewind_flagged_at` / `rewind_first_flagged_at` are **written** by the straggler-detection path in `complete_perspective_cursor_work` (not by the primary `store_perspective_events` detection) and **cleared** on successful completion — but no code path **reads** them as a hold-back gate, and nothing consumes `DebounceWindow` / `MaxDebounceWindow`. The coalescing behaviour described above is not wired in the current source — the scaffolding is present but the gate is inactive. Do not rely on a specific debounce window.
:::

## Related

- [Perspective Snapshots](snapshots.md) — the snapshot store a rewind restores from, and how snapshots are created and pruned.
- [Perspective Stream Locking](stream-locking.md) — the per-stream lock (`reason = "rewind"`) held during replay.
- [Perspective Rebuild](rebuild.md) — full read-model reconstruction (blue-green / in-place / selected streams), a distinct operation from late-event rewind.

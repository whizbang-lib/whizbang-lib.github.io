---
title: Batched flushers
pageType: concept
order: 5
version: 1.0.0
description: >-
  The shared batch flusher behind completion, failure and lease-renewal writes: how work is
  coalesced and what happens when a flush fails.
tags: 'work-coordinator, flushers, batching, completions, lease-renewal, backpressure'
codeReferences:
  - src/Whizbang.Core/Workers/BatchFlusher.cs
  - src/Whizbang.Core/Workers/FailureFlushWorker.cs
  - src/Whizbang.Core/Workers/PerspectiveCompletionFlushWorker.cs
  - src/Whizbang.Core/Workers/OutboxCompletionFlushWorker.cs
  - src/Whizbang.Core/Workers/LeaseRenewalWorker.cs
  - src/Whizbang.Data.Postgres/Migrations/016_UpdatePerspectiveCheckpoints.sql
  - src/Whizbang.Data.Postgres/Migrations/255_LeaseRenewalIsScopedToTheHolder.sql
  - src/Whizbang.Data.Postgres/Migrations/374_RetiredWorkSettlesTheRewindFlag.sql
  - src/Whizbang.Data.Postgres/Migrations/531_ACursorIsNotHeldByTheRowsOfItsOwnRun.sql
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Core/Messaging/WorkCategory.cs
  - src/Whizbang.Core/Workers/OutboxPublishWorker.cs
  - src/Whizbang.Core/Workers/OutboxDrainWorker.cs
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
  - src/Whizbang.Core/Workers/InboxHandlerWorker.cs
  - src/Whizbang.Core/Startup/WhizbangWorkerServiceCollectionExtensions.cs
  - src/Whizbang.Core/Workers/IQueuedWriteFlusher.cs
  - src/Whizbang.Core/Workers/QueuedWritesLandedSignal.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/BatchFlusherDeferredStartTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/BatchFlusherRetryTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/BatchFlusherTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/FlushWorkerClockWiringTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxCompletionFlushWorkerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/LeaseRenewalWorkerCoverageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Cursors/PerspectiveCursorAdvanceSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Cursors/PerspectiveRewindFlagSettleSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/HeldLeaseRenewalSqlTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxPublishWorkerHoldRenewalTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxDrainWorkerTransportReadinessTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxDispatchWorkerHeldLeaseTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/BatchFlusherIdleSignalTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/FlushWorkerIdleSignalTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/QueuedWritesLandedSignalTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/QueuedWritesLandedRegistrationTests.cs
---

# Batched flushers

Four batched flush workers turn high-frequency completion writes into coalesced batches with one fsync per batch. All built on the same `BatchFlusher<T>` primitive (Nagle pattern over a bounded channel).

## The pattern

```
Producer enqueues item     ─┐
                            ├──►  BatchFlusher<T> (bounded channel)
Producer enqueues item     ─┤      ─ wait for first item
Producer enqueues item     ─┘      ─ then coalesce additional items for CoalesceWindowMs
                                   ─ OR until MaxBatchSize OR ImmediateFlushThreshold
                                                  │
                                                  ▼
                                          await FlushAsync(IReadOnlyList<T>, ct)
                                                  │
                                                  ▼
                                          IWorkCoordinator.<MethodPerCategory>(batch)
```

An item that arrives while the window is open joins the batch, including one still waiting in the channel when the window closes: the flusher takes what is queued before it flushes, so a batch never leaves behind an item that arrived inside its window.

## The four batched flush workers

| Worker | Channel item | SQL function | Default tuning |
|---|---|---|---|
| `OutboxCompletionFlushWorker` | `Guid` (outbox message id) | `complete_outbox_published` | 500 max / 10 ms / 250 immediate |
| `PerspectiveCompletionFlushWorker` | `PerspectiveCompletionItem` (event_work_id OR cursor) | `complete_perspective` | 1000 max / 25 ms / 500 immediate |
| `FailureFlushWorker` | `CategorizedFailure` (category + MessageFailure) | `report_failures` per category | 100 max / 100 ms / 50 immediate |
| `LeaseRenewalWorker` | `CategorizedLeaseRenewal` (category + Guid) | `wh_renew_held_leases` per category | 200 max / 200 ms / 100 immediate |

Each follows the same shape: a `BackgroundService` exposing a channel-writer interface, owning a `BatchFlusher<T>` that calls the appropriate `IWorkCoordinator` method per batch.

## When a flusher starts {#when-a-flusher-starts}
{verified: BatchFlusherDeferredStartTests.AnUnstartedFlusher_FlushesNothing_AndStoppingItDropsWhatWasQueuedAsync, BatchFlusherDeferredStartTests.Starting_FlushesWhatWasQueuedBeforeItAsync, BatchFlusherDeferredStartTests.AFlusherStartedAtConstruction_StartingAgainChangesNothingAsync, StartupHostedServiceAuditTests.EveryHostedService_HasAPlaceInTheStageTable_AndTheStagedOnesStartAtTheirStageAsync}

The five flush workers (the four above and `InboxHandlerWorker`) are [registered with their start
point](../../operations/startup/startup-status#add-whizbang-worker), Accept commands, like the rest of the data plane.
Their flusher starts with the worker, not when the worker is constructed:

- **Constructed unstarted.** Each worker builds its `BatchFlusher<T>` with `started: false`, and its `StartAsync` calls
  `Start()`. A flush therefore cannot run before the worker's start point, so the flush workers need no wait on the
  schema-ready gate in each flush (earlier releases held one there).
- **In `StartAsync`, not `ExecuteAsync`.** The host runs `ExecuteAsync` on the thread pool, and a stop that lands
  before it runs would find a flusher that never started; `StartAsync` has returned before the host can stop the worker.
- **What is enqueued earlier waits.** Items enqueued before the start wait in the channel and are flushed once the
  flusher starts. A flusher whose worker never started flushes nothing, not even on the way out, and drops what was
  queued when it is stopped: its worker was never past its start point, so there is nothing it may write yet.
- **Starting twice changes nothing.** A second `Start()`, or one on a flusher started at construction (the default
  constructor), is a no-op.

## When writes have landed {#when-writes-have-landed}

The drain workers report idle (`IsIdle`, `OnWorkProcessingIdle`) as soon as they have **queued** their completions. The
writes themselves happen later, in the flush workers. A caller that waits for the drain workers and then touches the
work tables, such as a test fixture cleaning between tests or an operator before a manual purge, can still race a
late write: a `DELETE FROM wh_outbox` against a running `complete_outbox_published`, which locks rows in stream order,
can deadlock (`40P01`). Two signals close that gap.

**Per flusher.** Every `BatchFlusher<T>`, and each of the five flush workers that owns one, implements
`IQueuedWriteFlusher`:

| Member | Meaning |
|---|---|
| `Activity` | One reading: `Version`, which advances by one per offered write, and `Pending`, the writes that have not landed |
| `IsIdle` | No offered write is waiting in the channel or in a flush |
| `OnWorkProcessingIdle` | Raised when the pending count reaches zero |
| `WaitForIdleAsync(ct)` | Completes when the pending count is zero; at once when it already is |

A write is pending from the moment it is offered until the flush carrying it returns. Every way in counts, through
`EnqueueAsync` or the flusher's `Writer`, so a producer cannot bypass the signal. A write that will never land stops
counting instead of holding a waiter forever: a batch dropped after `MaxFlushAttempts`, an item a stopped flusher
refuses, a write canceled while the channel is full, and what shutdown gives up on past `DrainTimeoutMs`.
{verified: BatchFlusherIdleSignalTests.AnEnqueuedItem_IsNotIdle_UntilTheFlushCarryingItReturnsAsync, BatchFlusherIdleSignalTests.ItemsWrittenThroughTheWriter_AreCountedLikeEnqueuedOnesAsync, BatchFlusherIdleSignalTests.ABatchDroppedAfterItsLastAttempt_NoLongerCountsAsync, BatchFlusherIdleSignalTests.AWriteRefusedByAStoppedFlusher_IsNotCountedAsync, BatchFlusherIdleSignalTests.AWriteCanceledWhileTheChannelIsFull_IsNotCountedAsync, BatchFlusherIdleSignalTests.AFlushAbandonedPastTheDrainBound_AndWhatWasStillQueued_NoLongerCountAsync, FlushWorkerIdleSignalTests.OutboxCompletionFlushWorker_ReportsAQueuedCompletionUntilItLandsAsync, FlushWorkerIdleSignalTests.InboxHandlerWorker_ReportsAQueuedCommitUntilItLandsAsync}

**All of them.** `IQueuedWritesLandedSignal`, registered by the worker pipeline, completes `WaitForAllLandedAsync` once
every flush worker has been idle **at the same moment**. Waiting on each worker in turn is not enough, because one
flush can queue a write to another (a handler commit that fails queues a failure), so each can be seen idle at a
different time and never all together. The signal reads every flusher twice; when every first reading is idle and
every second reading is unchanged, nothing was offered to any flusher in between, so all were idle together. When a
reading does not settle, it waits on the flushers' idle signals again. It never polls.
{verified: QueuedWritesLandedSignalTests.AFlusherOfferedAnItemBetweenTheTwoReadings_HasNotLandedAsync, QueuedWritesLandedSignalTests.TheWait_WaitsForEveryFlusher_ThenReadsThemAllAtOnceAsync, QueuedWritesLandedSignalTests.TheWait_WhenAFlusherWasOfferedMoreWhileItWaited_WaitsAgainAsync}

Hosting a worker with its start point (`AddWhizbangWorker`, `AddWhizbangWorkerAtSchemaReady`) registers it with the
signal when it implements `IQueuedWriteFlusher`, an application's own worker included, so a new flush worker is
covered by being hosted, with no list to update. A test fails when a type that owns a `BatchFlusher<T>` does not
implement the interface.
{verified: QueuedWritesLandedRegistrationTests.EveryTypeThatOwnsAFlusher_ReportsItsQueuedWritesAsync, QueuedWritesLandedRegistrationTests.TheWorkerPipeline_RegistersTheSignal_OverEveryHostedFlushWorkerAsync, QueuedWritesLandedRegistrationTests.AWorkerHostedAtSchemaReadyThatQueuesWrites_IsWatchedToo_OnceHoweverOftenItIsHostedAsync}

```csharp{title="Waiting for queued writes before cleaning the work tables" description="Wait for the drain workers, then for every queued write to land" category="Testing" difficulty="INTERMEDIATE" tags=["Workers", "Flushers", "Testing"] unverified="fixture usage example; the signals it uses are verified above"}
var landed = services.GetRequiredService<IQueuedWritesLandedSignal>();

// The drain workers have queued their completions...
await WaitForDrainWorkersIdleAsync(ct);
// ...and every completion, failure, lease renewal and handler commit they queued is now written.
await landed.WaitForAllLandedAsync(ct);

await CleanWorkTablesAsync(ct);
```

The signal covers **queued writes**, not the whole pipeline. A write that lands can create work that is claimed and
drained again (a committed handler can write outbox rows), so a caller that needs the pipeline quiet waits for the
drain workers and for this signal, and repeats while either reports new work.

## Tuning knobs

Each flusher has `BatchFlusherOptions`:

| Knob | Effect |
|---|---|
| `ChannelCapacity` | Bounded back-pressure when full. |
| `MaxBatchSize` | Cap on items per flush call. |
| `CoalesceWindowMs` | Max wait coalescing additional items after the first. |
| `ImmediateFlushThreshold` | Flush early when batch reaches this size, the first item included. |

Override via `Whizbang:Workers:<Worker>:Flusher:<Knob>`. The window, retry backoff and drain bound run on the host's registered `TimeProvider`; see [how the coalesce window runs](../../operations/configuration/configuration-reference.md#batch-flusher-window).

## Why this pattern wins

Each flush call costs: round-trip + fsync (typically 3-10 ms). Doing one round-trip per completion at 1000 completions/sec = 1000 fsyncs/sec; postgres can't keep up.

With Nagle (25 ms window, 1000 max): 1000 completions/sec coalesces into 40 calls/sec; 25× fewer round-trips, 25× fewer fsyncs. Latency for any individual completion rises from ~3-10 ms to ~25-35 ms — acceptable for fire-and-forget completion semantics.

## Perspective cursors {#perspective-cursors}

A perspective completion carries the last event the run applied (`LastEventId`), and `complete_perspective` persists the stream's cursor from it through `update_perspective_cursors`:

- A missing cursor is created at that event.
- An existing cursor advances when the event sorts later in its stream (by stream version), and is never moved back by an earlier one.
- It never passes the first event still unprocessed for that perspective, so an event behind the cursor is never skipped. The pending rows of the events the completion itself reports applied (its `LastEventId` and `ProcessedEventIds`) do not count: see [a cursor flushed before its own run's rows](#cursor-before-its-own-rows).
- A pending row stored below the reported event does not hold the cursor before it when it comes after that event in its origin's order: the reported event is of the row's origin and the row follows every applied event of that origin by the cursor's origin marks (migration 1052, [#2933](https://github.com/whizbang-lib/whizbang/issues/2933); see [after the cursor in its origin's order](../perspectives/rewind#after-the-cursor-in-its-origins-order)). The cursor write also records its event's origin and commit sequence (`at_event_id`, `at_origin`, `at_commit_sequence`), read from the event-store rows it already reads, so the drain fetch can judge later rows against it. {verified: CursorOriginMarksSqlTests.ABatchedCompletion_APendingRowThatFollowsTheReportedEventInItsOriginsOrder_DoesNotHoldTheCursorAsync, CursorOriginMarksSqlTests.ABatchedCompletion_APendingRowBeforeAnAppliedEventOfItsOrigin_HoldsTheCursorBeforeItAsync}
- Two completions for the same stream and perspective in one batch keep the later event.
- A completion with no event (a run that applied nothing) records no position, and an event the store does not hold is skipped without failing the rest of the batch.
- The status becomes completed for every reported stream with nothing left unprocessed, whether or not its position moved. Here too, the rows of the events the completion reports applied are not "left unprocessed".

The position comes from the completion as well as from the processed `wh_perspective_events` rows: in production those rows are deleted as they complete, before the cursor is written, and only debug mode keeps them. Until #1363, the cursor was derived from those rows, so a missing cursor was never created and an existing one never advanced; only its status changed.

To see whether a perspective's cursors are behind on a database that ran an affected release, compare each cursor with the events committed after it, **in commit order** and **only for the event types that perspective handles**:

- **Commit order, not stream version.** A cursor can point at an event in another stream: a collective event updates many records at once and lives in a stream of its own, where it may be version 1. Comparing versions across streams reads every record a collective event touched as "behind".
- **Only handled event types.** A stream carries events for many perspectives. An event the perspective ignores never moves its cursor, so counting it reads a healthy cursor as "behind". Without the list, the count is an upper bound, not a measurement.

```sql{
title: "Measure how far one perspective's cursors are behind"
description: "Read-only: cursors with a later-committed event of a type the perspective handles, and streams with that perspective's events but no cursor."
framework: "NET10"
category: "Operations"
difficulty: "INTERMEDIATE"
tags: ["perspective-cursors", "runbook", "postgres", "diagnostics"]
}
-- Set these two first: the perspective's registered name, and the event types it handles
-- (the type name before the comma in wh_event_store.event_type, e.g. 'My.Contracts+OrderPlacedEvent').
\set perspective 'My.Service.Orders.OrderSummary+Projection'
\set handled '{My.Contracts+OrderPlacedEvent,My.Contracts+OrderShippedEvent}'

-- Cursors with a handled event committed after the one they point at
SELECT count(*) AS cursors_behind
FROM wh_perspective_cursors c
JOIN wh_event_store at_cursor ON at_cursor.event_id = c.last_event_id
WHERE c.perspective_name = :'perspective'
  AND EXISTS (
    SELECT 1 FROM wh_event_store e
    WHERE e.stream_id = c.stream_id
      AND e.commit_sequence > at_cursor.commit_sequence
      AND split_part(e.event_type, ',', 1) = ANY (:'handled'::text[]));

-- Streams with a handled event and no cursor for this perspective
SELECT count(DISTINCT e.stream_id) AS streams_without_a_cursor
FROM wh_event_store e
WHERE split_part(e.event_type, ',', 1) = ANY (:'handled'::text[])
  AND NOT EXISTS (SELECT 1 FROM wh_perspective_cursors c
                  WHERE c.stream_id = e.stream_id AND c.perspective_name = :'perspective');
```

Both counts fall as the fixed release completes new work: each completion creates or advances its stream's cursor. A stream that receives no new events keeps its old cursor until it is next processed or rebuilt.

**To repair rather than measure**, rebuild the affected records (`RebuildMode.SelectedStreams` with their stream ids). The rebuild replays each record on the instance that owns it and writes the cursor from what it applied, so it is exact where these queries can only estimate. Do not move cursors with SQL: a cursor set past an event the perspective has not applied makes that event look like a late arrival and triggers a replay, and SQL cannot tell which events were applied.

### A cursor flushed before its own run's rows still moves {#cursor-before-its-own-rows}
{verified: PerspectiveCursorAdvanceSqlTests.CompletePerspective_TheCursorFlushedBeforeItsWork_MovesToTheReportedEventAsync, PerspectiveCursorAdvanceSqlTests.CompletePerspective_APendingEventTheRunDidNotReport_StillHoldsTheCursorBeforeItAsync, PerspectiveCursorAdvanceSqlTests.CompletePerspective_AnEarlierEventStillPending_HoldsTheCursorBeforeItAsync}

A perspective run reports its cursor and retires its `wh_perspective_events` rows through the same flusher, which cuts
batches by size and by time, so the cursor can reach `complete_perspective` in an earlier flush than the rows (the
[ordering race](#rewind-flag-settles) below). Before migration 531 the gap rule above then saw the run's own events still
pending and held the cursor before them, and the later flush that retired the rows carried no cursor. A stream that
received no further event kept, for good, a cursor naming an event its perspective had already applied, and the
[superseding reaper](../events/superseding-events#the-reaper) kept that event because a cursor named it.

`update_perspective_cursors` now leaves out of the gap rule, and out of the "nothing left unprocessed" test for the
status, the pending rows of the events each completion reports applied: its `LastEventId` and its `ProcessedEventIds`,
which the batched path already sends. So the cursor moves to the reported event whichever flush carries the rows. A
pending event the run did **not** report still holds the cursor before it, as before, so an event behind the cursor is
still never skipped.

Nothing to change. Migration 531 does not move cursors already left behind this way: each moves with its stream's next
completion, or with a rebuild of the record (`RebuildMode.SelectedStreams`). One resting on an older copy of a
superseded key is also [handed on by the reaper](../events/superseding-events#the-reaper) once the newer copy is applied.

### Retired work settles a rewind flag {#rewind-flag-settles}
{verified: PerspectiveRewindFlagSettleSqlTests.CompletePerspective_TheCursorFlushedBeforeItsWork_ClearsTheRewindFlagWhenTheWorkIsRetiredAsync, PerspectiveRewindFlagSettleSqlTests.CompletePerspective_DebugMode_ClearsTheRewindFlagWhenTheLastRowIsStampedAsync, PerspectiveRewindFlagSettleSqlTests.CompletePerspective_RetiringOneOfTwoPendingRows_KeepsTheRewindFlagAsync, PerspectiveRewindFlagSettleSqlTests.CompletePerspective_AFlaggedCursorOfAnotherPerspective_IsLeftAloneAsync, PerspectiveRewindFlagSettleSqlTests.SettleStaleRewindFlags_ClearsFlagsWithNoPendingWork_AndKeepsFlagsThatStillHaveSomeAsync}

A cursor flagged `RewindRequired` (status bit 32) tells the next run on that stream to replay it in full rather than apply the new events incrementally. The flag is set when an event arrives behind the cursor, and it is cleared once the stream has nothing left unprocessed for that perspective. A perspective run reports two things through the same flusher: the cursor's completion and the retirement of the group's `wh_perspective_events` rows. Both reach `complete_perspective`, but not necessarily in one call.

**The ordering race.** The worker reports the cursor before it buffers the rows. Several consumer loops share both queues, and the flusher cuts a batch by size and by time, so the cursor can reach `complete_perspective` in an earlier flush than its rows:

1. Flush 1 carries the cursor. `update_perspective_cursors` sees the straggler's row still pending, so it keeps the cursor's status, `RewindRequired` included.
2. Flush 2 retires the row. It carries no cursor for that pair, so nothing revisits the cursor.

Before migration 374 the cursor stayed flagged with no work behind it: every later event on the stream took a full rewind, and a blocking [startup rewind scan](/v1.0.0/fundamentals/perspectives/rewind#startup-scan) found the cursor on every restart and waited for it.

**The settle rule.** `complete_perspective` keeps the (stream, perspective) pairs whose rows it retired (deleted in production, stamped `processed_at` in debug mode). After the cursor updates, any of those pairs whose cursor is flagged and that has no row left pending is settled to status 2 (completed). A pair with a row still pending keeps its flag, so a straggler that has not been applied is still replayed. Cursors of other perspectives on the same stream are not touched.

**Design choice: settle on retirement with the rule the cursor update already applies.** Why: when the cursor and its rows arrive in one flush, `update_perspective_cursors` runs after the rows are retired, finds nothing pending and writes status 2. Retirement settling a flagged cursor by the same test gives the same result whichever flush carried the cursor, so the outcome no longer depends on how the flusher cut the batch. Forcing the cursor and its rows into one batch was the alternative, but that couples the queues and still leaves cursors an older build stranded. The tests above fail if a cursor flushed ahead of its rows keeps the flag, or if retiring one of two pending rows clears it.

**Cost.** Only flagged cursors are written. A normal flush, where no retired pair has a flagged cursor, adds one primary key lookup on `wh_perspective_cursors` per retired pair and no write.

**One-time cleanup.** `wh_settle_stale_rewind_flags()` applies the same rule to every cursor: flagged, with no pending work, settled to status 2. Migration 374 runs it once for the cursors an older build left flagged, and it returns how many it settled. It is idempotent and never touches a flag that still has pending work, so running it again is safe.

## Held lease renewal {#held-lease-renewal}

Every lease renewal goes through `IWorkCoordinator.RenewHeldLeasesAsync(category, instanceId, ids, leaseSeconds)`,
which calls `wh_renew_held_leases` (migration 255). The caller names itself, and a row is renewed only
while that instance holds it and it is unprocessed. The stream leases of the renewed rows' streams that
the instance is assigned are extended with them. The call returns the ids it did **not** renew: a row
another instance claimed after the caller's lease on it lapsed, a row that completed, or a row the
store no longer has. An unknown category is refused.
{verified: HeldLeaseRenewalSqlTests.RenewHeldLeases_Inbox_AFormerHolder_DoesNotExtendTheNewHoldersLease_AndReportsTheRowAsync, HeldLeaseRenewalSqlTests.RenewHeldLeases_Inbox_TheHolder_RenewsTheRowAndItsStreamAsync, HeldLeaseRenewalSqlTests.RenewHeldLeases_Outbox_AFormerHolder_DoesNotExtendTheNewHoldersLease_AndReportsTheRowAsync, HeldLeaseRenewalSqlTests.RenewHeldLeases_Outbox_TheHolder_RenewsTheRowAndItsStreamAsync, HeldLeaseRenewalSqlTests.RenewHeldLeases_PerspectiveEvent_AFormerHolder_DoesNotExtendTheNewHoldersLease_AndReportsTheRowAsync, HeldLeaseRenewalSqlTests.RenewHeldLeases_PerspectiveEvent_TheHolder_RenewsTheRowAndItsStreamAsync, HeldLeaseRenewalSqlTests.RenewHeldLeases_ARowThatIsGoneOrCompleted_IsReportedNotRenewedAsync, HeldLeaseRenewalSqlTests.RenewHeldLeases_AnUnknownCategory_IsRefusedAsync}

Before migration 255, renewal matched rows by id alone. An instance whose lease had lapsed, and whose
row another instance had since claimed, still had the row in memory, and its next renewal extended
the new holder's row and stream leases. Both instances then treated the row as theirs.

Every caller stops holding what the call returns:

| Caller | What it does with a row it was not renewed for |
|---|---|
| Inbox lease keeper (`InboxDispatchWorker`) | Stops holding the row: a queued copy is not dispatched and a running handler's deadline is not extended. Logged at Warning, the first five individually, then a count. See [inbox dispatch](inbox-dispatch.md#renewal-not-covered). |
| Outbox publisher, transport-not-ready hold (`OutboxPublishWorker`) | Stops re-buffering the row and tracking it in flight, so this instance does not publish it. Logged at Warning. |
| Outbox drain, transport-not-ready hold (`OutboxDrainWorker`) | Stops reporting the row as held in its held-publish signal. |
| `LeaseRenewalWorker` | Logs each row at Warning. A handler still running on the row keeps running. |

{verified: InboxDispatchWorkerHeldLeaseTests.Keeper_ARowItsRenewalDidNotCover_StopsBeingHeld_AndIsNotDispatchedAsync, OutboxPublishWorkerHoldRenewalTests.Bulk_ARowItsRenewalDidNotCover_IsNoLongerHeldOrPublishedAsync, OutboxDrainWorkerTransportReadinessTests.NotReady_ARowItsRenewalDidNotCover_IsNotReportedHeldAsync, LeaseRenewalWorkerCoverageTests.FlushBatchAsync_RowsTheRenewalDidNotCover_AreLoggedAsync}

`renew_leases`, the function renewal used before migration 255, is left in the schema unchanged and
unused by this release. During a rolling deployment, instances still on the previous release keep
renewing through it.

## Composite flush

When the C# layer has multiple categories buffered, `flush_completions` SQL function combines them into one round-trip (covered by a single fsync at the outer commit). Used by future work that wires multiple flushers to a shared connection; today the per-worker flushers commit independently.

Because one call can complete some outbox rows and fail others in the same transaction, `flush_completions`
locks every outbox row it will write before it writes any (migration 245): the completed rows, the failed
rows, and the rest of each failed row's run that the failure releases, in one pass in the canonical
`(stream_id, created_at, message_id)` order. Two separate ordered passes in one transaction are not one order,
and could deadlock against another instance completing the same rows. Its steps then run in the canonical
table order: outbox completions and failures, inbox failures, then perspective completions and failures.
`process_outbox_failures`, which the failure flush worker calls on its own, takes the same single ordered
pass (migration 930) and releases only the run rows that pass locked.
{verified: OutboxStreamRunDeadlockSqlTests.FlushCompletions_FailingARowAnotherTransactionCompletesFirst_NeverDeadlocksAsync, OutboxStreamRunDeadlockSqlTests.FlushCompletions_ReleasingARunAnotherTransactionCompletesFirst_NeverDeadlocksAsync}

## Failure handling

If a flush throws, `BatchFlusher` retries the same batch in place with a backoff (`FlushRetryBackoffMs`, doubled per
attempt up to `FlushRetryMaxBackoffMs`) and logs a warning per retry. Only after `MaxFlushAttempts` consecutive failures
is the batch dropped, at Error, with the consequence named. The flush must be idempotent, since a retry can follow a
partial success.

For Whizbang's coordinator methods, every flush call is idempotent (an update that ignores rows already processed). A
dropped batch's rows stay leased until their lease expires and are then re-claimed and redone.

## InboxHandlerWorker — special case

`InboxHandlerWorker` is also a batched flusher (uses the same `BatchFlusher<T>` primitive) but its SQL call is `commit_handler_batch` which has SAVEPOINT-per-handler isolation. Per-handler failures are routed to `FailureFlushWorker` for retry tracking instead of being silently lost. See [Handler commit](handler-commit.md).

## Related

- [Handler commit](handler-commit.md)
- [Configuration reference](configuration-reference.md)
- [Performance tuning](performance-tuning.md)

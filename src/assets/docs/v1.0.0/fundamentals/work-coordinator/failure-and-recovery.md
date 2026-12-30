---
title: Failure and recovery
pageType: concept
order: 10
version: 1.0.0
description: >-
  What the coordinator does when work fails: retries, lease expiry, the poison gate and how a
  stalled drain recovers.
tags: 'work-coordinator, failure, recovery, retries, lease-expiry, poison-gate, dead-letter'
codeReferences:
  - src/Whizbang.Core/Workers/WorkerRetryOptions.cs
  - src/Whizbang.Core/Workers/FailureFlushWorker.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Core/Workers/InboxHandlerWorker.cs
  - src/Whizbang.Data.Postgres/Migrations/1340_OutboxClaimsAndContinuationsLockInOnePass.sql
  - src/Whizbang.Data.Postgres/Migrations/1710_InboxAndPerspectiveWritersLockInOneOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/1711_AnInboxClaimLeasesAStreamOnlyFromItsFirstRow.sql
  - src/Whizbang.Data.Postgres/Migrations/1712_APerspectiveClaimLocksItsRowsInOnePass.sql
  - src/Whizbang.Data.Postgres/Migrations/1713_BulkWritersLockTheirRowsInOrder.sql
  - src/Whizbang.Data.Postgres/PostgresDeadlockRetry.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/FailureFlushWorkerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxHandlerWorkerCoverageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PoisonOutboxLoopSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxStreamRunDeadlockSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxStreamRunDeadlockSqlTests.OnePass.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxCanonicalLockOrderSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PerspectiveWorkCanonicalLockOrderSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxPerspectiveLockOrderStressSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/BulkWriterLockOrderSqlTests.cs
---

# Failure and recovery

What happens when each component fails, and how the system recovers.

## Pooled connection (pgbouncer / postgres) unreachable

**What:** `IWorkCoordinator` calls fail with `NpgsqlException` / connection refused.

**Behavior:**
- Each worker catches the exception, logs warn, increments its retry counter.
- Existing `WorkerRetryOptions` exponential backoff applies.
- The Npgsql pool re-establishes connections on its own; first successful operation after recovery resumes normal flow.

**Recovery:** automatic when DB returns. No manual intervention needed.

## Direct connection (LISTEN listener) drops

**What:** `PgWorkNotificationListener` connection breaks (DB restart, network blip, idle eviction).

**Behavior:**
- `IsHealthy` flips to `false`; `OnHealthChanged(false)` fires.
- Reconnect with exponential backoff (1 s → 2 s → 4 s → ... → 30 s cap).
- During reconnect, claim worker can flip to fast polling cadence (subscriber-controlled).

**Recovery:** automatic. When connection comes back, `IsHealthy = true` and `OnHealthChanged(true)` fires; cadence reverts.

**Polling fallback:** notifications are an accelerator. Claim worker polls at `PollingFallbackInterval` (30 s default) regardless. Missed notifications cost ≤ 30 s of latency, never correctness.

## DB completely unreachable (full outage)

**What:** Both pooled AND direct connections fail.

**Behavior:**
- Listener: as above (unhealthy + reconnect loop).
- Workers: retry per `WorkerRetryOptions`.
- Heartbeat worker: critical — if it can't heartbeat for `AbandonStaleInstanceThresholdSeconds`, peers may flag this instance as stale and steal its work.

**Recovery:** when DB returns, this instance re-claims its leases via the normal claim path (orphan reclaim handles "I was leasing X but my lease expired during the outage").

## Heartbeat worker can't reach DB

**What:** Heartbeat fails for an extended period.

**Behavior:** logs critical warning. Other instances see this instance's `last_heartbeat_at` age out and treat it as stale, allowing them to claim its in-flight work after the lease expires. Standard orphan-reclaim semantics.

**Recovery:** when this instance comes back before a peer reaped it, its next heartbeat is accepted and it resumes claiming new work. If a peer reaped and tombstoned it meanwhile, its next heartbeat is refused and it [exits](../../operations/startup/instance-exits.md#evictions) with `ClusterEviction`, exit code 3, so its host restarts it under a new instance id. Either way, in-flight items it lost during the outage have been re-leased to peers, and those run wherever they got reassigned.

## Inbox handler bundle fails mid-commit

**What:** `commit_handler_result` throws (constraint violation, partial DB write, etc.).

**Behavior:** Whole bundle rolls back atomically. Inbox row stays unprocessed. Next claim re-delivers.

**Recovery:** automatic via re-delivery. If the failure is deterministic (e.g., a bug), the message will keep failing until the bug is fixed or the message is manually moved to DLQ.

## One handler in a batch fails

**What:** `commit_handler_batch` SAVEPOINT-isolated failure on one handler in N.

**Behavior:**
- Failing handler's bundle rolls back to its savepoint; siblings commit normally.
- `CommitHandlerBatchAsync` returns per-handler results.
- `InboxHandlerWorker` routes the failed handler's id to `FailureFlushWorker` for retry tracking.
- Inbox row stays unprocessed; re-delivered on next claim.

## Flush worker fails mid-batch

**What:** `complete_outbox_published` (or any batched flush) throws.

**Behavior:**
- `BatchFlusher` logs warning, continues with next batch. Items in the failed batch are LOST from the channel.
- All flush calls are idempotent (UPDATE WHERE processed_at IS NULL); already-processed rows ignored.
- Items the flush would have completed are still claimable (or have a lease that will expire). Next claim re-delivers them; their handler runs again. Idempotency of handlers is required.

## Concurrent drains and a deadlock (40P01) {#concurrent-drains-and-a-deadlock}

**What:** two sessions each wait on a row the other has locked, and PostgreSQL ends one of them with
`40P01 deadlock detected`. With several instances draining one outbox, the sessions that write the
same rows are an instance's claim, its drain's stream continuation, its completion and failure flush,
and its lease renewal.

**Behavior:**
- Every statement that locks more than one outbox or stream-ledger row takes them in one order:
  the outbox table before the stream ledger, outbox rows by `(stream_id, created_at, message_id)`,
  ledger rows by `stream_id`. Two sessions that lock in the same order cannot wait on each other in
  a cycle.
- A failure flush locks every outbox row it will write before it writes any: each failed row and the
  rows behind it that the failure releases, in one pass in the same order, and it releases only the
  rows that pass locked (migration 930). Visited failure by failure, the rows released behind one
  failure could reach past a later failed row of the same stream, so the flush held a later row while
  it waited on an earlier one.
  {verified: OutboxStreamRunDeadlockSqlTests.ProcessOutboxFailures_TwoFailuresOfAStream_WhileAnotherTransactionCompletesTheSecondAndTheRun_NeverDeadlocksAsync, OutboxStreamRunDeadlockSqlTests.ProcessOutboxFailures_ARowLeasedBehindAFailureAfterItsRowsAreLocked_IsNotTakenOutOfOrderAsync}
- A write that does not have to happen now skips rows another session holds: the claim and the
  drain's stream continuation lock with `SKIP LOCKED` (a run stops early; an activity timestamp is
  left to the session already writing it). Skipping is not a promise never to wait. When a row's
  updater commits between PostgreSQL's visibility check and the lock, PostgreSQL 17 follows the row's
  update chain and waits on the newer version's locker, skip or no skip. The window is a few
  instructions wide, but before migration 1340 it closed a cycle about once in 600 stress rounds: the
  claim locked its heads in arrival order and then the runs behind them in plan order, so it could
  hold a head while it waited on an earlier row a completion held, and the completion waited on the
  head ([#2845](https://github.com/whizbang-lib/whizbang/issues/2845),
  [#3104](https://github.com/whizbang-lib/whizbang/issues/3104)).
- So the claim and both continuations now take their outbox rows in one sequence, in the same
  `(stream_id, created_at, message_id)` order every waiting writer uses (migration 1340). The streams
  are visited in that order; each stream's first row is locked, and the rest of the stream only once
  the first is held. A wait the engine imposes is then on a row that sorts after everything the
  statement holds, as an ordered waiting statement's is, and cannot close a cycle. A stream whose first
  row another session holds is skipped whole, so none of its rows is left locked until the claim
  commits without leasing it. Claimers whose windows overlap first settle each stream with a
  transaction-scoped advisory try-lock (a stream token): it is only tried, never waited on, and
  writes nothing, so it is in no cycle either. See
  [overlapping claimers settle a stream by token](claim-loop.md#outbox-stream-tokens).
  {verified: OutboxStreamRunDeadlockSqlTests.ClaimWork_TakesItsOutboxHeadsAndRunsInOneCanonicalSequence_InStreamOrderAsync, OutboxStreamRunDeadlockSqlTests.ContinueOutboxStreamsInEmissionOrder_TakesItsRunsInOneCanonicalSequence_InStreamOrderAsync, OutboxStreamRunDeadlockSqlTests.ContinueOutboxStreams_TakesItsRunsInOneCanonicalSequence_InStreamOrderAsync, OutboxStreamRunDeadlockSqlTests.ClaimOrphanedOutbox_AHeadAnotherTransactionHolds_LeavesNoneOfItsStreamsRowsLockedAsync, OutboxStreamRunDeadlockSqlTests.ContinueOutboxStreams_AFirstRowAnotherTransactionHolds_LeavesNoneOfItsStreamsRowsLockedAsync}
- The race cannot be forced from SQL (it needs a server injection point the standard image does not
  build), so the order itself is what the tests assert: they read the plans the server executed for
  one call and require every lock step over the outbox to be fed by a sort on that order, or to lock
  one row by its key inside a loop driven in that order. The concurrent stress tests are the safety
  net: no deadlock in 100 runs of the three of them (up to 600 rounds each).
  {verified: OutboxStreamRunDeadlockSqlTests.ConcurrentClaimsDrainsContinuationsCompletionsAndFailureReleases_NeverDeadlockAsync, OutboxStreamRunDeadlockSqlTests.ConcurrentClaims_WithNoInstanceRegistered_NeverDeadlockAsync, OutboxStreamRunDeadlockSqlTests.ConcurrentClaims_WithNoInstanceEverRegistered_NeverDeadlockAsync}
- If a continuation still loses a deadlock or a serialization failure, the drain retries it at once
  from the same stream cursors, up to three attempts. The failed statement changed nothing, so the
  retry is exact.
- Past the attempts, or for any other failure in a drain batch, the drain logs
  `Outbox drain batch failed on a transient database failure` at Error and carries on. The rows are
  still leased to this instance and the claim loop offers the streams again on its next poll.

**Recovery:** automatic. Nothing is lost in any of these paths; the worst case is the latency of one
claim poll for the streams in the failed batch.

## Scheduled retries {#scheduled-retries}

Failed outbox and inbox rows receive an exponential backoff timestamp (`scheduled_for`) before becoming eligible again. When the system is idle and no active claim poll is firing, `DefaultBackupTickRegistrar` invokes `IWorkCoordinator.NotifyScheduledRetryDueAsync` inside `BackupTickCoordinator` to wake per-instance `NOTIFY` channels for streams whose `scheduled_for` deadline has elapsed. This bounds retry latency without continuous polling.

{verified: DefaultBackupTickRegistrarTests.RegisteredTick_OnceReady_WakesTheStreamsWhoseRetriesAreDueAsync, DefaultBackupTickRegistrarTests.RegisteredTick_WhenNothingWasDue_StillCompletesQuietlyAsync}

## One lock order per work table {#one-lock-order-per-work-table}

Two transactions that each hold a row the other waits for deadlock, and PostgreSQL ends one of them with `40P01`. That
cannot happen over one table's rows when every transaction takes them in one ascending order of one key, so claims,
failure flushes, completions, lease renewals and lease releases take each table's rows in that table's order:

| Table | Order | Why this key |
|---|---|---|
| `wh_outbox` | `(stream_id, created_at, message_id)` | A stream's run is one contiguous range. |
| `wh_inbox_state` | `message_id` | The primary key, which a handler commit already sorted by. |
| `wh_perspective_events` | `(stream_id, perspective_name, event_id)` | The unique key: a stream's perspective is one contiguous range. |
| `wh_active_streams` | `stream_id` | The primary key. |

A stream's perspective work rows come before its cursor. Repairs, rewinds, archiving, resequencing and maintenance are
outside this rule: they write perspective work rows in whatever order the plan reads them.
{verified: InboxCanonicalLockOrderSqlTests.TwoFailureFlushes_OverTheSameRowsInOppositeOrders_DoNotDeadlockAsync, PerspectiveWorkCanonicalLockOrderSqlTests.TwoFailureFlushes_OverTheSameRowsInOppositeOrders_DoNotDeadlockAsync, PerspectiveWorkCanonicalLockOrderSqlTests.CompletePerspectiveCursorWork_AndAFlushOfTheSamePair_DoNotDeadlockAsync, InboxPerspectiveLockOrderStressSqlTests.ConcurrentInboxClaimsFailuresCompletionsRenewalsAndReleases_NeverDeadlockAsync, InboxPerspectiveLockOrderStressSqlTests.ConcurrentPerspectiveClaimsFailuresCompletionsRenewalsAndReleases_NeverDeadlockAsync}

An inbox or perspective claim skips a row another session holds instead of waiting for it, and a later claim takes it.
Because `SKIP LOCKED` can still wait in
[one narrow engine race](#concurrent-drains-and-a-deadlock), each of these claims also locks its whole batch in the
table's order, in one pass.
{verified: InboxCanonicalLockOrderSqlTests.ClaimWork_TheInboxAcquisitionAndItsRenewal_LockInOneMessageIdPassAsync, InboxCanonicalLockOrderSqlTests.Claim_ARowAnotherSessionHolds_IsSkippedNotWaitedOnNotReplaced_AndTakenOnALaterClaimAsync, PerspectiveWorkCanonicalLockOrderSqlTests.ClaimWork_ThePerspectiveAcquisition_LocksInOneCanonicalPassAsync, PerspectiveWorkCanonicalLockOrderSqlTests.Claim_ARowAnotherSessionHolds_IsSkippedNotWaitedOnNotReplaced_AndTakenOnALaterClaimAsync}

### Bulk writers lock in order too {#bulk-writers}

A partition handover rewrites the [intake owner](partition-assignment.md#the-intake-owner) of the rows it moves, a change
of the partition count renumbers the pending rows, and a [stream purge](../../operations/infrastructure/purging-streams.md)
deletes a stream's rows. Each locks its rows in the table's order before it writes them.
{verified: BulkWriterLockOrderSqlTests.ABulkWriterAndACompletion_OverTheSameOutboxRows_DoNotDeadlockAsync, BulkWriterLockOrderSqlTests.TheRecomputeAndThePurge_TakeTheirOutboxRowsInCanonicalOrderAsync, BulkWriterLockOrderSqlTests.TheRewrite_LocksEachTablesRowsInItsOrder_BeforeItWritesThemAsync}

The handover's rewrite and the renumbering can reach thousands of rows, so they work in batches of 1000 rows, each batch
its own transaction, and neither holds thousands of rows while a completion waits. A handover's rewrite never waits for a
row: it passes over one that is held and comes back for it.
{verified: BulkWriterLockOrderSqlTests.Ack_ARowAnotherSessionHolds_IsPassedOverWithoutWaiting_AndRewrittenAfterwardsAsync, BulkWriterLockOrderSqlTests.Ack_OfMoreRowsThanABatch_RewritesABatch_AndTheRestFollowsInBatchesOfItsOwnAsync, BulkWriterLockOrderSqlTests.Recompute_ThroughTheCoordinator_RenumbersEveryTableInBatches_AndCountsEachRowOnceAsync}

If the process stops between two batches of a handover, the next [safety sweep](claim-loop.md#the-safety-sweep) finishes
the rewrite. Until then the rows it had not reached are not claimed; their streams wait, in order. A batch that fails is
logged at Warning (`The intake-owner rewrite of a partition flip stopped after {Rewritten} rows; ...`) and is left to the
sweep the same way.
{verified: BulkWriterLockOrderSqlTests.AFlipLeftUnfinished_IsFinishedByTheSafetySweep_ThroughTheCoordinatorAsync, BulkWriterLockOrderSqlTests.FinishingARewrite_ThatFails_IsLogged_AndLeavesTheFlipToTheNextSweepAsync}

## Pinned-connection drops (NOT applicable in current design)

Whizbang's production design uses **only one** bypass-pool connection per pod (the LISTEN listener). Workers all use the pooled connection. So there's no "worker pinned connection" failure mode — workers ride the Npgsql pool's reconnect path.

## Notification listener at scale

In production with 50+ pods, each pod opens 1 LISTEN connection. Postgres handles thousands of LISTENers efficiently (NOTIFY is O(1) per delivered listener). At realistic deployment sizes:

- 50 pods × 11 services = 550 LISTEN connections to postgres.
- pg_notify queue: 8 GB default, deduped per-tx; collapse rate is high in practice.

If notifications fall behind (backlog grows), the polling fallback at 30 s safety-net catches everything. Worst-case latency degrades; correctness doesn't.

## Health probes

Recommended `/health` endpoints:

- `/health/live` — process is alive (default ASP.NET Core liveness).
- `/health/ready` — pooled connection works (existing `IDatabaseReadinessCheck`).
- `/health/notifications` — `IWorkNotificationListener.IsHealthy`. Flag in dashboards but don't fail readiness on this — polling fallback keeps the system functional.

## Related

- [Notifications and pgbouncer](notifications-and-pgbouncer.md)
- [Configuration reference](configuration-reference.md)
- [Claim loop](claim-loop.md)

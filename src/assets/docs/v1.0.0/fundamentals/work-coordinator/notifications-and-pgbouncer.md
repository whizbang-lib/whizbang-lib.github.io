---
title: Notifications and pgbouncer
pageType: concept
order: 5
description: >-
  How LISTEN/NOTIFY wakes idle workers through one shared direct connection per
  pod, the signaling gate, the doorbell debounce, why doorbells queue inside the
  hot transaction and ring in their own commit, how the debounce is calibrated to
  measured traffic, and how to operate it.
tags: 'work-coordinator, notifications, listen-notify, pgbouncer, doorbell, debounce'
codeReferences:
  - src/Whizbang.Data.Postgres/Notifications/PgSharedNotifyConnection.cs
  - src/Whizbang.Data.Postgres/DoorbellRinger.cs
  - src/Whizbang.Data.Postgres/AdvisoryLockRelease.cs
  - src/Whizbang.Data.Postgres/Notifications/NotificationConnectionPlan.cs
  - src/Whizbang.Data.Postgres/Notifications/PgRoleElector.cs
  - src/Whizbang.Data.Postgres/Notifications/PgCommitOrderStamperWorker.cs
  - src/Whizbang.Data.Postgres/Notifications/PgWorkNotificationListener.cs
  - src/Whizbang.Data.Postgres/Notifications/PostgresSignalTransport.cs
  - src/Whizbang.Data.Postgres/Schema/ManagedSchemaReconciler.cs
  - src/Whizbang.Data.Postgres/Migrations/143_NotifyStateNeverWaits.sql
  - src/Whizbang.Data.Postgres/Migrations/146_DoorbellsRingAfterCommit.sql
  - src/Whizbang.Data.Postgres/Migrations/317_EveryReaderJudgesLivenessByTheRule.sql
  - src/Whizbang.Data.Postgres/Migrations/369_RepairAnswersAreAbsorbedCheaply.sql
  - src/Whizbang.Data.Postgres/Migrations/1112_TheDoorbellBacksOffUnderAMeasuredFlood.sql
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceiveDoorbellCostSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ListenLivenessSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DoorbellsRingAfterCommitSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/AdvisoryLockReleaseTests.cs
  - tests/Whizbang.Core.Component.Tests/Notifications/PgCommitOrderStamperIterationDiagnosticsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/ManagedSchemaReconcilerPoolerTests.cs
  - tests/Whizbang.Core.Component.Tests/Notifications/PgWorkNotificationListenerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SharedDirectConnectionCountRegressionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/NotifyDebounceCalibrationSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LostDoorbellIntegrationTests.cs
---

# Notifications and pgbouncer

Whizbang's work coordinator uses postgres `NOTIFY` / `LISTEN` to wake idle workers immediately when new work appears, dropping idle SQL traffic toward zero. This page explains how the shared-connection design works, why it's necessary with pgbouncer, how the signaling gate decides whether to use NOTIFY at all, and how to operate the system.

## The problem with pgbouncer + LISTEN

PostgreSQL's `LISTEN` registration is **session-scoped**: a session declares "I want notifications on channel X" and the server delivers them on that session. pgbouncer in transaction-pooling mode (the most common Azure / RDS setup) returns a connection to the pool after each transaction, breaking session affinity. So `LISTEN wh_work` issued through pgbouncer in transaction mode loses its registration almost immediately — the next time pgbouncer hands the same client a different backend connection, the LISTEN is gone.

## Solution: one shared direct connection per pod

Each pod opens **exactly one** direct LISTEN connection (bypasses pgbouncer) and multiplexes every per-channel subscription onto it. The claim, commit, flush and heartbeat go through pgbouncer normally. The LISTEN connection lives on the instance's reserved **signal lane**, one of the small [connection lanes](../../operations/configuration/configuration-reference#connection-lanes) an instance's direct connections are drawn from.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          POD (per service replica)                      │
│                                                                         │
│   ┌────────────────────────────┐   ┌─────────────────────────────────┐  │
│   │  Whizbang workers          │   │  PgSharedNotifyConnection       │  │
│   │  (claim/flush/heartbeat)   │   │   • implements                  │  │
│   │                            │   │     INotifySignalingGate        │  │
│   │  uses Npgsql connection    │   │     (IsAvailable killswitch)    │  │
│   │  pool                      │   │   • implements                  │  │
│   └────────────┬───────────────┘   │     ISharedNotifyConnection     │  │
│                │                   │     (subscription registry)     │  │
│                │                   │   • runs self-test probe        │  │
│                │                   │   • dispatches to subscribers   │  │
│                │                   │     by channel name             │  │
│                │                   │                                 │  │
│                │                   │  uses ONE Npgsql connection     │  │
│                │                   │  ┌───────────────────────────┐  │  │
│                │                   │  │ One subscriber:           │  │  │
│                │                   │  │   PostgresSignalTransport │  │  │
│                │                   │  │   (the signal bus's wire) │  │  │
│                │                   │  └───────────────────────────┘  │  │
│                │                   └─────────────────┬───────────────┘  │
│                │                                     │                  │
└────────────────┼─────────────────────────────────────┼──────────────────┘
                 │                                     │
           via pgbouncer (port 6432)             direct (port 5432)
                 │                                     │
                 ▼                                     ▼
           ┌──────────────────────────────────────────────────┐
           │                  PostgreSQL                      │
           └──────────────────────────────────────────────────┘
```

**LISTEN connections per pod: 1.** Every channel (work signals, the commit-order stamper's wake, role releases, partition assignments, multi-stream runs, app signals) shares that single direct conn. The other direct connections are few and bounded: a self-test's or a send's for a moment (at most 3 on the signal lane at the defaults), the commit-order stamper's on its role holder, and the maintenance lane's on the maintainer. The coordination stores and the wake probes go through pgbouncer like everything else. See [what an instance holds](../../operations/infrastructure/backend-memory#what-an-instance-holds).

### Only the signal bus listens {#only-the-bus-listens}

The shared connection has one subscriber, the signal bus's Postgres transport, and only the bus issues `NOTIFY` and
`LISTEN` ([#2046](https://github.com/whizbang-lib/whizbang/issues/2046)). The work listener, the commit-order stamper,
the holder loop, the partition cache and the multi-stream worker each subscribe to a typed signal on the bus and own
no channel; application topics ride the same transport (see [App signals](app-signals.md)). In SQL, the only functions
that notify are the bus's own: `ring_doorbells`, the after-commit doorbell ringer, and `wh_publish_signal`, the bus's
publish (see [Coordination signals](../signal-bus/signal-bus#coordination-signals)). A source guard fails the build's
tests when a subscription to the shared connection appears outside the bus's files, or a coordination channel is
named anywhere but the bus's wire (see [Gravity](../../../contributors/gravity#coordination-source-guard)).
{verified: CoordinationSourceGuardTests.RawChannelSubscriptions_AppearOnlyInTheSignalBusFilesAsync, CoordinationSourceGuardTests.CoordinationChannels_AreNamedOnlyByTheBussWireAsync, CoordinationSourceGuardTests.SqlNotifications_AppearOnlyInTheAllowlistedFunctionsAsync, SharedDirectConnectionCountRegressionTests.SharedConn_OneListenerSessionPerPod_AcrossAllRegisteredSubscribersAsync} Pre-slice-33 design opened one direct connection per listener type (3 per pod). With horizontal scaling (many pods × many services × many environments), that adds up fast on the Postgres `max_connections` budget.

### No leader holds a session lock {#session-locks}

No duty is held by a session advisory lock (#2044). The duty elector, the commit-order stamper and
the migrator all lead through [role assignment](/v1.0.0/operations/startup/capabilities-and-duties#role-assignment-the-default):
each vote, renewal, release and fenced write is one statement or one transaction, which a
transaction pooler serves correctly. None of them needs the `-direct` connection to lead, and the
stamper no longer warns when its connection resolves through the pooled key. Earlier releases held
three leaders on session locks (the duty elector, the role elector's legacy-lock bridge and the
stamper's own leader lock), each on a direct connection for its whole tenure.
{verified: PgCommitOrderStamperIterationDiagnosticsTests.Startup_PooledFallback_NeedsNoDirectConnection_SoNoPooledWarningAsync, RoleAssignmentElectorE2ETests.Assignment_SurvivesEveryConnectionBeingTerminated_WithTheSameEpochAsync, CoordinationSourceGuardTests.NoDuty_IsHeldByAnAdvisoryLockAnywhereAsync}

One session-level lock remains: a concurrent index drop holds the schema lock for its three
statements, because `DROP INDEX CONCURRENTLY` cannot run in a transaction. It runs only on a
connection whose statements reach one backend; through a transaction pooler the drop waits for a
direct connection and says so (see
[the advisory locks that remain](/v1.0.0/operations/startup/capabilities-and-duties#remaining-advisory-locks)).
{verified: ManagedSchemaReconcilerPoolerTests.ThroughATransactionPooler_IndexDropsWaitForADirectConnection_AndSayWhyAsync}

Its release checks its result. `pg_advisory_unlock` returns false when the session running it does
not hold the lock, which behind a pooler means the release ran on a different backend and the lock
is still held where it was taken. That case is logged at Warning naming the lock and its key, so a
leaked lock is visible instead of silently blocking the next schema pass.
{verified: AdvisoryLockReleaseTests.ReleasingALockAnotherSessionHolds_ReturnsFalse_AndWarnsNamingTheLockAndKeyAsync, ManagedSchemaReconcilerPoolerTests.ThroughAPoolerTheDirectCheckCannotSee_AReleaseThatFindsNothingIsLoggedAsync}

### The LISTEN connection is not a heartbeat {#listen-as-heartbeat}
{verified: ListenLivenessSqlTests.ClaimOrphanedOutbox_StaleHeartbeat_WithOnlyAConnectionNamedForIt_LeasesReclaimableAsync, ListenLivenessSqlTests.ClaimOrphanedInbox_StaleHeartbeat_WithOnlyAConnectionNamedForIt_LeasesReclaimableAsync, ListenLivenessSqlTests.ClaimOrphanedPerspectiveEvents_DeadInstanceRow_WithOnlyAConnectionNamedForIt_LeasesReclaimableAsync, ListenLivenessSqlTests.ClaimOrphanedOutbox_DirectOwnerHoldingItsAliveLock_LeasesNotReclaimedAsync}

The direct connection carries the instance's name in its `application_name`. Earlier releases counted that as a
liveness signal: the orphan claims (`claim_orphaned_outbox`, `claim_orphaned_inbox`,
`claim_orphaned_perspective_events`) and `get_stream_events` treated a stream's owner as alive while a connection
named for it appeared in `pg_stat_activity`, and the perspective orphan claim and `get_stream_events` treated any
owner with a row at all as alive.

Since migration 317 neither is a signal. Every one of those functions asks
[the liveness rule](/v1.0.0/fundamentals/workers/instance-liveness#liveness-rule), and the rule reads exactly one thing
from this connection: the alive-lock it takes at open. A direct owner holding that lock keeps its streams between slow
beats, as the named connection used to ensure; an owner the rule calls dead loses them, whatever connection carries its
name and whether or not the reap has removed its row yet.

**Why.** Any session can set an `application_name`, and a connection outlives a hung process just as a lock does, so
the name proved less than the lock and was a second, unbounded definition of alive. A row proves only that the reap has
not run yet. One signal, read through one rule, means the orphan claims and the reap can no longer disagree about who
owns a stream.

## The signaling gate

`INotifySignalingGate` is the **single source of truth** for "is NOTIFY actually working in this process right now?". Every consumer that depends on NOTIFY consults the gate instead of making its own decision.

```csharp{
title: "The INotifySignalingGate contract"
description: "The gate the coordinator asks before relying on NOTIFY: whether LISTEN is currently usable and when that was last verified."
framework: "NET10"
category: "Workers"
difficulty: "ADVANCED"
tags: ["notifications", "signaling-gate", "listen-notify", "pgbouncer"]
unverified: "library interface declaration - the behaviour is verified on the implementation"
}
public interface INotifySignalingGate {
  bool IsAvailable { get; }
  DateTimeOffset? LastVerifiedAt { get; }
  DateTimeOffset? LastFailureAt { get; }
  string? LastFailureReason { get; }
  event Action<bool>? OnAvailabilityChanged;
  Task<bool> ProbeNowAsync(CancellationToken cancellationToken = default);
}
```

`IsAvailable = true` only when the most recent **self-test probe** round-tripped successfully AND the shared connection is currently usable. The probe catches configurations that "is the connection string set?" would miss — pgbouncer in transaction-pooling mode, broken producer-side `pg_notify` SQL functions, firewall rules that allow SQL but drop NOTIFY traffic, etc.

### Probe mechanics

On startup (and periodically thereafter via `PeriodicReprobeInterval`, default 5 min, while unavailable):

1. Open the shared direct connection.
2. `LISTEN` on `wh_selftest_{instanceId}_{nonce}` (single-use channel, fresh UUIDv7 nonce per probe).
3. Open a second ephemeral connection. `SELECT pg_notify('wh_selftest_{instanceId}_{nonce}', 'ping')`. Close it. This second connection exists because Postgres's LISTENing backend doesn't observe its own pre-commit `NOTIFY` on the same backend.
4. Wait up to `SelfTestTimeout` (default 2 s) for the notification to arrive on the shared connection. Each wait carries what is left of the window as a timeout Npgsql arms on the read, never a token cancel, so a probe whose notification does not arrive always ends within the window.
5. On success → `IsAvailable = true`, drop the self-test channel.
6. On timeout → `IsAvailable = false`, schedule the next periodic re-probe.

{verified: PgSharedNotifyProbeWaitTests.Probe_WhoseWaitIgnoresItsToken_EndsAtTheSelfTestTimeoutItPassesAsync, PgSharedNotifyProbeWaitTests.Probe_WhoseWaitsReadOnlyOtherMessages_StopsAtTheDeadline_PassingWhatRemainsAsync, PgSharedNotifyProbeWaitTests.Probe_WithTheRealWait_SeesItsOwnNotificationAsync}

:::updated
The probe used to bound its wait by canceling it after `SelfTestTimeout`. Npgsql can discard a cancel that lands as the
wait enters its read, so a probe whose notification had not arrived could wait on the idle socket forever: the
connection never retried and the instance stayed on polling with nothing logged.
:::

`ProbeNowAsync()` is the ops escape hatch — forces an immediate re-probe without waiting for the periodic schedule.

## How signals flow

1. Some service commits new work via `commit_handler_result`. Inside the SQL function:
   ```sql
   IF v_outbox_inserted_count > 0 THEN PERFORM pg_notify('wh_work_i_{owner}', 'outbox'); END IF;
   IF v_inbox_inserted_count > 0  THEN PERFORM pg_notify('wh_work_i_{owner}', 'inbox');  END IF;
   ```
2. Postgres queues notifications. **Dedup at COMMIT**: 10 000 inserts that all `pg_notify('wh_work_i_{owner}', 'outbox')` collapse to **one** delivered notification per `(channel, payload)` tuple — postgres handles this automatically.
3. On COMMIT, the owning instance's `PgSharedNotifyConnection` is in `WaitAsync` on its direct connection. The notification fires its handler. The handler looks up the channel name in the subscription registry and hands the payload to the signal bus's Postgres transport, which delivers the typed signal (`WorkOutboxAvailableSignal`) to its bus subscribers synchronously.
4. `PgWorkNotificationListener`, a subscriber of the bus, fires `OnSignal(WorkSignalCategory.Outbox)`. It subscribes to the three work doorbells, the reap's orphan wake (`WorkOrphanedSignal`) and the dead-letter doorbell (`DeadLetterReadySignal`), and owns no channel or connection; a work signal a poll source raised arrives the same way, which only wakes a worker that would have found the work on its next poll. {verified: PgWorkNotificationListenerTests.EveryWorkDoorbell_FiresOnSignalWithItsCategoryAsync, PostgresSignalTransportUnitTests.TheWorkChannel_DeliversOrphanedWorkAndDeadLetters_AsSignalsAsync, PgWorkNotificationListenerIntegrationTests.PgNotify_OutboxCategory_FiresOnSignalWithOutboxAsync}
5. `ClaimWorker` is subscribed to `OnSignal`; it calls `RequestImmediatePoll()` which releases the wake semaphore.
6. The claim worker's loop returns from its sleep early and immediately polls `claim_work`.

End-to-end latency from "transport delivers a message" to "another service starts handling it" is now governed by network + listener-connection wait + `claim_work` execution — measured in tens of milliseconds even at idle.

:::updated
**Updated (migration 146)**: the `PERFORM pg_notify(...)` shown in step 1 is now `PERFORM _queue_doorbell(...)`. The hot transaction queues the doorbell and commits; the driver rings the queue in its own autocommit statement immediately afterwards. Channels, payloads and delivery are unchanged. See [Doorbells ring after commit](#doorbells-ring-after-commit).
:::

### Doorbell debounce: the key and the payload

Every emission goes through `_notify_debounced(instance, kind, payload, window)`. The **kind** keys the per-instance debounce state in `wh_notify_state` (`claim_work` stamps a found-work watermark per kind; a store toward a live instance whose watermark for that kind is fresh is suppressed, because the drainer is awake and its linger poll will find the work). The **payload** is what `pg_notify` carries when the doorbell fires. For a doorbell the two are the same word, so the store procs call the doorbell form, `notify_instance_owners(payload, stream_ids)`, which accepts only `outbox`, `inbox`, `perspective` and `schedule` and rejects anything else up front. Signals carry their wire name (by default a fully qualified type name) as both, through `notify_instance_owners_with_payload(kind, payload, stream_ids)`; the key column is unbounded text. {verified: NotifyKindAndPayloadSqlTests.NotifyInstanceOwners_KindAndPayloadAreIndependent_PayloadReachesTheWire_KindKeysTheStateAsync, NotifyKindAndPayloadSqlTests.NotifyState_KeyColumnIsUnboundedTextAsync, NotifyKindAndPayloadSqlTests.NotifyInstanceOwners_DoorbellForm_PayloadIsTheKindAsync}

### Doorbell probes never wait on a held row

The stores ring the empty-to-non-empty edge: before inserting, `store_inbox_messages` and `store_outbox_messages` probe whether the stream's queue is empty. The probe is a locking read (`FOR SHARE`) so a store racing the completion of the stream's last pending row re-reads after the completion commits instead of missing the edge, and it is `SKIP LOCKED`: a pending row that is locked is a row being completed, so treating the queue as empty and ringing is the safe side of the race (the drain's refetch-until-empty loop absorbs a spurious doorbell). Without `SKIP LOCKED`, a commit batch holding fifty rows for seconds, hundreds of receivers probing the same hot streams, and the claim tick stamping its watermark inside the lease transaction took the same rows in three lock orders: nearly every session waited in the inbox store, commits took seconds, and deadlocks (`40P01`) resolved the rest. The claim tick's watermark stamp likewise skips rows another session holds (it is a freshness hint the next tick re-stamps), and the perspective claim leases under `FOR UPDATE SKIP LOCKED` like the inbox and outbox claims. {verified: DoorbellProbeLockFreeSqlTests.InboxStore_WhileTheStreamsLastPendingRowIsBeingCompleted_DoesNotWaitAsync, DoorbellProbeLockFreeSqlTests.OutboxStore_WhileTheStreamsLastPendingRowIsBeingCompleted_DoesNotWaitAsync, DoorbellProbeLockFreeSqlTests.ClaimTick_WhileItsNotifyStateRowsAreHeld_DoesNotWaitAsync, DoorbellProbeLockFreeSqlTests.ClaimTick_WhileAPendingPerspectiveRowIsBeingCompleted_DoesNotWaitAsync}

### The debounce state row never waits either
{verified: NotifyStateLockFreeSqlTests.Doorbell_WhileAnotherTransactionHoldsTheTargetsNotifyState_DoesNotWaitAndStillRingsAsync, NotifyStateLockFreeSqlTests.Doorbell_WhileAnotherTransactionIsCreatingTheTargetsNotifyState_DoesNotWaitAndStillRingsAsync, NotifyStateLockFreeSqlTests.Doorbell_WhenTheStateRowIsFree_StillSuppressesAFloodTowardADrainingTargetAsync}

Every doorbell goes through `_notify_debounced`, which decides suppress-or-fire for one target instance and records the decision on that instance's `wh_notify_state` row: the watermark slide and the suppressed counter on the suppress branch, the attempt stamp and the fired counter on the fire branch. Both writes run inside the caller's transaction, so the row lock is held until the caller commits. The callers are the hot paths: the inbox and outbox stores and the handler commits all ring the owners of the streams they touched. Before migration 143, every store and handler commit toward one instance serialized on that instance's row for the duration of whichever transaction held it first. A handler-commit batch toward a busy instance holds its transaction for seconds under a bulk ingest, and every store toward the same instance that arrived during it queued on that one row. The stores are the receive path, so the transport's receivers stalled, the inbox lease pool filled with rows nobody completed, and the receiving service's progress froze and jumped. The lock graph showed the chain in the open: a dozen store calls waiting behind one handler commit, itself behind another, and the only ungranted tuple lock in the database on `wh_notify_state`. The probe and claim fixes above had removed the `FOR SHARE` deadlocks that were hiding this one.

Migration 143 states the rule: **a doorbell never waits on another writer's transaction.** The state row is taken `FOR UPDATE SKIP LOCKED`, and what happens next depends on why the row was or was not obtained:

- **Owned.** The suppress-or-fire logic and the counter writes run against the row exactly as before. Nothing waits on the holder except the next writer, who skips.
- **Held by another writer.** That writer is ringing or sliding this target right now, so the doorbell fires without touching the state and returns. Suppression is decided only on the owned path, so the debounce contract holds whenever the row is free and degrades to "ring" under contention instead of "wait".
- **Absent.** The row is created under a transaction-scoped advisory try-lock keyed on the instance and the kind (`pg_try_advisory_xact_lock`), one creator at a time. A creator that loses the try-lock, or whose insert finds the row already committed by someone else, rings and returns rather than queueing behind the winner's transaction.
- **The hygiene delete** on the fire path (rows for instances with no activity for seven days) takes its rows `FOR UPDATE SKIP LOCKED` for the same reason. A row someone holds is, by definition, not long-departed.

The asymmetry behind every branch: a spurious doorbell is absorbed by the drain's refetch-until-empty loop, a lost wakeup is not, and waiting is the storm. So every contended case rings.

**Residual.** An `INSERT ... ON CONFLICT DO NOTHING` waits when a concurrent transaction holds an uncommitted insert of the same key. Debounce creators are serialized by the advisory lock, so they never meet that way. The only other creator is `claim_work`'s watermark stamp, so the wait is bounded by one claim tick and happens at most once per `(instance, kind)` row lifetime.

### Liveness is read once per doorbell call {#liveness-read-once-per-notify}
{verified: ReceiveDoorbellCostSqlTests.NotifyOwners_ManyOwners_JudgesLivenessOnceNotPerOwnerAsync, ReceiveDoorbellCostSqlTests.NotifyOwners_ALiveOwnerDraining_IsSuppressed_ButADeadOneIsRungAsync}

Only a live target may be suppressed: a dead owner's fresh watermark must not strand work, so its doorbell
fires and the deterministic re-target path takes over. The debounce therefore needs each target's
liveness, judged by [the liveness rule](/v1.0.0/fundamentals/workers/instance-liveness#liveness-rule).

`notify_instance_owners_with_payload` reads the live instances once per call (`wh_live_instance_ids()`)
and hands each target's answer to `_wh_notify_debounced_for(instance, kind, payload, window, live)`, which
holds the suppress-or-fire logic. The same read supplies the deterministic rank for streams no instance
owns yet. `_notify_debounced(instance, kind, payload, window)` keeps its signature for a caller ringing a
single target: it asks the rule for that one instance and delegates.

**Design choice: a doorbell call judges liveness once, however many owners it rings.** Why: the rule reads
`pg_locks`, whose cost grows with the server's connection limit rather than with the work, and
`wh_instance_is_live` is a SQL function the planner cannot inline (its body has a subquery). Asked per
target, as before migration 369, the rule was planned and run again for every owner rung, so a burst of
stored work toward many owners paid a `pg_locks` read per owner. The test that holds the choice counts
calls to `wh_instance_is_live` during a fan-out to three owners and fails if there is even one.

### A stream is rung once per stored batch {#rung-once-per-stored-batch}
{verified: ReceiveDoorbellCostSqlTests.CommitHandlerResult_AChildOnAStreamWithNoPendingWork_RingsItsOwnerOnceAsync, ReceiveDoorbellCostSqlTests.CommitHandlerResult_AChildAlreadySeen_RingsNoOneAsync, ReceiveDoorbellCostSqlTests.CommitHandlerResult_AChildOnAStreamWithPendingWork_RingsNoOneAsync}

The ring for stored inbox work belongs to `store_inbox_messages`, and nothing rings it again. The store
rings exactly the streams that need it: a stream whose queue was empty before the batch ([the
empty-to-non-empty edge](#doorbell-empty-to-non-empty-edge)), and never for a message
deduplication already saw, because a duplicate is no new work. A stream with pending work already has an
owner that was rung for it.

A handler that stores inbox messages of its own (a composite's children, a redelivery bundle's among them)
goes through `commit_handler_result`, which calls the same store. Since migration 369 the commit leaves the
inbox ring to the store, as every other inbox path does. Before, the commit, which predates the edge rule,
also rang the owner of every inbox stream it stored: twice for a stream the store had already rung, and once
for every duplicate and every busy stream, which the store had rightly left alone. A repair answer is mostly
duplicates, so absorbing one woke owners for work that did not exist. The commit's outbox and perspective
rings are unchanged.

**Design choice: one function owns each ring, and a caller that delegates the store delegates the ring.**
Why: the store is the only place that knows which streams went from empty to non-empty and which messages
were duplicates; a caller that rings again can only ring too much. Delivery is unaffected either way,
since a spurious doorbell is absorbed by the drain, but every extra ring is a debounce decision, a state row
write and a liveness check. The tests that hold the choice commit a handler result with one inbox child and
fail if its owner is rung more than once, or rung at all when the child is a duplicate or its stream
already has pending work.

## Doorbells ring after commit
{verified: DoorbellsRingAfterCommitSqlTests.Doorbell_InsideAHotTransaction_QueuesInsteadOfNotifyingAsync, DoorbellsRingAfterCommitSqlTests.HotStore_DoesNotTakeTheNotifySerializationLockAsync, DoorbellsRingAfterCommitSqlTests.RingDoorbells_DeliversQueuedRingsAndCoalescesDuplicatesAsync, DoorbellsRingAfterCommitSqlTests.RingDoorbells_TwoRingersDoNotDoubleRingOrBlockEachOtherAsync}

Migration 143 removed the row lock on `wh_notify_state`. Underneath it was a lock that belongs to PostgreSQL itself. **Every transaction that has issued `NOTIFY` serializes its commit with every other notifying transaction**: at pre-commit the backend takes an `AccessExclusiveLock` on the database object (`pg_locks`: `locktype = object`, `classid = pg_database`, `objid = 0`) and holds it until the transaction commits, so that notification queue entries appear in commit order. Every hot path here rang a doorbell inside its own transaction (the stores, the handler commits, the perspective completions, the commit-sequence stamp, the claim), so under load every notifying commit queued behind the longest one: a handler-commit batch that took seconds to commit held every store and completion toward any instance behind it, and a bulk ingest's progress froze for the length of each batch.

**The rule since migration 146: the hot transaction never calls `pg_notify`.**

1. Where a hot function used to ring, it calls `_queue_doorbell(channel, payload)`: a plain `INSERT` into the **unlogged** table `wh_doorbell_queue`, taking no lock the caller does not already hold and never the NOTIFY lock. The debounce decision and its bookkeeping (migrations 137, 141, 143) are unchanged; only the final ring moves. `_notify_debounced`, both `_emit_event_store_chain` variants (the `wh_committed` doorbell for the commit-order stamper) and the dead-letter-ready trigger all queue instead of notifying.
2. After the hot statement's transaction has committed, the driver runs `ring_doorbells(p_max DEFAULT 1000)` as its **own autocommit statement** on the connection the hot call just used. It deletes up to `p_max` queued rows `FOR UPDATE SKIP LOCKED`, coalesces identical `(channel, payload)` pairs with `DISTINCT`, issues one `pg_notify` per distinct pair, and returns how many it sent. That transaction holds the NOTIFY lock for the microseconds it takes to commit a few notifies, not for the length of a batch.

```mermaid{caption="Doorbells ring after commit: the hot transaction queues a row in the unlogged wh_doorbell_queue and commits without touching the NOTIFY serialization lock; the driver then rings the queue in a separate tiny autocommit statement that coalesces duplicate (channel, payload) pairs." tests=["DoorbellsRingAfterCommitSqlTests.Doorbell_InsideAHotTransaction_QueuesInsteadOfNotifyingAsync", "DoorbellsRingAfterCommitSqlTests.HotStore_DoesNotTakeTheNotifySerializationLockAsync", "DoorbellsRingAfterCommitSqlTests.RingDoorbells_DeliversQueuedRingsAndCoalescesDuplicatesAsync"]}
sequenceDiagram
    autonumber
    participant D as Driver (EF Core or Dapper coordinator)
    participant H as Hot function (store, commit, completion, claim)
    participant Q as wh_doorbell_queue (UNLOGGED)
    participant R as ring_doorbells()
    participant L as LISTEN-ing instances
    D->>H: BEGIN; store_inbox_messages(...)
    H->>Q: _queue_doorbell('wh_work_i_<owner>', 'inbox')  (plain INSERT)
    H-->>D: COMMIT (NOTIFY lock never taken)
    D->>R: SELECT ring_doorbells()  (autocommit)
    R->>Q: DELETE ... FOR UPDATE SKIP LOCKED, DISTINCT (channel, payload)
    R->>L: pg_notify per distinct pair
    R-->>D: number of notifications sent
```

`DoorbellRinger.RingAsync(connection, qualifiedFunctionName, logger, cancellationToken)` is the one helper every driver uses, placed immediately after every hot call: the inbox and outbox stores, the handler commits, the perspective completions, the schedule claim and the schedule manager's writes, the commit-order stamper, the signal transport. Three properties are worth knowing:

- **A ring never fails the caller.** The work the doorbell points at is already committed. A ring that does not happen costs latency until the next ring from any instance or the claim poll, so a failure is logged at Warning naming the function and swallowed (the call returns -1). Cancellation at shutdown is treated the same way: the queued doorbells are rung by the next ring from any instance.
- **Any instance may ring what any other queued**, and ringers never wait on each other: one rings at a time and the rest return at once (see [One ringer at a time](#one-ringer-at-a-time) below). A ring left in the queue by a driver that died between its commit and its ring is picked up by the next ring from anywhere.
- **Each call is bounded**: a five-second command timeout on a statement that rings at most one batch from an unlogged table. The drain is not bounded by the batch: the ringer calls again while a call rang anything.

**Ambient transactions.** When a store runs inside an ambient transaction (an EF Core `Database.CurrentTransaction` is open, for example a handler commit writing through the same DbContext), the queued rows commit with that transaction and would not be visible to a ring issued before it. The drivers skip the ring in that case rather than ring nothing, and **the next hot call on the connection rings them** along with its own. Latency inside that window is bounded by the next hot call or the claim poll; nothing is lost.

### A call rings only when it queued a doorbell {#rings-only-when-queued}

{verified: DoorbellRingOnlyWhenQueuedTests.HotPathCallsThatQueueNoDoorbell_RingNothingAsync, DoorbellRingOnlyWhenQueuedTests.AHotPathCallThatQueuesADoorbell_RingsItAsync, DoorbellRingOnlyWhenQueuedTests.ATransactionThatQueuesDoorbells_RaisesTheNoticeOnceAsync, DoorbellRingOnlyWhenQueuedTests.ADoorbellQueuedInsideACallersTransaction_IsRungByTheNextCallsAsync, DoorbellRingOnlyWhenQueuedTests.AnInboxStore_InsideItsCallersTransactionOrNot_RingsNothingAsync, LivenessRuleReadersSqlTests.ADeadLetterThatQueuesDoorbells_RaisesTheNoticeAsync}

The driver could not tell whether a hot call queued anything, so it ran `ring_doorbells()` after every completion,
flush, handler commit, claim and store: on an idle fleet about 600 ring calls a minute, each a round trip and a
transaction that found the queue empty ([#2937](https://github.com/whizbang-lib/whizbang/issues/2937)).

Since migration 1050 the first doorbell a transaction queues (through `_queue_doorbell`, or the dead-letter-ready
trigger) raises the notice `whizbang.doorbell_queued=true`, once per transaction, recorded in a transaction-local
setting. A notice travels in the call's own response, so the driver learns it without a statement of its own:
`DoorbellRinger.Watch(connection)` wraps the hot call, and `RingIfQueuedAsync` rings only when the notice arrived. A
call that queued nothing sends nothing.

- **No doorbell is left behind.** Every caller that queued one rings it, so skipping a call that queued nothing loses
  nothing. A doorbell left by a driver that died between its commit and its ring waits for the next ring from any
  instance, with the claim poll beneath it, as before.
- **Inside a caller's own transaction**, a ring would find nothing committed, so a doorbell queued there is owed: for up
  to 30 seconds every watched call in the process rings after it, whether or not that call queued one, as every call
  did before 1050. A transaction still open after that leaves its doorbell to the next call that queues one, or to the
  claim poll.
- **Cost.** One transaction-local setting read per queued doorbell, and one setting write and one notice per
  transaction that queues any. No statement, row or round trip is added; the ring round trip is removed from every call
  that queued nothing.

:::warning
The notice is raised at the `NOTICE` level. A host that sets `client_min_messages` above `notice` on the framework's
connections hides it, and its doorbells then wait for the claim poll. Leave `client_min_messages` at `notice` or lower.
:::

**Rolling deploys.** An older driver ignores the notice and rings after every call, as before. A newer driver on a
database before migration 1050 sees no notice and rings nothing after its calls; the migration runs before any worker
claims work, and the claim poll is the safety net beneath every ring.

**The work-available poll sources use the instance's lane** ([#2938](https://github.com/whizbang-lib/whizbang/issues/2938)).
The outbox, inbox, perspective and schedule poll sources, which poll for work when no doorbell arrives, used to open
every poll's connection from the direct connection string, in an unnamed pool that Npgsql pruned when idle and opened
again, so an idle service logged in again every few minutes. They poll on the instance's registered notification data
source (its probe lane), and a test of the turnkey registration holds them to it.
{verified: PgWorkAvailablePollSourceDataSourceTests.TheTurnkeyOutboxPollSource_PollsOnTheRegisteredNotificationDataSourceAsync}

### One ringer at a time

{verified: DoorbellsRingAfterCommitSqlTests.RingDoorbells_WhileAnotherRingerHasTheTurn_ReturnsAtOnceAndLeavesTheQueueToItAsync, DoorbellsRingAfterCommitSqlTests.RingDoorbells_TheHolderRingsWhatABusyRingerLeft_OnItsNextPassAsync, DoorbellsRingAfterCommitSqlTests.RingDoorbells_OnAnEmptyQueue_DoesNotTakeTheTurnAsync, DoorbellsRingAfterCommitSqlTests.RingDoorbells_InsideATransactionThatHasWritten_DoesNotTakeTheTurnAsync, DoorbellRingerTests.RingAsync_MoreQueuedThanOneBatch_KeepsRingingUntilTheQueueIsEmptyAsync}

Moving the ring out of the hot transaction moved the NOTIFY lock contention to the rings themselves. Every hot call is followed by a ring, and every ring that notified still committed on the database-wide lock, so under a bulk import the rings queued behind each other one commit at a time, and each hot caller waited for its ring. Measured across 13 service databases over 20 minutes of imports: 3,111 waits, median 371 ms, p95 1,028 ms, longest 2.3 s, the blocker another `ring_doorbells()` in nearly every sample.

Since migration 206, `ring_doorbells()` does three things in order:

1. **Nothing queued: return 0** without taking the turn.
2. **Take the turn or return 0.** The turn is a transaction-scoped advisory lock keyed to the schema's queue table (`pg_try_advisory_xact_lock`). When another ringer has it, the call returns at once and leaves the queue to that ringer. Transaction-scoped on purpose: a session lock is not safe on a pooled connection behind pgbouncer.
3. **Ring one batch**, as before.

`DoorbellRinger.RingAsync` calls again while a call rang anything. The batch bounds one commit (nothing is delivered until a batch commits), not the drain: the ringer that has the turn keeps going until a call rings nothing.

**No doorbell is left behind.** A caller queues its doorbell and commits before it rings. If it then finds the turn taken, the holder is mid-pass and the doorbell is already committed. The holder stops only on a call whose first step found the queue empty, and that call starts after the holder's previous commit, so after the busy caller's doorbell committed: it sees the doorbell and rings it. A holder that itself finds the turn taken hands the same duty to the ringer that has it. Checking the queue before taking the turn is what makes this hold: a ringer that took the turn first could hold it through a pass that started before the doorbell committed, and stop.

**A ring inside a caller's own transaction never takes the turn.** The library rings after its own commits, but a caller can run a coordinator call inside a transaction of its own. A ring there would keep the turn until that caller commits and would not pass again afterwards, so when the transaction has already written (every hot call writes before it rings) the ring skips step 2 and rings its batch as before 206.

**Unchanged:** which doorbells are queued and which the debounce suppresses ([Doorbell debounce and drain linger](#doorbell-debounce-and-drain-linger)); the coalescing of identical `(channel, payload)` pairs within a batch; the claim worker's drain linger. The handoff adds at most one batch of delivery delay, far inside the linger's one-second margin over the debounce window. The turn is per schema because the queue is: services sharing one database each keep one ringer.

Three properties carry over from the previous design: a doorbell queued by a transaction that **rolls back** is rolled back with it, so there is no spurious ring for work that never committed; the claim poll remains the safety net beneath all of it; and the queue is **unlogged on purpose**, because a crash loses only a doorbell, never the work it pointed at. `cleanup_stale_instances` still notifies directly: the heartbeat runs it, never inside a hot transaction, and its eviction broadcast is rare by nature.

Also in migration 146: `store_inbox_messages` treats an all-zero `source_service_id` on an inbound envelope as unknown, so the existing fallback to the receiving service's own id applies; see [Source service id on published envelopes](/v1.0.0/fundamentals/dispatcher/message-cascade#source-service-id).

## Health monitoring + auto-fallback

When the shared connection fails:
- The gate flips `IsAvailable = false`. `OnAvailabilityChanged` fires; subscribers (notably `ClaimWorker`) react.
- Reconnect with exponential backoff (1 s → 2 s → 4 s → ... → 30 s cap).
- After `FailuresBeforeFallback` consecutive failures (default 5), the backoff stretches to `PeriodicReprobeInterval` (default 5 min) — stops hammering a broken connection while still re-probing periodically so the system heals when the underlying problem is fixed out-of-band.
- When the connection comes back AND the probe succeeds: `OnAvailabilityChanged(true)` fires; `ClaimWorker.RequestImmediatePoll()` runs so any work that accumulated during the unavailable window doesn't wait out the next adaptive-backoff tick.

`ClaimWorker`'s adaptive polling cadence reacts to the gate:
- When gate `IsAvailable = true`: empty-poll streaks let the wait grow up to `PollingMaxIntervalMilliseconds` (10 s default). The NOTIFY wakes the worker when work arrives, so longer waits are fine.
- When gate `IsAvailable = false`: the adaptive backoff is clamped to `PollingIntervalMilliseconds` (250 ms default). NOTIFY won't wake us, so we MUST keep polling tight.

Polling stays first-class. Notifications are an accelerator; correctness never depends on them.

## Configuration

Each service has two connection strings:

```json{
title: "Pooled and direct connection strings side by side"
description: "The pooled string carries ordinary traffic through pgbouncer while the '-direct' string gives LISTEN a session that keeps its registration."
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["notifications", "pgbouncer", "connection-strings", "listen-notify"]
}
{
  "ConnectionStrings": {
    "db":         "Host=postgres-pgbouncer:6432;Database=appservice;...",
    "db-direct":  "Host=postgres-primary:5432;Database=appservice;..."
  }
}
```

The `-direct` suffix is convention. Same DB, different port, no pooler.

When `db-direct` (or `<name>-direct` for a named connection) is unset, the gate reports `IsAvailable = false` and the system runs polling-only. The system stays correct — polling fallback at the configured base interval (250 ms default) catches any work that would otherwise be discovered by NOTIFY.

### `WhizbangNotificationOptions`

Bound from the `Whizbang:Database` section in `IConfiguration`:

| Option | Default | Description |
|---|---|---|
| `SignalingMode` | `Auto` | `Auto` falls back to polling if no connection string; `ListenNotify` throws at startup if missing (fail-fast); `Polling` forces polling-only. |
| `ConnectionStringKey` | (unset) | `IConfiguration` key whose value is the pooled connection string. The signal lane looks up `{Key}-signal` first, then `{Key}-direct`, then `{Key}` ([connection roles](../../operations/configuration/configuration-reference#connection-roles)). |
| `DirectConnectionString` | (unset) | Explicit direct connection string. Bypasses key-based lookup. |
| `DisableNotifications` | `false` | Killswitch — legacy synonym for `SignalingMode.Polling`. |
| `SelfTestTimeout` | `2 s` | Probe round-trip timeout. |
| `PeriodicReprobeInterval` | `5 min` | Re-probe cadence while unavailable. |
| `FailuresBeforeFallback` | `5` | Consecutive reconnect failures before reconnect backoff stretches to `PeriodicReprobeInterval`. |
| `ListenKeepaliveInterval` | `30 s` | Cadence of `SELECT 1` keepalive on the listener connection. |
| `ListenReconnectInitialDelay` | `1 s` | The bound of the first reconnect wait after a disconnect. Each wait is a [full-jitter](../workers/transient-database-failures#jittered-backoff) draw under the backoff, at least 5 s after a refused connection. |
| `ListenReconnectMaxDelay` | `30 s` | Cap on reconnect backoff. |
| `ListenReconnectBackoffMultiplier` | `2.0` | Exponential growth factor for reconnect backoff. |

## Operating modes

| Config | Mode |
|---|---|
| `SignalingMode = Auto`, no connection string | **Polling-only**. Gate reports unavailable. `ClaimWorker` polls at base cadence. |
| `SignalingMode = Auto`, direct string + probe succeeds | **Notify + adaptive polling fallback**. Best mode — sub-100 ms work latency. |
| `SignalingMode = Auto`, direct string + probe fails | **Polling-only**. Gate flips back to available on the next periodic re-probe success. |
| `SignalingMode = ListenNotify`, no direct string | **Throws at startup** — fail-fast for environments that expect NOTIFY. |
| `SignalingMode = Polling`, any config | **Forced polling** (kill switch for ops). |

## App signals

Whizbang exposes the same NOTIFY infrastructure to application code via `IAppSignalChannel`, which is the signal bus. App topics share the per-pod shared connection just like internal channels:

- App channels are named `wh_app_<topic>`.
- Topic validation rejects the `wh_` prefix in user input — app code cannot publish to or subscribe to internal categories.
- `Subscribe(topic, handler)` hands the topic to the bus's Postgres transport, which `LISTEN`s on it (one per topic, lazily); multiple handlers on the same topic share the underlying `LISTEN` and fan out in memory.

See [App signals](app-signals.md) for usage.

## Operations

### Forcing a re-probe after fixing a misconfig

Ops scenario: the direct connection string was misconfigured; the gate reported unavailable; ops corrected the config but the next periodic re-probe is up to 5 min away. To trigger an immediate re-test:

```csharp{
title: "Force a gate re-probe after fixing a misconfiguration"
description: "ProbeNowAsync re-tests LISTEN immediately so a corrected connection string takes effect without waiting for the next scheduled probe."
framework: "NET10"
category: "Workers"
difficulty: "INTERMEDIATE"
tags: ["notifications", "signaling-gate", "operations", "probe"]
}
// Inside an ops endpoint or admin shell:
var gate = serviceProvider.GetRequiredService<INotifySignalingGate>();
var nowHealthy = await gate.ProbeNowAsync();
```

`ProbeNowAsync` is independent of the BackgroundService loop. It opens a fresh connection, runs a probe, and updates `IsAvailable` based on the result. The next `ClaimWorker` tick reacts to the new availability state immediately.

### Diagnosing "why is the gate reporting unavailable?"

`INotifySignalingGate` surfaces three diagnostic properties:
- `LastVerifiedAt` — UTC timestamp of the most recent successful probe (null if never).
- `LastFailureAt` — UTC timestamp of the most recent failure.
- `LastFailureReason` — human-readable error (timeout, exception message, "no connection string resolvable", etc.).

Log them on an ops endpoint:

```csharp{
title: "Expose the gate's state from a diagnostics endpoint"
description: "Returns what the gate currently believes, so an operator can tell an unavailable gate from a healthy one that simply has no work."
framework: "NET10"
category: "Diagnostics"
difficulty: "BEGINNER"
tags: ["notifications", "diagnostics", "signaling-gate", "observability"]
unverified: "diagnostic response shape, not framework behaviour"
}
return Ok(new {
  IsAvailable = gate.IsAvailable,
  LastVerifiedAt = gate.LastVerifiedAt,
  LastFailureAt = gate.LastFailureAt,
  LastFailureReason = gate.LastFailureReason
});
```

### Verifying connection-count budget in production

```sql{
title: "Count LISTEN backends per database"
description: "Confirms the shared-connection design is holding: roughly one listening backend per pod, with a transient extra during a probe."
category: "Diagnostics"
difficulty: "INTERMEDIATE"
tags: ["notifications", "connection-budget", "postgres", "operations"]
}
-- Distinct backend sessions LISTENing on Whizbang channels for this database.
-- After slice 33 there should be ~1 per pod (transient +1 during a probe).
SELECT count(DISTINCT pid)
FROM pg_stat_activity
WHERE datname = current_database()
  AND state IS NOT NULL
  AND (query LIKE '%LISTEN%"wh_work_i_%'
    OR query LIKE '%LISTEN%"wh_committed"%'
    OR query LIKE '%LISTEN%"wh_app_%');
```

## When you don't have pgbouncer

If your deployment doesn't use pgbouncer (or runs it in session-pooling mode), the dual-connection design still works but is simpler — you can use the same connection string for both pooled and direct, or skip the direct string entirely (LISTEN survives session pooling).

For a local Aspire setup, there's no pgbouncer; the pooled connection is direct and notifications work without a separate `-direct` string.

## Sizing math

For 50 pods × 11 services (illustrative numbers; scale to your own deployment):

- **LISTEN connections**: 50 × 11 = 550, one per pod per service, regardless of how many signals ride it.
- **Direct connections at peak**: up to 3 per pod (the signal lane) at the default sizes, plus per service the
  stamper's 1 and the maintenance lane's 2 on their role holders. In steady state the count stays near the LISTEN
  figure.
- **Pooled connections**: many client positions (pods × `Maximum Pool Size`) share each database's pgbouncer pool, so
  the server sees only the pool size per database and user.

`max_connections` is a memory question before it is a count: each backend keeps about 25 to 39 MB of cached plans,
compiled functions and catalog entries. Size it, the pool sizes and the direct budget with
[Backend memory and connection sizing](../../operations/infrastructure/backend-memory#sizing-a-shared-server).

## Related

- [Configuration reference](configuration-reference.md)
- [Failure and recovery](failure-and-recovery.md)
- [App signals](app-signals.md)
- [Contributor: implementing notifications](../../../contributors/data-engines/implementing-notifications.md)

## When the doorbell rings: the empty→non-empty edge {#doorbell-empty-to-non-empty-edge}

A store-level NOTIFY fires exactly when a store call creates a stream's **first pending row** — the moment its queue transitions from empty to non-empty, judged per category (`outbox`, `inbox`, `perspective`) by the **same eligibility predicate the drain fetch uses**. Rows that pile up behind already-pending work are silent: a wake is already owed, and the drain loop's refetch will carry them. A stream whose queue drained to empty **re-arms the edge**, so the next store — seconds or weeks later — rings again.

```mermaid {caption="The doorbell fires on the queue's empty→non-empty transition; pile-ups are silent; draining to empty re-arms the edge" tests=["NotifyAfterStoreSqlTests.StoreInboxMessages_DrainedStreamThenStore_FiresNotifyAsync","NotifyAfterStoreSqlTests.StoreInboxMessages_SecondCallSameStream_DoesNotFireNotifyAsync","NotifyAfterStoreSqlTests.StoreInboxMessages_NewStream_FiresInboxNotifyToCallerAsync"]}
stateDiagram-v2
    direction LR
    Empty : Stream queue EMPTY<br/>(no drainable rows)
    Busy : Stream queue NON-EMPTY<br/>(work pending / drain in flight)

    Empty --> Busy : store inserts first pending row<br/>🔔 NOTIFY owner
    Busy --> Busy : store inserts more rows<br/>(silent — wake already owed)
    Busy --> Empty : drain fetches until an<br/>EMPTY fetch, then parks
```

This one rule serves both workload extremes with **zero configuration**:

- **Bulk throughput** — a burst of events per stream rings once (the first row), then piles silently behind the backlog. A 17k-event import across 350 streams emits ~350 notifies, not 17k.
- **Interactive latency** — a conversational stream drains to empty between hops, so every hop is a fresh edge: the owner wakes in milliseconds instead of waiting for the safety-net poll.

| Moment | Queue just before the store | Doorbell |
|---|---|---|
| First message of a new session | empty (stream doesn't exist yet) | 🔔 rings |
| Reply seconds later (previous hop drained) | empty | 🔔 rings |
| Message after 45 minutes — or a week — idle | empty | 🔔 rings |
| Burst while the consumer is mid-drain | non-empty | silent |

Three details make the rule exact rather than approximate:

1. **The probe mirrors the drain fetch.** "Pending" means *drainable now*: `processed_at IS NULL` (outbox also `published_at IS NULL`) and schedule-eligible. A retry parked with a future `scheduled_for` is invisible to the drain, so it is invisible to the probe — it can never absorb another store's doorbell.
2. **The probe is a locking read (`FOR SHARE`).** A plain read racing a concurrent completion of the stream's last pending row could see the stale "still pending" version and stay silent while the drain's final refetch predates the store's commit — a lost wakeup. The locking read serializes against the completion `UPDATE`: whichever side commits second sees the other, so exactly one wake mechanism always fires.
3. **The `perspective` doorbell is precise.** It rings only when the emit chain actually *created* work items for a previously-empty perspective queue. Event types with no perspective associations create no work — ringing for them would fire on every store, since their queue is permanently empty.

```mermaid {caption="A store into a drained hot stream wakes the pinned owner's claim loop through the real NOTIFY path — the interactive hop never waits on the safety-net poll" tests=["ClaimWorkerNotificationWakeIntegrationTests.ClaimWorker_StoreIntoDrainedHotStream_EdgeDoorbellWakesOwnerAsync","NotifyAfterStoreSqlTests.StoreInboxMessages_CompletionHeldOpenConcurrently_StoreStillWakesOwnerAsync"]}
sequenceDiagram
    autonumber
    participant P as Producer (any instance)
    participant DB as store_inbox_messages
    participant O as Pinned owner's ClaimWorker

    Note over O: idle — stream drained, poll relaxed
    P->>DB: store (stream's queue is EMPTY)
    DB->>O: 🔔 NOTIFY wh_work_i_&lt;owner&gt; (empty→non-empty edge)
    O->>DB: claim_work + drain immediately
    Note over P,O: hop latency: milliseconds, not the poll interval
```

Routing is unchanged by the edge rule: `notify_instance_owners` still targets the pinned owner's channel (Step 1) or the deterministic partition target for unpinned streams (Step 2). Any instance may produce into any stream — the queue lives in the shared database, so emptiness is a global per-stream fact, and several concurrent producers still collapse to one doorbell while work is pending. The safety-net poll remains as the crash/orphan backstop (a stranded row from a dead worker suppresses the doorbell precisely because a wake is owed to work that lease-expiry will re-offer), never as the interactive latency path.

## Doorbell debounce and drain linger

Under fan-out load, one `pg_notify` per stored message is almost entirely redundant — the
target instance is already awake and draining. The debounce collapses it to **one doorbell
per idle-to-busy edge per payload kind**, with two cooperating halves and one invariant:

- **SQL half** (`wh_notify_state` + the `notify_debounce_seconds` setting in `wh_settings`,
  default **7**, live-tunable): `claim_work` stamps a per-`(instance, payload kind)`
  watermark whenever the instance finds work. While a target's same-kind watermark is
  fresher than the window, a notify toward it is suppressed and the watermark slides — the
  suppressed store is work the linger poll will find. Firing stamps a predicted-awake
  watermark. Suppression never applies toward a non-live instance, and a non-positive
  setting disables the debounce.
- **C# half** (`Whizbang:Workers:Claim:NotifyDrainLingerSeconds`, default **8**): after
  fresh work, empty claim polls run at ~500 ms for the linger window before the
  notify-healthy elevation and adaptive backoff resume. Since #2958 this holds on a host
  with the signal bus wired too, where the wait for a wake used to be the 10 s backstop
  whatever the linger said ([the drain linger](claim-loop.md#the-drain-linger)). Repeat claims opt out (re-offer
  damping is preserved), and the doorbell-liveness accounting treats a poll-discovered edge
  inside the linger as expected-unnotified.

**The invariant: C# linger > SQL window** (8 > 7). Any suppressed doorbell's work is picked
up by a poll before the drainer slows down — the suppression self-expires first, so there
is no sleep handshake and no stranded message; the loop's next claim, a second later, remains the correctness
floor for every residual race (a target dying inside the window, topology shifts).
{verified: LostDoorbellIntegrationTests.TheDrainLinger_OutlastsTheLongestHoldBackAsync}

### When a doorbell is lost {#when-a-doorbell-is-lost}
{verified: LostDoorbellIntegrationTests.WorkStoredWhileCalm_WhoseDoorbellNeverArrives_IsClaimedWithinASecondAsync}

The linger covers a doorbell the store held back. Two things lose one outright:

- the sender dies between its commit and `ring_doorbells()`, which runs after the commit. The queued doorbell stays in
  `wh_doorbell_queue` until the next ring from any instance;
- the listening connection drops, and the gate goes on reading healthy until the keepalive (30 seconds by default)
  notices.

The work is committed both times. The claim loop does not depend on the doorbell to find it: whatever the gate says, it
claims [at least once a second](claim-loop.md#one-second-between-claims). So NOTIFY makes delivery fast, and never decides
whether it happens.

### The doorbell backs off under a flood {#the-doorbell-backs-off-under-a-flood}
{verified: NotifyDebounceCalibrationSqlTests.AFloodOfRingsAFifthOfASecondApartOrCloser_EscalatesToTheCeilingAsync, NotifyDebounceCalibrationSqlTests.AFloodedTargetThatIsDraining_IsNotRungAsync, NotifyDebounceCalibrationSqlTests.SteadyRingsAtTheBusiestMeasuredRate_StayAtTheFloorAsync, NotifyDebounceCalibrationSqlTests.ALoneRingAfterAFlood_ResetsTheRun_AndIsRungAsync, NotifyDebounceCalibrationSqlTests.TheRapidGapSetting_IsTheCalibratedValue_AndAnOperatorsOwnValueIsKeptAsync}

The window a target is suppressed for is adaptive. It sits at a 50 ms floor (`notify_debounce_floor_ms`) for a lone
ring and escalates to the ceiling (`notify_debounce_seconds`, 7 s) under a flood. The flood is measured on a **volume
axis**: a ring that follows the previous ring toward the same (instance, kind) by less than `notify_rapid_gap_ms` is
rapid, and `notify_churn_run` (5) rapid rings in a row escalate the window. A ring after a calm gap resets the run.

The gap was 100 ms, which needed more than ten rings a second sustained for half a second. Measured over 21.8 minutes
on a development fleet, the busiest target was rung about once a second (1,383 rings, mean gap 944 ms) and the median
target once every 7.7 seconds: every target sat at the floor, the run never passed 1, and the debounce backed nothing
off. Migration 1112 calibrates the gap to **200 ms**. Escalation then needs at least five rings a second sustained for
a second, five times the busiest steady rate measured. At that steady rate (about one a second, arrivals independent)
five gaps under 200 ms in a row occur about once in 5,000 rings, and a single escalation only widens the window while
the target is draining (its found-work watermark is fresh), where its [linger polls](claim-loop.md#the-drain-linger)
find the work. A lone ring stays on the floor and is rung in real time.

| Choice | Why | Verified |
|---|---|---|
| The ring backs off under a flood instead of carrying a payload or being made reliable. | A doorbell is a lossy wake with the claim poll beneath it; under a flood the target is already awake, and draining is cheaper than answering every ring. | {verified: NotifyDebounceCalibrationSqlTests.AFloodedTargetThatIsDraining_IsNotRungAsync} |
| 200 ms, from measured per-target rates. | Escalation must be rare at the busiest steady rate and certain under a burst. | {verified: NotifyDebounceCalibrationSqlTests.SteadyRingsAtTheBusiestMeasuredRate_StayAtTheFloorAsync, NotifyDebounceCalibrationSqlTests.AFloodOfRingsAFifthOfASecondApartOrCloser_EscalatesToTheCeilingAsync} |
| An operator's own value is kept. | The migration moves the default from 100 to 200 only where it is still the shipped value, once, recorded by the marker `notify_volume_axis_calibration`. | {verified: NotifyDebounceCalibrationSqlTests.TheRapidGapSetting_IsTheCalibratedValue_AndAnOperatorsOwnValueIsKeptAsync} |
| The ceiling stays below the linger (7 s < 8 s). | A suppressed ring's window ends while the target still polls, so no work is stranded. | {verified: NotifyDebounceCalibrationSqlTests.ALoneRingAfterAFlood_ResetsTheRun_AndIsRungAsync} |

Everything else is unchanged: the never-wait rule, ringing and leaving a row another writer holds, the live-target and
armed-watermark conditions for suppression, and the store's edge ring.

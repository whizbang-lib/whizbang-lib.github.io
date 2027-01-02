---
title: Work Pump — Lease & Heartbeat Semantics
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Workers
order: 4
description: >-
  How the decomposed work pump (ClaimWorker, HeartbeatWorker,
  LeaseRenewalWorker) paces polling, renews work-row leases, and refreshes
  instance heartbeats. Covers the wh_renew_held_leases and record_heartbeat SQL
  functions, the adaptive poll-interval backoff, tuning knobs, and failover
  SLAs.
tags: >-
  work-coordinator, claim-work, renew-leases, record-heartbeat, lease-renewal,
  heartbeat, polling, backoff, wal, orphan-claim
codeReferences:
  - src/Whizbang.Core/Workers/ClaimWorker.cs
  - src/Whizbang.Core/Workers/HeartbeatWorker.cs
  - src/Whizbang.Core/Workers/LeaseRenewalWorker.cs
  - src/Whizbang.Core/Workers/LeaseHandleOptions.cs
  - src/Whizbang.Core/Workers/BatchFlusher.cs
  - src/Whizbang.Data.Postgres/Migrations/029_ProcessWorkBatch.sql
  - src/Whizbang.Data.Postgres/Migrations/011_CleanupStaleInstances.sql
  - src/Whizbang.Data.Postgres/Migrations/148_ActiveStreamLeases.sql
  - src/Whizbang.Data.Postgres/Migrations/255_LeaseRenewalIsScopedToTheHolder.sql
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ActiveStreamLeaseExpirySqlTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ClaimWorkerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ClaimWorkerGateCadenceTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/HeartbeatWorkerAdaptiveCadenceTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/LeaseRenewalWorkerCapTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/BatchFlusherRetryTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimWorkSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RenewLeasesSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/HeldLeaseRenewalSqlTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/LeaseRenewalWorkerCoverageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RecordHeartbeatSqlTests.cs
---

# Work Pump — Lease & Heartbeat Semantics

:::updated
The monolithic orchestrator SQL function the work pump used to call has been **dropped** (migration `029_ProcessWorkBatch.sql` removes it at the top of the file) and decomposed into focused SQL functions, each paired with a dedicated C# worker:

| Concern | SQL function | C# worker |
|---------|--------------|-----------|
| Claiming + orphan reclaim | `claim_work` | `ClaimWorker` (the only caller of `IWorkCoordinator.ClaimWorkAsync`) |
| Instance heartbeat | `record_heartbeat` | `HeartbeatWorker` (own timer, decoupled from polling) |
| Lease renewal | `wh_renew_held_leases` (migration 255; `renew_leases` before it) | `LeaseRenewalWorker` (coalesced batch flusher) |
| Stale-instance eviction | `cleanup_stale_instances` | `record_heartbeat` only: the heartbeat's reap is the only reaper |
| Lapsed-lease safety sweep | `wh_release_lapsed_leases` (migration 1140) | `MaintenanceWorker`, every maintainer tick ([the safety sweep](/v1.0.0/fundamentals/work-coordinator/claim-loop#the-safety-sweep)) |

`WorkCoordinatorPublisherWorker` no longer exists; this page describes the shipped decomposition.
:::

This page documents three contracts that shape the work pump's write volume and failover behaviour:

1. **Work-row lease renewal** is explicit and capped — the `LeaseRenewalWorker` extends leases for in-flight work, and a per-work renewal cap surfaces hung handlers.
2. **Instance heartbeat** runs on its own timer with an adaptive cadence — slow while the session alive-lock proves liveness, fast otherwise.
3. **Poll interval** is adaptive — doubles on consecutive empty polls up to a configurable cap, with LISTEN/NOTIFY wake signals bypassing the wait entirely.

## Work-row leases

`claim_work` leases work rows to the calling instance by setting `instance_id` and `lease_expiry = NOW() + p_lease_seconds` (default **300 s**, from `ClaimWorkerOptions.LeaseSeconds`). Leases apply per row:

- `wh_outbox` / `wh_inbox` rows, keyed by `message_id`
- `wh_perspective_events` rows, keyed by `event_work_id`

A row is claimable by another instance only when it is unprocessed AND either unowned or expired — the orphan predicate used by the per-category guards inside `claim_work`:

```sql{
title: "Orphan-claim eligibility predicate"
description: "claim_work only invokes a claim_orphaned_* sub-function when at least one row in that category is unprocessed and either unowned or lease-expired."
category: "Workers"
difficulty: "ADVANCED"
tags: ["work-coordinator", "claim-work", "orphan-claim", "lease-expiry", "sql"]
}
IF EXISTS (
  SELECT 1 FROM wh_outbox
  WHERE processed_at IS NULL
    AND (instance_id IS NULL OR lease_expiry < v_now)
  LIMIT 1
) THEN
  PERFORM claim_orphaned_outbox(...);
END IF;
```

### Renewal: `wh_renew_held_leases` {#renewal}

Long-running dispatches renew their leases through `wh_renew_held_leases(p_category, p_instance_id, p_ids, p_lease_seconds DEFAULT 300)` (migration 255). It sets `lease_expiry = NOW() + p_lease_seconds` for the supplied ids in the chosen category table (`outbox`, `inbox`, or `perspective_event`) that `p_instance_id` holds and that are not yet processed, extends the stream leases of their streams that the instance is assigned, returns the ids it did **not** renew, and raises on an unknown category. A row is returned when another instance claimed it after the caller's lease lapsed, when it completed, or when the store no longer has it. {verified: HeldLeaseRenewalSqlTests.RenewHeldLeases_Inbox_AFormerHolder_DoesNotExtendTheNewHoldersLease_AndReportsTheRowAsync, HeldLeaseRenewalSqlTests.RenewHeldLeases_ARowThatIsGoneOrCompleted_IsReportedNotRenewedAsync, HeldLeaseRenewalSqlTests.RenewHeldLeases_AnUnknownCategory_IsRefusedAsync}

Before migration 255, renewal went through `renew_leases(p_category, p_ids, p_lease_seconds)`, which matched rows by id alone: a former holder could extend the lease of a row another instance had since claimed. `renew_leases` is left in the schema as it was and is not called by this release, so instances still on the previous release keep renewing during a rolling deployment.

On the C# side, dispatch workers enqueue `(category, work_id)` pairs onto `ILeaseRenewalChannel`; `LeaseRenewalWorker` coalesces them through a `BatchFlusher` (defaults: max batch 200, coalesce window 200 ms, immediate-flush threshold 100, channel capacity 5 000) and calls `IWorkCoordinator.RenewHeldLeasesAsync(category, instanceId, ids, leaseSeconds)` per category as this instance. Each id the call returns is logged at Warning (`LeaseRenewalWorker` EventId 6); a handler still running on that row keeps running. {verified: LeaseRenewalWorkerCoverageTests.FlushBatchAsync_RowsTheRenewalDidNotCover_AreLoggedAsync} See [held lease renewal](../../fundamentals/work-coordinator/batched-flushers.md#held-lease-renewal) for what the other callers do with the ids returned. A renewal flush that fails is retried in place with the same batch (`FlushRetryBackoffMs`, default 250 ms, doubling per attempt up to `FlushRetryMaxBackoffMs`, default 5000 ms) and dropped only after `MaxFlushAttempts` consecutive failures (default 5), logged at Error. A dropped renewal batch is not silent loss: the rows it covered keep their current `lease_expiry`, lapse, and are re-offered by `claim_orphaned_*`, which is the consequence the Error names. {verified: BatchFlusherRetryTests.FlushFailsOnce_RetriesTheSameBatchAndDeliversItAsync, BatchFlusherRetryTests.FlushAlwaysFails_DropsAfterMaxAttemptsAndNamesTheConsequenceAsync}

### The renewal cap

Every dispatch holds a `LeaseHandle` whose token cancels at `lease_expiry − LeaseGraceSeconds` (default **30 s** of grace). `LeaseRenewalWorker` consults the handle before each DB renewal:

- `TryExtendDeadline` succeeds → the id is included in the `wh_renew_held_leases` call.
- The handle has hit `MaxRenewalsPerWork` (default **6**) or is disposed → the id is *skipped*. The DB lease expires naturally, `claim_orphaned_*` re-issues the row with a bumped `attempts` count, and the hung handler surfaces through the standard failure path instead of being silently renewed forever.

At the default 300 s lease and 6 renewals, a single dispatch gets up to ~30 minutes of extension budget.

### Failover SLA

Cross-instance orphan claims gate on `lease_expiry < NOW()`. When an instance dies, its rows become claimable at their last-renewed expiry — worst case `LeaseSeconds` (default 300 s) after the final renewal. Instance death is additionally detected by heartbeat staleness (below), which releases all of a dead instance's leases at once.

## Stream leases {#stream-leases}

{verified: ActiveStreamLeaseExpirySqlTests.ClaimOrphanedInbox_LeasesTheStream_WithTheRowLeaseExpiryAsync, ActiveStreamLeaseExpirySqlTests.ClaimOrphanedInbox_RenewsTheStreamLease_WhenTheOwnerClaimsAgainAsync, ActiveStreamLeaseExpirySqlTests.ClaimOrphanedInbox_Steal_NeverTakesAStreamALiveSiblingOwns_EvenWithNoRowLeasedAsync, ActiveStreamLeaseExpirySqlTests.ClaimOrphanedOutbox_LeasesTheStream_WithTheRowLeaseExpiryAsync, ActiveStreamLeaseExpirySqlTests.ClaimOrphanedPerspectiveEvents_LeasesTheStream_WithTheRowLeaseExpiryAsync, ActiveStreamLeaseExpirySqlTests.RenewLeases_ExtendsTheStreamLease_ForTheOwnersStreamsAsync}

Row leases decide who may process a row. Stream leases decide who may take *any* row of a stream. `wh_active_streams` pins a stream to the instance that first claims it (`assigned_instance_id`) and records a `lease_expiry` of its own, and the ownership guards inside `claim_orphaned_inbox`, `claim_orphaned_outbox`, and `claim_orphaned_perspective_events` treat a stream as owned only while that lease is live (`lease_expiry > now`) and the owner is still registered in `wh_service_instances`.

The three acquisition functions write the stream lease from the row lease they grant (migration `148_ActiveStreamLeases.sql`):

- The pin carries `lease_expiry`, so a stream is leased the moment its first row is.
- A claim by the current owner renews the stream lease with the row leases.
- On conflict the lease follows the assignment: a stream whose owner is gone from `wh_service_instances` moves to the claimant with a fresh lease, and a stream a live owner holds keeps both its owner and its lease.
- `wh_renew_held_leases` extends the stream lease alongside the row leases it renews, for the streams the renewing instance is assigned, so a long handler keeps the whole stream and not only the row it is on. {verified: HeldLeaseRenewalSqlTests.RenewHeldLeases_Inbox_TheHolder_RenewsTheRowAndItsStreamAsync, HeldLeaseRenewalSqlTests.RenewHeldLeases_Outbox_TheHolder_RenewsTheRowAndItsStreamAsync, HeldLeaseRenewalSqlTests.RenewHeldLeases_PerspectiveEvent_TheHolder_RenewsTheRowAndItsStreamAsync}

What this closes: without a writer for the stream lease, the guards could never be satisfied, so an idle instance stealing orphaned work could take a stream's next row between two rows of a live sibling, which is the one interleaving the stream pin exists to prevent. A steal now skips any stream a live sibling holds, even when none of that stream's rows is leased at that instant, and takes only streams no live instance holds.

## Instance heartbeat

`HeartbeatWorker` calls `record_heartbeat` on its own timer, independent of the polling cadence. `record_heartbeat` is a plain UPSERT into `wh_service_instances` — it unconditionally updates `last_heartbeat_at = NOW()` — plus an opportunistic stale-peer sweep:

```sql{
title: "Opportunistic stale-peer cleanup inside record_heartbeat"
description: "record_heartbeat UPSERTs the caller's row, then runs cleanup_stale_instances only when a cheap indexed EXISTS probe finds a peer whose heartbeat is older than the 30 s stale cutoff."
category: "Workers"
difficulty: "ADVANCED"
tags: ["work-coordinator", "heartbeat", "record-heartbeat", "cleanup-stale-instances", "sql"]
}
v_stale_cutoff           := NOW() - INTERVAL '30 seconds';
v_definitive_dead_cutoff := NOW() - INTERVAL '5 minutes';

-- UPSERT own row, then:
IF EXISTS (
  SELECT 1 FROM wh_service_instances
  WHERE last_heartbeat_at < v_stale_cutoff
    AND instance_id != p_instance_id
  LIMIT 1
) THEN
  PERFORM cleanup_stale_instances(v_stale_cutoff, v_definitive_dead_cutoff);
END IF;
```

`cleanup_stale_instances(p_stale_cutoff, p_definitive_dead_cutoff DEFAULT NULL)` deletes stale rows and releases all their leased work (`instance_id = NULL, lease_expiry = NULL` across `wh_outbox`, `wh_inbox`, and `wh_perspective_events`, plus `assigned_instance_id = NULL` on `wh_active_streams`). Two guards refine the staleness decision:

- **Alive-lock guard**: a row whose session-level advisory alive-lock (migration 055) is still held in `pg_locks` is *not* deleted, even past the stale cutoff — the lock is the primary liveness signal under the adaptive heartbeat cadence.
- **Definitive-dead bypass**: a heartbeat older than `p_definitive_dead_cutoff` (5 minutes on the `record_heartbeat` path) bypasses the alive-lock guard. This covers OOM-killed pods on half-open TCP, where the server-side session can hold the advisory lock until OS keepalive fires (~2 h default on Linux).

### Adaptive cadence

`HeartbeatWorkerOptions` controls the timer:

| Option | Default | Meaning |
|--------|---------|---------|
| `IntervalSeconds` | 30 | Fast cadence — used when the alive-lock is not held (or `LivenessSourceMode = HeartbeatTableOnly`) |
| `SlowIntervalSeconds` | 60 | Slow cadence — used while the session alive-lock is held (lock proves liveness; the table write is a fallback) |
| `LivenessSourceMode` | `AdvisoryLockWhenAvailable` | Set `HeartbeatTableOnly` to force the fast cadence regardless of lock state |
| `Enabled` | `true` | Killswitch — disabling lets peers flag this instance stale, useful for graceful drain |

A legacy `register_instance_heartbeat` function (migration 010) still exists with a 10-second freshness guard on its UPDATE path, but the shipped coordinator path (`IWorkCoordinator.RecordHeartbeatAsync`) calls `record_heartbeat`.

## Adaptive poll interval

`ClaimWorker` is the only place that calls `IWorkCoordinator.ClaimWorkAsync`. Locally-produced work bypasses the poll timer altogether: `INewWorkSignal.OnNewWorkAvailable`, `IInboxChannelWriter.OnNewInboxWorkAvailable`, LISTEN/NOTIFY signals (`Outbox`, `Inbox`, `OrphanRedistribute`), and NOTIFY-gate availability transitions all raise `RequestImmediatePoll()`, releasing the internal wake semaphore so the next tick fires immediately.

The periodic tick exists to cover:

- Work whose owning instance is unknown to `notify_instance_owners` (no routed NOTIFY is emitted for unclaimed streams).
- Orphan claim and lease-expiry enforcement.
- Scheduled / deferred promotion.
- Anything missed while LISTEN/NOTIFY is unhealthy.

### The backoff

When a poll returns no work (or errors), `_consecutiveEmptyPolls` is incremented. The wait doubles starting at the *second* consecutive empty poll, up to a cap:

```
wait = min(base << min(emptyPolls - 1, 10), PollingMaxIntervalMilliseconds)
```

| Consecutive empty polls | Wait (ms, base = 250, max = 10 000) |
|-------------------------|--------------------------------------|
| 0 (work found this tick) | 250 |
| 1 | 250 |
| 2 | 500 |
| 3 | 1000 |
| 4 | 2000 |
| 7 and above | **10 000** (capped) |

Any non-empty batch resets `_consecutiveEmptyPolls` to zero, so the first wait after activity is the base interval again.

### NOTIFY-gate interaction

The `INotifySignalingGate` modulates the baseline:

- **Gate unavailable** (LISTEN/NOTIFY broken): the loop pins to the tight `PollingIntervalMilliseconds` base — backoff is suspended so a listener outage never silently stretches claim latency.
- **Gate healthy + `NotifyHealthyPollingIntervalMilliseconds` set** (default **1 000 ms**): the loop claims at least this often, and the interval does not grow while it finds nothing ([one second between claims](../../fundamentals/work-coordinator/claim-loop.md#one-second-between-claims)). Only failed claims back off. `null` sets no interval and restores the adaptive backoff.
- **Gate healthy + `EnableSafetyNetPoll = false`**: pure NOTIFY-only mode, which gives up the one-second guarantee. Without the signal bus the loop sleeps indefinitely until an actual signal arrives. The safety net re-engages automatically the moment the gate flips unavailable.

### Wake-signal interruption

`RequestImmediatePoll()` works regardless of the current backoff depth — it releases the semaphore and the wait returns immediately. The adaptive path only affects the *timeout* on the wait, not its *interruptibility*.

There are two waits, and they answer to different signals. After a repeat claim or an empty poll with the gate healthy, the loop first takes a **spacing nap** (a plain delay up to the adaptive interval) and only then parks on the semaphore wait. A new-work signal (`SignalNewWork`, the doorbell rung when a strategy persists rows) cancels the nap so a genuinely new row never sits it out. A completion-feedback wake (`RequestImmediatePoll` from the flush workers) deliberately does **not**: it can only release the semaphore, so a burst of completions cannot turn the nap into a tight loop. A **gate transition** in either direction is treated like new work, not like feedback: it cancels the nap and releases the semaphore, because the whole point of the transition wake is that work may have accumulated while NOTIFY was down, and a nap taken before the outage is not a reason to wait it out afterwards.

```csharp{title="Which signals interrupt which wait" description="New-work signals and gate transitions cancel the spacing nap and release the semaphore; completion-feedback wakes only release the semaphore, so they cannot turn the nap into a tight loop." category="Architecture" difficulty="ADVANCED" tags=["Workers", "ClaimWorker", "Polling", "Notify"] tests=["ClaimWorkerGateCadenceTests.GateFlipsToAvailable_TriggersImmediatePollAsync"]}
// ClaimWorker
public void SignalNewWork() {            // new rows: doorbell + interrupt everything
  Volatile.Write(ref _doorbellSinceLastClaim, 1);
  _wakeNow();
}

public void RequestImmediatePoll() {     // completion feedback: semaphore only, the nap stands
  if (_wake.CurrentCount == 0) { _wake.Release(); }
}

private void _onGateAvailabilityChanged(bool nowAvailable) {
  // ... catch-up bookkeeping ...
  _wakeNow();                            // outage edge: interrupt the nap too
}

private void _wakeNow() {                // release the semaphore AND cancel a nap in progress
  RequestImmediatePoll();
  Volatile.Read(ref _napCts)?.Cancel();
}
```

### Tuning knobs (`ClaimWorkerOptions`)

| Option | Default | Notes |
|--------|---------|-------|
| `PollingIntervalMilliseconds` | 250 | Tight base cadence (used when NOTIFY is unhealthy) |
| `PollingMaxIntervalMilliseconds` | 10 000 | Backoff cap. Set ≤ the base interval to disable backoff entirely (kill-switch) |
| `NotifyHealthyPollingIntervalMilliseconds` | 1 000 | The longest pause between claims while nothing wakes the loop; `null` restores the adaptive backoff |
| `EnableSafetyNetPoll` | `true` | `false` = pure NOTIFY-only when the gate is healthy |
| `MaxStreamsPerBatch` | 1000 | Cap on rows per `claim_work` call; filling it triggers the drain-mode `whizbang.has_more` re-poll hint |
| `LeaseSeconds` | 300 | Lease duration applied to claimed work |
| `PartitionCount` | 10 000 | Modulo partition count |
| `Enabled` | `true` | Killswitch for the claim loop |

## Tests

- **ClaimWorker**: `ClaimWorkerTests.cs` — initial heartbeat before first claim, wake-signal bypass, killswitch, schema gate, drain-channel distribution.
- **Gate cadence + backoff**: `ClaimWorkerGateCadenceTests.cs` — backoff stretches to max when healthy, pins to base when unavailable, relaxed-baseline override, NOTIFY-only mode, reconnect/startup catch-up.
- **Heartbeat cadence**: `HeartbeatWorkerAdaptiveCadenceTests.cs` — fast/slow cadence selection across lock states and `LivenessSourceMode`.
- **Renewal cap**: `LeaseRenewalWorkerCapTests.cs` — renewal bumps handle count, cap stops DB renewals, disposed handles skipped, null-registry fallback.
- **SQL**: `ClaimWorkSqlTests.cs`, `RenewLeasesSqlTests.cs`, `RecordHeartbeatSqlTests.cs` — function existence and lease/heartbeat effects against a live Postgres.

## See also

- [Stream locking](../../fundamentals/perspectives/stream-locking)
- [Perspective worker](perspective-worker)
- [Work coordination overview](../../messaging)

---
title: Lock Operations
pageType: guide
audience: [consumer]
status: current
version: 1.0.0
category: Operations
order: 1
description: >-
  Running named locks: the events every fault publishes and the opt-in ones, observers and lost-lock handlers, the
  reaper maintenance step, the operator API (list, explain, force-release, cancel), metrics, failover handling and the
  alert rules to set.
tags: >-
  locks, operations, events, reaper, maintenance, operator, ilockadmin, force-release, metrics, failover, alerts,
  observability
codeReferences:
  - src/Whizbang.Core/Locks/LockServices.cs
  - src/Whizbang.Core/Locks/LockEvents.cs
  - src/Whizbang.Core/Locks/Locks.cs
  - src/Whizbang.Core/Locks/NamedLocks.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeLocks.cs
  - src/Whizbang.Hosting.AspNet/LockEndpoints.cs
  - src/Whizbang.Data.Postgres/OperatingMode/PgOperatingStateStore.NamedLocks.cs
  - src/Whizbang.Data.Postgres/Migrations/882_NamedLocksAreAcquiredWaitedForAndReaped.sql
  - src/Whizbang.Data.Postgres/Migrations/1414_AHoldingIsJudgedByOneRule.sql
  - src/Whizbang.Data.Postgres/Migrations/1415_APendingRowIsFoundByItsPositionNotItsHostsClock.sql
testReferences:
  - tests/Whizbang.Core.Tests/Locks/LockSupportTests.cs
  - tests/Whizbang.Core.Tests/Locks/NamedLocksTests.cs
  - src/Whizbang.Testing/Contracts/LockStoreContractTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Locks/PgNamedLockSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Locks/PgNamedLockCarrierIndexTests.cs
  - tests/Whizbang.Hosting.AspNet.Component.Tests/LockEndpointsTests.cs
---

# Lock Operations

What [named locks](../../fundamentals/locks/named-locks) report while they run, how they clean up after holders that
never finish, and the controls an operator has.

## Events {#events}

Every lock event names its lock, scope and key, and is appended to the key's own stream
(`LockEventStreams.For(lock, scope, key)`), so one key's history reads in order.

| Event | Published | When |
|---|---|---|
| `LockRequestRefused` | always | A request was refused: contended, timed out, canceled, a deadlock's victim, or a fenced step whose holding is gone. The command's refusal. |
| `LockExpired` | always | A holding's lease ran out and no live work carried its grant. |
| `LockLost` | always | An operation or session lost a holding it did not release: `expired`, `holder_dead`, `stuck_waiter`, `deadlock_victim`, `forced`. |
| `LockDeadlockDetected` | always | A wait-for cycle was broken; names the cycle and the victim. |
| `LockStoreFailedOver` | always | The lock store's database failed over; names the suspect holdings. |
| `LockForceReleased` | always | An operator released a holding (audited: who and why). |
| `LockAcquired` | `PublishAcquired` | A key was acquired (not on re-entry). |
| `LockReleased` | `PublishReleased` | A holding was released by its ending. |
| `LockWaitStarted` | `PublishWaitStarted` | A request began to wait, locally or parked. |

{verified: NamedLocksTests.Events_Vacancies_PublishExpiredAndLost_ButNotARenewalAsync, LockAdministrationTests.ForceRelease_IsAudited_AndTellsTheHolder_AndRequiresWhoAndWhyAsync}

**Why the success events are opt-in.** A busy operation acquires and releases on every step; publishing both would
double its write volume to record what the holdings table already shows. Faults are always published because each one
is something an application or an operator must react to.

Publishing is best effort: a failure is logged and never fails the acquire, release or sweep that raised the event.

### Reacting in process

- `ILockEventObserver` sees every lock event.
- `ILockLostHandler` (or the typed base `LockLostHandler<TLock>`) is told when its lock's holding is lost; register it
  with `services.AddLockLostHandler<THandler>()`. A plain operation decides itself what a loss means (retry with a new
  operation id, or report it); a session holder also sees its handle's `Lost` token fire.

```csharp{
title: "React when an activation loses its lock"
description: "A typed lost-lock handler for one lock, registered with AddLockLostHandler."
framework: "NET10"
category: "Observability"
difficulty: "INTERMEDIATE"
tags: ["locks", "lock-lost", "handler", "events"]
tests=["LockAdministrationTests.Sink_TellsObserversAndTheLocksLostHandlers_ThenPublishesThroughTheDispatcherAsync"]
}
public sealed class ActivationLockLost(IDispatcher dispatcher) : LockLostHandler<FamilyActivationLock> {
  public override async ValueTask OnLockLostAsync(LockLost lost, CancellationToken cancellationToken) {
    if (lost.OperationId is { } activation) {
      await dispatcher.SendAsync(new ReviewActivation(activation, lost.Reason));
    }
  }
}

services.AddLockLostHandler<ActivationLockLost>();
```

## The reaper {#the-reaper}

The maintenance step `named-locks` runs on the maintainer's cycle (one instance at a time). Each part runs on its own;
one failing never stops the others.

1. **Failover check** (see [failover](#failover)).
2. **Reap**, each part bounded by `ReapBatch`: holdings whose lease ran out, session holdings whose instance died,
   hand-offs never picked up, and waits past their deadline (a parked command is dropped and refused). Each freed key
   is handed to its waiters, and local waiters everywhere are woken. The reaper picks its candidates by their lease and
   their instance, which only selects; it then judges each candidate by the
   [one standing rule](../../fundamentals/locks/named-locks#one-standing-rule) the fence and the renewals also ask. A
   holding the rule calls `carried` (its lease ran out, but live work still carries its grant) is renewed and reported
   as `renewed`; one it calls `expired` or `holder_dead` is vacated with that reason. So the reaper never vacates a
   holding the fence would pass, and the fence never refuses one the reaper would renew
   ([passive renewal](../../fundamentals/locks/named-locks#leases-and-passive-renewal)).
3. **Deadlock scan**: up to `DeadlockScanLimit` cycles found and broken (see
   [deadlock](../../fundamentals/locks/waiting#deadlock)).
4. **Purge**: history rows older than `HistoryRetention`, and key rows nothing holds or waits on. Tokens come from a
   sequence, so a purge never lets one repeat.

The reaper never waits on a key another transaction holds: it skips it for the next sweep.

**The carried check depends on two indexes.** It finds pending inbox and outbox rows that carry a grant through
`idx_inbox_lock_carriers` and `idx_outbox_lock_carriers`, which the `framework-index-build` maintenance step builds
concurrently after the migrations ([indexes built after the migrations](../infrastructure/migrations#indexes-built-after-the-migrations)).
Until both are valid, and for a holding granted before migration 1415, the check keeps its earlier time bound, which can
miss a row written by a host whose clock runs behind the database's. After an upgrade, check that both indexes are
built and valid.
{verified: PgNamedLockSqlTests.TheFenceAndTheReaper_JudgeAnExpiredButCarriedHoldingAlike_InEitherOrderAsync, PgNamedLockCarrierIndexTests.WithoutTheCarrierIndexes_OrForAHoldingGrantedBeforeThePositions_TheProbeKeepsItsTimeBoundAsync}

{verified: LockAdministrationTests.MaintenanceStep_Reaps_ScansForDeadlocks_PurgesAndChecksFailover_EachPartOnItsOwnAsync, LockStoreContractTests.TheReaper_ExpiresAHolding_OrRenewsOneLiveWorkCarriesAsync, LockStoreContractTests.Purge_DeletesOldHistoryAndIdleKeys_AndTokensNeverRepeatAsync}

## Operator API {#operator-api}

`ILockAdmin` is the operator's surface: an injectable service, over the `wh_lock_*` SQL functions on Postgres. Every
mutation records who and why in `wh_lock_history`. For a read-only HTTP view, an ASP.NET Core host maps
`MapWhizbangLocks()` (from `Whizbang.Hosting.AspNet`): `GET /whizbang/locks` answers every holding (with its key's waiter
count and oldest waiter) and every waiter, and `?lock=<name>` narrows both to one lock. It is opt-in, exempt from the
availability gate like the other status endpoints, and names operations, instances and keys, so map it behind the
authorization your application chooses. Releasing and canceling are not on HTTP; they stay on `ILockAdmin`.

{verified: LockEndpointsTests.LocksEndpoint_ReturnsHoldingsAndWaiters_AndNarrowsToOneLockAsync}

```csharp{
title: "Mapping the read-only lock view"
description: "GET /whizbang/locks behind the application's own authorization policy."
framework: "NET10"
category: "Operations"
difficulty: "BEGINNER"
tags: ["locks", "operations", "endpoint"]
tests: ["LockEndpointsTests.LocksEndpoint_ReturnsHoldingsAndWaiters_AndNarrowsToOneLockAsync"]
}
app.MapWhizbangLocks().RequireAuthorization("operators");
```

| Member | Does |
|---|---|
| `ListHoldingsAsync(lockName)` | Every holding (of one lock, or all) with its key's waiter count and oldest waiter. |
| `ListWaitersAsync(filter)` | The waiters a filter (lock, scope, key, operation) matches, in request order. |
| `ExplainAsync(lock, scope, key)` | One key's holdings, queue, and who waits for whom. |
| `ForceReleaseAsync(token, actor, reason)` | Releases a holding and hands its key on; publishes `LockForceReleased` and `LockLost`. |
| `ForceReleaseOperationAsync(operationId, actor, reason)` | The same for every holding of an operation. |
| `CancelWaitAsync(operationId, actor, reason)` | Cancels an operation's waits; parked commands are refused with `lock-canceled`. |

{verified: LockAdministrationTests.Lists_Holdings_WithTheirWaiters_AndExplainsAKeyWithItsWaitForEdgesAsync, LockAdministrationTests.CancelWait_CancelsAnOperationsWaits_AndRequiresWhoAndWhyAsync}

The operating mode keeps its say over its own holdings: force-releasing the operating mode's holding of a capability
that still resolves to `Hold` is refused with `InvalidOperationException` (change the operating mode instead), as
described under [force-release](../operating-mode/app-hooks#force-release).

SQL works too: `wh_lock_holdings_list(lock, scope, key, operation)` and `wh_lock_waiters_list(...)` read, and
`wh_lock_assert(token)` fences a write.

## Metrics {#metrics}

The meter `Whizbang.Locks` publishes counters tagged by lock name and reason only, never by key or tenant (so their
cardinality is bounded by the number of locks):

| Metric | Counts |
|---|---|
| `whizbang.locks.expired` | Holdings vacated because their lease ran out. |
| `whizbang.locks.lost` | Holdings lost without their holder releasing them, by reason. |
| `whizbang.locks.deadlocks` | Deadlocks found and broken by the scan. |
| `whizbang.locks.waiters_reaped` | Waits that ended without a grant, by reason. |
| `whizbang.locks.failovers` | Lock store failovers detected. |

The operating mode's gauges `whizbang.locks.waiters` and `whizbang.locks.waiters.oldest_age` count parked messages.

## Failover {#failover}

All lease and deadline arithmetic is the database's own clock, so process clocks never decide who holds a key. A
database failover is checked on every maintenance cycle: the store compares the database's timeline with the one it
recorded. On a change it:

1. advances the token sequence by `FailoverTokenGap`, so no token from a tail the old primary handed out can repeat;
2. marks holdings acquired within `FailoverSuspectWindow` before the check as failover suspects;
3. publishes `LockStoreFailedOver` with the suspect tokens.

{verified: LockStoreContractTests.Failover_TheFirstCheckRecords_ASameTimelineIsNothing_AndANewOneMarksRecentGrantsAsync}

**The guarantee is exact only with synchronous replication.** With asynchronous replication a holding granted just
before a failover can vanish with the lost tail, and a second operation can then be granted the same key. The token gap
and the suspect marking make that visible and keep fencing sound; they cannot undo it. Run the lock store on a
synchronously replicated database where a double grant would be harmful.

## Alert rules {#alert-rules}

| Fault | What happens | Event | Metric | Suggested alert |
|---|---|---|---|---|
| Deadlock | The victim is refused and its cycle holdings released; the others proceed | `LockDeadlockDetected`, `LockLost` | `whizbang.locks.deadlocks` | any in 15 minutes |
| Lease expires while the holder still works | Vacated (unless live work carries it); the holder's fenced steps and fenced writes fail; its ending finds nothing to release | `LockExpired`, `LockLost` | `whizbang.locks.expired` | expired above 0 |
| Holder process dies (operation) | Nothing: the operation continues on other instances; its ending or its lease frees the key | none | none | held age above twice the lease |
| Holder process dies (session) | Void as soon as the instance is evicted or unregistered, else at its lease end | `LockLost` (`holder_dead`) | `whizbang.locks.lost` | per lock |
| Database failover | Token gap, suspect marking | `LockStoreFailedOver` | `whizbang.locks.failovers` | any |
| Lost connection (session) | Renewals retried; `Lost` fires at the local deadline | `LockLost` | `whizbang.locks.lost` | per lock |
| Stuck waiter | Reaped; the next waiter is granted; a parked command past its deadline is refused | `LockRequestRefused` | `whizbang.locks.waiters_reaped` | rising per lock |
| Contention | Refused or waits, per [contention](../../fundamentals/locks/named-locks#contention) | `LockRequestRefused` | none | refusal rate per lock |
| Definition changed with holdings live | Applies at once; old holdings keep their rules; reported at start | none | none | review the startup report |
| Lock store unreachable | Acquire fails as a database fault: the inbox retries per its policy, local dispatch throws; no lock is assumed | none | none | existing database alerts |

## Related {#related}

- [Named locks](../../fundamentals/locks/named-locks)
- [Waiting and deadlocks](../../fundamentals/locks/waiting)
- [Session locks](../../fundamentals/locks/session-locks)

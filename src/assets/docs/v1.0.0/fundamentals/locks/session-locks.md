---
title: Session Locks
pageType: concept
audience: [consumer]
status: current
version: 1.0.0
category: Core Concepts
order: 3
description: >-
  A session lock is held by a running process for as long as it keeps the lock alive: a maintenance step, a background
  worker, a long batch. Its handle renews itself, reports loss before a successor can be granted, and releases on
  dispose; the holding dies with its instance.
tags: 'locks, session, keepalive, lease, lost, instance, eviction, background-work'
codeReferences:
  - src/Whizbang.Core/Locks/NamedLocks.cs
  - src/Whizbang.Core/Locks/LockDefinitions.cs
  - src/Whizbang.Data.Postgres/Migrations/882_NamedLocksAreAcquiredWaitedForAndReaped.sql
testReferences:
  - tests/Whizbang.Core.Tests/Locks/NamedLocksTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Locks/PgNamedLockSqlTests.cs
  - src/Whizbang.Testing/Contracts/LockStoreContractTests.cs
---

# Session Locks

Some work is owned by a running process rather than by a message flow: a maintenance step, a background worker, a long
batch, an administrative tool. A **session lock** is held by that process for exactly as long as it keeps the holding
alive, and drops when it stops.

```csharp{
title: "Hold a session lock while a process does its work"
description: "The handle renews itself; Lost fires when the holding can no longer be trusted; disposing releases it."
framework: "NET10"
category: "Core Concepts"
difficulty: "INTERMEDIATE"
tags: ["locks", "session", "keepalive", "background-work"]
tests=["NamedLocksTests.Session_IsHeld_RenewedOnItsTimer_AndReleasedOnDisposeAsync"]
}
[LockDefinition("tenant-rollup", Kind = LockKind.Session, Order = 40, Lease = "00:00:30")]
public sealed partial class TenantRollupLock;

public sealed class RollupWorker(ILocks locks, IRollups rollups) {
  public async Task RunAsync(string tenantId, CancellationToken cancellationToken) {
    await using var held = await locks.AcquireSessionAsync<TenantRollupLock>(tenantId, cancellationToken: cancellationToken);
    using var both = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken, held.Lost);
    await rollups.RollUpAsync(tenantId, held.Token, both.Token);
  }
}
```

- `held.Token` is the [fencing token](named-locks#fencing).
- `held.Lost` fires the moment the holding is lost: stop the work.
- Disposing the handle releases the holding at once and hands the key to its waiters.

## Keepalive {#keepalive}

The handle renews the holding on a timer at a third of the lease, on the process's monotonic clock, and keeps a
**local deadline**: the last confirmed renewal plus the lease, less a sixth of it for safety.

- A renewal that fails transiently (a connection error) is retried on the next tick; only the local deadline gives up.
- A renewal the store refuses (the holding lapsed, was forced, or its instance was declared dead) fires `Lost` at once.
- When the local deadline passes without a confirmed renewal, `Lost` fires **before** the database could grant the key
  to anyone else (the database waits the full lease), so the holder stops before a successor starts.
- After a loss the handle never silently re-acquires.

{verified: NamedLocksTests.Session_ARefusedRenewal_FiresLostAsync, NamedLocksTests.Session_FailingRenewals_KeepTrying_UntilTheLocalDeadline_ThenLostFiresAsync}

## Liveness

A session holding is valid while its lease is unexpired **and** its instance is registered and not evicted: the same
rule duties use. An instance that is evicted or unregistered voids its session holdings at once, without waiting for
the lease, and the next acquire or the reaper takes the key over (reason `holder_dead`). "Session" means the holder's
liveness, not a database session, so it works behind a transaction pooler.

{verified: PgNamedLockSqlTests.ASessionHolding_IsVoidAsSoonAsItsInstanceIsEvicted_AndTakenOverAsync, LockStoreContractTests.Session_AHoldingIsVoidAsSoonAsItsInstanceIsEvicted_AndTakenOverAsync}

## Only through the explicit API

Session locks are taken only with `AcquireSessionAsync`, whose type parameter must be an `ISessionLock` (the generator
makes a session lock one), so passing an operation-bound lock does not compile. A `[TakesLock<T>]` naming a session lock
does not build ([WHIZ187](../../operations/diagnostics/whiz187)). A session request can [wait](waiting) like any other.

## Related {#related}

- [Named locks](named-locks)
- [Waiting and deadlocks](waiting)

---
title: Saga Locks
pageType: concept
audience: [consumer]
status: current
version: 1.0.0
category: Core Concepts
order: 4
description: >-
  Locks held by a saga: lifetime locks taken before the run starts and released when its ending is decided, step-range
  locks from one hook through another, renewal by the saga watchdog, and what a run does when another holder takes its
  lock.
tags: 'locks, sagas, lifetime, step-range, watchdog, rollback, holds-lock'
codeReferences:
  - src/Whizbang.Core/Locks/SagaLocks.cs
  - src/Whizbang.Core/Locks/NamedLocks.Sagas.cs
  - src/Whizbang.Sagas/Services/BaseSagaService.Locks.cs
  - src/Whizbang.Generators/LockDiscoveryGenerator.cs
  - src/Whizbang.Data.Postgres/Migrations/1414_AHoldingIsJudgedByOneRule.sql
testReferences:
  - tests/Whizbang.Sagas.Tests/SagaLockTests.cs
  - src/Whizbang.Testing/Contracts/LockStoreContractTests.cs
  - tests/Whizbang.Generators.Tests/Locks/LockDiscoveryGeneratorTests.cs
---

# Saga Locks

A saga declares the locks it holds with `[HoldsLock<TLock>]`, next to its `[Saga]`. The lock generator registers them
under the saga's name, and `BaseSagaService` takes and gives them back at the right points of the run. The run's id is
the operation for every lock it holds, so a redelivered initiation or hook re-enters what the run already holds, and the
[order rule](waiting#prevention-by-order) applies across the whole run.

## Lifetime locks {#lifetime-locks}

```csharp{
title: "A saga holding a semaphore permit and a shared catalog lock for its whole life"
description: "The locks are taken all or nothing before the run's initiation event and released when its ending is decided."
framework: "NET10"
category: "Sagas"
difficulty: "ADVANCED"
tags: ["locks", "sagas", "holds-lock"]
tests: ["SagaLockTests.Initiate_TakesTheLifetimeLocks_AsTheRun_KeyedByTheEntityAsync", "SagaLockTests.Complete_ReleasesTheRunsLocks_SoTheNextRunOnTheEntityStartsAsync"]
}
[Saga("BulkImport")]
[HoldsLock<BulkImportSlots>(Key = SagaLockKey.Scope)]                    // a semaphore permit per tenant
[HoldsLock<CatalogLock>(Mode = LockMode.Shared)]                         // keyed by the saga's entity (the default)
public partial class BulkImportSaga;
```

{verified: SagaLockTests.Initiate_EntityHeldByAnotherRun_IsRefused_BeforeAnythingIsPublishedAsync}

- **Key**: `SagaLockKey.EntityId` (the default: one run per entity at a time), `SagaLockKey.SagaId` (the run itself) or
  `SagaLockKey.Scope` (one key per tenant). A key known only after loading state is taken with
  [`ILocks`](named-locks#the-explicit-api), with the saga id as the operation.
- **Taken** by `InitiateSagaAsync` (and `StartOverAsync` for the new run) before the initiation event is published, in
  one all-or-nothing call. On contention the initiation is refused with `LockContendedException`, which the initiating
  receptor ends as any [command refusal](named-locks#contention), and nothing of the run is published. When every one of
  the saga's lifetime locks resolves to `Wait`, the initiation waits instead, up to its `WaitTimeout`.
- **Given back** if the start fails after taking them; a re-entered holding stays with the run.
- **Released** once the run's ending is decided: completed, failed, canceled or abandoned. A release that fails is logged
  (`Could not release the locks of ...`) and does not fail the ending; the holdings' leases then run out, since no tick
  renews a final run, and the reaper frees them.

## Step-range locks {#step-range-locks}

```csharp{
title: "A lock held from one hook through a later one"
description: "Taken before the Restructure hook's started event; released when Reindex completes, or when any hook fails."
framework: "NET10"
category: "Sagas"
difficulty: "ADVANCED"
tags: ["locks", "sagas", "holds-lock", "hooks"]
tests: ["SagaLockTests.StepRange_IsTakenBeforeItsFirstHook_AndGivenBackWhenItsLastHookCompletesAsync"]
}
[Saga("CatalogRebuild")]
[HoldsLock<CatalogLock>(FromStep = "Restructure", ThroughStep = "Reindex")]
public partial class CatalogRebuildSaga;
```

{verified: SagaLockTests.StepRange_AHookInItFails_GivesTheRangeBack_AndTheFailurePropagatesAsync}

Steps are the saga's hooks (`TryRunHookAsync`). The range's lock is taken before the `FromStep` hook's started event and
released after the `ThroughStep` hook's completed event. A hook that fails releases every step range at once (the range
ended), and its failure propagates as before. Both names are set or neither: a range with only one is
[WHIZ192](../../operations/diagnostics/whiz192).

Hook names are strings the run passes at run time, so the build cannot check that a step exists. It does check the
order: a range's lock must have a higher `Order` than every lifetime lock, and than a range that ends at the hook where
it starts ([WHIZ193](../../operations/diagnostics/whiz193)); otherwise the run-time order rule would refuse it every time.

## Watchdog {#watchdog}

{verified: SagaLockTests.Watchdog_ProgressRenewsTheRunsLocks_AndNoProgressDoesNotAsync, LockStoreContractTests.AnExpiredHolding_LiveWorkCarries_IsRenewedByItsHolder_AsTheReaperWouldAsync}

The saga's completion watchdog looks after its lifetime locks on every tick:

- A tick that saw progress (more items finished than at the last tick) renews every holding of the run. A slow saga keeps
  its locks; a stuck one stops renewing. The renewal judges each holding by the same
  [standing rule](named-locks#one-standing-rule) as the fence and the reaper: a holding whose lease ran out while live
  work of the run still carries its grant still holds and is renewed, so it is neither taken back nor lost.
- A lifetime lock the run no longer holds live is taken back when nobody else has it: a lease that ran out with no
  contender is not a loss.
- A lock another holder took (after a forced release, a deadlock, or an expiry someone else used), or one the order rule
  will not let the run take back while it holds a higher-ordered lock, is **lost**. The run logs it
  (`{SagaName} {SagaId} lost lock {LockName}`) and follows the lock's `OnLost` rule:

| `OnLost` | What the run does |
|---|---|
| `SagaLockLoss.Rollback` (default) | Cancels the run with reason `lost lock <name>`, so its rollback signal and compensation run as for any cancel. |
| `SagaLockLoss.Continue` | Goes on without the lock. |

Abandonment at the saga's deadline releases the run's locks with the rest of the abandonment.

## Registration

`AddWhizbang` and `AddWhizbangSagas` both register the lock engine, and the saga options pick it up when they first
resolve; a saga with no `[HoldsLock]` takes no lock and reads nothing. A service built by hand around `new SagaOptions()`
that declares locks fails its first initiation, naming `AddWhizbangSagas`.

## Related

- [Named locks](named-locks)
- [Waiting and deadlocks](waiting)
- [Sagas](../sagas/whizbang-sagas)
- [WHIZ192](../../operations/diagnostics/whiz192), [WHIZ193](../../operations/diagnostics/whiz193)

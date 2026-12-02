---
title: Saga Locks
pageType: concept
audience: [consumer]
status: current
version: 1.0.0
category: Core Concepts
order: 4
description: >-
  The design of locks held by a saga: lifetime locks taken when it starts and released when it ends, step-range locks
  around its hooks, and renewal by the saga watchdog. Saga lock declarations ship in a follow-up within 1.0.
tags: 'locks, sagas, lifetime, step-range, watchdog, rollback, design'
codeReferences:
  - src/Whizbang.Core/Locks/NamedLocks.cs
  - src/Whizbang.Core/Locks/INamedLockStore.cs
testReferences:
  - src/Whizbang.Testing/Contracts/LockStoreContractTests.cs
---

# Saga Locks

:::planned
Saga lock declarations (`[HoldsLock<T>]`) ship in a follow-up within 1.0. The engine they use ships now: a saga can
take and release locks today through [`ILocks`](named-locks#the-explicit-api) with its saga id as the operation, and
`RenewOperationAsync` renews them.
:::

## Lifetime locks

```csharp{
title: "A saga holding a semaphore permit and a shared catalog lock for its whole life"
description: "Design: the locks are taken all or nothing when the saga starts and released by its terminal events."
framework: "NET10"
category: "Sagas"
difficulty: "ADVANCED"
tags: ["locks", "sagas", "holds-lock", "design"]
unverified="design of the follow-up; not yet implemented"
}
[Saga("BulkImport")]
[HoldsLock<BulkImportSlots>(Key = SagaLockKey.Scope)]
[HoldsLock<CatalogLock>(Mode = LockMode.Shared, Key = SagaLockKey.EntityId)]
public partial class BulkImportSaga;
```

The saga's lifetime locks are acquired in one all-or-nothing call before its initiated event is emitted, with the saga
id as the operation, and released by its completed, rolled-back or abandoned event. Contention follows each use's
policy: `Reject` refuses the initiating command; `Wait` parks it.

## Step-range locks

A lock can be held from one hook to another (`FromStep`, `ThroughStep`): acquired before the first hook starts and
released when the last completes (or any hook in the range fails). The generator checks that both steps exist, that
ranges of one lock do not overlap, and that each range's `Order` is above the saga's lifetime locks.

## Watchdog {#watchdog}

Each watchdog tick that observes progress renews every holding of the saga, so a slow saga keeps its locks and a stuck
one stops renewing. Abandonment releases them (reason `abandoned`). A saga that loses a lock any other way is told
through its `OnLockLost` hook; the default requests a rollback, so its compensation runs.

## Related

- [Named locks](named-locks)
- [Sagas](../sagas/whizbang-sagas)

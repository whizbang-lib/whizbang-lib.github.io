---
title: 'WHIZ193: A Saga Takes a Step-Range Lock Out of Order'
pageType: troubleshooting
verifiedAgainstCommit: 2f71b68a
verifiedDate: 2026-12-02
description: >-
  Error when a saga's step-range lock is ordered at or below a lock the run holds when the range starts.
version: 1.0.0
category: Diagnostics
severity: Error
tags:
  - diagnostics
  - locks
  - source-generators
codeReferences:
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
  - src/Whizbang.Generators/LockDiscoveryGenerator.cs
  - src/Whizbang.Core/Locks/LockDefinitions.cs
  - src/Whizbang.Core/Locks/SagaLocks.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Locks/LockDiscoveryGeneratorTests.cs
---

# WHIZ193: A Saga Takes a Step-Range Lock Out of Order

**Severity**: Error
**Category**: Whizbang source generation

## Description

{verified: LockDiscoveryGeneratorTests.Generator_AStepRangeLockOrderedBelowALifetimeLock_IsReportedAsync}

A saga run is one operation for every lock it holds, so the run-time [order rule](../../fundamentals/locks/waiting#prevention-by-order)
applies across the run: a step range's lock is taken while the run holds its lifetime locks, and while it holds a range
that ends at the hook where this one starts. A range whose lock has an `Order` at or below one of those would be refused
every time it starts, so the build reports it.

## Example

```csharp{title="Reported" category="Diagnostics" difficulty="BEGINNER" unverified="counter-example: intentionally wrong"}
[Saga("CatalogRebuild")]
[HoldsLock<FamilyActivationLock>]                                          // Order 20, for the run's life
[HoldsLock<CatalogLock>(FromStep = "Restructure", ThroughStep = "Reindex")]   // Order 10: WHIZ193
public partial class CatalogRebuildSaga;
```

## How to fix

Hold the lower-ordered lock for the run's life too, or reorder the definitions so each range's lock comes after the locks
the run already holds.

```csharp{title="Fixed" category="Diagnostics" difficulty="BEGINNER" tests=["LockDiscoveryGeneratorTests.Generator_AStepRangeLockOrderedBelowALifetimeLock_IsReportedAsync"]}
[Saga("CatalogRebuild")]
[HoldsLock<CatalogLock>]                                                           // Order 10, for the run's life
[HoldsLock<FamilyActivationLock>(FromStep = "Restructure", ThroughStep = "Reindex")]   // Order 20
public partial class CatalogRebuildSaga;
```

## Related

- [Saga locks](../../fundamentals/locks/sagas#step-range-locks)
- [WHIZ191](whiz191)

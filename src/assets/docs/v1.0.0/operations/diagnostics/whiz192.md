---
title: 'WHIZ192: A Saga's Lock Is Invalid'
pageType: troubleshooting
verifiedAgainstCommit: 2f71b68a
verifiedDate: 2026-12-02
description: >-
  Error when a [HoldsLock] declaration on a saga cannot be registered.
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

# WHIZ192: A Saga's Lock Is Invalid

**Severity**: Error
**Category**: Whizbang source generation

## Description

{verified: LockDiscoveryGeneratorTests.Generator_AnInvalidSagaLock_IsReportedAndNotRegisteredAsync}

A saga holds a lock for its whole run or over a range of its hooks (`[HoldsLock<T>]`). The generator registers each
declaration under the saga's name; one it cannot register would leave the saga running without the lock, so the build
stops instead and registers none of the saga's locks. The message names what is wrong:

- the class has no `[Saga]`, so no run holds its locks;
- the lock type has no `[LockDefinition]`;
- a step range names only one of `FromStep` and `ThroughStep`;
- `Mode = LockMode.Shared` on a lock that is not read-write, or `Permits` outside 1 to the semaphore's permits;
- `WaitTimeout` is not a positive `TimeSpan`, or the use resolves to `Wait` and neither it nor its lock names a timeout;
- the saga holds the same lock twice.

## Example

```csharp{title="Reported" category="Diagnostics" difficulty="BEGINNER" unverified="counter-example: intentionally wrong"}
[Saga("CatalogRebuild")]
[HoldsLock<CatalogLock>(FromStep = "Restructure")]   // WHIZ192: no ThroughStep
public partial class CatalogRebuildSaga;
```

## How to fix

Name both ends of a step range, or neither for a lifetime lock, and keep each lock to one declaration per saga.

```csharp{title="Fixed" category="Diagnostics" difficulty="BEGINNER" tests=["LockDiscoveryGeneratorTests.Generator_ASagaHoldingLocks_RegistersItsLifetimeAndStepRangeLocks_AndItCompilesAsync"]}
[Saga("CatalogRebuild")]
[HoldsLock<CatalogLock>(FromStep = "Restructure", ThroughStep = "Reindex")]
public partial class CatalogRebuildSaga;
```

## Related

- [Saga locks](../../fundamentals/locks/sagas)

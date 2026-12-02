---
title: 'WHIZ191: A Fenced Step Takes a Lock Out of Order'
pageType: troubleshooting
verifiedAgainstCommit: 21c5f416
verifiedDate: 2026-12-02
description: >-
  Error when a command requires one lock and takes another whose Order is not above it.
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
  - src/Whizbang.Core/Locks/LockUses.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Locks/LockDiscoveryGeneratorTests.cs
---

# WHIZ191: A Fenced Step Takes a Lock Out of Order

**Severity**: Error
**Category**: Whizbang source generation

## Description

{verified: LockDiscoveryGeneratorTests.Generator_AFencedStepTakingALowerOrder_IsReportedAsync}

A fenced step (`[RequiresLock<T>]`) runs while its operation holds the required lock. Taking a lock with a lower or equal `Order` at that point can wait in a cycle that no single all-or-nothing acquire sees, so a later step may only take a lock with a higher `Order` than the locks its operation holds.

## Example

```csharp{title="Reported" category="Diagnostics" difficulty="BEGINNER" unverified="counter-example: intentionally wrong"}
[RequiresLock<FamilyActivationLock>(OperationId = nameof(ActivationId))]   // Order 20
[TakesLock<CatalogLock>(Key = nameof(CatalogId), OperationId = nameof(ActivationId))]   // Order 10: WHIZ191
public sealed record PublishFamily(Guid ActivationId, Guid CatalogId) : ICommand;
```

## How to fix

Take the lower-ordered lock in an earlier step of the operation (or together with the other lock, in one command), or reorder the definitions.

```csharp{title="Fixed" category="Diagnostics" difficulty="BEGINNER" tests=["LockDiscoveryGeneratorTests.Generator_AFencedStepTakingALowerOrder_IsReportedAsync"]}
[TakesLock<CatalogLock>(Key = nameof(CatalogId), OperationId = nameof(ActivationId))]
public sealed record PrepareFamily(Guid ActivationId, Guid CatalogId) : ICommand;   // the earlier step takes it
```

## Related

- [Named locks](../../fundamentals/locks/waiting#prevention-by-order)

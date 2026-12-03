---
title: 'WHIZ190: A Command Takes One Read-Write Lock Both Shared and Exclusive'
pageType: troubleshooting
verifiedAgainstCommit: 21c5f416
verifiedDate: 2026-12-02
description: >-
  Error when one command takes the same read-write lock both shared and exclusive.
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

# WHIZ190: A Command Takes One Read-Write Lock Both Shared and Exclusive

**Severity**: Error
**Category**: Whizbang source generation

## Description

{verified: LockDiscoveryGeneratorTests.Generator_TakingOneLockSharedAndExclusive_IsReportedAsync}

A shared holding is never upgraded to exclusive: two readers upgrading is the textbook deadlock. A command that asks for one lock both ways would need exactly that upgrade.

## Example

```csharp{title="Reported" category="Diagnostics" difficulty="BEGINNER" unverified="counter-example: intentionally wrong"}
[TakesLock<CatalogLock>(Key = nameof(CatalogId), Mode = LockMode.Shared)]
[TakesLock<CatalogLock>(Key = nameof(TargetId))]   // WHIZ190
public sealed record MoveProducts(Guid CatalogId, Guid TargetId) : ICommand;
```

## How to fix

Take the lock exclusively, or split the work so each step takes it one way.

```csharp{title="Fixed" category="Diagnostics" difficulty="BEGINNER" tests=["LockDiscoveryGeneratorTests.Generator_TakingOneLockSharedAndExclusive_IsReportedAsync"]}
[TakesLock<CatalogLock>(Key = nameof(CatalogId))]
[TakesLock<CatalogLock>(Key = nameof(TargetId))]
public sealed record MoveProducts(Guid CatalogId, Guid TargetId) : ICommand;
```

## Related

- [Named locks](../../fundamentals/locks/named-locks#kinds)

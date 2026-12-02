---
title: 'WHIZ188: A Lock Use Waits Without a Timeout'
pageType: troubleshooting
verifiedAgainstCommit: 21c5f416
verifiedDate: 2026-12-02
description: >-
  Error when a lock use resolves to Wait on contention but neither the use nor the lock's definition names a WaitTimeout.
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

# WHIZ188: A Lock Use Waits Without a Timeout

**Severity**: Error
**Category**: Whizbang source generation

## Description

{verified: LockDiscoveryGeneratorTests.Generator_AWaitWithNoTimeout_IsReportedAsync}

Every wait is bounded. A use that waits must say how long, on the use (`WaitTimeout`) or on its lock's definition; the service's `Whizbang:Locks:MaxWait` then caps it.

## Example

```csharp{title="Reported" category="Diagnostics" difficulty="BEGINNER" unverified="counter-example: intentionally wrong"}
[TakesLock<CatalogLock>(Key = nameof(CatalogId), OnContention = LockContention.Wait)]   // WHIZ188
public sealed record RestructureCatalog(Guid CatalogId) : ICommand;
```

## How to fix

Add a `WaitTimeout` to the use, or to the lock's definition so every waiting use shares it.

```csharp{title="Fixed" category="Diagnostics" difficulty="BEGINNER" tests=["LockDiscoveryGeneratorTests.Generator_AWaitWithNoTimeout_IsReportedAsync"]}
[TakesLock<CatalogLock>(Key = nameof(CatalogId), OnContention = LockContention.Wait, WaitTimeout = "00:00:30")]
public sealed record RestructureCatalog(Guid CatalogId) : ICommand;
```

## Related

- [Named locks](../../fundamentals/locks/named-locks#contention)

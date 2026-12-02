---
title: 'WHIZ184: A Lock Definition Is Invalid'
pageType: troubleshooting
verifiedAgainstCommit: 21c5f416
verifiedDate: 2026-12-02
description: >-
  Error when a [LockDefinition] has a blank name, no permits, permits on a kind other than a semaphore, or a Lease or WaitTimeout that is not a positive TimeSpan.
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

# WHIZ184: A Lock Definition Is Invalid

**Severity**: Error
**Category**: Whizbang source generation

## Description

{verified: LockDiscoveryGeneratorTests.Generator_AnInvalidDefinition_IsReportedWithItsProblemAsync}

A lock's name is its stored identity and must not be blank; only a semaphore has more than one permit; `Lease` and `WaitTimeout` must be positive `TimeSpan` texts (`"00:05:00"`). The definition is checked when it is built, so it never fails at its first use. The message names the problem.

## Example

```csharp{title="Reported" category="Diagnostics" difficulty="BEGINNER" unverified="counter-example: intentionally wrong"}
[LockDefinition("bulk-import", Permits = 4, Order = 30)]   // WHIZ184: only a semaphore has more than one permit
public sealed partial class BulkImportSlots;
```

## How to fix

Fix the value the message names.

```csharp{title="Fixed" category="Diagnostics" difficulty="BEGINNER" tests=["LockDiscoveryGeneratorTests.Generator_AnInvalidDefinition_IsReportedWithItsProblemAsync"]}
[LockDefinition("bulk-import", Kind = LockKind.Semaphore, Permits = 4, Order = 30)]
public sealed partial class BulkImportSlots;
```

## Related

- [Named locks](../../fundamentals/locks/named-locks#declaring-a-lock)

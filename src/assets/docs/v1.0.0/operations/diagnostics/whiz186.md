---
title: 'WHIZ186: Two Lock Definitions Share an Order'
pageType: troubleshooting
verifiedAgainstCommit: 21c5f416
verifiedDate: 2026-12-02
description: >-
  Error when two [LockDefinition] classes use the same Order, which makes the acquisition order partial.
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

# WHIZ186: Two Lock Definitions Share an Order

**Severity**: Error
**Category**: Whizbang source generation

## Description

{verified: LockDiscoveryGeneratorTests.Generator_TwoDefinitionsWithOneOrder_AreReportedAsync}

A later step may only take a lock with a higher `Order` than every lock its operation already holds. That rule prevents deadlock only when the order is total; two locks with one `Order` can be taken in either order by two operations, which is exactly the cycle it exists to rule out.

## Example

```csharp{title="Reported" category="Diagnostics" difficulty="BEGINNER" unverified="counter-example: intentionally wrong"}
[LockDefinition("catalog", Order = 10)] public sealed partial class CatalogLock;
[LockDefinition("pricing", Order = 10)] public sealed partial class PricingLock;   // WHIZ186
```

## How to fix

Give every lock its own `Order`, in the order operations should take them.

```csharp{title="Fixed" category="Diagnostics" difficulty="BEGINNER" tests=["LockDiscoveryGeneratorTests.Generator_TwoDefinitionsWithOneOrder_AreReportedAsync"]}
[LockDefinition("catalog", Order = 10)] public sealed partial class CatalogLock;
[LockDefinition("pricing", Order = 15)] public sealed partial class PricingLock;
```

## Related

- [Named locks](../../fundamentals/locks/named-locks#declaring-a-lock)

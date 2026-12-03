---
title: 'WHIZ183: A [LockDefinition] Class Must Be a Top-Level Partial Class'
pageType: troubleshooting
verifiedAgainstCommit: 21c5f416
verifiedDate: 2026-12-02
description: >-
  Error when a class carries [LockDefinition] but is not a top-level, non-generic partial class, so the generator cannot add its Definition.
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

# WHIZ183: A [LockDefinition] Class Must Be a Top-Level Partial Class

**Severity**: Error
**Category**: Whizbang source generation

## Description

{verified: LockDiscoveryGeneratorTests.Generator_ADefinitionThatIsNotPartial_IsReportedAsync}

The generator writes a lock's static `Definition` (and its `IOperationLock` or `ISessionLock` marker) into the class itself, so the class must be declared `partial`, at the top level of its namespace, and without type parameters. A lock is referenced by its type everywhere; a class the generator cannot complete would be a lock nothing can use.

## Example

```csharp{title="Reported" category="Diagnostics" difficulty="BEGINNER" unverified="counter-example: intentionally wrong"}
[LockDefinition("family-activation", Order = 20)]
public sealed class FamilyActivationLock;   // WHIZ183: not partial
```

## How to fix

Declare the class `public sealed partial class` at the top level of its namespace.

```csharp{title="Fixed" category="Diagnostics" difficulty="BEGINNER" tests=["LockDiscoveryGeneratorTests.Generator_ADefinitionThatIsNotPartial_IsReportedAsync"]}
[LockDefinition("family-activation", Order = 20)]
public sealed partial class FamilyActivationLock;
```

## Related

- [Named locks](../../fundamentals/locks/named-locks#declaring-a-lock)

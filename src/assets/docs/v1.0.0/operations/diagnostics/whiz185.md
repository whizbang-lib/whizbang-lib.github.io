---
title: 'WHIZ185: Two Lock Definitions Share a Name'
pageType: troubleshooting
verifiedAgainstCommit: 21c5f416
verifiedDate: 2026-12-02
description: >-
  Error when two [LockDefinition] classes in one compilation use the same name.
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

# WHIZ185: Two Lock Definitions Share a Name

**Severity**: Error
**Category**: Whizbang source generation

## Description

{verified: LockDiscoveryGeneratorTests.Generator_TwoDefinitionsWithOneName_AreReportedAsync}

Holdings are stored by lock name. Two definitions with one name would share keys while disagreeing about kind, order or lease, so a lock's name must be unique. The name is explicit (not the class name) so that renaming a class never orphans its holdings.

## Example

```csharp{title="Reported" category="Diagnostics" difficulty="BEGINNER" unverified="counter-example: intentionally wrong"}
[LockDefinition("catalog", Order = 10)] public sealed partial class CatalogLock;
[LockDefinition("catalog", Order = 11)] public sealed partial class CatalogImportLock;   // WHIZ185
```

## How to fix

Give each lock its own name. Keep an existing lock's name unchanged: it is what its stored holdings are keyed by.

```csharp{title="Fixed" category="Diagnostics" difficulty="BEGINNER" tests=["LockDiscoveryGeneratorTests.Generator_TwoDefinitionsWithOneName_AreReportedAsync"]}
[LockDefinition("catalog", Order = 10)] public sealed partial class CatalogLock;
[LockDefinition("catalog-import", Order = 11)] public sealed partial class CatalogImportLock;
```

## Related

- [Named locks](../../fundamentals/locks/named-locks#declaring-a-lock)

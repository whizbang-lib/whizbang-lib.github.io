---
title: 'WHIZ189: A Command''s Locks Disagree About Contention'
pageType: troubleshooting
verifiedAgainstCommit: 21c5f416
verifiedDate: 2026-12-02
description: >-
  Warning when one command takes several locks with different contention policies: the whole acquire waits only when every lock resolves to Wait.
version: 1.0.0
category: Diagnostics
severity: Warning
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

# WHIZ189: A Command's Locks Disagree About Contention

**Severity**: Warning
**Category**: Whizbang source generation

## Description

{verified: LockDiscoveryGeneratorTests.Generator_MixedContention_IsAWarningAsync}

A command's locks are taken in one all-or-nothing call with one policy. Waiting while holding nothing yet would still block on part of the set, so the call waits only when every lock resolves to `Wait`; otherwise it is refused at once. Mixing policies therefore behaves as `Reject`, which is rarely what the author meant.

## Example

```csharp{title="Reported" category="Diagnostics" difficulty="BEGINNER" unverified="counter-example: intentionally wrong"}
[TakesLock<FamilyActivationLock>(Key = nameof(FamilyId))]
[TakesLock<BulkImportSlots>(KeyIsScope = true, OnContention = LockContention.Wait, WaitTimeout = "00:01:00")]   // WHIZ189
public sealed record StartFamilyImport(Guid FamilyId) : ICommand;
```

## How to fix

Give every lock the command takes the same policy.

```csharp{title="Fixed" category="Diagnostics" difficulty="BEGINNER" tests=["LockDiscoveryGeneratorTests.Generator_MixedContention_IsAWarningAsync"]}
[TakesLock<FamilyActivationLock>(Key = nameof(FamilyId), OnContention = LockContention.Wait, WaitTimeout = "00:01:00")]
[TakesLock<BulkImportSlots>(KeyIsScope = true, OnContention = LockContention.Wait, WaitTimeout = "00:01:00")]
public sealed record StartFamilyImport(Guid FamilyId) : ICommand;
```

## Related

- [Named locks](../../fundamentals/locks/named-locks#contention)

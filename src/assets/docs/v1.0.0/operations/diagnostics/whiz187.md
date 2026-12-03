---
title: 'WHIZ187: A Lock Use Cannot Be Registered'
pageType: troubleshooting
verifiedAgainstCommit: 21c5f416
verifiedDate: 2026-12-02
description: >-
  Error when a [TakesLock], [ReleasesLock] or [RequiresLock] cannot be registered: a missing or unreadable key or operation property, an operation id that is not a Guid, a session lock taken declaratively, an event taking a lock, or a mode or permit count the lock does not allow.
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

# WHIZ187: A Lock Use Cannot Be Registered

**Severity**: Error
**Category**: Whizbang source generation

## Description

{verified: LockDiscoveryGeneratorTests.Generator_AnInvalidUse_IsReportedWithItsProblemAsync}

Lock uses are registered by the generator when the assembly loads, because Whizbang reads no attribute by reflection. A use the generator cannot register would be silently ignored at run time, and the operation would run without its lock, so every problem it can see stops the build. The message names the use and the problem: the `Key` or `OperationId` names no readable property, the operation property is not a `Guid`, the lock has no `[LockDefinition]`, the lock is a session lock (take it with `AcquireSessionAsync`), `Mode = Shared` on a lock that is not read-write, `Permits` outside 1 to the lock's permits, a `WaitTimeout` that is not a positive `TimeSpan`, a lock taken by an event (an event already happened: take the lock on the command that causes it), or a message type generated code cannot name.

## Example

```csharp{title="Reported" category="Diagnostics" difficulty="BEGINNER" unverified="counter-example: intentionally wrong"}
[TakesLock<FamilyActivationLock>(Key = "Family", OperationId = nameof(ActivationId))]   // WHIZ187: no property Family
public sealed record MakeItemActive(Guid ActivationId, Guid FamilyId) : ICommand;
```

## How to fix

Fix what the message names. Use `nameof` for the property names, so a rename keeps them right.

```csharp{title="Fixed" category="Diagnostics" difficulty="BEGINNER" tests=["LockDiscoveryGeneratorTests.Generator_AnInvalidUse_IsReportedWithItsProblemAsync"]}
[TakesLock<FamilyActivationLock>(Key = nameof(FamilyId), OperationId = nameof(ActivationId))]
public sealed record MakeItemActive(Guid ActivationId, Guid FamilyId) : ICommand;
```

## Related

- [Named locks](../../fundamentals/locks/named-locks#taking-a-lock)

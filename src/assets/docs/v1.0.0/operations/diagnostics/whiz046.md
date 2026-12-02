---
title: 'WHIZ046: DeriveFrom On A WhizbangId That Refuses UUIDv7'
pageType: troubleshooting
verifiedAgainstCommit: '78e39d1fa'
verifiedDate: 2026-12-01
description: >-
  Error at a DeriveFrom call on a pinned [WhizbangId] whose versions leave out UUIDv7, the version every id DeriveFrom derives is.
version: 1.0.0
category: Diagnostics
severity: Error
tags:
  - diagnostics
  - whizbang-id
  - strongly-typed-ids
  - versions
  - derived-ids
  - source-generator
codeReferences:
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
  - src/Whizbang.Generators/Analyzers/StrongIdDeriveFromAnalyzer.cs
  - src/Whizbang.Generators/WhizbangIdGenerator.cs
testReferences:
  - tests/Whizbang.Generators.Tests/WhizbangIdDeriveFromTests.cs
lastMaintainedCommit: '78e39d1fa'
---

# WHIZ046: DeriveFrom On A WhizbangId That Refuses UUIDv7

**Severity**: Error
**Category**: Source Generation / Identity

## Description

A strong id is pinned so that its generated `DeriveFrom(handling, purpose)` can
[derive ids](../../fundamentals/identity/whizbang-ids#derived-ids) from the pin, the same on every retry of a handling.
Every id `DeriveFrom` derives is a UUIDv7. An id whose
[`Versions`](../../fundamentals/identity/whizbang-ids#accepted-versions) list leaves out version 7 would derive values
its own `From`, `Parse` and JSON reader refuse. WHIZ046 is reported at each `DeriveFrom` call on such an id. The pin
alone is not an error: a pinned id that is never derived reports nothing. A call on an id that lists version 7 or
accepts any version is not reported, and one on an id with no pin is [WHIZ118](whiz118).

## Diagnostic Message

```
'{IdType}.DeriveFrom' derives a UUIDv7, but '{IdType}' accepts only {Versions}, so its own From would refuse every id it derives. Add UuidVersions.V7 to its Versions, or create these ids another way.
```

## How to Fix

Add `UuidVersions.V7` to the id's `Versions`, so the ids it derives are ones it accepts. If the id must accept only
the versions it lists, create these ids another way than `DeriveFrom`.

### Before (causes WHIZ046)

```csharp{title="DeriveFrom on a pinned id that refuses UUIDv7" description="DeriveFrom would derive a UUIDv7 that the id's own From refuses." framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["diagnostics", "whizbang-id", "error"] testFile="WhizbangIdDeriveFromTests.cs" testMethod="ADeriveFromCall_OnAPinnedIdThatRefusesUuidV7_ReportsWhiz046AtTheCallAsync" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/WhizbangIdDeriveFromTests.cs" tests=["WhizbangIdDeriveFromTests.ADeriveFromCall_OnAPinnedIdThatRefusesUuidV7_ReportsWhiz046AtTheCallAsync", "WhizbangIdDeriveFromTests.APinnedIdThatRefusesUuidV7_WithNoDeriveFromCall_StaysQuietAsync"]}
[WhizbangId(Versions = UuidVersions.V4, PinnedId = "3f2c8a1e-5b7d-4c9e-a1f0-6d2b8e4c7a91")]
public readonly partial struct CustomerId;

var id = CustomerId.DeriveFrom(Handling.Current, "customer");  // WHIZ046
```

### After

```csharp{title="The id accepts UUIDv7 too" description="Ids derived from the pin are UUIDv7, which the id now accepts beside its imported v4 values." framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["diagnostics", "whizbang-id"] testFile="WhizbangIdDeriveFromTests.cs" testMethod="ADeriveFromCall_OnAnIdThatAcceptsUuidV7_OrIsNotPinned_IsNotWhiz046Async" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/WhizbangIdDeriveFromTests.cs" tests=["WhizbangIdDeriveFromTests.ADeriveFromCall_OnAnIdThatAcceptsUuidV7_OrIsNotPinned_IsNotWhiz046Async"]}
[WhizbangId(Versions = UuidVersions.V7 | UuidVersions.V4, PinnedId = "3f2c8a1e-5b7d-4c9e-a1f0-6d2b8e4c7a91")]
public readonly partial struct CustomerId;

var id = CustomerId.DeriveFrom(Handling.Current, "customer");
```

## Related

- [WhizbangIds: Derived ids](../../fundamentals/identity/whizbang-ids#derived-ids)
- [WhizbangIds: A list of accepted versions](../../fundamentals/identity/whizbang-ids#accepted-versions)
- [WHIZ118: DeriveFrom on a strong id with no pinned id](whiz118)
- [WHIZ043: WhizbangId Accepts No Version](whiz043)

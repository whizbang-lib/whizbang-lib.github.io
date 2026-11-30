---
title: 'WHIZ046: Pinned WhizbangId Refuses The Version DeriveFrom Derives'
pageType: troubleshooting
verifiedAgainstCommit: '63b5164ff'
verifiedDate: 2026-11-29
description: >-
  Error when a pinned [WhizbangId] lists versions that leave out UUIDv7, the version every id DeriveFrom derives is.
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
  - src/Whizbang.Generators/WhizbangIdGenerator.cs
testReferences:
  - tests/Whizbang.Generators.Tests/WhizbangIdDeriveFromTests.cs
lastMaintainedCommit: '63b5164ff'
---

# WHIZ046: Pinned WhizbangId Refuses The Version DeriveFrom Derives

**Severity**: Error
**Category**: Source Generation / Identity

## Description

A strong id is pinned so that its generated `DeriveFrom(handling, purpose)` can
[derive ids](../../fundamentals/identity/whizbang-ids#derived-ids) from the pin, the same on every retry of a handling.
Every id `DeriveFrom` derives is a UUIDv7. An id whose
[`Versions`](../../fundamentals/identity/whizbang-ids#accepted-versions) list leaves out version 7 would derive values
its own `From`, `Parse` and JSON reader refuse. WHIZ046 is reported at the pin of such an id, once all of its
declarations are resolved. An id that lists version 7, accepts any version, or is not pinned is not reported.

## Diagnostic Message

```
'{IdType}' is pinned, so its DeriveFrom derives ids, but it accepts only {Versions} and DeriveFrom derives a UUIDv7, which its own From would refuse. Add UuidVersions.V7 to its Versions, or remove the pinned id if it derives no ids.
```

## How to Fix

Add `UuidVersions.V7` to the id's `Versions`, so the ids it derives are ones it accepts. If the id derives no ids,
remove its pinned id: a strong id needs a pin only where `DeriveFrom` is called
([WHIZ118](whiz118)).

### Before (causes WHIZ046)

```csharp{title="A pinned id that refuses UUIDv7" description="DeriveFrom would derive a UUIDv7 that the id's own From refuses." framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["diagnostics", "whizbang-id", "error"] testFile="WhizbangIdDeriveFromTests.cs" testMethod="APinnedIdThatRefusesUuidV7_ReportsWhiz046Async" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/WhizbangIdDeriveFromTests.cs" tests=["WhizbangIdDeriveFromTests.APinnedIdThatRefusesUuidV7_ReportsWhiz046Async"]}
[WhizbangId(Versions = UuidVersions.V4, PinnedId = "3f2c8a1e-5b7d-4c9e-a1f0-6d2b8e4c7a91")]  // WHIZ046
public readonly partial struct CustomerId;
```

### After

```csharp{title="The id accepts UUIDv7 too" description="Ids derived from the pin are UUIDv7, which the id now accepts beside its imported v4 values." framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["diagnostics", "whizbang-id"] testFile="WhizbangIdDeriveFromTests.cs" testMethod="AnIdThatAcceptsUuidV7_OrIsNotPinned_IsNotWhiz046Async" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/WhizbangIdDeriveFromTests.cs" tests=["WhizbangIdDeriveFromTests.AnIdThatAcceptsUuidV7_OrIsNotPinned_IsNotWhiz046Async"]}
[WhizbangId(Versions = UuidVersions.V7 | UuidVersions.V4, PinnedId = "3f2c8a1e-5b7d-4c9e-a1f0-6d2b8e4c7a91")]
public readonly partial struct CustomerId;
```

## Related

- [WhizbangIds: Derived ids](../../fundamentals/identity/whizbang-ids#derived-ids)
- [WhizbangIds: A list of accepted versions](../../fundamentals/identity/whizbang-ids#accepted-versions)
- [WHIZ118: DeriveFrom on a strong id with no pinned id](whiz118)
- [WHIZ043: WhizbangId Accepts No Version](whiz043)

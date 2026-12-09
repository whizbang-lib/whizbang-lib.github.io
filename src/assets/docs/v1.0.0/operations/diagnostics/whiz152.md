---
title: 'WHIZ152: Query over a protected member the database cannot answer'
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Error diagnostic when a lens query filters, sorts, groups or joins on a protected perspective model member stored
  sealed, or asks a hashed-lookup member anything but equality: the database would find nothing or order ciphertext.
tags:
  - diagnostics
  - data-protection
  - gdpr
  - lenses
  - analyzer
codeReferences:
  - src/Whizbang.Generators/ProtectedQueryAnalyzer.cs
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/ProtectedQueryRewriter.cs
  - src/Whizbang.Core/Attributes/ProtectedAttribute.cs
testReferences:
  - tests/Whizbang.Generators.Tests/ProtectedQueryAnalyzerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DataProtection/ProtectedProjectionsTests.cs
---

# WHIZ152: Query over a protected member the database cannot answer

**Severity**: Error
**Category**: Data protection (`Whizbang.DataProtection`)

## Description

A protected perspective model member stored as ciphertext is sealed in the projection row. The database holds an
envelope, not the value, so it cannot filter, sort, group or join on it: a filter would find nothing and a sort would
order ciphertext. Whizbang refuses such a query rather than return a wrong answer:

- **At build time**, this analyzer reports the query. It treats a member that names no `Storage` as ciphertext, the
  shipped default of `Whizbang:DataProtection:DefaultProjectionStorage`.
- **At run time**, the lens query pipeline refuses what the analyzer cannot see (a query built from variables, or a
  member whose storage the service default decides) with a `ProtectedDataException` naming the model, the member and the
  operator. It applies the resolved storage: under a plaintext service default, an unmarked member is queryable.

A member marked `Indexed = true` stores a keyed hash beside its sealed value, and answers `==`, `!=` and `Contains` over a
list of values. Everything else (range, prefix, pattern, sort) stays refused for it too.

Projecting a member (`Select`) is always allowed: the lens opens it. Filtering, sorting or making distinct the projected
value is refused like the member itself.

{verified: ProtectedQueryAnalyzerTests.EveryOperatorTheDatabaseCannotAnswer_ReportsWHIZ152Async}

## Diagnostic Message

```text
'{Model}.{Member}' is a protected member stored sealed, so the database cannot answer '{Operator}' over it: {reason}
```

## How to Fix

Choose the member's storage for how you query it:

- To filter or sort on it, store it plaintext: `[Protected(DataClass.PersonalData, Storage = ProtectedStorage.Plaintext)]`.
  It is erased by a rebuild that redacts it rather than by the key destroy alone.
- To look rows up by its exact value, keep it sealed and add a hashed lookup: `Indexed = true`.
- Otherwise read it with `Select` and filter on something else.

### Before (causes WHIZ152)

```csharp{title="WHIZ152: before" description="Sorting on a sealed member" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Data Protection", "WHIZ152"] testFile="ProtectedQueryAnalyzerTests.cs" testMethod="EveryOperatorTheDatabaseCannotAnswer_ReportsWHIZ152Async" tests=["ProtectedQueryAnalyzerTests.EveryOperatorTheDatabaseCannotAnswer_ReportsWHIZ152Async"]}
var rows = await lens.Query.OrderBy(r => r.Data.Email).ToListAsync();   // WHIZ152
```

### After (no diagnostic)

```csharp{title="WHIZ152: after" description="An indexed equality lookup, and a plaintext member for sorting" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Data Protection", "WHIZ152"] testFile="ProtectedQueryAnalyzerTests.cs" testMethod="APlaintextMember_AProjection_AndAnIndexedEqualityLookup_ReportNothingAsync" tests=["ProtectedQueryAnalyzerTests.APlaintextMember_AProjection_AndAnIndexedEqualityLookup_ReportNothingAsync"]}
// [Protected(DataClass.PersonalData, Indexed = true)] public string? Email
var found = await lens.Query.Where(r => r.Data.Email == email).ToListAsync();

// [Protected(DataClass.PersonalData, Storage = ProtectedStorage.Plaintext)] public string? Nickname
var sorted = await lens.Query.OrderBy(r => r.Data.Nickname).ToListAsync();
```

## Suppressing

WHIZ152 is an error and should not be suppressed: the query would still be refused at run time.

## Related

- [Protected projections](../../fundamentals/security/subject-data-protection#protected-projections)
- [Hashed lookups](../../fundamentals/security/subject-data-protection#hashed-lookups)
- [Refused queries](../../fundamentals/security/subject-data-protection#refused-queries)

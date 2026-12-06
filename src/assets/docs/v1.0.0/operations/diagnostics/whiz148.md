---
title: 'WHIZ148: Data subject id has an unsupported type'
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Error diagnostic when a [DataSubjectId] member is not a Guid, a nullable Guid or a Whizbang id. Subject keys and
  the stored erasure locator are keyed by a UUID.
tags:
  - diagnostics
  - data-protection
  - gdpr
  - subjects
  - identifiers
  - analyzer
codeReferences:
  - src/Whizbang.Generators/ProtectedDataAnalyzer.cs
  - src/Whizbang.Generators/Utilities/ProtectedDataResolver.cs
  - src/Whizbang.Core/Attributes/DataSubjectIdAttribute.cs
testReferences:
  - tests/Whizbang.Generators.Tests/ProtectedDataAnalyzerTests.cs
---

# WHIZ148: Data subject id has an unsupported type

**Severity**: Error
**Category**: Data protection (`Whizbang.DataProtection`)

## Description

Subject keys are stored per subject UUID (`wh_subjects.subject_id`), and a protected event's subjects are copied into
`wh_event_store.subject_ids`, a `uuid[]` column. A `[DataSubjectId]` member is therefore a `Guid`, a `Guid?` or a
Whizbang id (a strongly typed id over a UUID). A string, a number or a collection is refused.

{verified: ProtectedDataAnalyzerTests.ASubjectIdOfAnotherType_ReportsWHIZ148Async}

## Diagnostic Message

```text
[DataSubjectId] member '{Member}' is a '{Type}'. A subject id is a Guid, a nullable Guid or a Whizbang id.
```

## How to Fix

Use the subject's `Guid` or Whizbang id. When a message concerns several subjects, give each its own `[DataSubjectId]` member rather than a collection, and name the subject on each protected member ([WHIZ146](whiz146)).

### Before (causes WHIZ148)

```csharp{title="WHIZ148: before" description="Data subject id has an unsupported type" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Data Protection", "WHIZ148"] testFile="ProtectedDataAnalyzerTests.cs" testMethod="ASubjectIdOfAnotherType_ReportsWHIZ148Async" tests=["ProtectedDataAnalyzerTests.ASubjectIdOfAnotherType_ReportsWHIZ148Async"]}
public sealed record Registered(
    [DataSubjectId] string CustomerId,          // WHIZ148
    [DataSubjectId] Guid[] HouseholdIds,        // WHIZ148
    [Protected(DataClass.PersonalData, Subject = nameof(CustomerId))] string Name) : IEvent;
```

### After (no diagnostic)

```csharp{title="WHIZ148: after" description="The corrected declaration" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Data Protection", "WHIZ148"] testFile="ProtectedDataAnalyzerTests.cs" testMethod="AValidDeclaration_ReportsNothingAsync" tests=["ProtectedDataAnalyzerTests.AValidDeclaration_ReportsNothingAsync"]}
public sealed record Registered(
    [DataSubjectId] CustomerId CustomerId,      // a Whizbang id over a UUID
    [Protected(DataClass.PersonalData)] string Name) : IEvent;
```

## Suppressing

WHIZ148 is an error and should not be suppressed: a suppressed declaration builds, but leaves a protected value where
erasure cannot reach it or keys it under the wrong subject.

## Related

- [Subject data protection](../../fundamentals/security/subject-data-protection#analyzers)
- [WHIZ144: Data subject id is protected](whiz144)
- [WHIZ146: Protected member's subject is ambiguous](whiz146)

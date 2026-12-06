---
title: 'WHIZ144: Data subject id is protected'
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Error diagnostic when a member is both [DataSubjectId] and [Protected]. A subject id is what keys are found and
  erasure is located by, so it stays readable.
tags:
  - diagnostics
  - data-protection
  - gdpr
  - identifiers
  - analyzer
codeReferences:
  - src/Whizbang.Generators/ProtectedDataAnalyzer.cs
  - src/Whizbang.Generators/Utilities/ProtectedDataResolver.cs
  - src/Whizbang.Core/Attributes/DataSubjectIdAttribute.cs
testReferences:
  - tests/Whizbang.Generators.Tests/ProtectedDataAnalyzerTests.cs
---

# WHIZ144: Data subject id is protected

**Severity**: Error
**Category**: Data protection (`Whizbang.DataProtection`)

## Description

A `[DataSubjectId]` member identifies whose data a message's protected members are. Reads resolve a message's keys
from its subject ids **before** anything is decrypted, and erasure finds a subject's events by them (they are copied
into `wh_event_store.subject_ids`). An encrypted subject id could do neither, so a subject id is never protected.

{verified: ProtectedDataAnalyzerTests.ASubjectIdThatIsProtected_ReportsWHIZ144Async}

## Diagnostic Message

```text
'{Member}' is both [DataSubjectId] and [Protected]. The subject id is what keys are found and erasure is located by, so it stays readable: remove [Protected] from it.
```

## How to Fix

Remove `[Protected]` from the subject id. If the identifier itself is sensitive (an email used as an id, for example), identify the subject by an opaque `Guid` instead and protect the sensitive value as an ordinary member.

### Before (causes WHIZ144)

```csharp{title="WHIZ144: before" description="Data subject id is protected" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Data Protection", "WHIZ144"] testFile="ProtectedDataAnalyzerTests.cs" testMethod="ASubjectIdThatIsProtected_ReportsWHIZ144Async" tests=["ProtectedDataAnalyzerTests.ASubjectIdThatIsProtected_ReportsWHIZ144Async"]}
public sealed record CustomerRegistered(
    [DataSubjectId, Protected(DataClass.PersonalData)] Guid CustomerId,   // WHIZ144
    [Protected(DataClass.PersonalData)] string FullName) : IEvent;
```

### After (no diagnostic)

```csharp{title="WHIZ144: after" description="The corrected declaration" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Data Protection", "WHIZ144"] testFile="ProtectedDataAnalyzerTests.cs" testMethod="AValidDeclaration_ReportsNothingAsync" tests=["ProtectedDataAnalyzerTests.AValidDeclaration_ReportsNothingAsync"]}
public sealed record CustomerRegistered(
    [DataSubjectId] Guid CustomerId,
    [Protected(DataClass.PersonalData)] string FullName) : IEvent;
```

## Suppressing

WHIZ144 is an error and should not be suppressed: a suppressed declaration builds, but leaves a protected value where
erasure cannot reach it or keys it under the wrong subject.

## Related

- [Subject data protection](../../fundamentals/security/subject-data-protection#analyzers)
- [WHIZ145: Protected value used as an identifier or key](whiz145)
- [WHIZ148: Data subject id has an unsupported type](whiz148)

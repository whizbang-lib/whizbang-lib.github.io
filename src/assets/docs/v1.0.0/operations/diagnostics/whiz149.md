---
title: 'WHIZ149: Protected member has no data subject'
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Error diagnostic when a command, event or perspective model has a [Protected] member but no [DataSubjectId] member, on itself or a base
  type, so there is no subject to hold the member's key.
tags:
  - diagnostics
  - data-protection
  - gdpr
  - subjects
  - analyzer
codeReferences:
  - src/Whizbang.Generators/ProtectedDataAnalyzer.cs
  - src/Whizbang.Generators/Utilities/ProtectedDataResolver.cs
  - src/Whizbang.Core/Attributes/DataSubjectIdAttribute.cs
testReferences:
  - tests/Whizbang.Generators.Tests/ProtectedDataAnalyzerTests.cs
---

# WHIZ149: Protected member has no data subject

**Severity**: Error
**Category**: Data protection (`Whizbang.DataProtection`)

## Description

Every protected value belongs to a subject: it is sealed under that subject's key, and erasing the subject destroys the
key. A command, an event or a perspective model with a `[Protected]` member therefore needs a `[DataSubjectId]` member that says whose data it
is, declared on the type itself or on a base type. Without one there is no key to seal the value under; the build
refuses the declaration rather than let every write of the message fail at run time.

A subject id on a base type counts, so an event hierarchy can declare it once.

{verified: ProtectedDataAnalyzerTests.AProtectedMember_WithNoSubjectId_ReportsWHIZ149Async, ProtectedDataAnalyzerTests.ASubjectIdOnABaseType_SatisfiesADerivedEventsProtectedMemberAsync}

## Diagnostic Message

```text
'{Type}' has protected members but no [DataSubjectId] member. A protected value is encrypted under its subject's key: mark the member that identifies the subject with [DataSubjectId].
```

## How to Fix

Mark the member that identifies the subject with `[DataSubjectId]`. It is a `Guid`, a `Guid?` or a Whizbang id, and it
stays readable.

### Before (causes WHIZ149)

```csharp{title="WHIZ149: before" description="Protected member with no data subject" framework="NET10" category="Diagnostics" difficulty="BEGINNER" tags=["Diagnostics", "Data Protection", "WHIZ149"] testFile="ProtectedDataAnalyzerTests.cs" testMethod="AProtectedMember_WithNoSubjectId_ReportsWHIZ149Async" tests=["ProtectedDataAnalyzerTests.AProtectedMember_WithNoSubjectId_ReportsWHIZ149Async"]}
public sealed record PatientAdmitted(
    Guid PatientId,
    [Protected(DataClass.Health)] string Diagnosis) : IEvent;   // WHIZ149
```

### After (no diagnostic)

```csharp{title="WHIZ149: after" description="The subject id declared, here on a base type" framework="NET10" category="Diagnostics" difficulty="BEGINNER" tags=["Diagnostics", "Data Protection", "WHIZ149"] testFile="ProtectedDataAnalyzerTests.cs" testMethod="ASubjectIdOnABaseType_SatisfiesADerivedEventsProtectedMemberAsync" tests=["ProtectedDataAnalyzerTests.ASubjectIdOnABaseType_SatisfiesADerivedEventsProtectedMemberAsync"]}
public abstract record PatientEvent([property: DataSubjectId] Guid PatientId) : IEvent;

public sealed record PatientAdmitted(Guid PatientId, [property: Protected(DataClass.Health)] string Diagnosis)
    : PatientEvent(PatientId);
```

## Suppressing

WHIZ149 is an error and should not be suppressed: with it suppressed, every write of the message fails with
`ProtectedDataException`, because a protected value is never written without its subject's key.

## Related

- [Subject data protection](../../fundamentals/security/subject-data-protection#analyzers)
- [WHIZ146: Protected member's subject is ambiguous](whiz146)
- [WHIZ148: Data subject id has an unsupported type](whiz148)

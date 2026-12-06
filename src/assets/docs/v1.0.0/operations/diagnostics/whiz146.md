---
title: "WHIZ146: Protected member's subject is ambiguous"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Error diagnostic when a protected member does not name its subject: the type has more than one [DataSubjectId]
  member and the member sets no Subject, or Subject names a member that is not a subject id.
tags:
  - diagnostics
  - data-protection
  - gdpr
  - subjects
  - analyzer
codeReferences:
  - src/Whizbang.Generators/ProtectedDataAnalyzer.cs
  - src/Whizbang.Generators/Utilities/ProtectedDataResolver.cs
  - src/Whizbang.Core/Attributes/ProtectedAttribute.cs
testReferences:
  - tests/Whizbang.Generators.Tests/ProtectedDataAnalyzerTests.cs
---

# WHIZ146: Protected member's subject is ambiguous

**Severity**: Error
**Category**: Data protection (`Whizbang.DataProtection`)

## Description

A message may carry more than one subject, a transfer between two parties for example. Each protected value then
belongs to exactly one of them, so erasing one subject erases exactly that subject's values. When a type (counting its
base types) has more than one `[DataSubjectId]` member, every protected member must say whose it is with
`Subject = nameof(...)`. The diagnostic is also raised when `Subject` names a member that is not a `[DataSubjectId]`
member. With a single subject id, `Subject` is not needed.

{verified: ProtectedDataAnalyzerTests.TwoSubjects_AndAMemberNamingNone_OrNamingANonSubject_ReportWHIZ146Async}

## Diagnostic Message

```text
Protected member '{Member}' of '{Type}' does not name its subject: {Reason}. Set Subject = nameof(...) to the [DataSubjectId] member whose subject the value belongs to.
```

`{Reason}` is either `the type has {N} [DataSubjectId] members` or `'{Name}' is not a [DataSubjectId] member`.

## How to Fix

Set `Subject = nameof(...)` on each protected member to the `[DataSubjectId]` member whose subject the value belongs to. Use `nameof` rather than a string so a rename keeps it correct.

### Before (causes WHIZ146)

```csharp{title="WHIZ146: before" description="Protected member's subject is ambiguous" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Data Protection", "WHIZ146"] testFile="ProtectedDataAnalyzerTests.cs" testMethod="TwoSubjects_AndAMemberNamingNone_OrNamingANonSubject_ReportWHIZ146Async" tests=["ProtectedDataAnalyzerTests.TwoSubjects_AndAMemberNamingNone_OrNamingANonSubject_ReportWHIZ146Async"]}
public sealed record TransferSent(
    [DataSubjectId] Guid PayerId,
    [DataSubjectId] Guid PayeeId,
    [Protected(DataClass.Financial)] string Note,                       // WHIZ146: whose?
    [Protected(DataClass.Financial, Subject = "Nobody")] string Memo) : IEvent; // WHIZ146
```

### After (no diagnostic)

```csharp{title="WHIZ146: after" description="The corrected declaration" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Data Protection", "WHIZ146"] testFile="ProtectedDataAnalyzerTests.cs" testMethod="AValidDeclaration_ReportsNothingAsync" tests=["ProtectedDataAnalyzerTests.AValidDeclaration_ReportsNothingAsync"]}
public sealed record TransferSent(
    [DataSubjectId] Guid PayerId,
    [DataSubjectId] Guid PayeeId,
    [Protected(DataClass.Financial, Subject = nameof(PayerId))] string Note,
    [Protected(DataClass.Financial, Subject = nameof(PayeeId))] string Memo) : IEvent;
```

## Suppressing

WHIZ146 is an error and should not be suppressed: a suppressed declaration builds, but leaves a protected value where
erasure cannot reach it or keys it under the wrong subject.

## Related

- [Subject data protection](../../fundamentals/security/subject-data-protection#analyzers)
- [Declaring protected data](../../fundamentals/security/subject-data-protection#declaring-protected-data)

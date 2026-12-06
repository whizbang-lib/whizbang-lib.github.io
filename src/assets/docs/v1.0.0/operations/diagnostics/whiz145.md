---
title: 'WHIZ145: Protected value used as an identifier or key'
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Error diagnostic when a [Protected] member is also a [StreamId] or a [SupersedingKey]. Identifiers are stored in
  the clear and are never erased.
tags:
  - diagnostics
  - data-protection
  - gdpr
  - identifiers
  - streams
  - superseding
  - analyzer
codeReferences:
  - src/Whizbang.Generators/ProtectedDataAnalyzer.cs
  - src/Whizbang.Generators/Utilities/ProtectedDataResolver.cs
  - src/Whizbang.Core/Attributes/ProtectedAttribute.cs
testReferences:
  - tests/Whizbang.Generators.Tests/ProtectedDataAnalyzerTests.cs
---

# WHIZ145: Protected value used as an identifier or key

**Severity**: Error
**Category**: Data protection (`Whizbang.DataProtection`)

## Description

Sensitive data must never be an identifier. A stream id and a superseding key are copied into columns and
indexes that are read without any key and that a key destroy cannot reach,
so a value used as one would survive the erasure of its subject. The analyzer reports each `[Protected]` member that is
also marked `[StreamId]` or `[SupersedingKey]`; the message names which.

{verified: ProtectedDataAnalyzerTests.AProtectedStreamIdOrSupersedingKey_ReportsWHIZ145Async}

## Diagnostic Message

```text
'{Member}' is [Protected] and also [{StreamId|SupersedingKey}]. Identifiers and keys are stored in the clear and are never erased: identify the stream or key by a value that is not sensitive.
```

## How to Fix

Identify the stream or the superseding key by a value that is not sensitive (an opaque id), and keep the sensitive value as an ordinary protected member.

### Before (causes WHIZ145)

```csharp{title="WHIZ145: before" description="Protected value used as an identifier or key" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Data Protection", "WHIZ145"] testFile="ProtectedDataAnalyzerTests.cs" testMethod="AProtectedStreamIdOrSupersedingKey_ReportsWHIZ145Async" tests=["ProtectedDataAnalyzerTests.AProtectedStreamIdOrSupersedingKey_ReportsWHIZ145Async"]}
public sealed record EmailChanged(
    [DataSubjectId] Guid CustomerId,
    [property: StreamId, Protected(DataClass.PersonalData)] Guid Account,     // WHIZ145
    [SupersedingKey, Protected(DataClass.PersonalData)] string Email) : IEvent; // WHIZ145
```

### After (no diagnostic)

```csharp{title="WHIZ145: after" description="The corrected declaration" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Data Protection", "WHIZ145"] testFile="ProtectedDataAnalyzerTests.cs" testMethod="AValidDeclaration_ReportsNothingAsync" tests=["ProtectedDataAnalyzerTests.AValidDeclaration_ReportsNothingAsync"]}
public sealed record EmailChanged(
    [DataSubjectId] Guid CustomerId,
    [property: StreamId] Guid AccountId,                // an opaque id, not sensitive
    [SupersedingKey] string Field,                       // what changed, not the value
    [Protected(DataClass.PersonalData)] string Email) : IEvent;
```

## Suppressing

WHIZ145 is an error and should not be suppressed: a suppressed declaration builds, but leaves a protected value where
erasure cannot reach it or keys it under the wrong subject.

## Related

- [Subject data protection](../../fundamentals/security/subject-data-protection#analyzers)
- [WHIZ144: Data subject id is protected](whiz144)
- [Superseding events: the key](../../fundamentals/events/superseding-events#the-key)

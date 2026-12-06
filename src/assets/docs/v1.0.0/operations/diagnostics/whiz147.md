---
title: 'WHIZ147: Protected member outside a command or event'
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Error diagnostic when [Protected] is declared on a type that is not a command or an event. In this release only
  message members are encrypted, so the value would be stored in plaintext.
tags:
  - diagnostics
  - data-protection
  - gdpr
  - perspectives
  - analyzer
codeReferences:
  - src/Whizbang.Generators/ProtectedDataAnalyzer.cs
  - src/Whizbang.Generators/Utilities/ProtectedDataResolver.cs
  - src/Whizbang.Core/Attributes/ProtectedAttribute.cs
testReferences:
  - tests/Whizbang.Generators.Tests/ProtectedDataAnalyzerTests.cs
---

# WHIZ147: Protected member outside a command or event

**Severity**: Error
**Category**: Data protection (`Whizbang.DataProtection`)

## Description

In this release the pipeline encrypts the protected members of **commands and events** (types that implement
`ICommand` or `IEvent`). A `[Protected]` attribute anywhere else, on a perspective model, a DTO or a nested value type,
would not be acted on: the value would be stored in plaintext while the code reads as if it were protected. The build
refuses it instead.

Protected members on perspective models, with per-member projection storage and a lens query guard, are planned; see
[What is planned](../../fundamentals/security/subject-data-protection#what-is-planned).

{verified: ProtectedDataAnalyzerTests.AProtectedMemberOutsideACommandOrEvent_ReportsWHIZ147Async}

## Diagnostic Message

```text
'{Member}' is [Protected] on '{Type}', which is not a command or an event. Protected members are encrypted on commands and events: move the value onto the message, or mark the message's member that holds it.
```

## How to Fix

Declare the protected value on the command or event that carries it. A read model that applies the event receives the decrypted value in its `Apply` method, as before.

### Before (causes WHIZ147)

```csharp{title="WHIZ147: before" description="Protected member outside a command or event" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Data Protection", "WHIZ147"] testFile="ProtectedDataAnalyzerTests.cs" testMethod="AProtectedMemberOutsideACommandOrEvent_ReportsWHIZ147Async" tests=["ProtectedDataAnalyzerTests.AProtectedMemberOutsideACommandOrEvent_ReportsWHIZ147Async"]}
public sealed class Address {
  [DataSubjectId] public Guid OwnerId { get; set; }
  [Protected(DataClass.PersonalData)] public string? Street { get; set; }   // WHIZ147
}
```

### After (no diagnostic)

```csharp{title="WHIZ147: after" description="The corrected declaration" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Data Protection", "WHIZ147"] testFile="ProtectedDataAnalyzerTests.cs" testMethod="AValidDeclaration_ReportsNothingAsync" tests=["ProtectedDataAnalyzerTests.AValidDeclaration_ReportsNothingAsync"]}
public sealed record AddressChanged(
    [DataSubjectId] Guid OwnerId,
    [Protected(DataClass.PersonalData)] string? Street) : IEvent;
```

## Suppressing

WHIZ147 is an error and should not be suppressed: a suppressed declaration builds, but leaves a protected value where
erasure cannot reach it or keys it under the wrong subject.

## Related

- [Subject data protection](../../fundamentals/security/subject-data-protection#analyzers)
- [Declaring protected data](../../fundamentals/security/subject-data-protection#declaring-protected-data)

---
title: "WHIZ233: Type Can't Read the Message It Represents"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  The sender's message contract lock says what the message holds.
tags:
  - diagnostics
  - message-contracts
  - versioning
codeReferences:
  - src/Whizbang.Generators/Analyzers/RepresentsMessageAnalyzer.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/RepresentsMessageAnalyzerTests.cs
  - tests/Whizbang.Core.Integration.Tests/ContractLocks/ContractLockBuildTests.cs
---

# WHIZ233: Type Can't Read the Message It Represents

**Severity**: Error

## Description

{verified: RepresentsMessageAnalyzerTests.AMessageWithANameOfItsOwn_IsFoundInItsLocksByTheTypeItIsSentAsAsync, RepresentsMessageAnalyzerTests.TheSendersLock_SaysWhetherTheTypeCanReadItAsync, RepresentsMessageAnalyzerTests.ALockFromAnotherProjectsFolder_IsTheSenders_AndNotThisProjectsAsync, ContractLockBuildTests.ATypeThatRepresentsAnotherServicesMessage_IsCheckedAgainstTheSendersLock_AndNeverLockedAsync}

The sender's message contract lock says what the message holds. A member this type requires has to be in it, with a
type this one can hold.

## Diagnostic Message

```text
'{type}' can't read message '{message}': {problem}
```

## How to Fix

The message names the member. Make it optional, or give it a type that can hold what the sender writes. If your copy of the sender's lock is old, replace it with the current one.

## Related

- [Reading a message as your own type](../../fundamentals/events/reading-a-message-as-your-own-type)

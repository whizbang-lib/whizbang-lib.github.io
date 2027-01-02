---
title: "WHIZ230: Type Can't Represent a Message"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  A type that stands for another service's message is read in its place, so it has to be a message that can be
  created, and only that.
tags:
  - diagnostics
  - message-contracts
  - versioning
codeReferences:
  - src/Whizbang.Generators/Analyzers/RepresentsMessageAnalyzer.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/RepresentsMessageAnalyzerTests.cs
---

# WHIZ230: Type Can't Represent a Message

**Severity**: Error

## Description

{verified: RepresentsMessageAnalyzerTests.WhereItCannotWork_IsAnErrorThatSaysWhyAsync, RepresentsMessageAnalyzerTests.OneTypeThatNamesAVersionTwice_IsAnErrorAsync}

A type that stands for another service's message is read in its place, so it has to be a message that can be
created, and only that.

## Diagnostic Message

```text
'{type}' can't represent a message: {problem}
```

## How to Fix

The message says why. The type has to be an event or a command, not abstract and not generic, and the message is named by its full type name and its assembly: `[RepresentsMessage("Domain.Events.CartCreated, Domain.Contracts")]`.

## Related

- [Reading a message as your own type](../../fundamentals/events/reading-a-message-as-your-own-type)

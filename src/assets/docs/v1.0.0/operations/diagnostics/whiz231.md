---
title: "WHIZ231: Two Types Represent One Message"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  One message is read as one type.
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

# WHIZ231: Two Types Represent One Message

**Severity**: Error

## Description

{verified: RepresentsMessageAnalyzerTests.TwoTypesForOneMessageAndVersion_IsAnErrorOnBothAsync, RepresentsMessageAnalyzerTests.AMessageSentFromTwoAssemblies_CanBeNamedUnderBoth_AndIsStillOneMessageAsync}

One message is read as one type. With two that claim it, which one would be chance.

## Diagnostic Message

```text
'{type}' and '{other type}' both represent {version} of message '{message}'. Keep one of them, or give them different versions.
```

## How to Fix

Keep one of the two types, or give each the `Version` it is made for.

## Related

- [Reading a message as your own type](../../fundamentals/events/reading-a-message-as-your-own-type)

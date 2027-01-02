---
title: "WHIZ232: Represented Message Is Here Already"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Warning
description: >-
  A type that stands for a message is for a service without the sender's code.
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

# WHIZ232: Represented Message Is Here Already

**Severity**: Warning

## Description

{verified: RepresentsMessageAnalyzerTests.AMessageThatIsHere_IsAWarning_InThisProjectOrAReferencedOneAsync}

A type that stands for a message is for a service without the sender's code. Handle the real type, or drop the
reference to it.

## Diagnostic Message

```text
'{type}' represents message '{message}', and this project can use the real type '{real type}'. The real type is always the one used, so '{type}' is never read.
```

## How to Fix

Handle the real type and delete the other one, or drop the reference that brings the real type in.

## Related

- [Reading a message as your own type](../../fundamentals/events/reading-a-message-as-your-own-type)

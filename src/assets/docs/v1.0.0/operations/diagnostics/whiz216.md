---
title: "WHIZ216: Message Contract Versions Point at Each Other"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  A type may point at an earlier version of its message, which may point at an earlier one still, but the last
  of them has to be the message itself.
tags:
  - diagnostics
  - message-contracts
  - versioning
codeReferences:
  - src/Whizbang.Generators/Analyzers/MessageContractAnalyzer.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/MessageContractAnalyzerTests.cs
---

# WHIZ216: Message Contract Versions Point at Each Other

**Severity**: Error

## Description

{verified: MessageContractAnalyzerTests.TypesThatPointAtEachOther_AndAtThemselves_AreErrorsAsync}

A type may point at an earlier version of its message, which may point at an earlier one still, but the last of
them has to be the message itself.

## Diagnostic Message

```text
'{type}' names a type in [SchemaVersion(typeof(...))] that leads back to '{type}', so no type says which message this is. Let one of them give the message's name.
```

## How to Fix

Let one of the types name the message itself, as in `[SchemaVersion("cart-created", 1)]`, or take the attribute off the first version.

## Related

- [Message contract versions](../../fundamentals/events/message-contract-versions)

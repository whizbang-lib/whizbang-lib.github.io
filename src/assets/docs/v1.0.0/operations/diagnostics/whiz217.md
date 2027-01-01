---
title: "WHIZ217: Two Types Are the Same Message Contract Version"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  A message and version stand for one shape.
tags:
  - diagnostics
  - message-contracts
  - versioning
codeReferences:
  - src/Whizbang.Generators/Analyzers/MessageContractAnalyzer.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/MessageContractAnalyzerTests.cs
  - tests/Whizbang.Generators.Tests/Analyzers/MessageContractFieldVersionTests.cs
---

# WHIZ217: Two Types Are the Same Message Contract Version

**Severity**: Error

## Description

{verified: MessageContractAnalyzerTests.OneVersionTwice_AndOnePinnedIdTwice_AreErrorsAsync, MessageContractAnalyzerTests.ALockBuild_StillReportsWhatItCannotPutRight_AndCarriesNothingAsync, MessageContractFieldVersionTests.AVersionAnotherClassHas_IsClaimedTwiceAsync}

A message and version stand for one shape. With two types for it, which of them a stored message becomes would be
chance.

## Diagnostic Message

```text
'{type}' and '{other type}' are both version {version} of message '{message}'. Give one of them the next version.
```

## How to Fix

Give one of the two types the next version, then lock it. Versions claimed by members count too: a class whose `[InVersions]` reaches version 3 is version 3.

## Related

- [Message contract versions](../../fundamentals/events/message-contract-versions)

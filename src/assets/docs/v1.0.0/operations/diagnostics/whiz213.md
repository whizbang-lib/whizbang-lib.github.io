---
title: "WHIZ213: Message Contract Version Out of Order"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  A version that was skipped, or that is lower than the latest one locked, leaves a gap no converter can
  cross.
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

# WHIZ213: Message Contract Version Out of Order

**Severity**: Error

## Description

{verified: MessageContractAnalyzerTests.AVersionThatSkips_AndAVersionWithNoReason_AreErrorsAsync, MessageContractFieldVersionTests.AVersionNothingMakes_IsSkippedAsync}

A version that was skipped, or that is lower than the latest one locked, leaves a gap no converter can cross.

## Diagnostic Message

```text
'{type}' is version {version} of message '{message}', but the next version is {next version}. Versions go up by one, so a reader knows it has every step between two of them.
```

## How to Fix

Use the version the message names. If two branches both added the same version, keep the one that was merged first and give yours the next number.

## Related

- [Message contract versions](../../fundamentals/events/message-contract-versions)

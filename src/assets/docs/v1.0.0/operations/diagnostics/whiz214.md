---
title: "WHIZ214: Message Contract Version Needs a Reason"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  The reason is copied into the message contract lock, where it tells the teams that read the message what the
  change was for.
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

# WHIZ214: Message Contract Version Needs a Reason

**Severity**: Error

## Description

{verified: MessageContractAnalyzerTests.AVersionThatSkips_AndAVersionWithNoReason_AreErrorsAsync, MessageContractFieldVersionTests.AVersionWithNoReasonAnywhere_IsMissingOneAsync}

The reason is copied into the message contract lock, where it tells the teams that read the message what the change
was for.

## Diagnostic Message

```text
'{type}' is version {version} of message '{message}' and does not say why. Add Reason = "..." to its [SchemaVersion]. Set WhizbangRequireContractReason to false to turn this rule off.
```

## How to Fix

Add a `Reason` to the `[SchemaVersion]` or `[InVersions]` that makes the version. Say why it changed, not what changed: the lock already lists the members. To turn the rule off for a project, set `<WhizbangRequireContractReason>false</WhizbangRequireContractReason>`.

## Related

- [Message contract versions](../../fundamentals/events/message-contract-versions)

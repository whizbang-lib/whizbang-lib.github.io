---
title: "WHIZ223: Message Contract Lock To Write"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Info
description: >-
  Reported only by a lock command.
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

# WHIZ223: Message Contract Lock To Write

**Severity**: Info

## Description

{verified: MessageContractAnalyzerTests.ALockBuild_CarriesEachFile_InsteadOfTheErrorItPutsRightAsync, MessageContractAnalyzerTests.AnUpdate_CarriesTheRewriteOfWhatChangedAsync, MessageContractAnalyzerTests.AMessageAnotherGeneratorWrote_IsCheckedAndLockedTooAsync, MessageContractFieldVersionTests.AFormerNameTwoFieldsHad_IsAnErrorToo_AndAFieldMayHaveItsOwnNameBackAsync}

Reported only by a lock command. The build writes the file it carries.

## Diagnostic Message

```text
Version {version} of message '{message}' is ready to lock
```

## How to Fix

Nothing to fix. A lock command reports one for each file it writes, and an ordinary build never does.

## Related

- [Message contract locking](../../fundamentals/events/message-contract-locking)

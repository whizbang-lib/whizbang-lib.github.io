---
title: "WHIZ215: Message Contract Lock Can't Be Used"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  A lock that can't be read is never treated as one that isn't there, because that would let a changed message
  through.
tags:
  - diagnostics
  - message-contracts
  - versioning
codeReferences:
  - src/Whizbang.Generators/Analyzers/MessageContractAnalyzer.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/MessageContractAnalyzerTests.cs
  - tests/Whizbang.Generators.Tests/Analyzers/RepresentsMessageAnalyzerTests.cs
  - tests/Whizbang.Core.Integration.Tests/ContractLocks/ContractLockBuildTests.cs
---

# WHIZ215: Message Contract Lock Can't Be Used

**Severity**: Error

## Description

{verified: MessageContractAnalyzerTests.ALockFileThatCannotBeUsed_IsTheOnlyErrorAsync, MessageContractAnalyzerTests.ALockBuild_StillReportsWhatItCannotPutRight_AndCarriesNothingAsync, RepresentsMessageAnalyzerTests.ASendersLockThatCannotBeRead_IsAnErrorAsync, ContractLockBuildTests.ALockANewerVersionWrote_StopsTheBuildAndTheLock_AndIsLeftAloneAsync}

A lock that can't be read is never treated as one that isn't there, because that would let a changed message
through.

## Diagnostic Message

```text
The message contract lock '{file}' can't be used: {problem}
```

## How to Fix

The message says what is wrong with the file. Merge conflict markers, broken JSON and an empty file are fixed by restoring the file from Git. A file written by a newer Whizbang needs that version, or a later one, in this project. Don't edit a lock by hand.

## Related

- [Message contract locking](../../fundamentals/events/message-contract-locking)

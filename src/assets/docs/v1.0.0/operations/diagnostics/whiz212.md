---
title: "WHIZ212: Messages Have No Message Contract Locks"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  The first lock records every message as it is now.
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

# WHIZ212: Messages Have No Message Contract Locks

**Severity**: Error

## Description

{verified: MessageContractAnalyzerTests.AProjectThatNeverLocked_GetsOneErrorWithBothCommandsAsync, MessageContractAnalyzerTests.AnEmptyMode_IsAnOrdinaryBuildAsync, RepresentsMessageAnalyzerTests.ALockFromAnotherProjectsFolder_IsTheSenders_AndNotThisProjectsAsync, ContractLockBuildTests.TheFirstLock_RecordsEveryMessage_AndOrdinaryBuildsNeverWriteAsync}

The first lock records every message as it is now. From then on a change to a message needs a new version.

## Diagnostic Message

```text
This project declares {count} message(s) and no message contract locks. Run 'whizbang contracts lock --new' or 'dotnet build -p:WhizbangLockContracts=new' once, and commit .whizbang/contracts. To leave the project out of message contract locking, set WhizbangContractLocks to false.
```

## How to Fix

Record every message as it is now, once, and commit `.whizbang/contracts`:

```bash{title="Lock a new version" description="Records every message of the project as it is now." category="Diagnostics" difficulty="BEGINNER" tags=["diagnostics", "message-contracts"]}
whizbang contracts lock --new
# or, with nothing to install:
dotnet build -p:WhizbangLockContracts=new
```

A project whose messages never leave it can opt out with `<WhizbangContractLocks>false</WhizbangContractLocks>`.

## Related

- [Message contract locking](../../fundamentals/events/message-contract-locking)

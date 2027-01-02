---
title: "WHIZ211: Message Contract Version Not Locked"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  The message contract lock is the record every later change is compared with, so a version isn't complete
  until its lock is committed.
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

# WHIZ211: Message Contract Version Not Locked

**Severity**: Error

## Description

{verified: MessageContractAnalyzerTests.AnAttributedChange_StillNeedsItsLockAsync, MessageContractFieldVersionTests.AnAddedField_MakesTheNextVersion_AndTheOldOneStillMatchesAsync, MessageContractFieldVersionTests.ARenamedClassThatAlsoChanged_KeepsItsHistoryAsync}

The message contract lock is the record every later change is compared with, so a version isn't complete until its
lock is committed.

## Diagnostic Message

```text
'{type}' is version {version} of message '{message}', which is not locked. Run 'whizbang contracts lock --new' or 'dotnet build -p:WhizbangLockContracts=new', and commit the file it writes.
```

## How to Fix

Lock the version and commit the file it writes:

```bash{title="Lock a new version" description="Writes the lock file of the version the code already declares." category="Diagnostics" difficulty="BEGINNER" tags=["diagnostics", "message-contracts"]}
whizbang contracts lock --new
# or, with nothing to install:
dotnet build -p:WhizbangLockContracts=new
```

## Related

- [Message contract locking](../../fundamentals/events/message-contract-locking)

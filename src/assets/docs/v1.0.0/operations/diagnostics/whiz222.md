---
title: "WHIZ222: Lock Command Has No Mode"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Locking a change as a new version and rewriting an unreleased one leave different histories, so neither is
  assumed.
tags:
  - diagnostics
  - message-contracts
  - versioning
codeReferences:
  - src/Whizbang.Generators/Analyzers/MessageContractAnalyzer.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/MessageContractAnalyzerTests.cs
  - tests/Whizbang.Core.Integration.Tests/ContractLocks/ContractLockBuildTests.cs
---

# WHIZ222: Lock Command Has No Mode

**Severity**: Error

## Description

{verified: MessageContractAnalyzerTests.ALockBuildWithoutAMode_AsksForOneAsync, ContractLockBuildTests.ALockWithoutAMode_AsksForOne_AndWritesNothingAsync}

Locking a change as a new version and rewriting an unreleased one leave different histories, so neither is assumed.

## Diagnostic Message

```text
WhizbangLockContracts is '{value}'. Set it to 'new' to lock each changed message as a new version, or to 'update' to rewrite versions that were never released.
```

## How to Fix

Say which one you mean: `-p:WhizbangLockContracts=new` or `-p:WhizbangLockContracts=update`.

## Related

- [Message contract locking](../../fundamentals/events/message-contract-locking)

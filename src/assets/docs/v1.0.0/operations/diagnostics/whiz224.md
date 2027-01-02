---
title: "WHIZ224: A Released Message Contract Version Can't Be Updated"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Other services and stored events already depend on a released version, so rewriting its lock would leave
  them with a shape nobody recorded.
tags:
  - diagnostics
  - message-contracts
  - versioning
codeReferences:
  - src/Whizbang.Generators/build/SoftwareExtravaganza.Whizbang.Generators.ContractLocks.targets
testReferences:
  - tests/Whizbang.Core.Integration.Tests/ContractLocks/ContractLockBuildTests.cs
---

# WHIZ224: A Released Message Contract Version Can't Be Updated

**Severity**: Error

## Description

{verified: ContractLockBuildTests.AnUpdate_RewritesAVersion_UntilItIsReleasedAsync}

Other services and stored events already depend on a released version, so rewriting its lock would leave them with
a shape nobody recorded.

## Diagnostic Message

```text
A released message contract version can't be updated: {details}. Nothing was written. Give each change a new version, then run 'whizbang contracts lock --new' or 'dotnet build -p:WhizbangLockContracts=new'.
```

## How to Fix

Add a new version: put its number and reason on the change and run the command with `new`. Nothing was written, for any message.

## Related

- [Message contract locking](../../fundamentals/events/message-contract-locking)

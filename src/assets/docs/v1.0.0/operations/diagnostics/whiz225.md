---
title: "WHIZ225: The Message Contracts Were Not Locked"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  A lock is written whole or not at all.
tags:
  - diagnostics
  - message-contracts
  - versioning
codeReferences:
  - src/Whizbang.Generators/build/SoftwareExtravaganza.Whizbang.Generators.ContractLocks.targets
testReferences:
  - tests/Whizbang.Core.Integration.Tests/ContractLocks/ContractLockBuildTests.cs
---

# WHIZ225: The Message Contracts Were Not Locked

**Severity**: Error

## Description

{verified: ContractLockBuildTests.AnUpdate_WithASharedRepositoryItCannotSee_IsRefusedAsync, ContractLockBuildTests.WhenAFileCannotBeWritten_TheOthersAreTakenBackAsync}

A lock is written whole or not at all. When something stands in the way, every file stays as it was.

## Diagnostic Message

```text
The message contracts were not locked: {details}
```

## How to Fix

The message says what stopped it. `update` needs to see the shared branch to know what was released: in a shallow clone, fetch it first. If the branch has another name than the repository's default, set `<WhizbangSharedBranch>`. If a file could not be written, check that it isn't read-only, then run the command again.

## Related

- [Message contract locking](../../fundamentals/events/message-contract-locking)

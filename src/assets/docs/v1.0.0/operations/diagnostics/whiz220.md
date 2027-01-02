---
title: "WHIZ220: Type Has a Locked Message's Name but Not Its Pinned Id"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Events stored under the name belong to the locked message.
tags:
  - diagnostics
  - message-contracts
  - versioning
codeReferences:
  - src/Whizbang.Generators/Analyzers/MessageContractAnalyzer.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/MessageContractAnalyzerTests.cs
---

# WHIZ220: Type Has a Locked Message's Name but Not Its Pinned Id

**Severity**: Error

## Description

{verified: MessageContractAnalyzerTests.AKeyOrAPinnedIdThatChanged_IsAnErrorAsync}

Events stored under the name belong to the locked message. A new message that took the name would be handed its
history.

## Diagnostic Message

```text
'{type}' has the name of locked message '{message}' but not its pinned id. If it is that message, restore its [PinnedId]. If it is a new one, give it a name of its own with [SchemaVersion("...", 1)].
```

## How to Fix

Restore the `[PinnedId]` if the type is that message. If it is a new message, give it a name of its own with `[SchemaVersion("...", 1)]`.

## Related

- [The pinned type ledger](../../fundamentals/identity/pinned-type-ledger)

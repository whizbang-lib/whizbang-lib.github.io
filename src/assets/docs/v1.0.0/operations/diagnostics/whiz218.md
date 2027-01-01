---
title: "WHIZ218: Two Messages Share a Pinned Id"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  A pinned id says which message a type is after it was renamed.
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

# WHIZ218: Two Messages Share a Pinned Id

**Severity**: Error

## Description

{verified: MessageContractAnalyzerTests.OneVersionTwice_AndOnePinnedIdTwice_AreErrorsAsync}

A pinned id says which message a type is after it was renamed. Two types with one id leave no way to tell which of
them has the history.

## Diagnostic Message

```text
'{type}' and '{other type}' have the same [PinnedId]. Give the newer one an id of its own.
```

## How to Fix

Give the newer type an id of its own. This usually comes from copying a class together with its attribute.

## Related

- [The pinned type ledger](../../fundamentals/identity/pinned-type-ledger)

---
title: "WHIZ219: Locked Message Was Given Another Name"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  The name is what other services and stored events know the message by.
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

# WHIZ219: Locked Message Was Given Another Name

**Severity**: Error

## Description

{verified: MessageContractAnalyzerTests.AKeyOrAPinnedIdThatChanged_IsAnErrorAsync}

The name is what other services and stored events know the message by. Under a new name it would be a different
message with no history.

## Diagnostic Message

```text
'{type}' is locked as message '{message}' and now gives another name. A message keeps the name it was first locked with: use [SchemaVersion("{message}", ...)], or leave the name out.
```

## How to Fix

Use the name in the message, or leave it out. A message's name can't change after its first lock. Rename the class instead: its name and history stay.

## Related

- [Message contract versions](../../fundamentals/events/message-contract-versions)

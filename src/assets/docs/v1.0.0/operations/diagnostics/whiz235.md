---
title: "WHIZ235: A Former Name Can't Be Right"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  [FormerName] gives a member of a type messages carry a name it had before it was renamed.
tags:
  - diagnostics
  - message-contracts
  - versioning
codeReferences:
  - src/Whizbang.Generators/Analyzers/FieldVersionCheck.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/MessageContractFieldVersionTests.cs
---

# WHIZ235: A Former Name Can't Be Right

**Severity**: Error

## Description

{verified: MessageContractFieldVersionTests.AFormerNameThatCanNotBeRight_IsAnErrorAsync}

[FormerName] gives a member of a type messages carry a name it had before it was renamed. The name has to have been
that member's alone. A message's own members use [InVersions].

## Diagnostic Message

```text
[FormerName] on '{type}.{member}' can't be right: {problem}
```

## How to Fix

The message says what is wrong. Use the exact earlier name, once, on the member that had it. A message's own members say their earlier names with `[InVersions(..., Name = "Old")]`.

## Related

- [Message contract versions](../../fundamentals/events/message-contract-versions)

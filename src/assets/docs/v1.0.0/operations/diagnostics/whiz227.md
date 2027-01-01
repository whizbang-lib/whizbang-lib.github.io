---
title: "WHIZ227: Member Versions Can't Be Right"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Each [InVersions] on a member names versions from 1 up, in order, that no other one on the member names.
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

# WHIZ227: Member Versions Can't Be Right

**Severity**: Error

## Description

{verified: MessageContractFieldVersionTests.VersionsThatCannotBeRight_AreAnErrorThatSaysWhyAsync}

Each [InVersions] on a member names versions from 1 up, in order, that no other one on the member names.

## Diagnostic Message

```text
The versions given for '{type}.{member}' can't be right: {problem}
```

## How to Fix

The message says what is wrong. Versions start at 1, `From` isn't after `Through`, and no two `[InVersions]` of one member cover the same version.

## Related

- [Message contract versions](../../fundamentals/events/message-contract-versions)

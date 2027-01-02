---
title: "WHIZ234: A Member's Former Name Can't Be Read"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  A message written before a member was renamed is read into it after construction.
tags:
  - diagnostics
  - message-contracts
  - versioning
codeReferences:
  - src/Whizbang.Generators/Analyzers/FieldVersionCheck.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/MessageContractFieldVersionTests.cs
  - tests/Whizbang.Generators.Tests/Analyzers/RepresentsMessageAnalyzerTests.cs
---

# WHIZ234: A Member's Former Name Can't Be Read

**Severity**: Error

## Description

{verified: MessageContractFieldVersionTests.AFormerNameNothingCanReadInto_IsAnErrorAsync, MessageContractFieldVersionTests.ACarriedTypesFormerNameNothingCanReadInto_IsAnErrorAsync, RepresentsMessageAnalyzerTests.ARepresentation_CanSayWhichNamesItsMembersHadAsync}

A message written before a member was renamed is read into it after construction. A member without a setter, or in
a struct, would lose the value.

## Diagnostic Message

```text
'{type}.{member}' can't be read from messages that call it '{former name}': generated code can't set it once '{type}' is constructed. Give it a set accessor, or an init accessor in a class that isn't generic.
```

## How to Fix

Give the member a `set` accessor, or an `init` accessor in a class that isn't generic. Messages written before the rename are read into it after construction.

## Related

- [Message contract versions](../../fundamentals/events/message-contract-versions)

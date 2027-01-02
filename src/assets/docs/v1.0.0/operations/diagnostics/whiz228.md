---
title: "WHIZ228: Two Members Have One Name"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  A name belongs to one member for as long as the message exists.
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

# WHIZ228: Two Members Have One Name

**Severity**: Error

## Description

{verified: MessageContractFieldVersionTests.ANameThatChangesHands_IsAnErrorAsync, MessageContractFieldVersionTests.AFormerNameTwoFieldsHad_IsAnErrorToo_AndAFieldMayHaveItsOwnNameBackAsync, RepresentsMessageAnalyzerTests.ARepresentation_CanSayWhichNamesItsMembersHadAsync}

A name belongs to one member for as long as the message exists. A message at version 1 doesn't say its version, so
a name that changed hands would put an old value in the wrong member.

## Diagnostic Message

```text
'{type}.{member}' is called '{name}' in version {version}, and '{type}.{other member}' in version {other version}. Nothing tells whose value an older message holds under it: give one of them another name.
```

## How to Fix

Give one of the two members a name no member of the message has had.

## Related

- [Message contract versions](../../fundamentals/events/message-contract-versions)

---
title: "WHIZ229: InVersions Outside a Message"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Versions belong to a message.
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

# WHIZ229: InVersions Outside a Message

**Severity**: Error

## Description

{verified: MessageContractFieldVersionTests.OnATypeThatIsNotAMessage_ItIsAnErrorAsync}

Versions belong to a message. A type used inside several messages would need a different version for each of them.

## Diagnostic Message

```text
[InVersions] on '{type}.{member}' has no effect: '{type}' is not a message, and its members are part of whichever message uses it. Version the message instead, and mark a renamed member [FormerName].
```

## How to Fix

Take `[InVersions]` off. Give each message that carries the type a new version, and mark a renamed member `[FormerName("OldName")]`.

## Related

- [Message contract versions](../../fundamentals/events/message-contract-versions)

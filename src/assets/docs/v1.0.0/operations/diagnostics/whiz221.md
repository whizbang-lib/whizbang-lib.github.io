---
title: "WHIZ221: Locked Event Has No Type"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Events are never deleted with the class that described them.
tags:
  - diagnostics
  - message-contracts
  - versioning
codeReferences:
  - src/Whizbang.Generators/Analyzers/MessageContractAnalyzer.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/MessageContractAnalyzerTests.cs
  - tests/Whizbang.Core.Integration.Tests/ContractLocks/ContractLockCliTests.cs
---

# WHIZ221: Locked Event Has No Type

**Severity**: Error

## Description

{verified: MessageContractAnalyzerTests.ADeletedEvent_IsAnErrorAsync, ContractLockCliTests.AnEventRemovedAndRestored_BuildsAtEachStepAsync}

Events are never deleted with the class that described them. As long as one may be stored, a type that can read it
has to exist.

## Diagnostic Message

```text
Version {version} of event '{message}' is locked as '{locked type}', and no type in this project is that version or a later one. Its stored events can't be read without one: restore the type, or record that it was removed with 'whizbang contracts remove {message} --reason "..."'.
```

## How to Fix

Bring the class back, or record that it was removed on purpose:

```bash{title="Record or undo a removal" description="Either command lets the project build again." category="Diagnostics" difficulty="BEGINNER" tags=["diagnostics", "message-contracts", "cli"]}
whizbang contracts remove CartAbandoned --reason "Carts no longer expire"
whizbang contracts restore CartAbandoned
```

The locks stay either way. Only events ask for this, because only they stay stored after their class is gone.

## Related

- [whizbang contracts](../../tools/cli-contracts)

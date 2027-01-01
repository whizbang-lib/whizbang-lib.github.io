---
title: "WHIZ236: Removed Event Has a Type"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  A record that says an event was removed while its class is there would hide the class's later deletion.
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

# WHIZ236: Removed Event Has a Type

**Severity**: Error

## Description

{verified: MessageContractAnalyzerTests.ADeletedEventRecordedAsRemoved_Builds_AndItsClassIsRefusedWhileTheRecordIsThereAsync}

A record that says an event was removed while its class is there would hide the class's later deletion.

## Diagnostic Message

```text
Event '{message}' is recorded as removed ({reason}), and a type in this project still is it. Delete the type, or take the record back with 'whizbang contracts restore {message}'.
```

## How to Fix

Delete the class if the event is gone. If you want it back, take the record away with `whizbang contracts restore`.

## Related

- [whizbang contracts](../../tools/cli-contracts)

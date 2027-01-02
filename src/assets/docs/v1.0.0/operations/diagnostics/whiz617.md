---
title: 'WHIZ617: A Stored Type Name Is Resolved Outside the Shared Resolver'
pageType: troubleshooting
version: 1.0.0
description: >-
  A repository check: library code in the Whizbang repository turns a stored or
  received type name into a type without the shared resolver
category: Diagnostics
severity: Error
tags:
  - diagnostics
  - repository-check
  - type-identity
  - renames
  - analyzer
codeReferences:
  - tools/Whizbang.RepoAnalyzers/StoredTypeResolutionAnalyzer.cs
  - src/Whizbang.Core/Messaging/StoredTypeResolver.cs
testReferences:
  - tests/Whizbang.RepoAnalyzers.Tests/StoredTypeResolutionAnalyzerTests.cs
---

# WHIZ617: A Stored Type Name Is Resolved Outside the Shared Resolver

**Severity**: Error
**Raised by**: `Whizbang.RepoAnalyzers` (Roslyn analyzer)

This is a check on the Whizbang repository's own library code. It never ships in a package, so an application that uses Whizbang never sees it. See [Repository Checks and Diagnostic IDs](../../../contributors/repository-checks.md) for the whole block.

## What it means

The code asks `JsonContextRegistry` itself for the type behind a stored or received name (`GetTypeInfoByName`, `TryGetTypeByName`, `TryGetTypeByFullName` or `TryGetNameByDiscriminator`), called or passed as a delegate.

## Why it matters

Transports, the inbox, the outbox, the event store and offloaded bodies all read names that were written by another build. When each looked a name up its own way, a [rename](../../fundamentals/identity/pinned-type-ledger.md#what-a-rename-keeps) was understood by some of them and not by others, and the ones that did not understand it skipped the message without an error.

## The fix

Ask `StoredTypeResolver`. It answers for the names a type has now and the names it had before, from generated registrations only, so the answer is the same under native AOT.

A type that is itself the authority on names carries `[TypeNameAuthority]`. The resolver is the only one that should need it.

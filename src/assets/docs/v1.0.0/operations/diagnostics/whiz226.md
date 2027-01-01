---
title: "WHIZ226: Member Missing From Some Versions Has No Default"
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  A version without the member is read into the same class.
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

# WHIZ226: Member Missing From Some Versions Has No Default

**Severity**: Error

## Description

{verified: MessageContractFieldVersionTests.AFieldMissingFromAVersion_MustBeReadableWithoutItAsync}

A version without the member is read into the same class. A required member would refuse it, and a reference with
no default would be null where the class says it can't be.

## Diagnostic Message

```text
'{type}.{member}' isn't in every version of its message, so documents without it have to be readable. Make it nullable or give it a default, and don't mark it required.
```

## How to Fix

Make the member nullable, or give it a default, and take `required` off. Choose the default with care: every older message reads with it.

## Related

- [Message contract versions](../../fundamentals/events/message-contract-versions)

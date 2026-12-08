---
title: 'WHIZ153: Protected model member cannot be stored sealed'
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Error diagnostic when a protected perspective model member is promoted to a column ([PhysicalField], [VectorField]) or
  is not a scalar a document holds sealed, so its value would be stored where the sealing converter does not reach.
tags:
  - diagnostics
  - data-protection
  - gdpr
  - perspectives
  - analyzer
codeReferences:
  - src/Whizbang.Generators/ProtectedDataAnalyzer.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/ProtectedDocumentMembers.cs
testReferences:
  - tests/Whizbang.Generators.Tests/ProtectedDataAnalyzerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DataProtection/ProtectedDocumentMembersTests.cs
---

# WHIZ153: Protected model member cannot be stored sealed

**Severity**: Error
**Category**: Data protection (`Whizbang.DataProtection`)

## Description

A protected member of a perspective model is sealed by the converter that writes the model's document. Two kinds of
member escape it:

- **A promoted column.** A `[PhysicalField]` or `[VectorField]` member is written to a column of its own from the model's
  value, beside the document, so the column would hold the value in plaintext.
- **A value that is not one scalar.** A nested object, a collection or an enumeration is not one value the document can
  hold sealed and read back through Entity Framework. A protected model member is a string, a number, a Boolean, a `Guid`,
  a date or a time.

The build refuses both. If such a model reaches Entity Framework anyway, building its model fails with a
`ProtectedDataException` naming the member, so the value is never stored unsealed.

{verified: ProtectedDataAnalyzerTests.AProtectedModelMember_ThatIsPromotedOrNotAScalar_ReportsWHIZ153Async}

## Diagnostic Message

```text
Protected member '{Member}' of perspective model '{Model}' {is promoted to a column ([PhysicalField]) | is a '{Type}', which a document cannot hold sealed}.
```

## How to Fix

Keep the protected value a scalar member of the document: remove `[PhysicalField]` from it, or protect the scalar members
of a nested value on the model itself rather than the object that holds them.

## Suppressing

WHIZ153 is an error and should not be suppressed: building the Entity Framework model refuses the member anyway.

## Related

- [Protected projections](../../fundamentals/security/subject-data-protection#protected-projections)
- [WHIZ152](whiz152)

---
title: 'WHIZ038: Saga Declares No Abandon Timeframe'
pageType: troubleshooting
description: >-
  Error reported when a [Saga] or [Saga<TEventBase>] declares no AbandonAfter, or one that is not a positive duration
  in the form d.hh:mm:ss. Every saga declares how long a run may go without an outcome before it is abandoned and
  rolled back; there is no default.
version: 1.0.0
category: Diagnostics
severity: Error
tags:
  - diagnostics
  - sagas
  - abandon
  - deadline
  - code-fix
codeReferences:
  - src/Whizbang.Sagas.Generators/SagaGenerator.cs
  - src/Whizbang.Generators.CodeFixes/SagaAbandonAfterCodeFixProvider.cs
  - src/Whizbang.Sagas.Contracts/SagaAttribute.cs
  - src/Whizbang.Sagas/SagaAbandonRegistry.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Sagas/SagaGeneratorAbandonAfterTests.cs
---

# WHIZ038: Saga Declares No Abandon Timeframe

**Severity**: Error
**Category**: Whizbang.Sagas

## Description

{verified: SagaGeneratorAbandonAfterTests.Generator_SagaWithoutAbandonAfter_ReportsTheErrorAsync, SagaGeneratorAbandonAfterTests.Generator_AbandonAfterNotADuration_ReportsTheErrorAsync, SagaGeneratorAbandonAfterTests.Generator_AbandonAfterZeroOrNegative_ReportsTheErrorAsync}

Every saga declares how long a run may go without an outcome before it is abandoned: rolled back, refused new work and
closed. How long that is belongs to the domain, so the framework has no default, and a saga that does not say fails
the build. The error has three messages:

```text
Saga 'ImportCatalog' must declare AbandonAfter: how long a run may go without an outcome before it is abandoned and rolled back (for example AbandonAfter = "1.00:00:00" for one day)
Saga 'ImportCatalog' AbandonAfter 'two days' is not a duration in the form d.hh:mm:ss
Saga 'ImportCatalog' AbandonAfter must be greater than zero
```

The saga's types are still generated, so the build reports this one error rather than every use of a missing type.

## How to fix

Declare the timeframe on the attribute, in the invariant `TimeSpan` form `d.hh:mm:ss`:

```csharp{title="Declaring the abandon timeframe" category="Sagas" tests=["SagaGeneratorAbandonAfterTests.Generator_AbandonAfter_IsRegisteredByTheModuleInitializerAsync"]}
[Saga("ImportCatalog", AbandonAfter = "2.00:00:00")]
public partial class ImportCatalogSaga;
```

Choose it from real run durations: the longest time a run may legitimately take before it should be rolled back. A run
open past it when you deploy is abandoned and rolled back shortly after the deploy.

## Code fix

{verified: SagaGeneratorAbandonAfterTests.CodeFix_InsertsThePlaceholder_AndTheBuildStaysRedUntilItIsSetAsync, SagaGeneratorAbandonAfterTests.CodeFix_OfferedOnlyWhereItCanAddTheDeclarationAsync}

"Declare how long a run may take" inserts `AbandonAfter = "d.hh:mm:ss"` into the attribute. The placeholder is the
format itself, which is not a duration, so the build stays red with the second message until you replace it with the
real timeframe. Nothing compiles on a value nobody chose. The fix is offered only for an attribute that does not name
`AbandonAfter` yet.

## No suppression

The error is on from the start and has no documented severity override. `Whizbang:Sagas:Types:<SagaName>:AbandonAfter`
may override the declared value per environment, but never replaces the declaration, and this rule does not read it.

## Related

- [Closing the books: abandon timeframe](../../fundamentals/sagas/closing-the-books.md#abandon-timeframe)
- [Error reference](error-reference.md)

---
title: 'PerspectiveLivesDisagreeException: A Table and Its Model Disagree on Record Lives'
pageType: troubleshooting
version: 1.0.0
description: >-
  Startup stopped because a perspective table's catalog and its Entity Framework model disagree on whether the table
  keeps a stream's records by their life, so a read and a write would disagree on which record is live.
category: Diagnostics
order: 900
tags:
  - diagnostics
  - startup
  - perspectives
  - soft-delete
  - lives
  - entity-framework
codeReferences:
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/PerspectiveLivesAgreement.cs
  - src/Whizbang.Data.EFCore.Postgres/EFCorePerspectiveLives.cs
  - src/Whizbang.Data.EFCore.Postgres/PostgresDriverExtensions.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveLivesAgreementTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/GeneratedContextLivesAgreementTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PostgresDriverExtensionsTests.cs
---

# PerspectiveLivesDisagreeException: A Table and Its Model Disagree on Record Lives

**Raised by**: the `PerspectiveLives` [startup step](../startup/startup-pipeline#framework-steps), registered by the EF
Core Postgres driver and run on every instance after `Migrate`.
**Type**: `PerspectiveLivesDisagreeException` (namespace `Whizbang.Data.EFCore.Postgres.Perspectives`, an
`InvalidOperationException`). `Disagreements` lists each table, as a `PerspectiveLivesDisagreement` with the context,
the table, whether the model maps lives and the table's shape in the catalog.

{verified: PerspectiveLivesAgreementTests.TheStartupStep_RefusesADisagreement_NamingTheTableAndEachSideAsync, PerspectiveLivesAgreementTests.TheRefusal_CarriesItsTables_OrNoneWhenMadeFromAMessageAsync}

```text
Perspective tables whose catalog and Entity Framework model disagree on record lives, so a read and a write would disagree on which record is live: {one line per table};
```

## What it means

A perspective table keeps a stream's records by their life (its `deleted_id` column, keyed by `(id, deleted_id)`) or it
does not. The writes decide that from the table's catalog; reads through Entity Framework decide it from the context's
model, by whether it maps the row's life. When the two disagree, a read and a write disagree on which record is live, so
the step refuses before the instance becomes ready rather than let them. See
[the model and the catalog agree at startup](../infrastructure/migrations#perspective-lives-agree-at-startup).

Each line names the context and the table, and which side keeps lives:

| The line says | Which side keeps lives | What goes wrong |
| --- | --- | --- |
| `{Context} maps the lives of {table}, which has no deleted_id column: ... (has the perspective schema pass run on this database?)` | The model, not the table | Every read through the model fails, while writes go to the table as it is |
| `{table} keeps lives (deleted_id, {shape}) and {Context} maps none: ... (map the row's life, as the generated configuration does)` | The table, not the model | A read through the model takes a deleted record for a live one, while a write narrows to the live record |

{verified: PerspectiveLivesAgreementTests.AModelMappedBeforeTheSchemaPassRan_DisagreesWithTheCatalogAsync, PerspectiveLivesAgreementTests.AContextThatMapsNoLives_OverATableThatKeepsThem_DisagreesWithTheCatalog_InsideTheCallersTransactionAsync}

## What happens next

The step is blocking, so the refusal is logged at Error with the whole message, the step is recorded as failed, and the
instance stays not ready while it lives: it serves nothing until a start finds every table in agreement. Nothing is
written. A table the database does not hold is never named: a context maps every perspective its assembly declares, and
a database holds only the tables of those it serves.
{verified: PerspectiveLivesAgreementTests.ATableTheDatabaseDoesNotHold_HasNothingToDisagreeOnAsync}

## How to resolve it

- **The model maps lives the table does not have.** The table is behind the model: the perspective schema pass has not
  added the life columns to it. Let the schema pass run on this database (an instance of this build holding the
  migrator duty runs it), or finish the table's [key migration](../infrastructure/migrations#perspective-life-key-steps).
  A table midway through that migration already has the columns and agrees. If this database is meant to stay on the
  release before lives, roll the key migration back together with the build, as
  [rolling back before lives](../infrastructure/migrations#rolling-back-before-lives) describes, rather than serve it
  with a model that maps lives.
- **The table keeps lives the model does not map.** The context's mapping is wrong: a hand-written configuration that
  maps the row without its life. Map the row's life as the generated configuration does, or use the generated
  configuration.

A context the framework generated always agrees with a schema its own pass created; a test checks every model shape the
test assembly declares against it.
{verified: GeneratedContextLivesAgreementTests.EveryPerspectiveTableOfAGeneratedContext_KeepsLivesExactlyWhereItsModelMapsThemAsync, PerspectiveLivesAgreementTests.ATableMidwayThroughItsKeyMigration_AgreesWithTheModel_AndTheReadAndTheWriteNarrowAlike_AtEveryStageAsync}

## See also

- [Perspective record lives](../infrastructure/migrations#perspective-record-lives)
- [A perspective record has lives](../../fundamentals/perspectives/perspectives-with-actions#a-perspective-record-has-lives)
- [Runtime error reference](error-reference#perspective-lives-disagree)

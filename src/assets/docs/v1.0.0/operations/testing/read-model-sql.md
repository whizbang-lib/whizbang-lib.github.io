---
title: Testing SQL Against Read Models
pageType: how-to
version: 1.0.0
category: Testing
order: 4
description: >-
  Test hand-written SQL against read models on the framework's real schema: create the schema of the models you name
  without a host, seed rows through the store, and run one test body under every storage layout a model can be in.
tags: >-
  testing, integration-tests, read-models, perspectives, raw-sql, shared-vectors, storage-layout, seeding
codeReferences:
  - src/Whizbang.Data.EFCore.Postgres.Generators/Templates/DbContextSchemaExtensionTemplate.cs
  - src/Whizbang.Data.EFCore.Postgres/ReadModelSchemaSelection.cs
  - src/Whizbang.Data.EFCore.Postgres/ReadModelSeeder.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRowForms.cs
  - src/Whizbang.Testing/ReadModels/StorageLayoutMatrix.cs
  - src/Whizbang.Testing/ReadModels/StorageLayout.cs
  - src/Whizbang.Testing/ReadModels/StorageLayoutMatrixException.cs
testReferences:
  - tests/Whizbang.Testing.Integration.Tests/ReadModels/ReadModelSchemaTests.cs
  - tests/Whizbang.Testing.Integration.Tests/ReadModels/ReadModelSeederTests.cs
  - tests/Whizbang.Testing.Integration.Tests/ReadModels/StorageLayoutMatrixTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReadModelSchemaSelectionTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRowFormsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveStorePromotedColumnTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Perspectives/DapperPerspectiveStorePromotedColumnTests.cs
---

# Testing SQL Against Read Models

SQL you write by hand against a read model (a report, an export, a query a lens cannot express) reads the framework's
storage. A test of that SQL is only worth something if it runs against the storage the framework actually builds, in
every state that storage can be in.

The easy path, a `CREATE TABLE` in the test fixture and a few `INSERT` statements, copies the layout as it was on the
day the test was written. When the framework's layout changes (a vector field turned [shared](../../fundamentals/perspectives/vector-fields#shared-vectors),
for example), the test keeps passing against its private copy while the query returns nothing in production. The three
helpers on this page replace that path:

1. **Create the real schema** of the read models you name, without a host.
2. **Seed rows through the store**, so where each value lands is the framework's decision.
3. **Run the test body under every storage layout** the model can be in.

## Creating the real schema {#creating-the-real-schema}

Every context declared with `[WhizbangDbContext]` gets a generated `CreateWhizbangReadModelSchemaAsync` extension. It
applies the framework's own schema, then the generated SQL of each read model you name: the table, its indexes, and
every side table and view its storage layout declares. No host starts, and no other read model's table is created.

```csharp{title="Create the schema of two read models" description="The generated SQL of the named read models, without a host" framework="NET10" category="Testing" difficulty="INTERMEDIATE" tags=["testing", "read-models", "schema"] tests=["ReadModelSchemaTests.CreateSchema_ForNamedModels_BuildsTheirTablesSideTablesAndViews_AndNoOtherAsync"]}
await using var context = new AppDbContext(options);

await context.CreateWhizbangReadModelSchemaAsync([typeof(Article), typeof(Note)]);
```

A type that is not the model of one of the context's perspectives is refused with an `ArgumentException` naming it.
The call is idempotent: running it again applies the named models' SQL as a later start would.

The framework's own schema is most of the work. A fixture that creates a database per test can create it once in a
template database (`CreateWhizbangReadModelSchemaAsync([])`) and copy the template per test.

## Seeding through the store {#seeding-through-the-store}

`ReadModelSeeder.SeedAsync` writes rows the way the model's perspective writes them. Each row is the one the
generated runner writes (its document, with a Split model's promoted fields moved to their columns, and its physical
column values), prepared by the store and loaded with a binary `COPY`, the path a rebuild's staging load takes. A
shared vector is hashed into its vector table, and any later storage layout is applied the same way, without the test
knowing about it.

```csharp{title="Seed full-width vectors through the store" description="Rows land in whatever layout the model's attributes select" framework="NET10" category="Testing" difficulty="INTERMEDIATE" tags=["testing", "read-models", "seeding", "vectors"] tests=["ReadModelSeederTests.Seed_ASharedVectorModel_StoresEachVectorOnce_AndReadsBackBitExactAsync", "ReadModelSeederTests.Seed_ThousandsOfFullWidthRows_LandEveryRowAsync"]}
var rows = articles.Select(a => new ReadModelSeedRow<Article> { Id = a.Id, Model = a });

var written = await ReadModelSeeder.SeedAsync(context, rows);
```

Each batch (500 rows by default) is one copy, so thousands of rows with 3,072-dimension vectors seed in seconds. A row
whose id the table already holds is overwritten. A row the database refuses fails the seed with an
`InvalidOperationException` naming the row, carrying what the database reported; so does a model with no generated
perspective, or one that is not a read model of the context.

A few rows written one at a time through `IPerspectiveStore<T>` (`UpsertAsync`, `TryUpsertAsync`,
`UpsertByPartitionKeyAsync`) land in the same form: a write given no physical values takes the runner's row from
`PerspectiveRowForms.RowOf`, so the promoted columns are filled and a filter on one finds the row
([whizbang#3179](https://github.com/whizbang-lib/whizbang/issues/3179); see
[rows written through the store](../../fundamentals/perspectives/physical-fields.md#rows-written-through-the-store)).

## The storage-layout matrix {#the-storage-layout-matrix}

A read model's rows can be in more than one storage state, and SQL that reads them has to read the same rows in each.
`StorageLayoutMatrix.RunAsync` runs one test body under every `StorageLayout`, on one database, in the order a
deployment meets them:

| Layout | The rows |
|---|---|
| `Unconverted` | Written before a storage option was turned on: every value where a build without it puts it. |
| `MidConversion` | The option turned on, and half the rows converted. |
| `Converted` | Every row converted to the layout the model's attributes select. |
| `ConvertedBack` | The option turned off again, and every row converted back. |

The layouts are reached through the framework's own conversion functions. The matrix creates the schema and seeds it,
turns every storage option off and converts its rows back (so they hold their values as a build without the option
writes them), applies the schema again (which turns each option on over those rows), and walks the conversions a batch
at a time.

```csharp{title="One test body under every storage layout" description="A raw query must read the same rows in every layout" framework="NET10" category="Testing" difficulty="ADVANCED" tags=["testing", "read-models", "raw-sql", "storage-layout"] tests=["StorageLayoutMatrixTests.Matrix_RunsTheBodyUnderEveryLayout_InOrder_EachTheLayoutItNamesAsync", "StorageLayoutMatrixTests.Matrix_ARawQueryOfTheReadModel_ReadsEveryRowAndItsExactVector_UnderEveryLayout_Fixing2773Async"]}
await StorageLayoutMatrix.RunAsync(
  dataSource,
  ct => context.CreateWhizbangReadModelSchemaAsync([typeof(Article)], cancellationToken: ct),
  ct => ReadModelSeeder.SeedAsync(context, rows, cancellationToken: ct),
  async (layout, ct) => {
    var withVector = await CountArticlesWithAnEmbeddingAsync(dataSource, ct);
    await Assert.That(withVector).IsEqualTo(rows.Count);
  });
```

Every layout runs. A body that fails in any of them fails the matrix with a `StorageLayoutMatrixException` whose
`Layouts` and `Failures` name each failing layout and what the body threw there.

- **The body only reads.** It runs four times over the same rows.
- **A mid-conversion layout needs two rows with a value to convert**, so that half of them can be; with fewer the
  matrix refuses rather than call one layout by another's name.
- **A model with no storage option** has one layout, and the body runs against it under every name.
- **Query the read model's name.** `wh_per_<model>` is the [read contract](../../fundamentals/perspectives/read-contract.md):
  it reads every row and value the same way in every layout, which is what the matrix proves. The store behind it
  (`wh_per_<model>__store`) is internal, and its columns change from layout to layout.
- **Run it on a database of its own.** It turns storage options off and on, which a service running against the same
  database would see.

## Where the helpers live

| Helper | Package |
|---|---|
| `CreateWhizbangReadModelSchemaAsync` | generated into your context by `Whizbang.Data.EFCore.Postgres` |
| `ReadModelSeeder`, `ReadModelSeedRow<TModel>` | `Whizbang.Data.EFCore.Postgres` |
| `StorageLayoutMatrix`, `StorageLayout`, `StorageLayoutMatrixException` | `Whizbang.Testing` |

## Related

- [Vector Fields: shared vectors](../../fundamentals/perspectives/vector-fields#shared-vectors)
- [Vector Fields: turning Shared on or off](../../fundamentals/perspectives/vector-fields#turning-shared-on-or-off)
- [Physical Fields](../../fundamentals/perspectives/physical-fields)
- [Lifecycle Synchronization](lifecycle-synchronization)

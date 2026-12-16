---
title: The Read Contract
pageType: concept
version: 1.0.0
category: Perspectives
description: >-
  A read model's name is its read contract: wh_per_<model> is a view the framework keeps over the table that
  holds the rows, so raw SQL, reports and BI tools read every row and every value the same way whatever
  storage layout the framework chooses. Storage is internal, writes through the name are refused, and the
  deprecated <table>__read alias stays for one release.
tags: >-
  read-contract, read-model, raw-sql, view, store, storage-layout, shared-vectors, rolling-deploy,
  instead-of-trigger, ef-core-migrations, deprecated, read-alias
codeReferences:
  - src/Whizbang.Data.Postgres/Migrations/898_AReadModelsNameIsItsReadContract.sql
  - src/Whizbang.Data.Postgres/ReadContractWindowStep.cs
  - src/Whizbang.Core/Perspectives/PerspectiveStoreNames.cs
  - src/Whizbang.Generators.Shared/Utilities/PerspectiveTableNaming.cs
  - src/Whizbang.Generators.Shared/Models/SharedVectorSql.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/WhizbangIdMigrationsModelDiffer.cs
  - src/Whizbang.Data.Postgres/Migrations/1350_APerspectiveRecordHasLives.sql
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReadContractSqlTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveStoreNamesTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReadContractWindowStepTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReadModelMigrationsTests.cs
  - tests/Whizbang.Generators.Tests/ReadContractGenerationTests.cs
  - tests/Whizbang.Testing.Integration.Tests/ReadModels/StorageLayoutMatrixTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReadContractLivesSqlTests.cs
lastMaintainedCommit: 'df5b9701c'
---

# The Read Contract

A read model's name, `wh_per_<model>` (or the name `[PerspectiveTable]` gives it), is its **read contract**. It is the
name everything outside the framework reads: your own raw SQL, reports, BI tools, an ad-hoc `psql` session. How the rows
are stored behind it is the framework's own business, and it changes: [shared vectors](vector-fields.md#shared-vectors)
move each vector to a table of its own, and later storage features will move other things. None of that changes what a
query of the read model's name returns.

{verified: StorageLayoutMatrixTests.Matrix_ARawQueryOfTheReadModel_ReadsEveryRowAndItsExactVector_UnderEveryLayout_Fixing2773Async}

```sql{title="A raw query of a read model" description="Reads every row and every vector whatever the storage layout." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Raw SQL"] tests=["StorageLayoutMatrixTests.Matrix_ARawQueryOfTheReadModel_ReadsEveryRowAndItsExactVector_UnderEveryLayout_Fixing2773Async"]}
-- Returns the same rows and the same vectors before sharing is turned on, while rows convert,
-- once every row is shared, and after sharing is turned off again.
SELECT id, embedding
FROM wh_per_passage_search
WHERE embedding IS NOT NULL;
```

## The read model's name and its store {#storage-is-internal}

```mermaid{caption="The read contract: one name to read, storage behind it."}
graph LR
    Consumer["Your SQL, reports, BI<br/>SELECT ... FROM wh_per_order"]
    Contract["wh_per_order<br/>the read contract (a view)"]
    Store["wh_per_order__store<br/>the rows"]
    Vectors["wh_per_order__embedding_vectors<br/>shared vectors"]
    Framework["The framework<br/>writes, rebuilds, maintenance, vector search"]

    Consumer --> Contract
    Contract --> Store
    Contract -. LEFT JOIN .-> Vectors
    Framework --> Store
    Framework --> Vectors

    style Contract fill:#cce5ff,stroke:#0d6efd,stroke-width:2px
    style Store fill:#fff3cd,stroke:#ffc107,stroke-width:2px
```

| Name | What it is | Who uses it |
|---|---|---|
| `wh_per_<model>` | The read contract: a view the framework defines over the store. A plain read model's view is the store's columns, which the planner inlines, so it costs nothing. A shared vector model's view reads each vector from its vector table by a `LEFT JOIN` on the reference, or from the row while it is being converted. | Everything outside the framework. |
| `wh_per_<model>__store` | The table that holds the rows (the name is shortened with a digest when it would pass 63 bytes). The generated code records both names at load (`PerspectiveStoreNames.Register`), so a shortened store still resolves to its read model's name, and the store's indexes, constraints and side tables keep that name. {verified: PerspectiveStoreNamesTests.AReadModelOver56Bytes_ResolvesBothWays_FromItsRegisteredNamesAsync} | The framework only. |
| `wh_per_<model>__rw` | For a model with a shared vector field: the view an EF Core context maps the row to, which writes through to the store. | The framework only. |
| `wh_per_<model>__read` | **Deprecated.** The read view shared vectors introduced, kept as an alias of the read contract. | Raw SQL written against it; move it to `wh_per_<model>`. |

The framework's own SQL addresses the store: writes, rebuilds, row retention, maintenance and statistics. The perspective
registry records the store as the table and every framework table keyed by a table name follows it. Vector search over
a shared field keeps querying the vector table, so the plan still uses its vector index.

A Dapper store and a collective table registration take the read model's name, as before; the framework resolves it to
the store (`PerspectiveStoreNames.Of`).

## Writes are refused {#writes-are-refused}

{verified: ReadContractSqlTests.OnceClosed_EveryConsumerWriteThroughTheContract_IsRefusedNamingIt_AndTheStoreStillTakesWritesAsync}

A read model's rows are written by its perspective. An `INSERT`, `UPDATE` or `DELETE` against the read contract (or its
alias) fails, naming it:

```text
ERROR:  Whizbang: wh_per_order is the read contract of a Whizbang read model, and is read-only.
HINT:  Its rows are written by the read model's perspective. Change them by dispatching the events it folds.
```

To change a read model's rows, dispatch the events its perspective folds, or [rebuild](rebuild.md) it.

## The rolling deploy {#the-rolling-deploy}

{verified: ReadContractSqlTests.AnEarlierReleaseWritingThroughTheOpening_AndANewWriter_LoseNoRowsAsync, ReadContractSqlTests.TheWindow_StaysOpenWhileALiveInstanceDoesNotReadContracts_AndClosesOnceItDoesAsync, ReadContractWindowStepTests.Step_IsNamed_KeepsTheWindowOpenWhileAnEarlierReleaseIsLive_AndClosesItOnceItIsGoneAsync}

An instance of the release before this one writes `wh_per_<model>` directly, `INSERT ... ON CONFLICT` included. The
change happens in two steps so that none of its writes is lost while both releases run:

1. **Opening.** The first instance of this release renames each read model's table to its store, in its schema pass and
   before any table is created, and puts a plain view at the read model's name in the same statement. The view has one
   source and no trigger, so PostgreSQL turns an earlier release's `INSERT` (with `ON CONFLICT`), `UPDATE` and
   `DELETE` through it into the same statement on the store, where they meet this release's writes on the primary key. An
   earlier release's statement that was waiting on the table during the rename continues against the view.
2. **Closing.** Each heartbeat of this release says it reads read contracts (`read_contract_level` 1). Once every live
   instance says so, the window closes: each shared vector model's contract joins its vector table, the deprecated alias
   reads the contract, and every contract refuses writes. The schema pass asks at its end, so a deployment with nothing
   older running closes it at once; otherwise the `read-contract-window` maintenance step asks every cycle. Closing is
   one-way.

While the window is open, a shared vector model's contract still shows the store as it is, as before this release; the
fix for raw reads of a shared field lands when the window closes.

**A rebuild the earlier release is running.** {verified: ReadContractSqlTests.Open_WaitsForAnEarlierReleasesRebuildInFlight_AndALaterStartCompletesItAsync, ReadContractSqlTests.Open_AShadowNoLiveEarlierReleaseCanSwap_DoesNotHoldItBackAsync}
A blue-green rebuild an instance of the earlier release has in flight would, at its swap, rename the read model's name
away and put its rebuilt table there. So while that table's shadow (`<table>_bg`) exists and an instance of the earlier
release is live, the opening does nothing: the start stops before anything is renamed or created, naming the shadow, and
a later start opens the contract once the rebuild has swapped (or the earlier release is gone). A shadow left behind by a
crash, with no earlier release live, holds nothing back.

An instance of the earlier release that restarts stands down at Assess, because the migration ledger records a newer
release ([the rollback gate](../../operations/startup/rolling-upgrades.md#the-rollback-gate)), so it runs no schema pass.

## Deleted records {#deleted-records}

{verified: ReadContractLivesSqlTests.TheContract_ReadsTheLiveRecordOnly_AndTheLivesView_ReadsEveryRecordAsync, ReadContractLivesSqlTests.TheLivesView_RefusesWrites_NamingItself_InEitherWindowAsync, ReadContractLivesSqlTests.AnEarlierReleaseWritingThroughTheOpenContract_WritesTheLiveRecord_AndNeverADeletedOneAsync, ReadContractLivesSqlTests.AnEarlierReleaseWritingThroughItsReadView_WritesTheLiveRecord_AndNeverADeletedOneAsync, ReadContractLivesSqlTests.DroppingTheContract_DropsTheLivesView_AndDefiningItAgain_RestoresItAsync, ReadContractLivesSqlTests.AStoreWithoutLifeColumns_HasNoLivesView_AndItsContractReadsEveryRowAsync}

A perspective that [soft-deletes](perspectives-with-actions.md#soft-delete) keeps each stream's deleted records in its
store beside the live one (migration 1350). The read contract keeps the meaning raw SQL always had: **one row per
stream**, the live record. Beside it, a read-only view named `<contract>__lives` (shortened with an eight-character hash
suffix when the name would pass PostgreSQL's 63-byte limit) reads every record, live and deleted, with `deleted_id` and
`deleted_at`, for SQL that needs them.

```sql{title="Read the live records, or every record, of a read model" description="The contract shows each stream's live record; the __lives view shows every life." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Raw SQL", "Soft delete"] tests=["ReadContractLivesSqlTests.TheContract_ReadsTheLiveRecordOnly_AndTheLivesView_ReadsEveryRecordAsync"]}
-- One row per stream: the live record.
SELECT id, data FROM wh_per_order;

-- Every record: live (deleted_id all zeros) and deleted.
SELECT id, deleted_id, deleted_at, data FROM wh_per_order__lives;
```

| Choice | Reason |
|---|---|
| The contract shows the live record only. | Raw SQL, reports and BI read one row per stream, as they did before lives; a deleted record would otherwise count twice. |
| The `__lives` view refuses writes, in either window, naming itself. | It is a read surface like the contract; writes go through the framework. |
| During the [rolling deploy](#the-rolling-deploy), an earlier release writing through the open contract, or through its write-through read view, writes the live record and never a deleted one. | The earlier release knows nothing of lives: its `INSERT` takes the all-zero `deleted_id`, and its `UPDATE` matches the live record only. |
| Dropping the contract drops the `__lives` view, and defining it again restores it. | The two are one surface; a rebuild's swap redefines both. |
| A store with no life columns (a [keyed model](keyed-perspectives.md#deleted-rows), which keeps no lives) has no `__lives` view, and its contract reads every row. | There is only one kind of record to show. |

## Rebuilds {#rebuilds}

{verified: ReadContractSqlTests.AnEarlierReleasesSwapOfTheContractName_IsRefused_AndASwapOfTheStore_KeepsTheContractAsync}

A [blue-green rebuild](rebuild.md#blue-green) swaps the store and defines the read contract again over the store it swapped
in. A rebuild that an instance of the earlier release started before the contract opened names the read model's name as
its live table; its swap is refused (the view is not replaced by a table nothing writes) and rolls back. Rebuild the read
model again once every instance runs this release.

A view of your own over a read contract keeps working across a rebuild only if nothing has to drop the contract: the
framework replaces the contract in place wherever it can, but a rebuild's swap drops and recreates it, which a dependent
view of yours blocks.

## Entity Framework migrations {#entity-framework-migrations}

{verified: ReadModelMigrationsTests.AScaffoldOfANewContext_CreatesNoReadModelAsync, ReadModelMigrationsTests.AScaffoldFromASnapshotThatHeldAReadModelsTable_DropsAndRenamesNothingAsync}

The framework creates and changes every store and contract itself. Each read model's row is mapped outside migrations
(`ExcludeFromMigrations`), and the framework's migrations model differ leaves every `wh_per_` table out of a diff, so
`dotnet ef migrations add` over a context that holds read models scaffolds no operation for any of them, including from a
snapshot an earlier release scaffolded with the read model's table in it.

## Tests that clear read models {#tests-that-clear-read-models}

{verified: ReadContractSqlTests.ClearReadModels_EmptiesEachStore_NamedByItsReadModel_AndTheContractStillRefusesWritesAsync, ReadContractSqlTests.ClearReadModels_WithNoNames_EmptiesEveryReadModelOfTheSchemaAsync, ReadContractSqlTests.ClearReadModels_RefusesANameThatIsNoReadModel_NamingItAsync}

A test fixture that resets its database between tests by truncating or deleting from `wh_per_<model>` now meets the
view: `TRUNCATE` fails with `"wh_per_<model>" is not a table`, and `DELETE` is refused as a write to a read-only read
contract. Clear read models with `wh_clear_read_models`, which every schema carries:

```sql{title="Clearing read models in a test fixture" description="Resolves each read model to its store and truncates it; refuses any other name." category="Testing" difficulty="BEGINNER" tags=["Testing", "Perspectives", "Raw SQL"] tests=["ReadContractSqlTests.ClearReadModels_WithNoNames_EmptiesEveryReadModelOfTheSchemaAsync", "ReadContractSqlTests.ClearReadModels_EmptiesEachStore_NamedByItsReadModel_AndTheContractStillRefusesWritesAsync"]}
-- Before: TRUNCATE TABLE inventory.wh_per_inventory_level, inventory.wh_per_product CASCADE;

-- Every read model of the schema:
SELECT inventory.wh_clear_read_models();

-- Or the ones named, by the read model's name (or its store's):
SELECT inventory.wh_clear_read_models(ARRAY['wh_per_inventory_level', 'wh_per_product']);
```

It returns how many read models it cleared, and refuses, naming it, any name that is not a read model, so a reset
cannot reach a framework table. Inside a `DO` block, call it with `PERFORM`.

A script of your own that changes a store's columns (an operator's `DROP COLUMN`, for example) drops the view first
and defines it again after, because the view reads the columns:

```sql{title="Changing a store's columns by hand" description="The read model's view depends on the store's columns." category="Operations" difficulty="INTERMEDIATE" tags=["Operations", "Perspectives", "Raw SQL"]}
SELECT wh_drop_read_contract('wh_per_ticket__store');
ALTER TABLE wh_per_ticket__store DROP COLUMN score;
SELECT wh_define_read_contract('wh_per_ticket__store');
```

## Testing raw SQL {#testing-raw-sql}

Test SQL that reads read models against the real schema and under every storage layout with the
[read model helpers](../../operations/testing/read-model-sql.md): `CreateWhizbangReadModelSchemaAsync`, `ReadModelSeeder`
(which writes through the store) and `StorageLayoutMatrix`.

## Related

- [Vector Fields](vector-fields.md#shared-vectors)
- [Table Naming](table-naming.md)
- [Rebuild](rebuild.md)
- [Rolling Upgrades](../../operations/startup/rolling-upgrades.md)

---
title: Vector Fields
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Perspectives
codeReferences:
  - src/Whizbang.Core/Perspectives/VectorFieldAttribute.cs
  - src/Whizbang.Generators.Shared/Models/SharedVectorSql.cs
  - src/Whizbang.Data.Postgres/Migrations/770_ASharedVectorFieldStoresEachExactVectorOnce.sql
  - src/Whizbang.Data.Postgres/Migrations/771_UnreferencedSharedVectorsAreReclaimed.sql
  - src/Whizbang.Data.Postgres/Migrations/772_TurningSharedOnOrOffConvertsTheRows.sql
  - src/Whizbang.Data.Postgres/SharedVectorMaintenanceStep.cs
  - src/Whizbang.Data.Postgres/SharedVectorConversion.cs
  - src/Whizbang.Core/Perspectives/VectorDistanceMetric.cs
  - src/Whizbang.Core/Perspectives/VectorIndexType.cs
  - src/Whizbang.Data.EFCore.Postgres/VectorSearchExtensions.cs
  - src/Whizbang.Data.EFCore.Postgres/PhysicalFieldMaterializationInterceptor.cs
  - src/Whizbang.Data.EFCore.Postgres/SplitModeChangeTrackerHydrator.cs
  - src/Whizbang.Data.EFCore.Postgres.Generators/EFCoreServiceRegistrationGenerator.cs
  - src/Whizbang.Data.Postgres/PostgresRequiredExtension.cs
  - src/Whizbang.Data.Postgres/PostgresSchemaRequirements.cs
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/VectorFieldAttributeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SharedVectorSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/SharedVectorFieldTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SharedVectorReclaimSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SharedVectorConversionSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Perspectives/DapperSharedVectorFieldTests.cs
  - tests/Whizbang.Generators.Tests/SharedVectorFieldGenerationTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/VectorDistanceMetricTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/VectorIndexTypeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/VectorSearchExtensionsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/VectorSearchIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/SplitModeProductionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Capabilities/RequiredVectorExtensionTests.cs
  - tests/Whizbang.Generators.Tests/VectorRequiredExtensionGenerationTests.cs
  - tests/Whizbang.Core.Tests/PostgresExtensions/PostgresSchemaRequirementsTests.cs
lastMaintainedCommit: '01f07906'
---

# Vector Fields

Vector fields enable similarity search in your perspectives using PostgreSQL's pgvector extension. Store embeddings from machine learning models and perform efficient nearest-neighbor queries directly in your database.

## Overview

Vector fields are a specialized type of physical field designed for storing and querying high-dimensional vectors (embeddings). They support various distance metrics and index types optimized for similarity search.

| Feature | Description |
|---------|-------------|
| **Storage** | Native pgvector `vector(N)` column type |
| **Indexing** | IVFFlat generated automatically (HNSW declared, not yet generated -- see below) |
| **Distance metrics** | L2 (Euclidean), Cosine, Inner Product |
| **Integration** | Works with OpenAI, Sentence Transformers, and any embedding model |

## Defining Vector Fields

Use the `[VectorField]` attribute on `float[]` properties:

```csharp{title="Defining Vector Fields" description="Use the [VectorField] attribute on float[] properties:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Defining", "Vector"] tests=["VectorFieldAttributeTests.VectorFieldAttribute_Constructor_AcceptsValidDimensionsAsync", "VectorFieldAttributeTests.VectorFieldAttribute_Properties_CanBeSetAsync"]}
[PerspectiveStorage(FieldStorageMode.Split)]
public record ProductSearchDto {
    [StreamId]
    public Guid ProductId { get; init; }

    // OpenAI text-embedding-ada-002 (1536 dimensions)
    [VectorField(1536)]
    public float[]? ContentEmbedding { get; init; }

    // With custom settings
    [VectorField(768, DistanceMetric = VectorDistanceMetric.Cosine, IndexType = VectorIndexType.HNSW)]
    public float[]? TitleEmbedding { get; init; }

    public string ProductName { get; init; }
}
```

### Attribute Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `Dimensions` | `int` | (required, >= 1) | Number of dimensions in the vector |
| `DistanceMetric` | `VectorDistanceMetric` | `Cosine` | Distance metric for similarity |
| `Indexed` | `bool` | `true` | Whether to create a vector index |
| `IndexType` | `VectorIndexType` | `IVFFlat` | Index algorithm |
| `IndexLists` | `int` | `100` | Number of lists for IVFFlat |
| `ColumnName` | `string?` | `null` | Custom column name (defaults to snake_case of the property name) |
| `Shared` | `bool` | `false` | Store each exact vector once, in a vector table beside the perspective table (see [Shared vectors](#shared-vectors)) |

:::updated
At commit `0bc6065b`, the generated index DDL honors only `Indexed` and `Dimensions`: when `Indexed` is true and `Dimensions <= 2000`, the EF Core Postgres generator emits `CREATE INDEX ... USING ivfflat (column vector_cosine_ops)` -- always IVFFlat with cosine ops. `IndexType`, `DistanceMetric`, and `IndexLists` are declared on the attribute but are **not yet consumed** by index generation (no HNSW DDL, no `WITH (lists = N)`, no L2/inner-product operator classes). For vectors over 2000 dimensions the index is skipped entirely (queries still work, unaccelerated) with a comment suggesting a manual HNSW index on pgvector >= 0.7.0. The distance metric you actually query with is chosen by the query extension method you call (see Querying Vectors below), not by the attribute.
:::

## VectorIndexType {#VectorIndexType}

`VectorIndexType` defines the index algorithm for vector columns. Each type offers different trade-offs between build time, memory usage, and query performance.

```csharp{title="VectorIndexType" description="VectorIndexType defines the index algorithm for vector columns." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "VectorIndexType"] tests=["VectorIndexTypeTests.VectorIndexType_HasThreeValuesAsync", "VectorIndexTypeTests.VectorIndexType_None_HasCorrectIntValueAsync", "VectorIndexTypeTests.VectorIndexType_IVFFlat_HasCorrectIntValueAsync", "VectorIndexTypeTests.VectorIndexType_HNSW_HasCorrectIntValueAsync"]}
public enum VectorIndexType {
    None = 0,      // No index - exact (sequential) search
    IVFFlat = 1,   // Inverted File Flat - balanced performance
    HNSW = 2       // Hierarchical Navigable Small World - best recall
}
```

### None

No index is created; queries perform exact sequential search. Use only for small datasets (under 10,000 rows) or when perfect recall is required.

```csharp{title="None" description="No index is created; queries perform exact sequential search." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "None"] tests=["VectorIndexTypeTests.VectorIndexType_None_IsDefinedAsync", "VectorFieldAttributeTests.VectorFieldAttribute_Properties_CanBeSetAsync"]}
[VectorField(1536, IndexType = VectorIndexType.None)]
public float[]? Embedding { get; init; }
```

### IVFFlat

Inverted File Flat index partitions vectors into clusters for faster approximate search. Good balance of build speed and query performance.

```csharp{title="IVFFlat" description="Inverted File Flat index partitions vectors into clusters for faster approximate search." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "IVFFlat"] tests=["VectorIndexTypeTests.VectorIndexType_IVFFlat_IsDefinedAsync", "VectorFieldAttributeTests.VectorFieldAttribute_Properties_CanBeSetAsync"]}
[VectorField(1536, IndexType = VectorIndexType.IVFFlat, IndexLists = 100)]
public float[]? Embedding { get; init; }
```

**Characteristics:**
- Faster build time than HNSW
- Lower memory usage
- Slightly lower recall than HNSW
- Requires tuning `IndexLists` parameter

**IndexLists tuning:**
- Small datasets: `sqrt(number of rows)`
- Large datasets: `number of rows / 1000`
- Default of 100 works well for datasets up to 1M rows

### HNSW

Hierarchical Navigable Small World graph provides better recall and query performance at the cost of more memory and slower build time.

```csharp{title="HNSW" description="Hierarchical Navigable Small World graph provides better recall and query performance at the cost of more memory and" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "HNSW"] tests=["VectorIndexTypeTests.VectorIndexType_HNSW_IsDefinedAsync", "VectorFieldAttributeTests.VectorFieldAttribute_Properties_CanBeSetAsync"]}
[VectorField(1536, IndexType = VectorIndexType.HNSW)]
public float[]? Embedding { get; init; }
```

**Characteristics:**
- Better recall than IVFFlat
- Faster queries for high-recall requirements
- Slower build time
- Higher memory usage
- Recommended for production workloads

## VectorDistanceMetric {#VectorDistanceMetric}

`VectorDistanceMetric` defines the similarity measure used for vector comparisons. Each metric corresponds to a PostgreSQL operator for ordering results by similarity.

```csharp{title="VectorDistanceMetric" description="VectorDistanceMetric defines the similarity measure used for vector comparisons." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "VectorDistanceMetric"] tests=["VectorDistanceMetricTests.VectorDistanceMetric_HasThreeValuesAsync", "VectorDistanceMetricTests.VectorDistanceMetric_L2_HasCorrectIntValueAsync", "VectorDistanceMetricTests.VectorDistanceMetric_InnerProduct_HasCorrectIntValueAsync", "VectorDistanceMetricTests.VectorDistanceMetric_Cosine_HasCorrectIntValueAsync"]}
public enum VectorDistanceMetric {
    L2 = 0,           // Euclidean distance
    InnerProduct = 1, // Negative inner product
    Cosine = 2        // Cosine distance
}
```

### L2 (Euclidean Distance)

Measures the straight-line distance between vectors. Lower values indicate more similar vectors.

```csharp{title="L2 (Euclidean Distance)" description="Measures the straight-line distance between vectors." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Euclidean", "Distance"] tests=["VectorDistanceMetricTests.VectorDistanceMetric_L2_IsDefinedAsync", "VectorFieldAttributeTests.VectorFieldAttribute_Properties_CanBeSetAsync"]}
[VectorField(1536, DistanceMetric = VectorDistanceMetric.L2)]
public float[]? Embedding { get; init; }
```

**PostgreSQL operator:** `<->`

**Formula:** `sqrt(sum((a[i] - b[i])^2))`

**Use when:** You need geometric distance, or your embeddings are not normalized.

### InnerProduct

Measures the dot product between vectors (negated for ordering). Higher original values indicate more similar vectors.

```csharp{title="InnerProduct" description="Measures the dot product between vectors (negated for ordering)." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "InnerProduct"] tests=["VectorDistanceMetricTests.VectorDistanceMetric_InnerProduct_IsDefinedAsync", "VectorFieldAttributeTests.VectorFieldAttribute_Properties_CanBeSetAsync"]}
[VectorField(1536, DistanceMetric = VectorDistanceMetric.InnerProduct)]
public float[]? Embedding { get; init; }
```

**PostgreSQL operator:** `<#>`

**Note:** The result is negated so that ORDER BY works correctly (lower = more similar).

**Use when:** Your vectors are normalized, or you're working with models that output normalized embeddings.

### Cosine (Default)

Measures the angle between vectors. Lower values indicate more similar vectors (0 = identical, 2 = opposite).

```csharp{title="Cosine (Default)" description="Measures the angle between vectors." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Cosine", "Default"] tests=["VectorDistanceMetricTests.VectorDistanceMetric_Cosine_IsDefinedAsync", "VectorFieldAttributeTests.VectorFieldAttribute_Constructor_HasDefaultValuesAsync"]}
[VectorField(1536, DistanceMetric = VectorDistanceMetric.Cosine)]
public float[]? Embedding { get; init; }
```

**PostgreSQL operator:** `<=>`

**Formula:** `1 - cosine_similarity(a, b)`

**Value range:** 0 (identical) to 2 (opposite)

**Use when:** Direction matters more than magnitude, or for text embeddings where normalization may vary.

## Storage Mode for Vectors

Vector fields are always stored as physical columns. Use `FieldStorageMode.Split` to avoid storing large vector arrays in JSONB:

```csharp{title="Storage Mode for Vectors" description="Vector fields are always stored as physical columns." category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Storage", "Mode"] unverified="consumer DTO illustrating Split storage mode; the no-JSONB-duplication behavior is covered only by SplitModeProductionTests, which is map-absent"}
[PerspectiveStorage(FieldStorageMode.Split)]
public record DocumentSearchDto {
    [StreamId]
    public Guid DocumentId { get; init; }

    // Vector in physical column only (not duplicated in JSONB)
    [VectorField(1536)]
    public float[]? Embedding { get; init; }

    // Other fields in JSONB only
    public string Title { get; init; }
    public string Content { get; init; }
}
```

In Split mode, EF Core materializes the `Data` model from JSONB only, so physical/vector column values are hydrated back into the model after materialization. The production hydration path is `SplitModeChangeTrackerHydrator` (hooked to the `ChangeTracker.Tracked` event, and acting only on rows a query materialized, so an entity you add or update on the same context is saved as usual); `PhysicalFieldMaterializationInterceptor` (an EF Core `IMaterializationInterceptor`) is kept as a fallback, since `InitializedInstance` fires before `ComplexProperty().ToJson()` populates `Data`.

## Shared vectors {#shared-vectors}
{verified: SharedVectorSqlTests.TwoRowsWithTheSameVector_StoreOneVectorRow_AndEachReadsItBackBitExactAsync, SharedVectorFieldTests.Search_OverASharedField_ReturnsTheSameRowsInTheSameOrder_AsOverAnInlineCopyAsync, DapperSharedVectorFieldTests.TheRunner_StoresTwoStreamsWithTheSameVectorOnce_AndTheStoreReadsEachBackBitExactAsync, DapperSharedVectorFieldTests.ACollectiveThatSetsTheVector_SharesIt_AndOneThatClearsIt_ClearsTheReferenceAsync}

Read models built from embeddings often repeat the same vector on many rows: the same chunk of text indexed under several
parents, a default vector, a document embedded once and attached everywhere it appears. A vector is most of such a row
(a 3,072-dimension `vector` column is 12,292 bytes), so a read model whose rows repeat vectors pays for each copy.

`[VectorField(Shared = true)]` stores each exact vector once:

```csharp{title="A shared vector field" description="Rows with the same vector share one stored copy." category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Vectors", "Storage"] tests=["SharedVectorFieldGenerationTests.Dapper_ASharedField_WiresTheVectorTable_TheReferenceIndex_AndTheViewAsync", "SharedVectorFieldTests.TwoRowsWithTheSameVector_StoreOneVector_AndEveryReaderReadsItBackBitExactAsync"]}
[PerspectiveStorage(FieldStorageMode.Split)]
public record PassageSearchDto {
    [StreamId]
    public Guid PassageId { get; init; }

    // Many passages carry the same embedding: store it once.
    [VectorField(3072, Shared = true)]
    public float[]? Embedding { get; init; }

    public string Text { get; init; } = "";
}
```

Nothing changes in how the model is written or read. The schema does the rest, the same way in both drivers:

| Object | What it is |
|---|---|
| `<table>__<column>_vectors` | The vector table: `vector_hash bytea PRIMARY KEY`, `vector vector(N) NOT NULL`. The key is the SHA-256 of the vector's binary32 bits (big-endian, in order), so two rows share a vector only when their bits are equal: `-0` and `0` are different vectors, and two vectors computed from the same text are kept apart when they differ in any bit. |
| `<column>_hash` | The row's reference, a foreign key to the vector table (`ON DELETE RESTRICT`), indexed. The row's own `<column>` stays and is empty once written. |
| a trigger on the table | Moves every vector a write puts in `<column>` into the vector table, under a key-share lock, and writes the reference. Every writer reaches it: the per-stream and set-based writes, the change tracker, collective setters, `COPY` into a rebuild's shadow table. |
| `<table>__rw` | The write view: every column of the store, with `<column>` read as the row's own value or, when it holds none, the vector its reference names. The EF Core model maps the row to this view (with the store recorded for the framework's own SQL), so a lens query, the Split hydrators and the vector search extensions read the vector unchanged; only the framework writes it. The Dapper store reads the vector the same way. |
| `<table>` | The [read contract](read-contract.md): a raw query of the read model's name reads every vector from the vector table, by a `LEFT JOIN` on the reference. |
| `<table>__read` | **Deprecated** ([#2773](read-contract.md#storage-is-internal)): an alias of the read contract, kept for one release. Move raw SQL to `<table>`. |

The rows themselves are in the read model's store, `<table>__store` ([the read contract](read-contract.md)); the table,
trigger and reference above are on the store. All of it is created by `wh_share_vector_field`, which the generated schema
calls once per shared field. A field without
`Shared` generates exactly the schema it did before the option existed.

### When to choose it

| Choose `Shared` when | Keep the default when |
|---|---|
| rows repeat vectors: the saving is the repeated fraction of the vector bytes | nearly every row has its own vector: sharing adds a 32-byte reference, a lookup on write and a join on read, and saves nothing |
| the read model is large enough that its vector bytes matter | the table is small, or vectors are read on every hot query |
| a declared vector index serves the search either way (see below) | vectors are written far more often than they are read, and rarely repeat |

Measured with `SharedVectorPlanScenarioTests` (PostgreSQL 17, pgvector, 20,000 rows of 768-dimension vectors drawn from
2,000 distinct vectors, so 90% of rows repeat one, each table vacuumed and analyzed):

| | Inline field | Shared field |
|---|---|---|
| Total size (table, TOAST, indexes) | 94.3 MB | 3.8 MB rows + 16.9 MB vectors = 20.7 MB (78% smaller) |
| Loading the 20,000 rows, no vector index | 0.40 s | 0.26 s (the trigger hashes each vector and stores the 2,000 distinct ones) |
| Loading the 20,000 rows into a table whose HNSW index exists | 12.9 s | 5.9 s (only the distinct vectors enter the index) |
| Read one row's vector by id | 0.030 ms | 0.038 ms through the view; 0.014 ms as a store reads it |
| Read one row's document only | | 0.003 ms (the vector is never looked up) |
| Exact top-10 cosine search | 97 ms | 81 ms |
| Top-10 cosine search with a declared HNSW index | 0.9 ms (index scan) | 2.9 ms (index scan on the vector table) |

The saving is the repeated fraction of the vector bytes; a load is no slower, and faster where a vector index exists,
because only the distinct vectors are indexed. A query that does not read the vector never looks it up.

### Vector search over a shared field

The search extensions work unchanged and return the same rows, in the same order, as over an unshared copy of the data
(`SharedVectorSearchTests` and `SharedVectorFieldTests` compare cosine, L2, inner-product, threshold and presence
searches, with a tenant filter that rejects nearly every candidate and with hundreds of rows on one vector). A declared
vector index (`[Indexed]`) is built on the vector table, and a search over a settled field is driven by it: the nearest
vectors first, joined to their rows by the reference, the query's filters applied in the join. A field with no vector
index is ranked exactly. See [Vector search](../lenses/vector-search.md#shared-vector-fields) for how the scan fills a
top-k and for the measured plans.

### Reclaiming unreferenced vectors {#reclaiming-shared-vectors}
{verified: SharedVectorReclaimSqlTests.AVectorNoRowReferences_IsDeleted_AndOneARowReferences_IsKeptAsync, SharedVectorReclaimSqlTests.AVectorAWriterHoldsUnderItsKeyShareLock_IsKept_AndItsRowCommitsAsync, SharedVectorReclaimSqlTests.AWalkInterruptedAfterOneBatch_ResumesAfterIt_AndStartsAgainOnceFinishedAsync}

A vector loses its last reference when its rows are purged, deleted, or rewritten with another vector. The
`shared-vectors` maintenance step, which both drivers register, reclaims it: each cycle walks every shared field's vector
table in key order, 1,000 keys a batch and at most 20 batches a cycle, and deletes the vectors no row references.

| Step | What it does |
|---|---|
| window | the next keys after the field's cursor (`wh_shared_vector_fields.reclaim_after`), so a walk resumes where the last cycle stopped, and starts again once it reached the end |
| lock | the unreferenced ones are locked `FOR UPDATE SKIP LOCKED`. A writer that found the vector holds `FOR KEY SHARE` on it until its row commits, which conflicts with `FOR UPDATE`, so a vector being referenced right now is skipped and kept |
| delete | each locked vector is checked again in a statement of its own, which sees every row committed before the lock was granted, and deleted only if still unreferenced. A writer that arrives after the lock waits, finds the vector gone, and inserts it again |

A reference is any foreign key on the vector table, so the rows of a rebuild's kept previous table keep their vectors
too. The foreign key's `ON DELETE RESTRICT` stays as the backstop: a delete that would leave a row dangling fails instead.

### Turning Shared on or off {#turning-shared-on-or-off}
{verified: SharedVectorConversionSqlTests.TurningSharedOn_OverInlineRows_ReadsBothPlacesMidway_ResumesAfterOneBatch_AndSettlesAsync, SharedVectorConversionSqlTests.TurningSharedOff_RestoresTheInlineColumnWithTheExactVectors_ThenDropsTheSharedObjectsOnceSeenAsync, SharedVectorConversionSqlTests.ATurnedOffField_IsDroppedOnlyOnceEveryLiveInstanceHasReadThatItSettledAsync, SharedVectorTurnOffTests.MidTurnOff_TheBuildThatNoLongerSharesTheField_ReadsEveryRowFromEitherPlace_AndWritesInlineAsync, SharedVectorTurnOffTests.ATurnOff_ResumesAcrossRestarts_Settles_AndItsObjectsGoOnlyOnceEveryLiveInstanceReadThatAsync, SharedVectorConversionSqlTests.TheJournal_RecordsTheVersionsThatStartedTheConversion_AndARollbackAcrossItStandsDownAsync}

Adding or removing `Shared` on a field whose table already has rows converts them, in the background, in both
directions: no start waits for a conversion, however large the table. Each conversion is a
[stored-form conversion](stored-form-migrations.md#journal-shared-vectors) in `wh_stored_form_migrations`
(`<table>.<column>:shared-vectors` or `<table>.<column>:inline-vectors`), journaled with the library and application
versions that started it, so the [rollback gate](../../operations/startup/rolling-upgrades.md#the-rollback-gate) stands
an older build down across it. The `shared-vectors` [maintenance step](../../operations/infrastructure/maintenance.md#shared-vectors)
moves the rows, in id order, 1,000 a batch, each batch committing its cursor, so a restart resumes where the last one
stopped.

| Direction | Started by | While it runs |
|---|---|---|
| **On** | The schema pass of the build that declares `Shared` | Every write is shared at once. The read view reads a row's own column when it holds one, so every row reads its exact vector. A search is ranked from either place, not through the vector index, until the field settles |
| **Off** | The start of the build that no longer declares `Shared` (its perspective registry lists no reference column for the field). The start only records it: no row is moved | The trigger stays, and keeps a write's vector inline (clearing its reference). The build that no longer shares the field reads the table through its read view, which reads either place: the framework chooses that from the state it read, for every query, lens and store read, so nothing reads the bare column while the conversion is open |

The framework reads every field's state at start and after every heartbeat (`wh_shared_vector_field_states`), and each
heartbeat reports the largest state number its instance read (`shared_vector_fields_observed` in the instance's
metadata). When every row of a field turned off holds its vector again, the field is `converted_out`; its read view,
reference column, foreign key and (once no table references it) vector table are dropped only once every live instance
reports having read that state. An instance of a build that still declares the field shared never reports past it, so
nothing it reads is dropped while it lives.

### Rebuilds {#shared-vectors-and-rebuilds}
{verified: SharedVectorTableSwapTests.Swap_KeepsEveryReferenceValid_AndTheViewReadsTheRebuiltTableAsync}

A blue-green rebuild builds a shadow table `LIKE` the live one, which copies neither foreign keys nor triggers. The
swapper gives the shadow the live table's foreign keys to its vector tables and its sharing trigger, so the replay
shares its vectors exactly as the live table does. The vector tables are not rebuilt: they outlive the swap, a rebuilt
row that has the same vector as a live row references the same vector row, and the read view is defined again over the
table swapped in. A kept previous table keeps its references, so its vectors are kept while it exists.

### Design choices {#shared-vectors-design-choices}

| Choice | Why | Locked by |
|---|---|---|
| Opt-in per field (owner decision, 2026-11-25) | Sharing adds a table and a join, so the developer chooses it where rows repeat vectors | `VectorFieldAttributeTests.Shared_IsOffUnlessDeclaredAsync`, `SharedVectorFieldGenerationTests.Dapper_AFieldWithoutShared_GeneratesExactlyTodaysSchemaAsync` |
| Keyed by the exact bits, never the text | The same text can have more than one vector; equal numbers (`-0`, `0`) are not equal vectors | `SharedVectorSqlTests.TheKey_IsTheSha256OfTheBigEndianBinary32Bits_SoNegativeZeroIsNotZeroAsync` |
| The database moves the vector (a trigger), not each writer | Every write path, present and future, shares without remembering to; a writer cannot bypass it | `SharedVectorFieldTests.TheSetBasedWriter_SharesTheVector_ReplacesIt_AndClearsItAsync`, `DapperSharedVectorFieldTests.AnEventThatLeavesTheVectorAlone_KeepsIt_ANewVectorReplacesIt_AndANullClearsItAsync` |
| The EF Core model maps the row to the read view, and the framework's own SQL to the table | EF Core 10 cannot read a JSON complex property of a row mapped to a table and a view at once, so the view is the row's table to EF Core; one helper names the real table everywhere else | `SharedVectorFieldTests.Search_OverASharedField_ReturnsTheSameRowsInTheSameOrder_AsOverAnInlineCopyAsync`, `PerspectiveRowTablesTests.NoFrameworkCode_AsksTheModelForARowsMappedTableName_ButTheHelperAsync` |
| The view reads the vector with a scalar subquery, not a join | One FROM item keeps it automatically updatable for a delete, and it reads either place while a conversion runs | `SharedVectorSqlTests.WritesThroughTheView_ReachTheTable_AndShareTheirVectorAsync` |
| The row's column is kept, empty | Writers keep writing the column they always wrote; turning sharing on or off needs no column added or dropped | `SharedVectorSqlTests.AnUpdateThatLeavesTheVectorOut_KeepsTheReference_AndOneThatSetsIt_MovesItAsync` |
| A search over a settled, indexed field is driven by the vector table | The declared vector index serves it: the nearest vectors are joined to their rows by the reference, the query's filters applied in the join, and the scan widened so a top-k fills when many rows share a vector or a filter rejects most candidates | `SharedVectorSearchTests.ASettledIndexedField_IsSearchedThroughItsVectorIndex_JoinedToTheRowsByTheReferenceAsync`, `SharedVectorSearchTests.ASettledIndexedField_RanksAsTheInlineFormDoes_UnderAFilterThatRejectsMostCandidatesAsync` |
| Turning sharing off runs in the background, never at start | A start that rewrote every row of a large table first would be an outage; the build that turned it off reads the table through the view until the rows settle | `SharedVectorTurnOffTests.TheStart_RecordsTheTurnOff_AndReadsTheStates_WithoutMovingARowAsync`, `SharedVectorTurnOffTests.MidTurnOff_TheBuildThatNoLongerSharesTheField_ReadsEveryRowFromEitherPlace_AndWritesInlineAsync` |
| A field's objects are dropped only once every live instance read that it settled | An instance still reading through the view would fail the moment it went | `SharedVectorConversionSqlTests.ATurnedOffField_IsDroppedOnlyOnceEveryLiveInstanceHasReadThatItSettledAsync`, `SharedVectorFieldsTests.AFieldThisBuildDeclaresShared_HoldsTheObservedNumberBelowItsTurnOffAsync` |
| The trigger takes the key-share lock first, and inserts only a vector it did not find | Most writes repeat a stored vector; a row the writer inserted itself needs no lock, as no other session can see it | `SharedVectorSqlTests.TwoRowsWithTheSameVector_StoreOneVectorRow_AndEachReadsItBackBitExactAsync`, `SharedVectorReclaimSqlTests` |

## Querying Vectors

Vector similarity search is exposed through the `VectorSearchExtensions` LINQ extensions in `Whizbang.Data.EFCore.Postgres`, applied to a lens query's `Query` property (`IQueryable<PerspectiveRow<TModel>>`). One extension method exists per distance metric -- the method you call picks the pgvector operator:

| Method | Operator | Metric |
|--------|----------|--------|
| `OrderByCosineDistance` | `<=>` | Cosine |
| `OrderByL2Distance` | `<->` | L2 (Euclidean) |
| `OrderByInnerProductDistance` | `<#>` | Inner product |
| `WithinCosineDistance` / `WithinL2Distance` | `<=>` / `<->` | Threshold filter |

```csharp{title="Querying Vectors" description="Use the VectorSearchExtensions LINQ API for similarity search:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Querying", "Vectors"] tests=["VectorSearchExtensionsTests.OrderByCosineDistance_BuildsValidExpressionTreeAsync"]}
using Whizbang.Data.EFCore.Postgres;

// Find similar products
float[] queryVector = await embeddingService.GetEmbeddingAsync("wireless headphones");

var results = await productLensQuery.Query
    .OrderByCosineDistance(m => m.ContentEmbedding, queryVector)
    .Take(10)
    .ToListAsync();
```

The vector selector targets the **model** (`m => m.ContentEmbedding`, a `float[]?` property); overloads also accept a second column selector to compare two vector columns entirely in SQL.

### With Filters

Combine vector search with traditional filters:

```csharp{title="With Filters" description="Combine vector search with traditional filters:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Filters"] tests=["VectorSearchExtensionsTests.WithinCosineDistance_BuildsValidExpressionTreeAsync", "VectorSearchExtensionsTests.OrderByCosineDistance_BuildsValidExpressionTreeAsync"]}
var results = await productLensQuery.Query
    .Where(r => r.Data.CategoryId == categoryId)
    .Where(r => r.Data.Price <= maxPrice)
    .WithinCosineDistance(m => m.ContentEmbedding, queryVector, threshold: 0.5)
    .OrderByCosineDistance(m => m.ContentEmbedding, queryVector)
    .Take(10)
    .ToListAsync();
```

Using `[VectorField]` requires the `Pgvector.EntityFrameworkCore` package -- the `WHIZ070` compile-time diagnostic reports when it is missing.

## Common Embedding Dimensions

| Model | Dimensions |
|-------|------------|
| OpenAI text-embedding-ada-002 | 1536 |
| OpenAI text-embedding-3-small | 1536 |
| OpenAI text-embedding-3-large | 3072 |
| Sentence Transformers all-MiniLM-L6-v2 | 384 |
| Sentence Transformers all-mpnet-base-v2 | 768 |
| Cohere embed-english-v3.0 | 1024 |

## Best Practices

1. **Use Split mode** for perspectives with vectors to avoid JSONB duplication
2. **Choose HNSW** for production workloads requiring high recall
3. **Choose IVFFlat** for rapid prototyping or memory-constrained environments
4. **Tune IndexLists** based on your dataset size
5. **Use Cosine** for text embeddings unless you have specific requirements
6. **Normalize vectors** before storage if using InnerProduct

## Prerequisites: the pgvector extension {#pgvector-extension}
{verified: RequiredVectorExtensionTests.AvailableButNotInstalled_StartSucceeds_BecauseTheProbeFindsWhatTheDataSourceCreatedAsync, RequiredVectorExtensionTests.RefusedByTheServer_StartFails_NamingTheFeatureTheColumnAndTheFixAsync, RequiredVectorExtensionTests.AlreadyInstalled_IsLeftAlone_EvenForARoleThatCouldNotCreateItAsync, VectorRequiredExtensionGenerationTests.VectorFields_CreatePgvectorThroughTheHelperAtEverySite_AndNeverInlineAsync}

A vector column cannot exist without pgvector, so every vector column is an **explicit**
[capability requirement](../../operations/infrastructure/capabilities.md#requirement-sources) on
`postgres/vector`, whatever configuration says, judged on that context's own database only: a second database
the host probes, without vector columns, is never asked for pgvector.

Whizbang creates the extension itself, before the data source is built, wherever the server allows:

| pgvector on the server | What happens at start |
|---|---|
| installed | left alone, even when the service's role could not create it |
| available, not installed | created; the [startup verdict](../../operations/infrastructure/capabilities.md#verdict) finds it Ready |
| refused (not allowlisted, no privilege, not installed on the server) | **start fails** with the verdict line, naming every vector column and the fix |

```text
capability postgres/vector on 'db': NotPermitted; NotAllowlisted. Fix: add VECTOR to the server's extension allowlist (azure.extensions on Azure Database for PostgreSQL). Required by: Vector fields on perspectives (wh_per_product.embedding, explicit)
```

The extension is created before anything probes it, because the capability probe opens its connections through
the same data source, so a server that only offers pgvector never fails start. To create it yourself instead (for
example with an administrator role during provisioning), run:

```sql{title="Create pgvector ahead of time" description="An operator with the right to create it runs this once; Whizbang then leaves the installed extension alone." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Prerequisites", "pgvector"]}
CREATE EXTENSION IF NOT EXISTS vector;
```

## See Also

- [Physical Fields](physical-fields.md) - Physical column storage
- [Vector Search (Lenses)](../lenses/vector-search.md) - Vector query API
- [Perspective Registry](registry.md) - Table tracking

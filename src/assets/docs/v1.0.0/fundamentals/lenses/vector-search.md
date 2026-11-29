---
title: "Vector Similarity Search"
pageType: concept
verifiedAgainstCommit: 1b31f58d
verifiedDate: 2026-07-16
version: 1.0.0
category: "Lenses"
order: 7
description: >-
  Whizbang supports pgvector similarity queries for semantic search, embeddings, and AI/ML workloads.
  Provides turnkey setup with automatic NpgsqlDataSource and DbContext configuration when perspectives
  use VectorField attributes, plus cosine, L2, and inner product distance functions.
tags: 'vector-search, pgvector, similarity-search, embeddings, semantic-search, ai-ml'
codeReferences:
  - src/Whizbang.Data.EFCore.Postgres/VectorSearchExtensions.cs
  - src/Whizbang.Core/Lenses/VectorSearchResult.cs
lastMaintainedCommit: '01f07906'
---

# Vector Similarity Search

Whizbang supports pgvector similarity queries for semantic search, embeddings, and AI/ML workloads.

## Turnkey Setup {#turnkey-setup}

Whizbang provides a **turnkey experience** for pgvector. When your perspective models use `[VectorField]` attributes, the source generator automatically creates an `Add{YourDbContext}()` extension method that handles all pgvector configuration:

```csharp{title="Turnkey Setup" description="Whizbang provides a turnkey experience for pgvector." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lenses", "Turnkey", "Setup"] tests=["VectorAutoConfigurationTests.TurnkeyExtension_WithVectorField_GeneratesAddDbContextMethodAsync"]}
// Single call configures everything:
// - NpgsqlDataSource with UseVector()
// - DbContext with UseVector()
// - HasPostgresExtension("vector") in OnModelCreating
builder.Services.AddMyAppDbContext(connectionString);
```

### What Gets Configured Automatically

When Whizbang detects `[VectorField]` attributes in your perspective models, the generated code:

1. **Creates the pgvector extension** - Generates `modelBuilder.HasPostgresExtension("vector")` in `ConfigureWhizbang()`
2. **Configures NpgsqlDataSource** - Calls `dataSourceBuilder.UseVector()` for Npgsql type mapping
3. **Configures EF Core** - Calls `npgsqlOptions.UseVector()` for EF Core query translation
4. **Maps vector columns** - Generates proper `HasColumnType("vector({dimensions})")` configuration

### Customization

If you need to configure the data source (e.g., for JSON options), pass a callback:

```csharp{title="Customization" description="If you need to configure the data source (e." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lenses", "Customization"] unverified="configures the generated app-specific AddMyAppDbContext method plus an external Npgsql data-source builder; no mapped library test asserts this callback"}
builder.Services.AddMyAppDbContext(connectionString, dataSourceBuilder => {
  dataSourceBuilder.ConfigureJsonOptions(jsonOptions);
  dataSourceBuilder.EnableDynamicJson();
});
```

Or configure DbContext options:

```csharp{title="Customization (2)" description="Or configure DbContext options:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lenses", "Customization"] unverified="configures the generated app-specific AddMyAppDbContext method plus external EF Core DbContext options; no mapped library test asserts this callback"}
builder.Services.AddMyAppDbContext(connectionString, configureDbContext: options => {
  options.EnableSensitiveDataLogging();
});
```

## Prerequisites

When using `[VectorField]` attributes on your perspective models, you must add both pgvector packages:

```xml{title="Prerequisites" description="When using [VectorField] attributes on your perspective models, you must add both pgvector packages:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lenses", "Prerequisites"]}
<ItemGroup>
  <!-- Base package for NpgsqlDataSourceBuilder.UseVector() -->
  <PackageReference Include="Pgvector" Version="0.3.0" />

  <!-- EF Core integration for type mapping and queries -->
  <PackageReference Include="Pgvector.EntityFrameworkCore" Version="0.3.0" />
</ItemGroup>
```

If you forget these packages, compiler diagnostics will guide you:

- **[WHIZ070](../../operations/diagnostics/whiz070.md)** - Missing `Pgvector.EntityFrameworkCore` package
- **[WHIZ071](../../operations/diagnostics/whiz071.md)** - Missing `Pgvector` package

## Defining Vector Fields

Add `[VectorField]` to properties in your perspective model:

```csharp{title="Defining Vector Fields" description="Add [VectorField] to properties in your perspective model:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Lenses", "Defining", "Vector"] tests=["VectorFieldAttributeTests.VectorFieldAttribute_Constructor_AcceptsValidDimensionsAsync", "VectorFieldAttributeTests.VectorFieldAttribute_AttributeUsage_PropertyOnly_NotMultiple_IsInheritedAsync"]}
public class DocumentModel {
  public Guid Id { get; init; }
  public string Title { get; init; } = "";
  public string Content { get; init; } = "";

  [VectorField(1536)]  // OpenAI ada-002 dimensions
  public float[]? ContentEmbedding { get; init; }

  [VectorField(1536)]  // For comparison operations
  public float[]? SummaryEmbedding { get; init; }
}

public class UserPreferenceModel {
  public Guid UserId { get; init; }

  [VectorField(1536)]
  public float[]? PreferenceEmbedding { get; init; }
}
```

The generator creates pgvector shadow properties with appropriate indexes.

## Usage Patterns

All methods use **strongly-typed lambda selectors** for compile-time safety.

### Pattern 1: App-Side Vector (Search Query)

Use when the search vector comes from your application (e.g., embedding a user's search query):

```csharp{title="Pattern 1: App-Side Vector (Search Query)" description="Use when the search vector comes from your application (e." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lenses", "Pattern", "App-Side"] tests=["VectorSearchExtensionsTests.OrderByCosineDistance_BuildsValidExpressionTreeAsync"]}
// Get embedding from your embedding service (OpenAI, etc.)
var searchEmbedding = await embeddingService.EmbedAsync(userSearchQuery);

// Find documents similar to the search query
var results = await documentLens.Query
    .OrderByCosineDistance(m => m.ContentEmbedding, searchEmbedding)
    .Take(10)
    .ToListAsync();
```

**SQL Generated:**
```sql{title="Pattern 1: App-Side Vector (Search Query) (2)" description="SQL Generated:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lenses", "Pattern", "App-Side"]}
SELECT * FROM documents
ORDER BY content_embedding <=> @p0 ASC
LIMIT 10
```

### Pattern 2: Same-Table Column Comparison

Use when comparing two vector columns on the same row (100% SQL, no vector data round-trip):

```csharp{title="Pattern 2: Same-Table Column Comparison" description="Use when comparing two vector columns on the same row (100% SQL, no vector data round-trip):" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Lenses", "Pattern", "Same-Table"] tests=["VectorSearchExtensionsTests.OrderByCosineDistance_ColumnComparison_BuildsValidExpressionTreeAsync", "VectorSearchExtensionsTests.WithinCosineDistance_ColumnComparison_BuildsValidExpressionTreeAsync"]}
// Find documents where content differs significantly from summary
// (potential quality issue - summary doesn't match content)
var mismatchedDocs = await documentLens.Query
    .Where(m => m.ContentEmbedding != null && m.SummaryEmbedding != null)
    .OrderByCosineDistance(m => m.ContentEmbedding, m => m.SummaryEmbedding)
    .ThenByDescending(m => m.Data.CreatedAt)  // Most different first, then newest
    .Take(20)
    .ToListAsync();

// Find documents where content and summary are similar (well-summarized)
var wellSummarized = await documentLens.Query
    .WithinCosineDistance(m => m.ContentEmbedding, m => m.SummaryEmbedding, threshold: 0.2)
    .ToListAsync();
```

**SQL Generated:**
```sql{title="Pattern 2: Same-Table Column Comparison (2)" description="SQL Generated:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lenses", "Pattern", "Same-Table"]}
-- No vector data sent to/from C# - all computed in PostgreSQL!
SELECT * FROM documents
WHERE content_embedding IS NOT NULL AND summary_embedding IS NOT NULL
ORDER BY content_embedding <=> summary_embedding ASC
LIMIT 20
```

### Pattern 3: Cross-Table Comparison (Joins)

Use when comparing vectors from different tables:

```csharp{title="Pattern 3: Cross-Table Comparison (Joins)" description="Use when comparing vectors from different tables:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Lenses", "Pattern", "Cross-Table"] tests=["VectorSearchExtensionsTests.OrderByCosineDistance_Generic_BuildsValidExpressionTreeAsync"]}
// Find documents that match a user's preferences
var userId = currentUserId;

var recommendations = await documentLens.Query
    .SelectMany(
        doc => userPreferenceLens.Query.Where(up => up.Data.UserId == userId),
        (doc, pref) => new { Document = doc, Preference = pref })
    .OrderByCosineDistance(
        x => x.Document.Data.ContentEmbedding,    // From documents table
        x => x.Preference.Data.PreferenceEmbedding)  // From user_preferences table
    .Select(x => x.Document)
    .Take(10)
    .ToListAsync();
```

**SQL Generated:**
```sql{title="Pattern 3: Cross-Table Comparison (Joins) (2)" description="SQL Generated:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lenses", "Pattern", "Cross-Table"]}
SELECT d.* FROM documents d
JOIN user_preferences up ON up.user_id = @userId
ORDER BY d.content_embedding <=> up.preference_embedding ASC
LIMIT 10
```

### Pattern 4: Filtering by Distance Threshold

Use when you only want results within a certain similarity range:

```csharp{title="Pattern 4: Filtering by Distance Threshold" description="Use when you only want results within a certain similarity range:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lenses", "Pattern", "Filtering"] tests=["VectorSearchExtensionsTests.WithinCosineDistance_BuildsValidExpressionTreeAsync", "VectorSearchExtensionsTests.OrderByCosineDistance_BuildsValidExpressionTreeAsync"]}
var searchEmbedding = await embeddingService.EmbedAsync(userQuery);

// Only return documents with cosine distance < 0.3 (very similar)
var closeMatches = await documentLens.Query
    .WithinCosineDistance(m => m.ContentEmbedding, searchEmbedding, threshold: 0.3)
    .OrderByCosineDistance(m => m.ContentEmbedding, searchEmbedding)
    .ToListAsync();
```

**SQL Generated:**
```sql{title="Pattern 4: Filtering by Distance Threshold (2)" description="SQL Generated:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lenses", "Pattern", "Filtering"]}
SELECT * FROM documents
WHERE content_embedding <=> @p0 < 0.3
ORDER BY content_embedding <=> @p0 ASC
```

### Pattern 5: Combined Filter + Sort + Project

Use when you need distance/similarity scores in your results:

:::updated
**Important**: `WithCosineDistance` must be used as the **final projection** before `ToListAsync()`.
You cannot chain `.OrderBy(r => r.Distance)` or `.Where(r => r.Distance < x)` after it - use
`OrderByCosineDistance` and `WithinCosineDistance` for SQL-side operations first.
:::

```csharp{title="Pattern 5: Combined Filter + Sort + Project" description="Pattern 5: Combined Filter + Sort + Project" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Lenses", "Pattern", "Combined"] tests=["VectorSearchExtensionsTests.WithinCosineDistance_BuildsValidExpressionTreeAsync", "VectorSearchExtensionsTests.OrderByCosineDistance_BuildsValidExpressionTreeAsync", "VectorSearchExtensionsTests.WithCosineDistance_BuildsValidExpressionTreeAsync", "VectorSearchExtensionsTests.VectorSearchResult_Construction_SetsAllPropertiesAsync"]}
var searchEmbedding = await embeddingService.EmbedAsync(userQuery);

// Filter -> Sort -> Project with scores
var results = await documentLens.Query
    .WithinCosineDistance(m => m.ContentEmbedding, searchEmbedding, threshold: 0.5)
    .OrderByCosineDistance(m => m.ContentEmbedding, searchEmbedding)
    .WithCosineDistance(m => m.ContentEmbedding, searchEmbedding)
    .Take(10)
    .ToListAsync();

foreach (var result in results) {
  Console.WriteLine($"{result.Row.Data.Title}: {result.Similarity:P0} match");
  // Output: "My Document: 95% match"
}
```

Returns `VectorSearchResult<TModel>` with:
- `Row` - The perspective row
- `Distance` - Cosine distance (0 = identical, 2 = opposite)
- `Similarity` - Similarity score (1 = identical, -1 = opposite)

## Shared vector fields {#shared-vector-fields}
{verified: SharedVectorSearchTests.ASettledIndexedField_IsSearchedThroughItsVectorIndex_JoinedToTheRowsByTheReferenceAsync, SharedVectorSearchTests.ASettledIndexedField_RanksAsTheInlineFormDoes_UnderAFilterThatRejectsMostCandidatesAsync, SharedVectorSearchTests.AThresholdBesideTheOrdering_KeepsOnlyTheRowsWithinIt_AsTheInlineFormDoesAsync, SharedVectorSearchTests.AnUnindexedSharedField_IsRankedExactlyAsync, SharedVectorSearchTests.AFieldThatIsNotSettled_IsRankedFromEitherPlace_WithoutTheVectorTableAsync, SharedVectorPlanScenarioTests.SharedAndInline_SizesAndPlans_ReportAsync}

Every extension on this page works over a [`[VectorField(Shared = true)]`](../perspectives/vector-fields.md#shared-vectors)
field and returns the same rows in the same order as over an inline copy of the data. Nothing changes in the query you
write.

`OrderByCosineDistance`, `OrderByL2Distance` and `OrderByInnerProductDistance` over a settled shared field (every row
holds a reference) are driven by the field's vector table:

1. the vectors in distance order, which the declared vector index serves (HNSW or IVFFlat, built on the vector table);
2. each vector's rows, found by the reference (`<column>_hash`, indexed), with the query's own filters (the tenant
   scope, a lens predicate, a threshold) applied in the join;
3. stopping at the limit.

Because many rows can share one vector and a filter can reject most candidates, the statement widens the index scan for
itself: pgvector 0.8 and later scan the index iteratively until the limit is filled (`hnsw.iterative_scan = strict_order`,
`ivfflat.iterative_scan = relaxed_order`, set for the statement's transaction alone); an earlier pgvector gets a bounded
candidate count (`hnsw.ef_search = 1000`, `ivfflat.probes = 64`). Only rows that hold a vector are ranked, as a vector
index over an inline column ranks them.

A field with no vector index is ranked exactly: the vector table is read whole and sorted, once per distinct vector. A
field that is not settled, because rows written before it was turned shared still hold their vector inline, is ranked by
the vector read from either place, which is exact but not index-driven, until the maintenance step has moved every row.
The framework chooses between these from the field's state, which every instance reads at start and after each
heartbeat. `WithinCosineDistance` and `WithinL2Distance` are exact filters in every form.

Measured on 20,000 rows of 768-dimension vectors from 2,000 distinct ones (EXPLAIN ANALYZE, PostgreSQL 17, pgvector 0.8):

| Query | Inline | Shared |
|---|---|---|
| `OrderByCosineDistance(...).Take(10)` with an HNSW index | 0.9 ms, index scan | 2.9 ms, index scan on the vector table, then the rows by their reference |
| The same without an index | 97 ms | 81 ms (the vector table is smaller) |
| Read one row by id with its vector | 0.030 ms | 0.038 ms through the view, 0.014 ms as a store reads it |

With a filter that rejects 98% of the rows, a small table may be read whole by the planner instead of through the
reference index (9 ms on 20,500 rows of 3 dimensions); the vector index still orders the candidates, and the plan
switches to the reference index as the table grows.

## Query Extension Reference

### Ordering Methods

| Method | PostgreSQL Operator | Use Case |
|--------|---------------------|----------|
| `OrderByCosineDistance` | `<=>` | Semantic similarity (normalized vectors) |
| `OrderByL2Distance` | `<->` | Euclidean distance (spatial data) |
| `OrderByInnerProductDistance` | `<#>` | Dot product (normalized vectors) |

### Filtering Methods

| Method | PostgreSQL | Use Case |
|--------|------------|----------|
| `WithinCosineDistance` | `<=> < threshold` | Filter by cosine similarity |
| `WithinL2Distance` | `<-> < threshold` | Filter by Euclidean distance |

### Projection Methods

| Method | Returns | Use Case |
|--------|---------|----------|
| `WithCosineDistance` | `VectorSearchResult<T>` | Get distance/similarity scores |

## Distance Calculators

For testing or manual calculations, use the static helper methods:

```csharp{title="Distance Calculators" description="For testing or manual calculations, use the static helper methods:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lenses", "Distance", "Calculators"] tests=["VectorSearchExtensionsTests.CalculateCosineDistance_IdenticalVectors_ReturnsZeroAsync", "VectorSearchExtensionsTests.CalculateL2Distance_IdenticalVectors_ReturnsZeroAsync", "VectorSearchExtensionsTests.CalculateInnerProductDistance_CalculatesNegativeDotProductAsync"]}
double cosine = VectorSearchExtensions.CalculateCosineDistance(vectorA, vectorB);
double l2 = VectorSearchExtensions.CalculateL2Distance(vectorA, vectorB);
double innerProduct = VectorSearchExtensions.CalculateInnerProductDistance(vectorA, vectorB);
```

## Complete Example: Semantic Search with Ranking

```csharp{title="Complete Example: Semantic Search with Ranking" description="Complete Example: Semantic Search with Ranking" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Lenses", "Complete", "Example:"] tests=["VectorSearchExtensionsTests.WithinCosineDistance_BuildsValidExpressionTreeAsync", "VectorSearchExtensionsTests.OrderByCosineDistance_BuildsValidExpressionTreeAsync", "VectorSearchExtensionsTests.WithCosineDistance_BuildsValidExpressionTreeAsync", "VectorSearchExtensionsTests.VectorSearchResult_Construction_SetsAllPropertiesAsync"]}
public class SearchService {
  private readonly ILensQueryFactory<DocumentModel> _documentLens;
  private readonly IEmbeddingService _embeddingService;

  public async Task<List<SearchResult>> SearchAsync(string query, int limit = 10) {
    // 1. Embed the user's search query
    var queryEmbedding = await _embeddingService.EmbedAsync(query);

    // 2. Find similar documents with scores
    var results = await _documentLens.Query
        .WithinCosineDistance(m => m.ContentEmbedding, queryEmbedding, threshold: 0.5)
        .OrderByCosineDistance(m => m.ContentEmbedding, queryEmbedding)
        .WithCosineDistance(m => m.ContentEmbedding, queryEmbedding)
        .Take(limit)
        .ToListAsync();

    // 3. Map to search results
    return results.Select(r => new SearchResult {
      Id = r.Row.Data.Id,
      Title = r.Row.Data.Title,
      Snippet = r.Row.Data.Content[..200],
      RelevanceScore = r.Similarity
    }).ToList();
  }
}
```

## Manual Configuration {#manual-configuration}

If you prefer manual configuration over the turnkey approach, you can set up pgvector yourself:

```csharp{title="Manual Configuration" description="If you prefer manual configuration over the turnkey approach, you can set up pgvector yourself:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Lenses", "Manual", "Configuration"] unverified="manual NpgsqlDataSource/EF Core pgvector wiring — external Npgsql/EF Core UseVector setup exercised by integration tests, not unit-asserted here"}
// 1. Create data source with UseVector()
var dataSourceBuilder = new NpgsqlDataSourceBuilder(connectionString);
dataSourceBuilder.UseVector();
var dataSource = dataSourceBuilder.Build();
builder.Services.AddSingleton(dataSource);

// 2. Add DbContext with UseVector()
builder.Services.AddDbContext<MyAppDbContext>(options => {
  options.UseNpgsql(dataSource, npgsqlOptions => {
    npgsqlOptions.UseVector();
  });
});

// 3. Configure Whizbang normally
builder.Services
  .AddWhizbang()
  .WithEFCore<MyAppDbContext>()
  .WithDriver.Postgres;
```

Note: The generated `ConfigureWhizbang()` method automatically includes `HasPostgresExtension("vector")` when `[VectorField]` attributes are detected, so you don't need to add that manually.

## See Also

- Perspective Models
- VectorFieldAttribute Reference
- [WHIZ070: Missing Pgvector.EntityFrameworkCore](../../operations/diagnostics/whiz070.md)
- [WHIZ071: Missing Pgvector Package](../../operations/diagnostics/whiz071.md)

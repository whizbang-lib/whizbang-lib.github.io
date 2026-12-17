---
title: Physical Fields
pageType: concept
verifiedAgainstCommit: efafe12cd
verifiedDate: 2026-12-16
version: 1.0.0
category: Perspectives
codeReferences:
  - src/Whizbang.Core/Perspectives/PerspectiveRowForms.cs
  - src/Whizbang.Data.Postgres/Migrations/169_Fold.sql
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/SearchContainsRewriter.cs
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/StreamIdPrimaryKeyRewriter.cs
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/StreamIdRegistry.cs
  - src/Whizbang.Data.EFCore.Postgres/Functions/FoldedContainsTranslator.cs
  - src/Whizbang.Data.EFCore.Postgres/Functions/WhizbangSearchDbFunctions.cs
  - src/Whizbang.Generators.Shared/Models/PhysicalColumnSql.cs
  - src/Whizbang.Generators.Shared/Models/ColumnStorageSql.cs
  - src/Whizbang.Data.Postgres/Schema/PerspectiveStorageParameters.cs
  - src/Whizbang.Data.EFCore.Postgres/PerspectiveStorageReconcile.cs
  - src/Whizbang.Data.Postgres/Migrations/259_PerspectiveStorageManualTables.sql
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/PhysicalJsonbContainmentRewriter.cs
  - src/Whizbang.Data.EFCore.Postgres/SplitDocumentRegistry.cs
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/JsonbDocument.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/PerspectiveDocumentSerialization.cs
  - src/Whizbang.Core/Perspectives/ColumnStorage.cs
  - src/Whizbang.Core/Perspectives/ColumnCompression.cs
  - src/Whizbang.Core/Perspectives/PerspectiveTableStorageAttribute.cs
  - src/Whizbang.Generators.Shared/Models/TableStorageRange.cs
  - src/Whizbang.Data.Postgres/Migrations/179_PhysicalFieldPromotion.sql
  - src/Whizbang.Data.Postgres/PhysicalColumnFill.cs
  - src/Whizbang.Data.EFCore.Postgres/PhysicalColumnFillMaintenanceStep.cs
  - src/Whizbang.Core/Perspectives/PhysicalFieldAttribute.cs
  - src/Whizbang.Core/Perspectives/IndexedAttribute.cs
  - src/Whizbang.Core/Perspectives/PerspectiveIndexAttribute.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRowColumns.cs
  - src/Whizbang.Generators.Shared/Models/PerspectiveRowColumnNames.cs
  - src/Whizbang.Generators.Shared/Models/JsonIndexInfo.cs
  - src/Whizbang.Generators.Shared/Models/JsonIndexDiscovery.cs
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/JsonIndexRegistry.cs
  - src/Whizbang.Generators/Analyzers/JsonIndexDeclarationAnalyzer.cs
  - src/Whizbang.Core/Perspectives/SuppressIndexAdvisoryAttribute.cs
  - src/Whizbang.Generators/Analyzers/PerspectiveFilterIndexAnalyzer.cs
  - src/Whizbang.Core/Perspectives/PerspectiveStorageAttribute.cs
  - src/Whizbang.Core/Perspectives/FieldStorageMode.cs
  - src/Whizbang.Core/Perspectives/PerspectivePhysicalFieldRegistry.cs
  - src/Whizbang.Core/Perspectives/PerspectivePhysicalValues.cs
  - src/Whizbang.Generators.Shared/Models/PhysicalFieldScalar.cs
  - src/Whizbang.Generators.Shared/Models/PhysicalFieldInfo.cs
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/PhysicalFieldRegistry.cs
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/PhysicalFieldExpressionVisitor.cs
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/GroupedRowsRewriter.cs
  - src/Whizbang.Data.EFCore.Postgres/QueryTranslation/PhysicalFieldQueryInterceptor.cs
  - src/Whizbang.Data.EFCore.Postgres/SplitModeChangeTrackerHydrator.cs
  - src/Whizbang.Data.EFCore.Postgres.Generators/EFCoreServiceRegistrationGenerator.cs
  - >-
  - src/Whizbang.Data.Postgres/OptionalExtensionBlocks.cs
    src/Whizbang.Data.EFCore.Postgres/QueryTranslation/WhizbangDbContextOptionsBuilderExtensions.cs
testReferences:
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Perspectives/DapperPerspectiveStorePromotedColumnTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveStorePromotedColumnTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/StrongIdJsonIndexUsageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/CollectiveJsonIndexUsageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/StreamIdPrimaryKeySqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamIdPrimaryKeyIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/PhysicalJsonbContainmentSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/PhysicalJsonbContainmentRewriterTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/PhysicalJsonbColumnBindingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/PhysicalJsonbContainmentIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/GraphQLJsonbContainmentIntegrationTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveModelArrayAnalyzerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/JsonbColumnStorageIntegrationTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Perspectives/DapperTableStorageResetTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveStorageParametersTests.cs
  - tests/Whizbang.Generators.Tests/PhysicalJsonbColumnGenerationTests.cs
  - tests/Whizbang.Generators.Tests/ColumnStorageSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Perspectives/DapperJsonbColumnTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/SearchQueryIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/SearchQueryShapeTests.cs
  - tests/Whizbang.Generators.Tests/SearchIndexGenerationTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/FoldFunctionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PhysicalColumnBackfillIntegrationTests.cs
  - tests/Whizbang.Generators.Tests/PhysicalColumnSqlTests.cs
  - tests/Whizbang.Generators.Tests/PhysicalPromotionIndexGenerationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PhysicalFieldPromotionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PhysicalColumnFillMaintenanceStepTests.cs
  - tests/Whizbang.Generators.Tests/Analyzers/JsonIndexStorageAnalyzerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/PerspectiveIndexSetupTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/OptionalExtensionBlocksTests.cs
  - tests/Whizbang.Generators.Tests/JsonIndexSqlScriptTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PhysicalFieldAttributeTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/IndexedAttributeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/JsonIndexUsageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/JsonIndexStandDownTests.cs
  - tests/Whizbang.Generators.Tests/JsonIndexGenerationTests.cs
  - tests/Whizbang.Generators.Tests/Analyzers/JsonIndexDeclarationAnalyzerTests.cs
  - tests/Whizbang.Generators.Tests/Analyzers/PerspectiveFilterIndexAnalyzerTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveStorageAttributeTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/FieldStorageModeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PhysicalFieldIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PhysicalFieldUpsertStrategyTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/PhysicalFieldRegistryTests.cs
  - tests/Whizbang.Generators.Tests/Models/PhysicalFieldInfoTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectivePhysicalColumnIntegrationTests.cs
  - tests/Whizbang.Generators.Tests/EnumPhysicalFieldGenerationTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectivePhysicalValuesTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperCollectivePhysicalColumnIntegrationTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperMaintenanceStepNamedSchemaTests.cs
  - tests/Whizbang.Generators.Tests/PhysicalFieldHydratorInitOnlyTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/InitOnlyPhysicalFieldHydrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/SplitHydratorHookedWriteTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/SplitClassSnapshotRewindTests.cs
lastMaintainedCommit: 'ec5e0b069'
---

# Physical Fields

Physical fields allow you to store specific properties as dedicated database columns alongside or instead of JSONB storage. This enables native database indexing, type constraints, and optimized query performance for frequently accessed or filtered data.

## Overview

A perspective stores its model in a single JSONB column by default. There are three tiers of storage
for a field, and the middle one is the newest and the cheapest thing most fields need.

| | Undeclared | `[Indexed]` | `[PhysicalField]` + `[Indexed]` |
|---|---|---|---|
| Where the value lives | the document | the document | its own column |
| Equality | indexed, through containment | indexed, by btree | indexed |
| Range, ordering, `IS NULL` | **scans** | **indexed** | indexed |
| Substring matching | scans | indexed with `Substring` | scans unless trigram-indexed |
| Unique constraints, foreign keys | no | no | yes |
| Costs | nothing | an index | an index, a column, a hydration path |
| Dates, times and durations | equality only | **indexed** | indexed |

:::updated
**One attribute asks for an index.** `[Indexed]` says what you mean, and it means the same thing
wherever the field lives: this field is filtered, make it fast. Which index serves that follows from
whether the field was promoted, and the framework already knows that.

On a field held in the document it builds a btree over the extraction a query produces. On a field
promoted by `[PhysicalField]` it indexes the column. On a `[VectorField]` it builds the vector index
that field configures. Combine it with either promotion when you need a real column **and** an index
on it.

That is why `[PhysicalField]` has no `Indexed` flag and `[VectorField]` has none either. A promoted
column is what you need for a constraint, a foreign key or uniqueness, and those stay where they
belong; asking for an index is a separate question with one answer.

**The date family is indexable now.** Not because the index rules changed but because the stored form
did: a date is stored as a number, which casts through an immutable expression where the old text
rendering did not. See [JSONB Containment Queries](jsonb-containment.md) for the stored forms.
:::

{verified: JsonIndexUsageTests.TheGeneratedIndexExpression_IsTheOneAQueryUsesAsync, JsonIndexStandDownTests.ABtreeIndexedField_IsNotCompiledToContainmentAsync, PerspectiveIndexSetupTests.ADeclaredIndexBuildsWithTheCastItAskedForAsync, PhysicalFieldAttributeTests.PromotionCarriesNoIndexFlagAsync}

The reason the middle tier exists is that the GIN index every perspective table already carries answers
containment and nothing else. That covers equality, which is why an equality filter on a JSON-only
field is already a lookup. It cannot cover a range or an ordering for any type, whatever the field is
stored as, because an inverted index returns a set and has no ordered answer space and no ordered
scan. Those need a btree, and a btree over the extraction is one without a schema change.

## Declaring an index on a JSON-only field {#json-indexed}

```csharp{title="The three tiers side by side" description="An undeclared field, one with an index over its stored value, and one promoted to a real column." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "indexing", "jsonb", "physical-fields"] tests=["JsonIndexGenerationTests.ABtreeIndexIsCreatedOverTheExtractionAsync"]}
public record OrderModel {
  [StreamId]
  public Guid OrderId { get; init; }

  // A real column: needed here for the unique constraint.
  [PhysicalField(Unique = true)]
  public string OrderNumber { get; init; } = string.Empty;

  // Filtered by range and sorted on. An index over the stored value answers both.
  [Indexed]
  public int Rank { get; init; }

  // Filtered by range and searched by substring.
  [Indexed(IndexKinds.Ordered | IndexKinds.Substring)]
  public string Title { get; init; } = string.Empty;

  // Never filtered. Pays for nothing.
  public string Notes { get; init; } = string.Empty;
}
```

The kinds combine because a field can be queried both ways, and the attribute may also be written more
than once where that reads better than a combination. `Substring` requires `pg_trgm`. The schema pass
creates the extension once per table, inside a block it can skip as a whole: where the server refuses
the extension (a managed server that does not allow-list it, a role without the privilege, a build
without it), the pass logs one warning naming the extension and the trigram indexes it skipped, and
completes. Substring queries then scan, as they do wherever the index is absent, until an operator
provides the extension; a declaration is never the reason a service fails to start.

{verified: PerspectiveIndexSetupTests.ATrigramDeclarationBuildsAGinIndexAsync, PerspectiveIndexSetupTests.BothKindsBuildBothIndexesAsync}

### Comparisons that ignore case {#case-insensitive}

:::new
An index is only used for the expression it was built over, and a comparison that folds case is a
comparison over the *folded* value. An index over the stored value is not a candidate for it, however
it is built. So case-insensitive search needs its own declaration:

```csharp{title="A field searched with and without regard to case" description="Case folding changes the indexed expression, so a field compared both ways declares the attribute twice and carries one index for each." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "indexing", "case-insensitive", "search"] tests=["JsonIndexGenerationTests.AFieldComparedBothWaysGetsAnIndexForEachAsync", "PerspectiveIndexSetupTests.ACaseInsensitiveDeclarationBuildsOverTheFoldedValueAsync"]}
public record CustomerModel {
  [StreamId]
  public Guid CustomerId { get; init; }

  // Searched by name, case-insensitively, and also sorted on as entered.
  [Indexed]
  [Indexed(caseInsensitive: true)]
  public string LastName { get; init; } = string.Empty;

  // Only ever compared case-insensitively, so only that index is worth paying for.
  [Indexed(caseInsensitive: true)]
  public string Email { get; init; } = string.Empty;
}
```

The two are different indexes and neither answers the other's query, which is why a field compared
both ways declares both. It is a separate declaration rather than a default for the same reason: the
folded index costs a write on every apply and can serve nothing that respects case.

**Write the comparison as `ToLower()`, with no argument.** That is the one form that reaches the
database, as its own `lower()`, and it is what the index is built over:

```csharp{title="The query shape the folded index answers" description="The parameterless ToLower is the only form the query translation maps; the invariant and culture overloads have no translation at all." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "indexing", "case-insensitive", "linq"] tests=["JsonIndexUsageTests.AFoldedComparison_IsAnsweredByTheFoldedIndexOnlyAsync"]}
// Answered from the folded index.
var found = await rows
  .Where(r => r.Data.Email.ToLower() == term.ToLower())
  .ToListAsync(ct);

// No translation at all: these fail rather than running slowly.
//   r.Data.Email.ToLowerInvariant() == …
//   r.Data.Email.ToLower(CultureInfo.InvariantCulture) == …
//   string.Equals(r.Data.Email, term, StringComparison.OrdinalIgnoreCase)

// Translates, to the upward fold, which no declaration indexes. WHIZ302 reports it.
//   r.Data.Email.ToUpper() == …
```

The fold happens in the database under the column's collation, so there is no CLR culture in play and
none can be expressed. Analyzers that ask for a culture or a `StringComparison` here (CA1304, CA1311,
CA1862, RCS1155) are answering a question about in-process string handling, and the overloads they
recommend are exactly the ones with no translation. Suppress them on the query.

Asking for case folding on a field that is not text is reported by
[WHIZ305](../../operations/diagnostics/whiz305.md) rather than dropped in silence.
:::

{verified: JsonIndexUsageTests.AFoldedComparison_IsAnsweredByTheFoldedIndexOnlyAsync, JsonIndexGenerationTests.AFieldComparedBothWaysGetsAnIndexForEachAsync, PerspectiveIndexSetupTests.AFieldComparedBothWaysGetsBothIndexesAsync}

### Combining with a promotion

```csharp{title="A promoted column, and a vector, asking for their indexes" description="The same attribute asks on either side of the promotion; the promotion attribute describes the column." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "indexing", "physical-fields", "vector"] tests=["JsonIndexGenerationTests.APromotedFieldIsIndexedByTheSameAttributeAsync"]}
public record DocumentModel {
  [StreamId]
  public Guid DocumentId { get; init; }

  // A real column, and indexed. Two attributes, two separate decisions.
  [PhysicalField]
  [Indexed]
  public Guid TenantId { get; init; }

  // A real column, not indexed: nothing filters it, so it pays for nothing.
  [PhysicalField]
  public string Title { get; init; } = string.Empty;

  // A vector column with an index, built the way [VectorField] configures it.
  [VectorField(1536, IndexType = VectorIndexType.HNSW)]
  [Indexed]
  public float[] Embedding { get; init; } = [];
}
```

A vector is **not** indexed unless it asks. That changed with the universal attribute, and it follows
the same opt-in principle as everything else here: an index is write amplification, so it is created
because someone asked. A filtered vector with no index is reported by
[WHIZ302](../../operations/diagnostics/whiz302.md) rather than left to be discovered in production.

{verified: JsonIndexGenerationTests.APromotedFieldWithoutTheAttributeIsNotIndexedAsync, PerspectiveIndexSetupTests.APromotedColumnTakesAnOrdinaryIndexAsync}

### Opting one field out of a blanket declaration

`[IndexAllFields]` covers every eligible field on the model. A single field declines with
`IndexKinds.None`, which is the only way to say "all of them but this one":

```csharp{title="Indexing every field except one" description="A per-field declaration overrides the model's, so asking for no kind is how a field declines an index it would otherwise be given." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "indexing", "jsonb"] tests=["JsonIndexGenerationTests.AFieldCanOptOutOfABlanketDeclarationAsync"]}
[IndexAllFields]
public record ReportModel {
  [StreamId]
  public Guid ReportId { get; init; }

  public int Counted { get; init; }
  public string Label { get; init; } = string.Empty;

  // Never filtered, and large. Declining keeps the blanket useful on the rest.
  [Indexed(IndexKinds.None)]
  public string Payload { get; init; } = string.Empty;
}
```

Declining is not declaring, so it is not reported as a claim the framework cannot honor.

{verified: JsonIndexGenerationTests.AFieldCanOptOutOfABlanketDeclarationAsync, JsonIndexDeclarationAnalyzerTests.OptingOutIsNotReportedAsync, JsonIndexStorageAnalyzerTests.AModelDeclaringOnlyAnOptOutIsNotReportedAsync}

For a read model that really is queried every way, say it once on the model instead:

```csharp{title="Indexing every eligible field" description="A perspective-level declaration, for a read model queried every way." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "indexing", "jsonb"] tests=["JsonIndexGenerationTests.IndexAllFieldsCoversTheEligibleFieldsOnlyAsync"]}
[IndexAllFields]
public record ReportRow {
  [StreamId]
  public Guid ReportId { get; init; }

  public int Count { get; init; }
  public string Label { get; init; } = string.Empty;
}
```

A per-property declaration still wins where a field wants different kinds, so an exception stays local
to the property it applies to. Be deliberate about this one: every index is write amplification on
each apply and disk that has to stay warm, so a model with many fields that are never filtered is
better served by naming the few that are. WHIZ302 names them for you, from what your queries actually
do.

### An equality filter on an indexed field stops using containment

This is worth knowing because it looks like a regression in the generated SQL and is the opposite.

```sql{title="What changes when a field is declared" description="An indexed field keeps the extraction form so its own index is the one used." category="Perspectives" difficulty="ADVANCED" tags=["jsonb", "indexing", "query-translation"]}
-- Undeclared: containment, answered from the GIN index over the whole document
WHERE data @> jsonb_build_object('Rank', 7)

-- [Indexed]: the extraction, answered from the field's own btree
WHERE (data ->> 'Rank')::integer = 7
```

If the equality were still rewritten, the planner would answer it from the document index and the
index you just paid for would sit unused, which is the exact problem this whole area exists to fix. It
is also the faster of the two: a single-column btree equality probe reads one index and goes to the
heap, while containment reads the document index and then rechecks every candidate row, because the
default operator class stores keys and values as separate tokens and cannot confirm on its own that a
pair belongs together.

A `Substring`-only declaration does **not** change equality, because a trigram index cannot answer one.

{verified: JsonIndexStandDownTests.ABtreeIndexedField_IsNotCompiledToContainmentAsync, JsonIndexStandDownTests.ATrigramOnlyField_StillReachesContainmentForEqualityAsync}

### Which types can carry one

An index has to be built from an immutable expression, so its keys cannot go stale. Every type the
framework stores as a scalar reaches one.

| Type | Index expression |
|------|------------------|
| `string` | `(data ->> 'X')` |
| `short`, `byte` | `((data ->> 'X')::smallint)` |
| `int`, an enum over one | `((data ->> 'X')::integer)` |
| `long`, an enum over an unsigned number | `((data ->> 'X')::bigint)` |
| `decimal` | `((data ->> 'X')::numeric)` |
| `float` | `((data ->> 'X')::real)` |
| `double` | `((data ->> 'X')::double precision)` |
| `bool` | `((data ->> 'X')::boolean)` |
| `char`, nullable or not | `((data ->> 'X')::character(1))`, the cast Entity Framework compares a `char` through, so one index answers a lens query and a [collective filter](../messaging/collective-events.md) alike, for equality, `Contains` and a null test; a `char` is never ordered, because PostgreSQL orders `character(1)` by collation and C# orders chars by code point |
| `Guid` | `((data ->> 'X')::uuid)` |
| A strong id (`[WhizbangId]`), nullable or not | `((CASE WHEN (data ->> 'X') LIKE '{%' THEN jsonb_extract_path_text((data ->> 'X')::jsonb, 'Value') ELSE (data ->> 'X') END)::uuid)`, the read that finds it in either stored form, so equality, `Contains` and a null test all use the index |
| `DateTime`, `DateTimeOffset` | `((data ->> 'X')::bigint)` over microseconds since the epoch |
| `DateOnly` | `((data ->> 'X')::integer)` over days since the epoch |
| `TimeOnly` | `((data ->> 'X')::bigint)` over microseconds since midnight |
| `TimeSpan` | `((data ->> 'X')::bigint)` over the tick count |

{verified: JsonIndexUsageTests.TheGeneratedIndexExpression_IsTheOneAQueryUsesAsync, JsonIndexGenerationTests.ACharIsIndexedOverItsCharacterCastAsync, CollectiveJsonIndexUsageTests.ACollectiveFilter_IsAnsweredByTheMembersIndexAsync, ContainmentTypeEligibilityProbeTests.AnExtractionCanCarryABtreeIndexOnlyWhenItsCastIsImmutableAsync, StrongIdJsonIndexUsageTests.Equality_IsAnsweredByTheStrongIdIndex_InEitherStoredFormAsync, StrongIdJsonIndexUsageTests.Contains_IsAnsweredByTheStrongIdIndex_AcrossBothStoredFormsAsync, StrongIdJsonIndexUsageTests.NullComparison_OnANullableStrongId_IsAnsweredByItsIndexAsync}

The date family is on that list because its **stored form** is a number, not because anything about
the index rules moved. Stored as a rendering it could not be indexed at all: the cast from text to a
timestamp is `STABLE`, and PostgreSQL refuses a stable index expression because a key computed from a
session setting could go stale. A number casts through `bigint`, which is immutable, so the same
extraction became indexable. You write an ordinary `DateTime` property and see none of this; the
stored document is what changed. See
[JSONB Containment Queries](jsonb-containment.md) for the stored forms and what they cost.

A `char` is stored as the one-character string it is, so it is indexed as a character, not as text:
`[IndexAllFields]` covers `char` and `char?` members, and substring matching, case folding and search
on a `char` are reported as [**WHIZ305**](../../operations/diagnostics/whiz305.md), the capabilities
that only apply to text. Before [#2986](https://github.com/whizbang-lib/whizbang/issues/2986) a `char`
could not carry an index at all, and a filter on one always read the whole table.

{verified: JsonIndexGenerationTests.ACharIsIndexedOverItsCharacterCastAsync, JsonIndexDeclarationAnalyzerTests.AnIndexableType_IsNotReportedAsync, JsonIndexDeclarationAnalyzerTests.ACapabilityThatOnlyAppliesToText_IsReportedAsync}

Declaring an index on a property with **no single scalar to extract** (a nested object, a collection)
or no PostgreSQL type wide enough to hold it (an unsigned long) is reported at build time as
[**WHIZ303**](../../operations/diagnostics/whiz303.md) rather than skipped, because a declaration on a
specific field is a claim about that field and silence would leave you believing it is indexed.

A declaration on a model whose document is stored as one serialized value is reported as
[**WHIZ304**](../../operations/diagnostics/whiz304.md), and the index is not created: a filter on a
field inside such a document never compiles to an extraction, so the index could never be reached.

Each cast mirrors what the query produces, which matters more than it looks: an index over a different
expression than the query generates is simply a different index, and the planner ignores it while every
query still returns correct rows. So the failure mode is a silent sequential scan, and that is why
these are asserted per type against a real query and a real plan rather than by reading the SQL.

A time-ordered identifier is worth a note. Its text form is fixed-width lowercase hexadecimal, so its
text order, its `uuid` byte order and its creation order all agree, which makes cursor paging over a
document-held identifier answerable from an index.

{verified: ContainmentTypeEligibilityProbeTests.ATimeOrderedIdentifier_SortsTheSameAsTextAndAsBytesAsync}

## Composite and partial indexes: `[PerspectiveIndex]` {#perspective-index}

`[Indexed]` declares an index over one field. `[PerspectiveIndex]` on the model declares the two shapes
it cannot: an index over several fields in a stated order, for a query that filters them together, and
a partial index, for a query that only ever reads a subset of rows. Name the fields with `nameof`; each
is indexed wherever it is stored, as its column when it is promoted and as its extraction from the
document when it is not.

```csharp{title="A composite and a partial index" description="Two fields filtered together get one index; rows only ever read when active get a partial one." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "indexing", "composite", "partial"] tests=["CompositeIndexDiscoveryTests.ADeclaredNameAndUniqueness_AreReadFromTheDeclarationAsync", "UpdatedAtIndexGenerationTests.Dapper_CompositeAndPartialDeclarations_AreBuiltAsync"]}
[PerspectiveIndex(nameof(TenantId), nameof(EntityType))]
[PerspectiveIndex(nameof(TenantId), Where = "(data ->> 'Status') = 'active'")]
public record DocumentModel {
  public Guid TenantId { get; init; }
  public string EntityType { get; init; } = "";
  public string Status { get; init; } = "";
}
```

- **Order is the order given.** A composite answers a filter on a leading subset of its fields, so put
  the one filtered alone first.
- **`Where` is verbatim SQL** against the stored form: a document field is `(data ->> 'Name')`, a
  promoted one its column. PostgreSQL uses a partial index only for a query written with the same
  predicate.
- **`Method`, `OperatorClass`, `Expressions`, `Unique` and `Name`** choose the index method, an operator
  class for every element, expressions after the named fields, uniqueness, and an explicit name.
- A name that matches no field, or a field whose type cannot carry an index, means no index at all,
  never a partial one.

### The row's own columns: `PerspectiveRowColumns` {#perspective-row-columns}

A perspective row has columns of its own besides the document. Name them with a constant from
`PerspectiveRowColumns` where you would name a field with `nameof`:

| Constant | Column |
|---|---|
| `PerspectiveRowColumns.UpdatedAt` | `updated_at`, when the row was last written |
| `PerspectiveRowColumns.CreatedAt` | `created_at`, when the row was first written |

```csharp{title="Indexing the row's updated_at" description="Alone, after a field, or restricted to open rows." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "indexing", "updated_at"] tests=["UpdatedAtIndexGenerationTests.EFCore_DeclaredOnItsOwn_BuildsTheIndexUnderItsFormerNameAsync", "UpdatedAtIndexGenerationTests.EFCore_DeclaredInAComposite_FollowsTheModelPropertyAsync", "UpdatedAtIndexGenerationTests.EFCore_DeclaredWithAPredicate_IsAPartialIndexAsync"]}
[PerspectiveIndex(PerspectiveRowColumns.UpdatedAt)]
[PerspectiveIndex(nameof(TenantId), PerspectiveRowColumns.UpdatedAt)]
[PerspectiveIndex(PerspectiveRowColumns.UpdatedAt, Where = "(data ->> 'Status') = 'open'")]
public record TicketModel {
  public Guid TenantId { get; init; }
  public string Status { get; init; } = "";
}
```

Each constant begins with `$`, which no C# identifier can, so a model's own property called
`UpdatedAt` stays a document field: `nameof(UpdatedAt)` indexes it, and only the constant reaches the
row's column. `updated_at` is not indexed unless the table declares row retention or the model
declares it here; see [The `updated_at` index](perspective-indexes.md#the-updated_at-index), including
what an upgrade retires.

### Both drivers

The EF Core schema pass and the Dapper schema generator build the same statement from each
declaration. Before this release the Dapper generator ignored `[PerspectiveIndex]`: a model on that
driver now gets every index it declares, under the same name the EF Core driver gives it, and the
managed-object reconcile keeps them.

{verified: UpdatedAtIndexGenerationTests.Dapper_DeclaredOnItsOwn_BuildsTheIndexAsync, UpdatedAtIndexGenerationTests.Dapper_CompositeAndPartialDeclarations_AreBuiltAsync, UpdatedAtIndexGenerationTests.Dapper_ADeclaredIndex_IsAManagedObjectAsync, UpdatedAtIndexGenerationTests.EFCore_AModelPropertyNamedUpdatedAt_IsIndexedInTheDocumentAsync, PerspectiveRowColumnsTests.NoName_CanBeAPropertyNameAsync, UpdatedAtIndexGenerationTests.TheWellKnownNames_AreTheOnesTheGeneratorsResolveAsync}

## PhysicalFieldInfo {#PhysicalFieldInfo}

`PhysicalFieldInfo` is the generator model that captures metadata about physical fields discovered during source generation. It includes property name, column name, type information, indexing options, and vector-specific settings.

```csharp{title="PhysicalFieldInfo" description="PhysicalFieldInfo is the generator model that captures metadata about physical fields discovered during source" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "PhysicalFieldInfo"] tests=["PhysicalFieldInfoTests.PhysicalFieldInfo_Constructor_SetsAllPropertiesAsync", "PhysicalFieldInfoTests.PhysicalFieldInfo_VectorField_SetsVectorPropertiesAsync"]}
public sealed record PhysicalFieldInfo(
    string PropertyName,      // Name of the property on the model
    string ColumnName,        // Database column name (snake_case)
    string TypeName,          // Fully qualified type name
    bool IsIndexed,           // Whether to create a database index
    bool IsUnique,            // Whether to apply UNIQUE constraint
    int? MaxLength,           // VARCHAR length for strings
    bool IsVector,            // Whether this is a vector field
    int? VectorDimensions,    // Dimension count for vectors
    GeneratorVectorDistanceMetric? VectorDistanceMetric,
    GeneratorVectorIndexType? VectorIndexType,
    int? VectorIndexLists     // IVFFlat list count
);
```

## PhysicalFieldRegistry {#PhysicalFieldRegistry}

`PhysicalFieldRegistry` is a runtime registry that maps model properties to their physical column names. Source generators populate this at startup, enabling the query translator to redirect `r.Data.PropertyName` queries to physical columns.

```csharp{title="PhysicalFieldRegistry" description="PhysicalFieldRegistry is a runtime registry that maps model properties to their physical column names." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "PhysicalFieldRegistry"] tests=["PhysicalFieldRegistryTests.Register_WithValidParameters_AddsMapping"]}
// Register a physical field (done by generated code)
PhysicalFieldRegistry.Register<ProductModel>("Price", "price");

// Query uses unified syntax - automatically routes to physical column
var expensive = await lens.Query
    .Where(r => r.Data.Price >= 100.00m)  // Translated to: WHERE price >= 100
    .ToListAsync();
```

### Key Methods

| Method | Description |
|--------|-------------|
| `Register<TModel>(propertyName, columnName)` | Registers a physical field mapping |
| `TryGetMapping(modelType, propertyName, out mapping)` | Gets the column mapping if registered |
| `IsPhysicalField(modelType, propertyName)` | Checks if a property is a physical field |
| `GetMappingsForModel(modelType)` | Gets all mappings for a model type |

## PhysicalFieldQueryInterceptor {#PhysicalFieldQueryInterceptor}

`PhysicalFieldQueryInterceptor` is an EF Core query interceptor that integrates physical field translation into the query pipeline. It transforms LINQ expressions that access `r.Data.PropertyName` to use the underlying physical column.

```csharp{title="PhysicalFieldQueryInterceptor" description="PhysicalFieldQueryInterceptor is an EF Core query interceptor that integrates physical field translation into the query" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "PhysicalFieldQueryInterceptor"] unverified="EF Core query interceptor shown as a class outline, not an isolated API call; the interceptor is exercised only by PhysicalFieldIntegrationTests, which is map-absent"}
public class PhysicalFieldQueryInterceptor : IQueryExpressionInterceptor {
    public Expression QueryCompilationStarting(
        Expression queryExpression,
        QueryExpressionEventData eventData) {
        // Transforms r.Data.PropertyName to EF.Property(r, "column")
        return _visitor.Visit(queryExpression);
    }
}
```

## PhysicalFieldExpressionVisitor {#PhysicalFieldExpressionVisitor}

`PhysicalFieldExpressionVisitor` is the expression tree visitor that rewrites property access expressions for physical fields. It intercepts `r.Data.PropertyName` patterns and converts them to shadow property access.

**Before transformation:**
```csharp{title="PhysicalFieldExpressionVisitor" description="Before transformation:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "PhysicalFieldExpressionVisitor"] unverified="illustrative pre-rewrite LINQ fragment, not an isolated API call; the visitor is covered only by PhysicalFieldIntegrationTests, which is map-absent"}
.Where(r => r.Data.Price >= 50.00m)
```

**After transformation:**
```csharp{title="PhysicalFieldExpressionVisitor (2)" description="After transformation:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "PhysicalFieldExpressionVisitor"] unverified="illustrative post-rewrite LINQ fragment, not an isolated API call; the visitor is covered only by PhysicalFieldIntegrationTests, which is map-absent"}
.Where(r => EF.Property<decimal>(r, "price") >= 50.00m)
```

## Filters on the stream id {#stream-id-filters}

A row's `id` column is its stream id, and the model's `[StreamId]` property starts out as the same value. A filter on a
`[StreamId]` property, a `Guid` or a strongly-typed id, is answered by the primary key as well as the document: for each top-level `AND` part
that compares the stream id with a value, or tests it against a set, the same test on the row's `id` is added beside
the document test, in the row form and after `Select(r => r.Data)`
{verified: StreamIdPrimaryKeySqlTests.RowForm_StreamIdEquality_AddsPrimaryKeyAsync, StreamIdPrimaryKeySqlTests.ProjectedForm_AfterOrderBy_AddsPrimaryKeyAsync, StreamIdPrimaryKeySqlTests.ProjectedForm_StreamIdContains_AddsPrimaryKeyAsync}.
The document test is kept, so a filter never finds a row by its id that it would not find by its document
{verified: StreamIdPrimaryKeySqlTests.ProjectedForm_StreamIdEquality_KeepsTheDocumentPredicateAsync}. A comparison
with null, a stream-id test under `OR`, and an inequality are left to the document
{verified: StreamIdPrimaryKeySqlTests.NullableStreamId_EqualsNull_IsLeftAloneAsync, StreamIdPrimaryKeySqlTests.StreamIdUnderOr_IsLeftAloneAsync, StreamIdPrimaryKeySqlTests.StreamIdInequality_IsLeftAloneAsync}.
A model whose stream id is not registered, or is a `string`, is left to the document as well: the row's `id` is a
`uuid`, so only a `Guid` or a strongly-typed id, or the nullable of either, is rewritten
{verified: StreamIdPrimaryKeySqlTests.UnregisteredModel_IsLeftAloneAsync}.

#### Strongly-typed stream ids {#stream-id-strong-ids}

A `[StreamId]` property whose type is a [`[WhizbangId]`](../identity/whizbang-ids) gets the same treatment as a `Guid`
one, including the shape a GraphQL filter writes after `Select(r => r.Data)`
{verified: StreamIdPrimaryKeySqlTests.StrongId_RowForm_StreamIdEquality_AddsPrimaryKeyAsync, StreamIdPrimaryKeySqlTests.StrongId_ProjectedForm_AfterOrderBy_AddsPrimaryKeyAsync, StreamIdPrimaryKeySqlTests.StrongId_ProjectedForm_StreamIdContains_AddsPrimaryKeyAsync}.
An equality compares `id` with the value's Guid, so it reads `id = @value`; a set, and a read or sort of the id, read
`id` as the id type, which EF Core writes as `id::uuid`. PostgreSQL drops that cast when it parses the query, so the
primary key still answers the filter and supplies the order
{verified: StreamIdPrimaryKeyIntegrationTests.StrongId_ProjectedPointRead_PlansOnThePrimaryKeyAsync, StreamIdPrimaryKeyIntegrationTests.StrongId_ProjectedSetRead_PlansOnThePrimaryKeyAsync, StreamIdPrimaryKeyIntegrationTests.StrongId_SortOnTheStreamId_PlansOnThePrimaryKeyAsync}.
The document test beside the key reads the id in either [stored form](../identity/whizbang-ids#stored-form), so a row
still holding the object form `{"Value": ...}` is found as before
{verified: StreamIdPrimaryKeyIntegrationTests.StrongId_ProjectedPointRead_FindsTheRowInEitherStoredFormAsync}, and an
id read back from `id` goes through the stored form's unchecked load, so a row id the type's version rule refuses is
read, not rejected {verified: StreamIdPrimaryKeyIntegrationTests.StrongId_RefusedVersion_ProjectedStreamIdRead_LoadsTheIdUncheckedAsync}.
The null rules are the same as for a `Guid?` stream id
{verified: StreamIdPrimaryKeyIntegrationTests.StrongId_NullComparison_StillFindsTheDocumentWithNoStreamIdAsync}.

### Reads of the stream id {#stream-id-reads}

Where the stream id is read rather than tested, the query reads the row's `id` column instead of the document. That
covers a `Select`, a sort (`OrderBy`, `ThenBy` and their descending forms), a `GroupBy` key or element selector, and a
`Min` or `Max`, in the row form (`r.Data.OrderId`) and after `Select(r => r.Data)`
{verified: StreamIdPrimaryKeySqlTests.RowFormSelect_StreamId_ReadsTheRowIdAsync, StreamIdPrimaryKeySqlTests.ProjectedSelect_StreamId_ReadsTheRowIdAsync, StreamIdPrimaryKeySqlTests.ProjectedSelect_AnonymousTypeWithStreamId_ReadsTheRowIdAsync, StreamIdPrimaryKeySqlTests.ProjectedOrderBy_StreamId_OrdersByTheRowIdAsync, StreamIdPrimaryKeySqlTests.ProjectedGroupBy_StreamId_GroupsByTheRowIdAsync, StreamIdPrimaryKeySqlTests.ProjectedMax_StreamId_ReadsTheRowIdAsync, StreamIdPrimaryKeySqlTests.NullableStreamId_Select_ReadsTheRowIdAsync}.
A query whose other columns are `[PhysicalField]` columns then reads no document at all, so a wide or TOASTed document
is never fetched just for its id, and a sort on the stream id is served by the primary key
{verified: StreamIdPrimaryKeyIntegrationTests.ProjectedStreamIdOnly_PlanReadsNoDocumentAsync}.

```csharp{title="Reading the stream id from the row" description="The stream id is selected, sorted and grouped by the row's id column; the other columns come from promoted physical fields." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "stream-id", "primary-key", "linq"] tests=["StreamIdPrimaryKeySqlTests.RowFormSelect_StreamId_ReadsTheRowIdAsync", "StreamIdPrimaryKeySqlTests.ProjectedOrderBy_StreamId_OrdersByTheRowIdAsync", "StreamIdPrimaryKeySqlTests.ProjectedGroupBy_StreamId_GroupsByTheRowIdAsync"]}
rows.Where(r => r.Data.Title == "a").Select(r => new { r.Data.OrderId, r.Data.Price });
// SELECT w.id AS "OrderId", w.price AS "Price" ...

rows.Select(r => r.Data).OrderBy(x => x.Title).ThenByDescending(x => x.OrderId);
// ... ORDER BY ..., w.id DESC

rows.Select(r => r.Data).GroupBy(x => x.OrderId).Select(g => new { g.Key, Count = g.Count() });
// ... GROUP BY w.id
```

Filters are unchanged: a `Where` keeps its document test beside the primary key, as described above, also when it
sits inside a read, such as a `Count(x => ...)` or a subquery over a group's members
{verified: StreamIdPrimaryKeySqlTests.FilterOnStreamId_StillKeepsTheDocumentTestAsync, StreamIdPrimaryKeySqlTests.GroupedMembers_CountWhereStreamId_KeepsTheDocumentTestAsync, StreamIdPrimaryKeySqlTests.SubqueryInsideAProjection_KeepsItsFilterAndReadsItsIdAsync}.
A model with no registered stream id, and any other `Guid` or strongly-typed id property, are still read from the document
{verified: StreamIdPrimaryKeySqlTests.UnregisteredModel_Select_KeepsTheDocumentAsync, StreamIdPrimaryKeySqlTests.ProjectedSelect_AnotherGuidMember_KeepsTheDocumentAsync, StreamIdPrimaryKeySqlTests.StrongId_AnotherStrongIdMember_IsLeftAloneAsync}.

The perspective runner writes a row at its stream id and seeds the model's `[StreamId]` from it, so for a model that
keeps that contract the value read is the same. A second physical column that duplicates the primary key, added only
so the id could be read without the document, is no longer needed.

:::updated
**Upgrade note.** A row whose document was written with a stream id other than its row id now reads back its **row id**
from a query that selects, sorts, groups or aggregates the stream id
{verified: StreamIdPrimaryKeyIntegrationTests.ProjectedStreamIdRead_ReadsTheRowIdAsync}. A filter on the stream id
still requires both to match. Nothing changes for a model that keeps the contract; a model that sets its `[StreamId]`
to something else should stop, since the row id is the value the runner keys it by.
:::

## UseWhizbangPhysicalFields {#UseWhizbangPhysicalFields}

The `UseWhizbangPhysicalFields()` extension method enables physical field query translation on your DbContext. Call it when configuring your DbContext options.

```csharp{title="UseWhizbangPhysicalFields" description="The UseWhizbangPhysicalFields() extension method enables physical field query translation on your DbContext." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "UseWhizbangPhysicalFields"] unverified="configuration — DbContext options wiring that registers the query interceptor; no unit test covers this call"}
var optionsBuilder = new DbContextOptionsBuilder<MyDbContext>();
optionsBuilder
    .UseNpgsql(connectionString)
    .UseWhizbangPhysicalFields();
```

This registers the `PhysicalFieldQueryInterceptor` which automatically translates queries on physical fields.

## PerspectiveStorageAttribute {#PerspectiveStorageAttribute}

The `[PerspectiveStorage]` attribute is applied to the **model class** (not the perspective class) to configure how physical fields are stored relative to JSONB. If omitted, the model defaults to `FieldStorageMode.JsonOnly` for backwards compatibility.

```csharp{title="PerspectiveStorageAttribute" description="Configures how physical fields are stored relative to JSONB" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "PerspectiveStorageAttribute"] tests=["PerspectiveStorageAttributeTests.PerspectiveStorageAttribute_Constructor_SetsModeAsync", "PerspectiveStorageAttributeTests.PerspectiveStorageAttribute_AttributeUsage_AllowsClassAndStructAsync", "PerspectiveStorageAttributeTests.PerspectiveStorageAttribute_AttributeUsage_DoesNotAllowMultiple_NotInheritedAsync", "PerspectiveStorageAttributeTests.PerspectiveStorageAttribute_IsSealedAsync"]}
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Struct,
    AllowMultiple = false, Inherited = false)]
public sealed class PerspectiveStorageAttribute(FieldStorageMode mode) : Attribute {
    public FieldStorageMode Mode { get; }
}
```

| Property | Type | Description |
|----------|------|-------------|
| `Mode` | `FieldStorageMode` | The storage mode for physical fields in this model |

## FieldStorageMode {#FieldStorageMode}

`FieldStorageMode` defines how physical fields are stored relative to JSONB in a perspective. Configure it using the `[PerspectiveStorage]` attribute on your model class.

| Mode | Description | Use Case |
|------|-------------|----------|
| `JsonOnly` | No physical columns; all data in JSONB only | Default, backwards compatible |
| `Extracted` | JSONB contains full model; physical columns are indexed copies | Fast queries with full JSONB flexibility |
| `Split` | Physical columns contain marked fields; JSONB contains remainder only | Storage efficiency, no duplication |

### JsonOnly (Default)

```csharp{title="JsonOnly (Default)" description="JsonOnly (Default)" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "JsonOnly", "Default"] tests=["FieldStorageModeTests.FieldStorageMode_JsonOnly_IsDefaultAsync"]}
// No attribute needed - this is the default
public record ProductDto {
    public decimal Price { get; init; }      // Stored in JSONB only
    public string Description { get; init; } // Stored in JSONB only
}
```

### Extracted Mode

Physical columns are indexed copies; JSONB still contains the full model. Ideal when you need fast indexed queries but also want full model access via JSONB.

```csharp{title="Extracted Mode" description="Physical columns are indexed copies; JSONB still contains the full model." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Extracted", "Mode"] tests=["PerspectiveStorageAttributeTests.PerspectiveStorageAttribute_Constructor_SetsModeAsync", "PhysicalFieldAttributeTests.PhysicalFieldAttribute_Properties_CanBeSetAsync"]}
[PerspectiveStorage(FieldStorageMode.Extracted)]
public record ProductDto {
    [PhysicalField] [Indexed]
    public decimal Price { get; init; }      // In JSONB AND physical column

    public string Description { get; init; } // JSONB only
}
```

### Split Mode

Physical columns hold marked fields; JSONB holds only remaining fields. Avoids data duplication but requires reading both sources to reconstruct the model.

```csharp{title="Split Mode" description="Physical columns hold marked fields; JSONB holds only remaining fields." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Split", "Mode"] tests=["PerspectiveStorageAttributeTests.PerspectiveStorageAttribute_Constructor_SetsModeAsync"]}
[PerspectiveStorage(FieldStorageMode.Split)]
public record ProductSearchDto {
    [VectorField(1536)]
    public float[]? Embedding { get; init; }  // Physical column only

    public string Name { get; init; }          // JSONB only
}
```

### Reading promoted fields back {#reading-promoted-fields-back}

{verified: PerspectiveRunnerSplitInitOnlyTests.ASplitClassWithAnInitOnlyPromotedField_IsStrippedIntoACopyAsync, PerspectiveRunnerSplitInitOnlyTests.ASplitClassWithAnInitOnlyPromotedField_IsLoadedThroughACopyAsync, PerspectiveRunnerSplitInitOnlyTests.AnUncopyableSplitClass_IsWHIZ808Async, PhysicalFieldHydratorInitOnlyTests.SplitClass_WithAnInitOnlyPromotedField_IsHydratedThroughACopyAsync, InitOnlyPhysicalFieldHydrationTests.SplitClass_TheRunnerWritesAStrippedCopy_SnapshotsTheModelItApplied_AndAQueryCopiesTheColumnsBackAsync, PerspectiveRunnerSplitSnapshotTests.Runner_DecidesWhetherASnapshotIsDueBeforeTheWrite_AndSnapshotsOnThatDecisionAsync, SplitClassSnapshotRewindTests.ASplitClassModel_IsSnapshottedOnlyOnARunThatReachesTheCadence_WithItsPromotedFieldsAsync, PhysicalFieldHydratorInitOnlyTests.Record_ChangeTrackerHydrator_CopiesTheColumnsWithAWithExpressionAsync, PhysicalFieldHydratorInitOnlyTests.Class_Hydrators_AssignTheSettablePropertiesAndSkipTheRestAsync, InitOnlyPhysicalFieldHydrationTests.SplitRecord_AQueryOnAHookedContext_CopiesTheInitOnlyColumnsIntoTheModelAsync, InitOnlyPhysicalFieldHydrationTests.ExtractedClass_AQueryOnAHookedContext_CopiesTheSettableColumnAndKeepsTheInitOnlyOneFromTheDocumentAsync, SplitHydratorHookedWriteTests.Add_OnAHookedContext_SavesTheSplitRowAsync, SplitHydratorHookedWriteTests.Update_OnAHookedContext_SavesTheChangeAsync, SplitClassSnapshotRewindTests.Rewind_FromASnapshotOfASplitClassModel_KeepsThePromotedColumnsAsync}

When a lens query materializes a row, the generated EF Core code copies each promoted column into the
model, so a Split field arrives with its value even though the document does not hold it. The copy
works with the model shapes this page shows:

- **A record** is copied with a `with` expression, so `init`-only properties work as well as settable
  ones, in every storage mode.
- **A class** is assigned in place. A class cannot set an `init`-only property on an instance it already
  has, so the copy leaves that property as the document holds it. In `Extracted` mode the document holds
  it too, so nothing is lost.
- **A `Split` class with an `init`-only promoted field** is copied: a new instance from its
  parameterless constructor, with every public property that has a public or internal setter carried
  over and the columns put in. The runner strips such a class the same way, into a copy, before the
  write. A class that cannot be copied this way (no public or internal parameterless constructor, a
  get-only property that stores a value, a private setter, or an abstract class) is reported as
  [WHIZ808](../../operations/diagnostics/whiz808.md); make it a record, or make the promoted field
  settable.
- **A computed property** (no setter) is never copied into.

Only rows a query materializes are hydrated. An entity your code adds or attaches for an update on the
same `DbContext` is left tracked, and `SaveChanges` writes it as usual.

Snapshots hold the promoted fields as well. Before it writes a Split row, the runner clears the promoted
fields so the document leaves them out. For a record, and for a class with an `init`-only promoted field,
it clears them on a copy, and the snapshot after the write is the model it applied. Any other class is
cleared in place, so on a run whose snapshot is due the runner serializes the class's snapshot before the
write. Whether it is due is decided before the write, so a run that takes no snapshot serializes nothing
extra. A rewind from either snapshot keeps the columns' values.

### A projected document carries its promoted fields {#a-projected-document-carries-its-promoted-fields}
{verified: InitOnlyPhysicalFieldHydrationTests.SplitRecord_AProjectedDocumentRead_CarriesThePromotedFieldsAsync, InitOnlyPhysicalFieldHydrationTests.SplitRecord_AProjectedDocumentRead_WithASortAndPaging_CarriesThePromotedFieldsAsync, InitOnlyPhysicalFieldHydrationTests.SplitRecord_AProjectedFirstOrDefault_CarriesThePromotedFieldsAsync, InitOnlyPhysicalFieldHydrationTests.SplitClass_WithAnInitOnlyPromotedField_AProjectedDocumentRead_CarriesItAsync, InitOnlyPhysicalFieldHydrationTests.ExtractedRecord_AProjectedDocumentRead_IsUnchanged_TheDocumentHoldsTheFieldsAsync, InitOnlyPhysicalFieldHydrationTests.SplitRecord_ACountOverTheProjection_IsUnaffectedAsync, SplitDocumentProjectionGenerationTests.SplitRecord_RegistersAProjectionThatReadsEveryPromotedColumn_AndACopyWithAWithExpressionAsync, SplitDocumentProjectionGenerationTests.ExtractedModel_RegistersNoProjection_ItsDocumentAlreadyHoldsTheFieldsAsync, SplitDocumentRegistryTests.Rewrite_AnyOtherShape_IsLeftAsItWasAsync, SplitDocumentProjectionGenerationTests.SplitRecord_WithJsonbColumns_ReadsEachAsATypedMemberBesideTheScalarsAsync, SplitDocumentProjectionGenerationTests.ExtractedModel_WithAJsonbColumn_RegistersAProjection_ItsDocumentMappingLeavesThatFieldOutAsync, SplitProjectionShapesIntegrationTests.JsonbColumnsBesideScalarColumns_AreReadEveryWayAsync, SplitProjectionShapesIntegrationTests.ManyPromotedColumnsOfEveryKind_AreReadEveryWayAsync, SplitProjectionShapesIntegrationTests.AnExtractedModel_WithAPromotedDictionary_IsReadEveryWay_FromItsDocumentAsync}

A query that ends in `Select(r => r.Data)`, the shape an `IQueryable` composer such as a GraphQL list field returns,
materializes only the document, not the row, so no hydrator runs; in `Split` mode the document does not hold the
promoted fields. The generator therefore registers, for each model with a `Split` field, a projection that reads the
promoted columns beside the document and copies them in by the rules above, and `UseWhizbangPhysicalFields` substitutes
it when the document projection is the query's last and only paging or an element operator without a predicate
(`Skip`, `Take`, `First`, `Single`, `Last` and their `OrDefault` forms) follows it. EF Core reads the columns with the
document and runs the copy on each result.

The projection reads the columns as the typed members of one object (`SplitDocumentRegistry.Register<TModel, TColumns>`,
`r => WithColumns(r.Data, new { C0 = ..., C1 = ... })`), so each column is its own projection column under its own
mapping. Every kind of promoted column reads back this way: jsonb objects, records, lists and dictionaries at any
depth, primitive collections, native arrays, enumerations, strong ids, and nullable and temporal values, alone or
mixed. An earlier form read the columns as one array of values, which the PostgreSQL provider builds as a database
array; that array cannot be typed over a jsonb column, so such a model failed while the query compiled.

```csharp{title="A projected document read of a Split model" description="The promoted fields arrive with their column values, as on a whole-row read." category="Querying" difficulty="INTERMEDIATE" tags=["perspectives", "physical-fields", "split", "querying"]}
var products = await lens.Query
  .Where(r => r.Data.Category == "electronics")
  .OrderBy(r => r.Id)
  .Select(r => r.Data)
  .Take(20)
  .ToListAsync();
// products[0].Category == "electronics", read from its column
```

A filter, sort or other operator written over the model after the projection keeps the query as it was, because the
copy runs on the client after the query; write it over the row before the projection, as above. A count over the
projection, and `JsonOnly` models, whose documents hold their fields, are not rewritten. An `Extracted` model is
rewritten only when it has a promoted jsonb field (an object, list or dictionary): the mapped document leaves such a
field out in every storage mode, so the projection reads it from its column; its scalar fields stay in the document.

### Groupings and aggregates over a projected model {#grouping-a-projected-model}
{verified: PhysicalFieldGroupingSqlTests.GroupBy_APromotedField_GroupsByItsColumnAsync, PhysicalFieldGroupingSqlTests.GroupBy_ACompositeKey_GroupsByEachColumnAsync, PhysicalFieldGroupingSqlTests.GroupBy_AnAggregateOverTheMembers_ReadsTheColumnAsync, PhysicalFieldGroupingSqlTests.GroupBy_AFilterOverTheMembersBeforeAnAggregate_ReadsTheColumnAsync, PhysicalFieldGroupingSqlTests.GroupBy_WithAnElementSelector_ReadsTheColumnAsync, PhysicalFieldGroupingSqlTests.GroupBy_WithAResultSelector_ReadsTheColumnAsync, PhysicalFieldGroupingSqlTests.GroupBy_WithAnElementAndAResultSelector_ReadsTheColumnAsync, PhysicalFieldGroupingSqlTests.GroupBy_AMemberUseTheColumnFormCannotExpress_StillGroupsByTheColumnAsync, SplitModeProductionTests.GroupBy_OverTheProjectedModel_GroupsAndSumsByTheColumnsAsync, SplitModeProductionTests.Aggregate_OverTheProjectedModel_ReadsTheColumnAsync}

After `Select(r => r.Data)`, a `GroupBy` key, its element and result selectors, an aggregate over a group's members,
and `Sum`, `Min`, `Max`, `Average`, `Count`, `LongCount`, `Any` or `All` over the projected model read a
`[PhysicalField]` from its column, as the row form (`r.Data.Status`) does. Under `FieldStorageMode.Split` the document
holds the field's default, so before this a grouping put every row in one group and a sum came back zero, while the
query still succeeded. There is no need to project the key before grouping.

```csharp{title="Grouping a projected Split model" description="The key and the sum read the promoted columns." category="Querying" difficulty="INTERMEDIATE" tags=["perspectives", "physical-fields", "split", "querying"] tests=["PhysicalFieldGroupingSqlTests.GroupBy_AnAggregateOverTheMembers_ReadsTheColumnAsync", "SplitModeProductionTests.GroupBy_OverTheProjectedModel_GroupsAndSumsByTheColumnsAsync"]}
var totals = await lens.Query
  .Select(r => r.Data)
  .GroupBy(x => x.Status)
  .Select(g => new { g.Key, Count = g.Count(), Total = g.Sum(x => x.Price) })
  .ToListAsync();
// GROUP BY status, sum(price): both read from their columns
```

One limit remains. An operator over a group's members whose result is a model, such as an ordering followed by
`First` (`g.OrderBy(x => x.Price).First()`), and a use of the group itself as a value, still read the document for
that part. The key still groups by its column. Write that part over the row before the projection when it needs a
promoted field.

## Defining Physical Fields

Use the `[PhysicalField]` attribute to mark properties for physical column storage:

```csharp{title="Defining Physical Fields" description="Use the [PhysicalField] attribute to mark properties for physical column storage:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Defining", "Physical"] tests=["PhysicalFieldAttributeTests.PhysicalFieldAttribute_Properties_CanBeSetAsync", "PerspectiveStorageAttributeTests.PerspectiveStorageAttribute_Constructor_SetsModeAsync"]}
[PerspectiveStorage(FieldStorageMode.Extracted)]
public record ProductDto {
    [StreamId]
    public Guid ProductId { get; init; }

    [PhysicalField] [Indexed]
    public Guid CategoryId { get; init; }

    [PhysicalField(MaxLength = 100)] [Indexed]
    public string Sku { get; init; }

    [PhysicalField(Unique = true)]
    public string ExternalId { get; init; }

    // Non-physical property stays in JSONB only
    public string Description { get; init; }
}
```

### Attribute Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `Unique` | `bool` | `false` | Apply UNIQUE constraint |
| `ColumnName` | `string?` | `null` | Custom column name (defaults to snake_case); folded to lower case, see [Column names](#column-names) |
| `MaxLength` | `int` | `-1` | Length limit for a string, as a check constraint (-1 = none) |
| `ColumnType` | `string?` | `null` | The column's PostgreSQL type, overriding the derived one |
| `Storage` | `ColumnStorage` | `Default` | `SET STORAGE` for the column; see [Keeping a filter column inline](#jsonb-storage) |
| `Compression` | `ColumnCompression` | `Default` | `SET COMPRESSION` for the column |
| `MaxBytes` | `int` | `-1` | Largest value the column accepts, by `pg_column_size` (-1 = none) |

An index is asked for with `[Indexed]`, never with an argument here.

A `DateTime` column is `timestamptz` in the table and in the Entity Framework model alike. The model
used to describe it as `timestamp`, which made Npgsql refuse a UTC value on the change-tracker write.
{verified: PhysicalJsonbColumnGenerationTests.EFCoreModel_DateTime_IsTheSameColumnTypeAsTheTableAsync, PhysicalJsonbContainmentIntegrationTests.ExtractedModel_RoundTripsThroughEitherWritePathAsync}

## Objects, lists and dictionaries: jsonb columns {#jsonb-columns}

A promoted property that holds an object, a record, a user struct, a list, an array or a dictionary
is a `jsonb` column. Nothing has to be declared:

```csharp{title="A second, small, indexed jsonb column for filtering" description="The read model keeps normalized filter values in a promoted jsonb column with a GIN index of its own." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "physical-fields", "jsonb", "gin"] tests=["PhysicalJsonbColumnGenerationTests.SchemaGenerator_NonScalarField_IsAJsonbColumnAsync", "PhysicalJsonbContainmentIntegrationTests.ExtractedModel_RoundTripsThroughEitherWritePathAsync"]}
public sealed record Label(string Key, string Value);

[PerspectiveStorage(FieldStorageMode.Extracted)]
public class OrderGridModel {
  [StreamId]
  public Guid Id { get; set; }

  public string Title { get; set; } = "";

  // Normalized filter values: facet -> the values a row matches.
  [PhysicalField] [Indexed(IndexKinds.Containment)]
  public Dictionary<string, string[]> GridFilter { get; set; } = [];

  [PhysicalField] [Indexed(IndexKinds.Containment)]
  public List<Label> Labels { get; set; } = [];
}
```

Before this, such a field with no `ColumnType` became a `TEXT` column holding the type's name, with no
diagnostic. Now:

- **Both schema generators create the column as `jsonb`**, and the runner registers it as one. A
  declared `ColumnType` still wins, so `[PhysicalField(ColumnType = "text")]` keeps a text column.
  Scalars, enumerations, `Guid`, the date and time types, `TimeSpan`, `byte[]`, `float[]` and
  `double[]` keep the column types they had.
- **It is written and read under the persistence profile**, the options the document is written
  with. The Entity Framework model binds the shadow property with
  `PerspectiveDocumentSerialization.ColumnConverterFor<T>()`, the atomic upsert binds the value as jsonb
  text through that same converter, and Dapper serializes it with the store's options. A list of
  strings is no longer sent as a native `text[]` and a `Dictionary<string, string>` is no longer sent as
  an `hstore`.
- **It is kept out of the mapped document.** The generated configuration ignores the property inside
  `ComplexProperty(e => e.Data).ToJson()`. The column is where the value is read from: the hydrators copy it into the model, and the store
  reads it back from the column for the model the next event is applied to, on an Extracted model as
  well as a Split one, with either driver. On an Extracted model the document keeps its copy of the
  value on both write paths: the atomic upsert serializes it with the model, and a write that falls
  back to the change tracker restores it from the column in the same transaction, so both leave the
  same row. A null value is absent from the document, as the persistence profile omits a null member.
- **A dictionary column holds an array of key/value objects**, `[{"Key": "region", "Value": ["north"]}]`,
  in the dictionary's order: the same stored form a dictionary has inside the document (see
  [Dictionary Members](dictionary-members.md)). Every writer of the column writes that form, and a
  column an earlier release wrote as a JSON object is rewritten once at startup by the
  [stored-form rewrite](dictionary-members.md#stored-form-rewrite).
  {verified: DictionaryMemberConventionTests.APromotedDictionaryColumn_IsWrittenInItsMappingsStoredFormAsync, DictionaryPairsRewriteTests.AStoredAsOneValueDocumentAndAPromotedColumn_AreWalkedThroughTheSerializerAsync}
- **A column added to an existing Extracted table is backfilled** from the document's member,
  `data -> 'GridFilter'`, which holds the same JSON.
- **Your data source needs no dynamic JSON.** Because the Entity Framework model binds the column
  through that converter, Npgsql only ever sees JSON text. A data source you build and register yourself,
  without `NpgsqlDataSourceBuilder.EnableDynamicJson()`, reads and writes these columns, a Split model's lists
  included. A column you map by hand with `HasColumnType("jsonb")` and no converter still needs it.

{verified: PhysicalJsonbContainmentIntegrationTests.BothWritePaths_LeaveIdenticalRowsAsync, PhysicalJsonbColumnGenerationTests.EFCoreModel_JsonbField_IsReadAndWrittenUnderThePersistenceProfileAsync, PhysicalJsonbColumnGenerationTests.EFCoreModel_JsonbField_IsLeftOutOfTheMappedDocumentAsync, PhysicalJsonbColumnGenerationTests.Runner_ExtractedModel_ReadsItsJsonbColumnsBackAsync, PhysicalJsonbContainmentIntegrationTests.SplitModel_RoundTripsThroughEitherWritePathAsync, PhysicalJsonbContainmentIntegrationTests.SplitModel_UnderADataSourceWithoutDynamicJson_RoundTripsAsync, DapperJsonbColumnTests.ExtractedModel_JsonbColumns_SurviveAnEventThatLeavesThemAloneAsync, DapperJsonbColumnTests.SplitModel_JsonbColumns_SurviveAnEventThatLeavesThemAloneAsync, PhysicalColumnSqlTests.Extraction_AJsonbColumn_IsCopiedFromTheMemberAsItIsAsync}

### Columns created as text before this {#jsonb-text-columns}

A table an earlier release created holds a `TEXT` column for such a field, and that column holds the
field's type name rather than its value, so there is nothing in it to convert. On the first start of
this release the schema pass, with no step of yours:

1. renames it to `<column>_text_legacy` (it is never dropped automatically),
2. adds the `jsonb` column under the original name, with its indexes,
3. on an Extracted model, fills it from the document's copy (`data -> 'GridFilter'`) and arms the
   [physical-column fill](#rows-written-during-a-rolling-deploy) for rows an older instance writes
   during the rollout.

On a Split model the document holds no copy, so the column starts empty and the pass logs a warning
naming it: rebuild the perspective to fill it. Every later start finds a `jsonb` column and does
nothing. Once you are satisfied, drop the legacy column yourself:

```sql{title="Dropping the retired text column" description="The schema pass never drops data; this is the operator's step once the jsonb column is filled." category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "physical-fields", "jsonb", "migrations"]}
-- The rows are in the read model's store (see the read contract), and its view reads the column: the view goes
-- while the column is dropped, and is defined again at once.
SELECT wh_drop_read_contract('wh_per_order_grid__store');
ALTER TABLE wh_per_order_grid__store DROP COLUMN grid_filter_text_legacy;
SELECT wh_define_read_contract('wh_per_order_grid__store');
```

{verified: JsonbColumnStorageIntegrationTests.AnEarlierTextColumn_IsKeptAsLegacy_AndTheJsonbColumnFilledFromTheDocumentAsync, JsonbColumnStorageIntegrationTests.AnEarlierTextColumnOnASplitModel_IsKeptAsLegacy_AndLeftForARebuildAsync, PhysicalColumnSqlTests.ATextColumnForAJsonbField_IsRetiredBeforeTheColumnIsArmedAndAddedAsync}

This applies to the Entity Framework schema pass, which adds columns to existing tables. The Dapper
schema creates tables and does not alter existing ones.

A promoted array of primitives is fine on a perspective model: [WHIZ200](../../operations/diagnostics/whiz200.md)
reports only an array of records, which stores the model as one opaque document, and an array of
primitives is a value the mapped path reads back.
{verified: PerspectiveModelArrayAnalyzerTests.AnArrayOfPrimitives_IsNotReportedAsync}

### Filtering on a jsonb column {#jsonb-filters}

A filter on a jsonb column compiles to a containment test, `column @> document`, with the document
built in SQL from the query's own values. Containment is the one shape a GIN index on the column
answers.

```csharp{title="Filters that compile to containment" description="Each filter on the promoted jsonb columns becomes column @> document and is answered from the column's GIN index." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "physical-fields", "jsonb", "gin", "query-translation"] tests=["PhysicalJsonbContainmentSqlTests.DictionaryKeyContains_Param_CompilesToContainmentOfAKeyedArrayAsync", "PhysicalJsonbContainmentIntegrationTests.SupportedShapes_ReturnTheRowsTheInMemoryFilterReturnsAsync", "PhysicalJsonbContainmentIntegrationTests.Explain_ContainmentFilters_UseTheColumnsGinIndexesAsync"]}
var rows = await lens.DefaultScope.Query
    .Where(r => r.Data.GridFilter["region"].Contains(region))
    .Where(r => r.Data.Labels.Any(l => l.Key == "team" && l.Value == team))
    .ToListAsync();
```

```sql{title="What it compiles to" description="Two containment tests, each answered by its column's GIN index." category="Perspectives" difficulty="INTERMEDIATE" tags=["jsonb", "gin", "query-translation"]}
WHERE w.grid_filter @> jsonb_build_array(jsonb_build_object('Key', to_jsonb('region'::text))
                                          || jsonb_build_object('Value', jsonb_build_array(to_jsonb(@region))))
  AND w.labels @> jsonb_build_array(jsonb_build_object('Key', to_jsonb('team'::text))
                                     || jsonb_build_object('Value', to_jsonb(@team)))
```

These are the shapes that are compiled, exactly. `col` is the promoted property, written as
`r.Data.Property` on the row:

| LINQ, inside a filter | Column type | Compiles to |
|-----------------------|-------------|-------------|
| `col[key].Contains(v)` | dictionary of collections | `col @> [{"Key": key, "Value": [v]}]` |
| `col[key].Any(e => e == v)` | dictionary of collections | `col @> [{"Key": key, "Value": [v]}]` |
| `col[key] == v` | dictionary of scalars | `col @> [{"Key": key, "Value": v}]` |
| `col.Contains(v)`, `Enumerable.Contains(col, v)` | list or array of scalars | `col @> [v]` |
| `col.Any(e => e == v)` | list or array of scalars | `col @> [v]` |
| `col.Any(e => e.A == v && e.B.C == w)` | list or array of objects | `col @> [{A: v, B: {C: w}}]`, one element matching every condition |
| `col.A.B == v` | object | `col @> {A: {B: v}}` |
| `!` around any of the above | any | `NOT (col @> …)` |

- **Inside a filter** means the predicate of `Where`, `Any`, `All`, `Count`, `First`, `Single`,
  `Last` and their `OrDefault` and asynchronous forms. In a `Select` or an `OrderBy` the shape is left
  alone, and Entity Framework evaluates it on the client if it is the final projection.
- **Values** may be constants or captured variables of type `string`, `Guid`, `bool`, `byte`,
  `short`, `int`, `long` or `decimal`, nullable or not. Dates and times, enumerations, `double` and
  `float` are not compiled, because their stored text and `to_jsonb`'s are not guaranteed to agree. A
  key must be a `string`.
- **Member names are the stored names**, taken from the serializer's metadata, so a
  `[JsonPropertyName]` is honored. A dictionary key is used as written.
- **Equality is `==`.** `Equals(...)` in its various spellings is not compiled here.
- **Two conditions under one top-level member** inside `Any` (`e.A.X == v && e.A.Y == w`) are not
  compiled: the element is built by merging one object per condition, and the merge is shallow.
  Write them as two `Any` calls if separate elements may satisfy them, or keep the member flat.
- **A literal `null`** in an equality is not compiled. A captured variable that turns out null is
  compiled, and matches only a stored JSON `null`. The persistence profile omits null members, so on
  an object it matches nothing; inside a list (`col.Contains(null)`) it matches a stored null element,
  which is what the in-memory filter does.
- **A dictionary is matched as its stored pairs.** A dictionary column holds an array of
  `{"Key", "Value"}` objects, so a key's condition is containment of one pair. Inside `Any` over a list
  of dictionaries, conditions on different keys merge into one element holding each pair. A dictionary
  type no perspective model holds has no stored form registered, and its column keeps the object
  form, `col @> {key: v}`.
- **A missing dictionary key** does not match, where `dictionary[key]` in memory would throw.
- **A row whose column is SQL NULL** matches neither a filter nor its negation.
- **Anything else** (ranges, `ContainsKey`, `Count()`, ordering, a value read from the row) is left
  exactly as written, which Entity Framework cannot translate over a jsonb column.

{verified: PhysicalJsonbContainmentSqlTests.DictionaryKeyEquals_ScalarValue_CompilesToContainmentOfTheKeyAsync, PhysicalJsonbContainmentSqlTests.DictionaryKeyContains_Constant_CompilesToContainmentAsync, PhysicalJsonbContainmentSqlTests.DictionaryKeyEquals_OnAnUnregisteredDictionary_CompilesToContainmentOfTheObjectAsync, PhysicalJsonbContainmentSqlTests.ScalarListContains_CompilesToContainmentOfAnArrayAsync, PhysicalJsonbContainmentSqlTests.ObjectListAny_ConjunctionOfMembers_CompilesToOneElementAsync, PhysicalJsonbContainmentSqlTests.ObjectMemberEquals_Nested_CompilesToNestedContainmentAsync, PhysicalJsonbContainmentSqlTests.Negated_IsTheNegatedContainmentTestAsync, PhysicalJsonbContainmentRewriterTests.UnsupportedShapes_AreLeftAsWrittenAsync, PhysicalJsonbContainmentRewriterTests.TheShapeAGraphQLListFilterBuilds_IsClaimedAsync}

This compilation is not affected by the [containment switch](jsonb-containment.md#turning-it-off).
That switch chooses between two ways of compiling a filter on the document, which already has a working
translation; a filter on a jsonb column has no other translation to fall back to.
{verified: PhysicalJsonbContainmentSqlTests.OffSwitch_DoesNotStopIt_BecauseNothingElseTranslatesTheShapeAsync}

A GraphQL filter reaches the same compilation, because it is applied to the lens query as an
expression tree, and is answered from the same GIN index. A list filter such as `labels: { some: { key: { eq: "team" } } }` arrives as
`Labels.Any(l => l.Key == "team")` and compiles to containment. A dictionary has no GraphQL filter
type, so dictionary shapes are written in LINQ.
{verified: GraphQLJsonbContainmentIntegrationTests.AListFilterOnAJsonbColumn_RunsAsContainmentOnItsGinIndexAsync, GraphQLJsonbContainmentIntegrationTests.AScalarListFilter_RunsAsContainmentTooAsync}

### Indexing it

`[Indexed(IndexKinds.Containment)]` builds the index the compiled filter needs, on both drivers:

```sql{title="The containment index" description="GIN with jsonb_path_ops over the promoted jsonb column." category="Perspectives" difficulty="INTERMEDIATE" tags=["jsonb", "gin", "indexing"]}
CREATE INDEX IF NOT EXISTS idx_order_grid_grid_filter_gin
  ON wh_per_order_grid USING gin (grid_filter jsonb_path_ops);
```

`jsonb_path_ops` answers `@>` and nothing else, which is everything a compiled filter asks, and is
smaller and faster to maintain than the default operator class. The kind applies only to a promoted
jsonb column; elsewhere it builds nothing. The same index can be spelled out with
`[PerspectiveIndex(nameof(GridFilter), Method = PerspectiveIndexMethod.Gin, OperatorClass = "jsonb_path_ops")]`,
which the Entity Framework schema builds.
{verified: PhysicalJsonbContainmentIntegrationTests.ContainmentDeclaration_BuildsAGinJsonbPathOpsIndexAsync, PhysicalJsonbContainmentIntegrationTests.Explain_ContainmentFilters_UseTheColumnsGinIndexesAsync}

## Keeping a filter column inline {#jsonb-storage}

PostgreSQL keeps a row in its page until the row grows past about 2 KB (`toast_tuple_target`). Past
that it compresses the row's largest values and then moves them out of line into the table's TOAST
table. A small filter column stays cheap only while it stays in the row: once it is moved out, every
row a filter reads costs a second lookup, and a GIN index still says which rows match but the recheck
reads the value. A large document in the same row is what usually pushes the row over the threshold.

The schema pass can set three things, and each is applied only where the table differs, so a restart
issues no `ALTER TABLE` and takes no lock:

```csharp{title="Storage options for a filter column and its document" description="Keep the filter column in the row, compress the document with lz4, and declare a size budget." framework="NET10" category="Perspectives" difficulty="ADVANCED" tags=["perspectives", "physical-fields", "jsonb", "toast", "storage"] tests=["ColumnStorageSqlTests.ServiceRegistration_EmitsTheTableAndColumnOptionsAsync", "JsonbColumnStorageIntegrationTests.DeclaredOptions_AreAppliedToTheTableAsync"]}
[PerspectiveStorage(FieldStorageMode.Extracted)]
[PerspectiveTableStorage(DataCompression = ColumnCompression.Lz4, ToastTupleTarget = 512)]
public class OrderGridModel {
  [PhysicalField(Storage = ColumnStorage.Main, MaxBytes = 1024)]
  [Indexed(IndexKinds.Containment)]
  public Dictionary<string, string[]> GridFilter { get; set; } = [];
}
```

| Option | Applied as | What it does |
|--------|------------|--------------|
| `Storage = ColumnStorage.Main` | `ALTER COLUMN … SET STORAGE MAIN` | Keeps the column in the row, compressed if it must be, out of line only as a last resort |
| `Compression = ColumnCompression.Lz4` | `ALTER COLUMN … SET COMPRESSION lz4` | Compresses the column's values with LZ4 |
| `DataCompression = ColumnCompression.Lz4` | the same, on `data` | LZ4 for the document: faster to compress and to read than pglz, at a similar ratio |
| `ToastTupleTarget = n` | `ALTER TABLE … SET (toast_tuple_target = n)` | The row size, 128 to 8160 bytes, past which values are compressed and moved out |
| `MaxBytes = n` | `CHECK (pg_column_size(col) <= n) NOT VALID` | Refuses a value larger than the budget |

The trade-off, in short: `MAIN` on the filter column and LZ4 on the document keep the filter in the
row while the document is compressed and moved out first. A lower `ToastTupleTarget` moves a large
document out sooner, keeping the rows a scan walks small; a higher one keeps more rows entirely inline
at the cost of fewer rows per page. `MaxBytes` makes the budget visible: a write whose value has
outgrown it fails with a check violation naming `ck_<table>_<column>_size`, rather than silently
pushing the row out of line. Changing the declared budget replaces the constraint on the next start.

None of these rewrite rows already stored. Storage and compression apply to values written from then
on, and the size constraint is added `NOT VALID`, so existing rows are not scanned. `VACUUM FULL` or a
rewrite of the rows applies the new layout to them. LZ4 needs a server built with it; on one that is
not, the pass logs a warning and leaves the column as it was. Both options need PostgreSQL 14 or later.

{verified: JsonbColumnStorageIntegrationTests.DeclaredOptions_AreAppliedToTheTableAsync, JsonbColumnStorageIntegrationTests.TheStatements_RunAgain_AlterNothingAsync, JsonbColumnStorageIntegrationTests.AChangedBudget_ReplacesTheConstraintAsync, JsonbColumnStorageIntegrationTests.AValueOverItsBudget_IsRefusedOnWriteAsync, ColumnStorageSqlTests.SchemaGenerator_EmitsTheSameOptionsAsync}

### When autovacuum runs {#perspective-autovacuum}

An update or delete leaves the old row version behind as a dead row, and autovacuum reclaims it. By
default the server vacuums a table once a fraction of it is dead (the scale factor, usually 0.05 to
0.2) plus a small fixed threshold. On a table of a few thousand rows that is prompt. On a table of five
million rows it means waiting for hundreds of thousands of dead rows, and the table and its indexes
grow to hold them and stay that size. A perspective whose rows are updated on most events, or that
row retention deletes from, is that kind of table.

`[PerspectiveTableStorage]` sets the table's own trigger. A scale factor of 0 with a fixed threshold
vacuums the table after the same number of changes at any size:

```csharp{title="Vacuum a busy perspective after a fixed number of changes" description="Scale factor 0 with a fixed threshold, for the table and for the TOAST relation holding large documents." framework="NET10" category="Perspectives" difficulty="ADVANCED" tags=["perspectives", "autovacuum", "storage", "bloat"] tests=["ColumnStorageSqlTests.AutovacuumSettings_ReachBothSchemaGeneratorsAsync", "JsonbColumnStorageIntegrationTests.DeclaredOptions_AreAppliedToTheTableAsync"]}
[PerspectiveTableStorage(
  AutovacuumVacuumScaleFactor = 0,
  AutovacuumVacuumThreshold = 10000,
  ToastAutovacuumVacuumScaleFactor = 0,
  ToastAutovacuumVacuumThreshold = 10000)]
public class ActiveSessionModel {
  [StreamId]
  public Guid Id { get; set; }
}
```

| Property | Storage parameter | Range |
|----------|-------------------|-------|
| `AutovacuumVacuumThreshold` | `autovacuum_vacuum_threshold` | 0 or more |
| `AutovacuumVacuumScaleFactor` | `autovacuum_vacuum_scale_factor` | 0 to 100 |
| `AutovacuumInsertThreshold` | `autovacuum_vacuum_insert_threshold` | 0 or more |
| `AutovacuumInsertScaleFactor` | `autovacuum_vacuum_insert_scale_factor` | 0 to 100 |
| `ToastAutovacuumVacuumThreshold` | `toast.autovacuum_vacuum_threshold` | 0 or more |
| `ToastAutovacuumVacuumScaleFactor` | `toast.autovacuum_vacuum_scale_factor` | 0 to 100 |

Each property is negative by default, which means the server's setting. The insert settings start a
vacuum after inserts alone; on a table that is mostly appended to, that keeps the visibility map
current so index-only scans stay index-only. The `Toast` settings apply to the TOAST relation, which
holds documents too large for the row and is vacuumed on its own schedule.

These are applied at every start, and only where the catalog holds a different value, so a start
that finds them in place takes no lock. A `toast.` parameter is compared against the TOAST relation,
where PostgreSQL keeps it. Removing a property from the attribute resets the parameter to the server's
value (see [Removed settings](#removed-storage-settings)), unless the table is
[managed by hand](#manually-managed-tables). A value outside the range is reported at build time as
[WHIZ804](../../operations/diagnostics/whiz804) and left out, so PostgreSQL never refuses it at a start.

{verified: ColumnStorageSqlTests.AutovacuumSettings_ReachBothSchemaGeneratorsAsync, ColumnStorageSqlTests.NegativeAutovacuumSettings_AreNotDeclaredAsync, JsonbColumnStorageIntegrationTests.DeclaredOptions_AreAppliedToTheTableAsync, JsonbColumnStorageIntegrationTests.AStart_WithNothingDiffering_IssuesNoAlterAsync}

### Free space for updates {#perspective-fillfactor}

An update writes a new version of the row. When the new version fits on the same 8 KB page and no
indexed column changed (including a column in a partial index's predicate), PostgreSQL writes no index
entries and prunes the old version inside the page without waiting for vacuum: a heap-only (HOT)
update. When the page is full, the new version goes to another page and every index on the table gains
an entry, which grows the indexes, the WAL and the vacuum work.

A table's `fillfactor` (100 by default) is the share of each page an insert fills. Setting it lower
leaves room on every page for the updated versions of its rows. 70 to 90 suits a perspective whose rows
are updated on most events:

```csharp{title="Reserve page space for in-place updates" description="Each page is filled to 90%, leaving room for HOT updates of the rows on it." framework="NET10" category="Perspectives" difficulty="ADVANCED" tags=["perspectives", "fillfactor", "hot-updates", "storage", "bloat"] tests=["ColumnStorageSqlTests.FillFactor_IsDeclaredByBothSchemaGeneratorsAsync", "JsonbColumnStorageIntegrationTests.DeclaredOptions_AreAppliedToTheTableAsync"]}
[PerspectiveTableStorage(FillFactor = 90)]
public class ActiveSessionModel {
  [StreamId]
  public Guid Id { get; set; }

  public DateTimeOffset LastSeen { get; set; }
}
```

`FillFactor` accepts 10 to 100; a value outside that is reported as
[WHIZ804](../../operations/diagnostics/whiz804). It is -1 by default, which means the server's value
(100); a fillfactor an earlier release of the model set is reset (see [Removed settings](#removed-storage-settings)).
Like the settings above, it is set at every start, only where the catalog holds a different value.

A changed fillfactor applies only to the pages written from then on: the rows already stored stay on
pages packed to the old value. So when a start changes it on a table that already holds rows, it
also queues a rewrite request for the table, which the maintenance worker performs under the operator's
rewrite policy (see [Storage Maintenance](../../operations/infrastructure/storage-maintenance#fillfactor)).
A **lowered** fillfactor is rewritten once by the online rewrite, whatever the table's bloat, so the rows already
stored get the free space too; a raised one waits for bloat as before (see
[A lowered fillfactor is rewritten once](../../operations/infrastructure/storage-maintenance#fillfactor-decrease)).
A table created empty queues nothing, and neither does a restart that finds the value already in place. A
[blue-green rebuild](rebuild#blue-green-storage-settings) keeps the table's fillfactor and fills its pages to it.

Fillfactor cannot help an update that changes an indexed column, which is never HOT. That is why
perspective tables no longer index `updated_at` by default: every apply rewrites it, so an index on it
made no update HOT whatever the fillfactor (see [The `updated_at` index](perspective-indexes.md#the-updated_at-index)).
A large document stored out of line in TOAST is also written to new TOAST chunks whenever it changes. A lower
fillfactor also means fewer rows per page, so a scan reads more pages; keep it at 100 for a table whose
rows are inserted and never updated.

{verified: ColumnStorageSqlTests.FillFactor_IsDeclaredByBothSchemaGeneratorsAsync, JsonbColumnStorageIntegrationTests.DeclaredOptions_AreAppliedToTheTableAsync, JsonbColumnStorageIntegrationTests.AChangedFillFactor_OnATableWithRows_QueuesOneRewriteAsync}

### Removed settings {#removed-storage-settings}

The model is the authority for a perspective table's fillfactor and autovacuum settings. On the
first start of each build, one instance compares every perspective table with its model and brings it in line: a
declared value the table does not hold is set, and one of the seven parameters below that the model
does not declare (the property removed, set back to its negative default, or the whole attribute
removed) is reset to the server's value. Both drivers do the same.

| Parameter the model governs | Property |
|-----------------------------|----------|
| `fillfactor` | `FillFactor` |
| `autovacuum_vacuum_threshold`, `autovacuum_vacuum_scale_factor` | `AutovacuumVacuumThreshold`, `AutovacuumVacuumScaleFactor` |
| `autovacuum_vacuum_insert_threshold`, `autovacuum_vacuum_insert_scale_factor` | `AutovacuumInsertThreshold`, `AutovacuumInsertScaleFactor` |
| `toast.autovacuum_vacuum_threshold`, `toast.autovacuum_vacuum_scale_factor` | `ToastAutovacuumVacuumThreshold`, `ToastAutovacuumVacuumScaleFactor` |

How it runs, and why:

- **Once per build, not only when the schema changes.** The pass is
  [heavy startup work](../../operations/startup/startup-pipeline#heavy-startup-work) declared `PerSchemaPerBuild`
  (#2596): the first start of a build runs it and the other starts of that build skip it. Another build, a rollback
  included, runs it again, as does any start whose own schema pass applied something. A pass that left a table behind
  (a busy table, an unreadable catalog) is not recorded done, so the next start runs it again. Earlier releases ran it
  on every instance at every start.
- **Not only when the schema changes.** A perspective's schema statements run only
  when its generated schema changes, which would leave a removed property, a value changed by hand or a
  table taken off the [manual list](#manually-managed-tables) unseen until some unrelated change. So
  the generated schema only declares these seven parameters, in a comment line
  (`-- @whizbang:table-storage <table> fillfactor=90 ...`), and the start applies them.
- **Cheaply.** The start reads every perspective table's `reloptions`, and its TOAST relation's, in
  one catalog query. A table already in line is not altered and not locked, so a normal start issues
  no `ALTER TABLE` at all.
- **One statement per table.** A table that differs gets one `ALTER TABLE … SET (…), RESET (…)` in a
  transaction of its own, which takes a `SHARE UPDATE EXCLUSIVE` lock. It waits at most 5 seconds for
  that lock; a table busy past that (a long manual `VACUUM`, say) is skipped with a warning and tried
  again at the next start, so a busy table never holds a start.
- **A rewrite for a changed fillfactor.** When the fillfactor is set or reset on a table that holds
  rows, a rewrite request is queued, because the rows already stored sit on pages packed to the old
  value (see [Free space for updates](#perspective-fillfactor)). The request records whether the fillfactor went
  down, which decides whether it is rewritten once regardless of bloat. An autovacuum change alone, or a table
  with no pages, queues nothing.
- **Never fatal.** A start that cannot read the catalog or the setting logs a warning and goes on.

**A value set by hand is reset too.** The catalog does not record who set a storage parameter, and
Whizbang keeps no record of the values it set, so it cannot tell one it set from one an operator set
with `ALTER TABLE`. On a perspective table, set these seven through `[PerspectiveTableStorage]`, or
list the table as [managed by hand](#manually-managed-tables); otherwise the first start of the next build resets a
hand-set value (restarts of the same build no longer do, since the pass runs once per build). That includes the first
start on the release that introduced this.

A parameter the attribute cannot set, such as `autovacuum_analyze_threshold`, `autovacuum_enabled` or
`toast.autovacuum_vacuum_cost_delay`, is never touched. `toast_tuple_target`, `DataCompression` and
the column options are applied by the schema statements as before and are not reset when removed:
the decision covers the settings that govern maintenance, while those govern how new values are
stored. Reset them by hand with `ALTER TABLE … RESET (toast_tuple_target)` or
`ALTER COLUMN … SET COMPRESSION DEFAULT` if you remove them.

{verified: ColumnStorageSqlTests.ARemovedSetting_IsLeftOutOfBothMarkersAsync, ColumnStorageSqlTests.ATableWithoutTheAttribute_GetsAMarkerDeclaringNothingAsync, ColumnStorageSqlTests.StorageMarker_ListsEachDeclaredParameterInOrderAsync, ColumnStorageSqlTests.ForTable_KeepsTheToastTargetStatement_OutsideTheMarkerAsync, PerspectiveStorageParametersTests.TheGeneratorsMarker_IsTheOneTheReconcileReadsAsync, PerspectiveStorageParametersTests.Plan_SetsWhatDiffers_AndResetsTheUndeclaredItHoldsAsync, PerspectiveStorageParametersTests.Plan_IsNull_WhenNothingDiffersAsync, PerspectiveStorageParametersTests.Plan_OfAnAutovacuumChange_DoesNotTouchTheFillFactorAsync, PerspectiveStorageParametersTests.Declarations_IgnoreAnUngovernedOrMalformedTokenAsync, JsonbColumnStorageIntegrationTests.AStart_ResetsAnUndeclaredSetting_AndLeavesTheRestAsync, JsonbColumnStorageIntegrationTests.AStart_WithNothingDiffering_IssuesNoAlterAsync, JsonbColumnStorageIntegrationTests.ARemovedFillFactor_IsResetOnce_AndQueuesARewriteForATableWithRowsAsync, JsonbColumnStorageIntegrationTests.ARemovedFillFactor_OnAnEmptyTable_QueuesNothingAsync, JsonbColumnStorageIntegrationTests.ATableLockedPastTheTimeout_IsSkippedWithAWarningAsync, JsonbColumnStorageIntegrationTests.AReconcileThatCannotRead_WarnsAndReturnsAsync, DapperTableStorageResetTests.AnUndeclaredSetting_IsReset_AndTheRestAreLeftAloneAsync}

### Manually managed tables {#manually-managed-tables}

Some tables are tuned by a DBA rather than by the model, for instance while autovacuum settings are
being worked out against production load. List such a table in the `perspective_storage_manual_tables`
setting and the start leaves its seven governed parameters alone: a value the model declares is not
applied, and a value the model does not declare is not reset. Every other table still follows its
model.

The default is the other way round on purpose. A table that follows its model has the same settings
in every environment and after every restore, and a value tuned by hand on one server is a drift
nobody sees until that server behaves differently. Listing a table is an explicit, visible decision,
logged at every start, rather than an accident the framework has to guess at.

The setting is one `wh_settings` row in the service's schema, created empty. Its value is a
comma-separated list of bare table names (as in `pg_class.relname`, without the schema), the same form
`pending_table_rewrites` uses for its list of tables. Spaces around names are ignored.

**To manage a table by hand:**

```sql{title="List a perspective table as managed by hand" description="Appends the table to the override list, so starts stop setting or resetting its fillfactor and autovacuum settings." framework="NET10" category="Perspectives" difficulty="ADVANCED" tags=["perspectives", "autovacuum", "fillfactor", "storage", "operations"] tests=["JsonbColumnStorageIntegrationTests.AManuallyManagedTable_IsLeftAlone_UntilItIsTakenOffTheListAsync", "DapperTableStorageResetTests.AManuallyManagedTable_IsLeftAlone_UntilItIsTakenOffTheListAsync"]}
UPDATE "my_service".wh_settings
SET setting_value = concat_ws(',', NULLIF(setting_value, ''), 'wh_per_order'),
    updated_at = now(), updated_by = 'dba: tuning autovacuum on wh_per_order'
WHERE setting_key = 'perspective_storage_manual_tables';

-- Then tune it by hand:
-- Storage settings are the store's: the read model's name is a view over it (see the read contract).
ALTER TABLE "my_service".wh_per_order__store SET (autovacuum_vacuum_scale_factor = 0.01);
```

List the table first and tune it after: a start that runs between the two would otherwise reset the
hand-set value. No restart is needed for the listing to protect the table, since only a start changes
these parameters and every start reads the setting afresh. The next start of any instance logs it.

**To hand a table back to its model:**

```sql{title="Hand a perspective table back to its model" description="Removes the table from the override list; the next start applies the model's values and resets the undeclared ones." framework="NET10" category="Perspectives" difficulty="ADVANCED" tags=["perspectives", "autovacuum", "fillfactor", "storage", "operations"] tests=["JsonbColumnStorageIntegrationTests.AManuallyManagedTable_IsLeftAlone_UntilItIsTakenOffTheListAsync", "DapperTableStorageResetTests.AManuallyManagedTable_IsLeftAlone_UntilItIsTakenOffTheListAsync"]}
UPDATE "my_service".wh_settings
SET setting_value = array_to_string(
      array_remove(string_to_array(replace(setting_value, ' ', ''), ','), 'wh_per_order'), ','),
    updated_at = now(), updated_by = 'dba: wh_per_order back to its model'
WHERE setting_key = 'perspective_storage_manual_tables';
```

Then restart one instance of the service (any instance; a rolling restart does it). The change takes
effect when that instance starts: it sets the model's declared values and resets the governed
parameters the model does not declare. The instances that start after it find the table already in
line and issue nothing.

**Who acts, and when.** Every instance runs the comparison at its own start, after its schema pass;
it is not tied to the instance holding the migrator duty, and it does not wait for a schema change.
It does not run between starts, by choice: changing a storage parameter takes a lock that conflicts
with `VACUUM`, `ANALYZE` and `CREATE INDEX CONCURRENTLY`, so it happens at a start, when schema
changes are expected and the operator chooses the moment, rather than at an arbitrary point in a
maintenance cycle. During a rolling deploy that changes a model's declared values, an instance of the
previous release that starts applies its own model's values; the new release's instances apply theirs
as they start.

**To check it took effect**, look for these lines in the start's log:

| Level | Message | Means |
|-------|---------|-------|
| Information | `Perspective storage (my_service): wh_per_order are managed by hand through the perspective_storage_manual_tables setting; ...` | Once per start, listing every table on the list |
| Warning | `Perspective storage (my_service.wh_per_order): the model declares fillfactor=90, which are not applied because the table is listed in the perspective_storage_manual_tables setting` | A listed table whose model declares values; one line per such table |
| Information | `Perspective storage (my_service.wh_per_order): brought in line with the model; set fillfactor=90; reset autovacuum_vacuum_scale_factor; rewrite queued: True` | The start changed the table |
| Warning | `Perspective storage (my_service.wh_per_order): could not apply the model's storage settings; the next start tries again: ...` | The table was busy past the lock timeout, or refused the change |

and read the parameters the table holds:

```sql{title="Read a perspective table's storage parameters" description="The table's reloptions and its TOAST relation's, as the start compares them with the model." framework="NET10" category="Perspectives" difficulty="ADVANCED" tags=["perspectives", "autovacuum", "fillfactor", "storage", "operations"] unverified="a catalog query for operators; the tests read the same columns"}
SELECT c.relname, c.reloptions, t.reloptions AS toast_reloptions
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
LEFT JOIN pg_class t ON t.oid = c.reltoastrelid
WHERE n.nspname = 'my_service' AND c.relname = 'wh_per_order';
```

A name on the list that is not a perspective table of this service changes nothing; it is still
listed in the Information line, which is where a misspelled name shows up.

{verified: JsonbColumnStorageIntegrationTests.AManuallyManagedTable_IsLeftAlone_UntilItIsTakenOffTheListAsync, DapperTableStorageResetTests.AManuallyManagedTable_IsLeftAlone_UntilItIsTakenOffTheListAsync, PerspectiveStorageParametersTests.ManualTables_AreReadFromACommaSeparatedListAsync}

## Search {#search}

{verified: SearchQueryIntegrationTests.Search_IgnoresCaseAsync, SearchQueryIntegrationTests.Search_AStraightQuoteTerm_FindsACurlyQuoteTitle_AndDashesAlikeAsync, SearchQueryIntegrationTests.Search_AWildcardInTheTerm_MatchesLiterallyAsync, SearchQueryIntegrationTests.Search_IsAnsweredByTheFoldIndexAsync, SearchQueryShapeTests.Contains_OnASearchField_FoldsTheValueAndTheTermAsync, SearchQueryShapeTests.Contains_OnAPromotedSearchField_FoldsTheColumnAsync, SearchIndexGenerationTests.ASearchField_GetsATrigramIndexOverItsFoldedValueAsync}

A search box needs more than `Contains`: it should ignore case, and a person typing a straight quote
or a hyphen should still find a title stored with a curly quote or an en dash. Declare the field for
search and write the query as an ordinary `Contains`:

```csharp{title="A field declared for search" description="Declares two fields for folded substring search and queries them with plain Contains" category="Perspectives" difficulty="BEGINNER" tags=["Perspectives", "Search", "Indexes", "Trigram"] tests=["SearchQueryIntegrationTests.Search_AStraightQuoteTerm_FindsACurlyQuoteTitle_AndDashesAlikeAsync"]}
public record JobModel {
  [StreamId] public Guid Id { get; init; }

  [Indexed(IndexKinds.Search)]
  public string JobName { get; init; } = "";

  [Indexed(IndexKinds.Search)]
  public string? JobCode { get; init; }
}

// "o'brien - ops" finds "Chief O’Brien – Operations".
var jobs = await lens.Query
  .Where(r => r.Data.JobName.Contains(term) || r.Data.JobCode!.Contains(term))
  .ToListAsync();
```

What happens underneath:

- **One fold, both sides.** The framework's `wh_fold` lowercases and maps curly quotes, primes, dashes
  and no-break spaces to plain ASCII. The field is indexed as `wh_fold(value)`, and the `Contains` is
  translated to `wh_fold(value) LIKE wh_fold_pattern(term)`, so the stored value and the term are folded
  by the same function and cannot drift apart. LIKE wildcards in the term match literally.
- **A trigram index answers it.** The index is a GIN trigram index over the folded value, which serves a
  match anywhere in the string. It needs the `pg_trgm` extension; where the server refuses it the index is
  skipped with a warning and the search scans, still folded and still correct.
- **Nothing extra is stored.** The index is built over the document (or over the column, for a promoted
  field), so declaring search on a model that already has rows needs no data migration: building the index
  covers them. The index is built by the startup schema pass on the release that declares it, and a
  plain `CREATE INDEX` holds writes to the table while it builds: seconds for tens of thousands of rows, so
  on a very large table ship the declaration in a quiet window.
- **Both registration paths.** The rewrite is installed whether the context is registered with
  `AddWhizbang().WithEFCore<TContext>()` or with the generated `Add{Context}` extension, including for a
  model whose only special fields are search fields.
- **Only where declared.** Folding changes what `Contains` means, so it applies to fields declared for
  search and nowhere else. To search another field folded, call it explicitly:
  `EF.Functions.FoldedContains(r.Data.Notes, term)`. That call scans, because nothing indexes that field.
- **Text only.** Declaring search on anything else is reported (WHIZ305) and builds nothing.

## Adding a physical field to an existing model {#adding-a-physical-field}

{verified: PhysicalColumnBackfillIntegrationTests.Backfill_RestoresExactlyWhatTheWriterStored_ForEveryTypeAsync, PhysicalColumnBackfillIntegrationTests.Backfill_LeavesAColumnThatAlreadyHasAValueAloneAsync, PhysicalColumnBackfillIntegrationTests.AddColumn_OnATableThatPredatesIt_AddsTheColumn_AndIsIdempotentAsync, PhysicalColumnSqlTests.ExistingTable_GetsTheColumn_ThenTheBackfill_ThenTheIndexAsync, PhysicalColumnSqlTests.SplitStorage_FillsTheColumnFromTheDocumentThePreviousReleaseWroteAsync, PhysicalColumnSqlTests.AColumnTypeTheAuthorChose_ForAString_IsBackfilledThroughACastAsync, PhysicalFieldMoveGenerationTests.AnArray_IsBuiltElementByElementInDocumentOrderAsync, PhysicalFieldMoveGenerationTests.AJsonbColumn_TakesTheDocumentValueAsItIsAsync, PhysicalFieldMoveGenerationTests.AnEnumeration_IsReadAsTheNumberItsColumnAndDocumentBothHoldAsync, PerspectiveSchemaBackfillTests.Extracted_EachPhysicalColumn_IsBackfilledFromTheDocumentAsync, PostgresSchemaInitializerCoverageTests.InitializeSchemaAsync_ColumnCopyAddingPhysicalColumns_BackfillsExistingRowsAsync, DapperPerspectiveStorePhysicalFieldTests.Upsert_Insert_WritesEveryPhysicalColumnAsync, SplitPromotionTests.ASplitPromotion_FillsTheColumnFromTheDocumentAsync, DapperPhysicalFieldMoveTests.AColumnCopyPromotion_ArmsAndFillsEachColumnAsync}

Promoting a field of a model that already has rows is safe. The schema pass, on the instance elected
to migrate, does three things in order:

1. **Adds the column** (`ADD COLUMN IF NOT EXISTS`) to the existing table.
2. **Fills it from the document** for every row written before it existed: rows that have the value in
   the document and not in the column. A column the writer has since filled is never overwritten, and
   running it again finds nothing to do.
3. **Builds the column's indexes and length constraints,** which need the column to exist.

This matters because the query translator reads a promoted property from its column. Without the fill,
every filter and sort on the field would read an empty column for the older rows, and return nothing
for them without an error.

The fill reproduces exactly what the writer stores, type by type:

- **Scalars:** text, identifiers, integers, booleans, decimals and floating point.
- **Dates and times,** which are microsecond counts in the document, so they are rebuilt by exact
  arithmetic from the epoch rather than parsed.
- **Enumerations,** whose column and document both hold the underlying number.
- **A `jsonb` (or `json`) column you chose** with `ColumnType = "jsonb"`, which takes the document's value
  as it is. A JSON null becomes a null column.
- **A native array you chose** (`ColumnType = "uuid[]"`, `"text[]"`, `"integer[]"`, ...) over a collection of
  the scalars above, built element by element in document order.
- **Another column type you chose** for a scalar that is not a date or time (`citext`, `numeric(12,2)`, a
  domain), cast to that type, which is how the server parses the value the writer sends.
- **Split storage.** The previous release kept the field in the document, so the documents it wrote still
  hold the value, and the column is filled from them.

Only a vector, a date or time under a column type you chose, and a type the framework does not know have
no document copy the column can be filled from. On a table that already has rows, that column is reported
for a rebuild; see [When the document has no copy](#when-the-document-has-no-copy).

Both drivers do this. With the Dapper driver, each promoted column is recorded and added before the
table's column-copy migration runs, against the table the previous release left, and the fill runs after
the swap against the new table. The Dapper store writes every physical column on insert and update, as the
EF Core store does.

The fill runs inside the startup schema pass, as one `UPDATE` per field. On a very large table, schedule
the release that promotes the field for a quiet period, or promote it on an empty table first.

### Promoting a field that is already indexed {#promoting-an-existing-field}

{verified: PhysicalFieldPromotionTests.APromotedField_LosesItsDocumentIndexesAndGainsColumnIndexesAsync, PhysicalFieldPromotionTests.AnIndexTheSchemaDidNotBuild_IsKeptAsync, PhysicalFieldPromotionTests.ASecondPass_ChangesNothingAsync, PhysicalFieldPromotionTests.ANewTable_HasTheSameColumnIndexesAndArmsNothingAsync, PhysicalPromotionIndexGenerationTests.TheDrops_ComeBeforeTheColumnIndexesThatMayShareTheirNamesAsync}

A field that was already `[Indexed]` in the document has indexes over its extraction: an ordered index
over `data ->> 'Name'`, and trigram indexes for substring and search. Once the field is promoted, its
queries read the column, so those indexes are never used again, though every write still maintains them.
The schema pass that promotes the field moves them:

1. **It drops the document indexes it built for the field.** It finds each one by the name the schema gave
   it, and drops it only when its definition extracts that field from the document.
2. **It builds an index of the same kind over the column.** An ordered index becomes a btree on the
   column, a case-folded one a btree on `lower(column)`, a substring index a trigram index on the column,
   and a search index a trigram index on `wh_fold(column)`. These are the indexes a table created with the
   field already promoted gets, so an old database and a new one end up the same.

```csharp{title="Promoting an indexed field" description="The same [Indexed] declarations describe the column's indexes once [PhysicalField] is added." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "indexing", "physical-fields"] tests=["PhysicalFieldPromotionTests.APromotedField_LosesItsDocumentIndexesAndGainsColumnIndexesAsync"]}
public record ItemModel {
  [StreamId]
  public Guid Id { get; init; }

  // Before: [Indexed] and [Indexed(IndexKinds.Search)] on a document field.
  // After: the same declarations, now describing indexes on the name column.
  [PhysicalField]
  [Indexed]
  [Indexed(IndexKinds.Search)]
  public string? Name { get; init; }
}
```

An index the schema did not build is never dropped, even one over the same extraction. If you created
one yourself, under a name of your own, it stays until you drop it. A column index can share its name
with the document index it replaces (field `Name`, column `name`), which is why the document index is
dropped first.

Dropping an index takes a brief exclusive lock on the table, the same lock that adding the column already
takes in that pass.

### Rows written during a rolling deploy {#rows-written-during-a-rolling-deploy}

{verified: DapperPhysicalFieldMoveTests.ARowThePreviousReleaseWrote_IsFilledByTheDapperStepAsync, DapperPhysicalFieldMoveTests.TheStep_RunsOnlyOnTheInstanceThatTakesTheClaimAsync, PhysicalColumnFillMaintenanceStepTests.ARowWrittenWithOnlyTheDocumentValue_IsFilledAndFoundByAColumnFilterAsync, PhysicalColumnFillMaintenanceStepTests.ASecondRun_ChangesNothingAsync, PhysicalColumnFillMaintenanceStepTests.AColumnStaysArmedUntilTheSettleWindowHasPassedAsync, PhysicalColumnFillMaintenanceStepTests.ABatchFillsNoMoreThanItsSizeAsync, PhysicalColumnFillMaintenanceStepTests.ASecondRunInTheSameWindow_FillsNothingAsync}

The fill in the schema pass covers the rows that exist when the first instance of the new release starts.
During a rolling deploy, instances still on the previous release keep writing, and they do not know the
column. A row they write has the value in the document and null in the column. Queries on the field read
the column, so a filter misses that row and a sort puts it in the wrong place until the row's next event.

The **physical-column fill** maintenance step closes that gap. The pass that adds a column records it as
watched, and the step then fills rows that have the value in the document and none in the column:

- **Bounded.** Each run fills at most 1,000 rows per column per batch and at most 20 batches.
- **Idempotent.** A column is only set where it is null, so a value a writer stored is never replaced,
  and a run with nothing to fill changes nothing.
- **Once per fleet.** Only the instance that wins the ten-minute claim window runs it. With nothing
  watched, the step doesn't claim at all.
- **Until it has settled.** A column stays watched for a day after the pass that added it, which is longer
  than a rollout takes. It is released once a run finds nothing left after that.

Both drivers register the step, so it runs wherever the maintenance worker does: the EF Core Postgres
driver, and the Dapper driver, which claims the window through the registered claim store or, without one,
directly in the same claims table. A value the document holds that the column's type cannot take is
reported as a warning, and the column stays watched.

The Dapper step fills the perspective tables in the schema the host names, as the Dapper work coordinator resolves
it (the connection string's `Search Path`, else the server's `current_schema()`), and takes and keys its claim in
that schema {verified: DapperMaintenanceStepNamedSchemaTests.ThePhysicalColumnFillStep_FillsAndClaimsInTheHostsSchemaAsync}.
Earlier releases named `public` outright; see
[which schema the Dapper maintenance steps use](../../data/drivers#dapper-maintenance-schema).

A Split promotion is different: the new release reads the field from the column, so a row the previous
release writes has to have its column right at once, not ten minutes later. Its writes are synced; see
[Writes from both releases during the deploy](#rolling-deploy-moves) under Storage moves.

Queries could instead read `COALESCE(column, document value)` for a promoted field, which is correct but
is a different expression from the column. A filter on it cannot use the column's index, and that index
is the reason to promote the field. Filling the column keeps every query on the indexed column.

## Rows written through the store {#rows-written-through-the-store}

:::updated
A row written through `IPerspectiveStore<T>` outside its perspective runner now fills its promoted columns
([whizbang#3179](https://github.com/whizbang-lib/whizbang/issues/3179)). Before, `UpsertAsync`, `TryUpsertAsync`
and `UpsertByPartitionKeyAsync` wrote the document only, and every `[PhysicalField]` column of the row stayed NULL.
:::

A seed, a data migration or a test often writes a model straight through the store. Every store write that is given
no physical values writes the row the model's runner writes: the promoted columns filled, and a Split model's document
without its promoted fields. Both come from the same generated code the runner uses (`PerspectiveRowForms.RowOf`), on
the Dapper PostgreSQL store and the EF Core store alike, so a filter or an index on a promoted column finds the row:

```csharp{title="A row written through the store is found by its promoted column" description="UpsertAsync fills the [PhysicalField] columns the runner would" framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["Perspectives", "PhysicalField", "IPerspectiveStore", "Seeding"] tests=["PerspectiveStorePromotedColumnTests.AWriteOutsideTheRunner_FillsThePromotedColumns_SoAFilterOnOneFindsTheRowAsync", "DapperPerspectiveStorePromotedColumnTests.AWriteOutsideTheRunner_FillsThePromotedColumns_SoAFilterOnOneFindsTheRowAsync"]}
await store.UpsertAsync(orderId, new OrderView { OrderId = orderId, Status = "Shipped", Priority = 7 });
await store.FlushAsync();

// Status and Priority are [PhysicalField]s: the write filled their columns, so this finds the row.
//   SELECT id, priority FROM wh_per_order_view WHERE status = 'Shipped'
```

A write that passes its own physical values (`UpsertWithPhysicalFieldsAsync`) writes them as given. A model with no
generated perspective has no row form, and is written as before. For loading many rows at once, see
[seeding through the store](../../operations/testing/read-model-sql.md#seeding-through-the-store).

## Storage moves {#storage-moves}

{verified: SplitPromotionTests.AWriteFromEitherRelease_KeepsTheColumnAndTheDocumentInAgreementAsync, SplitPromotionTests.ARowThePreviousReleaseWrote_IsReadWithItsValuesThroughTheStoreAsync, SplitPromotionTests.TheSyncTriggers_AreDroppedWhenTheMoveSettlesAsync, PhysicalFieldDemotionTests.ADemotedField_IsCopiedIntoTheDocumentForEveryRowAsync, PhysicalFieldDemotionTests.AWriteFromEitherRelease_KeepsTheColumnAndTheDocumentInAgreementAsync, PhysicalFieldDemotionTests.ASettledDemotion_DropsItsTriggersAndIsNeverCopiedAgainAsync, PhysicalColumnFormsTests.EachSupportedType_RoundTripsThroughTheDocumentAsync, DapperPhysicalFieldMoveTests.ASplitPromotion_FillsAndSyncsOnTheSwappedInTableAsync, DapperPhysicalFieldMoveTests.ADemotedColumn_IsCopiedIntoTheDocumentAndSyncedAsync}

A field's storage can move between the document and a column in either direction, on either driver,
without losing a value. The move happens on the first start of the release that changes the declaration,
and every move is idempotent: a later start finds nothing to do.

| Change | Safe to ship? | What happens to the data |
|---|---|---|
| Add `[PhysicalField]` to a field of an **Extracted** model | Yes | The column is added and filled from every document. Rows the previous release writes during the deploy are filled by the maintenance step. The document keeps its copy. |
| Add `[PhysicalField]` to a field of a **Split** model | Yes | The column is added and filled from every document. Until the deploy settles, every write keeps the column and the document in agreement, so both releases read the right value. Afterwards the document copy is no longer kept. |
| Promote to a `jsonb` column (`ColumnType = "jsonb"`) | Yes | The column takes the document's value as it is. Same rules as above for Extracted and Split. |
| Promote to a native array or another column type you chose | Yes, for the types listed above | Filled element by element, or through a cast. Otherwise reported for a rebuild. |
| Promote a vector, or a date or time under a type you chose | Only with a rebuild | The column is added but cannot be filled. The start reports the table for a rebuild. |
| Remove `[PhysicalField]` from a field (demotion) | Yes | Every value in the column the framework recorded for it is copied into the document. Until the deploy settles, every write keeps them in agreement. The column is **left in place**; drop it yourself once the deploy has settled. |
| Demote a field out of a `jsonb` column | Yes | The column's value becomes the document's value as it is. |
| Demote a field whose column has a custom name (`ColumnName = "..."`) | Yes | The column is found by the field it was recorded under, whatever it is named. |
| A column you added yourself under a field's name | Untouched | Only a column the framework recorded as a promoted field's is ever demoted. |
| Demote a column whose type the document cannot hold (a vector, `point`, `interval`) | Only with a rebuild | Nothing is copied. The start reports the table for a rebuild. |
| Change a model from Split to Extracted, or back | Not by this | Use a rebuild. |

### Writes from both releases during the deploy {#rolling-deploy-moves}

During a rolling deploy the two releases read a moving field from different places: after a Split
promotion the new release reads the column and the previous one the document, and after a demotion it is
the other way round. A background fill alone could not keep them right, because a row one release wrote
could be read and written back by the other before the fill reached it.

So for these moves the start that makes the move also adds two row triggers to the table:

- **A write that sets the column** (the release that knows the column) copies it into the document.
- **A write that leaves the column out** (the release that does not) has the column follow the document.

Neither release can then read a value the other wrote in the place it does not look. A document value the
column cannot take leaves the column as it was rather than failing the write. Once the move has been
watched for a day, the maintenance step drops the triggers. An Extracted promotion needs none: both
releases read the document, and the step fills the rows the previous release writes.

## Demoting a field {#demoting-a-field}

{verified: PhysicalFieldDemotionTests.ADemotedField_IsCopiedIntoTheDocumentForEveryRowAsync, PhysicalFieldDemotionTests.AColumnTheFrameworkDidNotRecord_IsNeverCopiedAsync, PhysicalFieldDemotionTests.AColumnTheRegistryLists_IsRecordedAndDemotedByItsNameAsync, PhysicalFieldDemotionTests.ARecordedColumnWithACustomName_IsDemotedByItsFieldAsync, DapperPhysicalFieldMoveTests.TheFirstStart_RecordsEachPromotedColumnUnderItsFieldAsync, PhysicalFieldDemotionTests.ASecondPass_CopiesNothingAsync, PhysicalFieldDemotionTests.ASettledDemotion_DropsItsTriggersAndIsNeverCopiedAgainAsync, PhysicalFieldDemotionTests.PromotingADemotedFieldAgain_RefreshesTheColumnFromTheDocumentAsync, PhysicalFieldMoveGenerationTests.Demote_NeverOffersAFrameworkColumnOrOneAPromotedFieldOwnsAsync, DapperPhysicalFieldMoveTests.ADemotedColumn_IsCopiedIntoTheDocumentAndSyncedAsync}

Removing `[PhysicalField]` from a field keeps its values. Every schema pass records each column it creates
for a promoted field, with the field it holds, in `wh_physical_column_fills` (direction `recorded`). The
columns earlier releases promoted are recorded too: on the EF Core driver from the perspective registry when
this release first starts, and on both drivers by the first start of this release, which records every
column the model still promotes. A demotion moves **only a recorded column**, so a column you added yourself,
even one named like a field, is never copied over the document.

On each start that changes the perspective's schema, every field the model keeps only in the document is
checked against those records: a column recorded under the field is found whatever it is named (a custom
`ColumnName` included), and one recorded from the registry, which names no field, under the name the field's
promotion would have used by default (`Score` → `score`). When the table has one:

1. **The copy.** Every row whose column holds a value its document does not gets the value copied into
   the document, in the form the document stores it (microseconds for dates and times, the number for an
   enumeration, a JSON array for an array column, the value itself for a `jsonb` column).
2. **The rollout.** The triggers described above keep the two in agreement until the move settles.
3. **The record.** The move is recorded as `to_document`. Once it has settled it is kept, so a later start
   never copies the column, which by then is stale, over the document.

On the Dapper driver, which keeps no registry, demote a field in a release after this one has started once,
so its column has been recorded.

A column every perspective table has, or one a field still promoted owns, is never a candidate.

**The column is never dropped.** Once the move has settled (the maintenance step logs
`... has been copied into the document and has settled; the column is no longer kept in step and can be dropped`),
drop it in a maintenance window:

```sql{title="Dropping a demoted column" description="Run once the demotion has settled; nothing reads the column any more." category="Operations" difficulty="BEGINNER" tags=["perspectives", "physical-fields", "operations"]}
-- Confirm the move has settled.
SELECT table_name, column_name, settled_at
FROM wh_physical_column_fills
WHERE direction = 'to_document';

-- Then drop the column from the store: the read model's name is a view over it, which goes while the column is
-- dropped and is defined again at once.
SELECT wh_drop_read_contract('wh_per_ticket__store');
ALTER TABLE wh_per_ticket__store DROP COLUMN score;
SELECT wh_define_read_contract('wh_per_ticket__store');
```

Promoting the field again later refreshes the column from the document for every row before arming it,
so a column that sat stale while the field was demoted is never read.

## When the document has no copy {#when-the-document-has-no-copy}

{verified: PhysicalFieldMoveNoticeTests.AColumnTheDocumentCannotFill_IsReportedForARebuildAsync, PhysicalFieldMoveNoticeTests.AColumnTheDocumentCannotFill_OnAnEmptyOrMissingTable_IsNotReportedAsync, PhysicalFieldMoveNoticeTests.ADemotedColumnTheDocumentCannotHold_IsReportedForARebuildAsync}

Some moves cannot be made from the stored data: a promoted vector, a promoted date or time under a column
type you chose, or a demoted column of a type the document cannot hold. The values exist only in the
perspective's events. On a table that has rows, the start records the column, and the maintenance step's
first run logs it once, at Warning:

```text
public.wh_per_ticket.embedding cannot be moved for field Embedding: the document holds no copy the column can be filled from, or the column holds a type the document cannot. Rebuild the perspectives stored in public.wh_per_ticket by dispatching RebuildPerspectiveCommand with their names
```

Dispatch [`RebuildPerspectiveCommand`](./rebuild) for the perspectives stored in that table. A table with no
rows has nothing to restore, and reports nothing.

## Enumeration columns {#enum-columns}

{verified: EnumPhysicalFieldGenerationTests.SchemaGenerator_EnumColumn_IsTheUnderlyingIntegerTypeAsync, EnumPhysicalFieldGenerationTests.EFCoreModel_EnumShadowProperty_IsAnIntegerColumnWithANumberConversionAsync, EnumPhysicalFieldGenerationTests.ServiceRegistration_EnumColumn_IsAddedAsAnInteger_AndATextColumnIsFlaggedNotAlteredAsync, DapperCollectivePhysicalColumnIntegrationTests.Store_EnumPhysicalField_IsWrittenAsItsNumberAsync, PerspectivePhysicalValuesTests.ToColumnScalar_NarrowAndUnsignedEnums_WidenToASignedColumnTypeAsync}

An enumeration marked `[PhysicalField]` is stored as its **underlying number**, in a column typed
from that number. The per-event write (EF Core and Dapper), a collective and replay all bind the same
scalar, so a `Where` on the column compares numbers and an index on it orders by them.

| Underlying type | Column |
|---|---|
| `byte`, `sbyte`, `short` | `smallint` |
| `ushort`, `int` (the default) | `integer` |
| `uint`, `long` | `bigint` |
| `ulong` | `numeric` |

Postgres has no unsigned or single-byte integer, so those widen to the next signed type that holds
every value. A declared `ColumnType` still wins: an enum declared `ColumnType = "text"` keeps the
text form EF Core's own conversion gives it, and a collective refuses to set it.

### Columns created as text before this {#enum-text-columns}

{verified: EnumColumnRewriteTests.ATextColumnOfNames_IsConvertedToNumbers_KeepingEveryRowAsync, EnumColumnRewriteTests.RunningItAgain_IsANoOpAsync, EnumColumnRewriteTests.AValueThatIsNeitherANameNorANumber_StopsStartup_NamingTheColumnAsync, EnumColumnRewriteTests.AMissingColumn_IsANoOpAsync, EnumColumnRewriteTests.AFlagsColumn_CombinedNames_BecomeTheBitwiseOrOfTheirValuesAsync, EnumColumnRewriteTests.AFlagsColumn_AComponentThatIsNotAMember_StopsStartup_NamingTheValueAsync, EnumColumnRewriteTests.AFlagsColumn_RunningItAgain_ChangesNothingAsync, EnumPhysicalFieldGenerationTests.ServiceRegistration_EnumColumn_IsAddedAsAnInteger_AndATextColumnIsRewrittenByTheRewritePhaseAsync}

Earlier releases typed an enum column as `text` and stored the enum's **name** in it. Such a column is
converted automatically at startup, with no operator step. The generator writes one rewrite per enum
column from the enum's own members, and the stored-format rewrite phase applies it. That phase is
the one that converts temporal document keys: it runs once per schema, under the schema lock, before
the indexes are built, and it waits out older snapshots before indexing.

- **Idempotent.** It acts only while the column is still `text` (or `varchar`). A column that is
  already numeric, or that the schema pass has not created yet, is left alone, so later starts do
  nothing.
- **Names become numbers, and numbers are kept.** Each member name maps to its underlying value.
  Names match exactly, as both drivers wrote them. A value that is already a number is kept as it
  is (for example an undefined value's `ToString()`, or a row a newer instance wrote), and a null
  stays null. The column is then retyped in place with `ALTER TABLE … ALTER COLUMN … TYPE`.
- **`[Flags]` combinations become their bitwise OR.** For an enum marked `[Flags]`, a value holding
  combined names in the form .NET writes them (`"Read, Write"`) is converted to the bitwise OR of
  the named members' values (`3`). Single names and numbers convert as above. Only enums marked
  `[Flags]` get this decoding; the generator knows from the enum's declaration.
- **Anything else stops startup.** A value that is neither a member name nor a number (a renamed or
  removed member, different casing, or for a `[Flags]` enum a combination with a component that is
  not a member) cannot be read, so the phase fails the schema pass with an error naming the table,
  the column and up to ten of the offending values. Nothing is changed. Correct or clear those
  values, then restart.

**The conversion locks the table.** Retyping the column rewrites the whole table under an
`ACCESS EXCLUSIVE` lock, so nothing can read or write that table until the conversion finishes. It
happens once, on the first start of this release, and only for a table whose enum column is still
text. On a large table that start takes correspondingly longer, and reads and writes against the
table wait for it. This is the accepted cost of an automatic conversion: if that pause is not
acceptable, convert the column yourself beforehand in a maintenance window, and the rewrite then
finds a numeric column and does nothing.

A property whose type changed to or from an enum, or between other scalars, is converted the same
way when you declare it with `[StoredForm(Previously = ...)]`, in the document and in its column:
see [Stored-form migrations](stored-form-migrations.md#physical-columns).

### Enums inside the document {#enum-documents}

{verified: DocumentEnumFormTests.PersistenceProfile_Enum_IsWrittenAsItsNumberAsync, DocumentEnumFormTests.PersistenceProfile_RegistersNoStringEnumConverterAsync}

Inside `data`, an enumeration was already stored as its underlying number, on every path. The
persistence serialization profile registers no string-enum converter. The generated JSON contexts
build an enum's metadata from the built-in numeric converter, and ignore any converter registered on
the options. EF Core's own `ToJson()` mapping stores enums as numbers by default too, and the collective
`Where` compiler has always compared a document enum as its number. No document rewrite is needed.
The wire format for messages is separate and still uses enum names.

## Collective updates {#collective-updates}

A [collective event](../messaging/collective-events.md#physical-columns) can set a physical field.
The setter writes the column as a typed parameter in the collective's single `UPDATE`, and writes
the document path as well unless the model is `Split`. A collective that sets only `Split` fields
leaves `data` out of the statement entirely, so a bulk change to a hot column costs a column write
rather than a new copy of every document. A collective's `Where` on a physical field filters on the
column. Enumerations bind their number, a `[VectorField]` can be set (not compared), and a keyed
array in a `jsonb` column is upserted in the column.

### Column names {#column-names}

A promoted column is named after its property in snake_case (`OrderTotal` becomes `order_total`), or by
`ColumnName`. Any name a property can have makes a valid column, including a PostgreSQL reserved word such as
`order`, `user`, `table`, `group`, `limit` or `only`: both drivers quote every promoted column wherever their schema
names it (the column definition, the `ADD COLUMN` that reaches an existing table, every index, check and storage
option over it, the backfill) and wherever the stores' own statements read or write it.

```csharp{title="A Reserved-Word Column" description="A promoted property named by a reserved word is quoted wherever the schema names it" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Physical", "Column"] tests=["ReservedWordColumnsTests.ANewTable_HasEveryReservedWordColumnAsync", "ReservedWordColumnsTests.AnExistingTable_GainsTheReservedWordColumnsAsync", "ReservedWordColumnGenerationTests.EFCore_PlainIndex_QuotesAReservedWordColumnAsync"]}
public record OrderLine {
    [StreamId]
    public Guid Id { get; init; }

    // The column is "order"; the schema writes it quoted, so the index is
    // CREATE INDEX ... ON wh_per_order_line ("order")
    [PhysicalField] [Indexed]
    public int Order { get; init; }
}
```

Quoting does not change which column a name means. The schema quotes the name PostgreSQL stored when it was written
bare, its letters folded to lower case, so every column keeps the name an earlier release gave it. Index and constraint
names the schema derives from a column (`idx_order_line_order`) carry a prefix, so they are never a reserved word
themselves.

The case a `ColumnName` is declared in does not matter. `ColumnName = "OrderTotal"` is the column `ordertotal`:
the ASCII letters are folded to lower case, exactly as PostgreSQL folds a name written bare, and every part of
Whizbang uses that one folded name. The schema creates it, the Entity Framework model maps it, queries filter and sort
on it, the runners and both stores read and write it, and the indexes and length checks over it are named from it.
Folding rather than keeping the declared case is what keeps every existing column where it is: a schema has always
written the name bare, so a column declared `OrderTotal` was created as `ordertotal`, and a model that mapped
`"OrderTotal"` exactly would look for a column that does not exist. Write the name in snake_case if you want the
underscores, since folding only changes case (`OrderTotal` becomes `ordertotal`, not `order_total`).

```csharp{title="A Mixed-Case Column Name" description="A declared ColumnName is folded to lower case wherever Whizbang names the column" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Physical", "Column"] tests=["MixedCaseColumnsTests.TheRunner_WritesTheColumns_AndTheModelReadsThemAsync", "MixedCaseColumnsTests.AQuery_FiltersAndSortsOnTheColumnsAsync", "DapperMixedCaseColumnsTests.TheRunner_WritesTheColumns_TheStoreReadsThem_AndSqlFiltersAndSortsAsync", "MixedCaseColumnNameGenerationTests.EFCoreModel_MapsTheFoldedColumn_AndNamesItsShadowPropertyByItAsync"]}
public record OrderSummary {
    [StreamId]
    public Guid Id { get; init; }

    // The column is ordertotal, on both drivers, in the schema, the model and every query.
    [PhysicalField(ColumnName = "OrderTotal")] [Indexed]
    public decimal Total { get; init; }
}
```

## Query Syntax

Physical fields support unified query syntax - write queries against `r.Data.PropertyName` and Whizbang automatically routes to physical columns:

```csharp{title="Query Syntax" description="Physical fields support unified query syntax - write queries against `r." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Query", "Syntax"] unverified="consumer LINQ query illustration; physical-column routing is verified only by PhysicalFieldIntegrationTests, which is map-absent"}
// This query uses the indexed physical column automatically
var results = await lens.Query
    .Where(r => r.Data.CategoryId == categoryId)
    .Where(r => r.Data.Price >= 100.00m)
    .OrderBy(r => r.Data.Sku)
    .ToListAsync();
```

The generated SQL uses the physical columns:

```sql{title="Query Syntax (2)" description="The generated SQL uses the physical columns:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Query", "Syntax"]}
SELECT * FROM wh_per_product
WHERE category_id = @p0
  AND price >= 100.00
ORDER BY sku;
```

## Index Advisories {#index-advisories}

Nothing about a JSON-only filter looks wrong. The results are correct, the tests pass, and the cost
only appears once the table grows. Whizbang handles the common case for you and tells you about the
rest at the point of writing.

**Equality is handled automatically.** A filter such as `row.Data.TenantId == tenantId` compiles to a
jsonb containment test that the GIN index on the data column answers, so it is a lookup rather than a
scan even though the property has no physical column. See
[JSONB Containment Queries](jsonb-containment.md) for exactly what is rewritten, what is deliberately
left alone, and how to switch it off.

What containment cannot serve still wants a physical column: ranges and inequalities, ordering,
pattern matching, dates and times, enumerations, and comparisons under a negation. That is what the
analyzer below is for.

The [WHIZ302](../../operations/diagnostics/whiz302.md) analyzer warns when a lens query filters,
orders, or counts on a property that has no physical column. It keys on `PerspectiveRow<TModel>.Data`,
so both the scoped lens surface and the older direct one are covered, in method and in query syntax.
It stays quiet on projections, which read a field out of rows already chosen, and on properties the
generators would index anyway: `[StreamId]`, `[PhysicalField] [Indexed]`,
`[PhysicalField(Unique = true)]`, and `[VectorField]`.

A scan is sometimes the right answer. A perspective that holds one row per tenant, a lookup of
enumeration values, a filter that runs once a day: promoting those fields buys write cost and
returns nothing. Record the decision where the model is defined.

```csharp{title="Declare that a field is deliberately unindexed" description="SuppressIndexAdvisory silences both the WHIZ302 build warning and the runtime index advisory; the reason is required." framework="NET10" category="Perspectives" difficulty="BEGINNER" tags=["perspectives", "physical-fields", "indexing", "suppression"] tests=["PerspectiveFilterIndexAnalyzerTests.Filter_WithSuppressionOnProperty_NoDiagnosticAsync", "PerspectiveFilterIndexAnalyzerTests.Filter_WithSuppressionOnModel_NoDiagnosticAsync"]}
[SuppressIndexAdvisory("bounded at a few hundred rows by the retention cap")]
public record FeatureFlagModel {
  [StreamId]
  public Guid FlagId { get; init; }

  public string Name { get; init; } = string.Empty;
}
```

The attribute goes on a property, a model, or an assembly. The reason is required, and a blank one
does not suppress: the attribute's value is the stated rationale, so a placeholder would defeat it.
The same attribute stands down the runtime index advisory raised by the maintenance cycle, which a
`#pragma` would not, since a pragma silences only the compiler.
{verified: PerspectiveFilterIndexAnalyzerTests.Filter_WithBlankSuppressionReason_StillReportsAsync}

Teams upgrading an existing codebase with many such queries should lower the severity once in
`.editorconfig` and work it back up as fields are promoted, rather than adding suppressions in bulk.
The [WHIZ302 page](../../operations/diagnostics/whiz302.md) covers that migration, and covers the
cases where an index is the wrong fix: unselective predicates, small tables, many columns filtered
in varying combinations (which want single-column indexes and a bitmap scan, not composites), and
correlated columns (which want extended statistics, not an index at all).

## Best Practices

1. **Index selectively**: Only create indexes on frequently queried fields
1. **Filter on a small jsonb column, not the document**: keep normalized filter values in a promoted
   jsonb column with `[Indexed(IndexKinds.Containment)]`, and keep it inline with `Storage = ColumnStorage.Main`
2. **Use Extracted mode** when you need both indexed queries and full JSONB flexibility
3. **Use Split mode** for large fields (vectors, blobs) to avoid duplication
4. **String lengths**: Set `MaxLength` for strings that need constraints
5. **Unique constraints**: Use `Unique = true` for natural keys like SKU or email

## See Also

- [JSONB Containment Queries](jsonb-containment.md) - How an equality filter reaches the GIN index
- [Vector Fields](vector-fields.md) - Vector similarity search with pgvector
- [Perspective Registry](registry.md) - Table tracking and renaming
- [Polymorphic Discriminator](polymorphic-discriminator.md) - Efficient polymorphic queries

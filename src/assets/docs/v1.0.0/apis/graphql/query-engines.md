---
title: GraphQL Query Engines
pageType: reference
version: 1.0.0
category: GraphQL
order: 4
description: >-
  The two engines that answer generated GraphQL lens fields: Whizbang's SQL engine (the default) and Entity Framework
  Core. One setting picks the engine; this page compares them per member kind and operation, lists every behavior
  difference, and states each engine's native AOT status and known limitations.
tags: 'graphql, query-engine, filtering, sorting, paging, projection, sql, efcore, native-aot'
codeReferences:
  - src/Whizbang.Core/Configuration/WhizbangCoreOptions.cs
  - src/Whizbang.Core/Querying/QueryModel.cs
  - src/Whizbang.Core/Querying/PerspectiveSqlDialect.cs
  - src/Whizbang.Core/Querying/PerspectiveScopePredicate.cs
  - src/Whizbang.Core/Querying/PerspectiveProtectedQuery.cs
  - src/Whizbang.Data.Postgres/Querying/PostgresPerspectiveSqlDialect.cs
  - src/Whizbang.Data.Postgres/Querying/PostgresPerspectiveQueryReader.cs
  - src/Whizbang.Data.EFCore.Postgres/EFCorePerspectiveQuerySource.cs
  - src/Whizbang.Transports.HotChocolate/Querying/WhizbangLensQueryEngine.cs
  - src/Whizbang.Transports.HotChocolate/Querying/WhizbangSqlProviders.cs
  - src/Whizbang.Transports.HotChocolate/Querying/PerspectiveFilterTranslator.cs
  - src/Whizbang.Transports.HotChocolate/Querying/PerspectiveSortTranslator.cs
  - src/Whizbang.Transports.HotChocolate/Querying/WhizbangVectorDistance.cs
  - src/Whizbang.Transports.HotChocolate/Querying/WhizbangCharBinding.cs
  - src/Whizbang.Transports.HotChocolate.Generators/GraphQLLensTypeGenerator.cs
  - src/Whizbang.Transports.HotChocolate.Generators/GraphQLLensPolymorphicDiscovery.cs
  - src/Whizbang.Transports.HotChocolate.Generators/GraphQLLensImplementationDiscovery.cs
testReferences:
  - tests/Whizbang.Transports.HotChocolate.Postgres.Integration.Tests/Baseline/LensQueryBaselineTests.cs
  - tests/Whizbang.Transports.HotChocolate.Postgres.Integration.Tests/Baseline/LensSchemaBaselineTests.cs
  - tests/Whizbang.Transports.HotChocolate.Postgres.Integration.Tests/Baseline/BaselineCases.cs
  - tests/Whizbang.Transports.HotChocolate.Component.Tests/Unit/QueryEngineDialectSeamTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Querying/PostgresPerspectiveSqlDialectTests.cs
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/WhizbangLensQueryEngineTests.cs
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/WhizbangCharBindingTests.cs
---

# GraphQL Query Engines

A generated `[GraphQLLens]` field filters, sorts, pages and projects its rows through one of two engines:

- **Whizbang's SQL engine** (`WhizbangSql`, the default) translates HotChocolate's `where` and `order` syntax trees to
  parameterized SQL over the perspective's JSONB document and its physical columns, and runs it through Npgsql. No LINQ
  provider is in the path.
- **Entity Framework Core** (`EFCore`) is the path lens fields took before the SQL engine existed: HotChocolate's
  `IQueryable` providers over the lens's query, translated by Entity Framework Core.

Both engines serve the same schema for every member kind the EF Core engine supports. The SQL engine only adds to it
(subtype members, vector distance ordering), and it answers every query the same way except for the
[recorded fixes](#behavior-differences). A regression baseline runs every case against both engines in CI and fails on
any difference that is not recorded.

## Choosing the engine {#switch}

One setting, read once when the schema is built:

```json{title="appsettings.json" description="Pick the engine that answers generated lens fields" category="Configuration" difficulty="BEGINNER" tags=["GraphQL", "Configuration"]}
{
  "Whizbang": {
    "Core": {
      "QueryEngine": "WhizbangSql"
    }
  }
}
```

```csharp{title="In code" description="The same setting on WhizbangCoreOptions" category="Configuration" difficulty="BEGINNER" tags=["GraphQL", "Configuration"]}
builder.Services.Configure<WhizbangCoreOptions>(options => options.QueryEngine = QueryEngine.EFCore);
```

| Value | Effect |
|-------|--------|
| `WhizbangSql` (default) | Generated lens fields run on Whizbang's SQL engine. |
| `EFCore` | Generated lens fields run exactly as before the engine existed. |

The setting governs generated lens fields only. A query field you declare yourself, returning an `IQueryable`, keeps
HotChocolate's own providers on either engine.

## Support per member kind and operation {#support}

| Member kind | Filter | Sort | SQL engine | EF Core engine |
|-------------|--------|------|------------|----------------|
| Text | `eq`, `neq`, `in`, `nin`, `contains`, `startsWith`, `endsWith` and negations | yes | supported | supported |
| Numbers (`int`, `long`, `short`, `byte`, `decimal`, `double`, `float`) | comparisons, `in`, `nin` | yes | supported | supported |
| `bool`, `Guid`, enumerations (stored by name or number) | `eq`, `neq`, `in`, `nin` | yes | supported | supported |
| Dates and times (`DateTime`, `DateTimeOffset`, `DateOnly`, `TimeOnly`, `TimeSpan`) | comparisons, `in`, `nin` | yes | supported | supported |
| Strong ids | `eq`, `neq`, `in`, `nin` | yes | supported | supported |
| `char` | as a one-character `String` | yes | supported | supported |
| Nullable of any of the above | as the type, plus `eq: null` | yes | supported | supported |
| Nested objects | their members | their members | supported | supported |
| Lists of values or objects | `some`, `all`, `none`, `any` | no | supported | supported |
| Dictionaries | `some`/`all`/`none` over `key` and `value` | no | supported | offered, but every key or value filter fails |
| Polymorphic members | the base type's members | the base type's members | supported | supported for a single member; on a list's elements every filter fails |
| Polymorphic members by subtype (`asCircle: { ... }`) | the subtype's members | the subtype's members | supported | not offered |
| Vectors (`[VectorField]`) | as a list of numbers | by distance (`orderByDistance`) | supported | list filter only; no distance ordering |
| Physical columns (extracted or split) | as their member | as their member | supported | supported |
| Protected members, plaintext | as their type | yes | supported | supported |
| Protected members, sealed and indexed | `eq`, `neq`, `in` (by lookup hash) | refused | supported | supported |
| Protected members, sealed | refused | refused | refused | refused |
| Row parts (`id`, `createdAt`, `updatedAt`, `version`, `scope`, `metadata`) | as their type | yes | supported | supported |

Paging (`first`, `after`, `last`, `before`, `totalCount`) and projection behave the same on both engines. A lens's
[default filter](lens-integration.md#default-filter) applies on both.

### Polymorphic members by subtype {#polymorphic-members}

On the SQL engine, an abstract member stored with its type discriminator gains one `as{Subtype}` field per subtype in
its filter and sort inputs, holding that subtype's own members. A row matches when the member is stored as that
subtype and its members match; it sorts by the subtype's member, other rows sorting as missing.

```graphql
{
  polymorphicItems(where: { data: { shape: { asCircle: { radius: { gt: 1 } } } } }) { nodes { id } }
  polymorphicItems(where: { data: { shapes: { some: { asSquare: { side: { gt: 4 } } } } } }) { nodes { id } }
  polymorphicItems(order: [{ data: { shape: { asSquare: { side: ASC } } } }]) { nodes { id } }
}
```

### Vector distance {#vector-distance}

On the SQL engine, a lens over a model with a `[VectorField]` member takes `orderByDistance`, nearest first, ahead of
the request's `order`, which then breaks ties. A row without a vector comes last, or first when `descending` is true.

```graphql
{
  vectorItems(orderByDistance: { embedding: { to: [0.1, 0.9, 0.0], metric: COSINE } }, first: 5) { nodes { id } }
}
```

`metric` is `L2` (the default), `INNER_PRODUCT` or `COSINE`.

### `char` members {#char-members}

HotChocolate has no type for `char`, so a model with one could not be served at all. Whizbang binds `char` to GraphQL's
`String` on both engines; a comparison takes exactly one character. A host that binds `char` itself keeps its own
binding, whether it is declared before or after `AddWhizbangLenses()`.

## Lenses with a custom query {#custom-query}

The SQL engine reads a lens field's rows through the model's query source, not through the lens implementation. A
lens whose implementation adds logic of its own to `Query` (a `Where`, a call, a query from another type) would have
that logic skipped, so such a lens keeps reading through its implementation, the EF Core path, on every engine, and the
build warns with [WHIZ066](../../operations/diagnostics/whiz066.md). To run it on the SQL engine, express the logic as
the lens's [default filter](lens-integration.md#default-filter) and pass the lens query through.

An implementation the build cannot read (in another assembly, or registered in place of the one the build read) is
checked when the schema is built, and kept on its own query the same way, with a logged warning.

The same holds for the lens query a model is read through: a host that registers its own `ILensQuery<TModel>` in place
of the one Whizbang registers keeps every lens over that model on its own path, on every engine, with the same logged
warning, since a lens that passes its query through reads through the host's.

## Behavior differences {#behavior-differences}

Each difference is a case the EF Core engine answers wrongly; the SQL engine answers it correctly, and the EF Core
engine still answers as it did.

| Case | EF Core engine | SQL engine |
|------|----------------|------------|
| A key or value filter on a dictionary member | fails: "Property 'Key' is not defined" | finds the rows with a matching entry |
| A filter on the elements of a list of polymorphic members | fails: "could not be translated" | filters the stored elements |

Both engines return a sealed protected member a lens field selects as its value, never the envelope stored in the
row, and both answer `eq` and `in` on an indexed one through its lookup hash.

A member missing from a stored document reads as its declared default on both engines, so a document written before a
member was added answers as if it held the default.

### Requests both engines refuse {#refused-requests}

Some filters have no meaning, and both engines answer them with a GraphQL error rather than an empty result:

| Request | Why it is refused |
|---------|-------------------|
| An ordering compared with `null` (`gt: null`, `gte: null`, `lt: null`, `lte: null` and their negations) | nothing orders against a missing value; use `eq: null` or `neq: null` to test for one |
| `any: null` on a list | `any: true` and `any: false` ask whether the list has elements; `null` asks nothing |
| `any` on the elements of a list whose elements are themselves lists | the inner list has no member to test; filter the inner list's elements with `some`, `all` or `none` |

Before, the SQL engine answered the first two with no rows, where the EF Core engine already refused them.

## Native AOT {#native-aot}

| Engine | Native AOT |
|--------|------------|
| `WhizbangSql` | Designed for it: no LINQ provider, no runtime code generation; generated inputs are declared through typed descriptors. Not yet proven by a native publish of a GraphQL host. |
| `EFCore` | Not ready: Entity Framework Core compiles LINQ queries at run time. |

A lens with a [custom query](#custom-query) runs on the EF Core path on every engine, so it is not native AOT ready.

## Limitations {#limitations}

| Limitation | Engine | Upstream |
|------------|--------|----------|
| Dictionary key and value filters are offered and always fail | EF Core | HotChocolate builds the filter for a list of key/value pairs; no upstream issue is filed for the queryable provider |
| Filters on a list of polymorphic elements always fail | EF Core | Entity Framework Core cannot look into an abstract JSON member: [dotnet/efcore#31250](https://github.com/dotnet/efcore/issues/31250) |
| `char` has no GraphQL type | both, handled by Whizbang | HotChocolate has no built-in scalar for `char`; no upstream issue is filed |
| Subtype members and vector distance are not offered | EF Core | by design: the EF Core engine's schema stays what it was |
| Only PostgreSQL has a dialect | SQL | the dialect seam (`IPerspectiveSqlDialect`) admits others; a test fails when PostgreSQL syntax appears outside it |

## Related

- [GraphQL setup](setup.md)
- [Lens integration](lens-integration.md)
- [WHIZ065](../../operations/diagnostics/whiz065.md), [WHIZ066](../../operations/diagnostics/whiz066.md)

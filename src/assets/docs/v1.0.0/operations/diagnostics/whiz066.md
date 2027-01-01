---
title: 'WHIZ066: GraphQL Lens with a Custom Query Runs Through Entity Framework Core'
pageType: troubleshooting
version: 1.0.0
description: >-
  Warning when a GraphQL lens's implementation adds logic of its own to its Query: the lens keeps reading through it,
  Entity Framework Core's path, on every query engine, so the logic runs but the field is not native AOT ready
category: Diagnostics
severity: Warning
tags:
  - diagnostics
  - graphql
  - lens
  - native-aot
codeReferences:
  - src/Whizbang.Transports.HotChocolate.Generators/GraphQLLensImplementationDiscovery.cs
  - src/Whizbang.Transports.HotChocolate.Generators/GraphQLLensTypeGenerator.cs
  - src/Whizbang.Transports.HotChocolate/Querying/WhizbangLensQueryEngine.cs
testReferences:
  - tests/Whizbang.Generators.Tests/GraphQLLensCustomQueryGeneratorTests.cs
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/WhizbangLensQueryEngineTests.cs
  - tests/Whizbang.Transports.HotChocolate.Postgres.Integration.Tests/Baseline/LensQueryBaselineTests.cs
---

# WHIZ066: GraphQL Lens with a Custom Query Runs Through Entity Framework Core

**Severity**: Warning
**Category**: GraphQL

## Description

Whizbang's [SQL query engine](../../apis/graphql/query-engines.md) reads a lens field's rows through the model's query
source, not through the lens implementation. When an implementation's `Query` is anything other than the model's lens
query passed through (`=> inner.Query`), it may add logic of its own: a `Where`, a call, a query from another type.
Rather than skip that logic, the generator keeps the lens's field on its implementation, Entity Framework Core's path,
on every engine, and reports this warning.

The logic keeps running. The cost: Entity Framework Core compiles the query at run time, so the field is not native
AOT ready, and it does not get the SQL engine's additions (subtype members, vector distance ordering).

An implementation the build cannot read (in another assembly, or one registered in place of the one the build read)
is checked when the schema is built; it is kept on its own query the same way, and the same message is logged.

## Diagnostic Message

```
The GraphQL lens 'products' is implemented by 'Catalog.ProductLens', whose Query is not the model's lens query passed through. The field reads through that implementation, Entity Framework Core's path, on every query engine, so the custom logic keeps running but the field is not native AOT ready. To run it on Whizbang's SQL engine, express the logic as [GraphQLLens(DefaultFilter = "...")] and pass the lens query through.
```

## How to Fix

Express the logic as the lens's default filter, and pass the lens query through:

```csharp{title="Before: logic in the lens's query" description="The Where keeps this lens on Entity Framework Core (WHIZ066)" category="Troubleshooting" difficulty="INTERMEDIATE" tags=["Operations", "Diagnostics", "GraphQL"]}
[GraphQLLens(QueryName = "products")]
public interface IProductLens : ILensQuery<ProductDto>;

public sealed class ProductLens(ILensQuery<ProductDto> inner) : LensOver<ProductDto>(inner), IProductLens {
  public override IQueryable<PerspectiveRow<ProductDto>> Query => base.Query.Where(row => row.Data.DeletedAt == null);
}
```

```csharp{title="After: the same logic as a default filter" description="The lens passes its query through and runs on the SQL engine" category="Troubleshooting" difficulty="INTERMEDIATE" tags=["Operations", "Diagnostics", "GraphQL"]}
[GraphQLLens(QueryName = "products", DefaultFilter = "{ data: { deletedAt: { eq: null } } }")]
public interface IProductLens : ILensQuery<ProductDto>;

public sealed class ProductLens(ILensQuery<ProductDto> inner) : LensOver<ProductDto>(inner), IProductLens;
```

A query that a filter cannot express (a join, a computed value) can stay as it is; suppress the warning for that lens
with `#pragma warning disable WHIZ066` around its interface.

## Related

- [GraphQL query engines: lenses with a custom query](../../apis/graphql/query-engines.md#custom-query)
- [Lens integration: default filter](../../apis/graphql/lens-integration.md#default-filter)

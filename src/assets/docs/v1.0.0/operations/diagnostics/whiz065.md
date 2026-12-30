---
title: 'WHIZ065: GraphQL Lens Default Filter Needs Filtering'
pageType: troubleshooting
version: 1.0.0
description: >-
  Error when a GraphQL lens declares a DefaultFilter while its filtering is turned off, so the default filter has no
  filter argument to be combined with
category: Diagnostics
severity: Error
tags:
  - diagnostics
  - graphql
  - lens
codeReferences:
  - src/Whizbang.Transports.HotChocolate.Generators/GraphQLLensTypeGenerator.cs
  - src/Whizbang.Transports.HotChocolate/Attributes/GraphQLLensAttribute.cs
testReferences:
  - tests/Whizbang.Generators.Tests/GraphQLLensDefaultFilterGeneratorTests.cs
---

# WHIZ065: GraphQL Lens Default Filter Needs Filtering

**Severity**: Error
**Category**: GraphQL

## Description

A lens's [default filter](../../apis/graphql/lens-integration.md#default-filter) is combined with every request's
`where` argument. A lens with `EnableFiltering = false` has no `where` argument, so the default filter would have
nowhere to go. The generator reports the lens and generates no field for it.

## Diagnostic Message

```
The GraphQL lens 'products' declares a DefaultFilter with EnableFiltering = false. The default filter is merged into the lens's filter argument; turn filtering on, or remove the default filter.
```

## How to Fix

Turn filtering on, or remove the default filter.

```csharp{title="A default filter needs filtering" description="EnableFiltering = false and a DefaultFilter together report WHIZ065" category="Troubleshooting" difficulty="BEGINNER" tags=["Operations", "Diagnostics", "GraphQL"]}
[GraphQLLens(QueryName = "products", DefaultFilter = "{ data: { deletedAt: { eq: null } } }")]
public interface IProductCatalogLens : ILensQuery<ProductDto>;
```

## Related

- [Lens integration: default filter](../../apis/graphql/lens-integration.md#default-filter)

---
title: Lens Integration
pageType: concept
verifiedAgainstCommit: 1b31f58d
verifiedDate: 2026-07-16
version: 1.0.0
category: GraphQL
order: 3
description: >-
  The GraphQLLens attribute for marking lens interfaces for GraphQL exposure
  with automatic query generation. Covers attribute properties, GraphQLLensScopes
  options, and configurable filtering, sorting, and paging.
tags: 'graphql, lens, graphql-lens-attribute, scope, query-generation, hotchocolate'
codeReferences:
  - src/Whizbang.Transports.HotChocolate/Attributes/GraphQLLensAttribute.cs
  - src/Whizbang.Transports.HotChocolate/Attributes/GraphQLLensScope.cs
  - src/Whizbang.Transports.HotChocolate.Generators/GraphQLLensTypeGenerator.cs
testReferences:
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/GraphQLLensAttributeTests.cs
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/GraphQLLensScopeTests.cs
lastMaintainedCommit: '01f07906'
---

# Lens Integration

The `[GraphQLLens]` attribute marks lens interfaces for GraphQL exposure, enabling automatic query generation with configurable filtering, sorting, and paging.

## Basic Usage

```csharp{title="Basic Usage" description="Basic Usage" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Basic", "Usage"] tests=["GraphQLLensAttributeTests.QueryName_ShouldBeSettableAsync"]}
[GraphQLLens(QueryName = "orders")]
public interface IOrderLens : ILensQuery<OrderReadModel> { }
```

This generates a GraphQL query field named `orders` with full data operations support.

## Attribute Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `QueryName` | `string?` | Pluralized model name (`OrderReadModel` → `orders`) | GraphQL field name |
| `Scope` | `GraphQLLensScopes` | `None` (uses system default) | Which fields to expose |
| `EnableFiltering` | `bool` | `true` | Enable `where` argument |
| `EnableSorting` | `bool` | `true` | Enable `order` argument |
| `EnablePaging` | `bool` | `true` | Enable Relay-style paging |
| `EnableProjection` | `bool` | `true` | Enable field selection optimization |
| `DefaultPageSize` | `int` | `10` | Default items per page |
| `MaxPageSize` | `int` | `100` | Maximum items per page |
| `DefaultFilter` | `string?` | `null` | A filter literal combined with every request's `where` ([default filter](#default-filter)) |

## Default filter {#default-filter}

`DefaultFilter` is a `where` literal the lens always applies. The field combines it with the request's own filter as
`{ and: [default, request] }`, so a request can narrow the lens's rows but never see past them. It works on both
[query engines](query-engines.md), and it is how a lens restricts its rows without a [custom query](query-engines.md#custom-query).

```csharp{title="A catalog that never shows deleted products" description="The default filter is combined with every request's where" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "GraphQLLens"] tests=["GraphQLLensDefaultFilterGeneratorTests.ADefaultFilter_IsMergedIntoTheFilterArgument_OnBothEnginesAsync"]}
[GraphQLLens(QueryName = "products", DefaultFilter = "{ data: { deletedAt: { eq: null } } }")]
public interface IProductCatalogLens : ILensQuery<ProductDto>;
```

A default filter needs filtering: with `EnableFiltering = false` the build reports
[WHIZ065](../../operations/diagnostics/whiz065.md).

## GraphQLLensScopes {#scope}

Control which parts of `PerspectiveRow<T>` are exposed through the GraphQL schema. The scope determines which nested fields are available for querying.

### The `data` Parameter

When you query a lens-backed GraphQL field, the results are wrapped in `PerspectiveRow<TModel>`, which contains:

- **`data`** - The business model (your perspective's projection)
- **`metadata`** - Event sourcing metadata (eventType, eventId, timestamp, correlationId, causationId)
- **`scope`** - Security/tenancy context (tenantId, userId, organizationId, customerId, allowedPrincipals)
- **System fields** - Infrastructure fields exposed at the top level of each row (id, version, createdAt, updatedAt) when the scope includes `SystemFields`

The `data` field contains your actual business model that the perspective projects. For example, if your perspective projects to `ProductReadModel`, the `data` field will expose `ProductReadModel`'s properties.

### What a lens exposes

Each lens gets its own GraphQL types, named after its query: a lens with `QueryName = "orders"` produces `OrdersRow`, and, when filtering and sorting are enabled, `OrdersRowFilterInput` and `OrdersRowSortInput`. Each type contains only the parts of the row the lens's scope declares:

| Scope flag | Fields on the row type |
|---|---|
| `Data` | `data` |
| `Metadata` | `metadata` |
| `Scope` | `scope` |
| `SystemFields` | `id`, `createdAt`, `updatedAt`, `version` |

The filter and sort inputs follow the same scope, so a client cannot filter or sort on a part the lens does not expose. `WhizbangGraphQLOptions.IncludeMetadataInFilters` and `IncludeScopeInFilters` can narrow them further, removing `metadata` or `scope` from the inputs even when the row exposes them.

How the scope is resolved:

- A lens that leaves `Scope` at `None` uses `WhizbangGraphQLOptions.DefaultScope`, which is `DataOnly` unless you change it.
- If the result is `None`, or contains a value that is not a defined flag, the lens exposes `data` only. A lens never exposes more than it declares.
- Two lenses over the same model each get their own types, so each keeps its own field set.

### Scope Control

Control which parts of `PerspectiveRow<T>` are exposed:

```csharp{title="Scope Control" description="Control which parts of PerspectiveRow<T> are exposed:" category="API" difficulty="INTERMEDIATE" tags=["Apis", "Graphql", "Scope", "Control"] tests=["GraphQLLensScopeTests.Default_ShouldBeZeroAsync", "GraphQLLensScopeTests.Data_ShouldBeBitFlagAsync", "GraphQLLensScopeTests.Metadata_ShouldBeBitFlagAsync", "GraphQLLensScopeTests.Scope_ShouldBeBitFlagAsync", "GraphQLLensScopeTests.SystemFields_ShouldBeBitFlagAsync", "GraphQLLensScopeTests.DataOnly_ShouldEqualDataAsync", "GraphQLLensScopeTests.NoData_ShouldBeMetadataPlusScopePlusSystemFieldsAsync", "GraphQLLensScopeTests.All_ShouldIncludeAllComponentsAsync", "GraphQLLensScopeTests.FlagsAttribute_ShouldBeAppliedAsync", "GraphQLLensScopeTests.AllValues_ShouldBePowersOfTwoOrZeroAsync"]}
[Flags]
public enum GraphQLLensScopes {
    None = 0,              // Use system default (WhizbangGraphQLOptions.DefaultScope)
    Data = 1 << 0,         // TModel properties
    Metadata = 1 << 1,     // EventType, EventId, Timestamp, CorrelationId, CausationId
    Scope = 1 << 2,        // TenantId, UserId, OrganizationId, CustomerId, AllowedPrincipals
    SystemFields = 1 << 3, // Id, CreatedAt, UpdatedAt, Version

    // Presets
    DataOnly = Data,
    NoData = Metadata | Scope | SystemFields,
    All = Data | Metadata | Scope | SystemFields
}
```

## Configuration Examples

### Data Only (Default)

Expose only the business data:

```csharp{title="Data Only (Default)" description="Expose only the business data:" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Data", "Only"] tests=["GraphQLLensAttributeTests.Scope_ShouldBeSettableToDataOnlyAsync", "GraphQLLensAttributeTests.QueryName_ShouldBeSettableAsync", "GraphQLLensScopeTests.DataOnly_ShouldEqualDataAsync"]}
[GraphQLLens(QueryName = "products", Scope = GraphQLLensScopes.DataOnly)]
public interface IProductLens : ILensQuery<ProductReadModel> { }
```

```graphql{title="" description="" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
{
  products {
    nodes {
      data {
        name
        price
        category
      }
    }
  }
}
```

### With Metadata

Include event sourcing metadata:

```csharp{title="With Metadata" description="Include event sourcing metadata:" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Metadata"] tests=["GraphQLLensAttributeTests.Scope_ShouldBeSettableToComposedFlagsAsync", "GraphQLLensAttributeTests.QueryName_ShouldBeSettableAsync"]}
[GraphQLLens(
    QueryName = "auditLog",
    Scope = GraphQLLensScopes.Data | GraphQLLensScopes.Metadata | GraphQLLensScopes.SystemFields)]
public interface IAuditLens : ILensQuery<AuditReadModel> { }
```

```graphql{title="" description="" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
{
  auditLog {
    nodes {
      id
      version
      data {
        action
        description
      }
      metadata {
        eventType
        correlationId
        timestamp
      }
    }
  }
}
```

### Full Row (Admin View)

Expose everything including scope data:

```csharp{title="Full Row (Admin View)" description="Expose everything including scope data:" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Full", "Row"] tests=["GraphQLLensAttributeTests.Scope_ShouldBeSettableToAllAsync", "GraphQLLensAttributeTests.QueryName_ShouldBeSettableAsync", "GraphQLLensScopeTests.All_ShouldIncludeAllComponentsAsync"]}
[GraphQLLens(QueryName = "adminOrders", Scope = GraphQLLensScopes.All)]
public interface IAdminOrderLens : ILensQuery<OrderReadModel> { }
```

```graphql{title="" description="" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
{
  adminOrders {
    nodes {
      id
      version
      createdAt
      updatedAt
      data {
        customerName
        status
      }
      metadata {
        eventType
        correlationId
      }
      scope {
        tenantId
        userId
      }
    }
  }
}
```

### Filter-Only (No Paging)

Disable paging for simple lists:

```csharp{title="Filter-Only (No Paging)" description="Disable paging for simple lists:" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Filter-Only", "Paging"] tests=["GraphQLLensAttributeTests.EnablePaging_ShouldBeSettableAsync", "GraphQLLensAttributeTests.EnableSorting_ShouldBeSettableAsync", "GraphQLLensAttributeTests.QueryName_ShouldBeSettableAsync"]}
[GraphQLLens(
    QueryName = "statuses",
    EnablePaging = false,
    EnableSorting = false)]
public interface IStatusLens : ILensQuery<StatusReadModel> { }
```

```graphql{title="" description="" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
{
  statuses(where: { data: { isActive: { eq: true } } }) {
    id
    data {
      name
      isActive
    }
  }
}
```

### Custom Page Sizes

Configure paging limits:

```csharp{title="Custom Page Sizes" description="Configure paging limits:" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Custom", "Page"] tests=["GraphQLLensAttributeTests.DefaultPageSize_ShouldBeSettableAsync", "GraphQLLensAttributeTests.MaxPageSize_ShouldBeSettableAsync", "GraphQLLensAttributeTests.QueryName_ShouldBeSettableAsync"]}
[GraphQLLens(
    QueryName = "transactions",
    DefaultPageSize = 50,
    MaxPageSize = 500)]
public interface ITransactionLens : ILensQuery<TransactionReadModel> { }
```

## Generated Schema

For a lens like:

```csharp{title="Generated Schema" description="For a lens like:" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Generated", "Schema"] tests=["GraphQLLensAttributeTests.QueryName_ShouldBeSettableAsync"]}
[GraphQLLens(QueryName = "orders")]
public interface IOrderLens : ILensQuery<OrderReadModel> { }

public record OrderReadModel {
    public string CustomerName { get; init; }
    public string Status { get; init; }
    public decimal TotalAmount { get; init; }
}
```

The lens leaves `Scope` at `None`, so it uses the default scope (`DataOnly`). The generated GraphQL schema includes:

```graphql{title="type Query" description="type Query" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
type Query {
  orders(
    where: OrdersRowFilterInput
    order: [OrdersRowSortInput!]
    first: Int
    after: String
    last: Int
    before: String
  ): OrdersConnection
}

type OrdersConnection {
  nodes: [OrdersRow!]
  edges: [OrdersEdge!]
  pageInfo: PageInfo!
  # totalCount is only added when the resolver uses
  # [UsePaging(IncludeTotalCount = true)] - not enabled by the generated resolvers
}

# Only the parts the lens's scope declares. With DataOnly, that is data.
type OrdersRow {
  data: OrderReadModel!
}

type OrderReadModel {
  customerName: String!
  status: String!
  totalAmount: Decimal!
}

input OrdersRowFilterInput {
  and: [OrdersRowFilterInput!]
  or: [OrdersRowFilterInput!]
  data: OrderReadModelFilterInput
}
```

With `Scope = GraphQLLensScopes.All`, `OrdersRow` (and its filter and sort inputs, subject to `IncludeMetadataInFilters` and `IncludeScopeInFilters`) would also carry `metadata`, `scope`, `id`, `createdAt`, `updatedAt` and `version`.

## Multiple Lenses for Same Model

You can create multiple lenses for the same model with different configurations:

```csharp{title="Multiple Lenses for Same Model" description="You can create multiple lenses for the same model with different configurations:" category="API" difficulty="INTERMEDIATE" tags=["Apis", "Graphql", "Multiple", "Lenses"] tests=["GraphQLLensAttributeTests.Scope_ShouldBeSettableToDataOnlyAsync", "GraphQLLensAttributeTests.Scope_ShouldBeSettableToAllAsync", "GraphQLLensAttributeTests.Scope_ShouldBeSettableToComposedFlagsAsync", "GraphQLLensAttributeTests.EnableFiltering_ShouldBeSettableAsync", "GraphQLLensAttributeTests.QueryName_ShouldBeSettableAsync"]}
// Public API - data only
[GraphQLLens(QueryName = "orders", Scope = GraphQLLensScopes.DataOnly)]
public interface IOrderLens : ILensQuery<OrderReadModel> { }

// Admin API - full access
[GraphQLLens(QueryName = "adminOrders", Scope = GraphQLLensScopes.All)]
public interface IAdminOrderLens : ILensQuery<OrderReadModel> { }

// Audit API - metadata focus
[GraphQLLens(
    QueryName = "orderAudit",
    Scope = GraphQLLensScopes.Metadata | GraphQLLensScopes.SystemFields,
    EnableFiltering = false)]
public interface IOrderAuditLens : ILensQuery<OrderReadModel> { }
```

Each lens gets its own types (`OrdersRow`, `AdminOrdersRow`, `OrderAuditRow`), so the public API exposes only `data` while the admin and audit lenses expose what they declare.

## Next Steps

- [Filtering](filtering.md) - Query filtering syntax
- [Sorting](sorting.md) - Sort operations
- [Scoping](scoping.md) - Multi-tenancy filtering

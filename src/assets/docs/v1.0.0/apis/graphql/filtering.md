---
title: GraphQL Filtering
pageType: concept
verifiedAgainstCommit: 78e39d1fa
verifiedDate: 2026-12-01
version: 1.0.0
category: GraphQL
order: 4
description: >-
  HotChocolate filtering capabilities for PerspectiveRow data using standard
  where arguments. Covers string, numeric, date, boolean, and composite filter
  operators with JSONB-aware querying.
tags: 'graphql, filtering, where, hotchocolate, operators, query'
codeReferences:
  - src/Whizbang.Transports.HotChocolate/Conventions/WhizbangFilterConvention.cs
  - src/Whizbang.Transports.HotChocolate/Types/WhizbangIdFilterTypeInterceptor.cs
  - src/Whizbang.Transports.HotChocolate/Types/WhizbangIdOperationFilterInputType.cs
  - src/Whizbang.Transports.HotChocolate/Types/WhizbangIdFilterHandler.cs
testReferences:
  - tests/Whizbang.Transports.HotChocolate.Tests/Unit/FilterConventionTests.cs
  - tests/Whizbang.Transports.HotChocolate.Integration.Tests/QueryExecutionTests.cs
  - tests/Whizbang.Transports.HotChocolate.Ids.Tests/Unit/WhizbangIdFilteringTests.cs
  - tests/Whizbang.Transports.HotChocolate.Ids.Tests/Unit/WhizbangIdFilterTranslationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/GraphQLWhizbangIdFilterIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/GraphQLWhizbangIdFilterIndexTests.cs
  - tests/Whizbang.Transports.HotChocolate.Ids.Tests/Unit/WhizbangIdFilterHandlerTests.cs
lastMaintainedCommit: '78e39d1fa'
---

# GraphQL Filtering

Whizbang's HotChocolate integration provides powerful filtering capabilities for `PerspectiveRow<T>` data using the standard HotChocolate filtering syntax.

## Basic Filtering

Filter on data properties using the `where` argument:

```graphql{title="" description="" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
{
  orders(where: { data: { status: { eq: "Completed" } } }) {
    nodes {
      data {
        customerName
        status
      }
    }
  }
}
```

## Filter Operators

### String Operators

```graphql{title="# Exact match" description="# Exact match" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
# Exact match
where: { data: { customerName: { eq: "Alice" } } }

# Not equal
where: { data: { customerName: { neq: "Bob" } } }

# Contains
where: { data: { customerName: { contains: "Corp" } } }

# Starts with
where: { data: { customerName: { startsWith: "Acme" } } }

# Ends with
where: { data: { customerName: { endsWith: "Inc" } } }

# In list
where: { data: { status: { in: ["Pending", "Processing"] } } }

# Not in list
where: { data: { status: { nin: ["Cancelled", "Refunded"] } } }
```

### Numeric Operators

```graphql{title="# Equal" description="# Equal" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
# Equal
where: { data: { totalAmount: { eq: 100.00 } } }

# Greater than
where: { data: { totalAmount: { gt: 50.00 } } }

# Greater than or equal
where: { data: { totalAmount: { gte: 100.00 } } }

# Less than
where: { data: { totalAmount: { lt: 1000.00 } } }

# Less than or equal
where: { data: { totalAmount: { lte: 500.00 } } }

# Range (between)
where: {
  and: [
    { data: { totalAmount: { gte: 100.00 } } }
    { data: { totalAmount: { lte: 500.00 } } }
  ]
}
```

### Date/Time Operators

```graphql{title="# Exact date" description="# Exact date" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
# Exact date
where: { data: { createdAt: { eq: "2024-01-15T00:00:00Z" } } }

# After date
where: { data: { createdAt: { gt: "2024-01-01T00:00:00Z" } } }

# Before date
where: { data: { createdAt: { lt: "2024-12-31T23:59:59Z" } } }

# Date range
where: {
  and: [
    { data: { createdAt: { gte: "2024-01-01T00:00:00Z" } } }
    { data: { createdAt: { lt: "2024-02-01T00:00:00Z" } } }
  ]
}
```

### Boolean Operators

```graphql{title="where:  data:  isActive:  eq: true } } }" description="where:  data:  isActive:  eq: true } } }" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
where: { data: { isActive: { eq: true } } }
where: { data: { isDeleted: { eq: false } } }
```

### Null Checks

```graphql{title="# Is null" description="# Is null" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
# Is null
where: { data: { deletedAt: { eq: null } } }

# Is not null
where: { data: { deletedAt: { neq: null } } }
```

### Strong ID Operators {#strong-ids}

A [`[WhizbangId]`](../../fundamentals/identity/whizbang-ids) field filters on the id itself, with `eq`, `neq`, `in`
and `nin` {verified: WhizbangIdFilteringTests.Eq_KeepsTheRowWithThatIdAsync, WhizbangIdFilteringTests.Neq_DropsTheRowWithThatIdAsync, WhizbangIdFilteringTests.In_KeepsTheRowsWithThoseIdsAsync, WhizbangIdFilteringTests.Nin_DropsTheRowsWithThoseIdsAsync}:

```graphql{title="Strong ID filters" description="Filtering a lens on a strong id in its document" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "WhizbangId"] tests=["WhizbangIdFilteringTests.LensRow_FiltersOnTheIdInItsDocumentAsync", "WhizbangIdFilteringTests.In_KeepsTheRowsWithThoseIdsAsync"]}
# One id
where: { data: { orderId: { eq: "019a5f2e-8c41-7b3a-9d2e-4f6a1b2c3d4e" } } }

# Any of several
where: { data: { orderId: { in: ["019a5f2e-8c41-7b3a-9d2e-4f6a1b2c3d4e", "019a5f2e-9d52-7c4b-8e3f-5a7b2c3d4e5f"] } } }

# An optional id that is not set
where: { data: { parentId: { eq: null } } }
```

Each id has its own filter input, named after it, whose operands are the id's scalar {verified: WhizbangIdFilteringTests.Schema_FiltersAnIdWithAnOperationInputOverItsScalarAsync}:

```graphql{title="Strong ID filter input" description="The filter input of an OrderId" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "WhizbangId"] tests=["WhizbangIdFilteringTests.Schema_FiltersAnIdWithAnOperationInputOverItsScalarAsync"]}
input OrderIdOperationFilterInput {
  eq: OrderId
  neq: OrderId
  in: [OrderId!]
  nin: [OrderId!]
}
```

- A filter value is checked the way an argument is: a value that is not a UUID, or a Guid the id refuses, is a
  GraphQL error with the code `WHIZBANG_INVALID_ID` and the reason {verified: WhizbangIdFilteringTests.Eq_WithAGuidTheIdRefuses_IsTheIdsErrorAsync, WhizbangIdFilteringTests.In_WithAValueThatIsNotAUuid_IsTheIdsErrorAsync}.
- Entity Framework Core translates each operation to SQL both for an id in a perspective document and for an id
  column with a value converter {verified: WhizbangIdFilterTranslationTests.LensRow_Eq_ComparesTheIdInTheDocumentAsAUuidInSqlAsync, WhizbangIdFilterTranslationTests.Column_EqAndIn_GoThroughTheValueConverterAsync, GraphQLWhizbangIdFilterIntegrationTests.Eq_FindsTheRowWithThatIdInSqlAsync}.
  The filter compares the id with an id everywhere. In a document the id is stored as its UUID string, or, in a row
  the stored-form rewrite has not reached yet, as the object `{"Value": "..."}`
  ([Ids in a perspective document](../../fundamentals/identity/whizbang-ids#stored-form)), so the comparison casts
  either form to uuid: `CAST(CASE WHEN data ->> 'OrderId' LIKE '{%' THEN jsonb_extract_path_text(CAST(data ->> 'OrderId'
  AS jsonb), 'Value') ELSE data ->> 'OrderId' END AS uuid) = @p`. On a column it goes through the column's converter.
- An id in a document cannot carry an index of its own (`[Indexed]` on one reports WHIZ303). To index lookups by
  it, declare `[PerspectiveQueries(MatchOnAnyField = true)]` on the model: `eq` and `in` then compile to
  two containment tests, one per stored form (`data @> '{"OrderId": "..."}' OR data @> '{"OrderId": {"Value": "..."}}'`),
  both of which the whole-document index answers {verified: GraphQLWhizbangIdFilterIndexTests.Eq_IsAnsweredByTheDocumentIndexAsync, GraphQLWhizbangIdFilterIndexTests.In_IsAnsweredByTheDocumentIndexAsync, GraphQLWhizbangIdFilterIndexTests.EqAndIn_FindARowStillInTheObjectForm_ThroughTheDocumentIndexAsync}.
  `neq` and `nin` read every row, as a negation does for any field.
- `in` and `nin` become one comparison per id joined with `OR` (or `AND` for `nin`) as a balanced tree, so a list
  of thousands of ids still translates {verified: GraphQLWhizbangIdFilterIntegrationTests.InAndNin_WithThousandsOfIds_AnswerTheRequestAsync, WhizbangIdFilterHandlerTests.AnyOf_NestsTheComparisonsAsABalancedTreeAsync}.
  Each id is still one comparison for the database to evaluate, so keep the lists short.
- `AddWhizbangLenses()` turns this on, and so does `AddWhizbangIds()` on an executor without lenses. Sorting orders
  by the id itself, `order: { id: DESC }` {verified: WhizbangIdFilteringTests.Row_WithAnId_SortsByTheIdAsync}.

## Logical Operators

### AND (Implicit)

Multiple conditions at the same level are AND'd together:

```graphql{title="" description="" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
{
  orders(where: {
    data: {
      status: { eq: "Completed" }
      totalAmount: { gte: 100.00 }
    }
  }) {
    nodes { ... }
  }
}
```

### AND (Explicit)

```graphql{title="" description="" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
{
  orders(where: {
    and: [
      { data: { status: { eq: "Completed" } } }
      { data: { totalAmount: { gte: 100.00 } } }
      { data: { customerName: { contains: "Corp" } } }
    ]
  }) {
    nodes { ... }
  }
}
```

### OR

```graphql{title="" description="" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
{
  orders(where: {
    or: [
      { data: { status: { eq: "Completed" } } }
      { data: { status: { eq: "Shipped" } } }
    ]
  }) {
    nodes { ... }
  }
}
```

### Complex Combinations

```graphql{title="" description="" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
{
  orders(where: {
    and: [
      { data: { totalAmount: { gte: 100.00 } } }
      {
        or: [
          { data: { status: { eq: "Completed" } } }
          { data: { status: { eq: "Shipped" } } }
        ]
      }
    ]
  }) {
    nodes { ... }
  }
}
```

## Filtering on System Fields

Filter on `PerspectiveRow` system fields:

```graphql{title="# By ID" description="# By ID" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
# By ID
{
  orders(where: { id: { eq: "550e8400-e29b-41d4-a716-446655440000" } }) {
    nodes { ... }
  }
}

# By version
{
  orders(where: { version: { gte: 2 } }) {
    nodes { ... }
  }
}

# By creation date
{
  orders(where: { createdAt: { gte: "2024-01-01T00:00:00Z" } }) {
    nodes { ... }
  }
}
```

## Filtering on Metadata

When metadata is exposed (scope includes `Metadata`):

```graphql{title="" description="" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
{
  orders(where: {
    metadata: {
      eventType: { eq: "OrderCreated" }
    }
  }) {
    nodes {
      metadata {
        eventType
        correlationId
      }
    }
  }
}
```

## Filtering on Scope

When scope is exposed (scope includes `Scope`):

```graphql{title="" description="" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
{
  adminOrders(where: {
    scope: {
      tenantId: { eq: "tenant-123" }
    }
  }) {
    nodes {
      scope {
        tenantId
        userId
      }
    }
  }
}
```

## Filtering with Variables

Use GraphQL variables for dynamic filtering:

```graphql{title="query GetOrders($status: String!, $minAmount: Decimal!)" description="query GetOrders($status: String!, $minAmount: Decimal!)" category="Apis" difficulty="BEGINNER" tags=["Apis", "Graphql", "GRAPHQL"]}
query GetOrders($status: String!, $minAmount: Decimal!) {
  orders(where: {
    and: [
      { data: { status: { eq: $status } } }
      { data: { totalAmount: { gte: $minAmount } } }
    ]
  }) {
    nodes {
      data {
        customerName
        status
        totalAmount
      }
    }
  }
}
```

Variables:
```json{title="Filtering with Variables" description="Filtering with Variables" category="API" difficulty="BEGINNER" tags=["Apis", "Graphql", "Filtering", "Variables"]}
{
  "status": "Completed",
  "minAmount": 100.00
}
```

## Protected Fields

A model property marked `[FieldPermission]` is left out of the filter and sort input types, since filtering or sorting by it would reveal the value it protects. See [Column-Level Security](../../fundamentals/security/security.md#column-level-security).

## Performance Considerations

1. **Index your filter columns** - Ensure database indexes exist for commonly filtered fields
2. **Avoid wide OR clauses** - Multiple OR conditions can prevent index usage
3. **Use paging** - Always combine filtering with paging for large datasets
4. **Project only needed fields** - GraphQL projection optimizes the SQL query

## Next Steps

- [Sorting](sorting.md) - Sort operations
- [Scoping](scoping.md) - Automatic tenant filtering

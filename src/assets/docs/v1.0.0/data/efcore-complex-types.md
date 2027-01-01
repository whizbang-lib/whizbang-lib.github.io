---
title: EF Core Complex Types
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Data Access
order: 3
description: >-
  EF Core ComplexProperty().ToJson() for perspective data, metadata, and
  scope - the generated ConfigureWhizbang() configuration, the concrete store
  and scope-aware lens query, in-place updates, and index corruption prevention
tags: >-
  ef-core, complex-types, json, jsonb, perspectives, metadata, scope,
  in-place-updates, complexproperty, source-generator, perspective-store,
  lens-query, tenant-scope
codeReferences:
  - src/Whizbang.Data.EFCore.Postgres/EFCorePostgresPerspectiveStore.cs
  - src/Whizbang.Data.EFCore.Postgres/EFCorePostgresLensQuery.cs
  - src/Whizbang.Data.EFCore.Postgres/BaseUpsertStrategy.cs
  - src/Whizbang.Data.EFCore.Postgres.Generators/EFCorePerspectiveConfigurationGenerator.cs
  - src/Whizbang.Data.EFCore.Postgres.Generators/Templates/EFCoreConfigurationTemplate.cs
  - src/Whizbang.Data.EFCore.Postgres.Generators/Templates/Snippets/EFCoreSnippets.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveStore.cs
  - src/Whizbang.Core/Lenses/ILensQuery.cs
  - src/Whizbang.Core/Lenses/PerspectiveRow.cs
  - src/Whizbang.Core/Lenses/PerspectiveMetadata.cs
  - src/Whizbang.Core/Lenses/PerspectiveScope.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OrderPerspectiveTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EFCorePostgresPerspectiveStoreTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EFCorePostgresLensQueryTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/BaseUpsertStrategyInPlaceUpdateTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRowSettableMembersTests.cs
lastMaintainedCommit: 'a6a498c01'
---

# EF Core Complex Types

Whizbang perspective rows store three JSON columns: `data` (the read model), `metadata` (event information), and `scope` (multi-tenancy/security). EF Core's `ComplexProperty().ToJson()` (EF Core 10 on `net10.0`, EF Core 11 on `net11.0`; see [EF Core version](efcore-integration#efcore-version)) maps these columns with full LINQ query support, but requires careful handling to avoid tracking index corruption.

## PerspectiveRow Structure

Every perspective table follows the same schema:

```csharp{title="PerspectiveRow" description="Generic perspective row with JSON columns; every member is settable and none is required" category="Architecture" difficulty="BEGINNER" tags=["Data", "EF Core", "PerspectiveRow"] tests=["PerspectiveRowSettableMembersTests.EveryMember_HasAPublicSetter_ThatIsNotInitOnlyAsync", "PerspectiveRowSettableMembersTests.NoMember_IsRequiredAsync"]}
public class PerspectiveRow<TModel> where TModel : class {
  public Guid Id { get; set; }
  public TModel Data { get; set; } = null!;
  public PerspectiveMetadata Metadata { get; set; } = null!;
  public PerspectiveScope Scope { get; set; } = null!;
  public DateTime CreatedAt { get; set; }
  public DateTime UpdatedAt { get; set; }
  public int Version { get; set; }

  // Soft delete: DeletedId reads and writes the row's deleted_id key, a mapped field
  public Guid? DeletedId { get; set; }
  public DateTimeOffset? DeletedAt { get; set; }
  public bool IsDeleted => DeletedId.HasValue;
}
```

Every member is `{ get; set; }` and none is `required`, so EF Core's query precompiler can assign each one after it
builds the row in a native AOT build ([Native AOT: models and queries](../operations/deployment/native-aot-models-and-queries#perspective-row)).

## ComplexProperty().ToJson() Configuration

Map the JSON columns in your `DbContext`:

```csharp{title="ComplexProperty ToJson Configuration" description="Configure ComplexProperty().ToJson() for perspective columns" category="Configuration" difficulty="INTERMEDIATE" tags=["Data", "EF Core", "ComplexProperty", "ToJson"] unverified="illustrative hand-written OnModelCreating mapping; production uses the generated ConfigureWhizbang() config and the unit tests use InMemory OwnsOne, so no direct test"}
protected override void OnModelCreating(ModelBuilder modelBuilder) {
  modelBuilder.Entity<PerspectiveRow<OrderModel>>(entity => {
    entity.ToTable("wh_per_order");
    entity.HasKey(e => e.Id);

    // Data column - OwnsOne for the read model
    entity.OwnsOne(e => e.Data, data => data.ToJson("data"));

    // Metadata and Scope - ComplexProperty for full LINQ support
    entity.ComplexProperty(e => e.Metadata, m => m.ToJson("metadata"));
    entity.ComplexProperty(e => e.Scope, s => s.ToJson("scope"));
  });
}
```

This enables full server-side LINQ queries against all three JSON columns:

```csharp{title="LINQ Queries on JSON Columns" description="Query across data, metadata, and scope JSON columns" category="Usage" difficulty="INTERMEDIATE" tags=["Data", "EF Core", "LINQ", "JSON"] tests=["EFCorePostgresLensQueryTests.Query_CanFilterByDataFields_ReturnsMatchingRowsAsync", "EFCorePostgresLensQueryTests.Query_CanFilterByMetadataFields_ReturnsMatchingRowsAsync", "EFCorePostgresLensQueryTests.Query_CanFilterByScopeFields_ReturnsMatchingRowsAsync"]}
// Filter by data fields
var highValueOrders = await context.Set<PerspectiveRow<OrderModel>>()
    .Where(r => r.Data.Amount > 1000)
    .ToListAsync();

// Filter by metadata
var recentEvents = await context.Set<PerspectiveRow<OrderModel>>()
    .Where(r => r.Metadata.Timestamp > DateTime.UtcNow.AddDays(-7))
    .ToListAsync();

// Filter by scope
var tenantOrders = await context.Set<PerspectiveRow<OrderModel>>()
    .Where(r => r.Scope.TenantId == "tenant-123")
    .ToListAsync();

// Query scope extensions
var usWestOrders = await context.Set<PerspectiveRow<OrderModel>>()
    .Where(r => r.Scope.Extensions.Any(e => e.Key == "region" && e.Value == "us-west"))
    .ToListAsync();
```

## Generated Configuration

You rarely write the mapping above by hand. The `EFCorePerspectiveConfigurationGenerator` source generator scans the compilation for `IPerspectiveFor<TModel>` (and `IPerspectiveWithActionsFor<TModel>`) implementations, infers each `TModel` from the interface's first type argument, and emits a `ConfigureWhizbang()` extension method on the static `WhizbangModelBuilderExtensions` class in the `Whizbang.Data.EFCore.Postgres.Generated` namespace. One call from `OnModelCreating` configures every discovered perspective plus the inbox/outbox/event-store/service-instance infrastructure entities:

```csharp{title="Call the generated ConfigureWhizbang() extension" description="A single OnModelCreating call configures every discovered perspective and the infrastructure tables" category="Configuration" difficulty="BEGINNER" tags=["EF Core", "Source Generator", "ConfigureWhizbang", "DbContext"] unverified="generated ConfigureWhizbang() DbContext wiring; exercised by source-generator/integration tests, not the perspective unit tests"}
public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options) {
  protected override void OnModelCreating(ModelBuilder modelBuilder) {
    // Generated into Whizbang.Data.EFCore.Postgres.Generated.WhizbangModelBuilderExtensions
    modelBuilder.ConfigureWhizbang();
  }
}
```

For each discovered perspective the generator emits a `PerspectiveRow<TModel>` configuration mapped onto a `wh_per_<snake_case_model_name>` table. Unlike the hand-written example above, the generated version maps all three JSON columns — including `Data` — with `ComplexProperty().ToJson()`, and configures `Scope.Extensions` as a JSON collection under the property name `ex`:

```csharp{title="Generated per-perspective mapping" description="What EFCorePerspectiveConfigurationGenerator emits for each PerspectiveRow<TModel>" category="Configuration" difficulty="INTERMEDIATE" tags=["EF Core", "ComplexProperty", "ToJson", "Generated"] unverified="generated source-generator output (per-perspective ComplexProperty mapping); verified by generator/schema tests, not the perspective unit tests"}
// Table name: wh_per_<snake_case_model_name>. OrderReadModel -> wh_per_order;
// the ReadModel/Model/Projection/Dto/View suffixes are stripped by default.
modelBuilder.Entity<PerspectiveRow<OrderModel>>(entity => {
  entity.ToTable("wh_per_order");
  entity.HasKey(e => e.Id);
  entity.Property(e => e.Id).HasColumnName("id");

  // All three JSON columns use ComplexProperty().ToJson()
  entity.ComplexProperty(e => e.Data, d => d.ToJson("data"));
  entity.ComplexProperty(e => e.Metadata, m => m.ToJson("metadata"));
  entity.ComplexProperty(e => e.Scope, s => {
    s.ToJson("scope");
    s.ComplexCollection(p => p.Extensions, ex => ex.HasJsonPropertyName("ex"));
  });

  entity.Property(e => e.CreatedAt).HasColumnName("created_at").IsRequired();
  entity.Property(e => e.UpdatedAt).HasColumnName("updated_at").IsRequired();
  entity.Property(e => e.Version).HasColumnName("version").IsRequired();

  entity.HasIndex(e => e.CreatedAt);
  // GIN indexes on the JSONB columns are emitted as SQL by the schema generator -
  // EF Core can't place HasIndex on a ComplexProperty (dotnet/efcore#28605).
});
```

A renamed nested member such as `Extensions` (stored as `ex`) is read and queried under its declared name only from EF Core Relational 10.0.16 on the EF Core 10 line, which the package references for that reason; on the EF Core 11 line the package pins Relational 11.0.1, and the same renamed-member tests run there; see [EF Core version](efcore-integration#efcore-version).

A context mapped by hand gets the same `ex` key without configuring it: the options extension (`UseWhizbangFunctions()`)
gives every nested object and collection in a perspective document its `[JsonPropertyName]`, and a member the two
writers of a document still name differently is aligned. See [Document Keys](../fundamentals/perspectives/document-keys.md).

Models whose read model uses abstract or `[JsonPolymorphic]` types are configured differently: the generator maps `Data`/`Metadata`/`Scope` with `Property().HasColumnType("jsonb")` (so `System.Text.Json` polymorphic serialization can handle the type hierarchy) and adds GIN indexes on the `Data` and `Scope` columns, instead of using `ComplexProperty().ToJson()`.

## Reading and Writing Through the Store

Application code rarely touches `PerspectiveRow<TModel>` directly. Two concrete types wrap the `DbContext`:

- **`EFCorePostgresPerspectiveStore<TModel>`** implements `IPerspectiveStore<TModel>` (write side). `UpsertAsync(Guid streamId, TModel model, ...)` inserts or updates the row keyed by stream id, incrementing `Version` and stamping `UpdatedAt`; overloads accept a `PerspectiveScope`, a `forceUpdateScope` flag, and explicit `PerspectiveMetadata`. It also exposes `GetByStreamIdAsync(Guid)`, `FlushAsync()` (forces `SaveChangesAsync`, used by the `PostPerspectiveInline` stage so data is queryable before receptors fire), `PurgeAsync(Guid)` (uses `ExecuteDeleteAsync` on relational providers to sidestep the EF Core/Npgsql JSON change-tracker delete bug), and partition-key and physical-field variants. Every write delegates to a pluggable `IDbUpsertStrategy` (default `PostgresUpsertStrategy`) — see [In-Place Updates](#in-place-updates) for how that strategy avoids tracking-index corruption.

- **`EFCorePostgresLensQuery<TModel>`** implements `ILensQuery<TModel>` (read side) and is scope-aware. `DefaultScope`, `Scope(QueryScope)`, and `ScopeOverride(...)` return access that applies tenant/organization/customer/user/principal filters drawn from the ambient `IScopeContext`; the default scope is `QueryScope.Tenant`, so a plain read is tenant-isolated. The bare `Query` property and `GetByIdAsync(Guid)` are `[Obsolete]` in favor of the fluent scope API.

```csharp{title="Store write and scope-aware read" description="Upsert through the perspective store and read through the scope-aware lens query" category="Lenses" difficulty="INTERMEDIATE" tags=["EF Core", "PerspectiveStore", "LensQuery", "Tenant Scope"] tests=["EFCorePostgresPerspectiveStoreTests.UpsertAsync_WhenRecordDoesNotExist_CreatesNewRecordAsync", "EFCorePostgresPerspectiveStoreTests.GetByStreamIdAsync_WhenRecordExists_ReturnsModelAsync", "EFCorePostgresLensQueryTests.GetByIdAsync_WhenModelExists_ReturnsModelAsync", "EFCorePostgresLensQueryTests.Query_SupportsComplexLinqOperations_WithOrderByAndSkipTakeAsync"]}
// Write side - EFCorePostgresPerspectiveStore<TModel> : IPerspectiveStore<TModel>
await store.UpsertAsync(streamId, orderModel, cancellationToken);
var current = await store.GetByStreamIdAsync(streamId, cancellationToken);

// Read side - EFCorePostgresLensQuery<TModel> : ILensQuery<TModel>
// DefaultScope applies the QueryScope.Tenant filter from the ambient IScopeContext.
var order = await lens.DefaultScope.GetByIdAsync(streamId, cancellationToken);

var recent = await lens.DefaultScope.Query
    .OrderByDescending(r => r.CreatedAt)
    .Take(10)
    .Select(r => r.Data)
    .ToListAsync(cancellationToken);
```

The DI registration is generated alongside the mapping: `IPerspectiveStore<TModel>` is registered **scoped**, while `ILensQuery<TModel>` is registered **transient** (wrapped in `FactoryOwnedLensQuery` over a pooled `DbContext` factory) so HotChocolate's parallel field resolvers each get their own context and never share one `DbContext` across concurrent queries.

## Type Design Rules

EF Core's `ComplexProperty().ToJson()` has specific requirements for mapped types:

### Use Classes, Not Records

Records have generated copy-constructors that can cause `NullReferenceException` during EF Core query materialization. Both `PerspectiveMetadata` and `PerspectiveScope` are classes:

```csharp{title="Class Design for ComplexProperty" description="Classes with parameterless constructors for EF Core compatibility" category="Architecture" difficulty="INTERMEDIATE" tags=["Data", "EF Core", "ComplexProperty", "Design"] unverified="design guidance (class vs record for ComplexProperty); the commented WRONG record is a counter-example"}
// CORRECT: class with parameterless constructor
public class PerspectiveMetadata {
  public PerspectiveMetadata() { }

  public string EventType { get; set; } = string.Empty;
  public string EventId { get; set; } = string.Empty;
  public DateTime Timestamp { get; set; }
  public string? CorrelationId { get; set; }
  public string? CausationId { get; set; }
  public long? CommitSequence { get; set; }
}

// WRONG: record with copy-constructor causes NullReferenceException
// public record PerspectiveMetadata(string EventType, ...);
```

### Use List, Not Dictionary

A dictionary on a **perspective model** needs none of this: the framework stores it as an array of key/value objects and maps it for you. See [Dictionary Members](../fundamentals/perspectives/dictionary-members.md).

EF Core does NOT support `Dictionary<TKey, TValue>` with `ToJson()` ([GitHub #29825](https://github.com/dotnet/efcore/issues/29825)). In a type you map yourself, use `List<T>` with a key-value wrapper, as the framework's own scope does:

```csharp{title="ScopeExtension Key-Value Pattern" description="List of key-value objects instead of Dictionary for ToJson() compatibility" category="Architecture" difficulty="INTERMEDIATE" tags=["Data", "EF Core", "ComplexProperty", "Collections"] unverified="design guidance (List vs Dictionary for ToJson()); the commented WRONG Dictionary is a counter-example"}
// CORRECT: List<ScopeExtension> works with ToJson()
public class ScopeExtension {
  public ScopeExtension() { }
  public ScopeExtension(string key, string? value) {
    Key = key;
    Value = value;
  }

  [JsonPropertyName("k")]
  public string Key { get; set; } = string.Empty;

  [JsonPropertyName("v")]
  [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
  public string? Value { get; set; }
}

public class PerspectiveScope {
  // Extensions as List for ToJson() compatibility
  public List<ScopeExtension> Extensions { get; set; } = [];

  // WRONG: Dictionary is NOT supported with ToJson()
  // public Dictionary<string, string?> Extensions { get; set; } = new();
}
```

### Use `set`, Not `init`

Properties mapped via `ComplexProperty` need `set` accessors for EF Core materialization, and a native AOT build needs
one on every member of the row and on every collection in a perspective document, because precompiled code assigns
them after the object is built:

```csharp{title="Accessor Requirements" description="Use set accessors for EF Core ComplexProperty materialization and for collections a native AOT build reads through their properties" category="Architecture" difficulty="BEGINNER" tags=["Data", "EF Core", "ComplexProperty", "Accessors"] tests=["PerspectiveRowSettableMembersTests.EveryMember_HasAPublicSetter_ThatIsNotInitOnlyAsync", "PerspectiveModelCollectionSetterAnalyzerTests.AnInitOnlyList_IsReportedAtItsProperty_AdvisingASetterAsync"]}
public sealed record OrderReadModel {
  // init is fine for a scalar or a nested object in your model
  public Guid OrderId { get; init; }
  public string Status { get; init; } = "";

  // set is needed for a collection: WHIZ206 reports an init-only one in a native AOT build
  public List<LineItemReadModel> LineItems { get; set; } = [];
}
```

See [WHIZ206](../operations/diagnostics/whiz206).

## In-Place Updates

EF Core 10's `ComplexProperty().ToJson()` maintains internal indexes for collections inside complex types. Replacing `List` instances on a tracked entity corrupts these indexes, causing `ArgumentOutOfRangeException` during `SaveChangesAsync`. The `BaseUpsertStrategy` provides two approaches:

### Detach-and-Reattach (Default Strategy)

The primary upsert strategy avoids the problem entirely by detaching tracked entities and querying with `AsNoTracking()`:

```csharp{title="Detach-and-Reattach Pattern" description="Avoid tracking corruption by detaching and using AsNoTracking" category="Architecture" difficulty="ADVANCED" tags=["Data", "EF Core", "ComplexProperty", "Upsert"] unverified="verified by BaseUpsertStrategyInPlaceUpdateTests, which is outside the current coverage map"}
// 1. Detach any locally tracked entity
var localRow = context.Set<PerspectiveRow<TModel>>().Local
    .FirstOrDefault(r => r.Id == id);
if (localRow != null) {
  context.Entry(localRow).State = EntityState.Detached;
}

// 2. Query WITHOUT tracking -- clean entity with no internal state
var existingRow = await context.Set<PerspectiveRow<TModel>>()
    .AsNoTracking()
    .FirstOrDefaultAsync(r => r.Id == id, ct);

// 3. Create a new row instance with cloned complex types
var row = new PerspectiveRow<TModel> {
  Id = existingRow.Id,
  Data = model,
  Metadata = CloneMetadata(metadata),
  Scope = CloneScope(scope),
  CreatedAt = existingRow.CreatedAt,
  UpdatedAt = DateTime.UtcNow,
  Version = existingRow.Version + 1
};
context.Set<PerspectiveRow<TModel>>().Update(row);
```

### UpdateMetadataInPlace / UpdateScopeInPlace

For scenarios where entities are already tracked, in-place update methods modify properties on the **existing object instances** without replacing the `List` references:

```csharp{title="UpdateMetadataInPlace" description="Update metadata properties without replacing the object" category="Architecture" difficulty="INTERMEDIATE" tags=["Data", "EF Core", "ComplexProperty", "In-Place"] unverified="verified by BaseUpsertStrategyInPlaceUpdateTests, which is outside the current coverage map"}
protected static void UpdateMetadataInPlace(PerspectiveMetadata target, PerspectiveMetadata source) {
  target.EventType = source.EventType;
  target.EventId = source.EventId;
  target.Timestamp = source.Timestamp;
  target.CorrelationId = source.CorrelationId;
  target.CausationId = source.CausationId;
  target.CommitSequence = source.CommitSequence;
}
```

```csharp{title="UpdateScopeInPlace" description="Update scope properties while preserving List instances" category="Architecture" difficulty="ADVANCED" tags=["Data", "EF Core", "ComplexProperty", "In-Place", "Collections"] unverified="verified by BaseUpsertStrategyInPlaceUpdateTests, which is outside the current coverage map"}
protected static void UpdateScopeInPlace(PerspectiveScope target, PerspectiveScope source) {
  // Scalar properties -- safe to assign directly
  target.TenantId = source.TenantId;
  target.CustomerId = source.CustomerId;
  target.UserId = source.UserId;
  target.OrganizationId = source.OrganizationId;

  // CRITICAL: Clear and re-add items, DO NOT replace the List instances
  // Replacing the List corrupts EF Core's InternalComplexCollectionEntry indexes
  target.AllowedPrincipals.Clear();
  foreach (var principal in source.AllowedPrincipals) {
    target.AllowedPrincipals.Add(principal);
  }

  target.Extensions.Clear();
  foreach (var extension in source.Extensions) {
    target.Extensions.Add(new ScopeExtension(extension.Key, extension.Value));
  }
}
```

**Why this matters**: EF Core's `InternalComplexCollectionEntry` maintains indexes into the `List` instances that are part of the complex type. When you do `target.AllowedPrincipals = newList`, the old indexes point to the replaced list while EF Core's internal state still references the original. On `SaveChangesAsync`, EF Core tries to access items by stale indexes, throwing `ArgumentOutOfRangeException`.

## Clone Methods

When creating new `PerspectiveRow` instances (e.g., during upsert), complex types must be cloned to avoid sharing references:

```csharp{title="CloneMetadata" description="Create an independent copy of PerspectiveMetadata" category="Architecture" difficulty="BEGINNER" tags=["Data", "EF Core", "Clone"] unverified="verified by BaseUpsertStrategyInPlaceUpdateTests, which is outside the current coverage map"}
protected static PerspectiveMetadata CloneMetadata(PerspectiveMetadata metadata) {
  return new PerspectiveMetadata {
    EventType = metadata.EventType,
    EventId = metadata.EventId,
    Timestamp = metadata.Timestamp,
    CorrelationId = metadata.CorrelationId,
    CausationId = metadata.CausationId,
    CommitSequence = metadata.CommitSequence
  };
}
```

```csharp{title="CloneScope" description="Create an independent copy of PerspectiveScope with new List instances" category="Architecture" difficulty="INTERMEDIATE" tags=["Data", "EF Core", "Clone"] unverified="verified by BaseUpsertStrategyInPlaceUpdateTests, which is outside the current coverage map"}
protected static PerspectiveScope CloneScope(PerspectiveScope scope) {
  return new PerspectiveScope {
    TenantId = scope.TenantId,
    CustomerId = scope.CustomerId,
    UserId = scope.UserId,
    OrganizationId = scope.OrganizationId,
    AllowedPrincipals = [.. scope.AllowedPrincipals],
    Extensions = [.. scope.Extensions]
  };
}
```

## InMemory Testing vs Production

The EF Core InMemory provider does not support JSON columns, so unit tests can't use the generated `ComplexProperty().ToJson()` mapping. Tests instead configure `PerspectiveRow<TModel>` with `OwnsOne()` for `Data` and `Metadata`, and a JSON `HasConversion` for `Scope` so its complex members (`AllowedPrincipals`, `Extensions`) still round-trip:

```csharp{title="InMemory test DbContext configuration" description="OwnsOne plus a JSON HasConversion stand in for ToJson() under the InMemory provider" category="Configuration" difficulty="INTERMEDIATE" tags=["EF Core", "InMemory", "Testing", "OwnsOne"] unverified="InMemory test-harness DbContext config (OwnsOne + JSON HasConversion); this is the test setup itself, not product behavior under test"}
// Test DbContext - InMemory provider has no JSON columns, so OwnsOne + a JSON
// conversion stand in for the generated ComplexProperty().ToJson() config.
modelBuilder.Entity<PerspectiveRow<Order>>(entity => {
  entity.HasKey(e => e.Id);

  entity.OwnsOne(e => e.Data, data => data.WithOwner());

  entity.OwnsOne(e => e.Metadata, metadata => {
    metadata.WithOwner();
    metadata.Property(m => m.EventType).IsRequired();
    metadata.Property(m => m.EventId).IsRequired();
    metadata.Property(m => m.Timestamp).IsRequired();
  });

  // Scope uses JSON conversion so complex members (AllowedPrincipals) survive round-trips.
  entity.Property(e => e.Scope)
      .HasConversion(
          v => JsonSerializer.Serialize(v, JsonSerializerOptions.Default),
          v => JsonSerializer.Deserialize<PerspectiveScope>(v, JsonSerializerOptions.Default)!);
});
```

Production, by contrast, uses the generated `ConfigureWhizbang()` mapping with real `ComplexProperty().ToJson()` JSONB columns.

## Summary

| Pattern | When to Use | Key Constraint |
|---------|-------------|----------------|
| `ConfigureWhizbang()` | Configure all perspectives + infrastructure | Generated; call once in `OnModelCreating` |
| `ComplexProperty().ToJson()` | Map JSON columns with LINQ support | Classes only, no records |
| `EFCorePostgresPerspectiveStore` | Write read models (upsert/purge) | Keyed by `Guid` stream id; pluggable `IDbUpsertStrategy` |
| `EFCorePostgresLensQuery` | Scope-aware read queries | Use `DefaultScope`/`Scope()`; bare `Query` is obsolete |
| `List<ScopeExtension>` | Key-value extensions in JSON | No Dictionary with ToJson |
| Detach-and-reattach | Primary upsert path | Query with `AsNoTracking()` |
| `UpdateMetadataInPlace` | Updating tracked metadata | Copy all properties |
| `UpdateScopeInPlace` | Updating tracked scope | Clear+Add, never replace List |
| `CloneMetadata` / `CloneScope` | Creating new rows | Avoid shared references |
| InMemory `OwnsOne` + Scope `HasConversion` | Unit tests | InMemory has no JSON columns |

See [EF Core Integration](efcore-integration.md) for broader EF Core setup and configuration.

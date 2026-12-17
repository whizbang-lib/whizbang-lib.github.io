---
title: Multi-Stream Perspectives
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Core Concepts
order: 1
description: >-
  IGlobalPerspectiveFor pattern for aggregating events across multiple streams
  using partition keys - inspired by Marten's MultiStreamProjection
tags: >-
  perspectives, multi-stream, global-perspectives, partition-key, cross-stream,
  aggregation, read-models, marten
codeReferences:
  - src/Whizbang.Core/Perspectives/IGlobalPerspectiveFor.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveFanOutFor.cs
  - src/Whizbang.Core/Perspectives/FanOutKey.cs
  - src/Whizbang.Core/Perspectives/PerspectiveFanOutEntry.cs
  - src/Whizbang.Generators/PerspectiveFanOutDiscoveryGenerator.cs
  - src/Whizbang.Generators/Analyzers/PerspectiveFanOutAnalyzer.cs
  - src/Whizbang.Core/Perspectives/FanOutScopeResolver.cs
  - src/Whizbang.Core/Perspectives/FanOutCollectiveEvent.cs
  - src/Whizbang.Core/Perspectives/CollectiveDispatcher.cs
  - src/Whizbang.Data.EFCore.Postgres/EFCorePostgresPerspectiveStore.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveReplayApplier.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRunnerBase.cs
  - src/Whizbang.Core/Perspectives/IFanOutLateApplyRewinds.cs
  - src/Whizbang.Data.Postgres/Collective/PostgresFanOutLateApplyRewinds.cs
  - src/Whizbang.Data.Postgres/Migrations/1393_AFanOutAppliedLateFollowsTheOneOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/1450_AFanOutFollowsTheKeyByCommitOrderAlone.sql
  - src/Whizbang.Data.Postgres/Collective/FanOutMisses.cs
  - src/Whizbang.Core/Workers/PerspectiveWorker.cs
  - src/Whizbang.Data.EFCore.Postgres/PerspectiveCoverageGapSql.cs
  - samples/CustomerFanOut/CustomerFanOut.Sample/Perspectives/OrderSummaryProjection.cs
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/IGlobalPerspectiveForTests.cs
  - tests/Whizbang.Generators.Tests/GlobalPerspectiveArityTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveFanOutContractTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveFanOutDiscoveryGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/Analyzers/PerspectiveFanOutAnalyzerTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/FanOutCollectiveDispatchTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/FanOutApplyEFCoreTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperFanOutApplyTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EFCorePostgresPerspectiveStoreTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/FanOutReplayIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/FanOutReplayIntegrationTests.Interleaving.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/FanOutReplayApplierTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/FanOutLateApplyRewindSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/FanOutLateApplyRewindSqlTests.OneOrder.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/FanOutMissedRewindSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveFollowsStartAgreementTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/CollectiveReplayRunnerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerCollectiveSinkTests.FanOut.cs
  - tests/Whizbang.Generators.Tests/PerspectiveFanOutNoPurgeTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveFanOutPurityTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/FanOutRoutingSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperFanOutRefusalTests.cs
  - tests/Whizbang.Core.Component.Tests/Perspectives/FanOutWiringTests.cs
  - samples/CustomerFanOut/CustomerFanOut.Sample.Tests/OrderSummaryFanOutTests.cs
lastMaintainedCommit: '01f07906'
---

# Multi-Stream Perspectives

**Multi-stream perspectives** (also called **global perspectives**) aggregate events from **multiple streams** based on a **partition key**. They enable read models that span across aggregates.

## Core Concept

### Single-Stream vs. Multi-Stream

**Single-Stream Perspective** (`IPerspectiveFor<TModel, TEvent>`):
- One stream → One model instance
- Stream ID identifies the model
- Example: `ProductPerspective` - one model per product stream

**Multi-Stream Perspective** (`IGlobalPerspectiveFor<TModel, TPartitionKey, TEvent>`):
- Many streams → One model instance (per partition key)
- Partition key extracted from events identifies the model
- Example: `CustomerStatisticsPerspective` - aggregates order events from many order streams into one customer model

**Keyed Perspective** (`IRouteOne<TModel, TEvent>` / `IRouteMany<TModel, TEvent>`):
- One stream → Many rows, each keyed by the stream plus row-key parts the model declares
- See [Keyed Perspectives](keyed-perspectives.md#where-it-fits) for which of these to use when

```mermaid{caption="Single-stream perspectives map one stream to one model instance; multi-stream (global) perspectives fold events from many streams into one model per partition key." tests=["IGlobalPerspectiveForTests.GlobalPerspective_EventsFromDifferentStreams_UpdateSamePartitionAsync"]}
flowchart TB
    subgraph Single["Single-Stream (IPerspectiveFor)"]
        direction LR
        S1["Order Stream 1"] --> SM1["Order Summary Model 1"]
        S2["Order Stream 2"] --> SM2["Order Summary Model 2"]
    end

    subgraph Multi["Multi-Stream (IGlobalPerspectiveFor)"]
        direction LR
        M1["Order Stream 1"] --> CSM["Customer Statistics Model<br/>(Partition Key: CustomerId)"]
        M2["Order Stream 2"] --> CSM
        M3["Order Stream 3"] --> CSM
    end
```

---

## IGlobalPerspectiveFor Interface

```csharp{title="IGlobalPerspectiveFor Interface" description="IGlobalPerspectiveFor Interface" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "IGlobalPerspectiveFor", "Interface"] tests=["IGlobalPerspectiveForTests.GlobalPerspective_HasGetPartitionKeyMethod_ExtractsPartitionFromEventAsync", "IGlobalPerspectiveForTests.GlobalPerspective_ApplyMethod_IsPureFunctionAsync"]}
/// <summary>
/// Multi-stream perspective that handles a single event type with partition key extraction.
/// GetPartitionKey extracts the partition from events (like Marten's Identity method).
/// Apply methods must be pure functions: no I/O, no side effects, deterministic.
/// </summary>
public interface IGlobalPerspectiveFor<TModel, TPartitionKey, TEvent1> : IGlobalPerspectiveFor<TModel, TPartitionKey>
  where TModel : class
  where TPartitionKey : notnull
  where TEvent1 : IEvent {

  /// <summary>
  /// Extracts the partition key from an event to determine which model instance to update.
  /// MUST be a pure function: deterministic, no side effects.
  /// </summary>
  TPartitionKey GetPartitionKey(TEvent1 eventData);

  /// <summary>
  /// Applies an event to the model and returns a new model.
  /// MUST be a pure function: no I/O, no side effects, deterministic.
  /// </summary>
  TModel Apply(TModel currentData, TEvent1 eventData);
}
```

**Key Methods**:
- `GetPartitionKey()` - Extracts partition key from event (which model to update)
- `Apply()` - Pure function that applies event to model (same as single-stream)

---

## Basic Example: Customer Statistics

### Scenario

Aggregate order statistics per customer across all order streams.

### Events

```csharp{title="Events" description="Events" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Events"] unverified="consumer domain event record definitions, not a core library API"}
using Whizbang.Core;

// Order created event (separate stream per order)
public record OrderCreatedEvent : IEvent {
  [StreamId]
  public Guid OrderId { get; init; }        // Stream ID (order stream)

  public Guid CustomerId { get; init; }     // Partition key (customer)
  public decimal Total { get; init; }
  public DateTime CreatedAt { get; init; }
}

// Order completed event
public record OrderCompletedEvent : IEvent {
  [StreamId]
  public Guid OrderId { get; init; }        // Stream ID

  public Guid CustomerId { get; init; }     // Partition key
  public DateTime CompletedAt { get; init; }
}
```

### Read Model

```csharp{title="Read Model" description="Read Model" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Read", "Model"] unverified="consumer domain read-model record definition, not a core library API"}
// Customer statistics model (one per customer)
public record CustomerStatisticsDto {
  public Guid CustomerId { get; init; }           // Partition key
  public int TotalOrders { get; init; }
  public decimal TotalSpent { get; init; }
  public DateTime? LastOrderDate { get; init; }
  public DateTime? LastCompletedDate { get; init; }
}
```

### Multi-Stream Perspective

```csharp{title="Multi-Stream Perspective" description="Multi-Stream Perspective" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "Multi-Stream", "Perspective"] tests=["IGlobalPerspectiveForTests.GlobalPerspective_MultipleEventTypes_HasGetPartitionKeyForEachAsync", "IGlobalPerspectiveForTests.GlobalPerspective_EventsFromDifferentStreams_UpdateSamePartitionAsync"]}
using Whizbang.Core.Perspectives;

public class CustomerStatisticsPerspective :
  IGlobalPerspectiveFor<CustomerStatisticsDto, Guid, OrderCreatedEvent>,
  IGlobalPerspectiveFor<CustomerStatisticsDto, Guid, OrderCompletedEvent> {

  // Extract partition key from OrderCreatedEvent
  public Guid GetPartitionKey(OrderCreatedEvent @event) {
    return @event.CustomerId;  // Group by customer ID
  }

  // Extract partition key from OrderCompletedEvent
  public Guid GetPartitionKey(OrderCompletedEvent @event) {
    return @event.CustomerId;  // Group by customer ID
  }

  // Apply OrderCreatedEvent
  public CustomerStatisticsDto Apply(CustomerStatisticsDto currentData, OrderCreatedEvent @event) {
    return new CustomerStatisticsDto {
      CustomerId = @event.CustomerId,
      TotalOrders = (currentData?.TotalOrders ?? 0) + 1,
      TotalSpent = (currentData?.TotalSpent ?? 0) + @event.Total,
      LastOrderDate = @event.CreatedAt,
      LastCompletedDate = currentData?.LastCompletedDate
    };
  }

  // Apply OrderCompletedEvent
  public CustomerStatisticsDto Apply(CustomerStatisticsDto currentData, OrderCompletedEvent @event) {
    return new CustomerStatisticsDto {
      CustomerId = currentData.CustomerId,
      TotalOrders = currentData.TotalOrders,
      TotalSpent = currentData.TotalSpent,
      LastOrderDate = currentData.LastOrderDate,
      LastCompletedDate = @event.CompletedAt
    };
  }
}
```

**Result**:
- Events from **many order streams** (order-001, order-002, order-003)
- All update the **same customer model** (customer-abc-123)
- Partition key (`CustomerId`) groups events into customer-specific aggregates

---

## Partition Key Types

### Guid Partition Key

```csharp{title="Guid Partition Key" description="Guid Partition Key" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Guid", "Partition"] tests=["IGlobalPerspectiveForTests.GlobalPerspective_HasGetPartitionKeyMethod_ExtractsPartitionFromEventAsync"]}
// Partition by customer ID
public class CustomerActivityPerspective :
  IGlobalPerspectiveFor<CustomerActivityDto, Guid, OrderCreatedEvent> {

  public Guid GetPartitionKey(OrderCreatedEvent @event) {
    return @event.CustomerId;  // Guid partition key
  }

  public CustomerActivityDto Apply(CustomerActivityDto currentData, OrderCreatedEvent @event) {
    // ...
  }
}
```

### String Partition Key

```csharp{title="String Partition Key" description="String Partition Key" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "String", "Partition"] tests=["IGlobalPerspectiveForTests.GlobalPerspective_DifferentPartitionKeys_CanUseStringTypeAsync"]}
// Partition by product category
public class CategorySalesPerspective :
  IGlobalPerspectiveFor<CategorySalesDto, string, ProductSoldEvent> {

  public string GetPartitionKey(ProductSoldEvent @event) {
    return @event.Category;  // String partition key (e.g., "Electronics", "Clothing")
  }

  public CategorySalesDto Apply(CategorySalesDto currentData, ProductSoldEvent @event) {
    return new CategorySalesDto {
      Category = @event.Category,
      TotalSales = (currentData?.TotalSales ?? 0) + @event.Quantity,
      Revenue = (currentData?.Revenue ?? 0) + @event.Price
    };
  }
}
```

### Composite Partition Key

```csharp{title="Composite Partition Key" description="Composite Partition Key" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Composite", "Partition"] unverified="consumer illustration of a composite partition-key record with elided Apply body; no composite-key test exists in IGlobalPerspectiveForTests"}
// Partition by tenant + customer
public record TenantCustomerKey(Guid TenantId, Guid CustomerId);

public class TenantCustomerPerspective :
  IGlobalPerspectiveFor<CustomerDto, TenantCustomerKey, OrderCreatedEvent> {

  public TenantCustomerKey GetPartitionKey(OrderCreatedEvent @event) {
    return new TenantCustomerKey(@event.TenantId, @event.CustomerId);
  }

  public CustomerDto Apply(CustomerDto currentData, OrderCreatedEvent @event) {
    // ...
  }
}
```

---

## Multiple Event Types

Multi-stream perspectives can handle many event types: each `IGlobalPerspectiveFor` implementation takes up to 50, and a perspective may implement it any number of times:

```csharp{title="Multiple Event Types" description="A multi-stream perspective implementing IGlobalPerspectiveFor once per event, with a GetPartitionKey and an Apply for each" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "Multiple", "Event"] tests=["IGlobalPerspectiveForTests.GlobalPerspective_MultipleEventTypes_HasGetPartitionKeyForEachAsync"]}
public class CustomerLifecyclePerspective :
  IGlobalPerspectiveFor<CustomerDto, Guid, CustomerRegisteredEvent>,
  IGlobalPerspectiveFor<CustomerDto, Guid, OrderCreatedEvent>,
  IGlobalPerspectiveFor<CustomerDto, Guid, CustomerDeactivatedEvent> {

  // GetPartitionKey for each event type
  public Guid GetPartitionKey(CustomerRegisteredEvent @event) => @event.CustomerId;
  public Guid GetPartitionKey(OrderCreatedEvent @event) => @event.CustomerId;
  public Guid GetPartitionKey(CustomerDeactivatedEvent @event) => @event.CustomerId;

  // Apply for each event type
  public CustomerDto Apply(CustomerDto currentData, CustomerRegisteredEvent @event) {
    return new CustomerDto {
      CustomerId = @event.CustomerId,
      Name = @event.Name,
      Email = @event.Email,
      RegisteredAt = @event.RegisteredAt,
      TotalOrders = 0,
      Status = "Active"
    };
  }

  public CustomerDto Apply(CustomerDto currentData, OrderCreatedEvent @event) {
    return new CustomerDto {
      CustomerId = currentData.CustomerId,
      Name = currentData.Name,
      Email = currentData.Email,
      RegisteredAt = currentData.RegisteredAt,
      TotalOrders = currentData.TotalOrders + 1,
      Status = currentData.Status
    };
  }

  public CustomerDto Apply(CustomerDto currentData, CustomerDeactivatedEvent @event) {
    return new CustomerDto {
      CustomerId = currentData.CustomerId,
      Name = currentData.Name,
      Email = currentData.Email,
      RegisteredAt = currentData.RegisteredAt,
      TotalOrders = currentData.TotalOrders,
      Status = "Deactivated"
    };
  }
}
```

:::updated
`IGlobalPerspectiveFor` takes up to **50 event type parameters** per implementation, the same as `IPerspectiveFor` and
`IPerspectiveWithActionsFor` (it stopped at 3). A perspective may implement it any number of times, so events can be
grouped however reads best. `ITemporalPerspectiveFor` stays at 10.
:::

{verified: GlobalPerspectiveArityTests.TheGlobalFamily_TakesUpToFiftyEvents_AndNoMoreAsync, GlobalPerspectiveArityTests.AGlobalPerspectiveWithFiftyEvents_CompilesAndRoutesEveryEventAsync}

---

## Comparison with Marten

Whizbang's multi-stream perspectives are inspired by [Marten's MultiStreamProjection](https://martendb.io/events/projections/multi-stream-projections.html):

### Marten Pattern

```csharp{title="Marten Pattern" description="Marten Pattern" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Marten", "Pattern"] unverified="Marten API — not Whizbang code, shown for comparison only"}
// Marten (C#)
public class TripProjection : MultiStreamProjection<Trip, string> {
  public TripProjection() {
    // Identity method extracts partition key
    Identity<TripStarted>(x => x.TripId);
    Identity<TripEnded>(x => x.TripId);
  }

  public void Apply(Trip trip, TripStarted started) {
    trip.Id = started.TripId;
    trip.Started = started.StartedAt;
  }

  public void Apply(Trip trip, TripEnded ended) {
    trip.Ended = ended.EndedAt;
  }
}
```

### Whizbang Pattern

```csharp{title="Whizbang Pattern" description="Whizbang Pattern" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Whizbang", "Pattern"] tests=["IGlobalPerspectiveForTests.GlobalPerspective_MultipleEventTypes_HasGetPartitionKeyForEachAsync", "IGlobalPerspectiveForTests.GlobalPerspective_ApplyMethod_IsPureFunctionAsync"]}
// Whizbang (C#)
public class TripPerspective :
  IGlobalPerspectiveFor<TripDto, string, TripStartedEvent>,
  IGlobalPerspectiveFor<TripDto, string, TripEndedEvent> {

  // GetPartitionKey is like Marten's Identity
  public string GetPartitionKey(TripStartedEvent @event) => @event.TripId;
  public string GetPartitionKey(TripEndedEvent @event) => @event.TripId;

  // Apply must be pure (return new instance)
  public TripDto Apply(TripDto currentData, TripStartedEvent @event) {
    return new TripDto {
      Id = @event.TripId,
      Started = @event.StartedAt,
      Ended = currentData?.Ended
    };
  }

  public TripDto Apply(TripDto currentData, TripEndedEvent @event) {
    return new TripDto {
      Id = currentData.Id,
      Started = currentData.Started,
      Ended = @event.EndedAt
    };
  }
}
```

**Key Differences**:
- **Whizbang**: `GetPartitionKey()` method per event type (explicit)
- **Marten**: `Identity<T>()` configuration in constructor (implicit)
- **Whizbang**: `Apply()` returns new instance (pure function)
- **Marten**: `Apply()` mutates existing instance (imperative)

**Philosophical Difference**:
- **Whizbang**: Pure functional approach (immutability, determinism)
- **Marten**: Object-oriented approach (mutation, state changes)

---

## Use Cases

### 1. Customer Aggregates

Aggregate customer data from multiple event streams:

```csharp{title="Customer Aggregates" description="Aggregate customer data from multiple event streams:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Customer", "Aggregates"] tests=["IGlobalPerspectiveForTests.GlobalPerspective_EventsFromDifferentStreams_UpdateSamePartitionAsync"]}
// Events from different streams
OrderCreatedEvent (order-001) → CustomerId: abc-123
PaymentReceivedEvent (payment-042) → CustomerId: abc-123
SupportTicketCreatedEvent (ticket-789) → CustomerId: abc-123

// All update same CustomerDto
CustomerDto (partition: abc-123) {
  TotalOrders: 15,
  TotalSpent: $1,250.00,
  OpenTickets: 2
}
```

### 2. Analytics & Reporting

Pre-compute analytics across streams:

```csharp{title="Analytics & Reporting" description="Pre-compute analytics across streams:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Analytics", "Reporting"] tests=["IGlobalPerspectiveForTests.GlobalPerspective_DifferentPartitionKeys_CanUseStringTypeAsync"]}
// Category sales perspective
public class CategorySalesPerspective :
  IGlobalPerspectiveFor<CategorySalesDto, string, ProductSoldEvent> {

  public string GetPartitionKey(ProductSoldEvent @event) => @event.Category;

  public CategorySalesDto Apply(CategorySalesDto currentData, ProductSoldEvent @event) {
    return new CategorySalesDto {
      Category = @event.Category,
      UnitsSold = (currentData?.UnitsSold ?? 0) + @event.Quantity,
      Revenue = (currentData?.Revenue ?? 0) + (@event.Quantity * @event.UnitPrice),
      LastSaleDate = @event.SoldAt
    };
  }
}
```

### 3. Multi-Tenant Aggregates

Partition by tenant for SaaS applications:

```csharp{title="Multi-Tenant Aggregates" description="Partition by tenant for SaaS applications:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Multi-Tenant", "Aggregates"] tests=["IGlobalPerspectiveForTests.GlobalPerspective_MultipleEventTypes_HasGetPartitionKeyForEachAsync"]}
public class TenantUsagePerspective :
  IGlobalPerspectiveFor<TenantUsageDto, Guid, ApiRequestEvent>,
  IGlobalPerspectiveFor<TenantUsageDto, Guid, DataStoredEvent> {

  public Guid GetPartitionKey(ApiRequestEvent @event) => @event.TenantId;
  public Guid GetPartitionKey(DataStoredEvent @event) => @event.TenantId;

  public TenantUsageDto Apply(TenantUsageDto currentData, ApiRequestEvent @event) {
    return new TenantUsageDto {
      TenantId = @event.TenantId,
      ApiRequests = (currentData?.ApiRequests ?? 0) + 1,
      StorageBytes = currentData?.StorageBytes ?? 0
    };
  }

  public TenantUsageDto Apply(TenantUsageDto currentData, DataStoredEvent @event) {
    return new TenantUsageDto {
      TenantId = @event.TenantId,
      ApiRequests = currentData?.ApiRequests ?? 0,
      StorageBytes = (currentData?.StorageBytes ?? 0) + @event.Bytes
    };
  }
}
```

---

## Pure Function Requirements

**CRITICAL**: Multi-stream perspectives must use **pure functions** in both `GetPartitionKey()` and `Apply()`.

### GetPartitionKey - Pure Function

```csharp{title="GetPartitionKey - Pure Function" description="GetPartitionKey - Pure Function" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "GetPartitionKey", "Pure"] unverified="counter-example — impure and non-deterministic GetPartitionKey anti-patterns"}
// ✅ CORRECT: Pure function (deterministic, no side effects)
public Guid GetPartitionKey(OrderCreatedEvent @event) {
  return @event.CustomerId;
}

// ❌ WRONG: Impure (calls external service)
public Guid GetPartitionKey(OrderCreatedEvent @event) {
  var customer = _customerService.GetCustomer(@event.CustomerId);  // I/O!
  return customer.Id;
}

// ❌ WRONG: Non-deterministic
public string GetPartitionKey(OrderCreatedEvent @event) {
  return Guid.NewGuid().ToString();  // Different result each time!
}
```

### Apply - Pure Function

```csharp{title="Apply - Pure Function" description="Apply - Pure Function" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Apply", "Pure"] tests=["IGlobalPerspectiveForTests.GlobalPerspective_ApplyMethod_IsPureFunctionAsync"]}
// ✅ CORRECT: Pure function (returns new instance)
public CustomerDto Apply(CustomerDto currentData, OrderCreatedEvent @event) {
  return new CustomerDto {
    CustomerId = @event.CustomerId,
    TotalOrders = (currentData?.TotalOrders ?? 0) + 1,
    TotalSpent = (currentData?.TotalSpent ?? 0) + @event.Total
  };
}

// ❌ WRONG: Mutates current data
public CustomerDto Apply(CustomerDto currentData, OrderCreatedEvent @event) {
  currentData.TotalOrders += 1;  // Mutation!
  return currentData;
}

// ❌ WRONG: Performs I/O
public CustomerDto Apply(CustomerDto currentData, OrderCreatedEvent @event) {
  var customer = await _db.GetCustomerAsync(@event.CustomerId);  // I/O!
  return new CustomerDto { /* ... */ };
}
```

**Why pure functions?**
- **Deterministic replay**: Rebuilding read models always produces same result
- **Event sourcing**: Can replay events from any point
- **Testing**: No mocking required, simple unit tests

---

## Fan-out from another stream {#fan-out-from-another-stream}

A global perspective folds many streams into **one** row per partition key. A **fan-out** is the other direction:
one event of another stream changes **many** rows of a perspective. When a customer is renamed, every order summary of
that customer shows the new name.

A fan-out is declared by the **consuming** perspective, not by the producer. The customer service writes the
`CustomerRenamed` it always wrote; the order perspective says which of its rows that event targets and how they
change. It is the same set-based update a [collective event](../messaging/collective-events) makes, with the scope
declared by the consumer instead of carried on the event.

A fan-out reaches many rows from **another** stream's event. When one stream's **own** events address many rows of
its own, use a [keyed perspective](keyed-perspectives.md) instead.

```mermaid{caption="One CustomerRenamed on stream c-1 changes every OrderSummary row whose CustomerId is c-1, in the event's tenant; rows of other customers are not targeted." tests=["FanOutCollectiveDispatchTests.ScopeFilter_MatchesTheRowsWhoseKeyIsTheStream_InTheEventsTenantOnlyAsync"]}
flowchart LR
  C["Customer stream c-1<br/>CustomerRenamed"] -->|"rows whose CustomerId = c-1"| O1["OrderSummary o-1"]
  C --> O2["OrderSummary o-2"]
  C -.->|"CustomerId = c-2: not targeted"| O3["OrderSummary o-3"]
```

### Declaring a fan-out

A perspective implements `IPerspectiveFanOutFor<TModel, TEvent>` once per foreign event. `Targets` names the **key
column**: the rows whose key equals the event's stream id. `Apply` returns the change, in the same
`ICollectiveSpec<TModel>` form a `[CollectiveApplyFor]` handler returns.

```csharp{title="A perspective that fans out a foreign event" description="OrderSummary rows take the customer's new name when the customer stream renames it" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Multi-Stream", "Fan-Out"] testFile="PerspectiveFanOutDiscoveryGeneratorTests.cs" testMethod="Generator_OneEntryPerModelAndForeignEvent_WithTheKeyColumnAsync" tests=["PerspectiveFanOutDiscoveryGeneratorTests.Generator_OneEntryPerModelAndForeignEvent_WithTheKeyColumnAsync"]}
public sealed class OrderSummary {
  [StreamId] public Guid OrderId { get; init; }

  // The key column: a physical field, indexed, holding a stream id
  [PhysicalField]
  [Indexed]
  public Guid CustomerId { get; init; }

  public string CustomerName { get; init; } = "";
  public bool CustomerDeleted { get; init; }
}

public class OrderSummaryProjection
  : IPerspectiveFor<OrderSummary, OrderPlaced>,
    IPerspectiveFanOutFor<OrderSummary, CustomerRenamed>,
    IPerspectiveFanOutFor<OrderSummary, CustomerDeleted> {

  // The rows a customer event targets: those whose CustomerId is the event's stream id
  public static FanOutKey<OrderSummary> Targets => FanOut.By<OrderSummary>(o => o.CustomerId);

  public OrderSummary Apply(OrderSummary current, OrderPlaced e) =>
    new() { OrderId = e.OrderId, CustomerId = e.CustomerId, CustomerName = e.CustomerName };

  public ICollectiveSpec<OrderSummary> Apply(CustomerRenamed e) =>
    new CollectiveSpec<OrderSummary>(s => s.SetProperty(o => o.CustomerName, e.Name));

  // A foreign delete marks or clears the rows; it never removes them
  public ICollectiveSpec<OrderSummary> Apply(CustomerDeleted e) =>
    new CollectiveSpec<OrderSummary>(s => s.SetProperty(o => o.CustomerDeleted, true));
}
```

`CollectiveSpec<TModel>` is the spec type Whizbang ships, the one the [collective events](../messaging/collective-events)
page shows. One `Targets` serves every fan-out of the model when they share a key. A perspective that needs a
different key per foreign event implements `Targets` explicitly, once per interface:

```csharp{title="A different key per foreign event" description="Explicit Targets per interface give each foreign event its own key column" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "Multi-Stream", "Fan-Out"] testFile="PerspectiveFanOutDiscoveryGeneratorTests.cs" testMethod="Generator_ExplicitTargetsPerInterface_GiveEachEventItsOwnKeyAsync" tests=["PerspectiveFanOutDiscoveryGeneratorTests.Generator_ExplicitTargetsPerInterface_GiveEachEventItsOwnKeyAsync"]}
static FanOutKey<OrderSummary> IPerspectiveFanOutFor<OrderSummary, CustomerRenamed>.Targets =>
  FanOut.By<OrderSummary>(o => o.CustomerId);

static FanOutKey<OrderSummary> IPerspectiveFanOutFor<OrderSummary, RegionRenamed>.Targets =>
  FanOut.By<OrderSummary>(o => o.RegionId);
```

### What the build checks

The key is read from `Targets` at build time, so the build refuses every declaration it could not run as written:

| Rule | Why | Diagnostic |
|---|---|---|
| `Targets` returns `FanOut.By<TModel>(row => row.Key)` directly, naming one property of the model | The generator reads the column from the selector; any other form cannot be read | [WHIZ124](../../operations/diagnostics/whiz124) |
| The key is a `[PhysicalField]` | The rows are found by a real column, live and on a rebuild | [WHIZ125](../../operations/diagnostics/whiz125) |
| The key carries `[Indexed]` | Every foreign event filters the table on the key | [WHIZ126](../../operations/diagnostics/whiz126) |
| The key is a `Guid` or a strongly typed id over one, nullable or not | It is compared with the event's stream id | [WHIZ127](../../operations/diagnostics/whiz127) |
| No fan-out `Apply` and no `[CollectiveApplyFor]` handler assigns the key | A rebuild finds a row's foreign events from the keys its own events gave it | [WHIZ128](../../operations/diagnostics/whiz128) |
| A fan-out `Apply` depends only on the row and the event | It is folded per row on a rebuild, as a collective spec is | [WHIZ106](../../operations/diagnostics/whiz106) |
| The perspective, its model and the event are internal or public | The registry generated beside the declaration names them | [WHIZ129](../../operations/diagnostics/whiz129) |
| The foreign event is not a collective | A collective is applied by its own `[CollectiveApplyFor]` handlers, never as a fan-out | [WHIZ143](../../operations/diagnostics/whiz143) |

A fan-out `Apply` is also held to the determinism checks every Apply has ([WHIZ100](../../operations/diagnostics/whiz100) to
[WHIZ104](../../operations/diagnostics/whiz104)): no `async`, no I/O, no clock reads.

### Registration

The generator registers each fan-out it accepts as one entry per (model, foreign event), with its key column and a
typed invoker that calls the fan-out `Apply`. Every assembly contributes its entries to the `IPerspectiveFanOutRegistry` the host
serves, through `AddWhizbang()`, so there is nothing to register by hand. A perspective with no fan-out generates
nothing new.

### Why the member is `Apply` {#why-apply}

Every member that turns an event into a row change is called `Apply`: `IPerspectiveFor.Apply(model, event)` for a
row's own events, a `[CollectiveApplyFor]` handler's `Apply(event, query)` for a collective, and the fan-out's
`Apply(event)` for another stream's event. A fan-out's `Apply` takes the event alone and returns the set-based change,
so it overloads cleanly beside the row's own `Apply` methods on one perspective class. The design discussion's sketch
called it `Set`; it was renamed so the vocabulary stays one word.

## How a fan-out applies live {#how-a-fan-out-applies-live}

The foreign event is stored in this service's event store as any received or local event is. The startup
associations step writes each fan-out event type as a perspective association whose target is the collective sink
(`__collective__`), so the event store's existing perspective insert gives the event **one** sink row, on the outbox
and the inbox paths alike. The perspective worker's sink reads the row, wraps the event with its stream id and tenant,
and hands it to the same `ICollectiveDispatcher` a collective goes through. There is one set-based apply path for
both kinds of entry: the dispatcher runs each fan-out as an entry beside the `[CollectiveApplyFor]` handlers, through
the driver's collective executor.

```mermaid{caption="A fan-out event gets one __collective__ row; the perspective worker's sink wraps it with its stream and tenant and applies it through the collective dispatcher's set-based executor." tests=["PerspectiveWorkerCollectiveSinkTests.FanOut_TheSinkDispatchesTheForeignEvent_WrappedWithItsStreamAndTenantAsync"]}
flowchart LR
  E["CustomerRenamed<br/>stored on stream c-1"] -->|"perspective association<br/>target __collective__"| R["one __collective__ row"]
  R --> S["perspective worker:<br/>collective sink"]
  S -->|"fan-out scope:<br/>stream c-1, tenant t"| D["ICollectiveDispatcher"]
  D -->|"OrderSummaryProjection.Apply(CustomerRenamed)"| X["driver's collective executor"]
  X -->|"UPDATE ... WHERE customer_id = c-1<br/>AND tenant = t, in keyset batches"| T[("wh_per_order_summary")]
```

What the apply does on the EF Core driver (a host on the Dapper driver that declares a fan-out is refused at startup):

- **One statement per batch.** The rows are found by the key's column (`"customer_id" = @stream`), which the key's
  `[Indexed]` index serves, and by the event's tenant. The update runs in keyset batches under the collective apply
  lock, as a wide collective does; a customer with many orders is many batches of one statement each.
- **The event's tenant only.** A row of another tenant that holds the same key value is never touched. An event with
  no tenant (system scoped) targets nothing.
- **Once, and resumable.** The apply keeps the collective progress record
  ([Resuming an apply](../messaging/collective-events#resuming-an-apply)) under the event's id and the fan-out's entry
  key (`Perspective.Apply(Event):Model`). An event delivered again applies nothing; an apply interrupted after a batch
  resumes after the last batch that committed.
- **Mark and clear, never purge.** A fan-out's change is setters only, so a foreign delete sets a flag or clears the
  copied fields and every row stays. There is no purge of targeted rows: an order outlives its customer, and a purge
  is the one action that would make the replay order hard.
- **A failing `Apply` does not stop the host.** The sink reports the failure on the sink row, which is retried and
  dead-lettered at its bound like any perspective row.

There is nothing to register. The EF Core Postgres driver (`.WithEFCore<TDbContext>().WithDriver.Postgres`) registers
the collective dispatcher for a host that declares a fan-out, and the dispatcher makes the executor of each model a
fan-out targets, so no `AddCollectiveExecutorEFCore<TModel>()` is needed for it. A host that composes its services
another way and declares a fan-out without a collective dispatcher is refused at startup, with the models and the line
to add in the message; a fan-out is never declared and silently never applied.

:::warning
**EF Core only.** A fan-out is routed to its rows by the perspective associations step and applied by the perspective
worker, which the EF Core Postgres driver provides. The Dapper driver provides neither, so a Dapper host that declares
a fan-out is refused at schema initialization, before it touches the database.
:::

### Design choices {#fan-out-design-choices}

| Choice | Why | Locked by |
|---|---|---|
| A fan-out reaches the sink through a perspective association to `__collective__`, not a new branch in the emit chains | The store's hot path gains no statement and no branch; an ordinary event pays nothing | `FanOutRoutingSqlTests.Outbox_AnOrdinaryEvent_GetsItsPerspectiveRow_AndNoSinkRowAsync`, `ClaimFixedCostSqlTests.StorePass_AnOrdinaryEvent_RunsNoCollectiveRoutingAsync` |
| One set-based apply path: a fan-out runs as an entry of the collective dispatcher | Batching, the apply lock, progress and reach behave the same for both kinds of entry, with no second executor to keep in step | `FanOutCollectiveDispatchTests.DispatchAsync_AFanOut_RunsOnlyTheFanOutEntriesOfItsEventAsync` |
| Declarations keep their own registry (`IPerspectiveFanOutRegistry`) | A declaration carries what a collective handler has no use for (the key column and selector, which replay needs too); the dispatcher derives its entries from it | `FanOutCollectiveDispatchTests.GetCollectiveDispatchEntries_AreTheHandlersThenEachFanOutAsync` |
| A fan-out applies only to its own wrapper, never to a collective of the same type | A type that is both runs each from its own row, once | `FanOutCollectiveDispatchTests.AppliesTo_ACollectiveEntry_NeverAppliesToAFanOutWrapperAsync` |
| The event's tenant bounds the rows | A key value is unique within a tenant, not across tenants | `FanOutApplyEFCoreTests.ARename_InOneTenant_LeavesTheSameCustomerIdInAnotherTenantAloneAsync` |
| Mark and clear, no purge ([why](#fan-out-choice-no-purge)) | Rows outlive the foreign aggregate; a purge would make replay ordering hard | `FanOutApplyEFCoreTests.ADelete_MarksTheCustomersOrders_AndRemovesNoneAsync`, `PerspectiveFanOutNoPurgeTests.NoPurge_TheSettersAFanOutSpecIsWrittenWith_OnlyAssignAsync` |
| No registration to remember: the driver registers the dispatcher and the dispatcher makes each fan-out model's executor | A declared fan-out that nothing applies is the one failure no test of the perspective itself would show | `FanOutWiringTests.ForDispatch_CreatesOneExecutorPerFanOutModelThatHasNone_AndKeepsTheRegisteredOnesAsync`, `PostgresDriverExtensionsTests.Postgres_AHostThatDeclaresAFanOut_GetsTheCollectiveDispatcher_WithNothingToAddAsync` |
| A host that cannot apply a fan-out is refused at startup | Refusing loudly beats completing rows nothing applied | `FanOutWiringTests.Validator_AFanOutWithNoCollectiveDispatcher_RefusesTheHost_NamingTheModelAndTheLineAsync`, `DapperFanOutRefusalTests.ADapperHostThatDeclaresAFanOut_IsRefusedAtSchemaInitialization_BeforeItConnectsAsync` |
| A strongly typed id key is compared by its Guid, in SQL and in memory alike | The column stores the Guid; a boxed id never equals a boxed Guid | `FanOutCollectiveDispatchTests.ScopeFilter_AStronglyTypedIdKey_MatchesTheRowWhoseIdWrapsTheStreamIdAsync` |
| A rebuild or rewind folds a row's fan-outs by the key it held, in commit order | It is the same history live applied, so live and rebuild agree; the key form makes it an index-backed read of one stream | `FanOutReplayIntegrationTests.Rebuild_AnOrderMovedToAnotherCustomer_FoldsEachCustomersRenamesOnlyWhileTheOrderIsTheirs_AsLiveAsync` |
| A received foreign stream folds in its producer's order (`ReplayEventOrder`), live and on replay ([why](#fan-out-choice-received-order)) | One order rule for received events, not one per feature | `FanOutReplayIntegrationTests.Rebuild_ARenameReceivedOutOfItsProducersOrder_FoldsInTheProducersOrderAsync`, `FanOutReplayIntegrationTests.Live_ARenameReceivedOutOfItsProducersOrder_RewindsTheOrder_AsReplayAsync` |
| A fan-out the sink applies after a newer own event rewinds the row | The live row ends in commit order without the sink ordering itself against every row's runner | `FanOutReplayIntegrationTests.Live_TheSinkAppliesAnOlderRenameAfterTheOrdersNewerEvent_RewindsTheOrder_AsReplayAsync` |
| A live write that missed an applied fan-out is found by a lookup after the write, not prevented by a per-key lock | The row's read and write are separate transactions on pooled connections, which a lock cannot span; the lookup is one read and writes only on the rare miss | `FanOutReplayIntegrationTests.Live_TheSinkCommitsARenameBetweenTheOrdersReadAndItsWrite_TheOrderIsRewound_AsReplayAsync` |
| A sync wait on the targeted perspective is answered when the set-based apply commits | The apply is when every targeted row holds the event; there is no per-row completion to wait for | `PerspectiveWorkerCollectiveSinkTests.CollectiveSink_AFanOutItApplies_AnswersASyncWaitOnEachPerspectiveTheEventFansOutToAsync` |

## Fan-out on rebuild and rewind {#fan-out-on-rebuild-and-rewind}

A rebuild never runs the sink's set-based update, so it reproduces it per row, the way it reproduces a
[collective](../messaging/collective-events#collective-replay-from-a-start). The rule is the one live follows: a
foreign event reaches a row when it was committed **while the row's key held its stream**.

```mermaid{caption="A row's fold reads each foreign stream its key takes, from the point the key took it, and folds those events among its own in commit order; a foreign event of a stream the key no longer holds is passed over." tests=["FanOutReplayIntegrationTests.Rebuild_AnOrderMovedToAnotherCustomer_FoldsEachCustomersRenamesOnlyWhileTheOrderIsTheirs_AsLiveAsync"]}
flowchart LR
  P["OrderPlaced<br/>CustomerId = c-1"] -->|"key takes c-1:<br/>read c-1's fan-outs after OrderPlaced"| R1["CustomerRenamed (c-1)<br/>folds"]
  R1 --> M["OrderMoved<br/>CustomerId = c-2"]
  M -->|"key takes c-2:<br/>read c-2's fan-outs after OrderMoved"| R2["CustomerRenamed (c-2)<br/>folds"]
  M -.->|"key no longer c-1"| R3["CustomerRenamed (c-1)<br/>passed over"]
```

- **Where a key's stream starts.** When an event of the row sets a fan-out key, the fold reads that foreign stream's
  fan-out events by its id, an index-backed read, and folds those committed after the event. A rename committed before
  `OrderPlaced` reaches no row, live or rebuilt: the order copies whatever name `OrderPlaced` carries. A rewind from a
  snapshot reads the streams the snapshot's row already holds from the snapshot, so it never folds again what the
  snapshot holds.
- **Commit order.** Each foreign event goes after every event of the row it was committed after, as a collective
  does, and among themselves a foreign stream's events keep that stream's replay order (`ReplayEventOrder`), so a
  received stream stored out of its producer's order folds in the producer's.
- **Only while the key holds the stream.** An order moved from c-1 to c-2 takes no rename of c-1 committed after the
  move, even though the fold read c-1's stream.
- **Like a collective.** A foreign event moves no checkpoint, folds once across a rewind's catch-up passes, and folds
  only into the rows the live sink reached while its apply is still in progress
  ([how far each collective folds](../messaging/collective-events#collective-replay-from-a-start)). A foreign stream
  archived through a prefix or whole is read as the rebuild reads any stream ([archived data](rebuild#archived-data)).
  The reap-boundary snapshot of an ephemeral perspective holds the foreign events committed before its boundary and
  none after it.
- **Nothing to register.** The generated fan-out entry gives its model the replay's in-memory executor, and the EF
  Core driver hands the host's fan-outs to the replay.

**Adding a fan-out to a deployed perspective rebuilds nothing** ([the choice](#fan-out-choice-no-rebuild-on-add)). Its rows take the foreign events committed from the
release on, through the sink. A row whose foreign history should apply too is folded with it by a
[rebuild](rebuild) of the perspective (or of selected streams), or by any rewind of that row; until then it keeps what
its own events set.

## Live comes out as replay {#live-comes-out-as-replay}

The sink and a row's runner run independently, so a foreign event and the row's own events can land in either order.
Each interleaving is reconciled so the live row is the one a rebuild folds:

| Interleaving | What happens |
|---|---|
| The sink applies a rename before the row's runner folds `OrderPlaced` (the update finds no row with the customer) | The runner folds the rename after `OrderPlaced` |
| The sink applies a rename committed after an own event before the runner folds that event (the event would overwrite it) | The runner folds the rename again after the event |
| The runner folds an own event committed after a rename before the sink applies the rename (the update lands last) | The sink rewinds the row, from its first own event committed after the rename |
| The sink has not applied the rename yet | The runner leaves it to the sink, whose update lands after the runner's write |
| The sink applies a received rename after a later rename of the same producer (received out of its order) | The sink rewinds the rows it reaches, from their last own event before the later rename ([why](#fan-out-choice-received-order)) |

The first two are the runner's: a live batch of a row a fan-out targets reads the foreign streams its keys hold, as a
rebuild does, and folds again each foreign event the sink has already applied that was committed after one of the
batch's events. The third is the sink's: after each fan-out it applies, `wh_rewind_fan_out_rows_applied_late`
(migration 760; 790 adds the received-order rewind) finds, by the key's index, the targeted rows whose last folded own event was committed after the
foreign event, and flags each for a [rewind](rewind) from its first own event after it. A model with no fan-out does
none of this.

One interleaving neither side sees: the runner reads the customer's stream and finds no rename, the sink commits a
rename whose update finds no row with the customer yet, and the runner then writes the order with the customer.
After each live write of a row a fan-out targets, the runner asks `wh_rewind_row_fan_outs_missed` (migration 761)
whether the sink applied a foreign event of the row's keys, committed after the row took the key, that the write did
not fold. The lookup is one read of each key's stream by the event store's `(stream_id, version)` index; only on that
rare miss does it write, creating the row's cursor if its first completion has not, and flagging the row for a rewind
from the batch's first event.
{verified: FanOutReplayIntegrationTests.Live_TheSinkCommitsARenameBetweenTheOrdersReadAndItsWrite_TheOrderIsRewound_AsReplayAsync, FanOutMissedRewindSqlTests.AMissedAppliedFanOut_RewindsTheRow_AndAnyOtherFanOutDoesNotAsync, FanOutReplayIntegrationTests.Live_ABatchThatMissedNoFanOut_FlagsNoRewindAsync}

**"Committed after the row took the key" is decided by commit sequences alone** (migration 1450, #3154). The lookup
asks `wh_collective_follows_start`, the [one rule](../messaging/collective-events#collective-replay-from-a-start) a
replay uses for whether a collective follows its start: a fan-out follows a key that names no position; an unstamped
fan-out follows every key; a stamped fan-out follows a stamped key only with a higher sequence, and never follows a key
taken at an unstamped event. 761 compared ids when either side carried no sequence. A derived id keeps its cause's
timestamp, so a rename derived from an older cause that committed after the key sorted before the key's event by id:
while the key's event was unstamped, the lookup missed it and did not rewind the row, the stamper then numbered the
rename after the key, and a replay folded it, so the live row and its replay differed. The lookup keeps its name and
arguments, so an instance of an earlier release calls it unchanged. The key a row took carries its event's commit
sequence (`FanOutKeyTaken`), and the replay's fold of a row's fan-outs uses the same rule, so live and replay agree.
{verified: FanOutReplayIntegrationTests.Live_TheRaceWithTheKeyUnstamped_AndARenameDerivedFromAnOlderCause_ComesOutAsItsReplay_OnceStampedAsync, FanOutMissedRewindSqlTests.AKeyWithNoStart_FollowsEveryEventAsync, FanOutMissedRewindSqlTests.AKeyTakenAtAnUnstampedEvent_IsFollowedByAnUnstampedFanOut_AndByNoStampedOne_WhateverTheirIdsAsync, FanOutMissedRewindSqlTests.AStampedKey_IsFollowedByAnUnstampedFanOut_WhoseIdSortsBeforeItAsync, StreamOrderOneImplementationGuardTests.TheMissedFanOutLookup_ReadsTheOneFollowsRuleAsync, CollectiveFollowsStartAgreementTests.AStartsFollows_AndTheLookupsNaming_AgreeOnEveryCaseAsync}

The lookup is conservative: a rename the sink completed after the write and before the lookup is counted as missed
too, and that row is rewound for nothing. The rewind's replay still comes out as the live row, so the only cost is the
rewind.

## Sync waits on a fan-out perspective {#fan-out-sync-waits}

A sync wait on the perspective a foreign event fans out to (for example `[AwaitPerspectiveSync(typeof(OrderSummaryProjection),
EventTypes = [typeof(CustomerRenamed)])]`) completes when the sink's set-based apply of the event commits: every row it
targets then holds it, whether it changed one row, many or none. The sink marks the event applied and processed under
each perspective that fans it out, once per event, however many keys of the perspective's model it targets by.
A fan-out fires no lifecycle stage of its own per row; the event's own stream's perspectives fire theirs.


## Fan-out design choices {#fan-out-decisions}

The fan-out design was decided on [#2275](https://github.com/whizbang-lib/whizbang/issues/2275#issuecomment-7169844787) (2026-11-25), from the design discussion before it; two choices were
settled while it was built. Each choice below says what it is, why, and the test that fails if it flips. The tests
link back here.

```mermaid{caption="Where each decided choice sits on the two paths a fan-out runs: live through the sink's set-based update, and on rebuild or rewind through the row's fold." tests=["FanOutReplayApplierTests.InterleaveFanOutsAsync_MergesByCommitOrder_NeverByEventIdAsync", "PerspectiveFanOutAnalyzerTests.Whiz124_APredicateInsteadOfAKey_IsAnError_AndNothingIsRegisteredAsync"]}
flowchart LR
  E["Customer event<br/>(the producer writes nothing new)"] --> S["collective sink:<br/>one set-based UPDATE"]
  S -->|"WHERE key = stream<br/>AND tenant = event's"| R[("targeted rows:<br/>setters only, no purge")]
  E --> F["rebuild or rewind of a row:<br/>merge by commit order"]
  F -->|"received streams in<br/>ReplayEventOrder"| R
```

### One set-based path, and nothing new on the wire {#fan-out-choice-one-path}

**Choice.** A fan-out is option C of the issue: the consuming perspective declares it, and it runs as an entry of the
collective dispatcher, on the collective executor and the collective replay applier. The producer writes no new event,
and no fan-out event is written on the write side (option B).

**Why.** It reuses the set-update and replay machinery that exists, with its batching, apply lock, progress and reach,
and an ordinary event pays nothing: the fan-out type reaches the sink through the perspective association insert the
store already runs.

**Locked by** `FanOutCollectiveDispatchTests.DispatchAsync_AFanOut_RunsOnlyTheFanOutEntriesOfItsEventAsync` and
`FanOutRoutingSqlTests.Outbox_AFanOutEvent_GetsOneSinkRow_ThoughItCarriesNoCollectiveFlagAsync` (an event the producer
wrote with no flag gets its sink row).

### A key column, never an expression {#fan-out-choice-key-only}

**Choice.** `Targets` is `FanOut.By<TModel>(row => row.Key)`: one property of the model, a `[PhysicalField]` with
`[Indexed]`, holding a stream id. A predicate, a call or a choice between two keys is refused (WHIZ124) and never
registered. The predicate form ("(b) by predicate" in the discussion) waits for a real case.

**Why.** The key makes the live update and the replay both index-backed: the update finds its rows by the key's index,
and a rebuild reads one foreign stream per key value by `(stream_id, version)`. A predicate would make a rebuild scan
every foreign event for each row.

**Locked by** `PerspectiveFanOutAnalyzerTests.Whiz124_APredicateInsteadOfAKey_IsAnError_AndNothingIsRegisteredAsync` and
`PerspectiveFanOutAnalyzerTests.AKeyThatBreaksOneRule_IsReportedForThatRuleAloneAsync`.

### The key changes only through the row's own events {#fan-out-choice-key-from-own-events}

**Choice.** No fan-out `Apply` and no `[CollectiveApplyFor]` handler assigns a fan-out key (WHIZ128).

**Why.** A replay finds a row's foreign events from the keys its own events gave it. A key a foreign event could set
would have to be discovered from every foreign stream, which is the scan the key form avoids.

**Locked by** `PerspectiveFanOutAnalyzerTests.Whiz128_ASetThatAssignsTheKey_IsAnErrorAsync`.

### Mark and clear, never purge {#fan-out-choice-no-purge}

**Choice.** A fan-out's `Apply` returns a collective spec, whose setters only assign. A foreign delete sets a flag or
clears the copied fields; no targeted row is removed. A purge action for targeted rows is not in 1.0.

**Why.** An order outlives its customer, and a purge is the one action that would make the replay order hard: a purged
row has no own event left to fold the foreign events after. The contract holds it, so no fan-out can express a removal.

**Locked by** `PerspectiveFanOutNoPurgeTests.NoPurge_AFanOutApplyThatReturnsAPurge_DoesNotCompileAsync`,
`PerspectiveFanOutNoPurgeTests.NoPurge_TheSettersAFanOutSpecIsWrittenWith_OnlyAssignAsync` and
`FanOutApplyEFCoreTests.ADelete_MarksTheCustomersOrders_AndRemovesNoneAsync`.

### Replay merges by commit order {#fan-out-choice-commit-order}

**Choice.** A rebuild or rewind merges a row's own events and the foreign events that target it by commit order, never
by event id, and folds a foreign event only while the row's key holds its stream.

**Why.** Commit order is already global, and it is the order live applied them in, so a late rename comes out right on
live, rewind and rebuild alike. An event id records when its producer minted it, not when this store committed it, and
a derived id keeps its cause's timestamp. So a fan-out with no commit sequence yet is not placed by its id either: an
unstamped fan-out folds after the row's stamped events, since the stamper will number it after them (#3192), as live
applied it.

**Locked by** `FanOutReplayIntegrationTests.Rebuild_WithTheStamperBehind_FoldsAnUnstampedRenameAfterTheStampedEventItCommittedAfter_AsLiveAsync`,
`FanOutReplayApplierTests.InterleaveFanOutsAsync_MergesByCommitOrder_NeverByEventIdAsync`,
`FanOutReplayApplierTests.ApplyInMemory_FoldsAFanOut_OnlyWhileTheRowsKeyHoldsItsStream_ThroughEachFanOutOfItsTypeAsync`
and `FanOutReplayIntegrationTests.Rebuild_AnOrderMovedToAnotherCustomer_FoldsEachCustomersRenamesOnlyWhileTheOrderIsTheirs_AsLiveAsync`.

### Received foreign events follow the replay order, live and on replay {#fan-out-choice-received-order}

**Choice.** A foreign stream received from another service folds in the order a replay gives that stream
(`ReplayEventOrder`, the rule #1627 and #1629 settle on), with no fan-out-specific rule, and the live row comes out the
same. The sink applies received fan-outs in the order this service stored them; when it applies one that precedes, in
its producer's order, a fan-out it already applied to the same key's rows, each row it reaches is rewound from its last
own event before that fan-out, so the rewind folds both in the producer's order
(`wh_rewind_fan_out_rows_applied_late`, migration 790, [#2651](https://github.com/whizbang-lib/whizbang/issues/2651)).
The producer's order is that of the [stream order rule](../event-store/origin-version-order) in force: once every live
instance of the service has reached rule 2, two fan-outs of one producer that both carry an origin stream version are
ordered by it, and by the commit sequence only when either lacks one (migration 1205).
{verified: FanOutLateApplyRewindSqlTests.UnderRuleTwo_AFanOutStampedAfterTheOneItPrecedes_IsOrderedByItsOriginVersionAsync}

**The verdict reads the one order** (migration 1393, #3132). Whether an applied fan-out follows the late one is read
from [`wh_received_stream_order`](../../operations/infrastructure/resequencing-received-streams#the-order), the one SQL
implementation of a received stream's order, over the key stream's events of the fan-out's types: the read the rows'
replay folds and orders (`CollectiveReplayApplier.InterleaveFanOutsAsync` reads those types and orders them by
`ReplayEventOrder`). Every applied fan-out from the same producer that this order puts after the late one, and that was
committed before it, follows it, and each row is rewound from its last own event before the earliest of them. The
check once compared the late event with each applied fan-out alone, by origin position, then origin stream version,
then id. A pair cannot see that the replay places an event without a position before the first of its origin's
positioned events whose running maximum passes it, which can be an event before either of the two: an applied fan-out
the replay folds after the late one was read as before it, and the row was rewound from too late a point, or not at
all. A read of the fan-out's types is ordered on its own, as the replay reads it, never cut from the whole stream's
order.
{verified: FanOutLateApplyRewindSqlTests.AnUnpositionedFanOutAppliedLate_IsFollowedByEveryFanOutTheReplayPutsAfterIt_SoTheRowRewindsFromBeforeTheEarliestAsync, FanOutLateApplyRewindSqlTests.OverGeneratedKeyStreams_TheRowIsRewoundFromBeforeTheEarliestFanOutTheReplayFoldsAfterTheLateOneAsync}

**Why.** One order rule for received events, not two: a rename this service stored before an earlier one of the same
producer folds in the producer's order, on a rebuild and on the live row alike. The check is one read of the key's
stream after the apply, on the sink path only; a local event runs nothing, and in-order delivery finds nothing and
writes nothing (measured on a million-event store: 0.04 ms and 13 buffers warm, 0.27 ms cold).

**Locked by** `FanOutReplayApplierTests.InterleaveFanOutsAsync_PutsAReceivedStreamsFanOutsInItsProducersOrderAsync`,
`FanOutReplayIntegrationTests.Rebuild_ARenameReceivedOutOfItsProducersOrder_FoldsInTheProducersOrderAsync`,
`FanOutReplayIntegrationTests.Live_ARenameReceivedOutOfItsProducersOrder_RewindsTheOrder_AsReplayAsync`,
`FanOutReplayIntegrationTests.Live_RenamesReceivedInTheirProducersOrder_RewindNothing_AsReplayAsync`,
`FanOutReplayIntegrationTests.Live_AnOwnEventFoldedBetweenTwoRenamesReceivedOutOfOrder_RewindsTheOrder_AsReplayAsync`,
`FanOutLateApplyRewindSqlTests.OnlyAnAppliedFanOutOfTheTypesFromTheSameProducerThatFollowsIt_RewindsAsync`,
`FanOutLateApplyRewindSqlTests.OverGeneratedKeyStreams_TheRowIsRewoundFromBeforeTheEarliestFanOutTheReplayFoldsAfterTheLateOneAsync`
and `StreamOrderOneImplementationGuardTests.NoSqlFunction_DecidesAReceivedStreamsOrderInline_OutsideTheOneImplementationAsync`.

### A late foreign event rewinds the rows it reached {#fan-out-choice-late-rewinds}

**Choice.** A foreign event the sink applies after a row folded a newer own event rewinds that row, by the same rule a
row's own late events follow ([Live comes out as replay](#live-comes-out-as-replay)).

**Why.** The live row ends in commit order without the sink ordering itself against every row's runner.

**Locked by** `PerspectiveWorkerCollectiveSinkTests.CollectiveSink_AFanOutItApplies_AsksEachFanOutOfItsTypeToRewindTheRowsItReachedLateAsync`
and `FanOutReplayIntegrationTests.Live_TheSinkAppliesAnOlderRenameAfterTheOrdersNewerEvent_RewindsTheOrder_AsReplayAsync`.

### A lookup after the write, not a per-key lock {#fan-out-choice-lookup-not-lock}

**Choice.** A live write that missed a fan-out the sink applied is found by one lookup after the write, which rewinds the
row only on a miss (decided 2026-11-28, replacing the per-key lock the plan first proposed). A model with no fan-out
runs no lookup.

**Why.** The row's read and write are separate transactions on pooled connections, which a lock cannot span. The lookup
is one index read and writes only on the rare miss.

**Locked by** `FanOutReplayIntegrationTests.Live_TheSinkCommitsARenameBetweenTheOrdersReadAndItsWrite_TheOrderIsRewound_AsReplayAsync`
and `FanOutReplayIntegrationTests.Live_ABatchThatMissedNoFanOut_FlagsNoRewindAsync`.

### A fan-out `Apply` is pure {#fan-out-choice-pure-apply}

**Choice.** A fan-out's `Apply` depends on nothing but the row and the event (WHIZ106), and is held to the determinism
checks every `Apply` has.

**Why.** A rebuild folds it per row in memory, as it folds a collective spec, so it must give the same change every time.

**Locked by** `PerspectiveFanOutPurityTests.Whiz106_ASetThatReadsStateBesidesTheRowAndTheEvent_IsAnErrorAsync`.

### The event's tenant bounds the rows {#fan-out-choice-tenant}

**Choice.** A fan-out targets rows of the event's tenant only; an event with no tenant targets nothing. Cross-tenant
fan-out is not in 1.0.

**Why.** A key value is unique within a tenant, not across tenants.

**Locked by** `FanOutCollectiveDispatchTests.ScopeFilter_MatchesTheRowsWhoseKeyIsTheStream_InTheEventsTenantOnlyAsync`,
`FanOutApplyEFCoreTests.ARename_InOneTenant_LeavesTheSameCustomerIdInAnotherTenantAloneAsync` and
`PerspectiveWorkerCollectiveSinkTests.FanOut_AnEventWithNoTenant_TargetsNothing_AndItsRowIsCompletedAsync`.

### Adding a fan-out to a deployed perspective rebuilds nothing {#fan-out-choice-no-rebuild-on-add}

**Choice.** A release that adds a fan-out writes its route to the sink and runs the standby handshake, and rebuilds
nothing. Rows take the foreign events committed from the release on; a rebuild or any rewind of a row folds the earlier
ones. The stream-integrity coverage audit leaves the sink out, so the history stored before the release is never
reported as a gap ([Phase L](../../resilience/stream-integrity#phase-l-local-perspective-coverage-audit)).

**Why.** A rebuild of a deployed perspective is the operator's call, not a side effect of a release. The sink has no
runner and no rows of its own, so a gap reported for it would ask, every audit, for a rebuild that cannot happen.

**Locked by** `FanOutRoutingSqlTests.AddingAFanOut_ToADeployedService_ReportsNoCoverageGap_ForHistoryStoredBeforeItAsync`.

### Only the EF Core driver applies a fan-out {#fan-out-choice-ef-core-only}

**Choice.** A Dapper host that declares a fan-out is refused at schema initialization, and a host with no collective
dispatcher is refused at startup. Dapper and EF Core in one host is not supported.

**Why.** A fan-out is routed by the perspective associations step and applied by the perspective worker, which only the
EF Core Postgres driver provides. Refusing loudly beats a fan-out that is declared and never applied.

**Locked by** `DapperFanOutRefusalTests.ADapperHostThatDeclaresAFanOut_IsRefusedAtSchemaInitialization_BeforeItConnectsAsync`
and `FanOutWiringTests.Validator_AFanOutWithNoCollectiveDispatcher_RefusesTheHost_NamingTheModelAndTheLineAsync`.

### A sync wait is answered when the set-based apply commits {#fan-out-choice-sync-at-apply}

**Choice.** A sync wait on a perspective an event fans out to completes when the sink's apply of it commits, once per
perspective; no lifecycle stage fires per targeted row.

**Why.** The apply is when every targeted row holds the event; there is no per-row completion to wait for.

**Locked by** `PerspectiveWorkerCollectiveSinkTests.CollectiveSink_AFanOutItApplies_AnswersASyncWaitOnEachPerspectiveTheEventFansOutToAsync`.

### The member is named `Apply`

Decided 2026-11-27; the reason is under [Why the member is `Apply`](#why-apply). The compiler holds it: the
interface's member is `Apply(TEvent)`, so a declaration that names it otherwise does not implement the fan-out.

A worked example of every choice above is the `samples/CustomerFanOut` sample in the library repository: an order
perspective that takes a customer's rename and delete.

---

## Storage & Checkpointing

### Storage

Multi-stream perspectives use the **same generated per-model tables** (`wh_per_<model>`) as single-stream perspectives. The row's `id` column stores the **partition key** (instead of the stream ID):

- `Guid` partition keys are stored as-is.
- `string` and other partition key types are converted to a **deterministic Guid** via an MD5 hash of their string representation (see `EFCorePostgresPerspectiveStore._convertPartitionKeyToGuid`).

The store exposes partition-key access via `GetByPartitionKeyAsync<TPartitionKey>(...)` and `UpsertByPartitionKeyAsync<TPartitionKey>(...)`.

### Cursor Tracking

Perspective progress is tracked in `wh_perspective_cursors`, keyed by `(stream_id, perspective_name)`:

```sql{title="Cursor Tracking" description="Perspective cursor table schema" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Checkpointing"]}
-- Perspective Cursors - Read model projection tracking (checkpoint-style)
CREATE TABLE IF NOT EXISTS wh_perspective_cursors (
  stream_id UUID NOT NULL,
  perspective_name TEXT NOT NULL,
  last_event_id UUID NOT NULL,
  status SMALLINT NOT NULL DEFAULT 0,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  error TEXT NULL,
  CONSTRAINT pk_perspective_cursors PRIMARY KEY (stream_id, perspective_name)
);
```

---

## Testing Multi-Stream Perspectives

### Unit Tests

```csharp{title="Unit Tests" description="Unit Tests" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "Unit", "Tests"] tests=["IGlobalPerspectiveForTests.GlobalPerspective_HasGetPartitionKeyMethod_ExtractsPartitionFromEventAsync", "IGlobalPerspectiveForTests.GlobalPerspective_ApplyMethod_IsPureFunctionAsync", "IGlobalPerspectiveForTests.GlobalPerspective_EventsFromDifferentStreams_UpdateSamePartitionAsync"]}
using TUnit.Assertions;
using TUnit.Core;

public class CustomerStatisticsPerspectiveTests {
  [Test]
  public async Task GetPartitionKey_OrderCreatedEvent_ReturnsCustomerIdAsync() {
    // Arrange
    var perspective = new CustomerStatisticsPerspective();
    var @event = new OrderCreatedEvent {
      OrderId = Guid.NewGuid(),
      CustomerId = Guid.Parse("abc-123"),
      Total = 100m
    };

    // Act
    var partitionKey = perspective.GetPartitionKey(@event);

    // Assert
    await Assert.That(partitionKey).IsEqualTo(Guid.Parse("abc-123"));
  }

  [Test]
  public async Task Apply_OrderCreatedEvent_IncrementsCountersAsync() {
    // Arrange
    var perspective = new CustomerStatisticsPerspective();
    var currentData = new CustomerStatisticsDto {
      CustomerId = Guid.Parse("abc-123"),
      TotalOrders = 5,
      TotalSpent = 500m
    };
    var @event = new OrderCreatedEvent {
      CustomerId = Guid.Parse("abc-123"),
      Total = 100m,
      CreatedAt = DateTime.UtcNow
    };

    // Act
    var result = perspective.Apply(currentData, @event);

    // Assert
    await Assert.That(result.TotalOrders).IsEqualTo(6);
    await Assert.That(result.TotalSpent).IsEqualTo(600m);
    await Assert.That(currentData.TotalOrders).IsEqualTo(5);  // Not mutated!
  }

  [Test]
  public async Task Apply_MultipleEvents_SamePartition_AggregatesCorrectlyAsync() {
    // Arrange
    var perspective = new CustomerStatisticsPerspective();
    var emptyData = new CustomerStatisticsDto {
      CustomerId = Guid.Parse("abc-123")
    };

    var event1 = new OrderCreatedEvent {
      CustomerId = Guid.Parse("abc-123"),
      Total = 100m,
      CreatedAt = DateTime.UtcNow
    };

    var event2 = new OrderCreatedEvent {
      CustomerId = Guid.Parse("abc-123"),
      Total = 200m,
      CreatedAt = DateTime.UtcNow.AddMinutes(5)
    };

    // Act - apply events sequentially
    var afterEvent1 = perspective.Apply(emptyData, event1);
    var afterEvent2 = perspective.Apply(afterEvent1, event2);

    // Assert
    await Assert.That(afterEvent2.TotalOrders).IsEqualTo(2);
    await Assert.That(afterEvent2.TotalSpent).IsEqualTo(300m);
  }
}
```

---

## Best Practices

### DO ✅

- ✅ Use `GetPartitionKey()` as pure function (deterministic)
- ✅ Use `Apply()` as pure function (no I/O, returns new instance)
- ✅ Partition by stable identifiers (CustomerId, TenantId, Category)
- ✅ Handle null `currentData` defensively (first event for partition)
- ✅ Use partition keys that make sense for your domain
- ✅ Test partition key extraction separately
- ✅ Test Apply logic independently

### DON'T ❌

- ❌ Perform I/O in `GetPartitionKey()` or `Apply()`
- ❌ Use non-deterministic partition keys (Guid.NewGuid(), DateTime.Now)
- ❌ Mutate `currentData` in `Apply()`
- ❌ Partition by high-cardinality keys (RequestId, MessageId)
- ❌ Mix single-stream and multi-stream patterns (choose one)
- ❌ Forget to handle null `currentData` (first event case)

---

## Limitations (v1.0.0)

1. **Up to 50 event types** per `IGlobalPerspectiveFor` implementation, the same as `IPerspectiveFor` and `IPerspectiveWithActionsFor`; implement it again for more
2. **Partition key must be notnull** (`where TPartitionKey : notnull`)
3. **Model must be class** (`where TModel : class`)
4. **No built-in UI for v1.0.0** (manual perspective registration)

**More than 50 events**: implement `IGlobalPerspectiveFor` again on the same class; the generator merges every implementation's events.

---

## Further Reading

**Core Concepts**:
- [Perspectives](perspectives.md) - Single-stream perspectives (IPerspectiveFor)
- [Keyed Perspectives](keyed-perspectives.md) - One stream projected into many rows (IRouteOne, IRouteMany)
- [Lenses](../lenses/lenses.md) - Query interfaces for read models
- [StreamId Attribute](../../extending/attributes/streamid.md) - Stream identification

**Source Generators**:
- [Perspective Discovery](../../extending/source-generators/perspective-discovery.md) - Auto-discovery and runner generation

**Data Access**:
- [Perspective Storage](../../data/perspectives-storage.md) - Read model persistence
- [Event Store](../../data/event-store.md) - Event sourcing foundation

**Workers**:
- [Perspective Worker](../../operations/workers/perspective-worker.md) - Checkpoint processing and runtime

**External Resources**:
- [Marten MultiStreamProjection](https://martendb.io/events/projections/multi-stream-projections.html) - Inspiration for this pattern

---

*Version 1.0.0 - Foundation Release | Last Updated: 2025-12-22*

---
title: Inventory Service
pageType: tutorial
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Tutorial
order: 3
description: >-
  Build the Inventory Worker - event subscription, stock reservations,
  compensation, and perspectives
tags: 'tutorial, inventory-service, event-driven, perspectives, compensation'
codeReferences:
  - samples/ECommerce/ECommerce.InventoryWorker/Program.cs
  - >-
    samples/ECommerce/ECommerce.InventoryWorker/Receptors/ReserveInventoryReceptor.cs
  - >-
    samples/ECommerce/ECommerce.InventoryWorker/Perspectives/InventoryLevelsPerspective.cs
  - samples/ECommerce/ECommerce.InventoryWorker/Lenses/InventoryLens.cs
  - >-
    samples/ECommerce/ECommerce.Contracts/Commands/ReserveInventoryCommand.cs
  - samples/ECommerce/ECommerce.Contracts/Events/InventoryReservedEvent.cs
  - samples/ECommerce/ECommerce.Contracts/Events/InventoryReleasedEvent.cs
  - samples/ECommerce/ECommerce.Contracts/Lenses/InventoryLevelDto.cs
testReferences:
  - >-
    samples/ECommerce/tests/ECommerce.InventoryWorker.Tests/Receptors/RestockInventoryReceptorTests.cs
  - >-
    samples/ECommerce/tests/ECommerce.InventoryWorker.Tests/Receptors/AdjustInventoryReceptorTests.cs
  - >-
    samples/ECommerce/tests/ECommerce.RabbitMQ.Integration.Tests/Workflows/RestockInventoryWorkflowTests.cs
lastMaintainedCommit: '01f07906'
---

# Inventory Service

Build the **Inventory Worker** - a background service that reacts to `OrderCreatedEvent`, handles inventory commands, returns `InventoryReservedEvent` for Whizbang to cascade, and maintains read models via perspectives.

:::note
This is **Part 2** of the ECommerce Tutorial. Complete [Order Management](order-management.md) first.
:::

---

## What You'll Build

```mermaid{caption="Inventory Worker flow: a ReserveInventoryCommand arrives from Azure Service Bus, is deduped through wh_inbox, handled by ReserveInventoryReceptor which appends to the event store and outbox, the InventoryLevels perspective materializes the read model, and InventoryReservedEvent is published back to the bus."}
flowchart TD
    subgraph ISA["Inventory Service Architecture"]
        ASBIn["Azure Service Bus"]
        Inbox["wh_inbox<br/>(Exactly-Once)"]
        Receptor["ReserveInventoryReceptor<br/>- Check stock<br/>- Reserve units<br/>- Return event"]
        EventStore["wh_event_store (Event Store)"]
        OutboxTable["wh_outbox (Outbox)"]
        Perspective["InventoryLevelsPerspective<br/>(Read Model)"]
        ASBOut["Azure Service Bus<br/>InventoryReservedEvent"]

        ASBIn -->|"ReserveInventoryCommand"| Inbox
        Inbox --> Receptor
        Receptor --> EventStore
        Receptor --> OutboxTable
        EventStore --> Perspective
        OutboxTable --> ASBOut
    end

    class ASBIn,ASBOut,OutboxTable layer-command
    class Inbox,Receptor layer-core
    class EventStore layer-event
    class Perspective layer-read
```

**Features**:
- ✅ Reaction to `OrderCreatedEvent` (one `ReserveInventoryCommand` per order line)
- ✅ Command subscription via the command inbox topic (`inbox.ecommerce.contracts.commands`)
- ✅ Inbox pattern (exactly-once processing, framework-managed)
- ✅ Inventory reservation logic
- ✅ Compensation event (`InventoryReleasedEvent`)
- ✅ Perspective read model (`InventoryLevelsPerspective`)
- ✅ Lens queries over materialized data

---

## Step 1: Define Messages

### ReserveInventoryCommand

**ECommerce.Contracts/Commands/ReserveInventoryCommand.cs**:

```csharp{title="ReserveInventoryCommand" description="**ECommerce." category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "ReserveInventory", "Command"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (RestockInventoryReceptorTests), which is outside the core unit-test coverage map"}
using Whizbang.Core;
using Whizbang.Core.Attributes;

namespace ECommerce.Contracts.Commands;

/// <summary>
/// Command to reserve inventory for an order
/// </summary>
[PinnedId("6bfe1dee-7a31-4d73-9481-170817327096")]
public record ReserveInventoryCommand : ICommand {
  public required OrderId OrderId { get; init; }
  [StreamId]
  public required ProductId ProductId { get; init; }
  public int Quantity { get; init; }
}
```

### InventoryReservedEvent

**ECommerce.Contracts/Events/InventoryReservedEvent.cs**:

```csharp{title="InventoryReserved Event" description="**ECommerce." category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "InventoryReserved", "Event"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (RestockInventoryReceptorTests), which is outside the core unit-test coverage map"}
using Whizbang.Core;
using Whizbang.Core.Attributes;

namespace ECommerce.Contracts.Events;

/// <summary>
/// Event published when inventory is successfully reserved
/// </summary>
[PinnedId("f692e4bc-219c-4a61-82f3-337469454e1b")]
public record InventoryReservedEvent : IEvent {
  public required string OrderId { get; init; }
  [StreamId]
  public required Guid ProductId { get; init; }
  public int Quantity { get; init; }
  public DateTime ReservedAt { get; init; }
}
```

### InventoryReleasedEvent (Compensation)

**ECommerce.Contracts/Events/InventoryReleasedEvent.cs**:

```csharp{title="InventoryReleased Event (Compensation)" description="**ECommerce." category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "InventoryReleased", "Event"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (AdjustInventoryReceptorTests), which is outside the core unit-test coverage map"}
using Whizbang.Core;
using Whizbang.Core.Attributes;

namespace ECommerce.Contracts.Events;

/// <summary>
/// Event published when previously reserved inventory is released (e.g., order cancelled)
/// </summary>
[PinnedId("098a6dcd-438d-47ba-808a-d63f057555bf")]
public record InventoryReleasedEvent : IEvent {
  public required string OrderId { get; init; }
  [StreamId]
  public required Guid ProductId { get; init; }
  public int Quantity { get; init; }
  public DateTime ReleasedAt { get; init; }
}
```

**Why two events?**
- Success path: `InventoryReservedEvent` moves the order flow forward
- Compensation path: `InventoryReleasedEvent` returns stock when a downstream step (e.g., payment) fails

Note the `[StreamId]` on `ProductId`: inventory events are streamed **per product**, so perspective updates for the same product are processed in order.

---

## Step 2: Persistence (Framework-Managed)

:::updated
Earlier drafts hand-wrote `inventory`, `inventory_reservations`, and `inbox` tables with raw SQL. Whizbang provisions its own tables from the `[WhizbangDbContext]` attribute and perspective discovery: `wh_inbox` (exactly-once dedup), `wh_outbox`, `wh_event_store`, and one table per perspective model (e.g., `wh_per_inventory_level` for `InventoryLevelDto`; see [Perspective Table Naming](../../fundamentals/perspectives/table-naming)). No migration SQL is required for the messaging infrastructure.
:::

**ECommerce.InventoryWorker/InventoryDbContext.cs** follows the same pattern as the Order Service:

```csharp{title="Step 2: Persistence" description="**ECommerce." category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Persistence", "DbContext"] unverified="host/DI wiring — not exercised by a test"}
using Microsoft.EntityFrameworkCore;
using Whizbang.Data.EFCore.Custom;

namespace ECommerce.InventoryWorker;

[WhizbangDbContext(Schema = "inventory")]
public partial class InventoryDbContext(DbContextOptions<InventoryDbContext> options) : DbContext(options) {
  // DbSet properties and OnModelCreating are auto-generated in partial class
}
```

The `Schema = "inventory"` argument places all of this service's tables in the PostgreSQL `inventory` schema (each service gets its own schema).

---

## Step 3: Implement Receptor

**ECommerce.InventoryWorker/Receptors/ReserveInventoryReceptor.cs**:

```csharp{title="Step 3: Implement Receptor" description="**ECommerce." category="Example" difficulty="ADVANCED" tags=["Learn", "Tutorial", "Step", "Implement"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (RestockInventoryReceptorTests), which is outside the core unit-test coverage map"}
using ECommerce.Contracts.Commands;
using ECommerce.Contracts.Events;
using Whizbang.Core;

namespace ECommerce.InventoryWorker.Receptors;

/// <summary>
/// Handles ReserveInventoryCommand and returns InventoryReservedEvent, which Whizbang cascades.
/// </summary>
public class ReserveInventoryReceptor(ILogger<ReserveInventoryReceptor> logger) : IReceptor<ReserveInventoryCommand, InventoryReservedEvent> {
  public ValueTask<InventoryReservedEvent> HandleAsync(
    ReserveInventoryCommand message,
    CancellationToken cancellationToken = default) {

    logger.LogInformation(
      "Reserving {Quantity} units of product {ProductId} for order {OrderId}",
      message.Quantity,
      message.ProductId,
      message.OrderId);

    // Check inventory availability (business logic would go here)
    // In a real system, this would query a lens over the InventoryLevels perspective

    // Returned, not published: the returned event is the cascade.
    return ValueTask.FromResult(new InventoryReservedEvent {
      OrderId = message.OrderId.Value.ToString(),
      ProductId = message.ProductId.Value,
      Quantity = message.Quantity,
      ReservedAt = DateTime.UtcNow
    });
  }
}
```

The command itself comes from a second receptor, which reacts to the Order Service's `OrderCreatedEvent` and returns one `ReserveInventoryCommand` per order line. Whizbang cascades returned commands as it does returned events, so each one reaches `ReserveInventoryReceptor`.

**ECommerce.InventoryWorker/Receptors/OrderInventoryReceptor.cs** (condensed from the sample):

```csharp{title="Step 3: React to OrderCreatedEvent" description="**ECommerce." category="Example" difficulty="ADVANCED" tags=["Learn", "Tutorial", "Step", "Implement"] unverified="tutorial worked-example, exercised by the ECommerce sample suite (OrderInventoryReceptorTests), which is outside the core unit-test coverage map"}
public class OrderInventoryReceptor(ILogger<OrderInventoryReceptor> logger) : IReceptor<OrderCreatedEvent, ReserveInventoryCommand[]> {
  public ValueTask<ReserveInventoryCommand[]> HandleAsync(
    OrderCreatedEvent message,
    CancellationToken cancellationToken = default) {

    logger.LogInformation(
      "Order {OrderId} created, reserving inventory for its {LineCount} lines",
      message.OrderId,
      message.LineItems.Count);

    return ValueTask.FromResult<ReserveInventoryCommand[]>([.. message.LineItems.Select(line => new ReserveInventoryCommand {
      OrderId = message.OrderId,
      ProductId = line.ProductId,
      Quantity = line.Quantity
    })]);
  }
}
```

**Key patterns**:
- ✅ **`ValueTask<TResponse> HandleAsync(TMessage, CancellationToken)`** — the receptor contract
- ✅ **Returning is emitting**: each receptor returns its message and Whizbang [cascades](../../fundamentals/dispatcher/message-cascade) it (stores it and sends it to the other services). Neither receptor takes an `IDispatcher`: returning a message and also publishing it would emit it twice
- ✅ **No hand-rolled SQL**: stock state lives in the `InventoryLevels` perspective, updated from events
- ✅ **Compensation**: a failure path would return `InventoryReleasedEvent` instead
- ✅ **Transactional**: event store append + outbox insert are atomic inside the framework

---

## Step 4: Perspective (Read Model)

Perspectives are **pure functions** — `Apply(currentData, event)` returns a new model. No I/O, no side effects; Whizbang's perspective runner handles loading, saving, and checkpointing.

**Model** (**ECommerce.Contracts/Lenses/InventoryLevelDto.cs**):

```csharp{title="Step 4: Perspective Model" description="**ECommerce." category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Step", "Perspective"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (RestockInventoryWorkflowTests), which is outside the core unit-test coverage map"}
using Whizbang;
using Whizbang.Core;

namespace ECommerce.Contracts.Lenses;

[WhizbangSerializable]
public record InventoryLevelDto {
  [StreamId]
  public Guid ProductId { get; init; }
  public int Quantity { get; init; }
  public int Reserved { get; init; }
  public int Available { get; init; }
  public DateTime LastUpdated { get; init; }
}
```

**Perspective** (**ECommerce.InventoryWorker/Perspectives/InventoryLevelsPerspective.cs**, condensed):

```csharp{title="Step 4: Perspective (Read Model)" description="**ECommerce." category="Example" difficulty="ADVANCED" tags=["Learn", "Tutorial", "Step", "Perspective"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (RestockInventoryWorkflowTests), which is outside the core unit-test coverage map"}
using ECommerce.Contracts.Events;
using ECommerce.Contracts.Lenses;
using Whizbang.Core.Perspectives;

namespace ECommerce.InventoryWorker.Perspectives;

/// <summary>
/// Materializes inventory events into InventoryLevelDto perspective.
/// Pure functions - no I/O, no side effects, deterministic.
/// </summary>
public class InventoryLevelsPerspective :
  IPerspectiveFor<InventoryLevelDto, ProductCreatedEvent, InventoryRestockedEvent, InventoryReservedEvent, InventoryAdjustedEvent> {

  /// <summary>New products start at 0 quantity. (The full sample also preserves
  /// existing quantities here if a restock event was processed first.)</summary>
  public InventoryLevelDto Apply(InventoryLevelDto currentData, ProductCreatedEvent @event) {
    return new InventoryLevelDto {
      ProductId = @event.ProductId,
      Quantity = 0,
      Reserved = 0,
      Available = 0,
      LastUpdated = @event.CreatedAt
    };
  }

  /// <summary>Restock sets a new total; preserves reserved count.</summary>
  public InventoryLevelDto Apply(InventoryLevelDto currentData, InventoryRestockedEvent @event) {
    var reserved = currentData?.Reserved ?? 0;
    return new InventoryLevelDto {
      ProductId = @event.ProductId,
      Quantity = @event.NewTotalQuantity,
      Reserved = reserved,
      Available = @event.NewTotalQuantity - reserved,
      LastUpdated = @event.RestockedAt
    };
  }

  /// <summary>Reservation increments the reserved count.</summary>
  public InventoryLevelDto Apply(InventoryLevelDto currentData, InventoryReservedEvent @event) {
    if (currentData == null) {
      return null!; // PerspectiveRunner will handle null return (skip)
    }

    var newReserved = currentData.Reserved + @event.Quantity;
    return new InventoryLevelDto {
      ProductId = currentData.ProductId,
      Quantity = currentData.Quantity,
      Reserved = newReserved,
      Available = currentData.Quantity - newReserved,
      LastUpdated = @event.ReservedAt
    };
  }

  /// <summary>Manual adjustment (damaged goods, audits) sets a new total.</summary>
  public InventoryLevelDto Apply(InventoryLevelDto currentData, InventoryAdjustedEvent @event) {
    if (currentData == null) {
      return null!;
    }

    return new InventoryLevelDto {
      ProductId = currentData.ProductId,
      Quantity = @event.NewTotalQuantity,
      Reserved = currentData.Reserved,
      Available = @event.NewTotalQuantity - currentData.Reserved,
      LastUpdated = @event.AdjustedAt
    };
  }
}
```

:::updated
There is no `IPerspectiveOf<TEvent>` interface with a `HandleAsync` that performs SQL. The real contract is `IPerspectiveFor<TModel, TEvent1, ..., TEventN>` (up to 50 event types) with pure `Apply(TModel currentData, TEvent eventData)` methods. Whizbang persists the returned model to a generated perspective table and tracks checkpoints for you.
:::

**Querying the read model — Lenses** (**ECommerce.InventoryWorker/Lenses/InventoryLens.cs**, condensed):

```csharp{title="Step 4: Lens Query" description="**ECommerce." category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Step", "Lens"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (RestockInventoryWorkflowTests), which is outside the core unit-test coverage map"}
using ECommerce.Contracts.Lenses;
using Microsoft.EntityFrameworkCore;
using Whizbang.Core.Lenses;

namespace ECommerce.InventoryWorker.Lenses;

/// <summary>
/// EF Core implementation of IInventoryLens for fast readonly queries.
/// Uses ILensQuery abstraction with LINQ - zero reflection, AOT compatible.
/// </summary>
public class InventoryLens(ILensQuery<InventoryLevelDto> query) : IInventoryLens {

  public async Task<InventoryLevelDto?> GetByProductIdAsync(Guid productId, CancellationToken cancellationToken = default) {
    return await query.DefaultScope.GetByIdAsync(productId, cancellationToken);
  }

  public async Task<IReadOnlyList<InventoryLevelDto>> GetLowStockAsync(int threshold = 10, CancellationToken cancellationToken = default) {
    var results = await query.DefaultScope.Query
      .AsNoTracking()
      .Where(row => row.Data.Quantity - row.Data.Reserved <= threshold)
      .Select(row => row.Data)
      .ToListAsync(cancellationToken);

    return results.AsReadOnly();
  }
}
```

**Why perspectives?**
- ✅ **Denormalized Read Models**: Fast queries without joins
- ✅ **Event-Driven Updates**: Automatically updated from events
- ✅ **CQRS**: Separate read (perspective + lens) from write (receptor) models
- ✅ **Pure functions**: Trivially unit-testable, deterministic replay

---

## Step 5: Worker Configuration

**ECommerce.InventoryWorker/Program.cs** (condensed from the sample):

```csharp{title="Step 5: Worker Configuration" description="**ECommerce." category="Example" difficulty="ADVANCED" tags=["Learn", "Tutorial", "Step", "Worker"] unverified="host/DI wiring — not exercised by a test"}
using ECommerce.Contracts.Generated;
using ECommerce.InventoryWorker;
using ECommerce.InventoryWorker.Generated;
using ECommerce.InventoryWorker.Lenses;
using Whizbang.Core;
using Whizbang.Core.Generated;
using Whizbang.Core.Messaging;
using Whizbang.Core.Observability;
using Whizbang.Core.Routing;
using Whizbang.Core.Workers;
using Whizbang.Data.EFCore.Postgres;
using Whizbang.Transports.AzureServiceBus;

var builder = Host.CreateApplicationBuilder(args);

builder.AddServiceDefaults();

var serviceBusConnection = builder.Configuration.GetConnectionString("servicebus")
    ?? throw new InvalidOperationException("Azure Service Bus connection string 'servicebus' not found");

// Register Azure Service Bus transport
builder.Services.AddAzureServiceBusTransport(serviceBusConnection);
builder.Services.AddAzureServiceBusHealthChecks();

// Observability + worker infrastructure
builder.Services.AddWhizbangInMemoryTraceStore();
builder.Services.AddSingleton<IServiceInstanceProvider, ServiceInstanceProvider>();
builder.Services.AddSingleton<OrderedStreamProcessor>();

// Unified Whizbang API with routing + EF Core Postgres driver
// WithRouting() configures message routing; AddTransportConsumer() auto-generates subscriptions
_ = builder.Services
  .AddWhizbang()
  .WithRouting(routing => {
    // The events this worker reacts to need no SubscribeTo: the topic of every event namespace its receptors and
    // perspectives handle (ecommerce.contracts.events) is subscribed automatically.
    routing.OwnDomains("ecommerce.inventory.commands");
  })
  .WithEFCore<InventoryDbContext>()
  .WithDriver.Postgres
  .AddTransportConsumer();

// Generated registrations: receptors, perspective runners, dispatcher
builder.Services.AddReceptors();
builder.Services.AddPerspectiveRunners();
builder.Services.AddScoped<ECommerce.InventoryWorker.Perspectives.ProductCatalogPerspective>();
builder.Services.AddScoped<ECommerce.InventoryWorker.Perspectives.InventoryLevelsPerspective>();
builder.Services.AddWhizbangDispatcher();
builder.Services.AddWhizbangLifecycleMessageDeserializer();

// Lenses (readonly repositories over perspective tables)
builder.Services.AddScoped<IProductLens, ProductLens>();
builder.Services.AddScoped<IInventoryLens, InventoryLens>();

// Perspective worker options (the worker itself is hosted by the framework)
builder.Services.AddOptions<PerspectiveWorkerOptions>()
  .Bind(builder.Configuration.GetSection("PerspectiveWorker"));

// AOT-compatible polymorphic event deserialization
builder.Services.AddSingleton<IEventTypeProvider, ECommerce.Contracts.ECommerceEventTypeProvider>();

// The framework hosts its own workers (the perspective worker included) at their start point:
// they need no registration here. The service's own worker is registered with its start point.
builder.Services.AddWhizbangWorker<Worker>();

// Seeds the product catalog the first time the service starts (twelve products, each with a UUIDv7 id)
builder.Services.AddScoped<ProductCatalogSeeder>();
builder.Services.AddWhizbangWorker<ProductSeedService>();

var host = builder.Build();

// Initialize Whizbang schema (Inbox/Outbox/EventStore + perspective tables)
using (var scope = host.Services.CreateScope()) {
  var dbContext = scope.ServiceProvider.GetRequiredService<InventoryDbContext>();
  var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
  await dbContext.EnsureWhizbangDatabaseInitializedAsync(logger);
}

host.Run();
```

:::updated
There is no hand-written work-claiming loop. `AddTransportConsumer()` registers the transport consumer worker that receives messages, dedupes via `wh_inbox`, and dispatches to receptors; `PerspectiveWorker` drains perspective checkpoints. The service's own `Worker` class in the sample is just a heartbeat logger.
:::

The hosted `ProductSeedService` runs `ProductCatalogSeeder` (**ECommerce.InventoryWorker/Services/ProductCatalogSeeder.cs**) once the service accepts commands: it sends a `CreateProductCommand` for each of twelve products, each with a new UUIDv7 id, and does nothing when the catalog already has products.

---

## Step 6: Aspire Integration

**Update ECommerce.AppHost/Program.cs** (excerpt matching the sample):

```csharp{title="Step 6: Aspire Integration" description="**Update ECommerce." category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Step", "Aspire"] unverified="host/DI wiring — not exercised by a test"}
var inventoryDb = postgres.AddDatabase("inventorydb");  // NEW

// No topic or subscription is added by hand: the loop over FleetTopology.Topics (see Part 1) already declares
// the inventory worker's subscriptions, from its entry in FleetTopology.Services:
//   _consumer("inventory", "ECommerce.InventoryWorker", handlesCommands: true)
// which subscribes it to ecommerce.contracts.events, inbox.ecommerce.contracts.commands and inbox.whizbang,
// among the topics every consuming service holds.

// Inventory Worker (NEW)
var inventoryWorker = builder.AddProject("inventoryworker", "../ECommerce.InventoryWorker/ECommerce.InventoryWorker.csproj")
    .WithReference(inventoryDb, "db")
    .WithReference(messagingInfra)
    .WaitFor(inventoryDb)
    .WaitFor(messagingInfra);
```

---

## Step 7: Test the Flow

### 1. Start Aspire

```bash{title="Start Aspire" description="Start Aspire" category="Example" difficulty="BEGINNER" tags=["Learn", "Tutorial", "Start", "Aspire"]}
cd ECommerce.AppHost
dotnet run
```

### 2. Create Order (Triggers Inventory Flow)

```bash{title="Create Order (Triggers Inventory Reservation)" description="Create Order (Triggers Inventory Reservation)" category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Create", "Order"]}
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "0195b3f0-1234-7abc-8def-0123456789ab",
    "lineItems": [
      {
        "productId": "0195b3f0-5678-7abc-8def-0123456789ab",
        "productName": "Widget",
        "quantity": 2,
        "unitPrice": 19.99
      }
    ]
  }'
```

### 3. Observe Event Flow

Check Aspire Dashboard:
1. **Order Service**: `OrderCreatedEvent` published to Service Bus
2. **Inventory Worker**: receives `OrderCreatedEvent` from the `ecommerce.contracts.events` topic (dedup via `wh_inbox`); `OrderInventoryReceptor` returns a `ReserveInventoryCommand` per order line
3. **Inventory Worker**: `ReserveInventoryReceptor` returns `InventoryReservedEvent`, which Whizbang cascades
4. **Perspective Worker**: `InventoryLevelsPerspective` updates the read model

### 4. Verify Database

```sql{title="Verify Database" description="Verify Database" category="Example" difficulty="BEGINNER" tags=["Learn", "Tutorial", "Verify", "Database"]}
-- Check the event store (tables live in this service's "inventory" schema)
SELECT stream_id, event_type FROM inventory.wh_event_store ORDER BY created_at DESC LIMIT 10;

-- Check the perspective read model (table generated for InventoryLevelDto)
SELECT * FROM inventory.inventory_levels;
```

**Expected**:
- `InventoryReservedEvent` row in `wh_event_store`
- `inventory_levels.reserved` incremented for the product

---

## Key Concepts

### Inbox Pattern (Exactly-Once Processing)

```mermaid{caption="Inbox exactly-once processing: a delivered message is inserted into wh_inbox (the insert dedupes by message id), dispatched to its receptor, then marked complete; a duplicate delivery is a no-op insert and is skipped."}
flowchart TD
    subgraph IP["Inbox Pattern - Exactly-Once Processing"]
        ASB["Azure Service Bus<br/>- Message delivered to worker"]
        TX["PostgreSQL (wh_inbox)<br/>1. INSERT message row ← Dedupe!<br/>2. Dispatch to receptor<br/>3. Mark complete"]
        Dup["If duplicate message arrives:<br/>- INSERT is a no-op (message_id already seen)<br/>- Message skipped (already processed)"]

        ASB --> TX
        TX ~~~ Dup
    end

    class ASB layer-command
    class TX layer-event
```

**Benefits**:
- ✅ **Exactly-Once**: Duplicate messages automatically skipped
- ✅ **Idempotent**: Safe to retry failed messages
- ✅ **Zero boilerplate**: `wh_inbox` is created and managed by the framework

### Compensation (Saga Pattern)

```mermaid{caption="Saga success versus compensation: the success path runs OrderCreated to InventoryReserved to PaymentProcessed to ShipmentCreated, while a payment failure triggers InventoryReleased to compensate the earlier reservation."}
flowchart TD
    subgraph Success["Success Flow"]
        direction LR
        S1["OrderCreatedEvent"] --> S2["InventoryReservedEvent"] --> S3["PaymentProcessedEvent"] --> S4["ShipmentCreatedEvent"]
    end

    subgraph FailPay["Failure Flow (Payment Failed)"]
        direction LR
        P1["OrderCreatedEvent"] --> P2["InventoryReservedEvent"] --> P3["PaymentFailedEvent"] --> P4["InventoryReleasedEvent (compensation)"]
    end

    class S1,S2,S3,S4,P1,P2,P3 layer-event
    class P4 layer-command
```

A compensation receptor (not part of the sample) would handle `PaymentFailedEvent` and return `InventoryReleasedEvent`:

```csharp{title="Compensation (Saga Pattern)" description="Compensation receptor sketch" category="Example" difficulty="ADVANCED" tags=["Learn", "Tutorial", "Compensation", "Saga"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (AdjustInventoryReceptorTests), which is outside the core unit-test coverage map"}
public class ReleaseInventoryReceptor(ILogger<ReleaseInventoryReceptor> logger)
  : IReceptor<PaymentFailedEvent, InventoryReleasedEvent> {

  public ValueTask<InventoryReleasedEvent> HandleAsync(
    PaymentFailedEvent message,
    CancellationToken cancellationToken = default) {

    logger.LogWarning("Payment failed for order {OrderId}; releasing reserved inventory", message.OrderId);

    // Look up the reservation for this order (via a lens over the reservations perspective),
    // then return the release event for each reserved product.
    var released = new InventoryReleasedEvent {
      OrderId = message.OrderId,
      ProductId = /* product from reservation lookup */ default,
      Quantity = /* reserved quantity */ 0,
      ReleasedAt = DateTime.UtcNow
    };

    // Returned, not published: the returned event is the cascade.
    return ValueTask.FromResult(released);
  }
}
```

The `InventoryLevelsPerspective` can then handle `InventoryReleasedEvent` with another pure `Apply` overload that decrements `Reserved`.

---

## Testing

Receptor unit tests construct the receptor with a `TestLogger` and assert on the returned message, which is the one Whizbang cascades. No dispatcher and no database are required (see **tests/ECommerce.InventoryWorker.Tests**):

```csharp{title="Unit Test - Reserve Inventory" description="Unit Test - Reserve Inventory" category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Unit", "Test"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (RestockInventoryReceptorTests), which is outside the core unit-test coverage map"}
private static readonly OrderId _orderId = OrderId.Parse("01234567-89ab-7def-8123-456789abcdef");
private static readonly ProductId _productId = ProductId.Parse("0198c2f0-5a10-7c3e-9b1d-2f4e6a8c0e12");

[Test]
public async Task HandleAsync_ReturnsInventoryReservedEventToBeCascadedAsync() {
  var receptor = new ReserveInventoryReceptor(new TestLogger<ReserveInventoryReceptor>());
  var command = new ReserveInventoryCommand { OrderId = _orderId, ProductId = _productId, Quantity = 3 };

  var reserved = await receptor.HandleAsync(command);

  await Assert.That(reserved.OrderId).IsEqualTo("01234567-89ab-7def-8123-456789abcdef");
  await Assert.That(reserved.ProductId).IsEqualTo(_productId.Value);
  // The returned event is the one Whizbang cascades. The receptor takes no dispatcher, so it cannot publish a
  // second copy of it.
  await Assert.That(reserved.Quantity).IsEqualTo(3);
}
```

Perspective tests are even simpler — pure function in, model out:

```csharp{title="Unit Test - Perspective Apply" description="Unit Test - Perspective Apply" category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Unit", "Test"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (RestockInventoryWorkflowTests), which is outside the core unit-test coverage map"}
[Test]
public async Task InventoryLevelsPerspective_Reserve_IncrementsReservedAsync() {
  // Arrange
  var perspective = new InventoryLevelsPerspective();
  var current = new InventoryLevelDto {
    ProductId = TrackedGuid.New().Value, Quantity = 100, Reserved = 0, Available = 100, LastUpdated = DateTime.UtcNow
  };
  var @event = new InventoryReservedEvent {
    OrderId = "order-1", ProductId = current.ProductId, Quantity = 2, ReservedAt = DateTime.UtcNow
  };

  // Act
  var updated = perspective.Apply(current, @event);

  // Assert
  await Assert.That(updated.Reserved).IsEqualTo(2);
  await Assert.That(updated.Available).IsEqualTo(98);
}
```

---

## Next Steps

Continue to **[Payment Processing](payment-processing.md)** to:
- Handle `ProcessPaymentCommand`
- Return `PaymentProcessedEvent` / `PaymentFailedEvent`
- Handle payment failures (compensation)

---

## Key Takeaways

✅ **Inbox Pattern** - Exactly-once processing via framework-managed `wh_inbox`
✅ **Routing** - `WithRouting(...)` declares owned domains; event topics are subscribed automatically from what the receptors and perspectives handle
✅ **Pure Perspectives** - `IPerspectiveFor<TModel, TEvents...>` with pure `Apply` methods
✅ **Lenses** - `ILensQuery<TModel>` for fast, typed, read-only queries
✅ **Compensation** - `InventoryReleasedEvent` reverses reservations on failure
✅ **Saga Pattern** - Distributed transactions with compensating actions

---

*Version 1.0.0 - Foundation Release | Last Updated: 2026-07-16*

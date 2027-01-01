---
title: Perspectives Guide
pageType: overview
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Core Concepts
order: 3
description: >-
  Master Whizbang Perspectives - pure function event handlers that maintain
  eventually consistent read models optimized for queries
tags: >-
  perspectives, read-models, cqrs, eventual-consistency, event-driven,
  pure-functions, streamid
codeReferences:
  - src/Whizbang.Core/Perspectives/IPerspectiveFor.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveBase.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveWithActionsFor.cs
  - src/Whizbang.Core/Perspectives/IGlobalPerspectiveFor.cs
  - src/Whizbang.Core/Perspectives/ITemporalPerspectiveFor.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRowVersion.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRowConflictException.cs
  - src/Whizbang.Data.EFCore.Postgres/PerspectiveRowVersionSql.cs
  - src/Whizbang.Generators/PerspectivePurityAnalyzer.cs
  - src/Whizbang.Generators/Analyzers/PerspectiveContractAnalyzer.cs
  - src/Whizbang.Generators/Analyzers/PerspectiveApplyNearMissAnalyzer.cs
  - src/Whizbang.Generators/Utilities/PerspectiveContract.cs
  - src/Whizbang.Generators/PerspectiveRunnerGenerator.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRunnerBase.cs
  - src/Whizbang.Generators/Templates/PerspectiveRunnerClassTemplate.cs
  - src/Whizbang.Generators/Utilities/PerspectiveDiscoveryHelper.cs
  - src/Whizbang.Generators.Shared/Models/MappedPathDiscovery.cs
  - src/Whizbang.Core/Attributes/ArchivedStreamRowsAttribute.cs
  - >-
    samples/ECommerce/ECommerce.BFF.API/Perspectives/ProductCatalogPerspective.cs
  - >-
    samples/ECommerce/ECommerce.BFF.API/Perspectives/InventoryLevelsPerspective.cs
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/IPerspectiveForTests.cs
  - tests/Whizbang.Generators.Tests/PerspectivePurityAnalyzerTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveUnlistedApplyTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveApplyNearMissTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveDuplicateApplyTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveApplyReturnShapeTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveMarkerOnlyEventTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveRunnerInterfaceDispatchTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveRunnerGeneratedSizeTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveWithActionsArityTests.cs
  - tests/Whizbang.Generators.Tests/GlobalPerspectiveArityTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ExplicitApplyRunnerTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRowConflictRetryTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRewindWriteCheckTests.cs
  - >-
    tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveLateEventApplyTests.cs
  - >-
    tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveRowVersionIntegrationTests.cs
  - tests/Whizbang.Generators.Tests/MappedPathDiscoveryTests.cs
  - >-
    tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/RecordArrayRoundTripTests.cs
  - >-
    tests/Whizbang.Data.Dapper.Postgres.Tests/Perspectives/DapperRecordArrayRoundTripTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedStreamRowsSqlTests.cs
lastMaintainedCommit: '01f07906'
---

# Perspectives Guide

**Perspectives** are pure function event handlers that maintain **read models** (projections) optimized for queries. They embody the "Q" in CQRS (Command Query Responsibility Segregation) - separate models for reading data.

## Core Concept

A Perspective is analogous to a **viewpoint** or **lens through which you see data**:
- **Listens to events** (domain events)
- **Applies events using pure functions** (deterministic, no I/O)
- **Maintains denormalized read models** (optimized for queries)
- **Eventually consistent** (updates happen asynchronously)

**Key Innovation**: Perspectives use **pure functions** for event application, enabling deterministic event replay and reliable read model reconstruction.

---

## IPerspectiveFor Interface

:::new
The single-stream perspective interfaces — `IPerspectiveFor<TModel, TEvent…>` and `IPerspectiveWithActionsFor<TModel, TEvent…>` — inherit the event-typed marker `IPerspectiveBase<TModel, TEvent…>` (which in turn derives from `IPerspectiveBase<TModel>`). Source generators scan for those `IPerspectiveBase` markers to discover perspectives. You never implement `IPerspectiveBase` directly — it is `[EditorBrowsable(Never)]`; implement the specific interfaces below.

`IGlobalPerspectiveFor` (multi-stream, partition-keyed) and `ITemporalPerspectiveFor` (append-only, `Transform`-based) are **separate** interface families with their own marker bases — `IGlobalPerspectiveFor<TModel, TPartitionKey>` and `ITemporalPerspectiveFor<TModel>` — and do **not** inherit `IPerspectiveBase`. See [Multi-Stream Perspectives](multi-stream.md), [Temporal Perspectives](temporal.md), and [Perspectives with Actions](perspectives-with-actions.md).
:::

```csharp{title="IPerspectiveFor Interface" description="IPerspectiveFor Interface" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "IPerspectiveFor", "Interface"] tests=["IPerspectiveForTests.Perspective_ImplementingIPerspectiveFor_HasApplyMethodAsync", "IPerspectiveForTests.Perspective_ApplySignature_ReturnsModelNotTaskAsync"]}
namespace Whizbang.Core.Perspectives;

public interface IPerspectiveFor<TModel, TEvent>
    where TModel : class
    where TEvent : IEvent {

    TModel Apply(TModel currentData, TEvent eventData);
}
```

**Type Parameters**:
- `TModel`: The read model type (e.g., `ProductDto`)
- `TEvent`: The event type this perspective handles (e.g., `ProductCreatedEvent`)

**Key Characteristics**:
- **Pure function**: Synchronous, deterministic, no I/O or side effects
- **Returns new state**: Doesn't mutate `currentData`, returns new model instance
- **Event replay**: Runner applies events in UUID7 order
- **Unit of work**: All events applied, then model + checkpoint saved once

### `[MustExist]` Attribute {#must-exist}

Use `[MustExist]` on an `Apply` method to indicate the model must already exist (i.e., it was created by a prior event). The generated runner will throw `InvalidOperationException` if the current model is `null` when that method is called:

```csharp{title="MustExist Attribute" description="Require the model to already exist before applying an event" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "MustExist", "Attribute"] tests=["MustExistAttributeTests.MustExistAttribute_TargetsMethodsOnlyAsync"]}
public class OrderPerspective :
    IPerspectiveFor<OrderView, OrderCreated>,
    IPerspectiveFor<OrderView, OrderShipped> {

  // Creation - nullable parameter, handles initial creation
  public OrderView Apply(OrderView? current, OrderCreated @event) {
    return new OrderView { OrderId = @event.OrderId, Status = "Created" };
  }

  // Update - non-nullable parameter, requires existing model
  [MustExist]
  public OrderView Apply(OrderView current, OrderShipped @event) {
    return current with { Status = "Shipped" };
  }
}
```

### `[WhizbangPerspective]` Attribute {#whizbang-perspective}

In multi-DbContext scenarios, use `[WhizbangPerspective("key")]` to route a perspective to specific DbContexts. Without this attribute, perspectives match the default DbContext only:

```csharp{title="WhizbangPerspective Attribute" description="Route perspectives to specific DbContexts in multi-context scenarios" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "WhizbangPerspective", "Attribute", "Multi-DbContext"] tests=["WhizbangPerspectiveAttributeTests.Constructor_WithSingleKey_ShouldSetKeyAsync", "WhizbangPerspectiveAttributeTests.Constructor_WithMultipleKeys_ShouldSetAllKeysAsync"]}
// Only included in DbContexts registered with the "catalog" key
[WhizbangPerspective("catalog")]
public class ProductPerspective : IPerspectiveFor<ProductModel, ProductCreatedEvent> {
  public ProductModel Apply(ProductModel? current, ProductCreatedEvent @event) =>
    new() { ProductId = @event.ProductId, Name = @event.Name };
}

// Included in BOTH "catalog" AND "orders" DbContexts
[WhizbangPerspective("catalog", "orders")]
public class CustomerPerspective : IPerspectiveFor<CustomerModel, CustomerCreatedEvent> {
  public CustomerModel Apply(CustomerModel? current, CustomerCreatedEvent @event) =>
    new() { CustomerId = @event.CustomerId };
}
```

See [Persistence](../persistence/persistence.md) for DbContext key configuration.

---

## The interfaces are the contract {#strongly-typed-contract}

:::new
The build now holds a perspective's `Apply` methods to the interfaces it implements, with six errors for code that
compiled and never ran.
:::

**Design principle.** A perspective's interfaces (`IPerspectiveFor`, `IPerspectiveWithActionsFor` and
`IGlobalPerspectiveFor`) are the **strongly-typed contract the compiler checks**. They list the events the perspective
handles, and they declare each event's `Apply`, its parameters and its return. The generator routes exactly the events
the interfaces list, through the `Apply` the interfaces declare, and **never routes an event to a method by its name
alone**. A method called `Apply` that no interface declares is not a handler, and neither is one called `ApplyEvent`.

This is deliberate. Routing by convention would let a misspelled name, a forgotten event or a wrong return compile and
silently do nothing; with the interface as the contract, the compiler sees every handler, and the analyzers below report
what the compiler cannot.

{verified: PerspectiveRunnerInterfaceDispatchTests.EachEvent_IsAppliedThroughTheInterfaceThatListsItAsync, PerspectiveUnlistedApplyTests.AnApplyForAnEventNoInterfaceLists_IsAnErrorAtTheMethodAsync}

### Group events however you like {#group-events}

A perspective may implement `IPerspectiveFor`, `IPerspectiveWithActionsFor` and `IGlobalPerspectiveFor` **any number
of times**, and one class may implement `IPerspectiveFor` and `IPerspectiveWithActionsFor` side by side. Each
implementation of any of the three families takes **up to 50 events**. Group the events in whatever way reads best:
one interface per event, one per lifecycle stage, or one long list. The generator merges the events of every
implementation.

| Family | `Apply` returns | Events per implementation |
|---|---|---|
| `IPerspectiveFor<TModel, TEvent1, ...>` | `TModel` | up to 50 |
| `IPerspectiveWithActionsFor<TModel, TEvent1, ...>` | `ApplyResult<TModel>` | up to 50 |
| `IGlobalPerspectiveFor<TModel, TPartitionKey, TEvent1, ...>` | `TModel` | up to 50 |

{verified: PerspectiveWithActionsArityTests.BothFamilies_TakeUpToFiftyEvents_AndNoMoreAsync, GlobalPerspectiveArityTests.TheGlobalFamily_TakesUpToFiftyEvents_AndNoMoreAsync, PerspectiveUnlistedApplyTests.AnApplyForAListedEvent_IsNotReported_WhicheverInterfaceListsItAsync}

```csharp{title="One perspective, several interface implementations" description="Events grouped across two IPerspectiveFor implementations and one IPerspectiveWithActionsFor; the generator routes all three" framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "IPerspectiveFor", "IPerspectiveWithActionsFor"] tests=["PerspectiveUnlistedApplyTests.AnApplyForAListedEvent_IsNotReported_WhicheverInterfaceListsItAsync", "PerspectiveRunnerInterfaceDispatchTests.EachEvent_IsAppliedThroughTheInterfaceThatListsItAsync"]}
public class OrderProjection :
    IPerspectiveFor<Order, OrderPlaced>,
    IPerspectiveFor<Order, OrderUpdated>,
    IPerspectiveWithActionsFor<Order, OrderStatusChanged> {
  public Order Apply(Order current, OrderPlaced @event) => current with { Id = @event.OrderId };

  public Order Apply(Order current, OrderUpdated @event) => current;

  // Purges the row: ApplyResult<Order> converts implicitly from ModelAction
  public ApplyResult<Order> Apply(Order current, OrderStatusChanged @event) => ModelAction.Purge;
}
```

`ITemporalPerspectiveFor` is a separate, append-only family with its own `Transform` method and a cap of 10 events;
see [Temporal Perspectives](temporal.md).

### Why `Apply` is an instance method {#apply-is-an-instance-method}

`Apply` is an instance method because interface members are: the interface declares `TModel Apply(TModel, TEvent)`,
and a class implements it with an instance method. Making `Apply` `static` would not make it pure, and it is not how
purity is enforced. Purity (synchronous, deterministic, no I/O) is enforced by the
[purity analyzer](#purity-enforcement), which checks every `Apply` whatever kind of method it is. A `static` method
named `Apply` is never a handler, and the contract checks below ignore it.

{verified: PerspectiveUnlistedApplyTests.AStaticApplyForAnUnlistedEvent_IsNotReported_BecauseOnlyInstanceMethodsAreHandlersAsync}

### The runner calls `Apply` through the interface {#apply-through-the-interface}

The generated runner calls each event's `Apply` **through the interface that lists the event**: a direct interface
call, with nothing allocated, never `perspective.Apply(...)` on the class by name. So:

- **explicit interface implementations work.** A perspective may implement any or every `Apply` explicitly
  (`Order IPerspectiveFor<Order, OrderPlaced>.Apply(...)`), and it builds and runs like any other;
- **what runs is always the interface's implementation.** `[MustExist]`, and the runner's check for an `Apply` that
  can only purge, are read off that implementation, explicit or not;
- the typed appliers from [`GetPerspectiveAssociations<TModel, TEvent>()`](typed-associations.md#apply-through-the-interface)
  call `Apply` the same way.

{verified: ExplicitApplyRunnerTests.APerspectiveThatImplementsApplyOnlyExplicitly_IsRunThroughItsInterfacesAsync, PerspectiveRunnerInterfaceDispatchTests.APerspectiveThatImplementsApplyOnlyExplicitly_GeneratesARunnerThatCompilesAsync, PerspectiveRunnerInterfaceDispatchTests.MustExistAndAnUnconditionalPurge_AreReadOffTheExplicitImplementationAsync, PerspectiveRunnerInterfaceDispatchTests.AGlobalPerspective_IsAppliedThroughItsInterfaceAsync}

```csharp{title="A perspective that implements Apply only explicitly" description="Both Apply methods are explicit interface implementations; the generated runner calls each through its interface" framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Explicit Interface", "Apply"] tests=["ExplicitApplyRunnerTests.APerspectiveThatImplementsApplyOnlyExplicitly_IsRunThroughItsInterfacesAsync"]}
public sealed class TicketPerspective :
    IPerspectiveFor<Ticket, TicketOpened>,
    IPerspectiveWithActionsFor<Ticket, TicketRenamed> {
  Ticket IPerspectiveFor<Ticket, TicketOpened>.Apply(Ticket current, TicketOpened @event) =>
    current with { Id = @event.TicketId, Title = @event.Title };

  ApplyResult<Ticket> IPerspectiveWithActionsFor<Ticket, TicketRenamed>.Apply(Ticket current, TicketRenamed @event) =>
    current with { Title = @event.Title };
}
```

### What the build reports {#contract-diagnostics}

Six errors in the `Whizbang.Perspectives` category report code that compiles but that the contract never routes to:

| ID | Severity | Reports |
|---|---|---|
| **[WHIZ109](../../operations/diagnostics/whiz109)** | Error | An `Apply(TModel, TEvent)` (own or inherited, any accessibility) for an event no interface on the class lists for that model |
| **[WHIZ113](../../operations/diagnostics/whiz113)** | Error | A method with an `Apply`'s parameters and return, a name one slip away from `Apply`, that nothing in the perspective calls |
| **[WHIZ114](../../operations/diagnostics/whiz114)** | Error | An explicit interface `Apply` and another `Apply` for the same event; the runner calls the explicit one, so the other never runs |
| **[WHIZ115](../../operations/diagnostics/whiz115)** | Error | An `Apply` returning a shape the interface listing its event does not declare: a bare `ModelAction`, the `(TModel?, ModelAction)` tuple, or the other family's return |
| **[WHIZ116](../../operations/diagnostics/whiz116)** | Error | A collective `Apply` that does not match the shape the generator binds |
| **[WHIZ117](../../operations/diagnostics/whiz117)** | Error | An event listed only through `IPerspectiveBase` or a custom marker interface that declares no `Apply` for it |

{verified: PerspectiveUnlistedApplyTests.AnApplyForAnEventNoInterfaceLists_IsAnErrorAtTheMethodAsync, PerspectiveApplyNearMissTests.AMisspelledApplyThatNothingCalls_IsAnErrorAtTheMethodAsync, PerspectiveDuplicateApplyTests.TheApplyBesideAnExplicitInterfaceApply_IsAnErrorAtTheOneThatNeverRunsAsync, PerspectiveApplyReturnShapeTests.ABareModelActionReturn_ForAnIPerspectiveForEvent_IsAnErrorNamingTheFixAsync, CollectiveApplyShapeAnalyzerTests.AnAttributedMethodThatDoesNotMatchTheShape_IsAnErrorNamingWhatIsWrongAsync, PerspectiveMarkerOnlyEventTests.AnEventListedOnlyByAMarkerWithNoApply_IsAnErrorAtThePerspectiveAsync}

:::updated
**Upgrading:** code that returned a bare `ModelAction` or the tuple from an `Apply` for an `IPerspectiveFor` event, kept
an explicit `Apply` beside an ordinary one, or listed an event only through a custom marker interface, now fails to
build. Move each such event to `IPerspectiveWithActionsFor<TModel, ...>`, return `ApplyResult<TModel>` from its `Apply`
(`return ModelAction.Purge;` still compiles, through the implicit conversion), and delete the explicit implementation.
See [Perspectives with Actions](perspectives-with-actions.md#upgrading-to-the-contract).
:::

---

## StreamId Attribute

The `[StreamId]` attribute marks the property that identifies the stream/aggregate for event ordering and perspective model identification.

**Required on**:
- **Event types**: Identifies which stream the event belongs to
- **Model types**: Identifies which stream the model represents

**Example**:
```csharp{title="StreamId Attribute" description="StreamId Attribute" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "StreamId", "Attribute"] tests=["StreamIdAttributeTests.StreamIdAttribute_AttributeUsage_AllowsPropertyTargetAsync", "StreamIdAttributeTests.StreamIdAttribute_AttributeUsage_DoesNotAllowMultipleAsync"]}
using Whizbang.Core;

// Event with StreamId
public record ProductCreatedEvent : IEvent {
    [StreamId]    // Required: used for event replay ordering
    public Guid ProductId { get; init; }

    public string Name { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public decimal Price { get; init; }
}

// Model with StreamId
public record ProductDto {
    [StreamId]
    public Guid ProductId { get; init; }

    public string Name { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public decimal Price { get; init; }
    public DateTime CreatedAt { get; init; }
}
```

**Diagnostics**:
- **WHIZ030**: Event type used in a perspective is missing the `[StreamId]` attribute
- **WHIZ031**: Event type has multiple properties marked with `[StreamId]` (only one allowed)

**Why required?**
- Enables stream-based event replay
- Ensures events are applied to correct model instance
- Supports UUID7-based ordering for deterministic replay

---

## Basic Example

```csharp{title="Basic Example" description="Basic Example" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "Basic", "Example"] tests=["IPerspectiveForTests.Perspective_ImplementingIPerspectiveFor_HasApplyMethodAsync", "IPerspectiveForTests.Perspective_ImplementingIPerspectiveFor_ApplyIsPureFunctionAsync"]}
using Whizbang.Core;
using Whizbang.Core.Perspectives;

// Event
public record ProductCreatedEvent : IEvent {
    [StreamId]
    public Guid ProductId { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public decimal Price { get; init; }
    public DateTime CreatedAt { get; init; }
}

// Read Model
public record ProductDto {
    [StreamId]
    public Guid ProductId { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public decimal Price { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime? UpdatedAt { get; init; }
}

// Perspective (pure function)
public class ProductCatalogPerspective : IPerspectiveFor<ProductDto, ProductCreatedEvent> {
    public ProductDto Apply(ProductDto currentData, ProductCreatedEvent @event) {
        // Pure function: no I/O, no side effects, deterministic
        return new ProductDto {
            ProductId = @event.ProductId,
            Name = @event.Name,
            Description = @event.Description,
            Price = @event.Price,
            CreatedAt = @event.CreatedAt,
            UpdatedAt = null
        };
    }
}
```

**Notice**:
- No database access in `Apply()` - it's a pure function
- Returns new `ProductDto` instance (immutability)
- Deterministic: same input = same output every time

---

## CQRS Pattern

Whizbang implements CQRS with:
- **Write side**: Commands → Receptors → Events → Event Store
- **Read side**: PerspectiveWorker → Runners → Apply() → Read Models

```mermaid{caption="CQRS in Whizbang — commands run through receptors to the event store on the write side, then the PerspectiveWorker replays stored events through generated runners into denormalized read models that lenses query on the read side."}
flowchart TB
    subgraph WriteSide["WRITE SIDE"]
        Command["CreateProduct Command"]
        Receptor["CreateProductReceptor"]
        Event["ProductCreatedEvent → Event Store"]
        Command --> Receptor
        Receptor --> Event
    end

    subgraph ReadSide["READ SIDE"]
        StoredEvent["ProductCreatedEvent (from event store)"]
        Runner["ProductCatalogPerspectiveRunner"]
        Apply["perspective.Apply(currentModel, event)"]
        Upsert["IPerspectiveStore.UpsertAsync(model)"]
        Table["product_catalog table (denormalized)"]
        Lens["ProductLens.GetProductAsync() ← Query"]
        StoredEvent --> Runner
        Runner --> Apply
        Apply --> Upsert
        Upsert --> Table
        Table --> Lens
    end

    WriteSide -->|"PerspectiveWorker polls for new events"| ReadSide

    style WriteSide fill:#fff3cd,stroke:#ffc107,stroke-width:2px
    style ReadSide fill:#cce5ff,stroke:#004085,stroke-width:2px
```

**Benefits**:
- **Optimized reads**: Denormalized data, no joins
- **Scalability**: Read and write databases can scale independently
- **Flexibility**: Multiple read models for different use cases
- **Performance**: Queries are simple, fast lookups
- **Reliability**: Pure functions enable deterministic event replay

---

## PerspectiveRunner Architecture

Whizbang automatically generates `IPerspectiveRunner` implementations for each perspective via source generators.

**What gets generated**:
- Runner class per perspective (e.g., `ProductCatalogPerspectiveRunner`), deriving from `Whizbang.Core.Perspectives.PerspectiveRunnerBase<TPerspective, TModel>` and holding only what that perspective varies: its event list, its traits, its `Apply` dispatch, its empty model, any overrides it needs and its registrations
- `ExtractStreamId` methods per event type (extracts stream ID from event's `[StreamId]` property)

The logic every perspective shares (unit-of-work event replay, checkpoint management, rewinds, rebuilds and snapshots) is not generated at all: it lives in `PerspectiveRunnerBase<TPerspective, TModel>` in Whizbang.Core, one copy for the whole application, fully covered by Whizbang.Core's own tests. The class is public only so generated runners can derive from it; it is not an extension point for hand-written runners. Each perspective adds about 4 KB of generated source, not a copy of the runner logic. See [Build Cost](../../operations/performance/build-cost#perspective-runners).
{verified: PerspectiveRunnerGeneratedSizeTests.ARunner_EmitsOnlyWhatItsPerspectiveVaries_NotTheSharedRunnerLogicAsync, PerspectiveRunnerGeneratedSizeTests.ASecondPerspective_AddsOnlyItsOwnRunner_NoRunnerBaseIsGeneratedAsync, PerspectiveRunnerGeneratedSizeTests.AnAssemblyWithNoPerspective_GetsNoRunnerBaseAsync}

**How it works**:
1. `PerspectiveWorker` polls `IWorkCoordinator` for streams with new events
2. Worker resolves appropriate runner via `IPerspectiveRunnerRegistry` (zero-reflection, AOT-compatible)
3. Runner reads the row's version and metadata (`ReadForApplyAsync`), then loads the current model from `IPerspectiveStore<TModel>` (or creates new)
4. Runner applies **all new events** using the perspective's pure `Apply()` methods, calling each through the interface that lists its event (see [The runner calls `Apply` through the interface](#apply-through-the-interface))
5. Runner saves model + checkpoint **atomically** (unit of work pattern), on the row version it read (see [Concurrent writers](#concurrent-writers))

**Generated code example**:
```csharp{title="PerspectiveRunner Architecture" description="Generated code example:" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "PerspectiveRunner", "Architecture"] unverified="illustrative generated runner; actual runner generation is covered by the source-generator tests"}
// Auto-generated by Whizbang.Generators: the parts this perspective varies
internal sealed class ProductCatalogPerspectiveRunner
    : PerspectiveRunnerBase<ProductCatalogPerspective, ProductDto> {

    // The event types the perspective handles, and the traits that differ from their defaults
    private static readonly RunnerTraits _traits = new() {
        EventTypes = new global::System.Type[] { typeof(ProductCreatedEvent), typeof(ProductUpdatedEvent) }
    };

    // The DI constructor hands the traits and services to the shared base
    public ProductCatalogPerspectiveRunner(
        IServiceProvider serviceProvider,
        ILogger<ProductCatalogPerspectiveRunner> logger,
        IEventStore eventStore,
        IPerspectiveStore<ProductDto> perspectiveStore,
        IServiceScopeFactory scopeFactory)
        : base(_traits, serviceProvider, logger, eventStore, perspectiveStore, scopeFactory) {
    }

    protected override ProductDto CreateEmptyModel(Guid streamId) {
        return new ProductDto();
    }

    // AOT-compatible switch on the event type: Apply is called through the interface that lists the event
    protected override (ProductDto?, ModelAction) ApplyEventCore(
        ProductCatalogPerspective perspective,
        ProductDto? currentModel,
        IEvent @event) {
        switch (@event) {
            case ProductCreatedEvent created:
                return (((IPerspectiveFor<ProductDto, ProductCreatedEvent>)perspective).Apply(currentModel!, created), ModelAction.None);
            case ProductUpdatedEvent updated:
                return (((IPerspectiveFor<ProductDto, ProductUpdatedEvent>)perspective).Apply(currentModel!, updated), ModelAction.None);
            default:
                throw new InvalidOperationException($"Unhandled event type {@event.GetType().Name}");
        }
    }

    // Generated ExtractStreamId method per event type
    private static string ExtractStreamId(ProductCreatedEvent @event) {
        return @event.ProductId.ToString();
    }
}

// Inherited from PerspectiveRunnerBase<ProductCatalogPerspective, ProductDto>, generated once per assembly:
// RunAsync loads the model (or creates it with CreateEmptyModel), reads the new events in stream order,
// applies each through ApplyEventCore, then saves the model and the cursor ONCE, as one unit of work.
```

**Benefits**:
- Zero reflection (AOT-compatible)
- Type-safe event handling
- Deterministic replay (pure functions)
- Atomic writes (model + checkpoint together)

---

## Pure Function Pattern {#pure-services}

Perspectives use **pure functions** for event application:

**Characteristics**:
- ✅ **Synchronous** (not async) - `TModel Apply()` not `Task<TModel> UpdateAsync()`
- ✅ **Deterministic** - Same input = same output every time
- ✅ **No I/O** - No database calls, no HTTP requests, no file system access
- ✅ **No side effects** - Doesn't mutate arguments or external state
- ✅ **Returns new state** - Creates and returns new model instance
- ✅ **Immutable** - Uses `record` types with `init` properties

**Why pure functions?**
1. **Deterministic replay**: Rebuilding read models from events always produces same result
2. **Easy to test**: No database mocking, no complex setup
3. **Compile-time safety**: A Roslyn analyzer (`PerspectivePurityAnalyzer`) enforces purity at build time — see [Purity Enforcement](#purity-enforcement) (WHIZ100–WHIZ106)
4. **Event sourcing**: Pure functions are perfect for event replay
5. **Debugging**: No hidden state changes, easy to reason about

**Example - Pure vs. Impure**:

```csharp{title="Pure Function Pattern" description="**Example - Pure vs." category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Pure", "Function"] tests=["IPerspectiveForTests.Perspective_ImplementingIPerspectiveFor_ApplyIsPureFunctionAsync"]}
// ❌ IMPURE: Async I/O, side effects
public class OldPerspective : IPerspectiveOf<ProductCreatedEvent> {
    private readonly IDbConnectionFactory _db;

    public async Task UpdateAsync(ProductCreatedEvent @event, CancellationToken ct) {
        // Direct I/O - not deterministic, can fail, impure
        await using var conn = _db.CreateConnection();
        await conn.ExecuteAsync(
            "INSERT INTO products (...) VALUES (...)",
            @event
        );
    }
}

// ✅ PURE: Synchronous, deterministic, no I/O
public class ProductCatalogPerspective : IPerspectiveFor<ProductDto, ProductCreatedEvent> {
    public ProductDto Apply(ProductDto currentData, ProductCreatedEvent @event) {
        // Pure function: no I/O, deterministic, returns new state
        return new ProductDto {
            ProductId = @event.ProductId,
            Name = @event.Name,
            Price = @event.Price,
            CreatedAt = @event.CreatedAt
        };
    }
}
```

**The runner handles I/O** (not the perspective):
- Perspective: Pure function that computes new state
- Runner: Loads model, calls Apply(), saves result

---

## Purity Enforcement {#purity-enforcement}

Purity is not just a convention — it is enforced at build time by the
`PerspectivePurityAnalyzer` (a Roslyn `DiagnosticAnalyzer` shipped in
`Whizbang.Generators`). The analyzer inspects every `Apply` method on a
perspective (and every `[CollectiveApplyFor]` method) and reports
diagnostics in the `Whizbang.Purity` category. IDs `WHIZ100`–`WHIZ199`
are reserved for purity enforcement.

The determinism checks (`WHIZ100`–`WHIZ104`) apply to **both** perspective
`Apply` methods and collective `[CollectiveApplyFor]` methods — both are
folded during replay and must be deterministic.

| ID | Severity | Rule |
|---|---|---|
| **WHIZ100** | Error | `Apply` must be synchronous — it may not return `Task`, `Task<T>`, `ValueTask`, or `ValueTask<T>` |
| **WHIZ101** | Error | `Apply` may not use the `await` keyword |
| **WHIZ102** | Error | `Apply` may not perform database I/O |
| **WHIZ103** | Error | `Apply` may not perform HTTP/network I/O |
| **WHIZ104** | Warning | `Apply` should not use `DateTime.UtcNow`/`DateTimeOffset.Now` (non-deterministic) |
| **WHIZ105** | Warning | A perspective constructor injects a service not marked `[PureService]` |
| **WHIZ106** | Error | A `[CollectiveApplyFor]` method performs an apply-time cross-perspective query (`ICollectiveQuery.Of<>()`) |

Two more checks on `Apply` sit beside the purity rules, in the `Whizbang.Perspectives` category (the checks that hold `Apply` to its interfaces are listed under [What the build reports](#contract-diagnostics)):

| ID | Severity | Rule |
|---|---|---|
| **[WHIZ107](../../operations/diagnostics/whiz107)** | Warning | `Apply` tests its current model for null, which it never is; use `ApplyContext.Current.IsFirstEventInStream` to detect a stream's first event |
| **[WHIZ108](../../operations/diagnostics/whiz108)** | Warning | An `Apply` of an `[OverwriteOnly]` perspective reads its current model |

### WHIZ100 — Apply must be synchronous (Error)

```csharp{title="WHIZ100" description="Apply must return the model, not a Task" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Purity", "WHIZ100"] tests=["PerspectivePurityAnalyzerTests.Analyzer_AsyncApplyMethod_ReportsWHIZ100ErrorAsync"]}
// ❌ Error WHIZ100 — returns Task
public Task<ProductDto> Apply(ProductDto current, ProductCreatedEvent @event) {
    return Task.FromResult(current);
}

// ✅ Correct — returns the model directly
public ProductDto Apply(ProductDto current, ProductCreatedEvent @event) {
    return current with { /* ... */ };
}
```

**Fix**: Change the return type from `Task<TModel>`/`ValueTask<TModel>` to `TModel`.

### WHIZ101 — Apply cannot use async/await (Error)

```csharp{title="WHIZ101" description="Apply cannot await" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Purity", "WHIZ101"]}
// ❌ Error WHIZ101 — uses await
public ProductDto Apply(ProductDto current, ProductUpdatedEvent @event) {
    var data = await _service.GetDataAsync();   // NO
    return current with { Name = data };
}

// ✅ Correct — use event data, no async
public ProductDto Apply(ProductDto current, ProductUpdatedEvent @event) {
    return current with { Name = @event.Name ?? current.Name };
}
```

**Fix**: Remove all `await` operations; use data carried on the event.

### WHIZ102 — Apply cannot call database I/O (Error)

The analyzer flags invocations whose containing type is a `DbContext`,
`DbSet`, `IPerspectiveStore`, or `ILensQuery`, as well as `*Async`
methods whose names contain `Save`, `Insert`, `Update`, `Delete`,
`Upsert`, `Query`, `Get`, or `Find`.

```csharp{title="WHIZ102" description="Apply cannot call the store or a lens" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Purity", "WHIZ102"]}
// ❌ Error WHIZ102 — queries the store inside Apply
public ProductDto Apply(ProductDto current, ProductUpdatedEvent @event) {
    var existing = _lens.GetByIdAsync(@event.ProductId).Result;  // NO
    return current with { /* ... */ };
}

// ✅ Correct — the runner already loaded 'current' for you
public ProductDto Apply(ProductDto current, ProductUpdatedEvent @event) {
    return current with { /* ... */ };
}
```

**Fix**: Use the `current` parameter — the runner loads it before calling `Apply`.

### WHIZ103 — Apply cannot call HTTP/network operations (Error)

The analyzer flags invocations on `HttpClient`/`HttpMessageInvoker`.

```csharp{title="WHIZ103" description="Apply cannot call HTTP" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Purity", "WHIZ103"]}
// ❌ Error WHIZ103 — HTTP call inside Apply
public ProductDto Apply(ProductDto current, ProductCreatedEvent @event) {
    var response = _httpClient.GetAsync("api/validate").Result;  // NO
    return current with { /* ... */ };
}
```

**Fix**: HTTP calls belong on the command side; events should carry already-validated data.

### WHIZ104 — Prefer event timestamps over `DateTime.UtcNow` (Warning)

The analyzer warns on member access of `Now`/`UtcNow` on `DateTime` or
`DateTimeOffset`.

```csharp{title="WHIZ104" description="Use event timestamps instead of wall-clock time" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Purity", "WHIZ104"] tests=["PerspectivePurityAnalyzerTests.Analyzer_DateTimeUtcNowUsage_ReportsWHIZ104WarningAsync"]}
// ⚠️ Warning WHIZ104 — non-deterministic
public ProductDto Apply(ProductDto current, ProductUpdatedEvent @event) =>
    current with { UpdatedAt = DateTime.UtcNow };

// ✅ Correct — deterministic timestamp from the event
public ProductDto Apply(ProductDto current, ProductUpdatedEvent @event) =>
    current with { UpdatedAt = @event.UpdatedAt };
```

**Fix**: Use a timestamp carried on the event so replay is deterministic.

### WHIZ105 — Injected services must be pure (Warning)

Because perspectives may be replayed during recovery, any service
injected into a perspective's constructor must be deterministic. The
analyzer warns when a constructor parameter's type (or one of its
interfaces) is not marked `[PureService]`. Value types, built-in types,
and enums are ignored.

```csharp{title="WHIZ105" description="Perspectives may only inject services marked [PureService]" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Purity", "WHIZ105", "PureService"] tests=["PerspectivePurityAnalyzerTests.Analyzer_NonPureServiceInjection_ReportsWHIZ105WarningAsync"]}
// ⚠️ Warning WHIZ105 — ILogger is not [PureService]
public class OrderPerspective : IPerspectiveFor<OrderView, OrderCreated> {
    public OrderPerspective(ILogger<OrderPerspective> logger) { /* ... */ }
}
```

**Fix**: Prefer no injected dependencies. If a helper is genuinely pure, mark it `[PureService]`.

### WHIZ106 — No apply-time cross-perspective queries (Error)

A `[CollectiveApplyFor]` spec is folded per-row during a single-stream
rebuild, so it may not query a sibling perspective at apply time via
`ICollectiveQuery.Of<>()` — the fact would be unrecoverable on replay.
Resolve cross-perspective facts on the command side and carry them on the
event. See [Collective Events](../messaging/collective-events.md).

The analyzer keys on the **receiver type at the call site**: WHIZ106 fires
only when a member is actually invoked on an `ICollectiveQuery` (i.e.
`query.Of<…>()`). A **self-referential** collective apply — one that accepts
the `ICollectiveQuery` parameter for signature parity but never invokes it,
so its `Where`/`Set` reference only the row's own columns and the event —
is replay-safe and correctly reports **no** WHIZ106.

---

## Multiple Event Types

A single perspective can handle **multiple event types**:

```csharp{title="Multiple Event Types" description="A single perspective can handle multiple event types:" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "Multiple", "Event"] tests=["IPerspectiveForTests.Perspective_ImplementingMultipleEventTypes_HasApplyForEachAsync"]}
public class ProductCatalogPerspective :
    IPerspectiveFor<ProductDto, ProductCreatedEvent>,
    IPerspectiveFor<ProductDto, ProductUpdatedEvent>,
    IPerspectiveFor<ProductDto, ProductDeletedEvent> {

    public ProductDto Apply(ProductDto currentData, ProductCreatedEvent @event) {
        return new ProductDto {
            ProductId = @event.ProductId,
            Name = @event.Name,
            Description = @event.Description,
            Price = @event.Price,
            CreatedAt = @event.CreatedAt,
            UpdatedAt = null,
            DeletedAt = null
        };
    }

    public ProductDto Apply(ProductDto currentData, ProductUpdatedEvent @event) {
        // Partial update: only non-null fields
        return new ProductDto {
            ProductId = currentData.ProductId,
            Name = @event.Name ?? currentData.Name,
            Description = @event.Description ?? currentData.Description,
            Price = @event.Price ?? currentData.Price,
            CreatedAt = currentData.CreatedAt,
            UpdatedAt = @event.UpdatedAt,
            DeletedAt = currentData.DeletedAt
        };
    }

    public ProductDto Apply(ProductDto currentData, ProductDeletedEvent @event) {
        // Soft delete
        return new ProductDto {
            ProductId = currentData.ProductId,
            Name = currentData.Name,
            Description = currentData.Description,
            Price = currentData.Price,
            CreatedAt = currentData.CreatedAt,
            UpdatedAt = currentData.UpdatedAt,
            DeletedAt = @event.DeletedAt
        };
    }
}
```

**Pattern**: One read model, multiple events that update it over time.

**Note**: each `IPerspectiveFor` implementation takes up to 50 event type parameters, and a perspective may implement it any number of times. For more events, or to group them differently, implement the interface again on the same class; see [Group events however you like](#group-events).

---

## Multiple Perspectives per Event

One event can update **multiple read models**:

```csharp{title="Multiple Perspectives per Event" description="One event can update multiple read models:" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "C#", "Multiple"] unverified="domain illustration of the one-event-to-many-read-models pattern, not an isolated library API"}
// Event published once
public record OrderCreatedEvent : IEvent {
    [StreamId]
    public Guid OrderId { get; init; }
    public Guid CustomerId { get; init; }
    public OrderLineItem[] Items { get; init; } = [];
    public decimal Total { get; init; }
    public DateTimeOffset CreatedAt { get; init; }
}

// Perspective 1: Order summary (for customer order history)
public class OrderSummaryPerspective : IPerspectiveFor<OrderSummaryDto, OrderCreatedEvent> {
    public OrderSummaryDto Apply(OrderSummaryDto currentData, OrderCreatedEvent @event) {
        return new OrderSummaryDto {
            OrderId = @event.OrderId,
            CustomerId = @event.CustomerId,
            ItemCount = @event.Items.Length,
            Total = @event.Total,
            Status = "Created"
        };
    }
}

// Perspective 2: Customer activity (for personalization)
public class CustomerActivityPerspective : IPerspectiveFor<CustomerActivityDto, OrderCreatedEvent> {
    public CustomerActivityDto Apply(CustomerActivityDto currentData, OrderCreatedEvent @event) {
        return new CustomerActivityDto {
            CustomerId = @event.CustomerId,
            LastOrderDate = @event.CreatedAt,  // Event timestamp, not DateTime.UtcNow (WHIZ104)
            OrderCount = (currentData?.OrderCount ?? 0) + 1,
            TotalSpent = (currentData?.TotalSpent ?? 0) + @event.Total
        };
    }
}
```

**Result**: Publishing `OrderCreatedEvent` updates **two separate read models** automatically via their respective runners.

---

## Read Model Design

### Denormalization

Read models are **denormalized** for query performance:

**Write Model** (normalized):
```sql{title="Denormalization" description="Write Model (normalized):" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Denormalization"]}
-- Normalized schema (write side)
CREATE TABLE products (
    product_id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE inventory (
    product_id UUID PRIMARY KEY,
    quantity INT NOT NULL,
    reserved INT NOT NULL,
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);
```

**Read Model** (denormalized):
```sql{title="Denormalization (2)" description="Read Model (denormalized):" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Denormalization"]}
-- Denormalized schema (read side)
CREATE TABLE product_catalog (
    product_id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL,              -- Denormalized from inventory
    available INT NOT NULL,              -- Denormalized from inventory
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NULL,
    deleted_at TIMESTAMPTZ NULL
);

-- Simple index for fast lookups
CREATE INDEX idx_product_catalog_created_at ON product_catalog(created_at DESC);
```

**Query Performance**:
```sql{title="Denormalization (3)" description="Query Performance:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Denormalization"]}
-- ❌ SLOW: Normalized (requires join)
SELECT p.product_id, p.name, p.price, i.quantity, (i.quantity - i.reserved) AS available
FROM products p
JOIN inventory i ON p.product_id = i.product_id
WHERE p.product_id = '...';

-- ✅ FAST: Denormalized (single table lookup)
SELECT product_id, name, price, quantity, available
FROM product_catalog
WHERE product_id = '...';
```

### Multiple Read Models

Different perspectives for different use cases:

```csharp{title="Multiple Read Models" description="Different perspectives for different use cases:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Multiple", "Read"] unverified="illustrative read-model type definitions — no behavior to assert"}
// Read Model 1: Product catalog (for product listing UI)
public record ProductCatalogDto {
    [StreamId]
    public Guid ProductId { get; init; }
    public string Name { get; init; } = string.Empty;
    public decimal Price { get; init; }
    public int Available { get; init; }
}

// Read Model 2: Product details (for product detail page)
public record ProductDetailsDto {
    [StreamId]
    public Guid ProductId { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public decimal Price { get; init; }
    public string? ImageUrl { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime? UpdatedAt { get; init; }
}

// Read Model 3: Inventory levels (for warehouse dashboard)
public record InventoryLevelsDto {
    [StreamId]
    public Guid ProductId { get; init; }
    public int Quantity { get; init; }
    public int Reserved { get; init; }
    public int Available { get; init; }
    public DateTime LastUpdated { get; init; }
}
```

Each read model has its own **perspective** and **table schema** optimized for its queries.

### Collections in read models {#model-collections}

On the Entity Framework driver a model is stored one of two ways. On the **mapped** path, Entity Framework maps the model property by property into the `data` column, so its fields can be indexed and filtered with [containment queries](jsonb-containment.md). When the mapped path cannot read a member back, the generator stores the whole model as one **opaque** document instead: it reads and writes correctly, but nothing inside it is a mapped property, so declared indexes on it are skipped and [WHIZ304](../../operations/diagnostics/whiz304.md) says why. The Dapper driver reads a model from its serialized document, so this choice is the Entity Framework driver's; arrays of records read back on both.

How a collection member is declared decides which path the model takes:

| Member | Storage | Indexable fields |
|--------|---------|------------------|
| An array of primitives (`string[]`, `Guid[]`, `int[]`, an enum array) | Mapped, as a value | Yes |
| `List<T>`, `IList<T>` or `ImmutableList<T>` of records that are not recursive | Mapped | Yes |
| An array of records (`T[]` of a non-primitive element), or an array of arrays, at any depth | Opaque | No |
| `IReadOnlyList<T>`, `IReadOnlyCollection<T>`, `ICollection<T>` or `IEnumerable<T>` of records | Opaque | No |
| A [recursive type](#recursive-models) in any shape, at any depth | Opaque | No |

"At any depth" includes an array inside a collection element, such as a `Tag[]` on the records of a `List<Group>`: the whole model is stored opaquely.

```csharp{title="Arrays and lists of records on a read model" description="An array of records stores the model as one opaque document; a List of records keeps it mapped and indexable." category="Perspectives" difficulty="INTERMEDIATE" tags=["Perspectives", "Read Models", "EF Core", "Collections"] tests=["MappedPathDiscoveryTests.AnArrayOfAComplexElementIsReportedAsync", "MappedPathDiscoveryTests.ACollectionTheMappedPathCanFillIsNotReportedAsync", "RecordArrayRoundTripTests.ArraysOfRecords_TopLevelAndNested_ReadBackAsWrittenAsync"]}
public record Tag(Guid TagId, string Label);

// Stored as one opaque document: reads back, but its fields are not indexable
public record TaggedOrderModel {
  [StreamId]
  public Guid OrderId { get; init; }
  public Tag[] Tags { get; init; } = [];
}

// Stays on the mapped path: reads back, and its fields can be indexed
public record IndexedTaggedOrderModel {
  [StreamId]
  public Guid OrderId { get; init; }
  public List<Tag> Tags { get; init; } = [];
}
```

To keep a model with a collection of records indexable, declare the member as `List<T>` (of a record that is not recursive). In a project that references the Entity Framework driver, [WHIZ200](../../operations/diagnostics/whiz200.md) warns at each array of records that stores a model opaquely; it can be suppressed per property or turned off for the project.

{verified: MappedPathDiscoveryTests.AnArrayOfAComplexElementIsReportedAsync, MappedPathDiscoveryTests.AnArrayInsideACollectionElementIsNamedByItsPathAsync, MappedPathDiscoveryTests.AnArrayOfArraysIsReportedAsync, MappedPathDiscoveryTests.AnArrayOfPrimitivesIsNotReportedAsync, MappedPathDiscoveryTests.ACollectionTheMappedPathCanFillIsNotReportedAsync, MappedPathDiscoveryTests.ACollectionTheMappedPathCannotFillIsReportedAsync, RecordArrayRoundTripTests.ArraysOfRecords_TopLevelAndNested_ReadBackAsWrittenAsync, RecordArrayRoundTripTests.ArraysOfRecords_ReadThroughTheContextQuery_ReadBackAsWrittenAsync, RecordArrayRoundTripTests.ARowWrittenBeforeTheChange_StillReadsAsync, RecordArrayRoundTripTests.ArraysOfPrimitives_ReadBackAsWrittenAsync, DapperRecordArrayRoundTripTests.ArraysOfRecords_TopLevelAndNested_ReadBackAsWrittenAsync}

:::updated
A model holding an array of records used to stay on the mapped path. Entity Framework accepted it while building the model and then refused it at the first read ("Collection navigations cannot be arrays") and when the change tracker took its snapshot ("Collection was of a fixed size"), with nothing at build time saying so. Such a model is now stored as one opaque document, so `T[]` of records reads back on both drivers with no change to the model, and rows written before the change still read. An array of primitives stays mapped. Switch the member to `List<T>` if you need its fields indexed.
:::

**Collection interfaces round-trip.** An opaque model (or any message) holding `ICollection<T>`,
`IReadOnlyCollection<T>` or `IEnumerable<T>` of records is written and read back by the generated JSON context, read
back into a `List<T>`; `IList<T>`, `IReadOnlyList<T>` and `ImmutableList<T>` are covered the same way. Earlier releases
had metadata for `IReadOnlyList<T>` alone among the interfaces, so a model declaring one of the others failed its first
write with `NotSupportedException` ("JsonTypeInfo metadata ... was not provided"). No upgrade step and no schema change.
{verified: InterfaceCollectionRoundTripTests.AnICollectionOfRecords_ReadsBackAsWrittenAsync, InterfaceCollectionRoundTripTests.AnIReadOnlyCollectionOfRecords_ReadsBackAsWrittenAsync, InterfaceCollectionRoundTripTests.AnIEnumerableOfRecords_ReadsBackAsWrittenAsync, MessageJsonContextInterfaceCollectionTests.AnIListProperty_GetsAFactoryAndATypeCheckAsync, MessageJsonContextInterfaceCollectionTests.AnImmutableListProperty_GetsAFactoryAndItsElementIsDiscoveredAsync, MessageJsonContextInterfaceCollectionTests.AnIReadOnlyListProperty_KeepsItsFactoryNamesAsync, MessageJsonContextInterfaceCollectionTests.AnIListInsideAList_IsDiscoveredAsync}

#### Recursive models are stored whole {#recursive-models}

A **recursive type** holds itself, at any depth: a tree node with `List<Node> Children` (or `IList<Node>`,
`ImmutableList<Node>`, `Node[]`), or two types holding each other. Entity Framework maps a recursive complex type one
level deep, so on the mapped path every level below the first self-reference was dropped on write and read back as
null, with no error at model build, save or query. The generator therefore stores a model that holds a recursive type
as **one opaque document**, so the whole tree round-trips at any depth, through the store and through the context
query. [WHIZ202](../../operations/diagnostics/whiz202.md) (Info) reports the recursive property and why the model has no
indexes. A type reached twice without recursion stays mapped.

```csharp{title="A tree on a read model" description="A node holding a list of itself is stored as one opaque document, and every level reads back." category="Perspectives" difficulty="INTERMEDIATE" tags=["Perspectives", "Read Models", "EF Core", "Recursion"] tests=["RecursiveModelRoundTripTests.AListOfItself_ReadsBackEveryLevelAsync", "RecursivePerspectiveModelGenerationTests.MutualRecursion_IsConfiguredOpaqueAsync"]}
public sealed record Node {
  public string Label { get; init; } = "";
  public List<Node>? Children { get; init; }
}

public record CatalogModel {
  [StreamId]
  public Guid CatalogId { get; init; }
  public Node? Root { get; init; }   // stored whole: every level reads back
}
```

A tree, two types holding collections of each other, and a linked list are writable. A recursion that also holds a
single reference **back up** the document (`Node.Parent`, `Line.Order`) can reach its own container and cannot be
saved: [WHIZ201](../../operations/diagnostics/whiz201.md) is a build error at the back-reference. An object cycle the
analyzer cannot see fails the write with the serializer's cycle detection and stores nothing; it is never truncated
in silence.

| Behavior | Why | Verified by |
|---|---|---|
| A list, `IList`, `ImmutableList` or array of itself, mutual recursion and a deeper replacement read back every level. | Truncation in silence is the worst failure a store can have: nothing says data was lost until a reader misses it. | {verified: RecursiveModelRoundTripTests.AListOfItself_ReadsBackEveryLevelAsync, RecursiveModelRoundTripTests.AnIListOfItself_ReadsBackEveryLevelAsync, RecursiveModelRoundTripTests.AnImmutableListOfItself_ReadsBackEveryLevelAsync, RecursiveModelRoundTripTests.AnArrayOfItself_ReadsBackEveryLevelAsync, RecursiveModelRoundTripTests.MutualRecursion_ReadsBackEveryLevelAsync, RecursiveModelRoundTripTests.ReplacingTheDocumentWithADeeperTree_KeepsEveryLevelAsync, RecursiveModelRoundTripTests.TheContextQuery_ReadsBackEveryLevelAsync} |
| The mapped path maps a recursive type one level deep, which is why the model is stored opaquely. | A probe of Entity Framework itself fails if a later version stops truncating, so the choice is revisited rather than kept by habit. | {verified: CollectionMemberShapeProbeTests.TheMappedPathMapsARecursiveTypeOneLevelDeepAsync, CollectionMemberShapeProbeTests.TheMappedPathMapsARecursiveObjectOneLevelDeepAsync, MappedPathDiscoveryRecursionTests.ARecursiveModel_MustBeStoredOpaquelyAsync, MappedPathDiscoveryRecursionTests.AModelHoldingItself_IsNamedAsync, MappedPathDiscoveryRecursionTests.ANestedObjectOfItself_IsNamedAsync, MappedPathDiscoveryRecursionTests.DescribeUnmappable_SaysWhyTheMemberIsOpaqueAsync, MappedPathDiscoveryRecursionTests.IsRecursive_AnswersForTheTypeAndWhatItHoldsAsync} |
| A type reached twice without recursion stays mapped. | Only recursion is truncated; storing ordinary repeated types opaquely would cost indexing for nothing. | {verified: RecursivePerspectiveModelGenerationTests.ATypeReachedTwice_StaysMappedAsync, MappedPathDiscoveryRecursionTests.ATypeReachedTwice_IsNotRecursionAsync} |
| A row an earlier release truncated still reads what it holds, and a rewrite of it keeps every level. | The `data` column is `jsonb` in both forms, so no schema change is needed; the lost levels come back only from the events. | {verified: RecursiveModelRoundTripTests.ARowTheMappedPathTruncated_StillReadsWhatItHoldsAsync, RecursiveModelRoundTripTests.ATruncatedRowRewritten_ReadsBackEveryLevelAsync} |
| An object cycle the analyzer cannot see fails the write. | A document that never ends cannot be stored; failing loudly beats storing part of it. | {verified: RecursiveModelRoundTripTests.AnObjectCycleTheAnalyzerCannotSee_FailsTheWriteLoudlyAsync} |

:::updated{version="1.0.0" type="breaking"}
**Upgrading ([#2112](https://github.com/whizbang-lib/whizbang/issues/2112)).** Rows an earlier release wrote for a
recursive model hold only the first level of the recursion; the rest was never written and nothing in the database can
restore it. **Perspectives whose models are recursive must be rebuilt after upgrading; the startup log names them.**
Nothing is rebuilt automatically. See [Recursive models after an upgrade](rebuild.md#recursive-models-after-upgrade).
`[Indexed]` and promoted-field document indexes on such a model are no longer generated, as for any opaque model
([WHIZ304](../../operations/diagnostics/whiz304.md)); indexes an earlier release created stay until dropped.
:::


---

## Dependency Injection

### Registration

**Manual**:
```csharp{title="Registration" description="Registration" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Registration"] unverified="DI registration — configuration, not a behavior test"}
// Register perspective (transient recommended)
builder.Services.AddTransient<ProductCatalogPerspective>();

// Register perspective store (scoped - per request)
builder.Services.AddScoped<IPerspectiveStore<ProductDto>, EFCorePostgresPerspectiveStore<ProductDto>>();
```

**Auto-Discovery** (with Whizbang.Generators):
```csharp{title="Registration (2)" description="Auto-Discovery (with Whizbang." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Registration"] unverified="generated AddWhizbangPerspectives() registration — configuration snippet"}
// Discovers all IPerspectiveFor implementations and registers runners
builder.Services.AddWhizbangPerspectives();  // Generated by source generator
```

### Lifetime

**Perspectives**: `Transient` (new instance per Apply call)
- Stateless (no benefit to reusing instances)
- May be created multiple times during batch event replay

**Perspective Stores**: `Scoped` (per unit of work)
- May manage database connections
- Reused across batch of events in same stream

**Runners**: `Transient` (created per RunAsync call)
- Stateless (no shared state between runs)

```csharp{title="Lifetime" description="Runners: Transient (created per RunAsync call) - Stateless (no shared state between runs)" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Lifetime"] unverified="DI lifetime registration — configuration, not a behavior test"}
builder.Services.AddTransient<ProductCatalogPerspective>();
builder.Services.AddScoped<IPerspectiveStore<ProductDto>, EFCorePostgresPerspectiveStore<ProductDto>>();
```

---

## Testing Perspectives

### Unit Tests (Pure Functions)

```csharp{title="Unit Tests (Pure Functions)" description="Unit Tests (Pure Functions)" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "Unit", "Tests"] tests=["IPerspectiveForTests.Perspective_ImplementingIPerspectiveFor_HasApplyMethodAsync", "IPerspectiveForTests.Perspective_ImplementingIPerspectiveFor_ApplyIsPureFunctionAsync", "IPerspectiveForTests.Perspective_ImplementingMultipleEventTypes_HasApplyForEachAsync"]}
public class ProductCatalogPerspectiveTests {
    [Test]
    public async Task Apply_ProductCreatedEvent_CreatesNewModelAsync() {
        // Arrange
        var perspective = new ProductCatalogPerspective();
        var currentData = new ProductDto();  // Empty model

        var @event = new ProductCreatedEvent {
            ProductId = TrackedGuid.New(),
            Name = "Test Product",
            Description = "Test Description",
            Price = 19.99m,
            CreatedAt = DateTime.UtcNow
        };

        // Act - pure function, no I/O, no mocking!
        var result = perspective.Apply(currentData, @event);

        // Assert
        await Assert.That(result).IsNotNull();
        await Assert.That(result.ProductId).IsEqualTo(@event.ProductId);
        await Assert.That(result.Name).IsEqualTo("Test Product");
        await Assert.That(result.Price).IsEqualTo(19.99m);
        await Assert.That(currentData.Name).IsEqualTo(string.Empty);  // Not mutated!
    }

    [Test]
    public async Task Apply_Deterministic_SameInputProducesSameOutputAsync() {
        // Arrange
        var perspective = new ProductCatalogPerspective();
        var currentData = new ProductDto { ProductId = TrackedGuid.New() };
        var @event = new ProductUpdatedEvent {
            ProductId = currentData.ProductId,
            Name = "Updated Name",
            Price = 29.99m,
            UpdatedAt = DateTime.UtcNow
        };

        // Act - call Apply multiple times
        var result1 = perspective.Apply(currentData, @event);
        var result2 = perspective.Apply(currentData, @event);

        // Assert - pure function always returns same result
        await Assert.That(result1.Name).IsEqualTo(result2.Name);
        await Assert.That(result1.Price).IsEqualTo(result2.Price);
    }

    [Test]
    public async Task Apply_MultipleEvents_SequentialApplicationAsync() {
        // Arrange
        var perspective = new ProductCatalogPerspective();
        var createEvent = new ProductCreatedEvent {
            ProductId = TrackedGuid.New(),
            Name = "Product",
            Price = 10m,
            CreatedAt = DateTime.UtcNow
        };
        var updateEvent = new ProductUpdatedEvent {
            ProductId = createEvent.ProductId,
            Name = "Updated Product",
            Price = 20m,
            UpdatedAt = DateTime.UtcNow
        };

        // Act - apply events in sequence
        var emptyModel = new ProductDto();
        var afterCreate = perspective.Apply(emptyModel, createEvent);
        var afterUpdate = perspective.Apply(afterCreate, updateEvent);

        // Assert
        await Assert.That(afterUpdate.Name).IsEqualTo("Updated Product");
        await Assert.That(afterUpdate.Price).IsEqualTo(20m);
    }
}
```

**Benefits of testing pure functions**:
- No database mocking required
- No complex setup/teardown
- Fast (no I/O)
- Deterministic (no flaky tests)
- Easy to reason about

---

## Event Sourcing Integration

Perspectives can rebuild from event history (event replay):

```csharp{title="Event Sourcing Integration" description="Perspectives can rebuild from event history (event replay):" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "Event", "Sourcing"] unverified="illustrative PerspectiveWorker loop — worker runtime is covered by the Perspective Worker docs"}
// Runner automatically handles event replay
public class PerspectiveWorker : BackgroundService {
    protected override async Task ExecuteAsync(CancellationToken ct) {
        while (!ct.IsCancellationRequested) {
            // Poll for streams with new events (in production, ClaimWorker is the
            // sole poller and distributes claimed work to the worker via channels)
            var workBatch = await _workCoordinator.ClaimWorkAsync(...);

            foreach (var perspectiveWork in workBatch.PerspectiveWork) {
                // Resolve runner for this perspective
                var runner = _registry.GetRunner(perspectiveWork.PerspectiveName, _serviceProvider);

                // Runner applies all events since last checkpoint
                var result = await runner.RunAsync(
                    perspectiveWork.StreamId,
                    perspectiveWork.PerspectiveName,
                    perspectiveWork.LastProcessedEventId,  // Checkpoint
                    ct
                );
            }

            await Task.Delay(_options.PollingIntervalMilliseconds, ct);
        }
    }
}
```

**Unit of Work Pattern**:
1. Load current model (or create new)
2. Apply **ALL** events since last checkpoint using pure `Apply()` methods
3. Save model + checkpoint **atomically**

**Use cases**:
- **Rebuild corrupted read models**: Truncate table, replay all events
- **Add new perspectives**: Replay historical events into new read model
- **Time-travel queries**: Rebuild model up to specific point in time
- **Model schema changes**: Replay events into new schema

### Rebuild {#rebuild}

Whizbang provides `IPerspectiveRebuilder` with three rebuild modes:

```csharp{title="Rebuild" description="Whizbang provides IPerspectiveRebuilder with three rebuild modes:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Rebuild"] unverified="IPerspectiveRebuilder API — verified in the Perspective Rebuild guide"}
// Blue-green: zero-downtime rebuild (new table, replay, atomic swap)
var result = await rebuilder.RebuildBlueGreenAsync("OrderPerspective");

// In-place: truncate and replay (faster, but temporary data loss)
var result = await rebuilder.RebuildInPlaceAsync("OrderPerspective");

// Selected streams: fix specific aggregates
var result = await rebuilder.RebuildStreamsAsync("OrderPerspective", [orderId1, orderId2]);
```

A rebuild folds every event onto the row of the stream it is stored on, the row live apply and the rewind fold it
onto. The one exception is an event an [upcaster re-keyed](../events/event-upcasting.md#re-key-re-routes-on-rebuild-not-on-live-drain):
it folds onto the row it now names, together with that row's own events, in commit order.

A replay restores each origin's order: events received from another service are dealt back into that origin's commit
order within the places they hold, also in a stream that mixes origins or holds local events, so an update the origin
committed before a delete replays before it even when it arrived after it. See
[replay ordering](rewind#replay-ordering). A rebuild of named streams whose fold equals the stored row counts it as
rebuilt and verified; see [reading the result](rebuild#reading-the-result).

The stored order can still differ from the replay order: a receiver that stored a stream before the receive-order fix
holds it in arrival order, and everything that reads the stream by version sees that order. The
[received-stream re-sequence](../../operations/infrastructure/resequencing-received-streams.md) stores the replay's order
in place, after which the two agree, and rewinds the stream's perspectives from the
[first event it moved](rewind.md#a-re-sequence-rewinds-from-the-start). A replay on the Dapper driver
does not apply origin order yet, because its reads do not carry the event's origin (#2509); there the re-sequence is what
puts a received stream's stored history in its origin's order.
{verified: ReceivedStreamOrderTests.Resequence_OverEveryArrangement_StoresExactlyTheOrderAReplayFoldsAsync, DapperStreamPurgeTests.Resequence_OnADapperMigratedDatabase_StoresAReceivedStreamInItsOriginsOrderAsync}

#### RebuildPerspectiveCommand

Trigger rebuilds across distributed services via system commands.

Where the work runs (Postgres drivers):
- **Named streams, or an in-place rebuild,** is recorded as a [multi-stream run](../dispatcher/multi-stream-commands.md#rebuilds). Each stream is rebuilt by the instance that owns it, serialized with that stream's live work, and every stream has its own outcome in the run.
- **A whole-perspective blue-green rebuild** is queued to a background worker on the receiving instance. It runs off the message handler's time budget, so its size is not capped by a message lease.

```csharp{title="RebuildPerspectiveCommand" description="Trigger rebuilds across distributed services via system commands:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "RebuildPerspectiveCommand"] unverified="RebuildPerspectiveCommand dispatch — verified in the Perspective Rebuild guide"}
// Rebuild specific perspectives with blue-green swap
await dispatcher.SendAsync(new RebuildPerspectiveCommand(
    PerspectiveNames: ["ProductCatalogPerspective"],
    Mode: RebuildMode.BlueGreen));

// Rebuild all perspectives in-place
await dispatcher.SendAsync(new RebuildPerspectiveCommand(
    Mode: RebuildMode.InPlace));

// Rebuild specific streams only
await dispatcher.SendAsync(new RebuildPerspectiveCommand(
    PerspectiveNames: ["OrderPerspective"],
    IncludeStreamIds: [orderId1, orderId2]));

// Rebuild specific streams, including the archived prefix of a stream still in use
await dispatcher.SendAsync(new RebuildPerspectiveCommand(
    PerspectiveNames: ["OrderPerspective"],
    IncludeStreamIds: [orderId1, orderId2]) {
  ArchivedData = RebuildArchivedData.IncludeWhileLive
});

// Cancel an in-progress rebuild
await dispatcher.SendAsync(new CancelPerspectiveRebuildCommand("OrderPerspective"));
```

A rebuild reads no archived events unless the command opts in with `ArchivedData` (`Skip` by default,
`IncludeWhileLive`, `IncludeAll`). By default a stream archived through a prefix restarts from its newest live
snapshot, and a stream archived whole is skipped and reported in `RebuildResult.StreamsSkipped`. See
**[Archived data](rebuild.md#archived-data)** for what each choice does and why.

#### Automatic Migration Rebuilds

When a perspective schema changes destructively (column type changed or removed), the [migration tracking system](../../operations/infrastructure/migrations.md) automatically queues a background rebuild. The `PerspectiveMigrationWorker` processes these on startup.

#### What a rebuild records {#rebuild-events}

Every rebuild leaves a durable record of what it did, and a `RequestId` on the command makes a broadcast
rebuild answerable: see **[System Events](rebuild.md#rebuild-events)** and
**[Knowing whether your rebuild ran](rebuild.md#rebuild-provenance)**.

For detailed rebuild operations, modes, system events, and status tracking, see the **[Perspective Rebuild guide](rebuild.md)**.

### Purged rows stay purged {#purge-stays-purged}

A row an Apply removed with `ApplyResult.Purge()` stays removed. The runner records the purge, and a later event on the stream (a delayed save point, a straggler written before the delete) is skipped, logged and counted in `whizbang.perspective.purged_events_skipped` instead of being applied to an empty model, which is how a create-or-update Apply used to bring back a row of defaults. Only an Apply that returns `ApplyResult.Resurrect(model)` recreates the row. A stream that was never purged is never affected, and a rebuild or rewind decides exactly as the live drain did. See **[Perspectives with Actions](perspectives-with-actions.md#purge-stays-purged)**, and [Purging streams](../../operations/infrastructure/purging-streams.md) for removing a whole stream as an operator.

### Rows of archived streams {#archived-stream-rows}

When a stream is [archived whole](../events/archive-store#the-whole-stream), a perspective's row for it stays in its table unless the perspective declares otherwise with `[ArchivedStreamRows]`: `Keep` (the default), `Drop` (the row goes, and is rebuilt from the latest snapshot and the history when the stream comes back) or `Archive` (the row moves beside the archived events and a restore brings it back). Configuration overrides the attribute per perspective. See **[Perspective rows](../events/archive-store#perspective-rows)**. {verified: ArchivedStreamRowsSqlTests.Drop_RemovesTheRow_ItsParkedCursors_AndAllButTheLatestSnapshot_AndLeavesAnotherModelAloneAsync, ArchivedStreamRowsSqlTests.Archive_MovesTheRowBesideTheEvents_AndARestoreBringsItBackExactlyAsync}

---

## Error Handling

### Pure Functions Don't Throw I/O Errors

Since `Apply()` methods are pure functions with no I/O, they rarely throw exceptions. Common cases:

```csharp{title="Pure Functions Don't Throw I/O Errors" description="An Apply never receives a null model; an update that can arrive first on a stream reads ApplyContext instead of testing for null" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Pure", "Functions"] unverified="domain illustration of an update that may open a stream, not an isolated library API"}
public ProductDto Apply(ProductDto currentData, ProductUpdatedEvent @event) {
    // currentData is never null: a stream with no row gets an empty model.
    // An update that opens the stream sets what a create would have set.
    var createdAt = ApplyContext.Current.IsFirstEventInStream
        ? @event.UpdatedAt
        : currentData.CreatedAt;

    return new ProductDto {
        ProductId = @event.ProductId,
        Name = @event.Name ?? currentData.Name,
        Price = @event.Price ?? currentData.Price,
        CreatedAt = createdAt,
        UpdatedAt = @event.UpdatedAt
    };
}
```

The runner never passes `Apply` a null model, so a `currentData == null` branch never runs (and is reported as [WHIZ107](../../operations/diagnostics/whiz107)). See [What Apply receives when there is no row](perspectives-with-actions#no-row-contract).

### Runner-Level Error Handling

**Runners** handle I/O errors and implement retry logic:

```csharp{title="Runner-Level Error Handling" description="Runners handle I/O errors and implement retry logic:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Runner-Level", "Error"] unverified="illustrative generated runner error handling — not a runnable example"}
// Generated runner handles errors
public async Task<PerspectiveCheckpointCompletion> RunAsync(...) {
    try {
        // Apply all events
        foreach (var envelope in events) {
            updatedModel = ApplyEvent(perspective, updatedModel, envelope.Payload);
            lastSuccessfulEventId = envelope.MessageId.Value;
        }

        // Save model + checkpoint atomically
        await SaveModelAndCheckpointAsync(streamId, updatedModel, lastSuccessfulEventId, ct);

        return new PerspectiveCheckpointCompletion { Status = Completed };

    } catch (Exception ex) {
        // Partial success: save checkpoint up to last successful event
        if (lastSuccessfulEventId != null) {
            await SaveModelAndCheckpointAsync(streamId, updatedModel, lastSuccessfulEventId.Value, ct);
        }

        throw;  // Let PerspectiveWorker catch and convert to failure
    }
}
```

**Strategies**:
1. **Partial progress**: Save checkpoint up to last successful event
2. **Retry**: Worker retries failed perspective work on next poll
3. **Dead letter**: Log persistent failures for manual review

### Concurrent writers {#concurrent-writers}

A per-stream apply reads the row, folds its events in memory and writes the **whole row** back. Other
writers can change the same row in between: most often a [collective event](../messaging/collective-events.md)
whose set-based `UPDATE` covers rows that also receive their own per-stream events (an activation flip
across a family of rows, `IsActive = Id == activated`, while the activated member's own event is being
applied), and occasionally a second apply of the same stream.

**The guarantee: a per-stream write computed from a stale read never lands.** The runner reads the row's
version before it loads the model, and the write lands only on that version:

| What happened between the read and the write | Outcome |
|---|---|
| Nothing | The write lands. One read of the version and metadata, one read of the model, one write: the same number of round trips as before, and one fewer full-row read |
| Another writer changed the row | The write is refused (`PerspectiveRowConflictException`, nothing written). The runner re-reads the row, re-applies the batch's events onto it and writes again, so the final row reflects both writers |
| A row appeared where there was none, or the row was deleted | Refused and retried the same way; a deleted row is never resurrected by a stale write |
| The row keeps changing under every attempt | After 5 attempts the runner logs a warning and rethrows. The batch fails through the ordinary failure path and its events are redelivered. Nothing stale is written |

A retry does not fire the pre-perspective lifecycle stages again: they announce the batch, and the retry
re-folds the same batch. Events another writer already applied are skipped by the idempotency filter on
the re-read.

On PostgreSQL the version is the row's system column `xmin`, which **every** `UPDATE` moves, whichever
path issued it (a per-stream write, a collective apply on either driver, your own SQL) and whether or not
it touched the `version` column. No writer has to opt in, no column or migration is needed, and existing
rows are covered as they are. The atomic write path checks the version in the same statement
(`UPDATE … WHERE id = @id AND xmin = @read`, or `INSERT … ON CONFLICT (id) DO NOTHING` for a new row);
the EF fallback path locks the row (`SELECT … FOR UPDATE`) and checks it in the same transaction as the
save.

This is not ordering. A write whose version is current but whose metadata is older than the stored
row's is still refused quietly by the commit-sequence guard (or, for an `IVersionedApplyTarget`, the event
id guard), exactly as before; the version check sits on top of those guards and does not replace them.

The guard covers the **EF Core PostgreSQL** store. A custom `IPerspectiveStore<TModel>` that does not
override `ReadForApplyAsync` reports `PerspectiveRowVersion.Unchecked`, and its reads and writes are
exactly what they were. The Dapper PostgreSQL store does not check versions yet.

#### Rewinds are checked too {#concurrent-writers-rewinds}

:::updated
A [rewind](rewind.md) used to write its replayed row without a row version, so the ordering guard was
the only check on it. When another writer folded a newer event into the row while the rewind replayed
(after a lease expiry or an orphan sweep, for example), the rewind's frontier sorted below the row's
stamp, the guard refused the write, and the rewind reported itself complete with its correction lost
and nothing logged. A rewind's write is now checked like a per-stream apply's.
:::

A rewind replays the stream in memory from a restore point (the latest qualifying snapshot, or the
stream's first event) and writes the row once at the end. It reads the row's version **before it reads
any event**, and its write lands only on that version. A writer that committed before that read stored
its event first, so the replay reads it; a writer that commits after it moves the version, and the
rewind's write is refused. The same applies to the re-fold that rebuilds an evicted row when its stream
wakes, which runs the rewind's replay.

| What happened while the rewind replayed | Outcome |
|---|---|
| Nothing | The write lands, as before |
| Another writer changed the row | The write is refused (`PerspectiveRowConflictException`, nothing written). The replay runs again from the **same** restore point (a snapshot is read again from its stored form, so nothing the refused replay folded carries over), now including the newer event, so the row ends with both the rewind's correction and the newer event |
| The row moves under every replay | After 5 replays (the same bound as a per-stream apply's retry) the runner logs a warning and the rewind fails. The worker counts it on `whizbang.perspective.rewinds_failed` and retries it later. Nothing stale is written |
| The row did not move, but the ordering guard refused the write | The row is already stamped past everything the replay read, so the correction is not in it. This is logged at Warning as `[diag.rewind.write.refused]`, naming the perspective, the stream and the frontier event, instead of passing as applied |

Stores that track no row versions (`PerspectiveRowVersion.Unchecked`) write a rewind's row exactly as
before.

{verified: PerspectiveRewindWriteCheckTests.ARewind_WritesAgainstTheRowVersionItReadAsync, PerspectiveRewindWriteCheckTests.ARowThatMovesDuringTheRewind_IsReplayedAgain_AndHoldsTheCorrectionAndTheNewerEventAsync, PerspectiveRewindWriteCheckTests.ARowThatMovesUnderEveryRewindReplay_GivesUpLoudly_AndNeverWritesStaleAsync, PerspectiveRewindWriteCheckTests.ARewindFromASnapshot_ReplaysAgainFromTheSameSnapshot_WhenTheRowMovesAsync, PerspectiveRewindWriteCheckTests.ARewindWriteTheOrderingGuardRefusesOnAnUnmovedRow_IsLoggedAsAWarningAsync, PerspectiveLateEventApplyTests.ARowThatMovesWhileARewindReplays_EndsWithTheCorrectionAndTheNewerEventAsync}

---

## Best Practices

### DO ✅

- ✅ Make `Apply()` methods **pure functions** (synchronous, deterministic, no I/O)
- ✅ Use `[StreamId]` on **both events and models**
- ✅ Return **new model instance** from `Apply()` (don't mutate currentData)
- ✅ Use `record` types for immutability
- ✅ Handle null `currentData` defensively
- ✅ Denormalize read models for query performance
- ✅ Create **multiple read models** for different use cases
- ✅ Use **transient lifetime** for perspectives
- ✅ Test `Apply()` methods as pure functions (no database mocking)
- ✅ Index read model tables for fast queries

### DON'T ❌

- ❌ Perform I/O in `Apply()` methods (database, HTTP, file system)
- ❌ Make `Apply()` async (pure functions are synchronous)
- ❌ Mutate `currentData` parameter
- ❌ Store state in perspective instances
- ❌ Forget `[StreamId]` attribute (WHIZ030 build error)
- ❌ Use multiple `[StreamId]` attributes (WHIZ031 error)
- ❌ Perform complex joins in read models (defeats denormalization)
- ❌ Call receptors from perspectives (perspectives are read-only)
- ❌ Throw exceptions for business logic (return appropriate model state)

---

## Further Reading

**Core Concepts**:
- [Dispatcher](../dispatcher/dispatcher.md) - How to publish events
- [Lenses](../lenses/lenses.md) - Query interfaces for read models
- [Receptors](../receptors/receptors.md) - Command handlers that produce events
- [StreamId Attribute](../../extending/attributes/streamid.md) - Stream identification

**Source Generators**:
- [Perspective Discovery](../../extending/source-generators/perspective-discovery.md) - Auto-discovery and runner generation
- [Diagnostics (WHIZ030/WHIZ031)](../../operations/diagnostics/whiz030.md) - StreamId validation

**Data Access**:
- IPerspectiveStore - Persistence abstraction
- [Perspective Storage](../../data/perspectives-storage.md) - Schema design patterns
- [EF Core Integration](../../data/efcore-integration.md) - Using EF Core for read models

**Workers**:
- [Perspective Worker](../../operations/workers/perspective-worker.md) - Checkpoint processing lifecycle and runtime behavior
- [Execution Lifecycle](../../operations/workers/execution-lifecycle.md) - Startup/shutdown coordination
- [Database Readiness](../../operations/workers/database-readiness.md) - Dependency coordination

**Examples**:
- ECommerce: BFF Pattern - Real-world perspectives
- ECommerce: Product Catalog - Complete example

### For Contributors

Looking to extend or customize perspectives? See:
- [Custom Perspectives](../../extending/extensibility/custom-perspectives.md) — Advanced patterns like time-travel, snapshots, caching, and custom storage backends
- [Perspective Discovery](../../extending/source-generators/perspective-discovery.md) — How source generators discover and register perspective runners at compile time

---

*Version 1.0.0 - Foundation Release | Last Updated: 2025-12-21*

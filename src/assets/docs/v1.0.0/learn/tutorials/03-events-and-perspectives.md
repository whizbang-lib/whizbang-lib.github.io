---
title: "Tutorial 3: Domain Events & Perspectives"
pageType: tutorial
version: 1.0.0
category: Getting Started Tutorials
order: 3
description: >-
  Separate write decisions from query shapes inside one application by folding domain
  events into Perspectives and querying them with ILensQuery.
tags: 'tutorial, perspectives, events, cqrs, read-models, must-exist, lenses, getting-started'
tutorialTrack: Progressive Getting Started
tutorialStep: 3
totalSteps: 8
prevTutorial: learn/tutorials/02-validation-and-pipeline
prevTitle: "Tutorial 2: Validation & Receptor Pipelines"
nextTutorial: learn/tutorials/04-durable-outbox-postgres
nextTitle: "Tutorial 4: Durable Events & Outbox with PostgreSQL"
codeReferences:
  - src/Whizbang.Core/Perspectives/IPerspectiveFor.cs
  - src/Whizbang.Core/Perspectives/MustExistAttribute.cs
  - src/Whizbang.Core/Lenses/ILensQuery.cs
testReferences:
  - tests/Whizbang.Generators.Tests/PerspectiveRunnerGeneratorTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ExplicitApplyRunnerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OrderPerspectiveTests.cs
---

# Tutorial 3: Domain Events & Perspectives

<wb-video id="planned:tutorial-03" track="Getting Started" duration="~8 min" title="Separating Writes from Reads: Events & Perspectives in One App"></wb-video>

You do not need separate microservices to apply **CQRS** cleanly. Inside a single storefront modular monolith, write handlers only decide what happened and emit immutable facts (`IEvent`), while **Perspectives** fold those events into dedicated query-ready read models (`ILensQuery<TModel>`).

> **Runnable Sample**: This tutorial maps directly to the runnable E-Commerce Storefront solution in [`samples/GettingStarted/Tutorial03.EventsAndPerspectives`](https://github.com/whizbang-lib/whizbang/tree/main/samples/GettingStarted/Tutorial03.EventsAndPerspectives) (`Storefront.Api` + `Storefront.Api.Tests`).

```mermaid{caption="Events fold cleanly into an isolated read model view through generated IPerspectiveFor runners without coupling reads to write receptors." tests=["ExplicitApplyRunnerTests.APerspectiveThatImplementsApplyOnlyExplicitly_IsRunThroughItsInterfacesAsync", "OrderPerspectiveTests.OrderPerspective_Update_WithOrderCreatedEvent_SavesOrderModelAsync"]}
flowchart LR
  C[PlaceOrderCommand] --> R[PlaceOrderReceptor]
  R -->|emits| E["OrderPlacedEvent / OrderShippedEvent"]
  E --> PR["Generated OrderSummaryPerspectiveRunner"]
  PR -->|Apply| P["OrderSummaryPerspective"]
  P -->|upserts| DB[(OrderSummaryView Store)]
  Q["GET /orders/{orderId}"] --> L["ILensQuery&lt;OrderSummaryView&gt;"]
  L -->|reads| DB
```

## Step 1: Identify Events and Streams

Events mark their stream identity using `[StreamId]`, so all events affecting the same order correlate onto one projection row. Add `[PinnedId]` with a fixed GUID so compiled AOT contracts stay rename-safe.

```csharp{title="Events sharing a StreamId" description="Order creation and shipment events declare a [StreamId] property so perspectives fold them onto the same order view." framework="NET11" category="Getting Started" difficulty="BEGINNER" tags=["events", "stream-id", "perspectives"] tests=["OrderPerspectiveTests.OrderPerspective_Update_WithOrderCreatedEvent_SavesOrderModelAsync"]}
using Whizbang.Core;
using Whizbang.Core.Attributes;

namespace Storefront.Api.Contracts;

[PinnedId("7f1e3c4a-9b28-4d6e-8c12-1a4b5d6e7f01")]
public sealed record OrderPlacedEvent(
    [property: StreamId] Guid OrderId,
    string Customer,
    decimal Total) : IEvent;

[PinnedId("9b2d4e6f-1a38-4c7d-9e23-2b5c6e7f8a02")]
public sealed record OrderShippedEvent(
    [property: StreamId] Guid OrderId,
    DateTimeOffset ShippedAt) : IEvent;
```

## Step 2: Fold Events in a Perspective

A Perspective implements `IPerspectiveFor<TModel, TEvent>` for each event it cares about. Notice how pure each `Apply` method is: no database calls, no HTTP requests, no clocks, just `(currentData, @event) => nextModel` {verified: OrderPerspectiveTests.OrderPerspective_Update_WithOrderCreatedEvent_SavesOrderModelAsync}.

Annotating an update-only handler such as `OrderShippedEvent` with `[MustExist]` marks that the model must already exist when applying that event, instructing the source generator (`PerspectiveRunnerGenerator`) to emit a `currentModel == null` `InvalidOperationException` guard in the generated runner {verified: PerspectiveRunnerGeneratorTests.PerspectiveRunnerGenerator_MustExistAttribute_GeneratesNullCheckAsync}.

```csharp{title="Fold order events into a read model view" description="Applies creation and shipment events into an immutable OrderSummaryView record without coupling reads to write logic." framework="NET11" category="Getting Started" difficulty="INTERMEDIATE" tags=["perspectives", "cqrs", "must-exist"] tests=["OrderPerspectiveTests.OrderPerspective_Update_MultipleEvents_IncrementsVersionAsync", "PerspectiveRunnerGeneratorTests.PerspectiveRunnerGenerator_MustExistAttribute_GeneratesNullCheckAsync"]}
using Storefront.Api.Contracts;
using Whizbang.Core;
using Whizbang.Core.Attributes;
using Whizbang.Core.Perspectives;

namespace Storefront.Api.Perspectives;

public sealed record OrderSummaryView {
  [StreamId]
  public Guid OrderId { get; init; }
  public string Customer { get; init; } = "";
  public decimal Total { get; init; }
  public string Status { get; init; } = "";
  public DateTimeOffset? ShippedAt { get; init; }
}

[PinnedId("4a6c8e01-2b3d-4f5a-9c7e-3d8f1a2b4c03")]
public sealed class OrderSummaryPerspective :
    IPerspectiveFor<OrderSummaryView, OrderPlacedEvent>,
    IPerspectiveFor<OrderSummaryView, OrderShippedEvent> {
  public OrderSummaryView Apply(OrderSummaryView currentData, OrderPlacedEvent @event) =>
    currentData with {
      OrderId = @event.OrderId,
      Customer = @event.Customer,
      Total = @event.Total,
      Status = "Placed",
    };

  [MustExist]
  public OrderSummaryView Apply(OrderSummaryView currentData, OrderShippedEvent @event) =>
    currentData with {
      Status = "Shipped",
      ShippedAt = @event.ShippedAt,
    };
}
```

## Step 3: Query Read Models Without Coupling

Register your EF Core context with `[WhizbangDbContext]` and chain `.AddWhizbang().WithEFCore<StorefrontDbContext>().WithDriver.InMemory` in `Program.cs` (zero custom DbContext model overrides or manual store plumbing required). Once stored and folded, read endpoints inject `ILensQuery<OrderSummaryView>` and call `query.Scope(QueryScope.Global).GetByIdAsync(orderId)` (or expose REST/GraphQL endpoints automatically with `[RestLens]` and `[GraphQLLens]`).

```csharp{title="Turnkey registration and read-model query" description="Wires StorefrontDbContext cleanly with AddWhizbang and queries OrderSummaryView through ILensQuery without touching write receptors." framework="NET11" category="Getting Started" difficulty="BEGINNER" tags=["lenses", "query", "cqrs"] tests=["ExplicitApplyRunnerTests.APerspectiveThatImplementsApplyOnlyExplicitly_IsRunThroughItsInterfacesAsync"]}
builder.Services.AddDbContext<StorefrontDbContext>(options =>
  options.UseInMemoryDatabase("StorefrontReadModels"));

_ = builder.Services
  .AddWhizbang()
  .WithEFCore<StorefrontDbContext>()
  .WithDriver.InMemory;

app.MapGet("/orders/{orderId:guid}", async (HttpContext http) => {
  if (!Guid.TryParse(http.Request.RouteValues["orderId"]?.ToString(), out var orderId)) {
    http.Response.StatusCode = 400;
    return;
  }

  var query = http.RequestServices.GetRequiredService<ILensQuery<OrderSummaryView>>();
  var view = await query.Scope(QueryScope.Global).GetByIdAsync(orderId, http.RequestAborted);
  if (view is null) {
    http.Response.StatusCode = 404;
    return;
  }

  await http.Response.WriteAsJsonAsync(
    view,
    StorefrontJsonContext.Default.OrderSummaryView,
    cancellationToken: http.RequestAborted);
});
```

See [Perspectives](../../fundamentals/perspectives/perspectives.md) and [Lenses](../../fundamentals/lenses/lenses.md) for querying details.

## What You Learned

- **Domain Events (`IEvent` + `[StreamId]`)**: Immutable facts describing what happened in the storefront domain.
- **Perspectives (`IPerspectiveFor<TModel, TEvent>`)**: Pure, side-effect-free projections that fold events into dedicated read models (`Apply(currentData, @event)`).
- **Lenses (`ILensQuery<TModel>`)**: Read-only queries served directly from pre-folded `OrderSummaryView` rows without joins across write tables.
- Next, you will add **PostgreSQL durability** so crashing halfway through never drops an event.

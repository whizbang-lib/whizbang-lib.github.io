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
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/MustExistRuntimeTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ExplicitApplyRunnerTests.cs
---

# Tutorial 3: Domain Events & Perspectives

<wb-video id="planned:tutorial-03" track="Getting Started" duration="~10 min" title="Separating Writes from Reads: Events & Perspectives in One App"></wb-video>

You still do not need a message broker to enjoy **CQRS**. Even inside a single application, separating **how writes decide** (Receptors producing events) from **how screens query** (Perspectives folding read models) eliminates bloated ORM entity graphs and accidental locking between reads and writes.

<wb-animated-diagram preset="events-and-perspectives"></wb-animated-diagram>

```mermaid{caption="Events fold cleanly into an isolated read model view through generated IPerspectiveFor runners, supporting both creation and [MustExist] updates." tests=["MustExistRuntimeTests.MustExist_CreateThenUpdate_AppliesTransitionAsync", "ExplicitApplyRunnerTests.APerspectiveThatImplementsApplyOnlyExplicitly_IsRunThroughItsInterfacesAsync"]}
flowchart LR
    Created["OrderCreated"] --> Perspective["MustExistOrderPerspective"]
    Shipped["OrderShipped"] --> Perspective
    Perspective --> Row["OrderView Read Model"]
```

## Step 1: Define Events Carrying a `[StreamId]`

Every event belonging to the same entity lifecycle shares a `[StreamId]` property (such as `OrderId`). Whizbang uses that identity to group events in order per entity.

```csharp{title="Events sharing a StreamId" description="Creation and update events declare a StreamId property so perspectives group them onto the same order view." framework="NET10" category="Getting Started" difficulty="BEGINNER" tags=["events", "stream-id", "perspectives"] tests=["MustExistRuntimeTests.MustExist_CreateThenUpdate_AppliesTransitionAsync"]}
public sealed record MustExistOrderCreated : IEvent {
  [StreamId]
  public Guid OrderId { get; init; }
  public string Customer { get; init; } = "";
}

public sealed record MustExistOrderShipped : IEvent {
  [StreamId]
  public Guid OrderId { get; init; }
  public DateTimeOffset ShippedAt { get; init; }
}
```

## Step 2: Fold Events Inside a Pure `IPerspectiveFor`

A Perspective implements `IPerspectiveFor<TModel, TEvent>` for each event it cares about. Notice how pure each `Apply` method is: no I/O, no external HTTP calls, just `(currentModel, @event) => nextModel` {verified: MustExistRuntimeTests.MustExist_CreateThenUpdate_AppliesTransitionAsync}.

- Creation events take a nullable `current` parameter (`TModel?`).
- Update events can carry `[MustExist]` to express cleanly that the record should already exist before transitioning state.

```csharp{title="Fold order events into a read model view" description="Applies creation and update events into an immutable OrderView record without coupling reads to write logic." framework="NET10" category="Getting Started" difficulty="INTERMEDIATE" tags=["perspectives", "cqrs", "must-exist"] tests=["MustExistRuntimeTests.MustExist_CreateThenUpdate_AppliesTransitionAsync"]}
public sealed record MustExistOrderView {
  [StreamId]
  public Guid OrderId { get; init; }
  public string Customer { get; init; } = "";
  public string Status { get; init; } = "";
  public DateTimeOffset? ShippedAt { get; init; }
}

public sealed class MustExistOrderPerspective :
    IPerspectiveFor<MustExistOrderView, MustExistOrderCreated>,
    IPerspectiveFor<MustExistOrderView, MustExistOrderShipped> {
  public MustExistOrderView Apply(MustExistOrderView? current, MustExistOrderCreated @event) =>
    new() {
      OrderId = @event.OrderId,
      Customer = @event.Customer,
      Status = "Created",
    };

  [MustExist]
  public MustExistOrderView Apply(MustExistOrderView current, MustExistOrderShipped @event) =>
    current with {
      Status = "Shipped",
      ShippedAt = @event.ShippedAt,
    };
}
```

## Step 3: Query Read Models Without Coupling

Once stored and folded, read endpoints inject `ILensQuery<OrderView>` (or expose REST/GraphQL endpoints automatically with `[RestLens]` and `[GraphQLLens]`). You can evolve, rebuild, or reshape views independently of write-side receptors.

See [Perspectives](../../fundamentals/perspectives/perspectives.md) and [Lenses](../../fundamentals/lenses/lenses.md) for querying details.

## What You Learned

- Perspectives decouple query models from command logic even before you leave a single codebase.
- Pure `Apply` methods make read-model behavior trivial to test deterministically with zero external databases.
- Next, you will add **PostgreSQL durability** so crashing halfway through never drops an event.

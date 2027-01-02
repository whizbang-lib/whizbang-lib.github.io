---
title: "Module 02: Domain Boundaries & Event Storming"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 3
description: >-
  Identify bounded contexts through Event Storming, avoid entity-driven distributed
  monoliths, and map domain stickies directly to Whizbang commands, events, Receptors, and Perspectives.
tags: 'course, ddd, event-storming, bounded-contexts, stream-id, perspectives, receptors'
tutorialTrack: Microservices Architecture Course
tutorialStep: 2
totalSteps: 18
prevTutorial: learn/course/module-01-why-microservices
prevTitle: "Module 01: Why Microservices (and When NOT to Use Them)"
nextTutorial: learn/course/module-03-communication-outbox-sagas
nextTitle: "Module 03: Communication Styles, Outbox, Inbox & Sagas"
codeReferences:
  - src/Whizbang.Core/StreamIdAttribute.cs
  - src/Whizbang.Core/IReceptor.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveFor.cs
testReferences:
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Examples/GettingStartedTutorialTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/MustExistRuntimeTests.cs
---

# Module 02: Domain Boundaries & Event Storming

<wb-video id="planned:module-02" track="Microservices Course" duration="~16 min" title="Module 02: Domain Boundaries & Event Storming"></wb-video>

Most failed microservice migrations fail at **Step 1: Boundary Selection**. Creating an "Orders CRUD Service", "Customers CRUD Service", and "LineItems CRUD Service" exposes database schemas over HTTP and forces every user action to orchestrate five services synchronously.

## Lesson 1: Behavior-First Boundaries Over Entity CRUD

Instead of grouping services by nouns (database tables), group services by **business capabilities and state transitions that change together**:

- **Entity-driven trap**: A single checkout mutates tables across `OrderService`, `LineItemService`, and `DiscountService`, forcing distributed locks or brittle rollbacks.
- **Capability-driven bounded context**: `OrderManagement` owns order pricing, placement invariants, and lifecycle events (`OrderPlaced`, `OrderCancelled`), while `Inventory` owns stock reservations (`StockReserved`, `StockShortage`).

## Lesson 2: Design-Level Event Storming Mapped to Whizbang

Design-level Event Storming sticky notes map 1:1 to Whizbang primitives:

| Event Storming Sticky | Purpose | Whizbang Type | Doc Reference |
|---|---|---|---|
| **Blue: Command** | Expresses caller intent that may be refused | `ICommand` / plain record | [Commands & Events](../../messaging/commands-events.md) |
| **Orange: Domain Event** | Immutable past-tense fact with `[StreamId]` | `IEvent` + [`[StreamId]`](../../fundamentals/events/stream-id.md) | [Events](../../fundamentals/events/events.md) |
| **Purple: Policy** | Reactive rule ("whenever X happens, do Y") | [`IReceptor<TEvent>`](../../fundamentals/receptors/receptors.md) | [Message Cascade](../../fundamentals/dispatcher/message-cascade.md) |
| **Green: Read Model** | Purpose-built query view folded from events | [`IPerspectiveFor<TModel, TEvent>`](../../fundamentals/perspectives/perspectives.md) | [Perspectives](../../fundamentals/perspectives/perspectives.md) |
| **Yellow: Aggregate / Stream** | Consistency boundary ordering facts | `StreamId` (`Guid`) | [Event Streams](../../fundamentals/events/event-streams.md) |

<wb-animated-diagram preset="events-and-perspectives"></wb-animated-diagram>

```csharp{title="Mapping Event Storming stickies cleanly into C# types" description="Separates immutable facts, write policies, and read models across one bounded context." framework="NET10" category="Microservices Course" difficulty="BEGINNER" tags=["ddd", "event-storming", "stream-id"] tests=["GettingStartedTutorialTests.Tutorial02_ValidCommand_CascadesLocalEventAndEmptyCartRefusesAsync", "MustExistRuntimeTests.MustExist_CreateThenUpdate_AppliesTransitionAsync"]}
// Orange sticky: Immutable domain fact anchored to an order stream
public sealed record OrderCreated(
    [property: StreamId] Guid OrderId,
    string CustomerEmail,
    DateTimeOffset CreatedAtUtc) : IEvent;

// Green sticky: Read model folded deterministically from stream facts
public sealed record OrderSummary(Guid Id, string CustomerEmail, string Status);

public sealed class OrderSummaryPerspective : IPerspectiveFor<OrderSummary, OrderCreated> {
  public OrderSummary Apply(OrderSummary current, OrderCreated evt) =>
      new(evt.OrderId, evt.CustomerEmail, "Pending");
}
```

> [!IMPORTANT]
> Never reuse an internal domain entity as a public integration contract. Keep private state mutations inside the write boundary and publish narrow immutable `IEvent` facts across bounded contexts ([Message Cascade](../../fundamentals/dispatcher/message-cascade.md)).

## Lesson 3: Context Mapping Across Multiple Services

Once domains sit cleanly inside `Order`, `Inventory`, `Payment`, and `Shipping` contexts, document every boundary relationship intentionally:

1. **Published Language (Contracts assembly)**: Shared immutable commands and events versioned with [`[PinnedId]`](../../extending/attributes/pinned-id.md).
2. **Anti-Corruption Layer (ACL)**: Incoming integration events are translated by a receiving `IReceptor` before touching internal domain concepts.
3. **Conformance Verification**: Command refusal and perspective creation rules verify domain invariants cleanly in unit tests {verified: GettingStartedTutorialTests.Tutorial02_ValidCommand_CascadesLocalEventAndEmptyCartRefusesAsync} {verified: MustExistRuntimeTests.MustExist_CreateThenUpdate_AppliesTransitionAsync}.

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Why noun/table-driven services guarantee distributed monoliths.
2. **Slide 2 (04:00)**: Running a 10-minute Event Storming board from business timeline to command/event pairs.
3. **Slide 3 (09:00)**: Translating blue, orange, purple, and green stickies directly into `[StreamId]`, `IEvent`, `IReceptor`, and `IPerspectiveFor`.
4. **Slide 4 (13:00)**: Drawing the Context Map and Anti-Corruption Layer for ECommerce.

---
title: "Tutorial 2: Validation & Receptor Pipelines"
pageType: tutorial
version: 1.0.0
category: Getting Started Tutorials
order: 2
description: >-
  Enforce command invariants cleanly, refuse invalid operations early, and return tuples
  to auto-cascade domain events inside your process.
tags: 'tutorial, validation, command-refusal, cascade, tuples, events, getting-started'
tutorialTrack: Progressive Getting Started
tutorialStep: 2
totalSteps: 8
prevTutorial: learn/tutorials/01-in-process-mediator
prevTitle: "Tutorial 1: The In-Process Mediator"
nextTutorial: learn/tutorials/03-events-and-perspectives
nextTitle: "Tutorial 3: Domain Events & Perspectives"
codeReferences:
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/IReceptor.cs
  - src/Whizbang.Core/Messaging/ReceptorPriorityAttribute.cs
  - samples/GettingStarted/Series01.CoreFoundations/02.ValidationAndCascades/Final/Storefront.Api/Program.cs
testReferences:
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Examples/GettingStartedTutorialTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/DispatcherCommandRefusalTests.cs
  - samples/GettingStarted/Series01.CoreFoundations/02.ValidationAndCascades/Final/Storefront.Api.Tests/CheckoutTests.cs
---

# Tutorial 2: Validation & Receptor Pipelines

<wb-video id="tutorial-02" track="Series 1 · Tutorial 02" duration="8:02" title="Zero-Boilerplate Validation, Command Refusal & Event Cascades"></wb-video>

Now that commands flow through `IDispatcher`, two requirements appear quickly in any growing codebase:

1. **Reject invalid commands before side effects happen** ([Command Refusal](../../fundamentals/receptors/command-refusal.md)).
2. **Notify other modules when an action succeeds** without coupling the command handler directly to email senders, analytics loggers, or billing helpers.

> [!NOTE]
> Code along from `samples/GettingStarted/Series01.CoreFoundations/02.ValidationAndCascades/Begin/` or inspect the completed solution and tests in `Final/`.

## Priority Guards and Auto-Cascading Results

<wb-animated-diagram preset="validation-pipeline"></wb-animated-diagram>

```mermaid{caption="Invalid commands throw before publishing any cascaded event; accepted commands return a tuple whose IEvent members auto-dispatch to local listeners." tests=["GettingStartedTutorialTests.Tutorial02_ValidCommand_CascadesLocalEventAndEmptyCartRefusesAsync"]}
flowchart LR
    Call["LocalInvokeAsync(SubmitCartCommand)"] --> Check{"ItemCount > 0?"}
    Check -->|No| Refuse["Throw & Publish Nothing"]
    Check -->|Yes| Tuple["Return (CartAcceptedReceipt, CartSubmittedEvent)"]
    Tuple --> Auto["Cascade CartSubmittedEvent"]
    Auto --> Observer["CartSubmittedObserverReceptor"]
```

## Step 1: Model an Event That Cascades Locally

For an in-process application, mark the event with `: IEvent`, assign a stable `[PinnedId("...")]` identity (so renaming or moving classes never breaks stored history), add `[StreamId]` to group cart events together, and add `[DefaultRouting(DispatchModes.Local)]` so Whizbang routes it directly to local listeners on return. Later, in Tutorial 4 and Tutorial 5, removing that local override lets the exact same event flow durably through Postgres and a message broker.

```csharp{title="Declare command, receipt, and cascaded event" description="Pairs a command with its immediate receipt record and a pinned, locally routed domain event." framework="NET10" category="Getting Started" difficulty="BEGINNER" tags=["commands", "events", "routing"] tests=["GettingStartedTutorialTests.Tutorial02_ValidCommand_CascadesLocalEventAndEmptyCartRefusesAsync"]}
public sealed record SubmitCartCommand(Guid CartId, int ItemCount, decimal Total);
public sealed record CartAcceptedReceipt(Guid CartId, DateTimeOffset AcceptedAt);

[PinnedId("e8c4b110-9c2d-4f1a-8e33-4a9b61c2d002")]
[DefaultRouting(DispatchModes.Local)]
public sealed record CartSubmittedEvent(
  [property: StreamId] Guid CartId,
  int ItemCount,
  decimal Total) : IEvent;
```

## Step 2: Refuse Invalid Requests with `CommandRefusedException` and Return a Tuple

Throwing `CommandRefusedException` tells Whizbang this is an intentional business rule refusal rather than a crash (no retries, no dead letters, and zero cascaded events). When valid, returning `(accepted, evt)` delivers `accepted` to the caller while automatically invoking any receptors subscribed to `CartSubmittedEvent` {verified: GettingStartedTutorialTests.Tutorial02_ValidCommand_CascadesLocalEventAndEmptyCartRefusesAsync}.

```csharp{title="Refuse invalid carts and auto-cascade an event" description="Throws CommandRefusedException on empty carts and cascades CartSubmittedEvent on valid submissions via tuple return." framework="NET10" category="Getting Started" difficulty="BEGINNER" tags=["validation", "refusal", "cascade"] tests=["GettingStartedTutorialTests.Tutorial02_ValidCommand_CascadesLocalEventAndEmptyCartRefusesAsync"]}
public sealed class SubmitCartReceptor :
    IReceptor<SubmitCartCommand, (CartAcceptedReceipt, CartSubmittedEvent)> {
  public ValueTask<(CartAcceptedReceipt, CartSubmittedEvent)> HandleAsync(
      SubmitCartCommand message,
      CancellationToken cancellationToken = default) {
    if (message.ItemCount <= 0) {
      throw new CommandRefusedException("empty-cart", "Cannot submit an empty cart.");
    }

    var accepted = new CartAcceptedReceipt(message.CartId, DateTimeOffset.UtcNow);
    var evt = new CartSubmittedEvent(message.CartId, message.ItemCount, message.Total);
    return ValueTask.FromResult((accepted, evt));
  }
}

public sealed class CartSubmittedObserverReceptor : IReceptor<CartSubmittedEvent> {
  public ValueTask HandleAsync(CartSubmittedEvent message, CancellationToken cancellationToken = default) {
    // Runs automatically whenever SubmitCartReceptor succeeds
    return ValueTask.CompletedTask;
  }
}
```

## Ordering Multiple Event Observers

When several observer receptors listen to `CartSubmittedEvent` (for example, inventory reservation before analytics or auditing), order them deterministically with `[ReceptorPriority]` (lower values execute first; `LAST` is `1000`) instead of chaining reflection middleware. Note that Whizbang intentionally enforces one owning receptor per command type (`WHIZ151`), while events allow as many ordered subscribers as you need. See [Receptor Priority](../../fundamentals/receptors/receptor-priority.md).

```csharp{title="Order downstream observers deterministically" description="Audit receptor runs after default-priority listeners on the cascaded CartSubmittedEvent." framework="NET10" category="Getting Started" difficulty="BEGINNER" tags=["priority", "events", "observers"] tests=["GettingStartedTutorialTests.Tutorial02_ValidCommand_CascadesLocalEventAndEmptyCartRefusesAsync"]}
[ReceptorPriority(ReceptorPriority.LAST)]
public sealed class CheckoutAuditReceptor : IReceptor<CartSubmittedEvent> {
  public ValueTask HandleAsync(CartSubmittedEvent message, CancellationToken cancellationToken = default) {
    // Guaranteed to execute after default-priority CartSubmittedEvent observers
    return ValueTask.CompletedTask;
  }
}
```

## What You Learned

- Throwing `CommandRefusedException` inside a receptor acts as an atomic business refusal: no retries and no cascaded events fire.
- Returning `(Result, Event)` decouples downstream side effects cleanly without adding an explicit publish dependency inside business logic.
- `[ReceptorPriority]` orders multiple event observers deterministically at compile time.
- Next, you will learn how **Perspectives** project domain events into dedicated query-ready read models.

---
title: Automatic Message Cascade
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Core Concepts
order: 3
description: >-
  How receptor return values cascade automatically: MessageExtractor, route
  wrappers, outbox auto-cascade, event-store-only mode, the deferred event
  channel, and the deterministic identity of emitted events (a retry is not a republish)
tags: 'dispatcher, cascade, outbox, routing, message-extractor, emission-identity, idempotency'
codeReferences:
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/Dispatch/Route.cs
  - src/Whizbang.Core/Messaging/IDeferredOutboxChannel.cs
  - src/Whizbang.Core/Messaging/DeferredOutboxChannel.cs
  - src/Whizbang.Core/Messaging/EmissionIdentity.cs
  - src/Whizbang.Core/Messaging/ReceptorHandling.cs
  - src/Whizbang.Core/Messaging/GeneratedStreamIdentity.cs
  - src/Whizbang.Core/Messaging/LocalInvocationIdentity.cs
  - src/Whizbang.Core/Observability/CascadeEnvelopeWrapper.cs
  - src/Whizbang.Core/Observability/MessageDispatchContext.cs
  - src/Whizbang.Core/Observability/WorkCoordinatorMetrics.cs
  - src/Whizbang.Core/Workers/OutboxDrainWorker.cs
  - src/Whizbang.Core/Messaging/DerivedIdentity.cs
  - src/Whizbang.Core/Messaging/DerivedIdCollisionException.cs
  - src/Whizbang.Data.Postgres/DerivedIdCollisionNotices.cs
  - src/Whizbang.Data.Postgres/Migrations/927_ADerivedIdCollisionIsRefusedAtTheOutbox.sql
  - src/Whizbang.Data.Postgres/Migrations/928_ADerivedIdCollisionIsRefusedAtTheInbox.sql
  - src/Whizbang.Data.Postgres/Migrations/929_AnArchivedEventKeepsItsDerivationFingerprint.sql
testReferences:
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/DispatcherCascadeTests.cs
  - tests/Whizbang.Core.Tests/Dispatcher/DispatcherRoutedCascadeTests.cs
  - tests/Whizbang.Core.Component.Tests/Messaging/DeferredOutboxChannelTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/EmissionIdentityTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/DispatcherEmissionIdentityTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/DispatcherDerivedIdentityInHandlingTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/GeneratedStreamIdentityTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/ReceptorHandlingTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LocalReceptorHandlingTests.cs
  - tests/Whizbang.Core.Tests/Observability/MessageEnvelopeHandlerNameTests.cs
  - tests/Whizbang.Core.Tests/Observability/WorkCoordinatorMetricsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EFCoreOutboxEmissionDedupTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxDrainWorkerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DerivedIdCollisionSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DerivedIdCollisionMetricSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DerivedIdCollisionCategorySqlTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/DerivationFingerprintTests.cs
  - tests/Whizbang.Core.Tests/Observability/EnvelopeDerivationFingerprintWireTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CompositeChildDerivationFingerprintTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperDerivedIdCollisionTests.cs
---

# Automatic Message Cascade {#automatic-message-cascade}

How messages returned from receptors cascade onward automatically. For dispatch basics see the [Dispatcher overview](dispatcher); for the individual patterns see [Dispatch Patterns](dispatch-patterns).

Whizbang automatically extracts and dispatches `IMessage` instances (both `IEvent` and `ICommand`) from receptor return values. This enables a cleaner pattern where receptors can return tuples or arrays containing messages without explicit `PublishAsync` or `SendAsync` calls.

### The Problem (Without Auto-Cascade)

```csharp{title="The Problem (Without Auto-Cascade)" description="The Problem (Without Auto-Cascade)" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Problem", "Without"] unverified="illustrative before-pattern (manual publish), no assertion"}
// ❌ VERBOSE: Explicit PublishAsync required
public class CreateOrderReceptor : IReceptor<CreateOrder, OrderCreated> {
    private readonly IDispatcher _dispatcher;

    public async ValueTask<OrderCreated> HandleAsync(
        CreateOrder command,
        CancellationToken ct = default) {

        // Business logic...
        var @event = new OrderCreated(command.OrderId, command.CustomerId);

        // Manual publishing required
        await _dispatcher.PublishAsync(@event);

        return @event;
    }
}
```

### The Solution (With Auto-Cascade)

```csharp{title="The Solution (With Auto-Cascade)" description="The Solution (With Auto-Cascade)" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Solution", "Auto-Cascade"] tests=["DispatcherCascadeTests.LocalInvokeAsync_TupleWithEvent_AutoPublishesEventAsync"]}
// ✅ CLEAN: Framework auto-publishes events from return value
public class CreateOrderReceptor : IReceptor<CreateOrder, (OrderResult, OrderCreated)> {

    public ValueTask<(OrderResult, OrderCreated)> HandleAsync(
        CreateOrder command,
        CancellationToken ct = default) {

        var result = new OrderResult(command.OrderId);
        var @event = new OrderCreated(command.OrderId, command.CustomerId);

        // Return tuple - framework automatically publishes OrderCreated
        return ValueTask.FromResult((result, @event));
    }
}
```

**What happens**:
1. Receptor returns `(OrderResult, OrderCreated)` tuple
2. Dispatcher extracts `OrderCreated` (implements `IEvent`)
3. Dispatcher automatically publishes `OrderCreated` to all perspectives
4. Caller receives the full tuple result

### Supported Return Types

The auto-cascade feature supports several return patterns:

**Tuple with Event**:
```csharp{title="Supported Return Types" description="Tuple with Event:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Supported", "Return"] tests=["DispatcherCascadeTests.LocalInvokeAsync_TupleWithEvent_AutoPublishesEventAsync", "MessageExtractorTests.ExtractEvents_WithValueTuple_ExtractsOnlyEventsAsync"]}
public class OrderReceptor : IReceptor<CreateOrder, (OrderResult, OrderCreated)> {
    public ValueTask<(OrderResult, OrderCreated)> HandleAsync(
        CreateOrder command, CancellationToken ct = default) {

        return ValueTask.FromResult((
            new OrderResult(command.OrderId),
            new OrderCreated(command.OrderId, command.CustomerId)
        ));
    }
}
// Result: OrderCreated auto-published
```

**Tuple with Multiple Events**:
```csharp{title="Supported Return Types - ShipOrderReceptor" description="Tuple with Multiple Events:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Supported", "Return"] tests=["MessageExtractorTests.ExtractEvents_WithValueTuple_ExtractsOnlyEventsAsync"]}
public class ShipOrderReceptor : IReceptor<ShipOrder, (ShipResult, OrderShipped, InventoryUpdated)> {
    public ValueTask<(ShipResult, OrderShipped, InventoryUpdated)> HandleAsync(
        ShipOrder command, CancellationToken ct = default) {

        return ValueTask.FromResult((
            new ShipResult(command.OrderId),
            new OrderShipped(command.OrderId),
            new InventoryUpdated(command.ProductId, -command.Quantity)
        ));
    }
}
// Result: Both OrderShipped and InventoryUpdated auto-published
```

**Array of Events**:
```csharp{title="Supported Return Types - NotifyReceptor" description="Array of Events:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Supported", "Return"] tests=["MessageExtractorTests.ExtractEvents_WithEventArray_ReturnsAllEventsAsync", "DispatcherEventCascaderTests.CascadeFromResultAsync_EventArray_DispatchesAllEventsAsync"]}
public class NotifyReceptor : IReceptor<SendNotifications, IEvent[]> {
    public ValueTask<IEvent[]> HandleAsync(
        SendNotifications command, CancellationToken ct = default) {

        var events = new List<IEvent> {
            new EmailSent(command.CustomerId)
        };

        if (command.Amount >= 1000m) {
            events.Add(new HighValueAlert(command.OrderId));
        }

        return ValueTask.FromResult(events.ToArray());
    }
}
// Result: All events in array auto-published
```

**Nested Tuples**:
```csharp{title="Supported Return Types - ComplexReceptor" description="Nested Tuples:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Supported", "Return"] unverified="verified by DispatcherCascadeTests.LocalInvokeAsync_NestedTupleWithEvents_AutoPublishesAllEventsAsync, which is outside the current coverage map"}
public class ComplexReceptor : IReceptor<ComplexCommand, (Result, (Event1, Event2))> {
    public ValueTask<(Result, (Event1, Event2))> HandleAsync(
        ComplexCommand command, CancellationToken ct = default) {

        return ValueTask.FromResult((
            new Result(command.Id),
            (new Event1(command.Id), new Event2(command.Id))
        ));
    }
}
// Result: Both Event1 and Event2 auto-published (recursive extraction)
```

### How It Works

The auto-cascade system uses the `ITuple` interface for efficient, AOT-compatible message extraction:

```mermaid{caption="MessageExtractor.ExtractMessages walks the receptor result — yielding IMessage instances directly and recursing through tuples and enumerables — before each extracted message is published to its receptors." tests=["MessageExtractorTests.ExtractEvents_WithSingleEvent_ReturnsSingleEventAsync", "MessageExtractorTests.ExtractEvents_WithTuple_ExtractsOnlyEventsAsync", "MessageExtractorTests.ExtractEvents_WithEventEnumerable_ReturnsAllEventsAsync", "MessageExtractorTests.ExtractEvents_WithCommandArray_ReturnsAllCommandsAsync"]}
graph TB
    R["Receptor Returns"]
    X1["Dispatcher receives result"]
    X2["MessageExtractor.ExtractMessages(result)"]
    K1["Checks if result implements IMessage (IEvent or ICommand) → yield return"]
    K2["Checks if result implements ITuple → extract each item recursively"]
    K3["Checks if result implements IEnumerable&lt;IMessage&gt; → yield return each"]
    K4["Checks if result implements IEnumerable&lt;IEvent&gt; → yield return each"]
    K5["Checks if result implements IEnumerable&lt;ICommand&gt; → yield return each"]
    F1["For each extracted IMessage:<br/>GetUntypedReceptorPublisher(messageType).Invoke(message)"]
    F2["All receptors for that message type invoked"]

    R --> X1 --> X2
    X2 --> K1 --> F1
    X2 --> K2 --> F1
    X2 --> K3 --> F1
    X2 --> K4 --> F1
    X2 --> K5 --> F1
    F1 --> F2

    style X2 fill:#d4edda,stroke:#28a745
    style F2 fill:#d4edda,stroke:#28a745
```

**Key Points**:
- **Zero reflection**: Uses `ITuple` interface (compile-time type info)
- **AOT compatible**: Works with Native AOT and trimming
- **Recursive**: Handles nested tuples and arrays
- **Selective**: Only extracts types implementing `IMessage` (events AND commands)
- **Non-messages ignored**: DTOs and value objects pass through unchanged

### Cascades Through All Dispatch Paths

Auto-cascade works with all dispatch methods and message types:

```csharp{title="Cascades Through All Dispatch Paths" description="Auto-cascade works with all dispatch methods and message types:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Cascades", "Through"] tests=["DispatcherCascadeTests.LocalInvokeAsync_TupleWithEvent_AutoPublishesEventAsync"]}
// Via LocalInvokeAsync - Events auto-published
var result = await _dispatcher.LocalInvokeAsync<CreateOrder, (OrderResult, OrderCreated)>(command);
// OrderCreated auto-published ✓

// Via LocalInvokeAsync - Commands auto-dispatched
var result = await _dispatcher.LocalInvokeAsync<ProcessPayment, (PaymentResult, SendNotification)>(command);
// SendNotification command auto-dispatched ✓

// Via SendAsync
var receipt = await _dispatcher.SendAsync(command);
// Any returned IEvent or ICommand auto-cascaded ✓
```

### Mixed Events and Commands

Receptors can return both events and commands in a single tuple:

```csharp{title="Mixed Events and Commands" description="Receptors can return both events and commands in a single tuple:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Mixed", "Events"] tests=["MessageExtractorTests.ExtractEvents_WithMixedEventsAndCommands_ReturnsAllAsync"]}
public class ProcessOrderReceptor : IReceptor<ProcessOrder, (OrderResult, OrderProcessed, SendInvoice)> {
    public ValueTask<(OrderResult, OrderProcessed, SendInvoice)> HandleAsync(
        ProcessOrder command, CancellationToken ct = default) {

        var result = new OrderResult(command.OrderId, ProcessStatus.Completed);
        var orderEvent = new OrderProcessed(command.OrderId, DateTime.UtcNow);
        var invoiceCommand = new SendInvoice(command.OrderId, command.CustomerId);

        // Return tuple with both event AND command
        return ValueTask.FromResult((result, orderEvent, invoiceCommand));
    }
}
// Result: OrderProcessed event published to perspectives
// Result: SendInvoice command dispatched to invoice receptor
```

### A Returned Value Nothing Handles by Its Own Type {#mediator-lookup}

A receptor can return an `IMessage` that is neither a command nor an event, such as a reply or a
notification type. When no receptor handles that value's exact type, the dispatcher looks further, the way a
mediator does: it runs the receptors declared for **any interface or base type the value implements**. It
looks in this assembly, in other assemblies, and among receptors registered at runtime.

When nothing handles the value by any of its types, the call fails with `ReceptorNotFoundException`. A value
that silently goes nowhere is almost always a missing receptor. To skip it with a warning instead, turn the
check off:

```csharp{title="A returned value finds the receptor of its interface" description="The returned value has no receptor of its own type; the receptor for its interface handles it" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Cascade", "Mediator"] tests=["MediatorResultLookupComponentTests.AReturnedValueWithNoReceptorOfItsOwn_ReachesAnotherAssemblysReceptorOfItsInterfaceAsync", "MediatorResultLookupComponentTests.AReturnedValueWithNoReceptorOfItsOwn_ReachesARuntimeReceptorOfItsInterfaceAsync", "MediatorResultLookupComponentTests.AReturnedValueNothingHandles_FailsTheCallByDefaultAsync", "MediatorResultLookupComponentTests.AReturnedValueNothingHandles_IsSkippedWhenNotRequiredAsync", "ReceptorPriorityAndMediatorEmissionTests.PolymorphicReceptorMessageTypes_ListTheInterfacesLocalReceptorsAreDeclaredForAsync"]}
public interface IShipmentNotice : IMessage {
  Guid OrderId { get; }
}

public record CarrierAssigned(Guid OrderId, string Carrier) : IShipmentNotice;

public class AssignCarrier : IReceptor<AssignCarrierCommand, CarrierAssigned> {
  public ValueTask<CarrierAssigned> HandleAsync(AssignCarrierCommand cmd, CancellationToken ct = default) =>
    ValueTask.FromResult(new CarrierAssigned(cmd.OrderId, "ground"));
}

// No receptor for CarrierAssigned itself: this one, declared for its interface, handles it
public class NotifyShipment : IReceptor<IShipmentNotice> {
  public ValueTask HandleAsync(IShipmentNotice notice, CancellationToken ct = default) { /* ... */ }
}

// With nothing handling the value at all, the call throws ReceptorNotFoundException unless:
services.AddWhizbang(options => options.RequireReceptorForReturnedResult = false);
```

| `WhizbangCoreOptions.RequireReceptorForReturnedResult` | A returned value nothing handles |
|---|---|
| `true` (default) | The call throws `ReceptorNotFoundException` |
| `false` | The value is skipped with a warning; the call succeeds |

### Best Practices

**DO**: Return messages (events and commands) alongside business results in tuples
```csharp{title="Best Practices" description="DO: Return messages (events and commands) alongside business results in tuples" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Best", "Practices"] tests=["DispatcherCascadeTests.LocalInvokeAsync_TupleWithEvent_AutoPublishesEventAsync", "MessageExtractorTests.ExtractEvents_WithMixedEventsAndCommands_ReturnsAllAsync"]}
// ✅ GOOD: Event returned with result
public ValueTask<(OrderResult, OrderCreated)> HandleAsync(
    CreateOrder command, CancellationToken ct) {
    return ValueTask.FromResult((
        new OrderResult(command.OrderId),
        new OrderCreated(command.OrderId, command.CustomerId)
    ));
}

// ✅ GOOD: Command returned triggers follow-up action
public ValueTask<(PaymentResult, SendReceipt)> HandleAsync(
    ProcessPayment command, CancellationToken ct) {
    return ValueTask.FromResult((
        new PaymentResult(command.OrderId, PaymentStatus.Success),
        new SendReceipt(command.OrderId, command.CustomerId)  // Command auto-dispatched
    ));
}
```

**DON'T**: Return messages AND manually dispatch them
```csharp{title="Best Practices (2)" description="DON'T: Return messages AND manually dispatch them" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Best", "Practices"] unverified="counter-example — anti-pattern, nothing to assert"}
// ❌ BAD: Double publishing!
public async ValueTask<(OrderResult, OrderCreated)> HandleAsync(
    CreateOrder command, CancellationToken ct) {

    var @event = new OrderCreated(command.OrderId, command.CustomerId);

    // DON'T DO THIS - framework already auto-publishes from return value
    await _dispatcher.PublishAsync(@event);

    return (new OrderResult(command.OrderId), @event);
}
```

**DON'T**: Return empty arrays to avoid cascade
```csharp{title="Best Practices (3)" description="DON'T: Return empty arrays to avoid cascade" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Best", "Practices"] tests=["MessageExtractorTests.ExtractEvents_WithEmptyArray_ReturnsEmptyAsync"]}
// ⚠️ UNNECESSARY: Empty arrays are handled gracefully
public ValueTask<(OrderResult, IMessage[])> HandleAsync(
    CreateOrder command, CancellationToken ct) {

    return ValueTask.FromResult((
        new OrderResult(command.OrderId),
        Array.Empty<IMessage>()  // Fine - no messages dispatched
    ));
}
```

### Auto-Cascade to Outbox {#auto-cascade-to-outbox}

By default, a returned message is routed **both** ways (`DispatchModes.Both`): to the local receptors of this service and to the outbox, which delivers it to the other services. So a receptor that returns an event has already published it; calling `PublishAsync` on the same event as well emits it a second time. Use a `Route` wrapper to narrow or change the route:

**Route Wrappers**: {#routed-message-cascading}
```csharp{title="Auto-Cascade to Outbox" description="Route Wrappers: {#routed-message-cascading}" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Auto-Cascade", "Outbox"] tests=["RouteTests.Local_WithValue_ReturnsRoutedWithLocalModeAsync", "RouteTests.LocalNoPersist_WithValue_ReturnsRoutedWithLocalNoPersistModeAsync", "RouteTests.EventStoreOnly_WithValue_ReturnsRoutedWithEventStoreOnlyModeAsync", "RouteTests.Outbox_WithValue_ReturnsRoutedWithOutboxModeAsync", "RouteTests.Both_WithValue_ReturnsRoutedWithBothModeAsync", "DispatcherRoutedCascadeTests.CascadeFromResult_WithRouteLocal_InvokesLocalReceptorAsync"]}
// Cascade to local receptors AND persist to event store (default)
return (result, new OrderCreated(orderId));

// Explicit local + event store (same as default)
return (result, Route.Local(new OrderCreated(orderId)));

// Cascade to local receptors only - NO persistence (ephemeral)
return (result, Route.LocalNoPersist(new OrderCreated(orderId)));

// Persist to event store only - NO local receptors (audit events)
return (result, Route.EventStoreOnly(new AuditEvent(userId, action)));

// Cascade to outbox only (cross-service)
return (result, Route.Outbox(new OrderCreated(orderId)));

// Cascade to both local and outbox
return (result, Route.Both(new OrderCreated(orderId)));
```

:::new
**New**: `Route.Local()` now includes automatic event store persistence. Events are stored to `wh_event_store` and perspective events are created. Use `Route.LocalNoPersist()` for the previous behavior (local receptors only, no persistence).
:::

### Event Store Only Mode {#event-store-only}

`Route.EventStoreOnly()` persists events to the event store without invoking local receptors or sending via transport. This is useful for:

- **Audit events**: Record actions without triggering business logic
- **Historical events**: Import or replay events into the store
- **Deferred processing**: Store events for later perspective rebuilds

```csharp{title="Event Store Only Mode" description="- Audit events: Record actions without triggering business logic - Historical events: Import or replay events into the" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Event", "Store"] tests=["RouteTests.EventStoreOnly_WithValue_ReturnsRoutedWithEventStoreOnlyModeAsync", "RouteTests.EventStoreOnly_HasFlag_EventStoreAsync", "RouteTests.EventStoreOnly_DoesNotHaveFlag_LocalDispatchAsync"]}
public class AuditReceptor : IReceptor<ProcessOrder, (OrderResult, Routed<AuditEvent>)> {
    public ValueTask<(OrderResult, Routed<AuditEvent>)> HandleAsync(
        ProcessOrder command, CancellationToken ct = default) {

        var result = new OrderResult(command.OrderId);

        // Audit event stored to event store only - no local receptors invoked
        var auditEvent = new AuditEvent(
            UserId: command.UserId,
            Action: "OrderProcessed",
            ResourceId: command.OrderId
        );

        return ValueTask.FromResult((result, Route.EventStoreOnly(auditEvent)));
    }
}
// Result: AuditEvent persisted to wh_event_store
// Result: Perspective events created for downstream projections
// Result: NO local receptors invoked
// Result: NO transport publishing (destination=null)
```

**How It Works**:
1. Event is written to `wh_outbox` with `destination=null`
2. `store_outbox_messages` copies the event into `wh_event_store` (`event_id` = the outbox `message_id`) and creates its perspective events through `_emit_event_store_chain`, in the same transaction as the outbox insert
3. `TransportPublishStrategy` skips transport (null destination = bypass)
4. Event is marked as published (completed)

**Example: Cross-Service Event Publishing**:
```csharp{title="Event Store Only Mode - CreateOrderReceptor" description="Example: Cross-Service Event Publishing:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Event", "Store"] tests=["RouteTests.Both_WithValue_ReturnsRoutedWithBothModeAsync", "RouteTests.Both_HasFlag_LocalDispatchAsync", "RouteTests.Both_HasFlag_OutboxAsync"]}
public class CreateOrderReceptor : IReceptor<CreateOrder, (OrderResult, Routed<OrderCreated>)> {
    public ValueTask<(OrderResult, Routed<OrderCreated>)> HandleAsync(
        CreateOrder command, CancellationToken ct = default) {

        var result = new OrderResult(command.OrderId);
        var @event = new OrderCreated(command.OrderId, command.CustomerId);

        // Wrap with Route.Both() to cascade to local perspectives AND outbox
        return ValueTask.FromResult((result, Route.Both(@event)));
    }
}
// Result: OrderCreated published to local perspectives
// Result: OrderCreated queued in outbox for remote services
```

**How It Works**:
1. Receptor returns a `Routed<TEvent>` wrapped event
2. Dispatcher extracts the event and its routing mode
3. For `DispatchModes.Local` or `DispatchModes.Both`: Publishes to local receptors
4. For `DispatchModes.Outbox` or `DispatchModes.Both`: Calls `CascadeToOutboxAsync`
5. For `DispatchModes.EventStoreOnly`: Persists to event store only (no local dispatch, no transport)
6. Generated dispatcher uses type-switch dispatch (zero reflection, AOT compatible)

### DispatchModes Flags Enum {#dispatch-mode}

`DispatchModes` (note the plural — `Whizbang.Core.Dispatch.DispatchModes`) is a `[Flags]` enum composed from three base flags: `LocalDispatch` (1), `Outbox` (2), and `EventStore` (4). The named convenience values combine these flags:

{verified: RouteTests.Local_HasFlag_LocalDispatchAsync, RouteTests.Local_HasFlag_EventStoreAsync, RouteTests.Both_HasFlag_OutboxAsync, RouteTests.EventStoreOnly_HasFlag_EventStoreAsync}

| Mode | Value | Flags Composition | Local Receptors | Event Store | Outbox |
|------|-------|-------------------|-----------------|-------------|--------|
| `None` | 0 | _(none)_ | No | No | No |
| `LocalNoPersist` | 1 | `LocalDispatch` | Yes | No | No |
| `Local` | 5 | `LocalDispatch \| EventStore` | Yes | Yes | No |
| `Outbox` | 2 | `Outbox` | No | Yes (via outbox) | Yes |
| `Both` | 3 | `LocalDispatch \| Outbox` | Yes | Yes (via outbox) | Yes |
| `EventStoreOnly` | 4 | `EventStore` | No | Yes | No |

Each `Route.*()` factory method maps to one of these modes:

{verified: RouteTests.Local_WithValue_ReturnsRoutedWithLocalModeAsync, RouteTests.LocalNoPersist_WithValue_ReturnsRoutedWithLocalNoPersistModeAsync, RouteTests.Outbox_WithValue_ReturnsRoutedWithOutboxModeAsync, RouteTests.Both_WithValue_ReturnsRoutedWithBothModeAsync, RouteTests.EventStoreOnly_WithValue_ReturnsRoutedWithEventStoreOnlyModeAsync, RouteTests.None_ReturnsRoutedNoneAsync}

| Route Method | DispatchModes | Description |
|---|---|---|
| `Route.Local(value)` | `Local` | Local receptors + event store persistence |
| `Route.LocalNoPersist(value)` | `LocalNoPersist` | Local receptors only, no persistence (ephemeral) |
| `Route.Outbox(value)` | `Outbox` | Outbox for cross-service transport |
| `Route.Both(value)` | `Both` | Local receptors + outbox transport |
| `Route.EventStoreOnly(value)` | `EventStoreOnly` | Event store only, no local dispatch |
| `Route.None()` | _(RoutedNone)_ | No dispatch; used in discriminated union tuples |

**Generated Code Pattern**: {#cascade-to-outbox}
```csharp{title="Event Store Only Mode (3)" description="Generated Code Pattern: {#cascade-to-outbox}" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Dispatcher", "Event", "Store"] unverified="illustrative generated code (source-generator output)"}
// Generated by Whizbang.Generators
protected override Task CascadeToOutboxAsync(
    IMessage message, Type messageType,
    IMessageEnvelope? sourceEnvelope = null, Guid? eventId = null) {
    if (messageType == typeof(OrderCreated)) {
        return PublishToOutboxAsync((OrderCreated)message, messageType, MessageId.New());
    }
    if (messageType == typeof(PaymentProcessed)) {
        return PublishToOutboxAsync((PaymentProcessed)message, messageType, MessageId.New());
    }
    // ... other event types
    return Task.CompletedTask;
}
```

**Key Points**:
- **Zero reflection**: Source generators create compile-time type-switch dispatch
- **AOT compatible**: Works with Native AOT and trimming
- **Automatic**: No manual `PublishAsync` or `SendAsync` calls needed
- **Configurable**: Per-event routing via `Route.Local()`, `Route.LocalNoPersist()`, `Route.EventStoreOnly()`, `Route.Outbox()`, `Route.Both()`, `Route.None()`

:::new
**New in 0.1.0**: Auto-cascade to outbox enables automatic cross-service event publishing from receptor return values without explicit outbox writes.
:::

:::new
**New**: `Route.LocalNoPersist()` and `Route.EventStoreOnly()` provide fine-grained control over event persistence and local dispatch.
:::

### Comparison: Manual vs Auto-Cascade

| Approach | Lines of Code | Injection Dependencies | Error Surface |
|----------|--------------|----------------------|---------------|
| Manual `PublishAsync`/`SendAsync` | More | Requires `IDispatcher` | Higher (can forget) |
| Auto-cascade (tuple return) | Fewer | None | Lower (automatic) |

:::new
**New in 0.1.0**: Auto-cascade now supports both `IEvent` and `ICommand` types. Commands returned from receptors are automatically dispatched to their respective receptors.
:::

### Security Context in Cascade {#cascade-security-context}

When events are cascaded to receptors (via auto-cascade or `CascadeMessageAsync`), **security context automatically propagates** from the source envelope to the new DI scope created for receptor execution.

This ensures cascaded receptors have access to:
- `IMessageContext.UserId` - Original user who initiated the request
- `IMessageContext.TenantId` - Tenant context from the source message
- `IScopeContextAccessor.Current` - Full security scope
- `UserContextManager.TenantContext` - Tenant-scoped context

**Example Flow**:
```csharp{title="Security Context in Cascade" description="Example Flow:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Security", "Context"] unverified="illustrative user-domain flow — security context shown via comments, no assertion"}
// 1. HTTP request with UserId = "user@test.com", TenantId = "tenant-123"
public class OrderCommandHandler : IReceptor<CreateOrder, OrderCreated> {
    private readonly IMessageContext _context;

    public OrderCommandHandler(IMessageContext context) {
        _context = context;
    }

    public ValueTask<OrderCreated> HandleAsync(CreateOrder cmd) {
        // ✅ Security context available: _context.UserId = "user@test.com"
        return ValueTask.FromResult(new OrderCreated(cmd.OrderId));
    }
}

// 2. Event auto-cascades to OrderCreatedReceptor
public class OrderCreatedReceptor : IReceptor<OrderCreated> {
    private readonly IMessageContext _context;
    private readonly UserContextManager _userContext;

    public OrderCreatedReceptor(
        IMessageContext context,
        UserContextManager userContext) {
        _context = context;
        _userContext = userContext;
    }

    public ValueTask HandleAsync(OrderCreated evt) {
        // ✅ Security context propagated from command handler!
        //    _context.UserId = "user@test.com"
        //    _context.TenantId = "tenant-123"
        //    _userContext.TenantContext is set correctly

        return ValueTask.CompletedTask;
    }
}
```

**How It Works**:

The generated `GetUntypedReceptorPublisher` method creates a new DI scope for each cascade and establishes security context before invoking receptors:

```csharp{title="Security Context in Cascade (2)" description="The generated GetUntypedReceptorPublisher method creates a new DI scope for each cascade and establishes security" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Dispatcher", "Security", "Context"] unverified="illustrative generated code (source-generator output)"}
// Generated by Whizbang.Generators
protected override Func<object, IMessageEnvelope?, CancellationToken, Task>?
    GetUntypedReceptorPublisher(Type eventType) {

    if (eventType == typeof(OrderCreated)) {
        async Task PublishToReceptorsUntyped(
            object evt,
            IMessageEnvelope? sourceEnvelope,
            CancellationToken cancellationToken) {

            var scope = _scopeFactory.CreateScope();
            try {
                // ✅ Establish security context from source envelope
                if (sourceEnvelope is not null) {
                    await SecurityContextHelper.EstablishFullContextAsync(
                        sourceEnvelope,
                        scope.ServiceProvider,
                        cancellationToken);
                }

                // Now receptors can access UserId, TenantId via IMessageContext
                var receptors = scope.ServiceProvider
                    .GetServices<IReceptor<OrderCreated>>();

                foreach (var receptor in receptors) {
                    await receptor.HandleAsync((OrderCreated)evt, cancellationToken);
                }
            } finally {
                await scope.DisposeAsync();
            }
        }

        return PublishToReceptorsUntyped;
    }
    // ... other event types
}
```

**Null Envelope Scenarios**:

Some cascade paths don't have a source envelope:
- **RPC Local Invoke** (`CascadeExcludingResponse`) - No envelope available, receptors run without security context
- **System-initiated events** - Timer/scheduler triggers have no user context

In these cases, receptors run without security context, which is expected behavior. If you need security context in these scenarios, establish it explicitly before dispatch using `AsSystem()` or `RunAs()`.

**Key Points**:
- **Automatic propagation**: No manual context passing required
- **New scope per cascade**: Each cascade creates an isolated DI scope
- **AOT compatible**: Zero reflection, compile-time type-switch dispatch
- **Transitive propagation**: Nested dispatches from cascaded receptors inherit security context

:::new
**New**: Security context now automatically propagates through all cascade paths, enabling cascaded receptors to access user and tenant context from the original request.
:::

---

## Emission identity {#emission-identity}
{verified: DispatcherEmissionIdentityTests.CascadeMessageAsync_RetryOfSameHandling_DerivesTheSameEventIdsAsync, EmissionIdentityTests.Derive_SameInputs_ReturnsSameIdAsync, EFCoreOutboxEmissionDedupTests.StoreOutboxMessagesAsync_SameMessageStoredTwice_CountsTheSkippedRowByTypeAsync}

**A retry is not a republish.** A handler's emissions and the completion of the inbox row that drove them are separate commits. When a row is dispatched a second time (its first run's completion never committed, or its lease lapsed and the claim cycle re-offered it), the handler runs again and emits again. With a fresh id minted per emission, every copy is a legitimately new message: appended to the event store, placed in the outbox, published to the transport, and fanned out to every subscriber. Under a bulk operation that shape multiplies: the same bodies are written many times each, at the claim re-offer cadence.

The dispatcher now derives the identity of a cascaded event **from the handling itself**, so the second run produces the same ids and the store's primary keys turn the duplicate into a counted no-op.

### The five inputs

`EmissionIdentity.Derive(sourceMessageId, serviceName, handlerName, emittedTypeName, ordinal)` takes exactly what makes an emission unique across a fleet:

| Input | Why it is part of the identity |
|---|---|
| Source message id | Which handling. Two different inbound messages must never collide. |
| Producing service name | Two services handling the same message must not collide on the wire. |
| Handler name (the inbox row within the service) | Two handler rows of one message in one service must not collide. Threaded in process through `MessageDispatchContext.HandlerName` (`[JsonIgnore]`; persisted and transported envelopes are byte-identical to before). |
| Emitted type name, rendered by `TypeNameFormatter` | The same handling can emit several types. |
| Ordinal within the handling | The same type emitted twice in one handling. `EmissionSequence.Next(handlingKey)` hands out 0, 1, 2, ... per source envelope instance (a `ConditionalWeakTable`, so nothing leaks); a retry materializes a fresh envelope, restarts at zero, and re-derives the same sequence. |

```csharp{
title: "Derive an emission id from the handling"
description: "Identical inputs always yield the identical id; changing any one input (source, service, handler, type, ordinal) yields a different id. The dispatcher calls this for every cascaded event that has a source envelope."
framework: "NET10"
category: "Messaging"
difficulty: "ADVANCED"
tags: ["emission-identity", "idempotency", "cascade", "uuidv7", "retry"]
tests: ["EmissionIdentityTests.Derive_SameInputs_ReturnsSameIdAsync", "EmissionIdentityTests.Derive_DifferentOrdinal_ReturnsDifferentIdAsync", "EmissionIdentityTests.Derive_DifferentHandler_ReturnsDifferentIdAsync", "EmissionIdentityTests.Derive_DifferentService_ReturnsDifferentIdAsync", "EmissionIdentityTests.Derive_DifferentEmittedType_ReturnsDifferentIdAsync", "EmissionIdentityTests.Derive_DifferentSource_ReturnsDifferentIdAsync", "EmissionIdentityTests.Sequence_SameKey_HandsOutConsecutiveOrdinalsFromZeroAsync"]
}
Guid eventId = EmissionIdentity.Derive(
  sourceMessageId: inbound.MessageId.Value,
  serviceName: instanceProvider.ServiceName,
  handlerName: inbound.DispatchContext?.HandlerName,
  emittedTypeName: TypeNameFormatter.Format(typeof(OrderCreated)),
  ordinal: EmissionSequence.Next(inbound));   // 0 for the first OrderCreated of this handling, 1 for the next

// Re-run the same handling (a retry) and the same five inputs come back: the id is identical.
```

### Layout: sorts where its source sorts
{verified: DerivedIdentityTests.FromCanonical_KeepsTheSourcesFirst80BitsAsync, DerivedIdentityTests.FromCanonical_PutsTheOrdinalInBits80To91Async, DerivedIdentityTests.FromCanonical_OrdinalPastTheField_SaturatesAndStaysUniqueAsync, DerivedIdentityTests.FromCanonical_ConsecutiveSources_DerivedIdsSortInSourceOrderAsync, DerivedIdentityTests.FromCanonical_OneSource_DerivedIdsSortInOrdinalOrderAsync, EmissionIdentityTests.Derive_ResultIsVersion7ShapedWithRfcVariantAsync, EmissionIdentityTests.Derive_ResultIsAcceptedByTheMessageIdValueObjectAsync, EmissionIdentityTests.Derive_InheritsFirst80BitsOfSourceAsync, DispatcherEmissionIdentityTests.CascadeMessageAsync_BackToBackHandlingsOnOneStream_EventIdsFollowHandlingOrderAsync, DispatcherEmissionIdentityTests.CascadeMessageAsync_SeveralEmissionsOfOneHandling_EventIdsFollowEmissionOrderAsync}

| Bits | Content |
|---|---|
| 0 to 79 | The **source** message id's first 80 bits: its millisecond and the generator's monotonic counter (version forced to `7` and variant to `10` if the source is not a version 7 id) |
| 80 to 91 | The emission's ordinal within the handling, saturating at 4095 |
| 92 to 127 | Hash |

The hash is SHA-256 over the UTF-8 canonical string `whizbang.emission.v2\n{source:N}\n{service}\n{handler}\n{emittedType}\n{ordinal}`; 36 bits of it land in the id.

**Why the source's counter is kept.** Keeping the source's millisecond and counter gives a derived id the index locality of the message that caused it, and the ordinal sorts one handling's emissions among themselves. It orders nothing else: every level of a cascade keeps the root's prefix, so the ids of two nested handlings sort by hash bits. A stream's order comes from positions, never from ids: its version, and for a received stream the origin's commit sequence and stream version (see [the precedence](../event-store/version-ordering#the-precedence)). An earlier release versioned, claimed and applied a stream's events in event id order, and an earlier layout that kept only the millisecond let a second command's event become version 1; neither depends on the id any more.

**Limits.** Past ordinal 4095 the field saturates: those ids still sort after every lower ordinal and stay unique, because the hash covers the full ordinal, but their order among themselves is the hash's. The hash also separates two handlers of one message that emit at the same ordinal; with 36 bits, a collision needs about 2^36 such pairs. A source id that did not come from the framework's generator (a client-supplied random id) has no counter to keep, so its events stay unique but carry no order relative to other sources.

**Changing the layout changes derived ids.** A retry re-derives the ids of its first run only when both runs derive the same way. A handling whose first run happened before a deployment that changes the layout, and whose retry happens after it, derives different ids the second time, so that one retry is republished rather than deduplicated. The canonical prefix is versioned (`v2`) so the two derivations can never be mistaken for each other.

Why version 7 rather than the "custom" version 8: the `[WhizbangId]` value objects (`MessageId.From(Guid)`) reject any id that is not v7, and `TrackedGuid` extracts timestamps only from v7. RFC 9562 allows a v7 id's non-timestamp bits to be implementation-chosen data, so a derived v7 is compliant and passes every existing gate exactly like a minted one.

Composite children use the same layout (`CompositeChildIdentity`, canonical prefix `whizbang.composite-child.v2`), so a composite's children sort in the order the composite lists them and after every child of an earlier composite. {verified: CompositeChildIdentityTests.Derive_ChildrenSortInTheirOrderWithinTheCompositeAsync, CompositeChildIdentityTests.Derive_ChildrenOfConsecutiveComposites_SortInCompositeOrderAsync}

### Where the dispatcher mints
{verified: DispatcherEmissionIdentityTests.CascadeMessageAsync_NoSourceEnvelope_MintsFreshTimeOrderedIdsAsync, DispatcherEmissionIdentityTests.CascadeMessageAsync_SourceWithoutMessageId_MintsFreshIdsAsync, DispatcherEmissionIdentityTests.CascadeMessageAsync_SiblingHandlerRowOfSameMessage_DerivesDistinctEventIdsAsync, DispatcherEmissionIdentityTests.CascadeMessageAsync_TwoServicesHandlingSameMessage_DeriveDistinctEventIdsAsync, DispatcherEmissionIdentityTests.CascadeMessageAsync_DifferentEmittedTypes_DeriveDistinctEventIdsAsync}

Both cascade paths (the result cascade and `CascadeMessageAsync`, which the generated receptor invokers use) mint through one private method. A **root emission**, with no source envelope or a source without a message id, keeps today's behavior: a fresh time-ordered `TrackedGuid`. Everything else derives. The generated `CascadeToOutboxAsync` override already converts the event id it is handed into the outbox `MessageId`, so the derived id reaches the outbox row with no generator change. An explicit `PublishAsync` inside a receptor body goes through the same method, with the handling as its source ([below](#explicit-publish-identity)).

**Nested cascades are anchored.** A local cascade hands in-process receptors a `CascadeEnvelopeWrapper` that reports the *inbound* message's id and handler. Without care, a nested receptor emitting the same type as the top-level handler would derive the same id and be silently deduplicated away. The wrapper therefore carries `EmissionAnchor`: the cascaded event's own id (or, for a cascaded command, which has no event id, the next ordinal-derived id of the handling). Emissions through an anchored wrapper derive from the anchor; an unanchored wrapper falls back to the inbound message id. {verified: DispatcherEmissionIdentityTests.CascadeMessageAsync_LocalDispatch_HandsReceptorsAWrapperAnchoredOnTheCascadedEventAsync, DispatcherEmissionIdentityTests.CascadeMessageAsync_LocalDispatchOfACommand_AnchorsOnAnOrdinalOfTheHandlingAsync, DispatcherEmissionIdentityTests.CascadeMessageAsync_EmissionThroughAnAnchoredWrapper_DerivesFromTheAnchorNotTheInboundMessageAsync, DispatcherEmissionIdentityTests.CascadeMessageAsync_EmissionThroughAnUnanchoredWrapper_FallsBackToTheInboundMessageIdAsync}

Each derivation is logged at Debug: `[CASCADE] Emission id derived from source {SourceMessageId} ordinal {Ordinal}: {EventId}`. {verified: DispatcherEmissionIdentityTests.CascadeMessageAsync_DerivedId_IsLoggedAtDebugWithSourceAndOrdinalAsync}

### The store turns the duplicate into a counted no-op
{verified: EFCoreOutboxEmissionDedupTests.StoreOutboxMessagesAsync_SameMessageStoredTwice_CountsTheSkippedRowByTypeAsync, EFCoreOutboxEmissionDedupTests.StoreOutboxMessagesAsync_MixedBatch_CountsOnlyTheRowsThatAlreadyExistedAsync, EFCoreOutboxEmissionDedupTests.StoreOutboxMessagesAsync_WithoutMetricsOrLogger_StillDeduplicatesQuietlyAsync, EFCoreOutboxEmissionDedupTests.StoreOutboxMessagesAsync_InsideAnOpenTransaction_StoresAndCountsOnTheSameConnectionAsync, WorkCoordinatorMetricsTests.WCMetrics_OutboxEmissionDeduplicated_CountsPerMessageTypeAsync}

No SQL change was needed for the deduplication itself: `store_outbox_messages` already inserts with `ON CONFLICT ON CONSTRAINT wh_outbox_pkey DO NOTHING` and returns `(message_id, stream_id, was_newly_created)` per row. What changed is that the EF Core work coordinator now reads those result rows, and for every `was_newly_created = false` it adds one to the passive counter **`whizbang.work_coordinator.outbox.emission_deduplicated`** (meter `Whizbang.WorkCoordinator`, tag `message_type`) and logs a Debug line naming the row. The Dapper coordinator still deduplicates through the same primary key; only the count is not recorded on that driver.

Read the counter as a symptom, not a cost: a sustained non-zero rate means rows are being re-dispatched *after* their emissions committed, which points at the completion path (leases lapsing before completion flushes land, or completion commits failing), not at the handler.

```mermaid{caption="A retry re-derives the same emission ids, so the outbox primary key rejects the second copy and the coordinator counts it on whizbang.work_coordinator.outbox.emission_deduplicated instead of republishing." tests=["DispatcherEmissionIdentityTests.CascadeMessageAsync_RetryOfSameHandling_DerivesTheSameEventIdsAsync", "EFCoreOutboxEmissionDedupTests.StoreOutboxMessagesAsync_SameMessageStoredTwice_CountsTheSkippedRowByTypeAsync"]}
sequenceDiagram
    autonumber
    participant I as Inbox row (message M, handler H)
    participant D as Dispatcher
    participant S as store_outbox_messages
    I->>D: first dispatch of M
    D->>D: OrderCreated id = Derive(M, service, H, type, 0)
    D->>S: store {id}
    S-->>D: was_newly_created = true (published downstream)
    Note over I: completion never lands; lease lapses; M is re-offered
    I->>D: second dispatch of M (fresh envelope, sequence restarts at 0)
    D->>D: OrderCreated id = Derive(M, service, H, type, 0)  (same id)
    D->>S: store {id}
    S-->>D: was_newly_created = false
    D->>D: emission_deduplicated{message_type} + 1, Debug log; nothing republished
```

### A collision is refused, never deduplicated {#a-collision-is-refused}
{verified: DerivationFingerprintTests.FromCanonical_TheFingerprintIsTheHashBytesTheIdDoesNotUseAsync, DerivationFingerprintTests.FromCanonical_WithAFingerprint_DerivesTheSameIdAsWithoutAsync, DerivationFingerprintTests.FromCanonical_OtherInputs_AnotherFingerprint_TheSameInputs_TheSameOneAsync, DerivedIdCollisionSqlTests.Outbox_ARetryWithTheSameFingerprint_IsASilentNoOpAsync, DerivedIdCollisionSqlTests.Outbox_AnAwaitedCollision_RaisesNamingBothEmissions_AndStoresNothingOfTheWriteAsync, DerivedIdCollisionSqlTests.Outbox_ACollisionNobodyAwaits_IsDeadLettered_AndTheRestOfTheWriteIsStoredAsync, DerivedIdCollisionSqlTests.Outbox_AStoredCopyWithoutAFingerprint_IsDeduplicatedAsBefore_TheRollingDeployCaseAsync, DerivedIdCollisionSqlTests.EventStore_ARetryAfterThePublish_IsASilentNoOpAsync, DerivedIdCollisionSqlTests.EventStore_AnAwaitedCollisionAfterThePublish_RaisesAndStoresNothingAsync, DerivedIdCollisionCategorySqlTests.Receiver_ACollision_IsRefusedAndCountedAsync, DerivedIdCollisionCategorySqlTests.Receiver_ARedelivery_IsASilentNoOpAsync, DerivedIdCollisionCategorySqlTests.ARestoredEvent_IsComparedLikeAHotOneAsync, DapperDerivedIdCollisionTests.StoreOutboxMessagesAsync_AnAwaitedCollision_ThrowsNamingBothEmissionsAsync}

Derived ids are repeatable on purpose: a retry of a handling derives the same ids, and the stores absorb the second copy
(above). Ids derived by the nested handlings of one cascade share the root's first 80 bits, so two of them can differ
only in their ordinal and their 36-bit hash. When two *different* emissions derive the same id, absorbing the second as
a duplicate would lose it with no signal ([#2832](https://github.com/whizbang-lib/whizbang/issues/2832)).

Every derivation therefore also yields a 32-bit **derivation fingerprint**: bytes 5 to 8 of the same SHA-256, which the
id does not use, so it costs no second hash. The dispatcher records it against the message it derived the id for, and
the envelope carries it on the wire as `dfp` (`IMessageEnvelope.DerivationFingerprint`, omitted when null). A child a
receiver derives from its composite carries the fingerprint of that derivation. A minted id, a carried one and a
message from an older producer carry none.

Every store that finds the id already written compares the two fingerprints, and only then: a write that does not
conflict reads and writes nothing more.

| Store | Where the check runs |
|---|---|
| Outbox (the first copy still pending) | `store_outbox_messages`, after its insert conflicts (migration 927) |
| Event store, written here (the first copy already published) | the outbox emit chain, when it stored fewer events than it was given (927) |
| Inbox deduplication | `store_inbox_messages`: the deduplication upsert returns the fingerprint the id first arrived with (928) |
| Event store, received | the inbox emit chain, when its stamp finds an event already stored (928) |

| Outcome | What happens |
|---|---|
| Same fingerprint | A retry or a redelivery: the silent, counted no-op it always was |
| Either side has none | Deduplicated as before (minted ids, and producers or consumers before this release) |
| Different fingerprint, the caller awaits the write | `DerivedIdCollisionException` (SQLSTATE `WHD01`) naming the id, both message types and both fingerprints; nothing of the write is stored ([the error](../../operations/diagnostics/error-reference#derived-id-collision)) |
| Different fingerprint, nobody awaits it | The refused message is dead-lettered with `MessageFailureReason.DerivedIdCollision` (34), held for review and never redriven automatically, and logged in `wh_log`; the rest of the write or delivery is stored |

```mermaid{caption="A derived id the store already holds is compared by fingerprint only on conflict: the same fingerprint is a retry and a no-op, a missing one deduplicates as before, and a different one is refused." tests=["DerivedIdCollisionSqlTests.Outbox_ARetryWithTheSameFingerprint_IsASilentNoOpAsync", "DerivedIdCollisionSqlTests.Outbox_AnAwaitedCollision_RaisesNamingBothEmissions_AndStoresNothingOfTheWriteAsync", "DerivedIdCollisionSqlTests.Outbox_ACollisionNobodyAwaits_IsDeadLettered_AndTheRestOfTheWriteIsStoredAsync", "DerivedIdCollisionSqlTests.Outbox_AStoredCopyWithoutAFingerprint_IsDeduplicatedAsBefore_TheRollingDeployCaseAsync"]}
flowchart TD
  A[write names a derived id] --> B{id already stored?}
  B -- no --> C[stored; nothing compared]
  B -- yes --> D{both copies carry<br/>a fingerprint?}
  D -- no --> E[deduplicated as before]
  D -- yes --> F{fingerprints equal?}
  F -- yes --> G[retry: silent counted no-op]
  F -- no --> H{caller awaits the write?}
  H -- yes --> I[DerivedIdCollisionException<br/>nothing of the write stored]
  H -- no --> J[dead letter DerivedIdCollision 34<br/>rest of the write stored]
```

**Watching it.** Every refusal, raised or dead-lettered, raises the notice `whizbang.derived_id_collision {store} {id}:
{wording}` on the call's own connection. Both drivers watch every call that can refuse one (the stores, the claim that
runs the inbox's copy, handler commits, dead-letter recovery), count it once on `whizbang.derived_ids.collisions`
(meter `Whizbang.WorkCoordinator`, tag `store`: `outbox`, `event_store`, `inbox` or `inbox_event_store`) and log it at
Warning (`A derived-id collision was refused at {Store}, not deduplicated: {Refusal}`). A refused message is never
counted on `whizbang.work_coordinator.outbox.emission_deduplicated`.
{verified: DerivedIdCollisionNoticesTests.AScope_CountsEachRefusalByStore_LogsItAtWarning_AndKnowsTheIdsAsync, DerivedIdCollisionMetricSqlTests.Outbox_ABackgroundCollision_IsCountedOnce_AndNotAsADeduplicatedRepublishAsync, DerivedIdCollisionMetricSqlTests.Inbox_ACollidingDelivery_IsCountedOnceAsync, DerivedIdCollisionMetricSqlTests.InboxCopy_AReceivedEventCollidingWithAnEventWrittenHere_IsCountedOnceByTheClaimAsync, DapperDerivedIdCollisionTests.StoreOutboxMessagesAsync_ABackgroundCollision_IsCountedOnceAsync}

**Carried fingerprints.** A coalesced composite (`InnerDerivationFingerprints`, beside `InnerStreamVersions`), a
redelivery bundle (read from `wh_event_store.derivation_fingerprint`) and an archived event
(`wh_event_archive.derivation_fingerprint` and the object archive's line, migration 929) keep each event's fingerprint,
so their children and restored events are compared like a direct delivery. A refused message received through the inbox
is completed in place and never dispatched as if it were stored; an inbox handling whose awaited write is refused fails
its attempt with the same reason.
{verified: CompositeChildDerivationFingerprintTests.TryExpand_CoalescedChildren_CarryTheirSinglesFingerprintsAsync, CompositeChildDerivationFingerprintTests.TryExpand_ARedeliveryBundle_GivesEachChildTheFingerprintItsOriginStoredAsync, DerivedIdCollisionCategorySqlTests.ARedeliverySelection_ReadsEachEventsStoredFingerprintAsync, EnvelopeDerivationFingerprintWireTests.ADerivedMessage_CarriesItsFingerprint_ThroughEveryShapeAsync, EnvelopeDerivationFingerprintWireTests.AnOlderProducer_WithoutTheFingerprint_IsReceivedWithNoneAsync}

**Rolling deploys.** The field is additive on the wire and in the stores (`wh_event_store.derivation_fingerprint`,
`wh_message_deduplication.derivation_fingerprint`, both nullable), and a copy without it is deduplicated exactly as
before. Either side can be upgraded first.

### Explicit `PublishAsync` inside a receptor derives too {#explicit-publish-identity}
{verified: DispatcherDerivedIdentityInHandlingTests.PublishAsync_InsideAHandling_DerivesTheIdTheHandlingsCascadeWouldAsync, DispatcherDerivedIdentityInHandlingTests.PublishAsync_InsideAHandling_ARetryPublishesUnderTheSameIdsAsync, DispatcherDerivedIdentityInHandlingTests.PublishAsync_WithOptions_InsideAHandling_ARetryPublishesUnderTheSameIdAsync, DispatcherDerivedIdentityInHandlingTests.PublishAsync_AfterTheHandlingReturnedAnEvent_TakesTheHandlingsNextOrdinalAsync, DispatcherDerivedIdentityInHandlingTests.PublishAsync_SiblingHandlersOfOneMessage_PublishUnderDistinctIdsAsync, DispatcherDerivedIdentityInHandlingTests.PublishAsync_OutsideAHandling_MintsAFreshIdEachTimeAsync, ReceptorHandlingTests.InvokeAsync_TheReceptorBody_RunsInTheHandlingOfItsEnvelopeAsync}

An event a receptor publishes **explicitly**, with either `IDispatcher.PublishAsync` overload, derives its id exactly as
an event the receptor returns ([#2520](https://github.com/whizbang-lib/whizbang/issues/2520)). The receptor invoker runs
every receptor body inside the **handling** of its envelope (the inbound message, with its handler name), and a
publish made inside that handling derives from it with the same five inputs. Returned and published events **share the
handling's ordinals**: an event published after the receptor returned one of the same type takes the next ordinal, so
the two can never derive one id. Two handlers of one message publish under distinct ids, because each handling carries
its own handler name.

A retry of the handling materializes a fresh envelope, starts again at ordinal zero and re-derives every id, so the
stored copies of the first run absorb the second run's. Before, each run published again to every subscriber.

| Where `PublishAsync` is called | The event's id |
|---|---|
| Inside a receptor body, or work the body starts and awaits (the handling flows with the execution context) | Derived from the handling, on the ordinals it shares with what the receptor returns |
| Inside a receptor reached locally from a handling (`LocalInvokeAsync`, `SendAsync`, a local publish) | Derived from that receptor's own handling, on its own ordinals ([#2633](../identity/whizbang-ids#a-receptor-invoked-locally)) |
| Outside any receptor (an API endpoint, a background service) | Minted fresh, as before |

**Derived ids carry the cause's time.** A derived id keeps its [source's first bits](#layout-sorts-where-its-source-sorts),
so an event published inside a handling carries the handled message's time, as a returned event always has. Ordering
such events by id orders them by their cause, not by when they were published; order a stream by its
[version](../events/event-store#read-order). A handling whose first run happened before the upgrade and whose retry
happens after it publishes once more, because the two runs derive differently.

**The stream a message starts derives too.** A `[GenerateStreamId]` event, returned or published, starts a stream whose
id derives from the event's own id (`GeneratedStreamIdentity`): the event id's first 92 bits, then 36 bits of SHA-256
over `whizbang.generated-stream.v1\n{eventId:N}`. The stream sorts with the event that started it, stays a version 7 id,
and differs from the event's own id. A retry of the handling re-derives the event's id, and so starts the same stream
rather than a second one nothing else refers to. See [GenerateStreamId](../../extending/attributes/generatestreamid#derived-stream-ids).
{verified: GeneratedStreamIdentityTests.Derive_TheSameMessageId_DerivesTheSameStreamIdAsync, GeneratedStreamIdentityTests.Derive_KeepsTheMessageIdsFirst92Bits_SoTheStreamSortsWithTheMessageThatStartedItAsync, GeneratedStreamIdentityTests.Derive_IsAVersion7IdWithTheRfcVariantAsync, DispatcherDerivedIdentityInHandlingTests.PublishAsync_GenerateStreamId_InsideAHandling_ARetryStartsTheSameStreamAsync, DispatcherDerivedIdentityInHandlingTests.CascadeMessageAsync_GenerateStreamId_ARetryOfTheHandlingStartsTheSameStreamAsync}

**A command's stream derives from the handling.** A `[GenerateStreamId]` command sent with `SendAsync` or a local
invoke inside a receptor body still carries a minted id of its own, so its stream derives from the handling instead
(`GeneratedStreamIdentity.DeriveInHandling`, [#2537](https://github.com/whizbang-lib/whizbang/issues/2537)). It takes
the handling's position, then the command's position among the streams the handling starts this way. A redelivery
sends on the same streams. These positions do not take ordinals from the handling's events. See
[GenerateStreamId](../../extending/attributes/generatestreamid#derived-stream-ids).
{verified: DispatcherDerivedIdentityInHandlingTests.SendAsync_GenerateStreamId_InsideAHandling_ARedeliveryStartsTheSameStreamAsync, DispatcherDerivedIdentityInHandlingTests.SendAsync_GenerateStreamId_DoesNotShiftTheHandlingsEmissionIdsAsync, DispatcherDerivedIdentityInHandlingTests.LocalInvokeAsync_GenerateStreamId_InsideAHandling_ARedeliveryStartsTheSameStreamAsync}

### Every dispatch path inside a handling derives {#every-dispatch-path-derives}
{verified: DispatchSurfaceDerivedIdentityComponentTests.EveryDispatchMethod_IsProbedOrDelegatesToAProbedOneAsync, DispatchSurfaceDerivedIdentityComponentTests.InsideAHandling_ARedeliveryProducesTheSameIdsAsync, DispatchSurfaceDerivedIdentityComponentTests.OutsideAHandling_EveryIdIsMintedAsync, DispatchSurfaceDerivedIdentityComponentTests.InsideAHandling_TwoHandlingsOfTheSameCall_ShareNoIdAsync, DispatchSurfaceDerivedIdentityComponentTests.InsideAHandling_ABatchGivesEachItemAnIdOfItsOwnAsync, DispatcherMessageIdSourceGuardTests.EveryIdTheDispatcherMints_IsMintedByAnAllowedMemberAsync, DispatcherSendPathsDerivedIdentityTests.SendAsync_InsideAHandling_DoesNotShiftTheHandlingsEventIdsAsync, DispatcherSendPathsDerivedIdentityTests.CascadeMessageAsync_NoSourceEnvelope_InsideAHandling_DerivesFromTheHandlingAsync, SentMessageIdentityTests.Derive_FixedInputs_DeriveTheCompatibilityValueAsync, DispatcherDerivedIdentityInHandlingTests.LocalInvokeAsync_GenerateStreamIdEvent_DoesNotShiftTheHandlingsOtherIdsAsync}

Explicit publishes are not the only way a receptor body sends something. Inside a handling, **every** dispatch path
derives its message ids from the handling ([#2543](https://github.com/whizbang-lib/whizbang/issues/2543)), so a
redelivered handling sends the same messages under the same ids and every receiver sees a duplicate, not a new message:

| Path | Inside a handling |
|---|---|
| `PublishAsync` (both overloads), a returned event, `CascadeMessageAsync` | Derived from the handling's emission ordinals (above) |
| A publish routed to local receptors only | Derived; it takes an emission ordinal like any other event |
| `SendAsync`, `LocalInvokeAsync`, `LocalInvokeWithReceiptAsync` (every overload) | Derived |
| `SendManyAsync`, `LocalSendManyAsync`, `PublishManyAsync`, `LocalInvokeManyAsync` | Derived per item, by the item's position in the handling, so the same batch on a redelivery gets the same ids |
| `CascadeMessageAsync` with no source envelope | Derived from the handling the call runs in |
| The generated cascade code when it is handed no id | Takes its id from the dispatcher (`CascadeMessageIdFor`), so it derives too; generated code never mints |
| A `[GenerateStreamId]` event invoked locally (`LocalInvokeAsync`, void) | It has no envelope id, so its **stream** derives from the handling, on ordinals of its own for invoked events; the handling's other ids and command streams do not shift ([#2552](https://github.com/whizbang-lib/whizbang/issues/2552), [derived stream ids](../../extending/attributes/generatestreamid#derived-stream-ids)) |

**Events and commands count separately.** An event takes the handling's emission ordinals. Any other message, such as a
command, takes ordinals of its own through `SentMessageIdentity`, with the prefix
`whizbang.sent-message.in-handling.v1` and the same layout as an emission id. Sending a command therefore never shifts
the ids of the events the handling returns or publishes.

**A receptor reached locally runs in a handling of its own.** When a receptor body reaches another receptor locally
(`LocalInvokeAsync`, `SendAsync` to a local receptor, a local publish), the generated dispatch runs the inner body in a
handling of its own, anchored on an id derived for that one call at the outer handling's next **local-invocation**
ordinal, a sequence of its own (`LocalInvocationIdentity`, prefix `whizbang.local-invoke.in-handling.v1`). What the
inner body sends, publishes or derives uses that anchor and its own counters. This is the rule a nested local cascade
follows: the anchor rides on a wrapper envelope. What the inner receptor returns cascades after its handling ends, in
the caller's handling, as before. An inbox row records the scheme its first run ran under (migration 740), so a handling that started on a build
before this change keeps its ids when it is retried after it. See [A receptor invoked locally](../identity/whizbang-ids#a-receptor-invoked-locally).
{verified: LocalInvokeDeriveFromTests.LocalDispatch_FromInsideAHandling_TheInnerReceptorDerivesInItsOwnHandlingAsync, LocalInvokeDeriveFromTests.LocalDispatch_ARetryOfTheOuterHandling_DerivesTheSameIdsAsync, LocalInvokeDeriveFromTests.LocalDispatch_ARowThatFirstRanUnderTheSharedScheme_KeepsItsIds_TheInnerSharesTheOuterHandlingAsync, LocalReceptorHandlingTests.EnterLocalInvocation_NestedTwice_AnchorsOnTheInnerHandlingAsync}

**Outside a handling nothing changes.** An API endpoint, a background service or any other caller with no handling gets
a fresh UUIDv7 per message, as before.

**Strong ids derive from the same anchor.** A message id is not the only id a receptor body creates. A strong id (a
`[WhizbangId]` type) the body creates with `OrderId.DeriveFrom(Handling.Current, "order")` is derived from the same
handled message, plus the service, the handler, the receptor, the id type's pinned id and the purpose, so a redelivered
handling gets the same strong ids as well as the same message ids ([#2604](https://github.com/whizbang-lib/whizbang/issues/2604)).
A strong id created with `New()` is still minted on every attempt. See [Derived ids](../identity/whizbang-ids#derived-ids).
{verified: WhizbangIdDeriveFromTests.DeriveFrom_ARetryOfTheHandling_DerivesTheSameIdAsync, StrongIdDerivationTests.Derive_ANestedCascadeHandling_AnchorsOnTheCascadedMessageAsync}

**One place mints.** Every id the dispatcher creates goes through one private method, and a guard test fails the build
when any other member of the dispatcher mints an id. A design-lock test enumerates the dispatch surface: a new dispatch
method fails it until it is probed for derived ids inside a handling and minted ids outside one.

### Source service id on published envelopes {#source-service-id}
{verified: OutboxDrainWorkerTests.OutboxDrainWorker_LocalServiceIdLookupFailsOnceAtStartup_ResolvesBeforeTheNextBatchAsync, OutboxDrainWorkerTests.OutboxDrainWorker_LocalServiceIdResolvedAtStartup_DoesNotLookItUpAgainAsync, OutboxDrainWorkerTests.OutboxDrainWorker_LocalServiceIdEmptyAtStartup_WarnsAndRetriesBeforeEachBatchAsync, OutboxDrainWorkerTests.OutboxDrainWorker_LocalServiceIdLookupKeepsFailing_RecordsEachRetryAtDebugAsync}

A related identity fix on the publish side. `OutboxDrainWorker` used to resolve the local service id once at startup; a failed or empty lookup left `Guid.Empty` for the life of the process, every published envelope carried the all-zero `SourceServiceId`, consumers copied it into `wh_inbox.source_service_id` verbatim, and the SQL fallback (`COALESCE`) only ever caught `NULL`. Now:

- The worker resolves the id **before each batch while it is still empty**. On a non-empty answer it stores it, logs EventId 51 at Information (`local service identity resolved to {ServiceId}`) and never looks it up again. A lookup that keeps failing logs EventId 52 at Debug before each retry.
- If startup returned an empty id without throwing, EventId 50 warns that envelopes publish with an empty `SourceServiceId` until a later batch resolves it. The throwing case keeps the existing startup warning and does not double-log.
- On the consumer side, `store_inbox_messages` (migration 146) treats an all-zero `source_service_id` as **unknown**, so the existing fallback to the receiving service's own id applies to envelopes produced by older instances.

---

## Deferred Event Channel {#deferred-event-channel}

When `PublishAsync` is called **outside an active transaction context** (for example from a PostPerspective handler), the event cannot join the current outbox transaction. Instead it is queued on the process-wide, thread-safe `IDeferredOutboxChannel` and written to the outbox in the **next lifecycle loop**: the work coordinator drains the channel (`DrainAll()`) at the start of each cycle and signals that pending work exists so the write happens promptly.

```csharp{
title: "IDeferredOutboxChannel"
description: "In-memory channel for events deferred to the next lifecycle loop"
category: "Architecture"
difficulty: "ADVANCED"
tags: ["Dispatcher", "Cascade", "Outbox", "Deferred"]
tests: ["DeferredOutboxChannelTests.QueueAsync_AddsMessageToPending_SuccessfullyAsync", "DeferredOutboxChannelTests.DrainAll_ReturnsAllQueuedMessages_AndClearsChannelAsync", "DeferredOutboxChannelTests.QueueAsync_PreservesMessageOrder_FIFOAsync"]
}
public interface IDeferredOutboxChannel {
  // Queue a message for deferred outbox write in the next lifecycle loop
  ValueTask QueueAsync(OutboxMessage message, CancellationToken ct = default);

  // Drain all queued messages; called by the work coordinator each cycle
  IReadOnlyList<OutboxMessage> DrainAll();

  // Whether pending messages exist
  bool HasPending { get; }
}
```

Every work coordinator strategy drains the channel at the start of its flush, before it checks whether it has anything
to write: Scoped, Immediate, Interval and Batch alike. The deferred messages were queued before the flush's own work,
so they are written ahead of it, in the order they were queued. Under the Scoped and Immediate strategies they also
pass through the coalesce stamping a queued message gets. The Interval and Batch strategies drain on every timer or
batch flush as well as on a manual one.

{verified: DeferredChannelDrainEveryStrategyTests.Flush_WithOnlyDeferredMessages_StoresThemAndEmptiesTheChannelAsync, DeferredChannelDrainEveryStrategyTests.Flush_WithDeferredAndQueuedMessages_StoresDeferredFirstAsync, DeferredChannelDrainEveryStrategyTests.Flush_WithNothingQueuedAnywhere_StoresNothingAsync}

:::updated
Only the Immediate strategy used to drain the channel. Under the default Scoped strategy, and under Interval and
Batch, a message queued there was never written and stayed in memory: in particular the audit record of every audited
direct `IEventStore.AppendAsync`, which carries the audited event's body. Each strategy now takes the channel as a
required constructor argument, and the factory and the generated registration both supply it.
:::

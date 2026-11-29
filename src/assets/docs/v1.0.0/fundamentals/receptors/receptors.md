---
title: Receptors Guide
pageType: overview
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Core Concepts
order: 2
description: >-
  Master Whizbang Receptors - stateless message handlers that encapsulate
  business logic, validation, and decision-making
tags: 'receptors, message-handlers, business-logic, validation'
codeReferences:
  - src/Whizbang.Core/IReceptor.cs
  - src/Whizbang.Core/ISyncReceptor.cs
  - src/Whizbang.Core/SuppressReceptorRegistrationAttribute.cs
  - src/Whizbang.Core/Messaging/SuppressedReceptorRoute.cs
  - src/Whizbang.Generators/Templates/Snippets/DispatcherSnippets.cs
  - >-
    samples/ECommerce/ECommerce.OrderService.API/Receptors/CreateOrderReceptor.cs
  - >-
    samples/ECommerce/ECommerce.InventoryWorker/Receptors/ReserveInventoryReceptor.cs
testReferences:
  - tests/Whizbang.Core.Tests/Receptors/ReceptorTests.cs
  - tests/Whizbang.Core.Tests/Receptors/VoidReceptorTests.cs
  - tests/Whizbang.Core.Tests/Receptors/SyncReceptorTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/SuppressedReceptorRouteTests.cs
  - tests/Whizbang.Generators.Tests/ReceptorRegistrationSuppressionTests.cs
  - tests/Whizbang.Core.Integration.Tests/DispatcherReceptorIntegrationTests.cs
lastMaintainedCommit: '01f07906'
---

# Receptors Guide

**Receptors** are stateless message handlers that encapsulate business logic and decision-making in Whizbang applications. They receive commands/queries and return events/responses.

## Core Concept

A Receptor is analogous to a biological receptor:
- **Receives signals** (messages/commands)
- **Makes decisions** (business logic)
- **Produces responses** (events/responses)
- **Stateless** (no internal state, everything via parameters)

## IReceptor Interface

```csharp{title="IReceptor Interface" description="IReceptor Interface" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Receptors", "IReceptor", "Interface"] tests=["ReceptorTests.Receive_ValidCommand_ShouldReturnTypeSafeResponseAsync", "VoidReceptorTests.VoidReceptor_AsynchronousCompletion_ShouldCompleteAsync"]}
namespace Whizbang.Core;

// Response-producing receptor (commands/queries)
public interface IReceptor<in TMessage, TResponse> {
    ValueTask<TResponse> HandleAsync(
        TMessage message,
        CancellationToken cancellationToken = default
    );
}

// Void receptor (side-effect-only, zero-allocation pattern)
public interface IReceptor<in TMessage> {
    ValueTask HandleAsync(
        TMessage message,
        CancellationToken cancellationToken = default
    );
}
```

**Type Parameters**:
- `TMessage`: The incoming message/command type
- `TResponse`: The response/event type (only for the two-parameter variant)

**Two Variants**:
- `IReceptor<TMessage, TResponse>`: Returns a typed business result. Use for commands that produce events or queries that return data.
- `IReceptor<TMessage>`: Returns `ValueTask` (no result). Use for side-effect-only operations where only the side effects matter (logging, cache invalidation, notifications). For synchronous completions, return `ValueTask.CompletedTask` for zero allocations.

**Key Characteristics**:
- **Stateless**: No instance fields, all data via parameters
- **Single Responsibility**: Each receptor does one job. A message can have several receptors; every one runs, in [priority order](receptor-priority)
- **Async**: Returns `ValueTask<T>` or `ValueTask` for optimal performance
- **Type Safe**: Compile-time enforcement of message → response mapping

### Void Receptor Example

```csharp{title="Void Receptor Example" description="IReceptor with no return value for side-effect-only operations" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Receptors", "IReceptor", "Void"] tests=["VoidReceptorTests.VoidReceptor_AsynchronousCompletion_ShouldCompleteAsync"]}
public class SendWelcomeEmailReceptor : IReceptor<UserRegistered> {
    private readonly IEmailService _email;

    public SendWelcomeEmailReceptor(IEmailService email) {
        _email = email;
    }

    public async ValueTask HandleAsync(
        UserRegistered message,
        CancellationToken cancellationToken = default) {

        await _email.SendAsync(message.Email, "Welcome!", "Thanks for registering.");
    }
}

// Synchronous completion (zero allocations)
public class LogOrderReceptor : IReceptor<OrderCreated> {
    private readonly ILogger<LogOrderReceptor> _logger;

    public LogOrderReceptor(ILogger<LogOrderReceptor> logger) {
        _logger = logger;
    }

    public ValueTask HandleAsync(
        OrderCreated message,
        CancellationToken cancellationToken = default) {

        _logger.LogInformation("Order {OrderId} created", message.OrderId);
        return ValueTask.CompletedTask; // Zero allocations
    }
}
```

Void receptors are invoked via the dispatcher using `LocalInvokeAsync` without a result type parameter:

```csharp{title="Invoking Void Receptors" description="Dispatching to void receptors via LocalInvokeAsync" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Receptors", "Void", "Dispatcher"] unverified="dispatcher LocalInvokeAsync invocation snippet — the void-receptor tests call HandleAsync directly, not through the dispatcher"}
// Generic (AOT-compatible)
await _dispatcher.LocalInvokeAsync<UserRegistered>(message);

// Non-generic
await _dispatcher.LocalInvokeAsync(message);
```

---

## ISyncReceptor Interface {#synchronous-receptors}

:::new
For receptors that perform pure computation without async operations, use `ISyncReceptor`:
:::

```csharp{title="ISyncReceptor Interface" description="ISyncReceptor Interface" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Receptors", "ISyncReceptor", "Interface"] tests=["SyncReceptorTests.SyncReceptor_Handle_ReturnsTypedResponseAsync", "SyncReceptorTests.VoidSyncReceptor_Handle_ExecutesSynchronouslyAsync"]}
namespace Whizbang.Core;

public interface ISyncReceptor<in TMessage, out TResponse> {
    TResponse Handle(TMessage message);
}

// Void variant for side-effect-only operations
public interface ISyncReceptor<in TMessage> {
    void Handle(TMessage message);
}
```

**Key Differences from IReceptor**:
- **Synchronous**: Returns `TResponse` directly (no `ValueTask`)
- **No CancellationToken**: Sync operations can't be cancelled mid-execution
- **Covariant TResponse**: Uses `out TResponse` for flexibility
- **Zero async overhead**: No state machine generated, pre-completed `ValueTask` returned

**Internal Invocation**:

The dispatcher uses `VoidSyncReceptorInvoker` (for void receptors) and regular invokers (for value-returning receptors) to adapt synchronous receptors to the asynchronous pipeline. These invokers wrap the synchronous `Handle()` result in a pre-completed `ValueTask`, ensuring zero allocation overhead.

### When to Use Sync vs Async

| Use `ISyncReceptor` | Use `IReceptor` (async) |
|---------------------|-------------------------|
| Pure computation | Database access |
| In-memory transformations | External API calls |
| Validation logic | File I/O |
| ID generation | Message queue operations |
| Calculations | HTTP requests |
| State machine transitions | Any `await` operation |

### Sync Receptor Example

```csharp{title="Sync Receptor Example" description="Sync Receptor Example" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Receptors", "Sync", "Receptor"] tests=["SyncReceptorTests.SyncReceptor_TupleReturn_ReturnsMultipleValuesAsync"]}
// Before (async ceremony for pure computation)
public class CreateOrderReceptor : IReceptor<CreateOrder, (OrderResult, OrderCreated)> {
    public ValueTask<(OrderResult, OrderCreated)> HandleAsync(
        CreateOrder message,
        CancellationToken ct = default) {

        Guid orderId = TrackedGuid.New();
        var total = message.Items.Sum(i => i.Quantity * i.UnitPrice);

        return ValueTask.FromResult((
            new OrderResult(orderId),
            new OrderCreated(orderId, message.CustomerId, total, DateTimeOffset.UtcNow)
        ));
    }
}

// After (clean sync pattern)
public class CreateOrderReceptor : ISyncReceptor<CreateOrder, (OrderResult, OrderCreated)> {
    public (OrderResult, OrderCreated) Handle(CreateOrder message) {
        Guid orderId = TrackedGuid.New();
        var total = message.Items.Sum(i => i.Quantity * i.UnitPrice);

        return (
            new OrderResult(orderId),
            new OrderCreated(orderId, message.CustomerId, total, DateTimeOffset.UtcNow)
        );
        // OrderCreated is AUTO-PUBLISHED (same as async)
    }
}
```

### Void Sync Receptor Example

```csharp{title="Void Sync Receptor Example" description="Void Sync Receptor Example" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Receptors", "Void", "Sync"] tests=["SyncReceptorTests.VoidSyncReceptor_Handle_ExecutesSynchronouslyAsync"]}
// For side-effect-only operations (logging, caching, etc.)
public class LogUserActionReceptor : ISyncReceptor<LogUserAction> {
    private readonly ILogger<LogUserActionReceptor> _logger;

    public LogUserActionReceptor(ILogger<LogUserActionReceptor> logger) {
        _logger = logger;
    }

    public void Handle(LogUserAction message) {
        _logger.LogInformation(
            "User {UserId} performed action {Action} at {Timestamp}",
            message.UserId, message.Action, message.Timestamp
        );
    }
}
```

### Auto-Cascade Works Identically

Sync receptors support the same auto-cascade feature as async receptors:

```csharp{title="Auto-Cascade Works Identically" description="Sync receptors support the same auto-cascade feature as async receptors:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Receptors", "Auto-Cascade", "Works"] unverified="illustrative sync receptor demonstrating auto-cascade event publishing — the dispatcher auto-publish path is not exercised by the sync receptor unit tests"}
public class ShipOrderReceptor : ISyncReceptor<ShipOrder, (ShipResult, OrderShipped, InventoryUpdated)> {
    public (ShipResult, OrderShipped, InventoryUpdated) Handle(ShipOrder message) {
        return (
            new ShipResult(message.OrderId),
            new OrderShipped(message.OrderId, DateTimeOffset.UtcNow),
            new InventoryUpdated(message.ProductId, -message.Quantity)
        );
        // Both OrderShipped AND InventoryUpdated auto-published!
    }
}
```

### Invocation via Dispatcher

The Dispatcher API is unchanged - `LocalInvokeAsync` works with both sync and async receptors:

```csharp{title="Invocation via Dispatcher" description="The Dispatcher API is unchanged - LocalInvokeAsync works with both sync and async receptors:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Receptors", "Invocation", "Dispatcher"] unverified="dispatcher LocalInvokeAsync invocation snippet — a dispatcher API, not covered by the receptor tests on this page"}
// Invoking a sync receptor
var result = await _dispatcher.LocalInvokeAsync<CreateOrder, (OrderResult, OrderCreated)>(command);
// Internally: sync Handle() called, result wrapped in pre-completed ValueTask

// Invoking an async receptor
var result = await _dispatcher.LocalInvokeAsync<ProcessPayment, PaymentResult>(command);
// Internally: async HandleAsync() called, ValueTask awaited
```

**Precedence**: If both `IReceptor` and `ISyncReceptor` exist for the same message type, the async `IReceptor` takes precedence.

---

## Basic Example

```csharp{title="Basic Example" description="Basic Example" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Receptors", "Basic", "Example"] tests=["ReceptorTests.Receive_ValidCommand_ShouldReturnTypeSafeResponseAsync", "ReceptorTests.Receive_EmptyItems_ShouldThrowExceptionAsync", "ReceptorTests.Receive_CalculatesTotal_ShouldSumItemPricesAsync"]}
using Whizbang.Core;
using Whizbang.Core.ValueObjects;

public record CreateOrder(
    Guid CustomerId,
    OrderLineItem[] Items
);

public record OrderCreated(
    Guid OrderId,
    Guid CustomerId,
    OrderLineItem[] Items,
    decimal Total,
    DateTimeOffset CreatedAt
);

public class CreateOrderReceptor : IReceptor<CreateOrder, OrderCreated> {
    private readonly ILogger<CreateOrderReceptor> _logger;

    public CreateOrderReceptor(ILogger<CreateOrderReceptor> logger) {
        _logger = logger;
    }

    public async ValueTask<OrderCreated> HandleAsync(
        CreateOrder message,
        CancellationToken cancellationToken = default) {

        // Validation
        if (message.Items.Length == 0) {
            throw new ValidationException("Order must contain at least one item");
        }

        // Business logic
        Guid orderId = TrackedGuid.New();
        var total = message.Items.Sum(i => i.Quantity * i.UnitPrice);

        _logger.LogInformation(
            "Creating order {OrderId} for customer {CustomerId} with {ItemCount} items, total {Total:C}",
            orderId, message.CustomerId, message.Items.Length, total
        );

        // Return event (fact of what happened)
        return new OrderCreated(
            OrderId: orderId,
            CustomerId: message.CustomerId,
            Items: message.Items,
            Total: total,
            CreatedAt: DateTimeOffset.UtcNow
        );
    }
}
```

---

## Receptor Patterns

### Pattern 1: Command → Event

**Use Case**: State-changing operations

```csharp{title="Pattern 1: Command → Event" description="Use Case: State-changing operations" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Receptors", "Pattern", "Command"] unverified="illustrative application receptor — Dapper/DB business logic, not a framework unit under test"}
public class CancelOrderReceptor : IReceptor<CancelOrder, OrderCancelled> {
    private readonly IDbConnectionFactory _db;
    private readonly ILogger<CancelOrderReceptor> _logger;

    public CancelOrderReceptor(
        IDbConnectionFactory db,
        ILogger<CancelOrderReceptor> logger) {
        _db = db;
        _logger = logger;
    }

    public async ValueTask<OrderCancelled> HandleAsync(
        CancelOrder message,
        CancellationToken ct = default) {

        await using var conn = _db.CreateConnection();

        // Load current state
        var order = await conn.QuerySingleOrDefaultAsync<Order>(
            "SELECT * FROM orders WHERE order_id = @OrderId",
            new { message.OrderId },
            ct
        );

        // Validation
        if (order is null) {
            throw new NotFoundException($"Order {message.OrderId} not found");
        }

        if (order.Status == "Shipped") {
            throw new InvalidOperationException("Cannot cancel shipped order");
        }

        _logger.LogInformation(
            "Cancelling order {OrderId}, reason: {Reason}",
            message.OrderId, message.Reason
        );

        // Return event
        return new OrderCancelled(
            OrderId: message.OrderId,
            Reason: message.Reason,
            CancelledAt: DateTimeOffset.UtcNow
        );
    }
}
```

**Key Points**:
- Commands are **imperative** (CancelOrder - intent to change state)
- Events are **past tense** (OrderCancelled - fact of what happened)
- Validation before event creation
- Event contains all relevant data for downstream consumers

### Pattern 2: Query → Response

**Use Case**: Read operations

```csharp{title="Pattern 2: Query → Response" description="Use Case: Read operations" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Receptors", "Pattern", "Query"] unverified="illustrative query receptor — reads via a consumer lens, not a framework unit under test"}
public record GetOrderDetails(Guid OrderId);

public record OrderDetails(
    Guid OrderId,
    Guid CustomerId,
    OrderLineItem[] Items,
    decimal Total,
    string Status,
    DateTimeOffset CreatedAt
);

public class GetOrderDetailsReceptor : IReceptor<GetOrderDetails, OrderDetails> {
    private readonly IOrderLens _lens;

    public GetOrderDetailsReceptor(IOrderLens lens) {
        _lens = lens;
    }

    public async ValueTask<OrderDetails> HandleAsync(
        GetOrderDetails query,
        CancellationToken ct = default) {

        var order = await _lens.GetOrderAsync(query.OrderId, ct);

        if (order is null) {
            throw new NotFoundException($"Order {query.OrderId} not found");
        }

        return new OrderDetails(
            OrderId: order.OrderId,
            CustomerId: order.CustomerId,
            Items: order.Items,
            Total: order.Total,
            Status: order.Status,
            CreatedAt: order.CreatedAt
        );
    }
}
```

**Key Points**:
- Queries are **questions** (GetOrderDetails)
- Responses are **answers** (OrderDetails)
- Read from optimized read models (via Lenses)
- No side effects (pure read operation)

### Pattern 3: Validation-Heavy Receptor

**Use Case**: Complex business rules

```csharp{title="Pattern 3: Validation-Heavy Receptor" description="Use Case: Complex business rules" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Receptors", "Pattern", "Validation-Heavy"] unverified="illustrative application receptor — payment-gateway/DB business logic, not a framework unit under test"}
public class ProcessPaymentReceptor : IReceptor<ProcessPayment, PaymentResult> {
    private readonly IPaymentGateway _gateway;
    private readonly IDbConnectionFactory _db;
    private readonly ILogger<ProcessPaymentReceptor> _logger;

    public ProcessPaymentReceptor(
        IPaymentGateway gateway,
        IDbConnectionFactory db,
        ILogger<ProcessPaymentReceptor> logger) {
        _gateway = gateway;
        _db = db;
        _logger = logger;
    }

    public async ValueTask<PaymentResult> HandleAsync(
        ProcessPayment message,
        CancellationToken ct = default) {

        // Validation Step 1: Order exists and is valid
        await ValidateOrderAsync(message.OrderId, ct);

        // Validation Step 2: Payment amount matches order total
        await ValidateAmountAsync(message.OrderId, message.Amount, ct);

        // Validation Step 3: Payment method is valid
        ValidatePaymentMethod(message.PaymentMethod);

        // Business Logic: Process payment
        try {
            var transactionId = await _gateway.ChargeAsync(
                message.PaymentMethod,
                message.Amount,
                ct
            );

            _logger.LogInformation(
                "Payment processed for order {OrderId}, transaction {TransactionId}",
                message.OrderId, transactionId
            );

            return new PaymentResult(
                OrderId: message.OrderId,
                Amount: message.Amount,
                TransactionId: transactionId,
                IsSuccess: true,
                ErrorCode: null
            );

        } catch (PaymentDeclinedException ex) {
            _logger.LogWarning(
                ex,
                "Payment declined for order {OrderId}",
                message.OrderId
            );

            return new PaymentResult(
                OrderId: message.OrderId,
                Amount: message.Amount,
                TransactionId: null,
                IsSuccess: false,
                ErrorCode: ex.ErrorCode
            );
        }
    }

    private async Task ValidateOrderAsync(Guid orderId, CancellationToken ct) {
        await using var conn = _db.CreateConnection();
        var order = await conn.QuerySingleOrDefaultAsync<Order>(
            "SELECT * FROM orders WHERE order_id = @OrderId",
            new { OrderId = orderId },
            ct
        );

        if (order is null) {
            throw new NotFoundException($"Order {orderId} not found");
        }

        if (order.Status != "Created") {
            throw new InvalidOperationException(
                $"Order {orderId} is not in valid state for payment (status: {order.Status})"
            );
        }
    }

    private async Task ValidateAmountAsync(
        Guid orderId,
        decimal amount,
        CancellationToken ct) {

        await using var conn = _db.CreateConnection();
        var total = await conn.ExecuteScalarAsync<decimal>(
            "SELECT total FROM orders WHERE order_id = @OrderId",
            new { OrderId = orderId },
            ct
        );

        if (amount != total) {
            throw new ValidationException(
                $"Payment amount {amount:C} does not match order total {total:C}"
            );
        }
    }

    private static void ValidatePaymentMethod(PaymentMethod method) {
        if (string.IsNullOrWhiteSpace(method.CardNumber)) {
            throw new ValidationException("Card number is required");
        }

        if (method.ExpiryDate < DateOnly.FromDateTime(DateTime.UtcNow)) {
            throw new ValidationException("Card has expired");
        }
    }
}
```

**Key Points**:
- Extract validation into private methods
- Validate early, fail fast
- Clear error messages
- Structured logging

### Pattern 4: Tuple Return with Auto-Cascade

**Use Case**: Commands that produce events alongside business results

The **auto-cascade** feature automatically publishes `IEvent` instances extracted from receptor return values. This enables a cleaner pattern where receptors return tuples containing both results and events.

```csharp{title="Pattern 4: Tuple Return with Auto-Cascade" description="The auto-cascade feature automatically publishes IEvent instances extracted from receptor return values." category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Receptors", "Pattern", "Tuple"] unverified="illustrative tuple-return receptor demonstrating dispatcher auto-cascade publishing — the auto-publish-to-perspectives path is not exercised by the receptor unit tests"}
public record CreateOrder(Guid CustomerId, OrderLineItem[] Items);

public record OrderResult(Guid OrderId);

public record OrderCreated(
    [property: StreamId] Guid OrderId,
    Guid CustomerId,
    decimal Total,
    DateTimeOffset CreatedAt
) : IEvent;

// Return tuple: (Result, Event)
public class CreateOrderReceptor : IReceptor<CreateOrder, (OrderResult, OrderCreated)> {
    private readonly ILogger<CreateOrderReceptor> _logger;

    public CreateOrderReceptor(ILogger<CreateOrderReceptor> logger) {
        _logger = logger;
    }

    public ValueTask<(OrderResult, OrderCreated)> HandleAsync(
        CreateOrder message,
        CancellationToken ct = default) {

        // Validation
        if (message.Items.Length == 0) {
            throw new ValidationException("Order must have at least one item");
        }

        // Business logic
        Guid orderId = TrackedGuid.New();
        var total = message.Items.Sum(i => i.Quantity * i.UnitPrice);

        _logger.LogInformation(
            "Order {OrderId} created for customer {CustomerId}, total {Total:C}",
            orderId, message.CustomerId, total
        );

        // Return tuple - OrderCreated is AUTO-PUBLISHED to all perspectives!
        return ValueTask.FromResult((
            new OrderResult(orderId),
            new OrderCreated(orderId, message.CustomerId, total, DateTimeOffset.UtcNow)
        ));
    }
}
```

**Key Points**:
- Return type is `(OrderResult, OrderCreated)` tuple
- `OrderCreated` implements `IEvent` → automatically extracted and published
- `OrderResult` does not implement `IEvent` → passed through unchanged
- No explicit `_dispatcher.PublishAsync()` call needed
- All perspectives subscribing to `OrderCreated` receive the event automatically

**Benefits**:
- **Fewer dependencies**: No need to inject `IDispatcher` just for publishing
- **Cleaner code**: Return events declaratively, not imperatively
- **Safer**: Can't forget to publish events
- **Type-safe**: Compiler enforces the return contract

See [Dispatcher: Automatic Event Cascade](../dispatcher/message-cascade.md#automatic-message-cascade) for full details on supported return types.

For RPC-style calls where the caller extracts a specific response type from the tuple, see [RPC Response Extraction](../dispatcher/rpc-extraction.md).

---

## Dependency Injection

### Constructor Injection

Receptors use **constructor injection** for dependencies:

```csharp{title="Constructor Injection" description="Receptors use constructor injection for dependencies:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Receptors", "Constructor", "Injection"] unverified="illustrative DI pattern — partial snippet, not a framework unit under test"}
public class CreateOrderReceptor : IReceptor<CreateOrder, OrderCreated> {
    private readonly IDbConnectionFactory _db;
    private readonly IInventoryService _inventory;
    private readonly ILogger<CreateOrderReceptor> _logger;

    // Dependencies injected via constructor
    public CreateOrderReceptor(
        IDbConnectionFactory db,
        IInventoryService inventory,
        ILogger<CreateOrderReceptor> logger) {

        _db = db;
        _inventory = inventory;
        _logger = logger;
    }

    public async ValueTask<OrderCreated> HandleAsync(
        CreateOrder message,
        CancellationToken ct = default) {

        // Use injected dependencies
        await using var conn = _db.CreateConnection();
        var hasStock = await _inventory.CheckStockAsync(message.Items, ct);

        // ...
    }
}
```

### Registration

**Manual Registration**:
```csharp{title="Registration" description="Manual Registration:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Receptors", "Registration"] unverified="DI registration snippet — configuration, not an assertable behavior"}
builder.Services.AddTransient<IReceptor<CreateOrder, OrderCreated>, CreateOrderReceptor>();
```

**Auto-Discovery** (with Whizbang.Generators):
```csharp{title="Registration (2)" description="Auto-Discovery (with Whizbang." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Receptors", "Registration"] unverified="generated registration extension — configuration, not covered by these receptor tests"}
builder.Services.AddReceptors();  // Generated extension - registers all discovered IReceptor implementations
```

### Lifetime

**Recommended**: `Transient` (new instance per request)

**Why?**
- May inject scoped services (e.g., `DbContext`)
- Stateless (no benefit to reusing instances)
- Minimal allocation cost

```csharp{title="Lifetime" description="Lifetime" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Receptors", "Lifetime"] unverified="DI lifetime configuration — guidance, not an assertable behavior"}
// Correct
builder.Services.AddTransient<IReceptor<CreateOrder, OrderCreated>, CreateOrderReceptor>();

// Avoid (unless you have specific performance needs)
builder.Services.AddScoped<IReceptor<CreateOrder, OrderCreated>, CreateOrderReceptor>();
builder.Services.AddSingleton<IReceptor<CreateOrder, OrderCreated>, CreateOrderReceptor>();
```

---

## Manual Construction

Receptor discovery registers **every** `IReceptor<T>` implementation it finds. That is the right
default — a receptor exists to be resolved and dispatched to. But some receptors are deliberately
built by their owner instead: a test helper closing over per-test state, one parameterized by a
callback, one whose collaborator is chosen at runtime. Their constructors take arguments the
container has no way to supply, and nothing sensibly could supply them.

Registering one of those is not a local problem. The container validates every registered descriptor
when the provider is built with validation enabled, so a **single** un-constructible receptor aborts
construction of the **entire** provider — every service in the assembly fails, not just that
receptor. The resulting error names the receptor without explaining why it was registered at all,
which reads as an inexplicable DI misconfiguration.

`[SuppressReceptorRegistration]` is the supported way to say "I own this receptor's lifetime". It does **not** mean
"ignore this type": the receptor is still discovered and still routed at its stages, so opting out of the container does
not cost it its dispatch. What it changes is who registers it. Discovery leaves it out of dependency injection, and you
register it yourself, in one of the two ways below.

```csharp{title="Declaring a hand-constructed receptor" description="Marks a receptor whose constructor takes a callback the container cannot supply, so discovery leaves its registration to you while its routing stays in place." framework="NET10" category="Receptors" difficulty="INTERMEDIATE" tags=["receptors", "dependency-injection", "testing"] tests=["SuppressedReceptorRouteTests.GeneratedRoute_RegisteredByHand_RunsTheOwnersInstanceAsync"]}
// Built by hand so it can close over a callback the container knows nothing about.
// [FireAt] is optional: without it the receptor fires at the default stages.
[FireAt(LifecycleStage.PostDistributeInline)]
[SuppressReceptorRegistration]
public sealed class SuppressedRouteProbeReceptor(Action<SuppressedRouteProbeEvent> onReceived)
    : IReceptor<SuppressedRouteProbeEvent> {
  public ValueTask HandleAsync(SuppressedRouteProbeEvent message, CancellationToken cancellationToken = default) {
    onReceived(message);
    return ValueTask.CompletedTask;
  }
}
```

### Registering a hand-built receptor {#registering-a-hand-built-receptor}

**By hand, in dependency injection.** Register the instance you built, as its own class. The compiled route for the
receptor finds it there and runs it at the receptor's stages:

```csharp{title="Registering a hand-built receptor in dependency injection" description="The owner constructs the receptor and registers the instance as its class; the compiled route resolves that instance." framework="NET10" category="Receptors" difficulty="INTERMEDIATE" tags=["receptors", "dependency-injection"] tests=["SuppressedReceptorRouteTests.GeneratedRoute_RegisteredByHand_RunsTheOwnersInstanceAsync", "SuppressedReceptorRouteTests.Resolve_RegisteredAsItsClass_ReturnsItAsync"]}
var received = new List<SuppressedRouteProbeEvent>();
services.AddSingleton(new SuppressedRouteProbeReceptor(received.Add));
```

The route also accepts the instance registered under its class name as a key
(`services.AddKeyedSingleton<IReceptor<SuppressedRouteProbeEvent>>("global::MyApp.SuppressedRouteProbeReceptor", instance)`),
or registered as the message's receptor interface (`services.AddSingleton<IReceptor<SuppressedRouteProbeEvent>>(instance)`).
In the last form it is used only when the instance the container returns **is** your class: the container returns the
last receptor registered for the message, which can be a different receptor, and running that one under your
receptor's route would run the wrong receptor.

**At runtime, through `IReceptorRegistry`.** Register the instance at the stage it should run at. This is the usual
choice for a test helper that closes over per-test state, and it works for any stage, including the one a `[FireAt]`
names:

```csharp{title="Registering a hand-built receptor at runtime" description="The owner registers the instance through the receptor registry at a lifecycle stage; it runs from that registration and the compiled route for the class skips." framework="NET10" category="Receptors" difficulty="INTERMEDIATE" tags=["receptors", "lifecycle", "testing"] tests=["SuppressedReceptorRouteTests.GeneratedRoute_RegisteredAtRuntime_RunsTheRuntimeEntryAndTheCompiledRouteSkipsAsync"]}
var received = new List<SuppressedRouteProbeEvent>();
var receptor = new SuppressedRouteProbeReceptor(received.Add);
registry.Register<SuppressedRouteProbeEvent>(receptor, LifecycleStage.PostDistributeInline);
try {
  // dispatch and wait for the stage
} finally {
  registry.Unregister<SuppressedRouteProbeEvent>(receptor, LifecycleStage.PostDistributeInline);
}
```

The receptor runs once, from the runtime registration. Its compiled route finds nothing in dependency injection and
skips, as the next section describes.

### When it is registered neither way {#unregistered-suppressed-receptor}

A suppressed receptor that nothing registered in dependency injection is **skipped** at its stages. Nothing is thrown,
and the other receptors of the message run as usual. The skip is logged once per receptor type, at `Debug`, under the
logger category `Whizbang.Core.Messaging.SuppressedReceptorRoute`:

```text
Receptor {ReceptorType} is declared [SuppressReceptorRegistration] and no instance of it is registered in dependency injection as {Service}, as its class, or under its class name as a key, so its compiled route skips it. It runs only where its owner registers it at runtime through IReceptorRegistry. Logged once per receptor type.
```

This is not an error, because "registered only at runtime" is a supported setup: the compiled route cannot tell a
receptor you register through `IReceptorRegistry` from one you forgot, and treating the first as a failure would make
every message of the type fail at that stage in every host that loads the assembly.

A receptor **without** the attribute is different. Discovery registers it, so if its route cannot resolve it, a
registration really is missing, and the route still throws
`No service for type 'IReceptor<...>' has been registered` so the mistake surfaces at once.

### Troubleshooting: my suppressed receptor never runs {#suppressed-receptor-never-runs}

1. Turn on `Debug` for `Whizbang.Core.Messaging.SuppressedReceptorRoute` and look for the line above. If it is there,
   the receptor's compiled route found no instance in dependency injection.
2. If you registered it by hand, check that you registered the instance as its own class (or under its class name as a
   key). Registered only as `IReceptor<TMessage>`, it is used only when it is the last receptor registered for that
   message.
3. If you register it at runtime, check that the stage you pass to `Register` is the stage the message reaches, and that
   the registration happens before the message is dispatched and is still in place when the stage runs.
4. Check the stage itself: without `[FireAt]`, a receptor fires at the default stages, not at a Distribute or
   Perspective stage.

### The WHIZ014 warning

Because this shape is easy to write by accident, the generator warns when a receptor that **will** be
registered takes a constructor parameter dependency injection is unlikely to supply:

> **WHIZ014** — Receptor `'CountingReceptor'` takes constructor parameter `'onReceived'` of type
> `'System.Action<OrderPlaced>'`, which dependency injection is unlikely to supply.

This is deliberately a **heuristic** and deliberately a **warning**. A source generator has no view
of what a given application registers, so it cannot distinguish `Action<T>` from `ILogger<T>` by
constructibility — only by shape. It flags delegates and bare primitives, which are essentially never
registered in a container and are exactly what a hand-constructed receptor takes. Parameters with
default values are ignored, since the container can omit them.

Applying `[SuppressReceptorRegistration]` silences the warning and is also the fix. If instead the
dependency *should* have been resolvable, register it — the warning has done its job either way.

### Why un-constructible receptors are not skipped automatically

Silently dropping receptors the framework merely *fails* to construct was considered and rejected. It
would turn a forgotten dependency registration into a receptor that quietly never fires — invisible
until messages stop being handled, with nothing in the logs to say why. Opting out has to be a
decision someone wrote down, not something inferred.

## Error Handling

### Validation Errors

Use exceptions for validation failures:

```csharp{title="Validation Errors" description="Use exceptions for validation failures:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Receptors", "Validation", "Errors"] unverified="illustrative validation snippet — exception-type guidance, not a framework unit under test"}
public async ValueTask<OrderCreated> HandleAsync(
    CreateOrder message,
    CancellationToken ct = default) {

    // Early validation
    if (message.Items.Length == 0) {
        throw new ValidationException("Order must contain at least one item");
    }

    if (message.Items.Any(i => i.Quantity <= 0)) {
        throw new ValidationException("All items must have quantity greater than zero");
    }

    if (message.Items.Any(i => i.UnitPrice <= 0)) {
        throw new ValidationException("All items must have price greater than zero");
    }

    // Business logic
    // ...
}
```

**Exception Types**:
- `ValidationException` - Input validation failures (400 Bad Request)
- `NotFoundException` - Entity not found (404 Not Found)
- `InvalidOperationException` - Business rule violations (409 Conflict)
- `UnauthorizedAccessException` - Authorization failures (403 Forbidden)

### Business Logic Errors

Return error responses for expected failures:

```csharp{title="Business Logic Errors" description="Return error responses for expected failures:" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Receptors", "Business", "Logic"] unverified="illustrative error-return pattern — application logic, not a framework unit under test"}
public record PaymentResult(
    Guid OrderId,
    decimal Amount,
    string? TransactionId,
    bool IsSuccess,
    string? ErrorCode
);

public async ValueTask<PaymentResult> HandleAsync(
    ProcessPayment message,
    CancellationToken ct = default) {

    try {
        var transactionId = await _gateway.ChargeAsync(
            message.PaymentMethod,
            message.Amount,
            ct
        );

        return new PaymentResult(
            OrderId: message.OrderId,
            Amount: message.Amount,
            TransactionId: transactionId,
            IsSuccess: true,
            ErrorCode: null
        );

    } catch (PaymentDeclinedException ex) {
        // Don't throw - return error response
        return new PaymentResult(
            OrderId: message.OrderId,
            Amount: message.Amount,
            TransactionId: null,
            IsSuccess: false,
            ErrorCode: ex.ErrorCode
        );
    }
}
```

**When to throw vs return error**:
- **Throw**: Unexpected errors, validation failures, system errors
- **Return error**: Expected business failures (payment declined, insufficient inventory)

To refuse a command so that it completes without a retry or a dead letter and the sender is told why, throw
`CommandRefusedException`: see [Command refusal](command-refusal.md).

---

## Async/Await Patterns

### ValueTask vs Task

Use `ValueTask<T>` for receptor signatures:

```csharp{title="ValueTask vs Task" description="Use ValueTask<T> for receptor signatures:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Receptors", "ValueTask", "Task"] unverified="signature guidance — the Task<T> variant is an intentional counter-example"}
// ✅ CORRECT - ValueTask<T>
public async ValueTask<OrderCreated> HandleAsync(
    CreateOrder message,
    CancellationToken ct = default) {
    // ...
}

// ❌ WRONG - Task<T>
public async Task<OrderCreated> HandleAsync(
    CreateOrder message,
    CancellationToken ct = default) {
    // ...
}
```

**Why ValueTask?**
- Can complete synchronously (no heap allocation for sync paths)
- Can be cached/pooled
- Better performance for hot paths

### Cancellation Token

Always accept and pass `CancellationToken`:

```csharp{title="Cancellation Token" description="Always accept and pass CancellationToken:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Receptors", "Cancellation", "Token"] unverified="illustrative cancellation-token pattern — guidance snippet, not a framework unit under test"}
public async ValueTask<OrderCreated> HandleAsync(
    CreateOrder message,
    CancellationToken ct = default) {  // Accept ct

    await using var conn = _db.CreateConnection();

    // Pass ct to all async operations
    var customer = await conn.QuerySingleOrDefaultAsync<Customer>(
        "SELECT * FROM customers WHERE customer_id = @CustomerId",
        new { message.CustomerId },
        ct  // ← Pass cancellation token
    );

    // ...
}
```

**Benefits**:
- Request cancellation support
- Graceful shutdown
- Resource cleanup

---

## Testing Receptors

### Unit Tests

Test receptors in isolation:

```csharp{title="Unit Tests" description="Test receptors in isolation:" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Receptors", "Unit", "Tests"] unverified="illustrative test-authoring example — shows how to unit-test a receptor"}
public class CreateOrderReceptorTests {
    [Test]
    public async Task HandleAsync_ValidOrder_ReturnsOrderCreatedAsync() {
        // Arrange
        var logger = new NullLogger<CreateOrderReceptor>();
        var receptor = new CreateOrderReceptor(logger);

        var command = new CreateOrder(
            CustomerId: TrackedGuid.New(),
            Items: [
                new OrderLineItem(TrackedGuid.New(), 2, 19.99m),
                new OrderLineItem(TrackedGuid.New(), 1, 49.99m)
            ]
        );

        // Act
        var result = await receptor.HandleAsync(command);

        // Assert
        await Assert.That(result.OrderId).IsNotEqualTo(Guid.Empty);
        await Assert.That(result.CustomerId).IsEqualTo(command.CustomerId);
        await Assert.That(result.Items.Length).IsEqualTo(2);
        await Assert.That(result.Total).IsEqualTo(89.97m);  // (2 * 19.99) + 49.99
    }

    [Test]
    public async Task HandleAsync_EmptyItems_ThrowsValidationExceptionAsync() {
        // Arrange
        var logger = new NullLogger<CreateOrderReceptor>();
        var receptor = new CreateOrderReceptor(logger);

        var command = new CreateOrder(
            CustomerId: TrackedGuid.New(),
            Items: []  // Empty!
        );

        // Act & Assert
        await Assert.That(async () => await receptor.HandleAsync(command))
            .ThrowsException<ValidationException>()
            .WithMessage("Order must contain at least one item");
    }
}
```

### Mocking Dependencies

Use mocks for external dependencies:

```csharp{title="Mocking Dependencies" description="Use mocks for external dependencies:" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Receptors", "Mocking", "Dependencies"] unverified="illustrative test-authoring example — mocking dependencies in receptor tests"}
public class CancelOrderReceptorTests {
    [Test]
    public async Task HandleAsync_ExistingOrder_ReturnsOrderCancelledAsync() {
        // Arrange
        var mockDb = CreateMockDb();  // Returns mock with test data
        var logger = new NullLogger<CancelOrderReceptor>();
        var receptor = new CancelOrderReceptor(mockDb, logger);

        var command = new CancelOrder(
            OrderId: TestData.ExistingOrderId,
            Reason: "Customer request"
        );

        // Act
        var result = await receptor.HandleAsync(command);

        // Assert
        await Assert.That(result.OrderId).IsEqualTo(command.OrderId);
        await Assert.That(result.Reason).IsEqualTo("Customer request");
    }

    [Test]
    public async Task HandleAsync_NonExistentOrder_ThrowsNotFoundExceptionAsync() {
        // Arrange
        var mockDb = CreateMockDb();  // Returns null for non-existent order
        var logger = new NullLogger<CancelOrderReceptor>();
        var receptor = new CancelOrderReceptor(mockDb, logger);

        var command = new CancelOrder(
            OrderId: TrackedGuid.New(),  // Doesn't exist
            Reason: "Customer request"
        );

        // Act & Assert
        await Assert.That(async () => await receptor.HandleAsync(command))
            .ThrowsException<NotFoundException>();
    }
}
```

---

## Advanced Patterns

### Pattern: Multi-Step Validation

```csharp{title="Pattern: Multi-Step Validation" description="Pattern: Multi-Step Validation" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Receptors", "Pattern:", "Multi-Step"] unverified="illustrative application receptor — multi-step DB validation, not a framework unit under test"}
public class ReserveInventoryReceptor : IReceptor<ReserveInventory, InventoryReserved> {
    private readonly IDbConnectionFactory _db;
    private readonly ILogger<ReserveInventoryReceptor> _logger;

    public async ValueTask<InventoryReserved> HandleAsync(
        ReserveInventory message,
        CancellationToken ct = default) {

        // Step 1: Validate order exists
        var order = await ValidateOrderExistsAsync(message.OrderId, ct);

        // Step 2: Check inventory levels
        var inventoryChecks = await CheckInventoryLevelsAsync(order.Items, ct);

        // Step 3: Validate all items in stock
        ValidateAllItemsInStock(inventoryChecks);

        // Step 4: Reserve inventory (business logic)
        var reservations = await CreateReservationsAsync(
            message.OrderId,
            inventoryChecks,
            ct
        );

        // Return event
        return new InventoryReserved(
            OrderId: message.OrderId,
            Reservations: reservations,
            ReservedAt: DateTimeOffset.UtcNow
        );
    }

    private async Task<Order> ValidateOrderExistsAsync(Guid orderId, CancellationToken ct) {
        await using var conn = _db.CreateConnection();
        var order = await conn.QuerySingleOrDefaultAsync<Order>(
            "SELECT * FROM orders WHERE order_id = @OrderId",
            new { OrderId = orderId },
            ct
        );

        if (order is null) {
            throw new NotFoundException($"Order {orderId} not found");
        }

        return order;
    }

    private async Task<InventoryCheck[]> CheckInventoryLevelsAsync(
        OrderLineItem[] items,
        CancellationToken ct) {

        await using var conn = _db.CreateConnection();

        var checks = new List<InventoryCheck>();

        foreach (var item in items) {
            var available = await conn.ExecuteScalarAsync<int>(
                "SELECT available_quantity FROM inventory WHERE product_id = @ProductId",
                new { ProductId = item.ProductId },
                ct
            );

            checks.Add(new InventoryCheck(
                ProductId: item.ProductId,
                RequestedQuantity: item.Quantity,
                AvailableQuantity: available
            ));
        }

        return checks.ToArray();
    }

    private static void ValidateAllItemsInStock(InventoryCheck[] checks) {
        var outOfStock = checks.Where(c => c.AvailableQuantity < c.RequestedQuantity).ToArray();

        if (outOfStock.Length > 0) {
            var productIds = string.Join(", ", outOfStock.Select(c => c.ProductId));
            throw new InsufficientInventoryException(
                $"Insufficient inventory for products: {productIds}"
            );
        }
    }

    private async Task<Reservation[]> CreateReservationsAsync(
        Guid orderId,
        InventoryCheck[] checks,
        CancellationToken ct) {

        await using var conn = _db.CreateConnection();

        var reservations = new List<Reservation>();

        foreach (var check in checks) {
            await conn.ExecuteAsync(
                "UPDATE inventory SET available_quantity = available_quantity - @Quantity WHERE product_id = @ProductId",
                new { ProductId = check.ProductId, Quantity = check.RequestedQuantity },
                ct
            );

            reservations.Add(new Reservation(
                ProductId: check.ProductId,
                Quantity: check.RequestedQuantity
            ));
        }

        return reservations.ToArray();
    }
}

internal record InventoryCheck(
    Guid ProductId,
    int RequestedQuantity,
    int AvailableQuantity
);
```

### Pattern: Saga Coordination

```csharp{title="Pattern: Saga Coordination" description="Pattern: Saga Coordination" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Receptors", "Pattern:", "Saga"] unverified="illustrative saga-coordination receptor — application orchestration, not a framework unit under test"}
public class CompleteOrderReceptor : IReceptor<CompleteOrder, OrderCompleted> {
    private readonly IDispatcher _dispatcher;
    private readonly ILogger<CompleteOrderReceptor> _logger;

    public async ValueTask<OrderCompleted> HandleAsync(
        CompleteOrder message,
        CancellationToken ct = default) {

        // Step 1: Reserve inventory
        var inventoryResult = await _dispatcher.LocalInvokeAsync<ReserveInventory, InventoryReserved>(
            new ReserveInventory(message.OrderId),
            ct
        );

        try {
            // Step 2: Process payment
            var paymentResult = await _dispatcher.LocalInvokeAsync<ProcessPayment, PaymentResult>(
                new ProcessPayment(message.OrderId, message.Amount, message.PaymentMethod),
                ct
            );

            if (!paymentResult.IsSuccess) {
                // Compensate: Release inventory
                await _dispatcher.LocalInvokeAsync<ReleaseInventory, InventoryReleased>(
                    new ReleaseInventory(message.OrderId),
                    ct
                );

                throw new PaymentFailedException($"Payment declined: {paymentResult.ErrorCode}");
            }

            // Step 3: Create shipment
            var shipmentResult = await _dispatcher.LocalInvokeAsync<CreateShipment, ShipmentCreated>(
                new CreateShipment(message.OrderId),
                ct
            );

            return new OrderCompleted(
                OrderId: message.OrderId,
                CompletedAt: DateTimeOffset.UtcNow
            );

        } catch {
            // Compensate: Release inventory if anything fails
            await _dispatcher.LocalInvokeAsync<ReleaseInventory, InventoryReleased>(
                new ReleaseInventory(message.OrderId),
                ct
            );

            throw;
        }
    }
}
```

---

## Best Practices

### DO ✅

- ✅ Keep receptors **stateless** (no instance fields except injected dependencies)
- ✅ Use **constructor injection** for dependencies
- ✅ Validate early, fail fast
- ✅ Return **events** for commands (facts of what happened)
- ✅ Use **ValueTask<T>** for HandleAsync
- ✅ Always pass **CancellationToken** to async operations
- ✅ Log important decisions and errors
- ✅ Test receptors in isolation
- ✅ Extract complex validation into private methods
- ✅ Use **TrackedGuid.New()** for IDs (time-ordered UUIDv7)

### DON'T ❌

- ❌ Store state in instance fields (except injected dependencies)
- ❌ Call other receptors directly (use Dispatcher)
- ❌ Perform long-running operations (offload to background workers)
- ❌ Catch and suppress exceptions without logging
- ❌ Return null (throw exception or return error response)
- ❌ Mix read and write logic (use separate receptors)
- ❌ Ignore CancellationToken
- ❌ Use Guid.NewGuid() (use TrackedGuid.New() for time-ordered UUIDv7 IDs)

---

## Further Reading

**Core Concepts**:
- [Dispatcher](../dispatcher/dispatcher.md) - How to invoke receptors
- [Receptor Priority](receptor-priority.md) - Several receptors for one message, and their order
- [Command Refusal](command-refusal.md) - Refuse a command without a retry, and tell the sender
- [RPC Response Extraction](../dispatcher/rpc-extraction.md) - Extract specific types from tuple returns
- [Perspectives](../perspectives/perspectives.md) - Event listeners for read models
- [Message Context](../messages/message-context.md) - Correlation and causation tracking

**Messaging Patterns**:
- [Outbox Pattern](../../messaging/outbox-pattern.md) - Reliable event publishing
- [Inbox Pattern](../../messaging/inbox-pattern.md) - Exactly-once processing

**Testing**:
- Receptor Testing - Comprehensive testing guide

**Examples**:
- ECommerce: Order Service - Real-world receptor patterns

### For Contributors

Looking to extend or customize receptors? See:
- [Custom Receptors](../../extending/extensibility/custom-receptors.md) — Advanced patterns like streaming, lifecycle hooks, base classes, and performance optimization
- [Receptor Discovery](../../extending/source-generators/receptor-discovery.md) — How source generators discover and register receptors at compile time

---

*Version 1.0.0 - Foundation Release | Last Updated: 2024-12-12*

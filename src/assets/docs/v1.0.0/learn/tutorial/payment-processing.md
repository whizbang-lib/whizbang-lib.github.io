---
title: Payment Processing Service
pageType: tutorial
verifiedAgainstCommit: 1b31f58d
verifiedDate: 2026-07-16
version: 1.0.0
category: Tutorial
order: 4
description: >-
  Build the Payment Worker - payment gateway integration, distributed
  transactions, and compensation
tags: >-
  tutorial, payment-service, distributed-transactions, saga-pattern,
  compensation
codeReferences:
  - samples/ECommerce/ECommerce.PaymentWorker/Program.cs
  - >-
    samples/ECommerce/ECommerce.PaymentWorker/Receptors/ProcessPaymentReceptor.cs
  - samples/ECommerce/ECommerce.Contracts/Commands/ProcessPaymentCommand.cs
  - samples/ECommerce/ECommerce.Contracts/Events/PaymentProcessedEvent.cs
  - samples/ECommerce/ECommerce.Contracts/Events/PaymentFailedEvent.cs
testReferences:
  - >-
    samples/ECommerce/tests/ECommerce.PaymentWorker.Tests/ProcessPaymentReceptorTests.cs
lastMaintainedCommit: '01f07906'
---

# Payment Processing Service

Build the **Payment Worker** - a background service that reacts to `OrderCreatedEvent`, handles `ProcessPaymentCommand`, asks a simulated payment gateway, and returns `PaymentProcessedEvent` on success or `PaymentFailedEvent` for compensation.

:::note
This is **Part 3** of the ECommerce Tutorial. Complete [Inventory Service](inventory-service.md) first.
:::

---

## What You'll Build

```mermaid{caption="Payment worker flow — a ProcessPaymentCommand enters through the exactly-once wh_inbox, the receptor calls the gateway and writes the event store plus wh_outbox, which publishes PaymentProcessedEvent on success or PaymentFailedEvent for compensation."}
flowchart TD
    subgraph PSA["Payment Service Architecture"]
        ASB["Azure Service Bus"]
        Inbox["wh_inbox<br/>(Exactly-Once)"]
        Receptor["ProcessPaymentReceptor<br/>- Call gateway<br/>- Return success/failure"]
        EventStore["wh_event_store (Event Store)"]
        OutboxTable["wh_outbox (Outbox)"]
        Gateway["Payment Gateway API"]
        Processed["PaymentProcessedEvent"]
        Failed["PaymentFailedEvent"]

        ASB -->|"ProcessPaymentCommand"| Inbox
        Inbox --> Receptor
        Receptor --> Gateway
        Receptor --> EventStore
        Receptor --> OutboxTable
        OutboxTable --> Processed
        OutboxTable --> Failed
    end

    class ASB,OutboxTable layer-command
    class Inbox,Receptor layer-core
    class EventStore,Processed,Failed layer-event
    class Gateway layer-infrastructure
```

**Features**:
- ✅ Payment success/failure branching
- ✅ Compensation via `PaymentFailedEvent`
- ✅ Framework-managed inbox/outbox/event store
- ✅ Production-hardening patterns (gateway abstraction, retry, circuit breaker)

---

## Step 1: Define Messages

### ProcessPaymentCommand

**ECommerce.Contracts/Commands/ProcessPaymentCommand.cs**:

```csharp{title="ProcessPaymentCommand" description="**ECommerce." category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "ProcessPayment", "Command"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (ProcessPaymentReceptorTests), which is outside the core unit-test coverage map"}
using Whizbang.Core;

namespace ECommerce.Contracts.Commands;

/// <summary>
/// Command to process payment for an order after inventory is reserved
/// </summary>
public record ProcessPaymentCommand : ICommand {
  public required string OrderId { get; init; }
  public required string CustomerId { get; init; }
  public decimal Amount { get; init; }
}
```

### PaymentProcessedEvent

**ECommerce.Contracts/Events/PaymentProcessedEvent.cs**:

```csharp{title="PaymentProcessed Event" description="**ECommerce." category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "PaymentProcessed", "Event"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (ProcessPaymentReceptorTests), which is outside the core unit-test coverage map"}
using Whizbang.Core;

namespace ECommerce.Contracts.Events;

/// <summary>
/// Event published when payment is successfully processed
/// </summary>
public record PaymentProcessedEvent : IEvent {
  [StreamId]
  public required string OrderId { get; init; }
  public required string CustomerId { get; init; }
  public decimal Amount { get; init; }
  public required string TransactionId { get; init; }
}
```

### PaymentFailedEvent (Compensation)

**ECommerce.Contracts/Events/PaymentFailedEvent.cs**:

```csharp{title="PaymentFailed Event (Compensation)" description="**ECommerce." category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "PaymentFailed", "Event"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (ProcessPaymentReceptorTests), which is outside the core unit-test coverage map"}
using Whizbang.Core;

namespace ECommerce.Contracts.Events;

/// <summary>
/// Event published when payment processing fails
/// </summary>
public record PaymentFailedEvent : IEvent {
  [StreamId]
  public required string OrderId { get; init; }
  public required string CustomerId { get; init; }
  public required string Reason { get; init; }
}
```

---

## Step 2: Persistence (Framework-Managed)

:::updated
Earlier drafts hand-wrote a `payments` table plus outbox SQL. The sample's `PaymentDbContext` uses the `[WhizbangDbContext]` attribute — `wh_inbox`, `wh_outbox`, and `wh_event_store` are created by `EnsureWhizbangDatabaseInitializedAsync()`. Payment history lives in the event stream; add a perspective if you need a queryable `payments` read model.
:::

---

## Step 3: Implement Receptor

**ECommerce.PaymentWorker/Receptors/ProcessPaymentReceptor.cs**:

```csharp{title="Step 3: Implement Receptor" description="**ECommerce." category="Example" difficulty="ADVANCED" tags=["Learn", "Tutorial", "Step", "Implement"] unverified="tutorial worked-example — exercised by the ECommerce sample suite (ProcessPaymentReceptorTests), which is outside the core unit-test coverage map"}
using ECommerce.Contracts.Commands;
using ECommerce.Contracts.Events;
using ECommerce.PaymentWorker.Payments;
using Microsoft.Extensions.Logging;
using Whizbang.Core;

namespace ECommerce.PaymentWorker.Receptors;

/// <summary>
/// Handles ProcessPaymentCommand and returns the payment's outcome: PaymentProcessedEvent or PaymentFailedEvent.
/// </summary>
public class ProcessPaymentReceptor(IPaymentGateway gateway, ILogger<ProcessPaymentReceptor> logger) : IReceptor<ProcessPaymentCommand, IEvent> {

  public async ValueTask<IEvent> HandleAsync(
    ProcessPaymentCommand message,
    CancellationToken cancellationToken = default) {

    logger.LogInformation(
      "Processing payment of ${Amount} for customer {CustomerId} and order {OrderId}",
      message.Amount,
      message.CustomerId,
      message.OrderId);

    var authorization = await gateway.AuthorizeAsync(message, cancellationToken);

    if (authorization.TransactionId is { } transactionId) {
      logger.LogInformation(
        "Payment processed successfully for order {OrderId} with transaction {TransactionId}",
        message.OrderId,
        transactionId);

      return new PaymentProcessedEvent {
        OrderId = message.OrderId,
        CustomerId = message.CustomerId,
        Amount = message.Amount,
        TransactionId = transactionId
      };
    }

    var reason = authorization.DeclineReason ?? "Declined";
    logger.LogWarning(
      "Payment failed for order {OrderId}: {Reason}",
      message.OrderId,
      reason);

    return new PaymentFailedEvent {
      OrderId = message.OrderId,
      CustomerId = message.CustomerId,
      Reason = reason
    };
  }
}
```

The command comes from `OrderPaymentReceptor` (**ECommerce.PaymentWorker/Receptors/OrderPaymentReceptor.cs**), an `IReceptor<OrderCreatedEvent, ProcessPaymentCommand>` that reacts to the Order Service's event and returns the command with the order's id, customer and `TotalAmount`. Whizbang cascades a returned command as it does a returned event, so it reaches `ProcessPaymentReceptor`.

The gateway is the sample's stand-in for a payment provider (**ECommerce.PaymentWorker/Payments/**):

```csharp{title="Step 3: Simulated Payment Gateway" description="**ECommerce." category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Step", "Payment"] unverified="tutorial worked-example, exercised by the ECommerce sample suite (ProcessPaymentReceptorTests), which is outside the core unit-test coverage map"}
public interface IPaymentGateway {
  ValueTask<PaymentAuthorization> AuthorizeAsync(ProcessPaymentCommand payment, CancellationToken cancellationToken = default);
}

public readonly record struct PaymentAuthorization(string? TransactionId, string? DeclineReason) {
  public bool Approved => TransactionId is not null;
  public static PaymentAuthorization Approve(string transactionId) => new(transactionId, null);
  public static PaymentAuthorization Decline(string reason) => new(null, reason);
}

public sealed class SimulatedPaymentGateway : IPaymentGateway {
  /// <summary>A payment above this amount is declined.</summary>
  public const decimal DECLINE_ABOVE = 1000m;

  /// <summary>The reason given for a declined payment.</summary>
  public const string DECLINE_REASON = "Insufficient funds";

  public ValueTask<PaymentAuthorization> AuthorizeAsync(ProcessPaymentCommand payment, CancellationToken cancellationToken = default) =>
    ValueTask.FromResult(payment.Amount > DECLINE_ABOVE
      ? PaymentAuthorization.Decline(DECLINE_REASON)
      : PaymentAuthorization.Approve($"TXN-{Guid.CreateVersion7():N}"));
}
```

The rule is deterministic, so both outcomes of the order flow can be seen on demand: an order of up to 1000 is approved, and an order above 1000 is declined.

**Key patterns**:
- ✅ **Success/failure branching**: the receptor returns `PaymentProcessedEvent` OR `PaymentFailedEvent`, so its response type is `IEvent`
- ✅ **Returning is emitting**: Whizbang [cascades](../../fundamentals/dispatcher/message-cascade) whichever event is returned (stores it and sends it to the other services). The receptor takes no `IDispatcher`: returning an event and also publishing it would emit it twice
- ✅ **A declined payment is an outcome, not a fault**: it is returned as `PaymentFailedEvent`, not thrown, and the command is handled once either way. A throw would have the command retried, and each retry could emit another outcome for the same order
- ✅ **Compensation trigger**: `PaymentFailedEvent` drives the customer notification in the sample, and can drive inventory release downstream
- ✅ **`TransactionId` is a gateway reference string** — Whizbang message/stream ids are generated by the framework (UUIDv7); don't hand-roll them

---

## Step 4: Production Hardening (Optional)

The sample simulates the gateway behind its small `IPaymentGateway`. In production, a gateway abstraction usually carries more (idempotency keys, currency, refunds), and its calls are wrapped with retry + circuit breaker policies. These are standard .NET patterns (Polly); Whizbang doesn't dictate them.

**A fuller gateway abstraction** (illustrative, not the sample's interface):

```csharp{title="Step 4: Payment Gateway Abstraction" description="**ECommerce." category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Step", "Payment"] unverified="optional production-hardening pattern — illustrative gateway abstraction, not implemented in the sample or exercised by a test"}
namespace ECommerce.PaymentWorker.Services;

public interface IPaymentGateway {
  Task<PaymentResult> ChargeAsync(
    string idempotencyKey,
    decimal amount,
    string currency,
    string paymentMethod,
    CancellationToken ct = default
  );

  Task<RefundResult> RefundAsync(
    string transactionId,
    decimal amount,
    CancellationToken ct = default
  );
}

public record PaymentResult(
  bool Success,
  string? TransactionId,
  string? ErrorCode,
  string? ErrorMessage
);

public record RefundResult(
  bool Success,
  string? RefundId,
  string? ErrorMessage
);
```

**Retry + circuit breaker (Polly)**:

```csharp{title="Retry Logic with Polly" description="Retry Logic with Polly" category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Retry", "Logic"] unverified="optional production-hardening pattern — standard .NET Polly retry/circuit-breaker, not exercised by a Whizbang test"}
// Exponential backoff: 2s, 4s, 8s
var retryPolicy = Policy
  .Handle<HttpRequestException>()
  .WaitAndRetryAsync(
    retryCount: 3,
    sleepDurationProvider: attempt => TimeSpan.FromSeconds(Math.Pow(2, attempt))
  );

// Open circuit after 5 failures, half-open after 30s
var circuitBreaker = Policy
  .Handle<HttpRequestException>()
  .CircuitBreakerAsync(
    exceptionsAllowedBeforeBreaking: 5,
    durationOfBreak: TimeSpan.FromSeconds(30)
  );

var result = await circuitBreaker.ExecuteAsync(() =>
  retryPolicy.ExecuteAsync(() =>
    gateway.ChargeAsync(idempotencyKey, amount, "usd", paymentMethod, ct)
  )
);
```

**When to retry**:
- ✅ Network errors (transient)
- ✅ Gateway timeouts (transient)
- ❌ Invalid card (permanent)
- ❌ Insufficient funds (permanent)

**Idempotency**: pass a stable idempotency key (e.g., derived from `OrderId`) to the gateway so redelivered commands can't double-charge. Whizbang's `wh_inbox` already dedupes redelivered messages before your receptor runs — the gateway key is defense-in-depth for the external call.

---

## Step 5: Service Configuration

**ECommerce.PaymentWorker/Program.cs** (condensed from the sample):

```csharp{title="Step 5: Service Configuration" description="**ECommerce." category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Step", "Service"] unverified="host/DI wiring — not exercised by a test"}
using Whizbang.Core;
using Whizbang.Core.Generated;
using Whizbang.Data.EFCore.Postgres;
using Whizbang.Transports.AzureServiceBus;
using ECommerce.Contracts.Generated;
using ECommerce.PaymentWorker;
using ECommerce.PaymentWorker.Generated;

var builder = Host.CreateApplicationBuilder(args);

builder.AddServiceDefaults();

var serviceBusConnection = builder.Configuration.GetConnectionString("servicebus")
    ?? throw new InvalidOperationException("Azure Service Bus connection string 'servicebus' not found");

builder.Services.AddAzureServiceBusTransport(serviceBusConnection);
builder.Services.AddAzureServiceBusHealthChecks();

// Unified Whizbang API: routing + EF Core Postgres driver + transport consumer
_ = builder.Services
  .AddWhizbang()
  .WithRouting(routing => {
    // The events this worker reacts to need no SubscribeTo: the topic of every event namespace its receptors
    // handle (ecommerce.contracts.events) is subscribed automatically.
    routing.OwnDomains("ecommerce.payment.commands");
  })
  .WithEFCore<PaymentDbContext>()
  .WithDriver.Postgres
  .AddTransportConsumer();

builder.Services.AddReceptors();
builder.Services.AddWhizbangDispatcher();

// The payment provider: the sample's stand-in approves every payment up to
// SimulatedPaymentGateway.DECLINE_ABOVE and declines a larger one.
builder.Services.AddSingleton<ECommerce.PaymentWorker.Payments.IPaymentGateway, ECommerce.PaymentWorker.Payments.SimulatedPaymentGateway>();

var host = builder.Build();

using (var scope = host.Services.CreateScope()) {
  var dbContext = scope.ServiceProvider.GetRequiredService<PaymentDbContext>();
  var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
  await dbContext.EnsureWhizbangDatabaseInitializedAsync(logger);
}

host.Run();
```

---

## Step 6: Test the Flow

### 1. Update Aspire Configuration

**ECommerce.AppHost/Program.cs** (excerpt matching the sample):

```csharp{title="Update Aspire Configuration" description="**ECommerce." category="Example" difficulty="BEGINNER" tags=["Learn", "Tutorial", "Update", "Aspire"] unverified="host/DI wiring — Aspire orchestration config, not exercised by a test"}
var paymentDb = postgres.AddDatabase("paymentdb");

// No topic or subscription is added by hand: the loop over FleetTopology.Topics (see Part 1) declares the payment
// worker's subscriptions from its entry in FleetTopology.Services:
//   _consumer("payment", "ECommerce.PaymentWorker", handlesCommands: true)

var paymentWorker = builder.AddProject("paymentworker", "../ECommerce.PaymentWorker/ECommerce.PaymentWorker.csproj")
    .WithReference(paymentDb, "db")
    .WithReference(messagingInfra)
    .WaitFor(paymentDb)
    .WaitFor(messagingInfra);
```

### 2. Create Order (Full Flow)

```bash{title="Create Order (Full Flow)" description="Create Order (Full Flow)" category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Create", "Order"]}
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "0195b3f0-1234-7abc-8def-0123456789ab",
    "lineItems": [
      { "productId": "0195b3f0-5678-7abc-8def-0123456789ab", "productName": "Widget", "quantity": 2, "unitPrice": 19.99 }
    ]
  }'
```

### 3. Observe Distributed Transaction

Aspire Dashboard shows:
1. **Order Service**: `OrderCreatedEvent` published
2. **Inventory Worker**: `InventoryReservedEvent` published
3. **Payment Worker**: `OrderCreatedEvent` received, `ProcessPaymentCommand` handled
4. **Payment Worker**: `PaymentProcessedEvent` published (or `PaymentFailedEvent`, for an order total above 1000)

### 4. Verify Payment Events

```sql{title="Verify Payment" description="Verify Payment" category="Example" difficulty="BEGINNER" tags=["Learn", "Tutorial", "Verify", "Payment"]}
SELECT stream_id, event_type, created_at
FROM wh_event_store
WHERE event_type LIKE '%Payment%'
ORDER BY created_at DESC;
```

---

## Key Concepts

### Saga Pattern - Distributed Transactions

```mermaid{caption="Order saga happy path — each command produces an event that triggers the next command, from order creation through inventory, payment, shipment, and notification."}
flowchart TD
    subgraph HappyPath["Saga: Order Processing (Happy Path)"]
        H1["CreateOrderCommand"] --> H2["OrderCreatedEvent"]
        H2 --> H3["ReserveInventoryCommand"] --> H4["InventoryReservedEvent"]
        H4 --> H5["ProcessPaymentCommand"] --> H6["PaymentProcessedEvent"]
        H6 --> H7["CreateShipmentCommand"] --> H8["ShipmentCreatedEvent"]
        H8 --> H9["SendNotificationCommand"] --> H10["NotificationSentEvent"]
    end

    class H1,H3,H5,H7,H9 layer-command
    class H2,H4,H6,H8,H10 layer-event
```

```mermaid{caption="Order saga compensation — a PaymentFailedEvent drives a ReleaseInventoryCommand, unwinding the reserved inventory when payment fails."}
flowchart TD
    subgraph Compensation["Saga: Payment Failure (Compensation)"]
        C1["CreateOrderCommand"] --> C2["OrderCreatedEvent"]
        C2 --> C3["ReserveInventoryCommand"] --> C4["InventoryReservedEvent"]
        C4 --> C5["ProcessPaymentCommand"] --> C6["PaymentFailedEvent"]
        C6 --> C7["ReleaseInventoryCommand"] --> C8["InventoryReleasedEvent"]
    end

    class C1,C3,C5,C7 layer-command
    class C2,C4,C6,C8 layer-event
```

**Compensating transactions**:
- `PaymentFailedEvent` → release inventory (return stock to available)
- Order cancellation → refund payment via the gateway

### Circuit Breaker States

- **Closed**: Normal operation
- **Open**: Gateway unavailable, fail fast
- **Half-Open**: Test if gateway recovered

---

## Testing

The real tests live in **tests/ECommerce.PaymentWorker.Tests/ProcessPaymentReceptorTests.cs**. The receptor is given a fake `IPaymentGateway` with a fixed answer, so each outcome is tested directly, by asserting on the returned event:

```csharp{title="Unit Test - Payment Receptor" description="Unit Test - Payment Receptor" category="Example" difficulty="INTERMEDIATE" tags=["Learn", "Tutorial", "Unit", "Test"] unverified="tutorial worked-example test — the ECommerce sample suite (ProcessPaymentReceptorTests), which is outside the core unit-test coverage map"}
private static readonly ProcessPaymentCommand _payment = new() {
  OrderId = "order-123",
  CustomerId = "customer-456",
  Amount = 99.99m
};

[Test]
public async Task HandleAsync_ApprovedPayment_ReturnsPaymentProcessedEventToBeCascadedAsync() {
  var gateway = new FixedGateway(PaymentAuthorization.Approve("TXN-1"));
  var receptor = new ProcessPaymentReceptor(gateway, NullLogger<ProcessPaymentReceptor>.Instance);

  var result = await receptor.HandleAsync(_payment, CancellationToken.None);

  // The returned event is the one Whizbang cascades. The receptor takes no dispatcher, so it cannot publish a
  // second copy of it.
  await Assert.That(result).IsTypeOf<PaymentProcessedEvent>();
  var processed = (PaymentProcessedEvent)result;
  await Assert.That(processed.OrderId).IsEqualTo("order-123");
  await Assert.That(processed.TransactionId).IsEqualTo("TXN-1");
  await Assert.That(gateway.Asked).IsEquivalentTo([_payment]);
}

[Test]
public async Task HandleAsync_DeclinedPayment_ReturnsPaymentFailedEvent_AndDoesNotThrowAsync() {
  var receptor = new ProcessPaymentReceptor(new FixedGateway(PaymentAuthorization.Decline("Card expired")), NullLogger<ProcessPaymentReceptor>.Instance);

  var result = await receptor.HandleAsync(_payment, CancellationToken.None);

  // A declined payment is an outcome, not a fault: a throw would have the command retried, and each retry could
  // emit another outcome for the same order.
  await Assert.That(result).IsTypeOf<PaymentFailedEvent>();
  await Assert.That(((PaymentFailedEvent)result).Reason).IsEqualTo("Card expired");
}

/// <summary>A gateway that gives one fixed answer and records what it was asked.</summary>
private sealed class FixedGateway(PaymentAuthorization answer) : IPaymentGateway {
  public List<ProcessPaymentCommand> Asked { get; } = [];

  public ValueTask<PaymentAuthorization> AuthorizeAsync(ProcessPaymentCommand payment, CancellationToken cancellationToken = default) {
    Asked.Add(payment);
    return ValueTask.FromResult(answer);
  }
}
```

---

## Next Steps

Continue to **[Notification Service](notification-service.md)** to:
- Handle `SendNotificationCommand`
- Return `NotificationSentEvent`
- Integrate with email/SMS providers

---

## Key Takeaways

✅ **Success/Failure Events** - `PaymentProcessedEvent` vs `PaymentFailedEvent`, each returned (never thrown) and handled once
✅ **Compensation** - Failure events trigger inventory release
✅ **Framework Dedup** - `wh_inbox` prevents double-processing; gateway idempotency keys add defense-in-depth
✅ **Retry Logic** - Exponential backoff for transient failures (Polly)
✅ **Circuit Breaker** - Fail fast when the gateway is down
✅ **Gateway Abstraction** - Swap payment providers easily

---

*Version 1.0.0 - Foundation Release | Last Updated: 2026-07-16*

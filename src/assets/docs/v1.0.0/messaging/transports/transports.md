---
title: Transports Component
pageType: overview
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Components
order: 9
description: >-
  The ITransport abstraction - capabilities, publishing, batch subscriptions,
  and bulk publishing across in-process and broker transports
tags: 'transports, messaging, in-process, communication, bulk-publish, batch-subscribe'
codeReferences:
  - src/Whizbang.Core/Transports/ITransport.cs
  - src/Whizbang.Core/Transports/TransportCapabilities.cs
  - src/Whizbang.Core/Transports/TransportDestination.cs
  - src/Whizbang.Core/Transports/InProcessTransport.cs
  - src/Whizbang.Core/Workers/TransportBatchCollector.cs
  - src/Whizbang.Core/Transports/ITransportManager.cs
  - src/Whizbang.Core/Transports/ISubscription.cs
  - src/Whizbang.Core/Transports/IMessageSerializer.cs
  - src/Whizbang.Core/Transports/BulkPublish.cs
  - src/Whizbang.Core/Workers/IMessagePublishStrategy.cs
  - src/Whizbang.Core/Workers/TransportPublishStrategy.cs
  - src/Whizbang.Core/Workers/OutboxDrainWorker.cs
testReferences:
  - tests/Whizbang.Transports.Component.Tests/ITransportTests.cs
  - tests/Whizbang.Transports.Tests/TransportCapabilitiesTests.cs
  - tests/Whizbang.Transports.Tests/TransportDestinationTests.cs
  - tests/Whizbang.Transports.Component.Tests/InProcessTransportTests.cs
  - tests/Whizbang.Transports.Tests/ISubscriptionTests.cs
  - tests/Whizbang.Core.Component.Tests/Resilience/SubscriptionRetryHelperDisconnectWindowTests.cs
  - tests/Whizbang.Transports.AzureServiceBus.Tests/AzureServiceBusTransportLivenessWiringTests.cs
  - tests/Whizbang.Transports.Tests/BulkPublishTests.cs
  - tests/Whizbang.Transports.Component.Tests/SubscribeBatchTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportBatchCollectorTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportBatchCollectorFailureTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/TransportPublishStrategyTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MessagePublishStrategyTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxDrainWorkerTests.cs
lastMaintainedCommit: '01f07906'
---

# Transports Component

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Status](https://img.shields.io/badge/status-stable-green)

## Overview

Transports provide the communication layer in Whizbang, enabling message exchange between services. Three transport drivers ship today:

- **In-process** (`InProcessTransport`) - direct in-memory delivery for tests and single-process apps
- **RabbitMQ** (`RabbitMQTransport`) - see [RabbitMQ Transport](rabbitmq.md)
- **Azure Service Bus** (`AzureServiceBusTransport`) - see [Azure Service Bus Transport](azure-service-bus.md)

All three implement the same `ITransport` interface, so application code and the outbox/inbox workers are transport-agnostic.

## What is a Transport?

A Transport:
- **Carries** message envelopes between services
- **Handles** wire serialization and deserialization (AOT-safe, via `JsonContextRegistry`)
- **Manages** connections and channels
- **Declares** its delivery guarantees through capability flags

Think of transports as the postal service of your application - they ensure messages get from sender to receiver reliably.

## Core Interface

The real `ITransport` surface (`src/Whizbang.Core/Transports/ITransport.cs`):

```csharp{title="ITransport interface" description="The transport abstraction: initialization, capabilities, publish, batch subscribe, request/response, and bulk publish" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Core", "Interface"] tests=["ITransportTests.ITransport_Capabilities_ReturnsTransportCapabilitiesAsync", "ITransportTests.ITransport_PublishAsync_WithValidMessage_CompletesSuccessfullyAsync", "ITransportTests.ITransport_SubscribeBatchAsync_RegistersHandler_ReturnsSubscriptionAsync", "ITransportTests.ITransport_PublishBatchAsync_WithoutBulkPublishCapability_ThrowsNotSupportedExceptionAsync"]}
public interface ITransport {
    // Lifecycle
    bool IsInitialized { get; }
    Task InitializeAsync(CancellationToken cancellationToken = default);

    // Cheap, non-throwing broker-reachability probe for the managed-resource
    // health model. Default returns IsInitialized; live-connection transports
    // override it (RabbitMQ: IConnection.IsOpen, ASB: !ServiceBusClient.IsClosed).
    ValueTask<bool> CheckConnectivityAsync(CancellationToken cancellationToken = default);

    // What this transport supports (flags)
    TransportCapabilities Capabilities { get; }

    // Max wire size in bytes; null = no limit relevant to offload decisions.
    // Size-aware strategies (body offload / claim-check) read this pre-flight.
    long? MaxMessageSizeBytes => null;

    // Fire-and-forget publish of one envelope
    Task PublishAsync(
        IMessageEnvelope envelope,
        TransportDestination destination,
        string? envelopeType = null,
        ReadOnlyMemory<byte>? preSerializedBytes = null,
        CancellationToken cancellationToken = default);

    // Subscribe with transport-level batch collection: the handler is invoked
    // once per batch (size reached, sliding window, or hard max timeout)
    Task<ISubscription> SubscribeBatchAsync(
        Func<IReadOnlyList<TransportMessage>, CancellationToken, Task> batchHandler,
        TransportDestination destination,
        TransportBatchOptions batchOptions,
        CancellationToken cancellationToken = default);

    // Push subscription on the broker's dead-letter queue.
    // Default implementation throws NotSupportedException (polling fallback).
    Task<ISubscription> SubscribeToDeadLetterAsync(
        Func<TransportMessage, CancellationToken, Task> handler,
        TransportDestination destination,
        CancellationToken cancellationToken = default);

    // Request/response pattern
    Task<IMessageEnvelope> SendAsync<TRequest, TResponse>(
        IMessageEnvelope requestEnvelope,
        TransportDestination destination,
        CancellationToken cancellationToken = default)
        where TRequest : notnull where TResponse : notnull;

    // Bulk publish (see the Bulk Publishing section below).
    // Default implementation throws NotSupportedException.
    Task<IReadOnlyList<BulkPublishItemResult>> PublishBatchAsync(
        IReadOnlyList<BulkPublishItem> items,
        TransportDestination destination,
        CancellationToken cancellationToken = default);
}
```

Two members ship as **default interface implementations**, so custom transports keep compiling without them:

- `CheckConnectivityAsync` — a health probe consumed by the managed-resource health model (`ConnectivityHealthSource`). The default returns `IsInitialized`; RabbitMQ and Azure Service Bus override it to detect connections that dropped *after* initialization.

### Push dead-letter subscription {#dlq-push-subscription}

`SubscribeToDeadLetterAsync` opens a push subscription on the broker's dead-letter queue or subqueue, eliminating the polling latency of `TransportDeadLetterDrainWorker`. The default throws `NotSupportedException`, which keeps the worker on its polling fallback (`TransportDeadLetterDrainWorkerOptions.IntervalMinutes`). No shipped transport overrides it yet, so all three rely on the polling drain worker.

### TransportMessage {#transport-message}

`TransportMessage` is a lightweight value type pairing a deserialized `IMessageEnvelope` with its assembly-qualified envelope type name:

```csharp{title="TransportMessage" description="A deserialized transport message ready for batch processing" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Batching"] unverified="verified by SubscribeBatchTests, which is outside the current coverage map"}
public readonly record struct TransportMessage(
    IMessageEnvelope Envelope,
    string? EnvelopeType
) {
    public JsonElement? ReceivedPayload { get; init; }
}
```

`ReceivedPayload` is the payload exactly as its sender wrote it. The typed envelope has only the fields this
service's build knows, so a consumer that stored the typed payload would drop the rest for good. The consumer
stores `ReceivedPayload` instead, so a service on an older build keeps every field a newer sender added, and
finds them once it is upgraded. The same holds for a body restored from offload storage, the children of a
composite and the body kept with a dead letter.
{verified: TransportConsumerWorkerUnstorableMessageTests.Message_WithAFieldThisBuildDoesNotHave_IsStoredAsSentAsync, TransportConsumerWorkerUnstorableMessageTests.OffloadedMessage_WithAFieldThisBuildDoesNotHave_IsStoredAsSentAsync, TransportConsumerWorkerUnstorableMessageTests.Composite_ChildWithAFieldThisBuildDoesNotHave_KeepsItThroughFanoutAsync, TransportConsumerWorkerUnstorableMessageTests.DeadLetteredMessage_WithAFieldThisBuildDoesNotHave_KeepsItInItsBodyAsync}

A custom transport that reads typed envelopes gets both from `ReceivedEnvelopeReader.TryReadTyped`:

```csharp{title="Reading a typed envelope in a custom transport" description="Hand on the payload as it was sent, beside the typed envelope" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports"] tests=["ReceivedEnvelopeReaderTests.TryReadTyped_AFieldThisBuildDoesNotHave_IsInTheReceivedPayloadAsync"]}
var envelope = ReceivedEnvelopeReader.TryReadTyped(body, typeInfo, out var receivedPayload);
if (envelope is not null) {
    await batchHandler(
        [new TransportMessage(envelope, envelopeType) { ReceivedPayload = receivedPayload }], cancellationToken);
}
```

A payload type with protected members is the exception: it is serialized before it is stored, because that is
what encrypts a member an older sender sent unencrypted.
{verified: ReceivedProtectedPayloadTests.AsSent_AProtectedType_IsLeftForTheSerializerToSealAsync, ReceivedProtectedPayloadTests.Fanout_AProtectedChildSentInTheClear_IsStoredSealedAsync}

A transport hands the batch handler every message whose body is a valid envelope, and settles the message
with the broker only after the handler returns, because the handler is what stores it. When the transport
cannot read the body as its typed envelope (no JSON context in this service describes the type, or the
typed read rejects the body), it reads it as received with `ReceivedEnvelopeReader`: a
`MessageEnvelope<JsonElement>` carrying the type the producer named, so the message is still stored. Only a
body that is not a readable envelope is refused, by dead-lettering it at the broker. See
[stored before settling](./transport-consumer#batch-handler).
{verified: ReceivedEnvelopeReaderTests.TryRead_AValidEnvelope_ReturnsItAsReceivedAsync, ReceivedEnvelopeReaderTests.TryRead_OptionsThatDescribeNoEnvelope_ReadsWithTheFrameworksOwnAsync, ReceivedEnvelopeReaderTests.TryRead_ABodyThatIsNotAnEnvelope_ReturnsNullAsync, ReceivedEnvelopeReaderTests.TryRead_AnEnvelopeWhoseIdIsNotAMessageId_ReturnsNullAsync}

### Transport Capabilities

`TransportCapabilities` is a `[Flags]` enum - transports combine the flags they support:

```csharp{title="TransportCapabilities flags" description="Capability flags a transport can declare" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Capabilities"] tests=["TransportCapabilitiesTests.TransportCapabilities_HasNoneValueAsync", "TransportCapabilitiesTests.TransportCapabilities_HasBulkPublishAsync", "TransportCapabilitiesTests.TransportCapabilities_AllFlag_ContainsAllCapabilitiesAsync", "TransportCapabilitiesTests.TransportCapabilities_CanCombineFlagsAsync"]}
[Flags]
public enum TransportCapabilities {
    None             = 0,
    RequestResponse  = 1 << 0,  // Send/Receive pattern
    PublishSubscribe = 1 << 1,  // Pub/sub pattern
    Streaming        = 1 << 2,  // IAsyncEnumerable streams
    Reliable         = 1 << 3,  // At-least-once delivery
    Ordered          = 1 << 4,  // Ordering within a stream/partition
    ExactlyOnce      = 1 << 5,  // Requires inbox/outbox dedup
    BulkPublish      = 1 << 6,  // Batch multiple messages per transport call
    MultiStreamBatch = 1 << 7,  // One batch may carry several streams, sent in the order given
    All = RequestResponse | PublishSubscribe | Streaming | Reliable | Ordered | ExactlyOnce | BulkPublish | MultiStreamBatch
}
```

| Transport | Declared capabilities |
|-----------|----------------------|
| `InProcessTransport` | `RequestResponse \| PublishSubscribe \| Ordered \| Reliable` |
| `RabbitMQTransport` | `PublishSubscribe \| Reliable \| BulkPublish \| MultiStreamBatch` (+ `Ordered` when Single Active Consumer is enabled) |
| `AzureServiceBusTransport` | `PublishSubscribe \| Reliable \| BulkPublish` (+ `Ordered` when sessions are enabled) |

## Transport Destinations

Where a message goes is expressed with `TransportDestination` - an address, an optional routing key, and optional transport-specific metadata:

```csharp{title="TransportDestination" description="Address, routing key, and metadata describing where a message is sent" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Destination"] tests=["TransportDestinationTests.TransportDestination_WithAddress_SetsAddressAsync", "TransportDestinationTests.TransportDestination_WithAddressAndRoutingKey_SetsPropertiesAsync", "TransportDestinationTests.TransportDestination_WithMetadata_SetsMetadataAsync", "TransportDestinationTests.TransportDestination_EmptyOrWhitespaceAddress_ThrowsArgumentExceptionAsync"]}
public record TransportDestination(
    string Address,                                        // queue/topic/exchange name (required, non-empty)
    string? RoutingKey = null,                             // e.g. "orders.created"
    IReadOnlyDictionary<string, JsonElement>? Metadata = null  // transport-specific extras
);
```

Each transport interprets these differently - see [Infrastructure Mapping](infrastructure-mapping.md) for the full per-transport breakdown.

## Message Envelopes

Messages travel as `IMessageEnvelope` instances. The concrete `MessageEnvelope<T>` requires an id, payload, dispatch context, and at least one hop:

```csharp{title="Constructing an envelope" description="MessageEnvelope<T> with its required properties" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Envelope"] tests=["MessageTracingTests.MessageEnvelope_Constructor_SetsAllPropertiesAsync", "MessageTracingTests.MessageEnvelope_RequiresAtLeastOneHopAsync"]}
var envelope = new MessageEnvelope<OrderCreatedEvent> {
    MessageId = MessageId.New(),
    Payload = new OrderCreatedEvent { OrderId = orderId, CustomerId = customerId },
    DispatchContext = new MessageDispatchContext {
        Mode = DispatchModes.Outbox,
        Source = MessageSource.Outbox
    },
    Hops = [
        new MessageHop {
            Type = HopType.Current,
            Timestamp = DateTimeOffset.UtcNow,
            Topic = "orders",
            ServiceInstance = ServiceInstanceInfo.Unknown
        }
    ]
};
```

:::info
In normal application code you rarely build envelopes by hand - the **Dispatcher** wraps your commands/events in envelopes and routes them through the outbox. Direct `ITransport` use is for infrastructure code and tests.
:::

## In-Process Transport

`InProcessTransport` delivers envelopes directly in memory - no serialization, no network. `PublishAsync` enqueues into each active subscription's batch collector; paused subscriptions are skipped. `SendAsync` implements request/response by subscribing to a per-request `response-{messageId}` destination before publishing the request.

```csharp{title="In-process publish and batch subscribe" description="Using InProcessTransport directly - the same ITransport calls work against RabbitMQ and Azure Service Bus" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "In-Process"] tests=["InProcessTransportTests.SubscribeBatchAsync_ReturnsActiveSubscriptionAsync", "InProcessTransportTests.PublishAsync_WithSingleSubscriber_InvokesHandlerAsync", "InProcessTransportTests.Subscription_PauseAsync_SetsIsActiveToFalseAsync", "InProcessTransportTests.Subscription_ResumeAsync_SetsIsActiveToTrueAsync", "InProcessTransportTests.Subscription_Dispose_RemovesHandlerFromTransportAsync"]}
var transport = new InProcessTransport();
await transport.InitializeAsync();

var destination = new TransportDestination("orders");

var subscription = await transport.SubscribeBatchAsync(
    batchHandler: (batch, ct) => {
        foreach (var message in batch) {
            Console.WriteLine($"Received {message.Envelope.MessageId}");
        }
        return Task.CompletedTask;
    },
    destination,
    new TransportBatchOptions { BatchSize = 1, SlideMs = 20, MaxWaitMs = 1000 });

await transport.PublishAsync(envelope, destination);

// ISubscription supports pause/resume and disposal
await subscription.PauseAsync();
await subscription.ResumeAsync();
subscription.Dispose();
```

`TransportBatchOptions` defaults: `BatchSize = 200`, `SlideMs = 20`, `MaxWaitMs = 1000`, `MaxRetryDelayMs = 30000`, `FailureLogIntervalMs = 60000`. The last two govern a batch whose handler throws ([failed flushes back off](transport-consumer.md#failed-flushes-back-off)).

### Batch window clock {#batch-clock}

{verified: SubscribeBatchTests.SubscribeBatchAsync_SlideWindowFlushesPartialBatchAsync, SubscribeBatchTests.Constructor_NullClock_ThrowsAsync, TransportBatchCollectorTests.Enqueue_FlushesOnSlidingWindowTimeoutAsync, TransportBatchCollectorTests.Enqueue_HardMaxIsNotPostponedByLaterArrivalsAsync, TransportBatchCollectorTests.Constructor_WithoutAClock_RunsOnTheSystemClockAsync}

Every batch subscription buffers into a `TransportBatchCollector<T>`, whose sliding window (`SlideMs`) and hard maximum (`MaxWaitMs`) are timers on a `TimeProvider`. `InProcessTransport` has three constructors:

| Constructor | Batch windows run on | A failed batch flush is |
|---|---|---|
| `new InProcessTransport()` | `TimeProvider.System` | Retried with a backoff, and not reported |
| `new InProcessTransport(TimeProvider timeProvider)` | The given clock. A null clock throws `ArgumentNullException` | Retried with a backoff, and not reported |
| `new InProcessTransport(TimeProvider timeProvider, ILogger<InProcessTransport>? logger, TransportMetrics? metrics)` | The given clock. A null clock throws `ArgumentNullException` | Retried with a backoff, logged at Warning to `logger` and counted on `metrics`; either may be null ([failed flushes back off](transport-consumer.md#failed-flushes-back-off)) {verified: TransportBatchCollectorFailureTests.InProcessTransport_HandlerThatKeepsFailing_IsLoggedAndBacksOffAsync} |

A test that passes a fake clock closes a partial batch by advancing that clock, with no sleep and no timing budget:

```csharp{title="Closing a batch window with a fake clock" description="An in-process transport on a fake clock: the partial batch is handed over only when the test moves time past SlideMs" category="Testing" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "In-Process", "TimeProvider", "Testing"] tests=["SubscribeBatchTests.SubscribeBatchAsync_SlideWindowFlushesPartialBatchAsync"]}
var clock = new FakeTimeProvider(); // Microsoft.Extensions.TimeProvider.Testing
var transport = new InProcessTransport(clock);
await transport.InitializeAsync();

var received = new TaskCompletionSource<int>(TaskCreationOptions.RunContinuationsAsynchronously);
await transport.SubscribeBatchAsync(
    batchHandler: (batch, ct) => { received.TrySetResult(batch.Count); return Task.CompletedTask; },
    new TransportDestination("orders"),
    new TransportBatchOptions { BatchSize = 100, SlideMs = 50, MaxWaitMs = 10_000 });

await transport.PublishAsync(envelope, new TransportDestination("orders"));

clock.Advance(TimeSpan.FromMilliseconds(50)); // closes the sliding window
var count = await received.Task;               // 1
```

`TransportBatchCollector<T>` itself takes an optional trailing `TimeProvider` (`new TransportBatchCollector<T>(options, flushCallback, timeProvider)`). Null keeps the system clock. A second constructor, `new TransportBatchCollector<T>(options, flushCallback, timeProvider, logger, metrics)`, also reports each failed flush to the given `ILogger` and `TransportMetrics`. The RabbitMQ and Azure Service Bus transports pass their own clock to every collector they build, so a host's registered `TimeProvider` drives their batch windows too.

:::updated
Before this release the collector armed its windows on raw `System.Threading.Timer`s, so only real time could close a batch, and `InProcessTransport` had no way to take a clock. A batch flush and the collector's timers also start without the ambient (`AsyncLocal`) context of the caller that filled the batch or built the collector ([details](../../extending/internals/outbox-batch-strategy.md#ambient-context)).
:::

## Subscription Disconnects {#subscription-disconnects}

A subscription reports an unexpected loss of its connection in two ways: it raises `ISubscription.OnDisconnected`,
and it keeps the event arguments in `ISubscription.Disconnection` (`null` until it disconnects). The event reaches
only the handlers attached when it is raised, and a broker connection can drop between the transport creating a
subscription and the caller attaching its handler. Attach the handler first and then read `Disconnection`: either
the handler hears the disconnect or the property already holds it. Treat the two as one disconnect.

```csharp{title="Watch a subscription for a disconnect" description="Attach the handler, then read the recorded disconnect, so a drop before the handler was attached is not missed" category="Operations" difficulty="ADVANCED" tags=["Messaging", "Transports", "Resilience"] tests=["SubscriptionRetryHelperDisconnectWindowTests.SubscribeWithRetryAsync_DisconnectBeforeTheHandlerIsAttached_EndsRecoveringAndReconnectsAsync", "SubscriptionRetryHelperDisconnectWindowTests.SubscribeWithRetryAsync_DisconnectBothRecordedAndRaisedInTheWindow_ReconnectsOnceAsync"]}
var subscription = await transport.SubscribeBatchAsync(handler, destination, batchOptions);
var reported = 0;
void OnDropped(SubscriptionDisconnectedEventArgs args) {
    if (args.IsApplicationInitiated || Interlocked.Exchange(ref reported, 1) == 1) {
        return; // a shutdown we asked for, or the same drop seen twice
    }
    ScheduleResubscribe(args.Reason);
}

subscription.OnDisconnected += (_, args) => OnDropped(args);
if (subscription.Disconnection is { } missed) {
    OnDropped(missed); // dropped before the handler was attached
}
```

The transport consumer does this for every destination it subscribes to (see
[Subscription status changes](transport-consumer.md#subscription-status-changes)). A transport that raises
`OnDisconnected` records the arguments in `Disconnection` before raising the event, and only for a disconnect that is
not `IsApplicationInitiated`; the RabbitMQ and Azure Service Bus subscriptions do. The interface's default returns
`null`, which is right for a subscription that never disconnects, such as the in-process transport's.

Treat only the first report as the disconnect: an Azure Service Bus subscription raises it once, and the consumer
ignores any later report from the same subscription. A subscription that reported a disconnect is never reused. The
consumer disposes it, exactly once, and subscribes again. Azure Service Bus reports a disconnect in two cases:

- Its processor hits an error it will not get past by retrying (see
  [Processors that stop for good](azure-service-bus.md#processor-stops)).
- It leaves a waiting message unreceived and reports no error, even while it receives others, which the
  [receive-liveness watchdog](azure-service-bus.md#receive-liveness) finds. `Exception` is `null` for this one.

Failures the Azure SDK retries on its own are not disconnects.
{verified: AzureServiceBusTransportLivenessWiringTests.StalledSubscription_WithADisconnectListener_IsTheOnlyOneReportedAsync}

## Transport Registration

Each transport package ships its own DI extension; the in-process transport is registered directly:

```csharp{title="Transport Registration" description="Registering a transport - one ITransport per host" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Registration"] unverified="DI registration wiring; the RabbitMQ/Azure Service Bus extension methods ship in their driver packages"}
// In-process (tests, single-process apps)
services.AddSingleton<ITransport>(new InProcessTransport());

// RabbitMQ (Whizbang.Transports.RabbitMQ)
services.AddRabbitMQTransport("amqp://guest:guest@localhost:5672/");

// Azure Service Bus (Whizbang.Transports.AzureServiceBus)
services.AddAzureServiceBusTransport(connectionString);
```

The broker extensions also register an `ITransportReadinessCheck`, an `IInfrastructureProvisioner`, and an `IMessagePublishStrategy` (the seam the outbox workers publish through). To consume messages, chain `WithRouting(...)` and `AddTransportConsumer()` - see [Transport Consumer](transport-consumer.md).

## Bulk Publishing

:::new
Transports can declare the `BulkPublish` capability to enable batching multiple messages in a single transport operation.
:::

When a transport supports `BulkPublish`, the outbox publish path drains multiple outbox rows and publishes them in batch calls, reducing network round-trips.

### How It Works

1. The publish strategy exposes `IMessagePublishStrategy.SupportsBulkPublish`, which `TransportPublishStrategy` derives from `ITransport.Capabilities.HasFlag(TransportCapabilities.BulkPublish)`
2. `OutboxDrainWorker` gathers the newly claimed rows of the streams it is draining into one batch, ships it once it holds `MaxPublishBatchSize` rows (default 25), and ships what is left at the end of the drain cycle
3. `TransportPublishStrategy.PublishBatchAsync` groups messages by **(destination address, stream id)** - messages with the same `StreamId` stay in one batch so session-based transports never mix streams. For a transport that declares `MultiStreamBatch` it groups by address alone, so everything for one address goes in one call, in order {verified: TransportPublishStrategyTests.PublishBatchAsync_TransportTakesSeveralStreams_SendsThemInOneBatchInOrderAsync}
4. Each group is published via `ITransport.PublishBatchAsync()` in a single transport call, with per-item results for partial-failure handling
5. Per-message lifecycle hooks (PreOutbox/PostOutbox) still fire individually

### Capability Detection

```csharp{title="Capability Detection" category="Configuration" difficulty="INTERMEDIATE" tags=["Transports", "BulkPublish"] tests=["TransportCapabilitiesTests.TransportCapabilities_BulkPublish_CanCombineWithOtherFlagsAsync", "ITransportTests.ITransport_PublishBatchAsync_WithoutBulkPublishCapability_ThrowsNotSupportedExceptionAsync"]}
// Transports declare their capabilities via the Capabilities property
public TransportCapabilities Capabilities =>
    TransportCapabilities.PublishSubscribe |
    TransportCapabilities.Reliable |
    TransportCapabilities.BulkPublish;

// The ITransport interface provides a default implementation that throws
// NotSupportedException — transports override it when they support batching
Task<IReadOnlyList<BulkPublishItemResult>> PublishBatchAsync(
    IReadOnlyList<BulkPublishItem> items,
    TransportDestination destination,
    CancellationToken cancellationToken = default);
```

Each `BulkPublishItem` carries the envelope, its type name, a `MessageId`, an optional per-item `RoutingKey` (overriding the destination's), an optional `StreamId` for FIFO ordering, optional `PreSerializedBytes`, and optional `PerItemMetadata` (per-item keys override shared destination metadata).

Each `BulkPublishItemResult` reports `Success`, an `Error` text, and a `Reason`: the transport's classification of the
exception that failed the item, from `TransportFailureClassifier.Classify`. When every item in a batch comes back
`Reason = Throttled` (Service Bus `ServiceBusy`, RabbitMQ flow control), the outbox retries the whole batch in memory
with backoff, exactly as it does when the batch call itself throws a throttle. A batch with some items throttled and
others not is a per-message condition and is not retried, and an empty result list is never treated as a throttle. A
custom transport that fills in `Reason` gets the same retry.

### Configuration

```csharp{title="Bulk Publish Options" category="Configuration" difficulty="BEGINNER" tags=["Transports", "BulkPublish", "Options"] unverified="options configuration; no behavioral assertion"}
services.Configure<OutboxDrainWorkerOptions>(options => {
    options.MaxPublishBatchSize = 50; // Default: 25
});
```

:::updated
The batch size is `OutboxDrainWorkerOptions.MaxPublishBatchSize`, default **25**; `0` publishes each stream's rows as a batch of their own. `OutboxPublishWorkerOptions.MaxBulkPublishBatchSize`, which this page named before, is removed with the worker it configured: see [OutboxDrainWorkerOptions](../../operations/configuration/configuration-reference#outboxdrainworkeroptions).
:::

### Transport Support

| Transport | BulkPublish | Mechanism |
|-----------|:-----------:|-----------|
| InProcess | No | No network benefit |
| Azure Service Bus | Yes | `CreateMessageBatchAsync` with auto-split when a message doesn't fit the current batch |
| RabbitMQ | Yes | Pipelined `BasicPublishAsync` calls on a single pooled channel (issued sequentially, confirms awaited together) |

## Limitations of the In-Process Transport

:::info
These apply to `InProcessTransport` only - use RabbitMQ or Azure Service Bus for distributed messaging:
:::

- **In-process only** - No network communication
- **No persistence** - Messages lost on crash (durability comes from the outbox/inbox tables, not the transport)
- **No serialization** - The live CLR envelope reference is handed to subscribers (`preSerializedBytes` is ignored)
- **Single instance** - No distributed messaging

## Best Practices

1. **Design for distribution** - Even with in-process, assume network
2. **Use message contracts** - Define clear message schemas
3. **Handle failures** - Plan for transport failures
4. **Version messages** - Plan for message evolution
5. **Keep messages small** - Large messages impact performance; size-aware body offload uses `MaxMessageSizeBytes`
6. **Test with different transports** - Ensure transport agnostic code

## Related Documentation

- [Infrastructure Mapping](infrastructure-mapping.md) - How topics, streams, and partitions map to each transport
- [Transport Consumer](transport-consumer.md) - Consuming messages with auto-generated subscriptions
- [RabbitMQ Transport](rabbitmq.md) - Topic exchanges, channel pooling, dead-letter queues
- [Azure Service Bus Transport](azure-service-bus.md) - Sessions, SQL filters, scheduled messages
- [In-Memory Transport](in-memory.md) - Testing and development
- [Dispatcher](../../fundamentals/dispatcher/dispatcher.md) - How messages are routed
- [Receptors](../../fundamentals/receptors/receptors.md) - Message handlers

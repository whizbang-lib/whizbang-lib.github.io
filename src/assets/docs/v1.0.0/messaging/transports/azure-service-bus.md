---
title: Azure Service Bus Transport
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Transports
order: 1
description: >-
  Reliable cross-service messaging with Azure Service Bus topics and
  subscriptions - AOT-compatible with correlation filters
tags: >-
  transports, azure-service-bus, messaging, topics, subscriptions,
  correlation-filters, aspire, aot, sessions, adaptive-acceptors,
  excluded-event-types
codeReferences:
  - src/Whizbang.Transports.AzureServiceBus/AzureServiceBusTransport.cs
  - src/Whizbang.Transports.AzureServiceBus/AsbReceiveDecisionMaker.cs
  - src/Whizbang.Transports.AzureServiceBus/AsbReceiveLog.cs
  - src/Whizbang.Transports.AzureServiceBus/ServiceCollectionExtensions.cs
  - src/Whizbang.Transports.AzureServiceBus/AzureServiceBusOptions.cs
  - src/Whizbang.Transports.AzureServiceBus/AsbAcceptorGovernor.cs
  - src/Whizbang.Transports.AzureServiceBus/AsbThrottleBackoffPolicy.cs
  - src/Whizbang.Transports.AzureServiceBus/AsbAcceptorMetrics.cs
  - src/Whizbang.Transports.AzureServiceBus/ReceiveLivenessWatchdog.cs
  - src/Whizbang.Transports.AzureServiceBus/ReceiveSlotTracker.cs
  - src/Whizbang.Transports.AzureServiceBus/AzureServiceBusConnectionRetry.cs
  - src/Whizbang.Transports.AzureServiceBus/ServiceBusSubscriptionNameHelper.cs
  - src/Whizbang.Contracts/TransportNames.cs
  - src/Whizbang.Transports.AzureServiceBus/IServiceBusAdminClient.cs
  - src/Whizbang.Transports.AzureServiceBus/ServiceBusAdminClientWrapper.cs
  - src/Whizbang.Transports.AzureServiceBus/ServiceBusInfrastructureProvisioner.cs
  - src/Whizbang.Transports.AzureServiceBus/ServiceBusEntityProvisioning.cs
  - src/Whizbang.Transports.AzureServiceBus/ServiceBusBrokerExclusionSupport.cs
  - src/Whizbang.Hosting.Azure.ServiceBus/ServiceBusSubscriptionExtensions.cs
testReferences:
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Component.Tests/AzureServiceBusPausedSubscriptionTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Component.Tests/AzureServiceBusReceiveDiagnosticsTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/AsbReceiveStoresBeforeSettlingTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Component.Tests/ReceiveLivenessWatchdogTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/AzureServiceBusTransportLivenessWiringTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/ReceiveSlotTrackerTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Component.Tests/AzureServiceBusTransportBatchPipelineTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/AzureServiceBusConnectionRetryTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/ServiceBusSubscriptionNameHelperTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/SubscriptionNameDerivationTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/ServiceBusInfrastructureProvisionerTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Component.Tests/AzureServiceBusTransportUnitTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/SqlFilterPatternMatchingTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/AzureServiceBusBatchSubscribeTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/AzureServiceBusTransportPublishPathTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/AzureServiceBusProvisioningPathTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/AsbAcceptorGovernorTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Component.Tests/AsbAcceptorAdaptiveWiringTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Component.Tests/AzureServiceBusTransportThrottleAndAdaptiveTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/AzureServiceBusProcessorStopsReceivingTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/ServiceBusExcludedEventTypesTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/ServiceBusBrokerExclusionSupportTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/AzureServiceBusExcludedEventTypesSubscribeTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/ServiceBusAdminClientDefaultsTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/ServiceBusAdminClientWrapperTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Tests/AzureServiceBusThrottleRecoveryTests.cs
  - >-
    tests/Whizbang.Transports.AzureServiceBus.Component.Tests/AzureServiceBusUnavailableEntityBackoffTests.cs
lastMaintainedCommit: '01f07906'
---

# Azure Service Bus Transport

The **Azure Service Bus transport** provides reliable, ordered message delivery across services using Azure Service Bus topics and subscriptions. This enables pub/sub patterns with correlation-based routing for multi-tenant and distributed architectures.

## Why Azure Service Bus?

**Azure Service Bus** offers enterprise-grade messaging with:

| Feature | Description | Benefit |
|---------|-------------|---------|
| **Topics & Subscriptions** | Publish once, multiple subscribers | True pub/sub pattern |
| **Correlation Filters** | Route messages by properties | Multi-tenant isolation |
| **At-Least-Once Delivery** | Guaranteed message delivery | Reliability |
| **Message Ordering** | FIFO within sessions | Consistency |
| **Dead Letter Queue** | Automatic failure handling | Observability |
| **Lock Renewal** | Automatic lock extension | Long-running handlers |

**Whizbang Integration**:
- ✅ **AOT-Compatible** - Uses `JsonContextRegistry` for serialization
- ✅ **Aspire Integration** - First-class support for .NET Aspire orchestration
- ✅ **Correlation Filters** - Automatic routing based on message properties
- ✅ **Emulator Support** - Works with Aspire Service Bus emulator
- ✅ **Observability** - OpenTelemetry tracing for all operations

---

## Architecture

### Topic/Subscription Pattern

```mermaid{caption="Topic/subscription fan-out — the whizbang.events topic delivers to per-service subscriptions, each filtered by the Destination property."}
flowchart TD
    subgraph NS["Azure Service Bus Namespace"]
        subgraph Topic["Topic: #quot;whizbang.events#quot;"]
            Sub1["Subscription: #quot;inventory-service#quot;<br/>Filter: Destination = #quot;inventory#quot;"]
            Sub2["Subscription: #quot;notification-service#quot;<br/>Filter: Destination = #quot;notifications#quot;"]
            Sub3["Subscription: #quot;analytics-service#quot;<br/>Filter: Destination = #quot;analytics#quot;"]
        end
    end

    Svc1["Inventory Service"]
    Svc2["Notification Service"]
    Svc3["Analytics Service"]

    Sub1 --> Svc1
    Sub2 --> Svc2
    Sub3 --> Svc3

    class Sub1,Sub2,Sub3 layer-command
    class Svc1,Svc2,Svc3 layer-core
```

### Message Flow

```mermaid{caption="Message flow — publisher → AzureServiceBusTransport → whizbang.events topic → correlation-filtered subscription → inventory-service subscriber."}
flowchart TD
    Publisher["Publisher (Order Service)"]
    Transport["AzureServiceBusTransport<br/><br/>- Serialize MessageEnvelope<br/>- Set ApplicationProperties:<br/>• MessageId<br/>• CorrelationId<br/>• CausationId<br/>• Destination = #quot;inventory#quot;"]
    Topic["Azure Service Bus Topic<br/>#quot;whizbang.events#quot;"]
    Subscription["Subscription: #quot;inventory-service#quot;<br/>(Only messages with matching<br/>Destination property)"]
    Subscriber["Inventory Service Subscriber<br/><br/>- Deserialize MessageEnvelope<br/>- Extract metadata (IDs, hops)<br/>- Invoke handler<br/>- Complete or Abandon message"]

    Publisher -->|"1. PublishAsync(envelope, destination)<br/>Destination: #quot;inventory#quot;"| Transport
    Transport -->|"2. SendMessageAsync()"| Topic
    Topic -->|"3. Correlation Filter<br/>WHERE Destination = #quot;inventory#quot;"| Subscription
    Subscription -->|"4. ProcessMessageAsync()"| Subscriber

    class Publisher,Transport,Topic,Subscription layer-command
    class Subscriber layer-core
```

---

## Configuration

### 1. Add NuGet Package

```bash{title="Add NuGet Package" description="Add NuGet Package" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Add", "NuGet"]}
dotnet add package SoftwareExtravaganza.Whizbang.Transports.AzureServiceBus
```

### 2. Register Transport (Standard .NET)

```csharp{title="Register Transport (Standard .NET)" description="Register Transport (Standard .NET)" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Register", "Transport"] unverified="configuration — no behavior to assert"}
using Whizbang.Transports.AzureServiceBus;

var builder = WebApplication.CreateBuilder(args);

// Register Azure Service Bus transport
builder.Services.AddAzureServiceBusTransport(
  connectionString: "Endpoint=sb://...",
  configureOptions: options => {
    options.MaxConcurrentCalls = 100;             // Default: 200
    options.MaxAutoLockRenewalDuration = TimeSpan.FromMinutes(5);
    options.MaxDeliveryAttempts = 10;             // Default: 10
    options.DefaultSubscriptionName = "default";  // Default: "default"
  }
);

// Optional: Add health checks
builder.Services.AddAzureServiceBusHealthChecks();

var app = builder.Build();
app.Run();
```

### 3. Register Transport (.NET Aspire)

**.NET Aspire App Host** (`AppHost/Program.cs`):

```csharp{title="Register Transport (.NET Aspire)" description="Register Transport (.NET Aspire)" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Register", "Transport"] unverified="configuration — no behavior to assert"}
var builder = DistributedApplication.CreateBuilder(args);

// Add Azure Service Bus resource (or emulator)
var serviceBus = builder.AddAzureServiceBus("messaging")
  .RunAsEmulator();  // Or .PublishAsAzureServiceBusNamespace() for production

// Add topic with subscriptions
var topic = serviceBus.AddServiceBusTopic("whizbang-events");

// Inventory service subscription with correlation filter
var inventorySub = topic.AddServiceBusSubscription("inventory-service")
  .WithDestinationFilter("inventory");  // Whizbang extension method

var notificationSub = topic.AddServiceBusSubscription("notification-service")
  .WithDestinationFilter("notifications");

// Add service projects with references
var inventoryService = builder.AddProject<Projects.InventoryService>("inventory-service")
  .WithReference(serviceBus)
  .WithReference(inventorySub);  // Grants access to subscription

var notificationService = builder.AddProject<Projects.NotificationService>("notification-service")
  .WithReference(serviceBus)
  .WithReference(notificationSub);
```

**Service Project** (`InventoryService/Program.cs`):

```csharp{title="Register Transport (.NET Aspire) (2)" description="Service Project (`InventoryService/Program." category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Register", "Transport"] unverified="configuration — no behavior to assert"}
var builder = WebApplication.CreateBuilder(args);

// Aspire adds Service Bus connection string via environment variables
builder.AddServiceDefaults();  // Includes Service Bus integration

// Register Azure Service Bus transport
// Connection string injected by Aspire
var connectionString = builder.Configuration.GetConnectionString("messaging")
  ?? throw new InvalidOperationException("Service Bus connection string not found");

builder.Services.AddAzureServiceBusTransport(connectionString);

var app = builder.Build();
app.Run();
```

### Configuration Options

| Property | Default | Description |
|----------|---------|-------------|
| `MaxConcurrentCalls` | 200 | Maximum concurrent message processing calls (non-session processors) |
| `MaxAutoLockRenewalDuration` | 5 minutes | Maximum duration for automatic lock renewal |
| `MaxDeliveryAttempts` | 10 | Retry limit before dead-lettering |
| `DefaultSubscriptionName` | "default" | Fallback subscription name if not specified |
| `AutoProvisionInfrastructure` | `true` | Auto-create topics and subscriptions when subscribing (read at registration time — see binding note below) |
| `EnableSessions` | `true` | Session-based FIFO ordering (sets SessionId from StreamId) |
| `MaxConcurrentSessions` | 200 | Ceiling on concurrent sessions per processor (only when EnableSessions is true). With adaptive acceptors (the default) the pool starts at `AcceptorFloor` and grows toward this only under demand, see [Adaptive Acceptors](#adaptive-acceptors) |
| `SessionIdleTimeout` | 60 seconds | How long a session processor waits for the next message before releasing the session — see [Session Idle Timeout](#session-idle-timeout) |
| `EnableAdaptiveAcceptors` | `true` | Scale session acceptors with observed demand instead of standing up `MaxConcurrentSessions` acceptors, see [Adaptive Acceptors](#adaptive-acceptors) |
| `AcceptorFloor` | 4 | Minimum acceptor slots in adaptive mode; the pool starts here and never decays below it |
| `AcceptorEvaluationInterval` | 30 seconds | Window a pressure or quiet condition must hold before the adaptive pool scales, and the cadence of the periodic evaluation tick |
| `PrefetchCount` | 50 | Messages prefetched per processor |
| `PublishMaxConcurrency` | 200 | Maximum concurrent publish operations |
| `SendTimeout` | 30 seconds | Timeout applied to each send operation |
| `EnableOpsRateSelfCheck` | `true` | Warn at subscribe time when the projected idle broker-op rate crosses the threshold — see [Idle Ops-Rate Self-Check](#ops-rate-self-check) |
| `OpsRateWarningThresholdPerSecond` | 100 | Projected idle ops/sec above which the self-check warns |

#### Configuration Binding {#configuration-binding}

Every runtime knob above also binds from the `Whizbang:Transports:AzureServiceBus` configuration
section (appsettings.json or environment variables in the
`Whizbang__Transports__AzureServiceBus__<Property>` form). Binding is applied **after** the
`configureOptions` code callback, so a deploy-time configuration value always overrides a
compiled-in one — operators can correct any runtime knob without a redeploy. The binder is
hand-rolled and AOT-safe (no reflection-based options binder).

`AutoProvisionInfrastructure` binds too, but at a different moment: it decides whether the admin
client is added to the container, so it is read when `AddAzureServiceBusTransport` runs, from the
configuration the host has already registered. The generic host registers its configuration that
way, so `Whizbang__Transports__AzureServiceBus__AutoProvisionInfrastructure=false` works as for any
other key. Configuration supplied only through a factory cannot be read that early, and the code
value then stands. {verified: ServiceCollectionExtensionsTests.AddAzureServiceBusTransport_AutoProvisionInfrastructureFromConfiguration_ShapesTheRegistrationAsync, ServiceCollectionExtensionsTests.AddAzureServiceBusTransport_AutoProvisionInfrastructureFromConfiguration_OverridesTheCodeValueAsync, ServiceCollectionExtensionsTests.AddAzureServiceBusTransport_ConfigurationOnlyFromAFactory_RegistrationFollowsTheCodeValueAsync}

```json{title="Operator override via appsettings.json" description="Configuration wins over the code callback for every runtime knob." category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Configuration", "Binding"] unverified="configuration illustration — binding is covered by ServiceCollectionExtensionsTests"}
{
  "Whizbang": {
    "Transports": {
      "AzureServiceBus": {
        "SessionIdleTimeout": "00:00:30",
        "MaxConcurrentSessions": 100,
        "OpsRateWarningThresholdPerSecond": 250
      }
    }
  }
}
```

### Sessions and FIFO Ordering {#sessions}

Azure Service Bus supports strict FIFO message ordering within a **session**. When `EnableSessions` is true (the default):

- Messages with a `StreamId` have their `SessionId` set to the StreamId value
- The `SessionProcessor` delivers messages with the same SessionId in order to a single consumer
- `MaxConcurrentSessions` is the ceiling on how many different streams are processed in parallel (default: 200); with [adaptive acceptors](#adaptive-acceptors) the pool starts at `AcceptorFloor` and grows toward it under demand
- `MaxConcurrentCallsPerSession` is always 1 (strict FIFO within each session)
- The transport claims `TransportCapabilities.Ordered` only when sessions are enabled

**Auto-Migration**: When `EnableSessions` is true and an existing subscription does not have `RequiresSession`, the transport automatically deletes and recreates it with sessions enabled. This is necessary because Azure Service Bus does not allow toggling `RequiresSession` on existing subscriptions.

```csharp{title="Enable FIFO Ordering" description="Configure session-based message ordering:" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "FIFO", "Sessions"] unverified="configuration — no behavior to assert"}
builder.Services.AddAzureServiceBusTransport(
    connectionString: "Endpoint=sb://...",
    configureOptions: options => {
        options.EnableSessions = true;           // FIFO ordering (default: true)
        options.MaxConcurrentSessions = 128;     // Process up to 128 streams in parallel (default: 200)
    }
);
```

:::note
Messages without a `StreamId` (null) do not set a `SessionId`. When sessions are enabled on a subscription, all messages **must** have a SessionId — messages without one will be rejected. This means enabling sessions is an all-or-nothing decision per topic/subscription.
:::

### Session Idle Timeout {#session-idle-timeout}

`SessionIdleTimeout` bounds how long a session processor slot waits for another message in the
session it currently holds before releasing it and accepting a different session. The default is
**60 seconds** (the Azure SDK default), and the reason is broker economics, not latency:

- **A long timeout adds no pickup latency.** A waiting accept is push-completed by the broker
  the moment a message arrives for the held session, and free slots accept other sessions
  immediately. The timeout only controls how often an *idle* slot cycles.
- **A short timeout is a broker-operation faucet.** Every expiry issues a fresh accept — a
  billable namespace request. Each session-enabled subscription costs up to
  `MaxConcurrentSessions / SessionIdleTimeout` operations per second per consumer instance
  **at idle**. At a 1-second timeout with 200 sessions that is 200 idle ops/sec per
  subscription; a modest fleet multiplies that into an ASB Standard namespace's entire shared
  request quota (~1,000 ops/sec) with zero messages flowing. The symptom set is brutal and
  indirect: throttled keepalives ("connection inactive" closures), session-lock loss mid-batch,
  and indefinite redelivery of live traffic — while message-level metrics show nothing.

The trade-off: during a fan-out burst with more pending sessions than `MaxConcurrentSessions`
slots, an idle-held session delays the excess sessions by up to the timeout. That cost is
bounded and clears in waves; the idle-churn cost is unbounded and takes down the namespace.
Tune lower only when sustained fan-out bursts exceed the session cap AND the namespace tier has
request quota to burn (Premium) — and watch the [self-check](#ops-rate-self-check) warning when
you do.

### Adaptive Acceptors {#adaptive-acceptors}
{verified: AsbAcceptorGovernorTests.Evaluate_PoolFullyOccupied_GrowsWithoutWaitingTheWindowAsync, AsbAcceptorGovernorTests.Evaluate_PressureBelowFull_SustainedForOneWindow_DoublesConcurrencyAsync, AsbAcceptorGovernorTests.Evaluate_QuietForAFullWindow_StepsDownByAQuarterAsync}

A session processor holds one acceptor per concurrent-session slot, and every idle acceptor
re-issues a billable accept each `SessionIdleTimeout`. A standing pool of `MaxConcurrentSessions`
acceptors therefore pays an idle cost that scales with the ceiling, with zero messages flowing.
Adaptive acceptors (`EnableAdaptiveAcceptors`, default `true`) replace the standing pool with one
that starts at `AcceptorFloor` (default 4) and scales with observed active-session demand, so the
idle cost trends to the floor by construction. `MaxConcurrentSessions` is the ceiling, not a
standing pool. Set `EnableAdaptiveAcceptors = false` to make it a fixed concurrency again.

The governor (`AsbAcceptorGovernor`) measures occupancy as active sessions over the current pool
size and makes three decisions:

| Occupancy | Decision | Why |
|---|---|---|
| The pool is full (active sessions equal the pool size) | **Grow at once**: double, capped at the ceiling | The next session is already queueing behind the cap, and every queued session is a stream whose first message waits until a slot frees. A full pool is not a spike, so it does not wait out the window. |
| At or above 80 percent for one full `AcceptorEvaluationInterval` | **Grow**: double, capped at the ceiling | Sustained near-saturation means sessions are probably queueing. The window filters a momentary burst. |
| Below 25 percent for `AcceptorShrinkHoldTime` (default 5 minutes), once no session is held, on the periodic tick only | **Decay**: step down by a quarter, floored at `AcceptorFloor`, at most one step per `AcceptorEvaluationInterval` | Most slots are pure idle accept churn. Waiting until no session is held means a scale-down never cancels a session mid-drain, which the SDK would log as a `DrainLinkException` at Error. Every decrease also leaves the SDK holding the removed receivers (see [Orphaned receivers](#orphaned-receivers)), so shrinks are held back through short lulls and taken in small steps. |

Between those bands the pool holds. A growth step restarts both windows, so the next decision is
measured against the new pool size. A decay step restarts only the growth window: a pool that is
still quiet keeps stepping down, one step per interval, without waiting out the hold time again.
Doubling reaches any ceiling in a logarithmic number of steps; after a quarter step the same
sessions occupy at most a third of the smaller pool, well clear of the growth band.

A resize applies to the **running** processor through the SDK's dynamic concurrency update
(`ServiceBusSessionProcessor.UpdateConcurrency`). The processor is never stopped or recreated, and
in-flight sessions are untouched. Each resize logs one Information line naming the subscription,
the new concurrency, the active-session count, the floor, and the ceiling, and refreshes the
[idle ops-rate projection](#ops-rate-self-check) so the self-check tracks the pool the processor
actually holds.

The governor evaluates at two points:

1. **Every session accept and close.** The processor's session-initializing and session-closing
   hooks feed demand into the governor and apply a growth in the same callback, so the accept
   that fills the last slot resizes the pool before the next session has to wait. A session event
   never shrinks the pool: session closes arrive in bursts, and a pool that shrank on every burst
   would orphan receivers on every burst.
2. **A periodic tick** every `AcceptorEvaluationInterval` (default 30 seconds): one timer per
   transport, shared by every governed subscription. Without it a pool whose occupancy generates
   no session events (saturated and steady, or drained and silent) would never re-evaluate. The
   tick is the only evaluation that shrinks a pool, and the only one that recycles a processor.

{verified: AsbAcceptorAdaptiveWiringTests.SessionAccept_FillingThePool_GrowsTheRunningProcessorImmediatelyAsync, AsbAcceptorAdaptiveWiringTests.PeriodicTick_EvaluatesWithoutAnySessionActivityAsync, AsbAcceptorOrphanedReceiverTests.RepeatedGrowShrinkCycles_SessionEventsNeverShrinkThePoolAsync}

Sustain is measured across those evaluation points. A dip between two evaluations is invisible,
which is deliberate: the evaluation cadence is the sample rate.

| Property | Default | Description |
|----------|---------|-------------|
| `EnableAdaptiveAcceptors` | `true` | Scale session acceptors with demand instead of standing up `MaxConcurrentSessions` acceptors. Session mode only; when `false` the processor is created with a fixed `MaxConcurrentSessions` exactly as before. |
| `AcceptorFloor` | 4 | Minimum acceptor slots. The pool starts here and never decays below it, so a quiet service still picks up the first message of a burst instantly. Clamped to `MaxConcurrentSessions` when configured above the ceiling. |
| `MaxConcurrentSessions` | 200 | The ceiling growth never exceeds. |
| `AcceptorEvaluationInterval` | 30 seconds | How long a pressure condition must hold before the pool grows, the minimum time between decay steps, and the cadence of the periodic tick. Shorter reacts faster to near-saturation but risks thrashing on noisy occupancy; longer smooths at the cost of up to one extra interval of queued sessions in the near-saturation band. |
| `AcceptorShrinkHoldTime` | 5 minutes | How long the pool must stay below 25 percent occupancy before its first decay step. Longer keeps more idle acceptors after a burst; shorter shrinks sooner and orphans more receivers. Zero shrinks on the first quiet tick; a negative value is treated as zero. |
| `AcceptorOrphanBudget` | 500 | Orphaned receivers one session processor may hold before it is recycled at a quiet moment (see [Orphaned receivers](#orphaned-receivers)). Zero or less turns recycling off; the count is still exported. |

```json{
title: "Adaptive acceptor options via appsettings.json"
description: "Keeps the default adaptive mode, raises the floor for a service that regularly receives fan-out bursts, and sets the ceiling and the evaluation cadence explicitly."
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["azure-service-bus", "adaptive-acceptors", "sessions", "configuration", "idle-ops"]
unverified: "configuration illustration; the binding is covered by ServiceCollectionExtensionsTests and the floor/ceiling wiring by AsbAcceptorAdaptiveWiringTests"
}
{
  "Whizbang": {
    "Transports": {
      "AzureServiceBus": {
        "EnableAdaptiveAcceptors": true,
        "AcceptorFloor": 8,
        "MaxConcurrentSessions": 200,
        "AcceptorEvaluationInterval": "00:00:30",
        "AcceptorShrinkHoldTime": "00:05:00",
        "AcceptorOrphanBudget": 500
      }
    }
  }
}
```

#### Orphaned receivers {#orphaned-receivers}
{verified: AsbAcceptorOrphanedReceiverTests.RepeatedGrowShrinkCycles_NoProcessorAccumulatesOrphansBeyondTheBudgetAsync, AsbAcceptorOrphanedReceiverTests.Recycle_PastTheBudget_ReplacesTheProcessorAtTheSameSizeAndClosesTheOldAsync, AsbAcceptorOrphanedReceiverTests.Recycle_WhilePausedOrASessionIsHeld_WaitsForAQuietMomentAsync, AsbAcceptorOrphanedReceiverTests.Recycle_DuringAThrottlePause_WaitsForThePauseToEndAsync}

When `UpdateConcurrency` lowers a running session processor's concurrency, the Service Bus SDK
(Azure.Messaging.ServiceBus 7.21) cancels the surplus session receivers and keeps them in a list
it reads only when the processor closes. Nothing else clears it, so every decrease leaves its
receivers allocated for the life of the processor, about 1.2 KB each: a linked cancellation
source, the receiver options, a retry policy, a semaphore and a lock-renewal state machine. A pool
that grows to 200 and steps back to 4 leaves 196 behind, and a subscription whose sessions arrive
in bursts repeats that on every burst. The cost is small per burst and unbounded over time.

The transport keeps it bounded in two ways:

1. **Fewer shrinks.** Only the periodic tick shrinks a pool, never a session event; the first step
   waits for `AcceptorShrinkHoldTime` of quiet, so a short lull between bursts costs nothing; and
   each step removes a quarter of the pool rather than half.
2. **A budget per processor.** The transport counts the receivers each processor has orphaned
   (the sum of the decreases applied to it). When the count passes `AcceptorOrphanBudget`, the
   next tick at a quiet moment recycles the processor: it starts a fresh one at the governor's
   current concurrency, with the same handlers, and then closes the old one, which releases every
   receiver it held. A quiet moment means no session is held (nothing is handed back to the broker
   and no handler is interrupted), the subscription is not paused, and no
   [throttle pause](#namespace-throttling) is in progress. A recycle that fails leaves the current
   processor running, logs a Warning, and is retried on the next quiet tick; a successful one logs
   one Information line with the number of receivers released.

Two instruments on the `Whizbang.Transports.AzureServiceBus` meter (included in
`WhizbangMeters.All`) show it working:

| Instrument | Kind | Tags | Meaning |
|---|---|---|---|
| `whizbang.transport.asb.orphaned_receivers` | Gauge | `topic`, `subscription` | Receivers the live processor has orphaned; drops to zero when it is recycled. |
| `whizbang.transport.asb.processor_recycles` | Counter | `topic`, `subscription` | Processors recycled to release them. A steady, slow rate is the budget doing its job; a fast one means the pool is oscillating, and a longer `AcceptorShrinkHoldTime` will cut it. |

### Idle Ops-Rate Self-Check {#ops-rate-self-check}

Because the idle-churn failure mode produces no errors and no message-level signal, the
transport checks for it at the moment the configuration becomes knowable: every time a
session-enabled subscription starts, it re-projects the instance's cumulative worst-case idle
broker-op rate (`session subscriptions × MaxConcurrentSessions / SessionIdleTimeout`) and logs a
structured warning when the projection crosses `OpsRateWarningThresholdPerSecond` (default
100/sec — over a tenth of a Standard namespace's shared quota spent doing nothing). The warning
names the offending knobs and the remediation. Disable with `EnableOpsRateSelfCheck = false`
for deliberately churn-heavy Premium-tier setups. Non-session processors long-poll and are not
projected. With [adaptive acceptors](#adaptive-acceptors) the projection follows the governors'
live slot total instead of the standing-army worst case, and it is refreshed on every resize, so it
shrinks as pools decay.

### Connection Retry Options {#connection-retry}

The transport includes built-in connection retry with exponential backoff for handling transient connection failures:

| Property | Default | Description |
|----------|---------|-------------|
| `InitialRetryAttempts` | 5 | Initial retry attempts with warning logs |
| `InitialRetryDelay` | 1 second | Delay before first retry |
| `MaxRetryDelay` | 120 seconds | Maximum delay (caps exponential backoff) |
| `BackoffMultiplier` | 2.0 | Multiplier for exponential backoff |
| `RetryIndefinitely` | `true` | Continue retrying after initial attempts |

**Example Configuration**:
```csharp{title="Connection Retry Options" description="Example Configuration:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Connection", "Retry"] unverified="configuration — no behavior to assert"}
builder.Services.AddAzureServiceBusTransport(
    connectionString: "Endpoint=sb://...",
    configureOptions: options => {
        // Connection retry settings
        options.InitialRetryAttempts = 10;              // More warnings for slow emulators
        options.InitialRetryDelay = TimeSpan.FromSeconds(2);
        options.MaxRetryDelay = TimeSpan.FromMinutes(2);
        options.BackoffMultiplier = 1.5;
        options.RetryIndefinitely = true;               // Keep trying until success
    }
);
```

**Retry Behavior** (with defaults):
1. Initial attempt → fails
2. Wait 1s → retry 1 (logged as warning)
3. Wait 2s → retry 2 (logged as warning)
4. Wait 4s → retry 3 (logged as warning)
5. Wait 8s → retry 4 (logged as warning)
6. Wait 16s → retry 5 (logged as warning)
7. Continue retrying indefinitely at intervals up to 120s (logged every 10 attempts)

**Key Behaviors**:
- **Initial Phase**: First 5 attempts log warnings for each failure
- **Indefinite Phase**: After initial attempts, continues retrying (logged less frequently)
- **Capped Backoff**: Delay never exceeds `MaxRetryDelay` (default 120s)
- **Graceful Shutdown**: Responds to cancellation token for clean shutdown
- **No Leaked Clients**: An attempt constructs its client before it knows whether the namespace answers. When the check fails, that client is closed before the attempt retries, gives up or is canceled, so a namespace that refuses for minutes at startup does not leave one open client per attempt. {verified: AzureServiceBusConnectionRetryCoverageTests.CreateClientWithRetryAsync_WhenAnAttemptFails_ClosesThatAttemptsClientAsync, AzureServiceBusConnectionRetryCoverageTests.CreateClientWithRetryAsync_WhenAttemptsAreExhausted_ClosesEveryClientItMadeAsync}

**Use Cases**:
- **Emulator Startup**: Azure Service Bus emulator may take 45-60 seconds to become ready
- **Network Glitches**: Temporary network issues during service startup
- **Cold Start**: Azure Service Bus may have cold start delays in serverless scenarios
- **Infrastructure Outage**: Service survives extended outages and reconnects automatically

**Fail Fast** (disable indefinite retry):
```csharp{title="Connection Retry Options (2)" description="Fail Fast (disable indefinite retry):" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Connection", "Retry"] unverified="configuration — no behavior to assert"}
options.RetryIndefinitely = false;  // Throws after InitialRetryAttempts
```

### Runtime Reconnection {#runtime-reconnection}

Azure Service Bus SDK has built-in retry policies that handle transient failures during runtime. The SDK automatically:

1. **Detects Transient Failures**: Network issues, throttling, service unavailability
2. **Automatic Retries**: Uses exponential backoff with configurable policies
3. **Connection Recovery**: Re-establishes connections transparently

**SDK Retry Policy** (configured in ServiceBusClientOptions):
The Azure SDK's built-in retry policy handles most runtime scenarios. Our connection retry is specifically for **initial connection establishment** when the service might not yet be available (e.g., emulator startup).

**No Manual Reconnection Needed**: The Azure Service Bus SDK handles transient failures automatically. Your application code continues to work transparently after recovery

### Processors that stop for good {#processor-stops}

Some failures the SDK does not heal: the processor keeps hitting the same error and the destination never receives
again. The transport reports these as a [subscription disconnect](transports.md#subscription-disconnects), and the
transport consumer disposes the subscription and subscribes again. A processor error is a disconnect only when it
comes from receiving (error source `Receive` or `AcceptSession`) and is one of:

| Error | Meaning |
|---|---|
| `ServiceBusException` with reason `MessagingEntityNotFound`, not transient | The topic or subscription was deleted |
| `ServiceBusException` with reason `MessagingEntityDisabled`, not transient | The topic or subscription was disabled |
| `UnauthorizedAccessException` | The identity lost its rights to the entity |
| `ObjectDisposedException` | The processor or its client was disposed underneath the subscription |

Everything else is left to the SDK and the transport's existing defenses: transient reasons (communication problems,
busy, timeouts) go through the SDK's retry policy; communication problems and timeouts also ask the consumer for
[connection recovery](transport-consumer.md#connection-recovery), and busy is answered only by the
[throttle pause](#namespace-throttling); per-message reasons (a lost message or session lock, a message not found, a
session that cannot be locked), quota and general errors are not disconnects; nor are errors from a handler,
settlement, lock renewal or closing a session.

A processor can also stop receiving, or leave one message unreceived, without any error. The
[receive-liveness watchdog](#receive-liveness) finds that case and reports it as a disconnect too.

A subscription reports at most one disconnect. None is reported while the application has paused the subscription
(a reconnect would hand back an active subscription and undo the pause), nor after the subscription or the transport
is disposed.

On the reconnect, a deleted topic or subscription is created again, with its filter rules, when
[auto-provisioning](#auto-provisioning) is on. With auto-provisioning off a subscribe does not check that the entity
exists, so it succeeds and its processor fails the same way; the transport holds that processor back and restarts it
with backoff, and reports the entity once (see [Unavailable topics and subscriptions](#unavailable-entities)). A disabled entity or an identity without access can still
subscribe and only fails once it starts receiving, so until an operator fixes it the destination alternates between
`Healthy` and `Recovering`, with a growing gap between attempts (1, 2, 4 ... up to `MaxRetryDelay`; see
[Reconnecting after a disconnect](transport-consumer.md#reconnect-backoff)). It returns to quick reconnects once a
subscription stays healthy for `ReconnectBackoffResetAfter`.

```csharp{title="Watch for an Azure Service Bus subscription that stopped" description="Alert when a destination's subscription disconnects because its processor stopped receiving for good" category="Operations" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Azure Service Bus", "Resilience"] tests=["AzureServiceBusProcessorStopsReceivingTests.ProcessorError_EntityGoneOrDisabled_ReportsAnUnexpectedDisconnectAsync", "AzureServiceBusProcessorStopsReceivingTests.ProcessorError_Unauthorized_ReportsAnUnexpectedDisconnectAsync", "AzureServiceBusProcessorStopsReceivingTests.ProcessorError_AFailureTheProcessorRecoversFrom_IsNotADisconnectAsync"]}
var worker = app.Services.GetRequiredService<TransportConsumerWorker>();
worker.SubscriptionStatusChanged += (_, e) => {
  if (e.Status == SubscriptionStatus.Recovering) {
    logger.LogWarning("Subscription {Destination} stopped receiving: {Error}",
      e.Destination.Address, e.State.LastError?.Message);
  }
};
```

### Unavailable topics and subscriptions {#unavailable-entities}

A processor whose topic or subscription does not exist (`MessagingEntityNotFound`) or is disabled
(`MessagingEntityDisabled`), or whose identity may not receive from it (an `UnauthorizedAccessException`, reported as
`Unauthorized`), fails every receive at once. The SDK retries such a receive for as long as the processor runs and calls
the error handler for every attempt on every receive slot, so a subscription missing from the broker (on the emulator, or
with [auto-provisioning](#auto-provisioning) off) or a removed role assignment used to produce an Error line for each
attempt, for as long as the host ran ([#3118](https://github.com/whizbang-lib/whizbang/issues/3118),
[#3147](https://github.com/whizbang-lib/whizbang/issues/3147)). SDK versions before 7.20.2 had no delay between attempts,
which made it thousands of lines a second; later ones wait a few seconds per slot.

The transport now answers such a failure, when it comes from receiving or accepting a session and, for a Service Bus
error, is not marked transient, the same way for every subscription, whoever subscribed:

- **Reported once.** The first failure writes one Error naming the topic and subscription and the reason, with the
  exception attached:
  `Service Bus entity {TopicName}/{SubscriptionName} is unavailable ({Reason}): its processor is stopped and restarted after {RetrySeconds}s, backing off up to {MaxRetrySeconds}s between attempts. This is reported once; an Information line follows when it delivers again`.
  The per-attempt `Error in Service Bus processor` line is not written for these failures.
- **Retried with backoff.** The processor is stopped, and restarted after 2 seconds; each further failure doubles the
  delay, up to 60 seconds. Only one retry runs per subscription at a time, so the reports from its other receive slots
  are absorbed. Each later retry is a Debug line, `... is still unavailable ({Reason}); its processor is restarted after {RetrySeconds}s`.
- **Cleared when it delivers again.** The first message received from the entity afterward writes
  `Service Bus entity {TopicName}/{SubscriptionName} is delivering again after it was reported unavailable` at
  Information level and resets the backoff. If the entity goes away again later, that is reported afresh.
- **Lost rights recover the same way.** Once the role assignment is back, the next restart receives again, at most 60
  seconds later plus the time Azure takes to apply the assignment. Nothing needs restarting. The provisioned topic and
  subscription are kept, since the entity still exists.
  {verified: AzureServiceBusUnavailableEntityBackoffTests.Unauthorized_ManyFailedReceives_IsReportedOnceNamingTheReasonAsync, AzureServiceBusUnavailableEntityBackoffTests.Unauthorized_RightsReturn_TheProcessorIsRestartedAndDeliversAgainAsync, AzureServiceBusUnavailableEntityBackoffTests.Unauthorized_OnSettlement_IsLoggedAndLeavesTheProcessorRunningAsync}

The report and the backoff are kept per topic and subscription, not per subscription object, so a caller that replaces
the subscription (the [transport consumer's reconnect](#processor-stops)) continues the backoff instead of starting
over and does not report the entity again. A subscription the application paused during the delay is not restarted;
disposing the transport ends the delay without a restart. While a retry holds a session processor back, the
[adaptive acceptor](#adaptive-acceptors) recycle waits for it. A stop or restart that fails is logged as a Warning,
`Retry of unavailable Service Bus entity {TopicName}/{SubscriptionName} failed to stop or restart its processor; the receive-liveness watchdog is the backstop`.
The retry delays are fixed; there is no option to configure them.

A missing entity is also forgotten as provisioned, so with auto-provisioning on the next subscribe creates it again;
that is logged once at Information level, by the first report, not on every failed receive. On the emulator, declare every
subscription your hosts open in the emulator's configuration file: a missing one is now one Error line, not a flood,
but it still receives nothing.
{verified: AzureServiceBusUnavailableEntityBackoffTests.UnavailableEntity_ManyFailedReceives_IsReportedOnceNamingTheEntityAsync, AzureServiceBusUnavailableEntityBackoffTests.UnavailableEntity_StillMissing_IsRestartedAfterABackoffThatDoublesUpToItsCapAsync, AzureServiceBusUnavailableEntityBackoffTests.UnavailableEntity_DeliversAgain_LogsItOnceAndAReturnIsReportedAfreshAsync, AzureServiceBusUnavailableEntityBackoffTests.UnavailableEntity_ASecondSubscriptionToIt_IsStoppedToo_WithoutASecondReportAsync, AzureServiceBusUnavailableEntityBackoffTests.UnavailableEntity_SubscriptionPausedDuringTheBackoff_StaysStoppedAsync, AzureServiceBusUnavailableEntityBackoffTests.UnavailableEntity_TransportDisposedDuringTheBackoff_DoesNotRestartAsync, AzureServiceBusUnavailableEntityBackoffTests.UnavailableEntity_RestartFails_LogsAWarningAndRetriesOnTheNextFailureAsync, AsbAcceptorOrphanedReceiverTests.Recycle_DuringAnUnavailableEntityRetry_WaitsForTheRetryToEndAsync}

### Subscription Name Derivation {#subscription-naming}

:::new
Subscription names are automatically derived from the **SubscriberName** metadata, not from the routing key. This ensures valid subscription names even when using wildcard routing patterns like `#` or `*`.
:::

**How Subscription Names Are Generated**:

```csharp{title="Subscription Name Derivation" description="How Subscription Names Are Generated:" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Subscription", "Name"] tests=["ServiceBusSubscriptionNameHelperTests.GenerateSubscriptionNameWithValidNamesReturnsExpectedFormatAsync", "ServiceBusSubscriptionNameHelperTests.GenerateSubscriptionNameWithWildcardSanitizesCorrectlyAsync"]}
// Format: {subscriberName}-{topicName}
// Example: "bff-service" + "app.contracts.chat" → "bff-service-app.contracts.chat"

var destination = new TransportDestination(
  Address: "app.contracts.chat",
  RoutingKey: "#",  // Wildcard pattern - NOT used as subscription name
  Metadata: new Dictionary<string, JsonElement> {
    ["SubscriberName"] = JsonSerializer.SerializeToElement("bff-service")
  }
);

// Subscription created: "bff-service-app.contracts.chat"
```

**Name Sanitization**:
- Names are lowercased for consistency
- Invalid characters (`#`, `*`, `/`, `\`, `,`) are replaced with hyphens (consecutive hyphens collapsed, leading/trailing hyphens trimmed)
- Maximum length: 50 characters (truncated if exceeded)
- Fallback to `DefaultSubscriptionName` option if no valid name can be derived

The rule is one shared function, `TransportNames.AzureServiceBusSubscription` in the
[shared contracts](../../fundamentals/contracts/transport-names#azure-service-bus-subscriptions), which
`ServiceBusSubscriptionNameHelper.GenerateSubscriptionName` calls. The transport, the provisioner and a tool that
reads a running system therefore compute the same name.

#### Two subscribers, one subscription name {#two-subscribers-one-subscription-name}

The rule is not one to one. Two services that subscribe to the same topic get the **same** subscription name when

- their names agree over the first 50 characters of `{subscriber}-{topic}` (the part that survives the cut), or
- their names differ only in case, or only in a character the rule replaces with a hyphen.

They then share one subscription, and each receives only part of the topic's messages.

The names are not changed: a subscription keeps the name every earlier release gave it, so an old and a new instance
of one service read the same subscription during a rolling deploy, and a service upgraded in place leaves nothing
behind. What this release adds is a record and a report:

| Step | What the provisioner does at start-up, for each subscription in the service's topology |
|---|---|
| The subscription has no user metadata (just created, or created by an earlier release) | Writes `whizbang-subscriber:<service name>` to the subscription's user metadata |
| The metadata names this service | Nothing |
| The metadata names **another** service | Logs an error naming both services, and records a topology drift finding, so the `topology` health component reads Degraded. Start-up continues |
| The metadata was written by someone else (it does not start with `whizbang-subscriber:`) | Leaves it as it is and reports nothing |
| The metadata cannot be read or written (a throttled call, or an admin client without that ability) | Skips the check with a Debug log. Provisioning continues |

To resolve a report, give one of the two services a name that differs within the first 50 characters of
`{subscriber}-{topic}`, deploy it, and remove the shared subscription once the other service has its own.

The check needs the management plane, so it runs where the provisioner runs. A host with
`AutoProvisionInfrastructure` off gets no check.

**Mixed versions.** Instances of an earlier release neither write nor read the record. The first instance of this
release to start records its service on the subscription; a colliding service is reported when its own first
instance of this release starts. Until then nothing changes for either.

**Why the names are not made unique yet.** Ending a cut name with a hash of the whole name would make it unique,
and would also rename the subscription of every service whose name is over the limit. See
[the design choice](../../fundamentals/contracts/transport-names#design-choices).

{verified: ServiceBusSubscriberCollisionTests.Provisioning_RecordsTheSubscriberOnItsSubscriptionAsync, ServiceBusSubscriberCollisionTests.ASecondSubscriber_OnTheSameSubscriptionName_IsReported_AndStartUpContinuesAsync, ServiceBusSubscriberCollisionTests.ASubscriptionAnEarlierReleaseCreated_KeepsItsName_AndIsRecordedForTheServiceAsync, ServiceBusSubscriberCollisionTests.MetadataSomeoneElseWrote_IsLeftAsItIs_AndNothingIsReportedAsync, ServiceBusSubscriberCollisionTests.ACheckThatCannotReadOrWrite_IsSkipped_AndProvisioningCompletesAsync}

**Why Not Use RoutingKey?**

Routing keys often contain wildcard patterns that are invalid for Azure Service Bus subscription names:

| Pattern | Purpose | Valid Subscription Name? |
|---------|---------|-------------------------|
| `#` | Match all messages | ❌ Invalid character |
| `ns.*` | Single-level wildcard | ❌ Invalid character |
| `ns1.#,ns2.#` | Multiple patterns | ❌ Invalid characters |
| `bff-service` | Explicit subscription | ✅ Valid |

The transport automatically detects wildcard patterns and uses `SubscriberName` metadata instead.

### Auto-Provisioning Infrastructure {#auto-provisioning}

:::new
When `AutoProvisionInfrastructure` is enabled (default: `true`), the transport automatically creates topics AND subscriptions when subscribing. This simplifies development and testing workflows.
:::

**Enable Auto-Provisioning** (default behavior):
```csharp{title="Auto-Provisioning Infrastructure" description="Enable Auto-Provisioning (default behavior):" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Auto-Provisioning", "Infrastructure"] unverified="configuration — no behavior to assert"}
// Auto-provisioning is ON by default
services.AddAzureServiceBusTransport(
  connectionString,
  options => {
    options.AutoProvisionInfrastructure = true;  // Default
  }
);

// Admin client is auto-registered when AutoProvisionInfrastructure = true
// Topics and subscriptions are created automatically during SubscribeAsync
```

**Disable Auto-Provisioning** (production):
```csharp{title="Auto-Provisioning Infrastructure (2)" description="Disable Auto-Provisioning (production):" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Auto-Provisioning", "Infrastructure"] unverified="configuration — no behavior to assert"}
services.AddAzureServiceBusTransport(
  connectionString,
  options => {
    options.AutoProvisionInfrastructure = false;  // Skip auto-creation
  }
);

// Expects topics and subscriptions to exist (pre-provisioned via IaC)
```

**Provisioning Behavior**:
- **Topics**: Created if they don't exist
- **Subscriptions**: Created using derived name from `SubscriberName` metadata
- **Idempotent**: Safe to call from multiple service instances
- **Race Condition Handling**: Ignores 409 Conflict errors
- **Graceful Fallback**: If admin client unavailable, provisioning is skipped
- **Once per subscription**: A transport instance provisions each subscription, and converges its filter rules, once
  for each filter set. A later subscribe of the same subscription with the same filters (a connection recovery, a
  reconnect, the receive-liveness watchdog) makes no management-plane calls, because under
  [namespace throttling](#namespace-throttling) every one of them counts against the same throttle. Provisioning runs
  again after a processor reports the entity missing (`MessagingEntityNotFound`), so a deleted subscription is
  recreated on the reconnect, and after a filter rule convergence that failed and was logged. The same subscription
  with a different filter set is provisioned for that set.
  {verified: AzureServiceBusThrottleRecoveryTests.Resubscribe_AfterASuccessfulProvisioning_MakesNoAdminCallsAsync, AzureServiceBusThrottleRecoveryTests.Resubscribe_AfterTheEntityWasReportedMissing_ProvisionsItAgainAsync, AzureServiceBusThrottleRecoveryTests.Resubscribe_AfterARuleConvergenceFailed_ConvergesAgainAsync, AzureServiceBusThrottleRecoveryTests.Resubscribe_AfterAnExclusionRuleFailed_ConvergesAgainAsync, AzureServiceBusThrottleRecoveryTests.Resubscribe_AfterACorrelationFilterFailed_AppliesItAgainAsync, AzureServiceBusThrottleRecoveryTests.Subscribe_SameEntityWithDifferentFilters_ProvisionsEachAsync}

**Configuration Options**:

| Property | Default | Description |
|----------|---------|-------------|
| `AutoProvisionInfrastructure` | `true` | Auto-create topics and subscriptions |
| `DefaultSubscriptionName` | `"default"` | Fallback when SubscriberName not provided |

### Domain Topic Provisioning {#domain-topic-provisioning}

:::new
When a service declares domain ownership via `OwnDomains()`, Whizbang can automatically provision the corresponding topics at worker startup. This ensures the domain owner (publisher) creates infrastructure that subscribers will use.
:::

**Important**: Topic provisioning requires a connection string with **Manage** permissions. In production environments, topics are often pre-provisioned via infrastructure-as-code, so this step is optional.

**Enable Domain Topic Provisioning**:
```csharp{title="Domain Topic Provisioning" description="Enable Domain Topic Provisioning:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Domain", "Topic"] unverified="configuration — no behavior to assert"}
// Requires separate call with Manage permissions (or use AutoProvisionInfrastructure)
services.AddAzureServiceBusTransport(connectionString);
services.AddAzureServiceBusProvisioner(adminConnectionString);

services.AddWhizbang()
    .WithRouting(routing => {
        routing.OwnDomains("myapp.users", "myapp.orders");
    })
    .AddTransportConsumer();

// At startup, these topics are automatically created:
// - myapp.users
// - myapp.orders
```

**Provisioning Behavior**:
- Checks `TopicExistsAsync()`, then calls `CreateTopicAsync()` if missing (topic names are lowercased)
- Idempotent - safe to call from multiple service instances
- Handles race conditions gracefully (ignores 409 Conflict)
- Skips provisioning if `AddAzureServiceBusProvisioner` is not called

**Why Separate Registration?**

The provisioner is registered separately from the transport because:
1. **Different Permissions**: Transport needs Send/Receive, provisioning needs Manage
2. **Production Patterns**: Topics are typically pre-created via IaC (Terraform, Bicep, ARM)
3. **Security**: Not all environments should have Manage permissions

**Development vs Production**:
```csharp{title="Domain Topic Provisioning (2)" description="Development vs Production:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Domain", "Topic"] unverified="configuration — no behavior to assert"}
// Development: Auto-provision for convenience
if (builder.Environment.IsDevelopment()) {
    services.AddAzureServiceBusProvisioner(connectionString);
}

// Production: Topics pre-provisioned via infrastructure-as-code
// No AddAzureServiceBusProvisioner call needed
```

### Publish-Path Auto-Provisioning {#publish-auto-provisioning}

:::new
When `AutoProvisionInfrastructure` is enabled and an admin client is available, the transport automatically creates topics **on first publish** to a new destination. This ensures topics exist before sending, matching RabbitMQ's idempotent exchange declaration behavior.
:::

**How It Works**:
- On first publish to a topic, the transport checks if the topic exists via the Admin API
- If missing, the topic is created automatically (idempotent, handles 409 race conditions)
- Subsequent publishes to the same topic skip the check entirely (cached by sender instance)
- Zero performance overhead after first message per topic

**When This Helps**:
- Event destinations resolved dynamically from type namespaces (e.g., `app.contracts.embedding`)
- Topics not covered by `OwnDomains()` startup provisioning
- Development environments where topics may not be pre-created

**Production**: Set `AutoProvisionInfrastructure = false` and pre-provision topics via infrastructure-as-code (Terraform, Bicep, ARM templates).

### Admin Client {#admin-client}

The **Admin Client** (`ServiceBusAdministrationClient`) is used for infrastructure provisioning and management operations on Azure Service Bus namespaces.

**When the Admin Client is Used**:
- Creating topics when `AutoProvisionInfrastructure = true`
- Creating subscriptions during `SubscribeAsync`
- Setting up routing filters (SqlFilter rules)
- Domain topic provisioning (via `AddAzureServiceBusProvisioner`)

**Registration**:

The admin client is automatically registered when auto-provisioning is enabled:

```csharp{title="Admin Client" description="The admin client is automatically registered when auto-provisioning is enabled:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Admin", "Client"] unverified="configuration — no behavior to assert"}
// Auto-provisioning mode (default)
services.AddAzureServiceBusTransport(
  connectionString,
  options => {
    options.AutoProvisionInfrastructure = true;  // Admin client auto-registered
  }
);
```

For domain topic provisioning with separate admin permissions:

```csharp{title="Admin Client (2)" description="For domain topic provisioning with separate admin permissions:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Admin", "Client"] unverified="configuration — no behavior to assert"}
// Separate admin client with Manage permissions
services.AddAzureServiceBusTransport(connectionString);  // Send/Receive permissions
services.AddAzureServiceBusProvisioner(adminConnectionString);  // Manage permissions
```

**Required Permissions**:

The connection string used for the admin client must have **Manage** permissions:

| Operation | Permission Level |
|-----------|-----------------|
| Send/Receive messages | Send, Listen |
| Create topics | Manage |
| Create subscriptions | Manage |
| Create filters | Manage |

**Production Considerations**:

```csharp{title="Admin Client (3)" description="Production Considerations:" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Admin", "Client"] unverified="configuration — no behavior to assert"}
// Development: Auto-provision with Manage permissions
if (builder.Environment.IsDevelopment()) {
    services.AddAzureServiceBusTransport(
        connectionString,  // Connection string with Manage permissions
        options => {
            options.AutoProvisionInfrastructure = true;
        }
    );
}

// Production: Pre-provisioned infrastructure via IaC
else {
    services.AddAzureServiceBusTransport(
        connectionString,  // Connection string with only Send/Listen permissions
        options => {
            options.AutoProvisionInfrastructure = false;  // No admin client needed
        }
    );
}
```

**Graceful Fallback**:

If the admin client is unavailable or lacks permissions:
- Provisioning operations are skipped silently
- The transport continues to function using existing infrastructure
- Errors are logged for troubleshooting

This design allows services to run in restricted environments where infrastructure is pre-provisioned via infrastructure-as-code tools like Terraform or Bicep.

### Routing Pattern Filters {#routing-filters}

:::new
When using wildcard routing patterns (e.g., `ns.#` or `ns1.#,ns2.#`), the transport automatically creates **SqlFilter** rules to route messages based on the `Subject` property.
:::

**How Routing Patterns Are Translated**:

| RabbitMQ Pattern | SqlFilter Expression |
|------------------|---------------------|
| `#` | `sys.Label LIKE '%'` (match all) |
| `ns.#` | `sys.Label LIKE 'ns.%'` |
| `ns.*` | `sys.Label LIKE 'ns.%'` |
| `ns1.#,ns2.#` | `sys.Label LIKE 'ns1.%' OR sys.Label LIKE 'ns2.%'` |

> Azure Service Bus SqlFilter expressions address the Subject property as `sys.Label` — the `[Subject]` syntax does not work in SqlRuleFilter expressions.

**Example with Multiple Patterns**:

```csharp{title="Routing Pattern Filters" description="Example with Multiple Patterns:" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Routing", "Pattern"] unverified="verified by SqlFilterPatternMatchingTests, which is outside the current coverage map"}
// Subscribe to messages from multiple namespaces
var destination = new TransportDestination(
  Address: "shared.inbox",
  RoutingKey: "inventory.#,orders.#,shipping.#",
  Metadata: new Dictionary<string, JsonElement> {
    ["SubscriberName"] = JsonSerializer.SerializeToElement("fulfillment-service"),
    ["RoutingPatterns"] = JsonSerializer.SerializeToElement(
      new[] { "inventory.#", "orders.#", "shipping.#" }
    )
  }
);

// Creates SqlFilter:
// sys.Label LIKE 'inventory.%' OR sys.Label LIKE 'orders.%' OR sys.Label LIKE 'shipping.%'
```

**Exact patterns.** A pattern with no wildcard matches one subject exactly. A per-namespace command inbox
subscription uses these: one per command type the service handles, for example
`sys.Label LIKE 'myapp.orders.commands.createorder'` (see
[command inbox type filters](../../fundamentals/dispatcher/routing#command-inbox-type-filter)).

**Long pattern lists are split across rules.** A SQL filter expression is limited to 1,024 characters, and a
service that handles many commands of one namespace needs more. The clauses are split, in order, across as
many rules as they need, each within the limit: `RoutingPatternFilter`, then `RoutingPatternFilter-2`,
`RoutingPatternFilter-3` and so on. The broker delivers a message once when any rule matches. A single clause
longer than the limit still gets a rule of its own, which the broker refuses and the transport logs, rather
than a pattern silently disappearing.
{verified: AzureServiceBusProvisioningPathTests.SubscribeAsync_RoutingPatternsBeyondOneFilterLimit_SplitAcrossRulesWithinTheLimitAsync, AzureServiceBusProvisioningPathTests.SubscribeAsync_SplitRoutingPatternRules_AlreadyCorrect_SkipsRuleChurnAsync, ServiceBusRoutingRuleSplitTests.FewClauses_OneRuleUnderTheHistoricalNameAsync, ServiceBusRoutingRuleSplitTests.AClauseLongerThanTheLimit_StillGetsARuleOfItsOwnAsync}

**Filter Provisioning Behavior**:
- Leaves the rules untouched when they already equal the desired rule set (no delete-and-recreate window)
- Otherwise deletes all existing rules on the subscription (including `$Default`, which matches all messages)
- Creates the `RoutingPatternFilter` rule (and `-2`, `-3`, ... when split) with the SqlFilter expressions
- Manifest provisioning converges an existing subscription's rules too, not only a new one's, so a command inbox subscription created with the match-all rule stops receiving commands its service does not handle
- Only applied when `RoutingPatterns` metadata is present
- Requires `AutoProvisionInfrastructure = true` (default)

### Excluded Event Types {#excluded-event-types}

**Performance:** Azure Service Bus evaluates a SQL filter rule more slowly than the default match-all rule, so a subscription with a non-empty opt-out list has a somewhat lower maximum throughput at the broker. Only subscriptions with a list pay it, and it is small next to the delivery, storage and purge work the excluded events no longer cost. A subscription with an empty list keeps `$Default` and pays nothing.

A service can name event types it does not want in an opt-out list
(`RoutingOptions.ExcludeEventType<TEvent>()` or `Whizbang:Routing:ExcludedEventTypes`; see
[excluded event types](../../fundamentals/dispatcher/routing#excluded-event-types) for the API, the
startup checks and why the list is opt-out only). On Azure Service Bus each event subscription then
carries one rule that drops those types at the broker. A subscription that excludes nothing keeps its
`$Default` match-all rule and is never touched.

**The rule.** The rule is named `ExcludedEventTypes` and lists only the subjects published to that
subscription's topic, with single quotes doubled:
{verified: ServiceBusExcludedEventTypesTests.BuildExpression_Subjects_NotInWithANullGuardAsync, ServiceBusExcludedEventTypesTests.BuildExpression_QuoteInASubject_IsDoubledAsync, AzureServiceBusExcludedEventTypesSubscribeTests.Subscribe_ExcludedSubjects_AppliesTheRuleAsync}

```sql{title="The excluded event types rule on one event subscription" description="A SQL filter that delivers every event except the excluded subjects, and still delivers a message published without a subject." tests=["ServiceBusExcludedEventTypesTests.BuildExpression_Subjects_NotInWithANullGuardAsync"]}
sys.Label IS NULL OR NOT (sys.Label IN ('myapp.inventory.events.inventorylevelsampledevent', 'myapp.inventory.events.outer+pricetickevent'))
```

**Why the `IS NULL` guard.** In a SQL filter, `NULL IN (...)` is unknown, and a filter that evaluates to
unknown drops the message. Without the guard, a message published with no subject would be dropped,
where the `$Default` rule it replaces delivered it.

#### Reconciling the rule {#excluded-event-types-reconcile}

The rule is reconciled on every subscribe, idempotently, so every instance converges the shared
subscription on the list it runs with:

| Starting state | What the reconcile does | Verified |
|----------------|-------------------------|----------|
| Nothing excluded, never excluded | Writes nothing: `$Default` stays as it is | {verified: ServiceBusExcludedEventTypesTests.Apply_NothingExcluded_NeverExcluded_TouchesNothingAsync, AzureServiceBusExcludedEventTypesSubscribeTests.Subscribe_EmptyList_LeavesDefaultAndLogsTheEffectiveRuleAsync} |
| Types excluded, only `$Default` present | Creates `ExcludedEventTypes` first, then deletes `$Default` | {verified: ServiceBusExcludedEventTypesTests.Apply_Excluded_FromDefault_CreatesTheRuleThenRemovesDefaultAsync} |
| Types excluded, rule already carries this list | Touches nothing | {verified: ServiceBusExcludedEventTypesTests.Apply_Excluded_AlreadyConverged_TouchesNothingAsync} |
| Types excluded, rule carries another list or another filter kind | Replaces the rule's filter in place | {verified: ServiceBusExcludedEventTypesTests.Apply_Excluded_DifferentList_ReplacesTheRuleInPlaceAsync, ServiceBusExcludedEventTypesTests.Apply_Excluded_RuleHasAnotherFilterKind_ReplacesItInPlaceAsync, ServiceBusExcludedEventTypesTests.Apply_Excluded_RuleMatchAllAndDefaultPresent_UpdatesThenRemovesDefaultAsync} |
| Another instance created the rule between the read and the create | The lost create (409) becomes an update of the rule the other instance created | {verified: ServiceBusExcludedEventTypesTests.Apply_Excluded_CreateRacesAnotherInstance_UpdatesTheRuleItCreatedAsync} |
| Another instance already deleted `$Default` | The 404 is the wanted state and is tolerated | {verified: ServiceBusExcludedEventTypesTests.Apply_Excluded_DefaultAlreadyRemovedByAnotherInstance_IsToleratedAsync} |
| The list is emptied after types were excluded | The rule is **kept** and its filter replaced in place by a match-all filter, rather than deleted | {verified: ServiceBusExcludedEventTypesTests.Apply_NothingExcluded_PreviouslyExcluded_ReplacesTheRuleInPlaceWithMatchAllAsync, ServiceBusExcludedEventTypesTests.Apply_NothingExcluded_RuleAlreadyMatchAll_TouchesNothingAsync, ServiceBusExcludedEventTypesTests.Apply_NothingExcluded_RuleIsSqlOneEqualsOne_TouchesNothingAsync, ServiceBusExcludedEventTypesTests.Apply_NothingExcluded_RuleHasAnotherFilterKind_ReplacesItWithMatchAllAsync} |
| The list is too long for one filter and an earlier, shorter list left an exclusion rule | The stale rule's filter is replaced in place by a match-all filter, so the old list stops being excluded. No partial rule is written | {verified: ServiceBusExcludedEventTypesTests.Apply_Excluded_ExpressionOverTheBrokerLimit_ReplacesAStalerExclusionWithMatchAllAsync} |
| Nothing excluded (or the list is too long) and the subscription has no rule at all | Creates the match-all `$Default` rule, since a subscription with no rule delivers nothing. A 409 from another instance restoring it first is the wanted state | {verified: ServiceBusExcludedEventTypesTests.Apply_NothingExcluded_SubscriptionHasNoRuleAtAll_RestoresDefaultAsync, ServiceBusExcludedEventTypesTests.Apply_NothingExcluded_DefaultRestoredByAnotherInstanceFirst_IsToleratedAsync} |
| Nothing excluded and the subscription has only rules the reconcile does not manage | Touches nothing: those rules decide what the subscription gets | {verified: ServiceBusExcludedEventTypesTests.Apply_NothingExcluded_OnlyForeignRules_TouchesNothingAsync} |
| Another rule the reconcile does not manage remains | **Warning**: that rule can still deliver an excluded type | {verified: ServiceBusExcludedEventTypesTests.Apply_Excluded_ForeignRuleRemains_WarnsThatItCanStillDeliverAsync} |
| A create, update or delete fails for another reason | **Warning**; the subscription keeps delivering what its current rules match | {verified: ServiceBusExcludedEventTypesTests.Apply_Excluded_CreateFails_LogsAWarningAndKeepsDefaultAsync, ServiceBusExcludedEventTypesTests.Apply_Excluded_DeleteFailsWithAnotherStatus_LogsAWarningAsync, ServiceBusExcludedEventTypesTests.Apply_Excluded_CreateFailsWithAnotherConflictStatus_LogsAWarningAsync} |

**Never zero rules.** Rules are only ever created or replaced in place before anything is deleted, and
`$Default` is deleted only once the `ExcludedEventTypes` rule carries its filter. A subscription with no
rule delivers nothing, so at no point can a reconcile, or two instances reconciling at once, leave one.
This is also why an emptied list keeps its rule with a match-all filter: deleting it could race another
instance deleting `$Default` and leave the subscription with no rule at all.

Each subscribe logs the effective rule at Information: the SQL filter, or that the subscription
delivers every event.

#### Filter length limit {#excluded-event-types-length-limit}
{verified: ServiceBusBrokerExclusionSupportTests.WhyExclusionCannotApply_ExactlyAtTheLimit_IsNull_AndOneMore_IsFilterTooLongAsync, ServiceBusBrokerExclusionSupportTests.WhyExclusionCannotApply_SixtyLongSubjects_IsFilterTooLongAsync, ServiceBusBrokerExclusionSupportTests.WhyExclusionCannotApply_QuoteDoubled_CountsTowardTheLimitAsync, ServiceBusBrokerExclusionSupportTests.AddAzureServiceBusTransport_RegistersItsExclusionSupportAsync}

A SQL filter is limited to 1,024 characters. Unlike [routing pattern filters](#routing-filters), the
exclusion cannot be split across rules: the broker delivers a message when **any** rule matches, so a
second rule would deliver everything the first excludes. The limit counts the whole rule as written,
including the doubled quotes; a rule of exactly 1,024 characters is applied.

The transport registers an `IBrokerExclusionSupport` that checks each subscription's rule length at
startup, while the transport consumer builds its event destinations. When one topic's rule would be
longer than the limit, that subscription **falls back to receiving every event**, visibly: it carries no
excluded subjects, it shows Degraded in the `whizbang_broker_filtering` health check with the reason
`FilterTooLong`, it is counted in `whizbang.transport.exclusion_not_applied`, and a Warning names it. The
receive boundary discards what nothing here consumes. To fail startup instead, set
`Whizbang:Transports:AzureServiceBus:BrokerFiltering:FailStartupWhenExclusionCannotApply` to `true`. See
[broker filtering](transport-consumer.md#broker-filtering-fallback). Either way, exclude fewer types on
that topic.
{verified: BrokerFilteringTests.BuildEventDestinations_FilterTooLong_FallsBackToReceiveEverythingAsync, BrokerFilteringTests.BuildEventDestinations_FailStartup_FilterTooLong_ThrowsNamingTheTopicAndReasonAsync}

**The reconcile is the backstop.** A destination the transport consumer did not build can still reach the
reconcile with an over-limit list. The reconcile then logs an Error naming the topic, the count and the
length, and converges the subscription on delivering every event: a subscription on `$Default` is left as
it is, and an exclusion rule an earlier, shorter list left is replaced by a match-all filter rather than
kept excluding that old list.
{verified: ServiceBusExcludedEventTypesTests.Apply_Excluded_ExpressionOverTheBrokerLimit_LogsAnErrorAndTouchesNothingAsync, ServiceBusExcludedEventTypesTests.Apply_Excluded_ExpressionOverTheBrokerLimit_ReplacesAStalerExclusionWithMatchAllAsync}

A topic in an [absorbed namespace](../../fundamentals/dispatcher/routing#absorbed-namespaces) gets no
exclusion rule either: every event on it is stored, so the subscription receives everything and is
reported with the reason `AbsorbedNamespace`. Setting
`Whizbang:Transports:AzureServiceBus:BrokerFiltering:Mode` to `ReceiveEverything` turns the rule off for
every Service Bus subscription on purpose; the RabbitMQ section does not affect it.

#### When the rule is not applied {#excluded-event-types-not-applied}
{verified: AzureServiceBusExcludedEventTypesSubscribeTests.Subscribe_AutoProvisionDisabled_WithSubjects_WarnsAndTouchesNothingAsync, AzureServiceBusExcludedEventTypesSubscribeTests.Subscribe_AutoProvisionDisabled_EmptyList_IsSilentAsync, AzureServiceBusExcludedEventTypesSubscribeTests.Subscribe_NoAdminClient_WithSubjects_WarnsAsync, AzureServiceBusExcludedEventTypesSubscribeTests.Subscribe_DestinationWithoutTheKey_NeverReadsRulesAsync, AzureServiceBusExcludedEventTypesSubscribeTests.Subscribe_KeyIsNotAnArray_IsIgnoredAsync}

Rule writes need the management plane, like every other rule this transport writes. With no
[admin client](#admin-client), or with `AutoProvisionInfrastructure = false`, a non-empty list logs a
Warning and the subscription keeps delivering every event; an empty list is silent. Only event
destinations carry the excluded subjects, so an inbox or a custom destination is never touched.

**`IServiceBusAdminClient.UpdateRuleAsync`.** Replacing a rule's filter in place is one broker operation,
so the subscription is never without the rule, unlike a delete followed by a create. The interface gains
`UpdateRuleAsync(topicName, subscriptionName, rule, cancellationToken)`, which the built-in wrapper passes
through to `ServiceBusAdministrationClient.UpdateRuleAsync`. Its default implementation throws
`NotSupportedException`, so a custom admin client written before it keeps compiling; the reconcile then
logs a Warning and the subscription keeps delivering every event.
{verified: ServiceBusAdminClientDefaultsTests.UpdateRuleAsync_Default_IsNotSupportedAsync, ServiceBusAdminClientWrapperTests.UpdateRuleAsync_PassesTheRuleThroughAsync}

#### Changing the list during a rollout {#excluded-event-types-rollout}

All instances of a service share one subscription per topic, and each one reconciles the rule to its
own list when it subscribes. While a deployment that changes the list is rolling out, **the last
instance to subscribe wins**: an instance still on the old list can put the old rule back, until every
instance runs the new list. A version of the library without this feature does not touch the rule, so
rolling back past it leaves the last rule in place; to remove it, empty the list on a version that has
the feature.

:::warning
**Adding a handler for a type that is currently excluded.** Startup refuses a list that excludes a type
the service consumes, so the type has to leave the list in the same release that adds its handler. During
that rollout, an old instance can still re-apply the exclusion, and the broker then drops events the new
handler is waiting for; they are never delivered or recorded. Take it in two releases instead: first
remove the type from the list (it is delivered and discarded at the receive boundary), and add the
handler once every instance runs without the exclusion.
:::

### Addressed subscriptions {#addressed-subscriptions}
{verified: AzureServiceBusAddressedRulesTests.Subscribe_AnAddressedRecipient_GetsTheTwoCorrelationRules_BeforeTheMatchAllGoesAsync, AzureServiceBusAddressedRulesTests.Subscribe_RulesAlreadyInPlace_WritesNothingAsync, AzureServiceBusAddressedRulesTests.Subscribe_WithoutTheKey_OrWithoutTheManagementPlane_TouchesNoRuleAsync}

A destination carrying `AddressedRecipient` metadata (the [addressed-delivery](../addressed-delivery#the-handshake)
control topic, `whizbang.addressed-delivery`) gets two correlation rules: `addressed-to-self`
(`whizbang.to.<service>` = true) and `addressed-broadcast` (`whizbang.broadcast` = true). Both are created before any
other rule is removed, so the subscription is never without a rule, and once in place they are never rewritten. On the
emulator, without an [admin client](#admin-client), or with `AutoProvisionInfrastructure = false`, the subscription
keeps its match-all rule and the listener ignores what is not addressed to it.

---

## Usage Patterns

In a Whizbang application you rarely call the transport directly — publishing flows through the **outbox** (`dispatcher.PublishAsync` → outbox → `OutboxDrainWorker` → transport), and subscribing is handled by `TransportConsumerWorker` via `AddTransportConsumer()`. The examples below show the transport-level API those workers use.

### Publishing Messages

```csharp{title="Publishing Messages" description="Transport-level publish (normally driven by the outbox workers)" category="Configuration" difficulty="ADVANCED" tags=["Messaging", "Transports", "Publishing", "Messages"] tests=["AzureServiceBusTransportPublishPathTests.PublishAsync_EnvelopeWithCorrelationAndCausation_ProjectsWirePropertiesAsync", "AzureServiceBusTransportPublishPathTests.PublishAsync_WithPreSerializedBytes_SendsHintBytesAsWireBodyAsync"]}
using Whizbang.Core.Transports;

// ITransport.PublishAsync signature:
//   Task PublishAsync(
//     IMessageEnvelope envelope,
//     TransportDestination destination,
//     string? envelopeType = null,
//     ReadOnlyMemory<byte>? preSerializedBytes = null,
//     CancellationToken cancellationToken = default);

var destination = new TransportDestination(
  Address: "whizbang-events",
  RoutingKey: "inventory-service",
  Metadata: new Dictionary<string, JsonElement> {
    // StreamId in metadata → SessionId for FIFO ordering (sessions enabled)
    ["StreamId"] = JsonSerializer.SerializeToElement(streamId.ToString()),
    ["Destination"] = JsonSerializer.SerializeToElement("inventory")
  }
);

// envelope: an IMessageEnvelope produced by the dispatcher/outbox pipeline
await transport.PublishAsync(envelope, destination, cancellationToken: ct);
```

### Subscribing to Messages {#batch-subscribe}

The transport exposes **batch** subscription — `TransportConsumerWorker` uses `SubscribeBatchAsync` and feeds batches into the inbox pipeline:

```csharp{title="Subscribing to Messages" description="Transport-level batch subscribe (normally driven by TransportConsumerWorker)" category="Configuration" difficulty="ADVANCED" tags=["Messaging", "Transports", "Subscribing", "Messages"] unverified="verified by AzureServiceBusBatchSubscribeTests, which is outside the current coverage map"}
using Whizbang.Core.Transports;

await transport.InitializeAsync(stoppingToken);

var destination = new TransportDestination(
  Address: "whizbang-events",
  RoutingKey: "inventory-service",
  Metadata: new Dictionary<string, JsonElement> {
    ["SubscriberName"] = JsonSerializer.SerializeToElement("inventory-service"),
    ["DestinationFilter"] = JsonSerializer.SerializeToElement("inventory")
  }
);

ISubscription subscription = await transport.SubscribeBatchAsync(
  batchHandler: async (messages, ct) => {
    // TransportConsumerWorker: store every message via StoreInboxMessagesAsync
    // (a skipped one is stored settled); handlers fire from the inbox pipeline
    foreach (var message in messages) {
      await ProcessTransportMessageAsync(message, ct);
    }
  },
  destination: destination,
  batchOptions: new TransportBatchOptions(),
  cancellationToken: stoppingToken
);

// Dispose the subscription on shutdown (ISubscription : IDisposable)
subscription.Dispose();
```

**Prefer the turnkey path**: `services.AddWhizbang().WithRouting(...).AddTransportConsumer()` wires all of this — subscriptions, resilience, inbox storage, and handler dispatch — automatically. See [Transport Consumer](./transport-consumer.md).

### Correlation Filters (Production)

**Without Aspire** - Manual filter provisioning:

```csharp{title="Correlation Filters (Production)" description="Without Aspire - Manual filter provisioning:" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Correlation", "Filters"] unverified="verified by AzureServiceBusProvisioningPathTests, which is outside the current coverage map"}
// Destination metadata triggers automatic filter provisioning
var destination = new TransportDestination(
  Address: "whizbang-events",
  RoutingKey: "inventory-service",
  Metadata: new Dictionary<string, JsonElement> {
    // DestinationFilter triggers correlation-filter provisioning during subscribe
    ["DestinationFilter"] = JsonSerializer.SerializeToElement("inventory")
  }
);

// Transport automatically provisions CorrelationFilter:
// - Deletes $Default rule
// - Creates DestinationFilter rule with Destination = "inventory"
var subscription = await transport.SubscribeBatchAsync(
  batchHandler, destination, new TransportBatchOptions());
```

**With Aspire** - Automatic filter provisioning:

```csharp{title="Correlation Filters (Production) (2)" description="With Aspire - Automatic filter provisioning:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Correlation", "Filters"] unverified="configuration — no behavior to assert"}
// Aspire handles filter provisioning in AppHost
var subscription = topic.AddServiceBusSubscription("inventory-service")
  .WithDestinationFilter("inventory");  // Provisioned by Aspire at startup
```

---

## Transport Capabilities

The Azure Service Bus transport declares these capabilities:

```csharp{title="Transport Capabilities" description="The Azure Service Bus transport declares these capabilities:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Transport", "Capabilities"] tests=["AzureServiceBusTransportUnitTests.Capabilities_WithEnableSessions_IncludesOrderedAsync", "AzureServiceBusTransportUnitTests.Capabilities_WithoutEnableSessions_ExcludesOrderedAsync"]}
TransportCapabilities.PublishSubscribe |   // ✅ Pub/sub via topics
TransportCapabilities.Reliable |           // ✅ At-least-once delivery
TransportCapabilities.BulkPublish |        // ✅ Batched sends
(EnableSessions ? TransportCapabilities.Ordered : None)  // ✅ FIFO within sessions
```

**Not Supported**:
- ❌ `RequestResponse` - Use Inbox/Outbox with correlation IDs instead
- ❌ `ExactlyOnce` - Requires Inbox pattern for deduplication
- ❌ `Streaming` - Use pub/sub with multiple messages

---

## Serialization (AOT-Compatible)

### JsonContextRegistry Integration

Azure Service Bus transport uses `JsonContextRegistry` for AOT-compatible serialization:

```csharp{title="JsonContextRegistry Integration" description="Azure Service Bus transport uses JsonContextRegistry for AOT-compatible serialization:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "JsonContextRegistry", "Integration"] unverified="internal serialization detail — not directly exercised by a test"}
// Publishing (serialize envelope)
var envelopeType = envelope.GetType();
var typeInfo = _jsonOptions.GetTypeInfo(envelopeType)
  ?? throw new InvalidOperationException($"No JsonTypeInfo found for {envelopeType.Name}");

var json = JsonSerializer.Serialize(envelope, typeInfo);  // Zero reflection

// Message metadata stores envelope type
message.ApplicationProperties["EnvelopeType"] = envelopeType.AssemblyQualifiedName;
```

**Subscribing (deserialize envelope)**:

```csharp{title="JsonContextRegistry Integration (2)" description="Subscribing (deserialize envelope):" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "JsonContextRegistry", "Integration"] unverified="internal serialization detail — not directly exercised by a test"}
// Get envelope type from metadata
var envelopeTypeName = message.ApplicationProperties["EnvelopeType"] as string;
var envelopeType = Type.GetType(envelopeTypeName);

// Deserialize using JsonTypeInfo
var typeInfo = _jsonOptions.GetTypeInfo(envelopeType);
var envelope = JsonSerializer.Deserialize(json, typeInfo) as IMessageEnvelope;
```

**Why AOT-compatible?**
- `JsonContextRegistry` pre-generates `JsonTypeInfo` for all message types
- No reflection at runtime - all serialization metadata compiled
- Full Native AOT support

---

### Metadata as Application Properties {#metadata-application-properties}

Destination and per-message metadata travels as Service Bus application properties, which hold only
primitive values. Each JSON value is sent as the closest primitive that holds it exactly:

| JSON value | Sent as | |
|---|---|---|
| A string | `string` | |
| A whole number within 64 bits | `long` | |
| Any other number a `double` holds | `double` | {verified: AzureServiceBusTransportThrottleAndAdaptiveTests.PublishAsync_MetadataFractionalNumber_SendsDoubleAsync} |
| A number beyond the `double` range, such as `1e400` | The original JSON text, never infinity | {verified: AzureServiceBusTransportThrottleAndAdaptiveTests.PublishAsync_MetadataNumberBeyondDoubleRange_SendsOriginalTextAsync} |
| `true` / `false` / `null` | `bool` / `bool` / no value | |
| An array or object | Its JSON text | |

.NET parses a number beyond the `double` range to infinity and reports success, so a finite result is
what decides that the number is sent as a `double`.

## Emulator Support

### Aspire Service Bus Emulator

Whizbang detects the emulator automatically:

```csharp{title="Aspire Service Bus Emulator" description="Whizbang detects the emulator automatically:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Aspire", "Service"] unverified="internal emulator-detection logic — not directly exercised by a test"}
// Detection logic (from the connection string's endpoint)
_isEmulator = endpoint.Contains("localhost", StringComparison.OrdinalIgnoreCase) ||
              endpoint.Contains("127.0.0.1");
```

**Emulator Differences**:

| Feature | Production | Emulator |
|---------|-----------|----------|
| **Admin API** | ✅ Available (port 443) | ❌ Not supported |
| **Connectivity Check** | Via `GetNamespacePropertiesAsync()` | Skipped (client open check) |
| **Filter Provisioning** | Manual via Admin API | Aspire provisions at startup |
| **Initialization** | Full verification | Simplified verification |

**Example**:

```csharp{title="Aspire Service Bus Emulator (2)" description="Aspire Service Bus Emulator" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Aspire", "Service"] unverified="Azure Service Bus / Aspire wiring — not exercised by a test"}
// AppHost
var serviceBus = builder.AddAzureServiceBus("messaging")
  .RunAsEmulator();  // Starts container with emulator

// Transport detects emulator and skips Admin API calls
var transport = new AzureServiceBusTransport(connectionString, jsonOptions);
await transport.InitializeAsync();  // Skips admin verification for emulator
```

---

## Receiving: stored before settling {#stored-before-settling}

The transport completes a message only after the consumer's handler has stored it. Every body that is a
valid envelope is handed to the handler: as its typed envelope when this service can read it, otherwise
as received (an envelope of `JsonElement` with the type the producer named). That covers a type no JSON
context here describes, a body the typed read rejects, a payload no local receptor or perspective
consumes, and a valid envelope with no `EnvelopeType` application property. A raw receptor registered for
the type runs once the message is stored. Whether to process it is the consumer's decision, made with the
row: a message it skips is stored settled with the reason (see
[skipped messages](./transport-consumer#skipped-messages)).

Only a body that is not a readable envelope (or one whose message id is not a UUIDv7) is refused. It is
dead-lettered at the broker, never completed and dropped, and the
[transport dead-letter drain](../../operations/dead-letter-queue/transport-recovery) gives it custody. A
message the poison detector quarantines is dead-lettered at the broker as before.

Operators see fewer ack-drop warnings and more inbox rows: messages that used to be completed and dropped
at receive now leave settled rows, purged by maintenance with other completed inbox rows.

:::updated
Before this release the transport completed and dropped a message whose type no context described, one
the typed read rejected and one no local consumer took (logged as `MissingJsonTypeInfo`,
`DeserializationFailed` or `NoLocalConsumer`), handled a raw receptor match with no inbox row, and
dead-lettered a valid envelope that lacked the `EnvelopeType` property. The `receptorRegistry`,
`perspectiveRegistry`, `discardPolicy` and `absorbedNamespaces` constructor parameters of
`AzureServiceBusTransport` fed that filter. They are kept for compatibility and are no longer consulted on
receive.
:::
{verified: AsbReceiveStoresBeforeSettlingTests.Decide_AValidEnvelopeOfATypeThisServiceDoesNotKnow_IsHandedOnAsReceivedAsync, AsbReceiveStoresBeforeSettlingTests.Decide_AValidEnvelopeTheTypedReadRejects_IsHandedOnAsReceivedAsync, AsbReceiveStoresBeforeSettlingTests.Decide_AnEnvelopeNoLocalConsumerTakes_IsHandedOnToBeStoredAsync, AsbReceiveStoresBeforeSettlingTests.Decide_AnEnvelopeARawReceptorTakes_IsHandedOnToBeStored_WithTheReceptorAsync, AsbReceiveStoresBeforeSettlingTests.Decide_AValidEnvelopeWithNoEnvelopeTypeProperty_IsHandedOnAsReceivedAsync, AsbReceiveStoresBeforeSettlingTests.Decide_AnEnvelopeWhoseIdIsNotAMessageId_IsDeadLetteredAsync, AsbReceiveStoresBeforeSettlingTests.Decide_ABodyThatIsNotAnEnvelope_IsDeadLetteredAsync}

## Retry and Error Handling

### Automatic Retry with Abandon {#dead-lettering}

```csharp{title="Automatic Retry with Abandon" description="Automatic Retry with Abandon" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Automatic", "Retry"] unverified="raw Azure Service Bus SDK processing loop — not exercised by a test"}
try {
  // Invoke handler
  await handler(envelope, ct);

  // Complete on success
  await args.CompleteMessageAsync(message, ct);
} catch (Exception ex) {
  var deliveryCount = message.DeliveryCount;

  if (deliveryCount >= MaxDeliveryAttempts) {
    // Dead-letter after max attempts
    await args.DeadLetterMessageAsync(
      message,
      "MaxDeliveryAttemptsExceeded",
      ex.Message,
      ct
    );
  } else {
    // Abandon to retry (message returns to subscription)
    await args.AbandonMessageAsync(message, ct);
  }
}
```

**Retry Behavior**:
- Message abandoned → returns to subscription queue
- Service Bus applies exponential backoff
- After 10 attempts (default) → dead-lettered

### Namespace Throttling {#namespace-throttling}

When the broker reports that the namespace is being throttled (`ServiceBusFailureReason.ServiceBusy`, error 50009), every receive slot that keeps retrying adds to the pressure. The transport answers with a single pause instead: it stops the processor that reported the throttle, waits, and starts it again. The first pause lasts 2 seconds and each consecutive throttle doubles it, up to 60 seconds; a throttle after 5 minutes without one starts again at 2 seconds. While a pause is in progress, further throttle reports start no other pause.
{verified: AzureServiceBusTransportThrottleAndAdaptiveTests.NamespaceThrottle_ServiceBusy_PausesThenResumesTheSessionProcessorAsync, AzureServiceBusTransportThrottleAndAdaptiveTests.NamespaceThrottle_ResumeFails_StillEndsPauseSoALaterThrottleIsHandledAsync}

Disposing the transport ends a pause still waiting, and disposal waits for it: the processor stays stopped, and the transport logs `Throttle pause for {TopicName}/{SubscriptionName} ended by transport disposal; the processor stays stopped` at Information level. Before [#1721](https://github.com/whizbang-lib/whizbang/issues/1721), the pause ran on after disposal and restarted the processor of a disposed transport once it ran out, after the host had disposed the service provider.
{verified: AzureServiceBusTransportThrottleAndAdaptiveTests.NamespaceThrottle_TransportDisposedDuringThePause_EndsThePauseWithoutRestartingAsync}

`ServiceBusy` is handled only by the throttle pause and its backoff. It is not a connection error, so it never asks the
transport consumer for a [connection recovery](transport-consumer.md#connection-recovery): rebuilding every
subscription cannot help a throttled namespace, and the management-plane calls a re-subscribe makes count against the
same throttle. Communication problems and timeouts still ask for one.
{verified: AzureServiceBusThrottleRecoveryTests.ServiceBusyOnASessionProcessor_InvokesNoRecovery_MakesNoAdminCalls_AndPausesAcceptsAsync, AzureServiceBusThrottleRecoveryTests.ServiceBusyOnANonSessionProcessor_InvokesNoRecovery_AndMakesNoAdminCallsAsync, AzureServiceBusThrottleRecoveryTests.ConnectionLevelErrors_StillInvokeRecoveryAsync}

Each throttled receive or session accept is counted on the `Whizbang.Transports.AzureServiceBus` meter:

| Instrument | Kind | Tags | Meaning |
|---|---|---|---|
| `whizbang.transport.asb.receive_throttled` | Counter | `topic`, `subscription` | Receives and session accepts the namespace refused as throttled (`ServiceBusy`, 50009). A steady rate means the namespace is over its throughput. |

{verified: AzureServiceBusThrottleRecoveryTests.ServiceBusy_IsCountedPerTopicAndSubscriptionAsync}

Earlier releases answered `ServiceBusy` with a connection recovery; see [Throttling that does not clear](#throttling-that-does-not-clear).

### Dead Letter Queue Monitoring

```csharp{title="Dead Letter Queue Monitoring" description="Dead Letter Queue Monitoring" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Dead", "Letter"] unverified="raw Azure Service Bus SDK — not a Whizbang API"}
// Monitor DLQ for failed messages
var receiver = client.CreateReceiver(
  "whizbang-events",
  "inventory-service",
  new ServiceBusReceiverOptions {
    SubQueue = SubQueue.DeadLetter
  }
);

await foreach (var message in receiver.ReceiveMessagesAsync()) {
  // Analyze failure reason
  var reason = message.DeadLetterReason;
  var description = message.DeadLetterErrorDescription;

  // Log for investigation
  logger.LogError("DLQ: {Reason} - {Description}", reason, description);
}
```

---

## Lock Renewal

### Automatic Lock Extension

```csharp{title="Automatic Lock Extension" description="Automatic Lock Extension" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Automatic", "Lock"] unverified="raw Azure Service Bus SDK options — not a Whizbang API"}
var processorOptions = new ServiceBusProcessorOptions {
  MaxConcurrentCalls = 20,
  AutoCompleteMessages = false,  // Manual completion after handler succeeds
  MaxAutoLockRenewalDuration = TimeSpan.FromMinutes(5)  // Auto-renew lock for 5 min
};
```

**How It Works**:
- Handler processes message (may take several minutes)
- Service Bus client automatically renews lock every 30 seconds
- Max renewal duration: 5 minutes (configurable)
- If processing exceeds 5 min → lock expires → message abandoned

**Best Practice**: Set `MaxAutoLockRenewalDuration` to expected max processing time + buffer.

---

## Receive Liveness

A receiver's underlying AMQP link can drop **without surfacing any error**: no
`ProcessErrorAsync` callback fires, nothing is dead-lettered, and process-level health checks
stay green — while messages accumulate unconsumed on the subscription. Session receivers are
particularly exposed: a dropped session receiver strands every message routed to its
subscription until the process restarts. The transport's other defenses cannot see this
failure mode — error-driven recovery needs a surfaced exception, and connectivity checks only
detect a disposed client, never a dead link on a live one.

The **receive-liveness watchdog** closes the gap. Every `ReceiveLivenessProbeInterval` it looks at
each subscription this instance has, and it decides in two steps.

**A stall is suspected** when a message is waiting on a subscription the watchdog checks. It checks two kinds:

- **A silent subscription:** this instance received no message on it for `ReceiveLivenessSilenceThreshold`. The suspicion
  is logged at Information.
- **A subscription that keeps receiving:** once per `ReceiveLivenessBusyCheckInterval`, because one message can be stuck
  while others are received. On a busy subscription some message is nearly always waiting, so this is routine and is
  logged at Debug. Each check costs one admin-plane count and one peek.

The watchdog remembers the oldest waiting message. It does nothing more yet: the message may have just
arrived, or another instance may be handling it. A message stays on the subscription, and in its
active count, until it is settled, and the broker does not show that it is locked.
{verified: ReceiveLivenessWatchdogTests.ProbeAsync_NeverSilentWithAStuckMessage_RecoversAtTheDocumentedDelayAsync, ReceiveLivenessWatchdogTests.ProbeAsync_BusyHealthySubscription_ReadsTheBrokerOncePerBusyCheckIntervalAsync, ReceiveLivenessWatchdogTests.ProbeAsync_BusyCheckIntervalSet_ChecksAReceivingSubscriptionThatOftenAsync}

**A stall is confirmed** when that same message is still the oldest one waiting after
`ReceiveLivenessStallConfirmation`, and this instance [had room to take it](#receive-liveness-slots) all that time. By
default that is `MaxAutoLockRenewalDuration` plus `SubscriptionLockDuration`, the longest any receiver can hold a
message: 10 minutes with their defaults. Each instance adds
[its share of a short spread](#receive-liveness-several-instances). Nobody is receiving the message, so the watchdog logs
a Warning and recovers the subscription.
{verified: ReceiveLivenessWatchdogTests.ProbeAsync_BacklogStaysPastTheConfirmationTime_RecoversAtTheDocumentedDelayAsync, ReceiveLivenessWatchdogTests.ProbeAsync_AnotherInstanceHoldsOneMessageAcrossSeveralSweeps_DoesNotRecoverAsync, ReceiveLivenessWatchdogTests.StallConfirmation_NotSet_IsTheLongestAReceiverCanHoldAMessageAsync}

**A suspicion is cleared** when any of these happens:

- This instance received **that** message, or the subscription was established again. Receiving other messages does not
  clear it: they show that the subscription receives, not that anybody receives the message that is stuck.
- No message is waiting any more.
- The oldest message has changed, so some receiver is working through the backlog.

A cleared suspicion is logged with its reason, at the level it was raised at.
{verified: ReceiveLivenessWatchdogTests.ProbeAsync_SameMessageStaysTheOldestWhileOthersAreReceived_RecoversOnceConfirmedAsync, ReceiveLivenessWatchdogTests.ProbeAsync_OldestMessageIsDeliveredHereAgainAndAgain_DoesNotRecoverAsync, AzureServiceBusTransportLivenessWiringTests.EveryReceivePath_OnlyTheSuspectedMessageEndsTheSuspicionAsync, ReceiveLivenessWatchdogTests.ProbeAsync_MessageArrivesAsTheSubscriptionIsProbedThenIsReceived_DoesNotRecoverAsync, ReceiveLivenessWatchdogTests.ProbeAsync_CountedMessageIsGoneWhenPeeked_SuspectsNothingAsync, ReceiveLivenessWatchdogTests.ProbeAsync_OldestMessageChangesWhileOthersAreReceived_DoesNotRecoverAsync, ReceiveLivenessWatchdogTests.ProbeAsync_AnotherInstanceKeepsASteadyBacklogMoving_DoesNotRecoverAsync, ReceiveLivenessWatchdogTests.ProbeAsync_OldestMessageChangesThenSticks_IsConfirmedFromTheNewOneAsync}

```mermaid{caption="How the watchdog judges one subscription: a waiting message is only a suspicion, and it is a stall once the same message stayed the oldest for the confirmation time while this instance had room to take it." tests=["ReceiveLivenessWatchdogTests.ProbeAsync_BacklogStaysPastTheConfirmationTime_RecoversAtTheDocumentedDelayAsync","ReceiveLivenessWatchdogTests.ProbeAsync_BusyHealthySubscription_ReadsTheBrokerOncePerBusyCheckIntervalAsync","ReceiveLivenessWatchdogTests.ProbeAsync_OldestMessageChangesWhileOthersAreReceived_DoesNotRecoverAsync","ReceiveLivenessWatchdogTests.ProbeAsync_DeepBacklogWithEverySlotBusyForAnHour_DoesNotRecoverAsync","ReceiveLivenessWatchdogTests.ProbeAsync_RecoveryDoesNotHelp_WaitsTwiceAsLongBeforeEachFurtherOneAsync"]}
flowchart TD
  C{Silent, or busy check due?} -->|no| N[Nothing to do]
  C -->|yes| W{A message is waiting?}
  W -->|no| H[Healthy]
  W -->|yes| S{Same oldest message<br/>as before?}
  S -->|no| F[Suspected: follow this message]
  S -->|yes| T{The oldest for the confirmation time<br/>while this instance had room?}
  T -->|no| K[Keep following it]
  T -->|yes| R[Warning: replace this subscription]
  R --> D[Same message again:<br/>the next wait is twice as long]
```

Silence with nothing waiting is healthy idle: the silence window starts again, and the broker is not
asked again until it has passed. When the broker cannot be read, the sweep skips that subscription
with a Warning and keeps any suspicion as it was. The sweep loop survives any error. Deferred
messages are passed over, because no receiver is given them.
{verified: ReceiveLivenessWatchdogTests.ProbeAsync_SilentPastThresholdWithoutBacklog_RebaselinesInsteadOfRecoveringAsync, ReceiveLivenessWatchdogTests.ProbeAsync_BrokerReadFails_KeepsTheSuspicionAndGoesOnToTheNextAsync, AzureServiceBusTransportLivenessWiringTests.OldestWaitingMessage_DeferredMessagesAhead_AreNotTheStuckMessageAsync}

### Detection delay {#receive-liveness-delay}

A subscription with a stuck message is replaced **within 19 minutes** with the defaults. The parts are:

| Part | Option | Default |
|---|---|---|
| Until the message is first looked at, on a silent subscription | `ReceiveLivenessSilenceThreshold`, from the last message received | 5 minutes |
| The same, on a subscription that keeps receiving | `ReceiveLivenessBusyCheckInterval`, from the moment it became the oldest one waiting | 5 minutes |
| Until the stall is confirmed | `ReceiveLivenessStallConfirmation` | 10 minutes |
| This instance's share of the spread | up to `ReceiveLivenessRecoverySpread` | 2 minutes |
| Until the next sweep, twice | two `ReceiveLivenessProbeInterval`s | 2 minutes |

Time the message spends [waiting for a slot](#receive-liveness-slots) comes on top, and so does the longer wait
[after a recovery that did not help](#receive-liveness-repeated).
{verified: ReceiveLivenessWatchdogTests.ProbeAsync_BacklogStaysPastTheConfirmationTime_RecoversAtTheDocumentedDelayAsync, ReceiveLivenessWatchdogTests.ProbeAsync_NeverSilentWithAStuckMessage_RecoversAtTheDocumentedDelayAsync}

- **To detect a stall sooner,** set `ReceiveLivenessStallConfirmation` to a shorter time, but no
  shorter than your longest message handling time. Below that, a message another instance is still
  handling looks like a stall.
- **With unlimited lock renewal, set it.** When `MaxAutoLockRenewalDuration` is
  `Timeout.InfiniteTimeSpan` there is no longest hold to use. While the option is unset a stall is
  only logged as suspected, and the subscription is never recovered.
  {verified: ReceiveLivenessWatchdogTests.StallConfirmation_NotSetWithUnlimitedRenewal_NeverConfirmsAsync, ReceiveLivenessWatchdogTests.StallConfirmation_Set_IsUsedAsItIsAsync}

### Waiting for a slot {#receive-liveness-slots}

Under a deep backlog the oldest message can wait a long time only because this instance is busy. It takes
`MaxConcurrentSessions` sessions at once, or without sessions `MaxConcurrentCalls` messages. While every one of these
slots is in use, the message is waiting its turn. It is not stuck.

- **The confirmation time counts from the last moment this instance had no room.** When a slot frees, the count starts
  again from there.
- **One Information line says so, once per message,** when the message has waited the whole confirmation time and only the
  busy slots explain it: `Message <n> on <topic>/<subscription> has been the oldest for <s>s, and is waiting for a slot`.
- **Hung handlers are still found.** A slot with no new delivery for the confirmation time no longer counts as busy. So
  handlers that hang on every slot delay the recovery by that time, and do not prevent it.
- **A stuck message is not confirmed while load stays at the limit.** An instance that fills every slot at least once per
  confirmation time keeps starting the count again. It confirms a stuck message only once load drops. Raise
  `MaxConcurrentSessions`, or add instances, if the Information line keeps appearing.

A [batch subscription](#batch-subscribe) without sessions hands each message on at once, so it always has room.
{verified: ReceiveLivenessWatchdogTests.ProbeAsync_DeepBacklogWithEverySlotBusyForAnHour_DoesNotRecoverAsync, ReceiveLivenessWatchdogTests.ProbeAsync_SlotsFullThenFreed_CountsFromTheMomentTheyFreedAsync, ReceiveLivenessWatchdogTests.ProbeAsync_EverySlotHung_IsStillReportedAndRecoveredAsync, ReceiveLivenessWatchdogTests.ProbeAsync_SameOldestMessageWithASlotFree_RecoversAsync, AzureServiceBusTransportLivenessWiringTests.SessionSubscription_EverySlotHeld_CountsTheStallFromTheSlotThatFreesAsync, AzureServiceBusTransportLivenessHandlingTests.NonSessionSubscription_EveryCallInProgress_CountsTheStallFromTheCallThatEndsAsync, ReceiveSlotTrackerTests.Hold_AfterAnotherSlotOutlivedItsHold_IsNotFullAsync}

### What is recovered {#receive-liveness-recovery}

The whole stalled subscription is replaced, and only that one, even when it is still receiving other messages. The SDK
gives no way to close one session from outside its handler, and the broker does not say which session is stuck. Nothing
in flight is lost. The processor is stopped first, which waits for its running handlers. A message they could not
complete is left to the broker, which delivers it again.
{verified: AzureServiceBusTransportLivenessHandlingTests.StalledSubscription_StillHandlingAnotherMessage_IsReportedOnceAndTheMessageCompletesAsync, AzureServiceBusTransportBatchPipelineTests.NonSessionBatch_ReceiverClosedBeforeCompletion_LeavesRedeliveryToTheBrokerAsync}

The transport reports it as a
[subscription disconnect](transports.md#subscription-disconnects), and whoever listens for its
disconnect disposes it and subscribes again. The transport consumer always listens. The other
subscriptions keep running, with the messages they are handling.
{verified: AzureServiceBusTransportLivenessWiringTests.StalledSubscription_WithADisconnectListener_IsTheOnlyOneReportedAsync, ReceiveLivenessWatchdogTests.ProbeAsync_OneStalledAmongHealthySubscriptions_RecoversOnlyThatOneAsync}

A subscription with no `OnDisconnected` handler cannot be replaced this way. The transport then calls
its recovery handler, which establishes **every** subscription again. If your own code
subscribes, attach a handler. A subscription your application disposed is left alone.
{verified: AzureServiceBusTransportLivenessWiringTests.Subscribe_WithoutReceives_SilencePastThresholdInvokesRecoveryHandlerAsync, AzureServiceBusTransportLivenessWiringTests.DisposedSubscription_SilentWithABacklog_IsNotRecoveredAsync}

### When a recovery does not help {#receive-liveness-repeated}

A recovery that leaves the same message the oldest one waiting did not help, and each one interrupts the messages the
subscription is handling. So while that message stays the oldest, each further recovery waits twice as long as the one
before, starting from the confirmation time, up to `ReceiveLivenessMaxRecoveryDelay` (1 hour by default). A Warning says
that the last recovery did not help, and names the message and how many there were in a row.

With the defaults the waits are 10, 20, 40 and then 60 minutes, each after the check that finds the message again.
Receiving the message, finding another one the oldest, or finding none waiting starts over. A value below the
confirmation time never shortens it.

When several recoveries do not free the message, this instance's receiver is probably not what holds it back. Look at the
message itself and at the receivers of the other instances.
{verified: ReceiveLivenessWatchdogTests.ProbeAsync_RecoveryDoesNotHelp_WaitsTwiceAsLongBeforeEachFurtherOneAsync, ReceiveLivenessWatchdogTests.ProbeAsync_MaxRecoveryDelayBelowTheConfirmationTime_KeepsTheConfirmationTimeAsync, ReceiveLivenessWatchdogTests.ProbeAsync_MessageReceivedAfterARecovery_StartsOverAsync, ReceiveLivenessWatchdogTests.ProbeAsync_AnotherMessageSticksAfterARecovery_StartsOverAsync, ReceiveLivenessWatchdogTests.ProbeAsync_NothingWaitsAfterARecovery_StartsOverAsync}

### Several instances {#receive-liveness-several-instances}

Every instance that shares the subscription sees the same stuck message, and the broker does not say whose receiver holds
it back. So each instance that confirms the stall replaces its own subscription. To keep them from all doing it at once,
each one draws a share of `ReceiveLivenessRecoverySpread` (2 minutes by default) when it starts, and waits that much
longer. The first recovery can then free the message before the next instance acts. `00:00:00` has every instance
recover as soon as it confirms the stall.
{verified: ReceiveLivenessWatchdogTests.ProbeAsync_TwoInstancesConfirmTheSameStall_OnlyTheFirstRecoversAsync, ReceiveLivenessWatchdogTests.ProbeAsync_RecoverySpread_DelaysThisInstanceByItsShareAsync}

### Known limit {#receive-liveness-limit}

When several instances share a subscription and only one of them has a stalled receiver, the others
keep the backlog moving, so the oldest message keeps changing and the stall is not detected. From the
broker, that instance looks the same as one that is simply given no messages. No message is stuck
meanwhile. The stall is detected once the backlog stops moving.
{verified: ReceiveLivenessWatchdogTests.ProbeAsync_AnotherInstanceKeepsASteadyBacklogMoving_DoesNotRecoverAsync}

### Options {#receive-liveness-options}

```csharp{title="Receive-Liveness Options" description="Watchdog configuration with defaults" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Liveness", "Recovery"] tests=["AzureServiceBusTransportUnitTests.EnableReceiveLivenessWatchdog_DefaultsToTrueAsync", "AzureServiceBusTransportUnitTests.ReceiveLivenessProbeInterval_DefaultsToSixtySecondsAsync", "AzureServiceBusTransportUnitTests.ReceiveLivenessSilenceThreshold_DefaultsToFiveMinutesAsync", "AzureServiceBusTransportUnitTests.ReceiveLivenessStallConfirmation_DefaultsToTheLongestHoldAsync", "AzureServiceBusTransportUnitTests.ReceiveLivenessBusyCheckInterval_DefaultsToFiveMinutesAsync", "AzureServiceBusTransportUnitTests.ReceiveLivenessMaxRecoveryDelay_DefaultsToOneHourAsync", "AzureServiceBusTransportUnitTests.ReceiveLivenessRecoverySpread_DefaultsToTwoMinutesAsync"]}
services.AddWhizbangAzureServiceBusTransport(options => {
  // Default: enabled. Requires the admin client (management-plane access) — without it the
  // watchdog disables itself, because silence alone cannot distinguish a stalled receiver
  // from an idle service.
  options.EnableReceiveLivenessWatchdog = true;

  // How often the watchdog sweeps tracked subscriptions.
  options.ReceiveLivenessProbeInterval = TimeSpan.FromSeconds(60);

  // How long a subscription may be silent before its backlog is checked.
  options.ReceiveLivenessSilenceThreshold = TimeSpan.FromMinutes(5);

  // How often a subscription that keeps receiving is checked for a message that is stuck.
  options.ReceiveLivenessBusyCheckInterval = TimeSpan.FromMinutes(5);

  // How long the same message must stay the oldest one waiting before the subscription is
  // recovered. Default: not set, which uses MaxAutoLockRenewalDuration + SubscriptionLockDuration.
  options.ReceiveLivenessStallConfirmation = null;

  // The longest wait before the subscription is recovered again over the same message.
  options.ReceiveLivenessMaxRecoveryDelay = TimeSpan.FromHours(1);

  // The time over which instances that share a subscription spread the recovery of one stall.
  options.ReceiveLivenessRecoverySpread = TimeSpan.FromMinutes(2);
});
```

`ReceiveLivenessBusyCheckInterval` and `ReceiveLivenessMaxRecoveryDelay` must be more than zero, and
`ReceiveLivenessRecoverySpread` must not be negative. Creating the transport fails otherwise, naming the option.
{verified: ReceiveLivenessWatchdogTests.Constructor_BusyCheckIntervalNotPositive_ThrowsNamingTheOptionAsync, ReceiveLivenessWatchdogTests.Constructor_MaxRecoveryDelayNotPositive_ThrowsNamingTheOptionAsync, ReceiveLivenessWatchdogTests.Constructor_RecoverySpreadNegative_ThrowsNamingTheOptionAsync}

Recovery re-establishes subscriptions through the same provisioning path as startup. Filter
rules apply **idempotently** there: when a subscription's rules already match the desired
state, they are left untouched, so a watchdog-triggered resubscribe does not churn rules (a
delete-then-recreate would briefly leave the subscription ruleless, silently dropping
messages published in that window).

## Receive diagnostics {#receive-diagnostics}

{verified: AzureServiceBusReceiveDiagnosticsTests.SessionBatch_PausedSubscription_LogsUnsettledWarningNamingTheMessageAsync, AzureServiceBusReceiveDiagnosticsTests.SessionBatch_HandsADeliveryToTheHandler_LogsItsIdAndDeliveryCountAtDebugAsync, AzureServiceBusReceiveDiagnosticsTests.Redelivery_HandledNormally_WritesOneInformationLineNamingItAsync}

When the broker dead-letters a message with `MaxDeliveryCountExceeded`, the question is where each
of its deliveries went. A delivery count only rises when a receiver took the message and did not
settle it, so every delivery was either handed to the handler and left unsettled, or lost before
the handler ever saw it (for example, held in a receiver's prefetch buffer when the receiver
closed). The transport writes three lines, all under the `AzureServiceBusTransport` logger
category, that answer it for any one message:

| Level | Line | When it is written | Verified |
|-------|------|--------------------|----------|
| Warning | `Message <id> of type <type> on <topic>/<subscription> was returned to the broker unsettled at delivery <n>: <reason>` | The transport gives a delivery back without completing or dead-lettering it. The reason is either "the subscription is paused or disposed, so it was abandoned without being handled" or "the handler failed, so it was abandoned for redelivery". A delivery dead-lettered at the delivery limit is settled and does not write it. | {verified: AzureServiceBusReceiveDiagnosticsTests.SessionBatch_PausedSubscription_LogsUnsettledWarningNamingTheMessageAsync, AzureServiceBusReceiveDiagnosticsTests.NonSessionBatch_PausedSubscription_LogsUnsettledWarningNamingTheMessageAsync, AzureServiceBusReceiveDiagnosticsTests.Session_PausedSubscription_LogsUnsettledWarningNamingTheMessageAsync, AzureServiceBusReceiveDiagnosticsTests.NonSession_PausedSubscription_LogsUnsettledWarningNamingTheMessageAsync, AzureServiceBusReceiveDiagnosticsTests.SessionBatch_HandlerFails_LogsUnsettledWarningNamingTheMessageAsync, AzureServiceBusReceiveDiagnosticsTests.NonSessionBatch_HandlerFails_LogsUnsettledWarningNamingTheMessageAsync, AzureServiceBusReceiveDiagnosticsTests.SessionBatch_HandlerFailsAtTheDeliveryLimit_DeadLettersWithoutAnUnsettledWarningAsync} |
| Debug | `Handing message <id> at delivery <n> from <topic>/<subscription> to the handler` | Every delivery, on every receive path (session and non-session, batch and single-message), just before the handler runs. | {verified: AzureServiceBusReceiveDiagnosticsTests.SessionBatch_HandsADeliveryToTheHandler_LogsItsIdAndDeliveryCountAtDebugAsync, AzureServiceBusReceiveDiagnosticsTests.NonSessionBatch_HandsADeliveryToTheHandler_LogsItsIdAndDeliveryCountAtDebugAsync, AzureServiceBusReceiveDiagnosticsTests.Session_HandsADeliveryToTheHandler_LogsItsIdAndDeliveryCountAtDebugAsync, AzureServiceBusReceiveDiagnosticsTests.NonSession_HandsADeliveryToTheHandler_LogsItsIdAndDeliveryCountAtDebugAsync} |
| Information | `Message <id> of type <type> arrived on <topic>/<subscription> at delivery <n>: an earlier delivery was not settled` | Once per delivery whose delivery count is above 1, as it arrives and before anything else happens to it. | {verified: AzureServiceBusReceiveDiagnosticsTests.Redelivery_HandledNormally_WritesOneInformationLineNamingItAsync, AzureServiceBusReceiveDiagnosticsTests.FirstDelivery_WritesNoRedeliveryLineAsync} |

The type is the envelope's payload type without its assembly, the named type itself when the
delivery's `EnvelopeType` is not an envelope name, or `unknown` when it names none.
{verified: AzureServiceBusReceiveDiagnosticsTests.MessageTypeOf_EnvelopeTypeEmptyOrNotAString_IsUnknownAsync, AzureServiceBusReceiveDiagnosticsTests.Session_PausedSubscription_LogsUnsettledWarningNamingTheMessageAsync}

### Reading the lines for one message

Search for the message id with the transport's category at Debug, then compare the delivery
numbers each line reports:

1. **Every delivery has a handed-to-handler line, and an unsettled Warning follows each one.**
   The handler saw every delivery and the transport gave it back; the Warning's reason says why
   (a paused or disposed subscription, or the handler failed, with the failure logged just before).
   A paused subscription stops its processor, so it hands back at most the deliveries already in
   flight when the pause landed; see [Paused subscriptions](#paused-subscriptions).
2. **Every delivery has a handed-to-handler line and no Warning.** The handler saw it and returned,
   and the transport then completed it; look for a completion failure (lock lost) logged after it.
3. **Delivery numbers are missing from the handed-to-handler lines.** Those deliveries never reached
   the handler. The broker counted them, but this code was never given them, so the loss is in the
   receiver below the handler: a prefetched message dropped when its session closed or was released,
   or a receiver in another process taking it. The Information line on the next delivery that does
   arrive shows the count already risen.
4. **No line at all for the message.** No delivery reached this process. Check which instances hold
   receivers on that subscription.

Debug is normally off in production, so turn it on for the `AzureServiceBusTransport` category on
one instance while you investigate. Each line checks its level before it formats anything, so a
disabled level costs one check per delivery and allocates nothing.
{verified: AzureServiceBusReceiveDiagnosticsTests.HandsADeliveryToTheHandler_WithDebugOff_FormatsNothingAsync, AzureServiceBusReceiveDiagnosticsTests.Redelivery_WithInformationOff_WritesAndFormatsNothingAsync, AzureServiceBusReceiveDiagnosticsTests.ReturnedUnsettled_WithWarningOff_WritesAndFormatsNothingAsync}

### Paused subscriptions {#paused-subscriptions}

{verified: AzureServiceBusPausedSubscriptionTests.SessionBatch_PausedForAStandDown_StopsTakingCheckpointDeliveriesAsync, AzureServiceBusPausedSubscriptionTests.NonSessionBatch_Paused_StopsItsProcessorAsync, AzureServiceBusPausedSubscriptionTests.SessionBatch_ResumedAfterAPause_StartsItsProcessorAndHandlesDeliveriesAsync}

A paused subscription stops its processor, so it takes no session and no message until it is
resumed. The run-control path pauses every subscription when the run permit closes: on a pause,
on a stop, and when an instance stands down for a newer version during a rolling upgrade.

Stopping, rather than receiving and handing each delivery back, is what keeps a rolling upgrade
from dead-lettering anything. Every hand-back (abandon) counts a delivery, and the instance that
holds a session keeps it while messages keep arriving. All of one origin's integrity checkpoints
share a session and arrive every minute, so a standing-down instance that kept its processor
running held those sessions and burned every message in them to the dead-letter queue with
`MaxDeliveryCountExceeded`. Stopped, it takes nothing, nothing is counted, and the newer instance
takes the session at once. The RabbitMQ transport follows the same rule: a paused subscription
cancels its consumer (see [RabbitMQ paused subscriptions](rabbitmq#paused-subscriptions)).

- The stop is started when the pause lands, not awaited: the processor's stop waits for the
  handlers in flight, and a pause can be reached from one of them. A delivery that reaches the
  handler before the stop lands is handed back once, with the unsettled Warning above.
  {verified: AzureServiceBusPausedSubscriptionTests.SessionBatch_ACheckpointInFlightAsThePauseLands_IsHandedBackOnceWithAWarningAsync}
- If the processor cannot be stopped, the subscription stays paused and logs a Warning that it
  keeps receiving; each delivery it takes is then handed back with the unsettled Warning.
  {verified: AzureServiceBusPausedSubscriptionTests.SessionBatch_PauseCannotStopTheProcessor_LogsAWarningAndStaysPausedAsync}
- Resuming waits for that stop to finish and starts the processor again.
  {verified: AzureServiceBusPausedSubscriptionTests.SessionBatch_ResumedAfterAPause_StartsItsProcessorAndHandlesDeliveriesAsync, AzureServiceBusPausedSubscriptionTests.NonSessionBatch_ResumedAfterAPause_StartsItsProcessorAsync}
- The [receive-liveness watchdog](#receive-liveness) does not treat a paused subscription's
  silence as a stall: it neither counts that silence nor re-subscribes the subscription, so a
  paused instance is never handed sessions by a recovery. Once the subscription is resumed it is
  watched again from a fresh silence window. A subscription established again for the same entity
  starts active and is watched.
  {verified: AzureServiceBusTransportLivenessWiringTests.SessionSubscription_PausedPastTheSilenceThreshold_IsNotRecoveredAndTakesNoSessionsAsync, AzureServiceBusTransportLivenessWiringTests.NonSessionSubscription_PausedPastTheSilenceThreshold_IsNotRecoveredAsync, AzureServiceBusTransportLivenessWiringTests.Subscription_ResumedAfterALongPause_IsWatchedAgainFromAFreshWindowAsync, AzureServiceBusTransportLivenessWiringTests.Subscription_EstablishedAgainAfterAPausedOne_IsWatchedAsync}
- A [namespace-throttle pause](#namespace-throttling) that ends while the subscription is paused
  leaves the processor stopped until the subscription is resumed.
  {verified: AzureServiceBusPausedSubscriptionTests.NamespaceThrottle_EndingWhileTheSubscriptionIsPaused_LeavesTheProcessorStoppedAsync}

## Observability

### OpenTelemetry Integration

Azure Service Bus transport emits OpenTelemetry spans:

```csharp{title="OpenTelemetry Integration" description="Azure Service Bus transport emits OpenTelemetry spans:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "OpenTelemetry", "Integration"] unverified="internal OpenTelemetry instrumentation — not directly exercised by a test"}
using var activity = WhizbangActivitySource.Transport.StartActivity("PublishAsync");

activity?.SetTag("transport.type", "AzureServiceBus");
activity?.SetTag("transport.topic", topicName);
activity?.SetTag("transport.subscription", subscriptionName);
activity?.SetTag("transport.emulator", isEmulator);
activity?.SetTag("message.id", envelope.MessageId.Value);
activity?.SetTag("message.correlation_id", correlationId);
```

**Trace Correlation**:
- `MessageId` → Unique message identifier
- `CorrelationId` → Request correlation across services
- `CausationId` → Parent message that caused this message

### Health Checks

```csharp{title="Health Checks" description="Health Checks" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Health", "Checks"] unverified="configuration — no behavior to assert"}
// Register health check
builder.Services.AddAzureServiceBusHealthChecks();

// Health check endpoint
app.MapHealthChecks("/health");
```

**Health Check Logic**:
```csharp{title="Health Checks (2)" description="Health Check Logic:" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Health", "Checks"] unverified="illustrative — diverges from the shipped AzureServiceBusHealthCheck; not exercised by a test"}
public async Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken ct) {
  if (!_transport.IsInitialized) {
    return HealthCheckResult.Unhealthy("Transport not initialized");
  }

  // Check if client is open
  if (_client.IsClosed) {
    return HealthCheckResult.Unhealthy("ServiceBusClient is closed");
  }

  return HealthCheckResult.Healthy("Azure Service Bus transport is healthy");
}
```

---

## Performance

### Throughput Benchmarks

| Metric | Value | Notes |
|--------|-------|-------|
| **Publish Latency** | ~10-50ms | Network + serialization |
| **Subscribe Latency** | ~20-100ms | Network + deserialization + handler |
| **Max Throughput** | ~10,000 msg/sec | Depends on namespace tier |
| **Serialization** | ~100ns | AOT-compiled JsonTypeInfo |

### Concurrency

```csharp{title="Concurrency" description="Concurrency" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Concurrency"] unverified="configuration — no behavior to assert"}
options.MaxConcurrentCalls = 20;  // Process 20 messages in parallel
```

**Guidelines**:
- **CPU-bound handlers**: Set to CPU core count
- **I/O-bound handlers**: Set to 2-4x CPU core count
- **High throughput**: Increase to 50-100 (monitor memory)

### Publish concurrency {#publish-concurrency}

`PublishMaxConcurrency` (default 200) is how many streams the transport publishes at once. A bulk publish groups its
messages by stream and sends each stream's messages in order, one batch after another. More streams at once drain a burst
over many streams faster, up to what the namespace takes in. On the Standard tier the namespace is usually the limit, so
lower the value (32 to 64) when the log shows many retries.
{verified: AzureServiceBusTransportUnitTests.PublishMaxConcurrency_DefaultsTo200Async}

### Prefetch {#prefetch}

`PrefetchCount` (default 50) is how many messages each receiver buffers ahead of processing. `MaxConcurrentSessions` times
`PrefetchCount` is the most messages an instance buffers. Raise it, to 100 to 200, for imports with many events per stream.
Keep it bounded: when an instance dies, the messages in its buffer wait for their session lock to expire before they are
delivered again.
{verified: AzureServiceBusTransportUnitTests.PrefetchCount_DefaultsTo50Async}

### Batching

The transport implements bulk publish (`TransportCapabilities.BulkPublish`): messages destined for the same topic are packed into `ServiceBusMessageBatch` chunks and sent with one network call per batch:

```csharp{title="Batching" description="Bulk publish packs messages into ServiceBusMessageBatch chunks" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Batching", "Future"] unverified="verified by AzureServiceBusTransportBatchPipelineTests, which is outside the current coverage map"}
// Inside the bulk publish path (simplified):
var currentBatch = await sender.CreateMessageBatchAsync(ct);
// ... TryAddMessage until full, then:
await sender.SendMessagesAsync(batch, cancellationToken);  // One call, many messages
```

---

## Best Practices

### DO ✅

- ✅ **Use Correlation Filters** for multi-tenant routing
- ✅ **Set MaxAutoLockRenewalDuration** to expected processing time + buffer
- ✅ **Monitor Dead Letter Queue** for failed messages
- ✅ **Use Aspire for local development** (emulator + automatic provisioning)
- ✅ **Initialize transport during startup** to fail fast if unreachable
- ✅ **Complete messages manually** after successful handling
- ✅ **Use IDispatcher** in subscription handlers for receptor routing

### DON'T ❌

- ❌ Use for request/response patterns (not supported - use Inbox/Outbox)
- ❌ Forget to abandon messages on transient errors (breaks retry)
- ❌ Dead-letter messages on transient errors (use abandon instead)
- ❌ Hardcode connection strings (use configuration/Aspire)
- ❌ Skip emulator detection (breaks admin API calls)
- ❌ Set MaxConcurrentCalls too high (causes memory pressure)

---

## Troubleshooting

### Problem: "MessagingEntityNotFound" on Publish

**Symptoms**: Publishing fails with `MessagingEntityNotFound` for a topic (e.g., `app.contracts.embedding`).

**Cause**: The destination topic doesn't exist and auto-provisioning is disabled or no admin client is available.

**Solution**:
1. Enable auto-provisioning: `options.AutoProvisionInfrastructure = true` (default) — topics are created on first publish
2. Or declare the domain via `OwnDomains()` for startup provisioning
3. Or pre-create the topic via infrastructure-as-code (Terraform, Bicep)

```csharp{title="Problem: 'MessagingEntityNotFound' on Publish" description="Solution: 1." category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Problem:", "'MessagingEntityNotFound'"] unverified="configuration — no behavior to assert"}
// Option 1: Auto-provisioning (default, creates topics on first publish)
services.AddAzureServiceBusTransport(connectionString, options => {
    options.AutoProvisionInfrastructure = true;  // Default
});

// Option 2: Startup provisioning via OwnDomains
services.AddWhizbang()
    .WithRouting(routing => {
        routing.OwnDomains("app.contracts.embedding", "app.contracts.search");
    });
```

### Problem: Messages Not Reaching Subscriber

**Symptoms**: Publisher succeeds, but subscriber never receives messages.

**Causes**:
1. Correlation filter misconfiguration
2. Subscription doesn't exist: the transport logs one Error, `Service Bus entity {TopicName}/{SubscriptionName} is unavailable (MessagingEntityNotFound)`, and retries it with backoff (see [Unavailable topics and subscriptions](#unavailable-entities)). The same line with `(Unauthorized)` means the host's identity lost its Listen right (Azure Service Bus Data Receiver)
3. Destination property mismatch

**Solution**:

```csharp{title="Problem: Messages Not Reaching Subscriber" description="Problem: Messages Not Reaching Subscriber" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Problem:", "Messages"] unverified="troubleshooting guidance — no asserted behavior"}
// Verify destination property matches filter
var destination = new TransportDestination(
  Address: "whizbang-events",
  RoutingKey: "inventory-service",
  Metadata: new Dictionary<string, JsonElement> {
    ["Destination"] = JsonSerializer.SerializeToElement("inventory")  // Must match filter
  }
);

// Check filter in Azure Portal:
// Service Bus Namespace → Topics → whizbang-events → Subscriptions → inventory-service → Rules
// Expected: DestinationFilter with Destination = "inventory"
```

### Problem: "No JsonTypeInfo found for envelope type"

**Symptoms**: Deserialization fails with missing `JsonTypeInfo` error.

**Cause**: Envelope type not registered in `JsonContextRegistry`.

**Solution**:

```csharp{title="Problem: 'No JsonTypeInfo found for envelope type'" description="Problem: 'No JsonTypeInfo found for envelope type'" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Problem:", "'No"] unverified="JsonContextRegistry API — verified in the JSON Contexts docs, not the transport tests"}
// Ensure envelope type is registered
// In library: MessageEnvelope<T> should auto-register via MessageJsonContextGenerator

// Verify registration
var jsonOptions = JsonContextRegistry.CreateCombinedOptions();
var typeInfo = jsonOptions.GetTypeInfo(typeof(MessageEnvelope<OrderCreated>));
if (typeInfo == null) {
  // Not registered - check generator output
}
```

### Problem: Transport Initialization Fails

**Symptoms**: `InitializeAsync()` throws `InvalidOperationException`.

**Causes**:
1. Invalid connection string
2. Service Bus namespace unreachable
3. Admin client not available (production)

**Solution**:

```csharp{title="Problem: Transport Initialization Fails" description="Problem: Transport Initialization Fails" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Problem:", "Transport"] unverified="failure-path troubleshooting — InitializeAsync exception path not exercised by a test"}
try {
  await transport.InitializeAsync();
} catch (InvalidOperationException ex) {
  // Check connection string
  logger.LogError(ex, "Invalid connection string or Service Bus unreachable");

  // For emulator: Ensure Aspire AppHost is running
  // For production: Check network connectivity and connection string
}
```

### Problem: Throttling that does not clear {#throttling-that-does-not-clear}

**Symptoms**: The namespace stays throttled (`ServiceBusy`, 50009) long after the load that started it, with a spike
in namespace management requests (topic and subscription existence checks, rule reads and writes) and connection
churn on the consuming hosts, which can exhaust their outbound ports (SNAT exhaustion).

**Cause**: Before [#2826](https://github.com/whizbang-lib/whizbang/issues/2826), a `ServiceBusy` processor error was
treated as a lost connection. Every throttled receive or session accept closed and re-subscribed every subscription,
each re-subscribe made management-plane calls that counted against the same throttle, and with no single-flight or
cooldown the recovery kept the namespace throttled.

**Solution**: Upgrade to a release that includes #2826. `ServiceBusy` is then answered only by the
[throttle pause](#namespace-throttling) and counted by `whizbang.transport.asb.receive_throttled`; connection recovery
runs one at a time with a [cooldown](transport-consumer.md#connection-recovery); and a re-subscribe skips provisioning
a subscription the instance already [provisioned](#auto-provisioning). After the upgrade,
`whizbang.transport.connection_recoveries_suppressed` shows any storm of connection errors that is still being absorbed.

### Problem: Messages Dead-Lettered Immediately

**Symptoms**: All messages go to DLQ without processing.

**Causes**:
1. Handler throws exception
2. Missing envelope type metadata
3. Deserialization failure

**Solution**:

```csharp{title="Problem: Messages Dead-Lettered Immediately" description="Problem: Messages Dead-Lettered Immediately" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Problem:", "Messages"] unverified="raw Azure Service Bus SDK — not a Whizbang API"}
// Check DLQ for failure reason
var dlqReceiver = client.CreateReceiver(
  "whizbang-events",
  "inventory-service",
  new ServiceBusReceiverOptions { SubQueue = SubQueue.DeadLetter }
);

await foreach (var message in dlqReceiver.ReceiveMessagesAsync()) {
  logger.LogError(
    "DLQ: {Reason} - {Description}. MessageId={MessageId}",
    message.DeadLetterReason,
    message.DeadLetterErrorDescription,
    message.MessageId
  );

  // Common reasons:
  // - "MissingEnvelopeType" → Publisher didn't set ApplicationProperties["EnvelopeType"]
  // - "MissingJsonTypeInfo" → Envelope type not registered in JsonContextRegistry
  // - "DeserializationFailed" → JSON mismatch
  // - "MaxDeliveryAttemptsExceeded" → Handler keeps failing
}
```

---

## Further Reading

**Transports**:
- [In-Memory Transport](in-memory.md) - Local testing and development

**Messaging Patterns**:
- [Outbox Pattern](../outbox-pattern.md) - Reliable cross-service events
- [Inbox Pattern](../inbox-pattern.md) - Exactly-once processing
- [Work Coordination](../work-coordination.md) - Lease-based message processing

**Source Generators**:
- [JSON Contexts](../../extending/source-generators/json-contexts.md) - AOT-compatible JSON serialization

**Infrastructure**:
- [Aspire Integration](../../operations/infrastructure/aspire-integration.md) - .NET Aspire orchestration
- [Health Checks](../../operations/infrastructure/health-checks.md) - Application health monitoring

**Advanced**:
- [Custom Transports](../../extending/extensibility/custom-transports.md) - Implementing custom transports

---

*Version 1.0.0 - Foundation Release | Last Updated: 2026-03-02*

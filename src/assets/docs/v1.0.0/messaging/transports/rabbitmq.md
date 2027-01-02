---
title: RabbitMQ Transport
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Transports
order: 2
description: >-
  Distributed event-driven messaging with RabbitMQ topic exchanges -
  AOT-compatible with channel pooling and dead-letter queue support
tags: >-
  transports, rabbitmq, messaging, topic-exchange, dead-letter-queue,
  channel-pool, aot, testcontainers
codeReferences:
  - src/Whizbang.Transports.RabbitMQ/RabbitMQTransport.cs
  - src/Whizbang.Transports.RabbitMQ/ServiceCollectionExtensions.cs
  - src/Whizbang.Transports.RabbitMQ/RabbitMQOptions.cs
  - src/Whizbang.Transports.RabbitMQ/RabbitMQChannelPool.cs
  - src/Whizbang.Transports.RabbitMQ/PublisherConfirmWait.cs
  - src/Whizbang.Transports.RabbitMQ/RabbitMQConnectionRetry.cs
  - src/Whizbang.Transports.RabbitMQ/RabbitMQSubscription.cs
  - src/Whizbang.Transports.RabbitMQ/RabbitMQInfrastructureProvisioner.cs
  - src/Whizbang.Transports.RabbitMQ/RabbitMQHealthCheck.cs
  - src/Whizbang.Transports.RabbitMQ/RabbitMQReadinessCheck.cs
  - src/Whizbang.Transports.RabbitMQ/RabbitMQBrokerExclusionSupport.cs
testReferences:
- tests/Whizbang.Transports.RabbitMQ.Component.Tests/RabbitMQPoisonQuarantineTests.cs
- tests/Whizbang.Transports.RabbitMQ.Integration.Tests/RabbitMQBatchPoisonQuarantineIntegrationTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Component.Tests/RabbitMQTransportTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Component.Tests/RabbitMQPublisherConfirmTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Integration.Tests/RabbitMQPublisherConfirmIntegrationTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Tests/RabbitMQChannelPoolTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Integration.Tests/RabbitMQConnectionRetryTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Tests/RabbitMQBatchSubscribeTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Component.Tests/RabbitMQTransportBatchPathTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Component.Tests/BranchCoverage/RabbitMQTransportBatchFlushBranchTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Component.Tests/RabbitMQTransportFailurePathTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Component.Tests/RabbitMQReceiveStoresBeforeSettlingTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Component.Tests/RabbitMQSubscriptionTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Component.Tests/RabbitMQPausedSubscriptionTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Tests/RabbitMQHealthCheckTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Tests/RabbitMQBrokerExclusionSupportTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Tests/ServiceCollectionExtensionsTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Integration.Tests/RabbitMQFifoIntegrationTests.cs
lastMaintainedCommit: '01f07906'
---

# RabbitMQ Transport

The **RabbitMQ transport** provides reliable, distributed messaging using RabbitMQ topic exchanges with automatic dead-letter queue handling, connection pooling, and full AOT compatibility. This enables pub/sub patterns for event-driven architectures with flexible routing and retry semantics.

## Why RabbitMQ?

**RabbitMQ** is a battle-tested open-source message broker offering:

| Feature | Description | Benefit |
|---------|-------------|---------|
| **Topic Exchanges** | Flexible routing patterns | Wildcard subscriptions (`product.*`) |
| **At-Least-Once Delivery** | Message acknowledgments | Reliability |
| **Dead Letter Queues** | Automatic failure handling | Observability & recovery |
| **Lightweight** | Runs on-premise or containers | Developer-friendly |
| **Message TTL** | Time-to-live support | Automatic cleanup |
| **Prefetch Control** | QoS flow control | Backpressure management |

**Whizbang Integration**:
- ✅ **AOT-Compatible** - Uses `JsonContextRegistry` for source-generated JSON serialization
- ✅ **Channel Pooling** - Thread-safe operations via semaphore-based pooling
- ✅ **TestContainers Support** - First-class integration testing with Docker
- ✅ **Dead-Letter Queues** - Automatic DLX/DLQ creation and binding
- ✅ **Pause/Resume** - Subscription lifecycle management
- ✅ **Correlation Tracing** - MessageId, CorrelationId, CausationId propagation

---

## Architecture

### Topic Exchange Pattern

```mermaid{caption="Topic-exchange routing: a topic exchange fans messages out to service queues by wildcard binding (product.*, product.created, #), and each queue dead-letters through one direct dead-letter exchange into its own DLQ only."}
flowchart TD
    subgraph Broker["RabbitMQ Broker"]
        subgraph Exchange["Exchange: #quot;products#quot; (topic)"]
            Q1["Queue: #quot;inventory-products-queue#quot;<br/>Binding: #quot;product.*#quot;"]
            Q2["Queue: #quot;analytics-products-queue#quot;<br/>Binding: #quot;product.created#quot;"]
            Q3["Queue: #quot;notifications-queue#quot;<br/>Binding: #quot;#35;#quot; (all messages)"]
        end

        subgraph DLX["Dead Letter Exchange: #quot;products.dlx.direct#quot; (direct)"]
            DLQ["Dead Letter Queue: #quot;inventory-products-queue.dlq#quot;<br/>Binding: #quot;inventory-products-queue.dlq#quot;"]
        end
    end

    Svc1["Inventory Service"]
    Svc2["Analytics Service"]
    Svc3["Notification Service"]

    Q1 --> Svc1
    Q2 --> Svc2
    Q3 --> Svc3
    Q1 -.->|"dead-letter, key #quot;inventory-products-queue.dlq#quot;"| DLQ

    class Q1,Q2,Q3,DLQ layer-command
    class Svc1,Svc2,Svc3 layer-core
```

### Channel Pool Architecture

RabbitMQ channels are **not thread-safe**, so Whizbang uses a channel pool for concurrent publishing:

```mermaid{caption="Channel-pool rent/return — publishers rent a channel from the semaphore-bounded pool and it auto-returns on dispose, because RabbitMQ channels are not thread-safe." tests=["RabbitMQChannelPoolTests.RentAsync_ReturnsChannel_FromPoolAsync", "RabbitMQChannelPoolTests.Return_AddsChannelBackToPool_ForReuseAsync"]}
flowchart TD
    subgraph Pool["RabbitMQChannelPool"]
        subgraph Avail["Available Channels (Semaphore)<br/>Max: 10 (configurable)"]
            CH1["CH 1"]
            CH2["CH 2"]
            CH3["CH 3"]
            CHmore["..."]
        end
    end

    Publisher["Publisher (TransportPublishStrategy)<br/><br/>using (var channel =<br/>await pool.RentAsync()) {<br/>// Publish message<br/>// Channel auto-returns on dispose<br/>}"]

    Publisher -->|"Rent"| Pool
    Pool -->|"Return"| Publisher

    class CH1,CH2,CH3,CHmore layer-command
    class Publisher layer-core
```

**Subscriptions** get dedicated channels (no pooling) for long-lived operations.

### Message Flow

#### Publishing

```mermaid{caption="Publish path: PublishAsync rents a channel, declares the exchange, serializes the envelope, BasicPublishes to the routing key, waits for the broker's confirm, then returns the channel to the pool." tests=["RabbitMQTransportTests.PublishAsync_WithValidMessage_RentsAndReturnsChannelAsync"]}
flowchart TD
    Publisher["Publisher (Order Service)"]
    Transport["RabbitMQTransport<br/><br/>- Rent channel from pool<br/>- Declare exchange (idempotent)<br/>- Serialize MessageEnvelope<br/>- Set BasicProperties:<br/>• MessageId<br/>• CorrelationId<br/>• EnvelopeType (for deser)<br/>- BasicPublish(exchange, key)<br/>- Wait for the broker's confirm<br/>- Return channel to pool"]
    Exchange["RabbitMQ Exchange: #quot;orders#quot;<br/>Type: topic"]
    Queue["Queue: #quot;fulfillment-orders-queue#quot;<br/>Binding: #quot;order.*#quot;"]

    Publisher -->|"1. PublishAsync(envelope, destination)<br/>Destination.Address: #quot;orders#quot;<br/>Destination.RoutingKey: #quot;order.created#quot;"| Transport
    Transport -->|"2. BasicPublish()"| Exchange
    Exchange -->|"3. Route by pattern<br/>Routing Key: #quot;order.created#quot;"| Queue

    class Publisher layer-core
    class Transport,Exchange,Queue layer-command
```

#### Subscribing

```mermaid{caption="Subscribe path — SubscribeBatchAsync creates a dedicated channel, declares the exchange and DLX-bound queue, binds it, and starts a consumer that collects deliveries into batches for the handler." tests=["RabbitMQTransportBatchPathTests.SubscribeBatchAsync_BatchSizeReached_InvokesHandlerWithAllMessagesAndAcksEachAsync"]}
flowchart TD
    Subscriber["Subscriber (Fulfillment Service)"]
    Transport["RabbitMQTransport<br/><br/>- Create dedicated channel<br/>- Set QoS prefetch (default: 200)<br/>- Declare exchange<br/>- Declare queue with DLX<br/>- Bind queue to exchange<br/>- Create AsyncEventingBasicConsumer"]
    Handler["Batch Handler<br/><br/>- Check subscription.IsActive<br/>- Collect deliveries into a batch<br/>- Deserialize via EnvelopeType, or as received<br/>- Invoke batch handler (stores first)<br/>- BasicAck each on success<br/>- BasicNack + requeue on failure<br/>- BasicNack → DLQ after max retries,<br/>or for a body that is not an envelope"]

    Subscriber -->|"1. SubscribeBatchAsync(batchHandler, destination, batchOptions)<br/>Destination.Address: #quot;orders#quot;<br/>Destination.RoutingKey: #quot;fulfillment-orders-queue#quot;"| Transport
    Transport -->|"2. Receive BasicDeliver event"| Handler

    class Subscriber layer-core
    class Transport layer-command
    class Handler layer-core
```

A subscribe attempt that fails partway releases the channel it opened before the error reaches the caller. This covers a failure while setting the prefetch, declaring or binding the queue, or starting the consumer. The consumer worker retries a failed subscription for as long as the broker stalls, so each attempt starts from a clean slate and no channel is left open per retry. If closing the channel itself fails, a warning names the queue, and the subscribe's own error is still the one reported. Locked by `RabbitMQSubscribeChannelReleaseTests.Subscribe_WhoseDeclareTimesOutTwice_ReleasesBothFailedAttemptsChannels_AndConsumesOnTheThirdAsync` and `RabbitMQSubscribeChannelReleaseTests.Subscribe_WhoseConsumeFailsAfterTheDeclares_ReleasesTheChannelAsync`.

---

## Installation

### Package Reference

**NuGet Package**: `Whizbang.Transports.RabbitMQ` (when published)

```xml{title="Package Reference" description="NuGet Package: `Whizbang." category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Package", "Reference"]}
<PackageReference Include="SoftwareExtravaganza.Whizbang.Transports.RabbitMQ" Version="0.1.0" />
```

### Dependencies

```xml{title="Dependencies" description="Dependencies" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Dependencies"]}
<ItemGroup>
  <PackageReference Include="RabbitMQ.Client" Version="7.2.0" />
  <PackageReference Include="Microsoft.Extensions.DependencyInjection.Abstractions" Version="10.0.2" />
  <PackageReference Include="Microsoft.Extensions.Diagnostics.HealthChecks" Version="10.0.2" />
</ItemGroup>
```

---

## Running the Example Project

The **ECommerce sample** demonstrates cross-service event distribution using **Aspire orchestration** with switchable transport providers. The same application code runs with either **RabbitMQ** or **Azure Service Bus** using compiler directives.

### Architecture Overview

The sample includes:
- **OrderService.API**: Handles order commands and workflows
- **InventoryWorker**: Manages inventory and publishes stock events
- **PaymentWorker**: Processes payment transactions
- **ShippingWorker**: Handles fulfillment and shipping
- **NotificationWorker**: Sends customer notifications
- **BFF.API**: Aggregates cross-service data via perspectives (GraphQL + REST)
- **ECommerce.UI**: Angular frontend (port 4200)

**Cross-Service Event Flow**:
```
OrderService → "orders" topic → [Payment, Shipping, Inventory, Notification, BFF]
InventoryWorker → "products" topic → [BFF, InventoryWorker]
PaymentWorker → "payments" topic → [BFF]
ShippingWorker → "shipping" topic → [BFF]
```

### Transport Provider Selection

The ECommerce sample uses **compiler directives** to switch between transports at build time:

```xml{title="Transport Provider Selection" description="The ECommerce sample uses compiler directives to switch between transports at build time:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Transport", "Provider"]}
<!-- Directory.Build.props -->
<DefineConstants Condition="'$(TransportProvider)' == ''">AZURESERVICEBUS</DefineConstants>
<DefineConstants Condition="'$(TransportProvider)' == 'RabbitMQ'">RABBITMQ</DefineConstants>
<DefineConstants Condition="'$(TransportProvider)' == 'AzureServiceBus'">AZURESERVICEBUS</DefineConstants>
```

**Default**: Azure Service Bus
**Switch to RabbitMQ**: Add `/p:TransportProvider=RabbitMQ` to build/run commands

### Prerequisites

**Required Tools**:
- **.NET 10 SDK** (or later)
- **Docker Desktop** (for emulators)
- **Node.js 20+** (for Angular UI)
- **.NET Aspire Workload**: `dotnet workload install aspire`

**Verify Installation**:
```bash{title="Prerequisites" description="Verify Installation:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Prerequisites"]}
dotnet --version  # Should be 10.0.1 or later
docker --version  # Should be 20.10 or later
node --version    # Should be 20.0 or later
dotnet workload list | grep aspire  # Should show aspire workload
```

---

### Running with RabbitMQ

**1. Build with RabbitMQ Transport**:
```bash{title="Running with RabbitMQ" description="Running with RabbitMQ" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Running", "RabbitMQ"]}
cd samples/ECommerce

# Build all projects with RabbitMQ transport
dotnet build /p:TransportProvider=RabbitMQ
```

**2. Start Aspire AppHost**:
```bash{title="Running with RabbitMQ" description="Running with RabbitMQ" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Running", "RabbitMQ"]}
cd ECommerce.AppHost

# Run with RabbitMQ (Aspire dashboard at https://localhost:17036)
dotnet run /p:TransportProvider=RabbitMQ
```

**What Aspire Does**:
- ✅ Starts **RabbitMQ container** (port 5672, management UI at 15672)
- ✅ Starts **PostgreSQL container** (port 5432, pgAdmin at 5050)
- ✅ Creates **exchanges** (`orders`, `products`, `payments`, `shipping`, `inbox`)
- ✅ Creates **queue bindings** with routing patterns
- ✅ Initializes **7 microservices** with dependency injection
- ✅ Starts **Angular UI** at http://localhost:4200
- ✅ Provides **Aspire Dashboard** for observability

**3. Access Services**:
```bash{title="Running with RabbitMQ" description="Running with RabbitMQ" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Running", "RabbitMQ"]}
# Aspire Dashboard
https://localhost:17036

# RabbitMQ Management UI (guest/guest)
http://localhost:15672

# PostgreSQL pgAdmin (admin@admin.com/admin)
http://localhost:5050

# Angular UI
http://localhost:4200

# BFF Swagger UI
http://localhost:5234/swagger

# BFF GraphQL Playground
http://localhost:5234/graphql
```

**4. View RabbitMQ Topology**:
- Navigate to **Exchanges** tab → See `orders`, `products`, `payments`, `shipping`, `inbox`
- Navigate to **Queues** tab → See all service queues with bindings
- Navigate to **Connections** tab → See all microservice connections

**5. Stop All Services**:
```bash{title="Running with RabbitMQ" description="Running with RabbitMQ" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Running", "RabbitMQ"]}
# Ctrl+C in terminal running AppHost
# Containers persist by default (ContainerLifetime.Persistent)

# To clean up containers:
docker stop rabbitmq postgres pgadmin
docker rm rabbitmq postgres pgadmin
```

---

### Running with Azure Service Bus Emulator

**1. Build with Azure Service Bus Transport**:
```bash{title="Running with Azure Service Bus Emulator" description="Running with Azure Service Bus Emulator" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Running", "Azure"]}
cd samples/ECommerce

# Build with Azure Service Bus (default)
dotnet build

# Or explicitly:
dotnet build /p:TransportProvider=AzureServiceBus
```

**2. Start Aspire AppHost**:
```bash{title="Running with Azure Service Bus Emulator" description="Running with Azure Service Bus Emulator" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Running", "Azure"]}
cd ECommerce.AppHost

# Run with Azure Service Bus (Aspire dashboard at https://localhost:17036)
dotnet run
```

**What Aspire Does**:
- ✅ Starts **Azure Service Bus Emulator** (port 5672)
- ✅ Creates **topics** (`orders`, `products`, `payments`, `shipping`, `inbox`)
- ✅ Creates **subscriptions** with correlation filters
- ✅ Starts **PostgreSQL container** (port 5432, pgAdmin at 5050)
- ✅ Initializes **7 microservices** with dependency injection
- ✅ Starts **Angular UI** at http://localhost:4200
- ✅ Provides **Aspire Dashboard** for observability

**3. Access Services** (same as RabbitMQ except no Management UI):
```bash{title="Running with Azure Service Bus Emulator" description="Running with Azure Service Bus Emulator" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Running", "Azure"]}
# Aspire Dashboard
https://localhost:17036

# PostgreSQL pgAdmin (admin@admin.com/admin)
http://localhost:5050

# Angular UI
http://localhost:4200

# BFF Swagger UI
http://localhost:5234/swagger

# BFF GraphQL Playground
http://localhost:5234/graphql
```

**Note**: Azure Service Bus Emulator has **no management UI**. Use Aspire Dashboard to monitor service health.

---

### Running Integration Tests

The ECommerce sample includes **dedicated integration test projects** for each transport:
- `ECommerce.Integration.Tests` → Azure Service Bus (48 lifecycle tests)
- `ECommerce.RabbitMQ.Integration.Tests` → RabbitMQ (48 lifecycle tests)

**Why Separate Test Projects?**:
- Different fixtures for emulator management (shared vs per-test containers)
- Different topic/exchange isolation strategies
- Different cleanup and drain logic

#### RabbitMQ Integration Tests

**1. Start RabbitMQ Container**:
```bash{title="RabbitMQ Integration Tests" description="RabbitMQ Integration Tests" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "RabbitMQ", "Integration"]}
docker run -d \
  --name rabbitmq \
  -p 5672:5672 \
  -p 15672:15672 \
  rabbitmq:4-management
```

**2. Run Tests**:
```bash{title="RabbitMQ Integration Tests (2)" description="RabbitMQ Integration Tests" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "RabbitMQ", "Integration"]}
cd samples/ECommerce/tests/ECommerce.RabbitMQ.Integration.Tests

# Run all 48 lifecycle tests (sequential execution)
dotnet test

# Run specific test
dotnet run -- --treenode-filter "/*/*/*/RestockInventory_FromZeroStock_IncreasesCorrectlyAsync"
```

**Test Duration**: ~1.5-2 minutes (48 tests, ~1-2s each)

**What Tests Validate**:
- Cross-service event publication (InventoryWorker → RabbitMQ → BFF)
- Topic exchange routing with test-specific exchanges
- Dead letter queue handling (automatic DLX/DLQ creation)
- Perspective materialization from cross-service events
- Channel pool thread-safety under concurrent load
- Subscription pause/resume lifecycle

#### Azure Service Bus Integration Tests

**1. Start Service Bus Emulator**:
```bash{title="Azure Service Bus Integration Tests" description="Azure Service Bus Integration Tests" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Azure", "Service"]}
docker run -d \
  --name servicebus-emulator \
  -p 5672:5672 \
  -v $(pwd)/samples/ECommerce/tests/ECommerce.Integration.Tests/Config-Named.json:/ServiceBus_Emulator/ConfigFiles/Config.json \
  mcr.microsoft.com/azure-messaging/servicebus-emulator:latest
```

**2. Run Tests**:
```bash{title="Azure Service Bus Integration Tests (2)" description="Azure Service Bus Integration Tests" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Azure", "Service"]}
cd samples/ECommerce/tests/ECommerce.Integration.Tests

# Run all 48 lifecycle tests (sequential execution)
dotnet test

# Run specific test
dotnet run -- --treenode-filter "/*/*/*/SeedProducts_CreatesProducts_AndPerspectivesCompleteAsync"
```

**Test Duration**: ~2-2.5 minutes (emulator startup adds 45-60 seconds on first run)

---

### Key Differences Between Transports

| Aspect | RabbitMQ | Azure Service Bus |
|--------|----------|-------------------|
| **AppHost Setup** | `AddRabbitMQ()` with exchanges/queues | `AddAzureServiceBus()` with topics/subscriptions |
| **Topic Creation** | Dynamic (created on first publish) | Static (pre-defined via Aspire or Config.json) |
| **Management UI** | ✅ Built-in (port 15672) | ❌ No UI (use Aspire Dashboard) |
| **Routing** | Wildcard patterns (`product.*`, `#`) | Subscription filters (CorrelationId, MessageId) |
| **DLQ Handling** | Automatic DLX/DLQ creation | Requires explicit subscription configuration |
| **Startup Time** | ~10 seconds | ~45-60 seconds (emulator initialization) |
| **Test Isolation** | Test-specific exchanges (`inventory-{testId}`) | Shared topics (`topic-00`, `topic-01`) |

---

### Troubleshooting

#### AppHost won't start

```bash{title="AppHost won't start" description="AppHost won't start" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "AppHost", "Won't"]}
# Ensure Aspire workload is installed
dotnet workload install aspire

# Check Docker is running
docker ps

# Rebuild all projects
cd samples/ECommerce
dotnet clean
dotnet build /p:TransportProvider=RabbitMQ  # or AzureServiceBus
```

#### RabbitMQ container fails to start

```bash{title="RabbitMQ container fails to start" description="RabbitMQ container fails to start" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "RabbitMQ", "Container"]}
# Check port conflicts
lsof -i :5672
lsof -i :15672

# Remove existing container
docker stop rabbitmq
docker rm rabbitmq

# Start fresh
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:4-management
```

#### Azure Service Bus Emulator not ready

```bash{title="Azure Service Bus Emulator not ready" description="Azure Service Bus Emulator not ready" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Azure", "Service"]}
# Check emulator logs
docker logs servicebus-emulator

# Wait for "Emulator is ready" message (can take 60 seconds)
```

#### Integration tests timeout

```bash{title="Integration tests timeout" description="Integration tests timeout" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Integration", "Tests"]}
# Ensure emulator is running
docker ps | grep rabbitmq  # or servicebus-emulator

# Check emulator logs
docker logs rabbitmq

# Restart emulator if needed
docker restart rabbitmq
```

#### Wrong transport used at runtime

```bash{title="Wrong transport used at runtime" description="Wrong transport used at runtime" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Wrong", "Transport"]}
# Verify build used correct transport
cd samples/ECommerce
dotnet clean
dotnet build /p:TransportProvider=RabbitMQ  # or AzureServiceBus

# Check generated symbols in .whizbang/cache folder
grep -r "RABBITMQ\|AZURESERVICEBUS" ECommerce.InventoryWorker/.whizbang/cache
```

---

## Configuration

### Basic Setup

```csharp{title="Basic Setup" description="Basic Setup" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Basic", "Setup"] unverified="configuration — no behavior to assert"}
using Whizbang.Transports.RabbitMQ;

var builder = WebApplication.CreateBuilder(args);

// Register RabbitMQ transport
builder.Services.AddRabbitMQTransport(
    connectionString: "amqp://guest:guest@localhost:5672/",
    configureOptions: options => {
        options.MaxChannels = 20;                      // Channel pool size
        options.MaxDeliveryAttempts = 5;               // Retry limit before DLQ
        options.PrefetchCount = 10;                    // QoS prefetch count
        options.AutoDeclareDeadLetterExchange = true;  // Auto-create DLX/DLQ
    }
);

// Add health checks
builder.Services.AddRabbitMQHealthChecks();

var app = builder.Build();

// Health check endpoint
app.MapHealthChecks("/health");

app.Run();
```

### Configuration Options

Every option below also binds from `Whizbang:Transports:RabbitMQ` (for example `Whizbang__Transports__RabbitMQ__PrefetchCount=100`). The registration callback's values are the defaults, and a configuration key overrides them. The same section's `MessageProcessing`, `Batch`, `SubscriptionResilience` and `Consumer` children configure the transport consumer; see [Transport Sections](../../operations/configuration/configuration-reference#transport-sections).

| Property | Default | Description |
|----------|---------|-------------|
| `MaxChannels` | 10 | Maximum pooled channels for publishing |
| `PublishConfirmTimeout` | 30 seconds | How long the broker may stay silent before a publish counts as failed ([publisher confirms](#publisher-confirms)); zero waits without a limit |
| `MaxDeliveryAttempts` | 10 | Retry limit before dead-lettering |
| `DefaultQueueName` | `null` | When set, the one queue this service consumes every exchange through, in place of `<service>-<exchange>`. The transport, the provisioner and the backlog sample all name the queue by [one shared rule](../../fundamentals/contracts/transport-names#rabbitmq-queues-and-exchanges) |
| `PrefetchCount` | 200 | QoS prefetch count per consumer (high default sized for batch receive; match to `TransportBatchOptions.BatchSize`) |
| `AutoDeclareDeadLetterExchange` | `true` | Auto-create DLX and DLQ |
| `EnableSingleActiveConsumer` | `false` | Enable Single Active Consumer for FIFO ordering |

### Single Active Consumer (FIFO Ordering) {#single-active-consumer}

RabbitMQ guarantees per-publisher per-channel ordering, but with multiple consumers, messages can be processed out of order. **Single Active Consumer** (SAC) ensures only one consumer is active at a time per queue, preserving FIFO ordering.

When `EnableSingleActiveConsumer` is true:

- Queues are declared with `x-single-active-consumer: true`
- Only one consumer receives messages at a time — guaranteeing FIFO ordering
- If the active consumer disconnects, RabbitMQ promotes another consumer automatically
- The transport claims `TransportCapabilities.Ordered` only when SAC is enabled

```csharp{title="Enable FIFO Ordering" description="Configure Single Active Consumer for message ordering:" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "FIFO", "SAC"] unverified="configuration — no behavior to assert"}
builder.Services.AddRabbitMQTransport(
    connectionString: "amqp://guest:guest@localhost:5672",
    configureOptions: options => {
        options.EnableSingleActiveConsumer = true;  // Enable FIFO ordering
    }
);
```

:::note
SAC limits throughput to one consumer per queue. For scaling with FIFO guarantees, consider using consistent hash exchange to pin streams to specific queues, each with SAC enabled.
:::

### Domain Topic Auto-Provisioning {#auto-provisioning}

:::new
When you declare domain ownership via `OwnDomains()`, Whizbang automatically provisions topic exchanges at worker startup.
:::

The `RabbitMQInfrastructureProvisioner` is automatically registered and creates topic exchanges for owned domains:

```csharp{title="Domain Topic Auto-Provisioning" description="The RabbitMQInfrastructureProvisioner is automatically registered and creates topic exchanges for owned domains:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Domain", "Topic"] unverified="configuration — no behavior to assert"}
services.AddWhizbang()
    .WithRouting(routing => {
        routing.OwnDomains("myapp.users", "myapp.orders");
    })
    .AddTransportConsumer();

// At startup, these exchanges are auto-created:
// - myapp.users (type: topic, durable: true)
// - myapp.orders (type: topic, durable: true)
```

**Key behaviors:**
- Exchange names are lowercased for consistency
- Exchange declaration is idempotent (safe if already exists)
- Provisioning happens before subscriptions are created
- Multiple service instances can provision concurrently (race-safe)

📖 See [Domain Topic Provisioning](../../fundamentals/dispatcher/routing.md#domain-topic-provisioning) for full details.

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
builder.Services.AddRabbitMQTransport(
    connectionString: "amqp://guest:guest@localhost:5672/",
    configureOptions: options => {
        // Connection retry settings
        options.InitialRetryAttempts = 10;              // More warnings for slow containers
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

**Use Cases**:
- **Container Startup**: RabbitMQ container may take 10-30 seconds to become ready
- **Network Glitches**: Temporary network issues during service startup
- **Cluster Failover**: RabbitMQ cluster switching to different node
- **Infrastructure Outage**: Service survives extended outages and reconnects automatically

**Fail Fast** (disable indefinite retry):
```csharp{title="Connection Retry Options (2)" description="Fail Fast (disable indefinite retry):" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Connection", "Retry"] tests=["RabbitMQConnectionRetryTests.CreateConnectionWithRetryAsync_WithRetryIndefinitelyFalse_TriesInitialAttemptsAndThrowsAsync"]}
options.RetryIndefinitely = false;  // Throws after InitialRetryAttempts
```

### Runtime Reconnection {#runtime-reconnection}

RabbitMQ transport uses the RabbitMQ client's built-in **Automatic Recovery** feature for runtime reconnection. When a connection is lost during operation:

1. **Automatic Detection**: Connection shutdown is detected immediately
2. **Automatic Recovery**: Client attempts to reconnect automatically
3. **Channel Recovery**: All channels and consumers are automatically re-established
4. **Topology Recovery**: Exchanges, queues, and bindings are automatically re-declared

**Connection State Monitoring**:
The transport logs connection state changes for observability:
- `ConnectionShutdown` → Warning with reason code and message
- `RecoverySucceeded` → Information that connection recovered
- `ConnectionRecoveryError` → Error with exception details
- `ConnectionBlocked` → Warning when broker blocks the connection (resource alarm)
- `ConnectionUnblocked` → Information when normal operation resumes

**Configuration**:
```csharp{title="Runtime Reconnection" description="Configuration:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Runtime", "Reconnection"] unverified="configuration — no behavior to assert"}
// NetworkRecoveryInterval is set to match InitialRetryDelay
options.InitialRetryDelay = TimeSpan.FromSeconds(5);  // Recovery interval = 5s
```

**No Manual Reconnection Needed**: The RabbitMQ client handles all reconnection automatically. Your application code continues to work transparently after recovery

### Connection String Format

```
amqp://username:password@hostname:port/virtualhost
amqps://username:password@hostname:port/virtualhost  # TLS
```

**Examples**:
- Local development: `amqp://guest:guest@localhost:5672/`
- Production: `amqps://prod-user:secret@rabbitmq.example.com:5671/production`
- Docker: `amqp://guest:guest@rabbitmq:5672/`

---

## Usage

### Publishing Messages

```csharp{title="Publishing Messages" description="Publishing Messages" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Publishing", "Messages"] tests=["RabbitMQTransportTests.PublishAsync_WithValidMessage_RentsAndReturnsChannelAsync"]}
public class ProductService {
    private readonly ITransport _transport;
    private readonly ILogger<ProductService> _logger;

    public ProductService(ITransport transport, ILogger<ProductService> logger) {
        _transport = transport;
        _logger = logger;
    }

    public async Task CreateProductAsync(CreateProductCommand command) {
        // Create message envelope
        var envelope = new MessageEnvelope<ProductCreatedEvent> {
            MessageId = MessageId.New(),
            Payload = new ProductCreatedEvent {
                ProductId = command.ProductId,
                Name = command.Name,
                Price = command.Price,
                CreatedAt = DateTime.UtcNow
            }
        };

        // Publish to exchange with routing key
        var destination = new TransportDestination(
            Address: "products",                    // Exchange name
            RoutingKey: "product.created",          // Routing key
            Metadata: new Dictionary<string, JsonElement> {
                ["Priority"] = JsonSerializer.SerializeToElement(5)
            }
        );

        await _transport.PublishAsync(envelope, destination);

        _logger.LogInformation("Published ProductCreatedEvent for {ProductId}", command.ProductId);
    }
}
```

### Publisher confirms {#publisher-confirms}

{verified: RabbitMQPublisherConfirmTests.PublishAsync_NoConfirmInTime_FailsAsync, RabbitMQPublisherConfirmTests.PublishBatchAsync_EachConfirmStartsTheWaitAgainAsync, RabbitMQPublisherConfirmTests.ChannelClosedUnderAPublish_TheNextPublishDeclaresTheExchangeAgainAsync, RabbitMQPublisherConfirmTests.PublishBatchAsync_AnItemThatClosesTheChannel_FailsAloneAsync, RabbitMQPublisherConfirmIntegrationTests.PublishBatchAsync_AMessageTheBrokerClosesTheChannelFor_FailsAloneAsync}

A publish counts as sent only once the broker has confirmed it. The broker confirms a persistent message once it is stored in
every queue it was routed to. The publish fails, and the outbox sends the message again, when:

- the broker refuses it;
- the channel or the connection closes first; or
- the broker stays silent for `PublishConfirmTimeout`. In a batch the time starts again at each confirm, so it bounds the
  broker's silence and not the whole batch.

A message whose confirm was lost is sent twice, and the receiving inbox drops the copy by its message id. A message that
matches no queue is still confirmed, so it counts as sent.

**One bad message fails alone.** The broker refuses some messages by closing the channel, without saying which one it was.
Each message of the batch it had not confirmed is then sent again by itself, so only the one at fault fails.

**Order after a refusal.** The outbox sends a stream's messages together. When the broker refuses one, the later ones may
already be stored, so the refused message arrives after them on its retry. None is lost. Holding a stream back until each
message is confirmed would cost a round trip per message.

### Subscribing to Messages

```csharp{title="Subscribing to Messages" description="Subscribing to Messages" category="Configuration" difficulty="ADVANCED" tags=["Messaging", "Transports", "Subscribing", "Messages"] tests=["RabbitMQTransportBatchPathTests.SubscribeBatchAsync_BatchSizeReached_InvokesHandlerWithAllMessagesAndAcksEachAsync", "RabbitMQTransportBatchPathTests.SubscribeBatchAsync_HandlerThrows_NacksAllWithRequeueAsync"]}
public class InventoryWorker : BackgroundService {
    private readonly ITransport _transport;
    private readonly ILogger<InventoryWorker> _logger;
    private ISubscription? _subscription;

    public InventoryWorker(ITransport transport, ILogger<InventoryWorker> logger) {
        _transport = transport;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken) {
        var destination = new TransportDestination(
            Address: "products",                           // Exchange name
            RoutingKey: "inventory-products-queue",        // Queue name
            Metadata: new Dictionary<string, JsonElement> {
                ["RoutingPattern"] = JsonSerializer.SerializeToElement("product.*")
            }
        );

        // ITransport exposes batch receive; the handler is invoked once per batch.
        _subscription = await _transport.SubscribeBatchAsync(
            batchHandler: async (messages, ct) => {
                foreach (var message in messages) {
                    _logger.LogInformation("Received message: {MessageId}", message.Envelope.MessageId);

                    if (message.Envelope.Payload is ProductCreatedEvent evt) {
                        await HandleProductCreatedAsync(evt, ct);
                    }
                }
            },
            destination,
            new TransportBatchOptions(),  // BatchSize 200, SlideMs 20, MaxWaitMs 1000
            stoppingToken
        );

        _logger.LogInformation("Subscribed to products exchange");
    }

    private async Task HandleProductCreatedAsync(ProductCreatedEvent evt, CancellationToken ct) {
        // Update inventory levels
        _logger.LogInformation("Handling ProductCreatedEvent for {ProductId}", evt.ProductId);
        // ... business logic
    }

    public override async Task StopAsync(CancellationToken ct) {
        if (_subscription != null) {
            await _subscription.DisposeAsync();
        }
        await base.StopAsync(ct);
    }
}
```

### Custom Routing Patterns

```csharp{title="Custom Routing Patterns" description="Custom Routing Patterns" category="Configuration" difficulty="ADVANCED" tags=["Messaging", "Transports", "Custom", "Routing"] unverified="configuration — routing-pattern destinations, no behavior to assert"}
// Subscribe to specific event types
var destination = new TransportDestination(
    Address: "products",
    RoutingKey: "analytics-queue",
    Metadata: new Dictionary<string, JsonElement> {
        ["RoutingPattern"] = JsonSerializer.SerializeToElement("product.created")
    }
);

// Subscribe to all product events
var destination = new TransportDestination(
    Address: "products",
    RoutingKey: "audit-queue",
    Metadata: new Dictionary<string, JsonElement> {
        ["RoutingPattern"] = JsonSerializer.SerializeToElement("product.*")
    }
);

// Subscribe to all messages
var destination = new TransportDestination(
    Address: "products",
    RoutingKey: "logger-queue",
    Metadata: new Dictionary<string, JsonElement> {
        ["RoutingPattern"] = JsonSerializer.SerializeToElement("#")
    }
);
```

### Excluded event types {#excluded-event-types}
{verified: RabbitMQBrokerExclusionSupportTests.WhyExclusionCannotApply_AnyExclusion_IsTransportHasNoBrokerExclusionAsync, RabbitMQBrokerExclusionSupportTests.WhyExclusionCannotApply_Nothing_IsNullAsync, RabbitMQBrokerExclusionSupportTests.AddRabbitMQTransport_RegistersItsExclusionSupportAsync, BrokerFilteringTests.BuildEventDestinations_TransportHasNoBrokerExclusion_IsRecordedAsInformationAsync, BrokerFilteringTests.Health_TransportWithoutBrokerExclusion_IsHealthyAndListsItAsync}

RabbitMQ has **no broker-side exclusion**. A topic binding names what to deliver but cannot name what to
leave out, so each event queue the transport consumer builds is bound with `#` to everything on its
exchange, and the types in the
[excluded event types](../../fundamentals/dispatcher/routing#excluded-event-types) list are delivered and
discarded at the receive boundary like any other event the service does not consume. The startup checks
on the list still run.

`AddRabbitMQTransport` registers an `IBrokerExclusionSupport` that says so, so the transport consumer
reports it plainly rather than letting an exclusion read as a broker saving:

- each event subscription that excludes types is recorded with the reason `TransportHasNoBrokerExclusion`
  and an Information log, never a Warning;
- the `whizbang_broker_filtering` health check stays **Healthy** and lists each such queue in its data;
- the `whizbang.transport.exclusion_not_applied` counter counts it with `reason` `transport_has_no_broker_exclusion`;
- `Whizbang:Transports:RabbitMQ:BrokerFiltering:FailStartupWhenExclusionCannotApply` never fails startup for it.

The queue named in the report is `DefaultQueueName` when set, otherwise `<service>-<topic>`: the one rule the
transport and the provisioner follow ([transport names](../../fundamentals/contracts/transport-names#rabbitmq-queues-and-exchanges)).
{verified: RabbitMQBrokerExclusionSupportTests.SubscriptionNameFor_IsTheQueueTheTransportBindsAsync, RabbitMQBrokerExclusionSupportTests.SubscriptionNameFor_DefaultQueueName_IsThatQueueAsync}

A topic in an absorbed namespace is reported the same way, as `TransportHasNoBrokerExclusion`: Healthy,
logged at Information, and never a startup failure.
{verified: BrokerFilteringTests.BuildEventDestinations_AbsorbedTopicOnATransportWithoutBrokerExclusion_IsReportedAsSuchAsync}
See [broker filtering](transport-consumer.md#broker-filtering).

### Pause and Resume Subscriptions

```csharp{title="Pause and Resume Subscriptions" description="Pause and Resume Subscriptions" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Pause", "Resume"] tests=["RabbitMQSubscriptionTests.PauseAsync_WhenActive_SetsInactiveAndLogsAsync", "RabbitMQSubscriptionTests.ResumeAsync_WhenPaused_SetsActiveAndLogsAsync", "RabbitMQTransportTests.Subscription_Pause_SetsIsActiveFalseAsync", "RabbitMQTransportTests.Subscription_Resume_SetsIsActiveTrueAsync"]}
public class OrderProcessor {
    private ISubscription? _subscription;

    public async Task PauseProcessingAsync() {
        if (_subscription != null) {
            await _subscription.PauseAsync();
            // The consumer is canceled: nothing is delivered here while paused
        }
    }

    public async Task ResumeProcessingAsync() {
        if (_subscription != null) {
            await _subscription.ResumeAsync();
            // A consumer is started again and processing continues
        }
    }
}
```

### Paused subscriptions {#paused-subscriptions}

{verified: RabbitMQPausedSubscriptionTests.Batch_Paused_CancelsItsConsumerAsync, RabbitMQPausedSubscriptionTests.Single_Paused_CancelsItsConsumerAsync, RabbitMQPausedSubscriptionTests.Batch_ResumedAfterAPause_ConsumesAgainAndHandlesDeliveriesAsync}

Pausing a subscription cancels its consumer, so the broker hands this instance nothing while it is
paused and the queue is left to the instances that are running; resuming starts a consumer again on
the same channel. A paused consumer that stayed on the queue was handed every delivery and could
only requeue it, raising each message's delivery count (`x-delivery-count` on a quorum queue) for
nothing. The run-control path pauses every subscription on a pause, a stop, and a rolling-upgrade
stand-down, so this is the same rule as the [Service Bus transport's](azure-service-bus#paused-subscriptions).

- The cancel is started, not awaited, so a pause reached from a consumer callback cannot wait on
  itself. A delivery already handed over is requeued once, with a Warning.
- If the consumer cannot be canceled, the subscription stays paused, logs a Warning, and keeps
  requeueing what it is given; a resume then starts no second consumer next to it.
  {verified: RabbitMQPausedSubscriptionTests.Batch_PauseCannotCancelTheConsumer_LogsAWarningAndResumeStartsNoSecondConsumerAsync}
- Disposing a paused subscription does not cancel the already-canceled consumer again.
  {verified: RabbitMQPausedSubscriptionTests.Batch_DisposedWhilePaused_DoesNotCancelTheConsumerAgainAsync}

---

## Receiving: stored before acking {#stored-before-acking}

The transport acks a message only after the consumer's handler has stored it, on the batch path and the
single-message path alike. Every body that is a valid envelope is handed to the handler: as its typed
envelope when this service can read it, otherwise as received (an envelope of `JsonElement` with the type
the producer named), including a type no JSON context here describes and a valid envelope with no
`EnvelopeType` header. A payload no local receptor or perspective consumes is no longer acked unstored;
the consumer stores it settled with the reason (see
[skipped messages](./transport-consumer#skipped-messages)).

Only a body that is not a readable envelope (or one whose message id is not a UUIDv7) is refused: it is
nacked without requeue, so the queue's dead-letter exchange routes it to the dead-letter queue, where the
[transport dead-letter drain](../../operations/dead-letter-queue/transport-recovery) gives it custody.
Keep `AutoDeclareDeadLetterExchange` on (the default) or declare a dead-letter exchange yourself; without
one, RabbitMQ discards a message nacked without requeue.

:::updated
Before this release the transport nacked an unresolvable type without requeue and acked a no-consumer
message on the single-message path, both before anything stored them. A body the deserializer threw on
escaped the batch flush, and the batch collector flushed that batch again on every window, so the message
and its neighbors were never acked or nacked. Now that body is dead-lettered and its neighbors are stored
and acked. The `discardPolicy` constructor parameter of `RabbitMQTransport` is kept for compatibility and
is no longer consulted on receive.
:::
{verified: RabbitMQReceiveStoresBeforeSettlingTests.Flush_ABodyTheDeserializerThrowsOn_IsDeadLettered_AndItsNeighborsAreStoredAndAckedAsync, RabbitMQReceiveStoresBeforeSettlingTests.Flush_AnEnvelopeOfATypeThisServiceDoesNotKnow_IsHandedOnToBeStoredBeforeItIsAckedAsync, RabbitMQReceiveStoresBeforeSettlingTests.Deliver_AMessageNoLocalConsumerTakes_IsHandedOnToBeStoredBeforeItIsAckedAsync, RabbitMQReceiveStoresBeforeSettlingTests.Deliver_AnEnvelopeOfATypeThisServiceDoesNotKnow_IsHandedOnToBeStoredAsync, RabbitMQReceiveStoresBeforeSettlingTests.Flush_AValidEnvelopeWithNoEnvelopeTypeHeader_IsHandedOnWithNoTypeAsync, RabbitMQReceiveStoresBeforeSettlingTests.Deliver_AValidEnvelopeWithNoEnvelopeTypeHeader_IsHandedOnWithNoTypeAsync, RabbitMQReceiveStoresBeforeSettlingTests.Flush_AnEnvelopeWhoseIdIsNotAMessageId_IsDeadLettered_AndTheFlushCompletesAsync, RabbitMQReceiveStoresBeforeSettlingTests.Deliver_ABodyTheDeserializerThrowsOn_IsDeadLetteredNotLoopedAsync}

### The poison check runs on every delivery {#poison-check-on-receive}
{verified: RabbitMQPoisonQuarantineTests.DeliverBatch_DetectorQuarantines_NacksWithoutRequeueAndNeverHandsItToTheHandlerAsync, RabbitMQPoisonQuarantineTests.DeliverBatch_OnePoisonedMessage_DeadLettersOnlyItAndHandsOnTheRestAsync, RabbitMQPoisonQuarantineTests.DeliverBatch_DetectorThrowsForOneMessage_RequeuesOnlyItAndHandsOnTheRestAsync, RabbitMQPoisonQuarantineTests.DeliverBatch_AgedMessage_IsAcceptedAndReportedAsync, RabbitMQPoisonQuarantineTests.DeliverBatch_NoPublisherTimestamp_ReportsTheSurfaceDegradedAndDeliversAsync, RabbitMQBatchPoisonQuarantineIntegrationTests.SubscribeBatch_QuarantineVerdict_LandsInTheDeadLetterQueueAsync, RabbitMQBatchPoisonQuarantineIntegrationTests.SubscribeBatch_OnePoisonedMessage_DeliversTheRestAndDeadLettersOnlyItAsync}

Batch subscriptions (`SubscribeBatchAsync`, which hosts use) and single-message subscriptions run the same receive-time
[poison check](../../fundamentals/dispatcher/routing#poison-messages) on every delivery, as Azure Service Bus does. It
runs first, on the broker's metadata alone, before the body is read:

- **A message the poison detector quarantines** is nacked without requeue, so the queue's
  [dead-letter exchange](#dead-lettering) routes it to the dead-letter queue. It never reaches the batch handler, and the
  rest of its batch is still delivered.
- **An aged message** is accepted and delivered, and reported on the aged-on-receive counter.
- **A message without a publisher timestamp** is delivered, and the poison-detection health component reports the
  surface degraded, since its age cannot be judged.
- **A detector that throws for one message** fails only that message: it is requeued, or dead-lettered once it reaches
  its delivery limit, as on the single-message path, and its neighbors are delivered.

No configuration change is needed.

:::updated
Before this release the batch path skipped the check, so a custom poison detector's quarantine verdict was ignored on
it, and the missing-timestamp report and the aged-on-receive report never fired for batch subscriptions.
:::

---

## Dead Letter Queues {#dead-lettering}

### Automatic DLX/DLQ Setup

{verified: RabbitMQDeadLetterIsolationIntegrationTests.PoisonFromOneSubscriber_LandsOnlyInItsOwnDeadLetterQueueAndStoreAsync, RabbitMQTransportFailurePathTests.SubscribeAsync_DeadLetterEnabled_DeclaresDlxDlqAndBindingAsync, RabbitMQInfrastructureProvisionerManifestTests.ProvisionManifest_QueueArguments_MatchTransportConventionAsync}

When `AutoDeclareDeadLetterExchange = true` (default), the transport automatically creates:

1. **Dead Letter Exchange** (`{exchange}.dlx.direct`): one direct exchange per exchange, shared by every
   subscriber's queue on it
2. **Dead Letter Queue** (`{queue}.dlq`): the queue's own store for permanently failed messages
3. **Queue arguments**: the main queue sets `x-dead-letter-exchange` to `{exchange}.dlx.direct` and
   `x-dead-letter-routing-key` to its own DLQ name, `{queue}.dlq`
4. **DLQ binding**: each DLQ is bound to the dead-letter exchange only on its own name

So a message dead-lettered from one service's queue reaches that service's DLQ and no other, and only that
service's [transport dead-letter drain](../../operations/dead-letter-queue/transport-recovery) takes custody
of it.

:::updated
Before this release the dead-letter exchange was a fanout, `{exchange}.dlx`, that every subscriber's DLQ on
the exchange was bound to. A poison message from one service's queue was copied into every other service's
DLQ and recorded in every other service's dead-letter store. Queues and exchanges an earlier version declared
are upgraded at startup; see [Upgrading from the fanout dead-letter exchange](#upgrading-dead-letter-exchange).
:::

### Message Retry Flow

```mermaid{caption="Dead-letter flow: a message nacked up to MaxDeliveryAttempts is published to the direct dead-letter exchange with the queue's own DLQ name as its routing key, so it is parked only in that queue's DLQ."}
flowchart TD
    Main["Main Queue #quot;orders-queue#quot;<br/><br/>Delivery attempt 1 → Nack<br/>Delivery attempt 2 → Nack<br/>...<br/>Attempt 10 (max) → Nack<br/><br/>x-dead-letter-exchange: #quot;orders.dlx.direct#quot;<br/>x-dead-letter-routing-key: #quot;orders-queue.dlq#quot;"]
    DLX["Dead Letter Exchange<br/>#quot;orders.dlx.direct#quot; (direct)"]
    DLQ["Dead Letter Queue #quot;orders-queue.dlq#quot;<br/><br/>Permanently failed messages stored"]
    Other["Another service's DLQ<br/>#quot;billing-queue.dlq#quot;"]

    Main -->|"Message moved to DLX"| DLX
    DLX -->|"Key #quot;orders-queue.dlq#quot;"| DLQ
    DLX -.-x|"Bound only on #quot;billing-queue.dlq#quot;"| Other

    class Main layer-command
    class DLX,DLQ,Other layer-event
```

### A failed batch counts toward the limit {#failed-batch-delivery-limit}
{verified: RabbitMQTransportBatchFlushBranchTests.Flush_HandlerThrows_AMessagePastItsDeliveryLimitIsDeadLettered_TheRestRequeuedAsync, RabbitMQTransportBatchFlushBranchTests.Flush_HandlerThrowsWithoutLogger_AMessagePastItsDeliveryLimitIsStillDeadLetteredAsync, RabbitMQTransportBatchFlushBranchTests.Flush_HandlerThrows_ARedeliveredMessageWithoutACountIsRequeuedAsync, RabbitMQTransportBatchFlushBranchTests.Flush_HandlerThrows_AnExhaustedMessageWithoutAnIdIsLoggedAsUnknownAsync}

When a batch handler fails, each message in the batch is counted the way a single failing message is: its deliveries
so far are read from the `x-delivery-count` header (set by a quorum queue), falling back to the redelivered flag (2 for
a redelivered message, 1 for a first delivery) when the header is absent. A message below `MaxDeliveryAttempts` is
NACKed with requeue for another delivery. A message that has reached it is NACKed without requeue, so RabbitMQ sends
it to the queue's dead-letter exchange, and a Warning names it with its delivery count. Before, the batch path requeued
every message of a failed batch with no limit, so a batch that always failed was redelivered forever.

On a classic queue the fallback never counts past 2, so only a `MaxDeliveryAttempts` of 2 or less can be reached
there; a quorum queue gives the limit its full effect.

### Upgrading from the fanout dead-letter exchange {#upgrading-dead-letter-exchange}

{verified: RabbitMQDeadLetterUpgradeIntegrationTests.EmptyQueueFromEarlierVersion_IsRedeclaredWithItsOwnDeadLetterRouteAsync, RabbitMQDeadLetterUpgradeIntegrationTests.QueueFromEarlierVersionHoldingMessages_IsRefusedByNameAndKeepsThemAsync, RabbitMQDeadLetterUpgradeIntegrationTests.QueueFromEarlierVersionWithAConsumer_IsRefusedByNameAsync, RabbitMQDeadLetterUpgradeIntegrationTests.EarlierFanout_StaysWhileAnotherServicesDeadLetterQueueIsStillBoundAsync, RabbitMQDeadLetterUpgradeIntegrationTests.EmptyQueueWithOtherArgumentsAndNoEarlierFanout_IsRedeclaredAsync}

RabbitMQ cannot change a queue's arguments in place: declaring a queue an earlier version created with the
old dead-letter arguments fails with `PRECONDITION_FAILED`. The transport (and boot-time provisioning) handles
this at startup, one queue at a time:

- **An empty queue with no consumers is deleted and declared again** with the new arguments, logged at
  Warning. The delete itself repeats both conditions, so a message or consumer that arrives after the check
  refuses the upgrade instead of being lost.
  {verified: RabbitMQDeadLetterUpgradeTests.Upgrade_EmptyUnconsumedQueue_IsDeclaredAgainAndTheWorkContinuesOnAFreshChannelAsync, RabbitMQDeadLetterUpgradeTests.Upgrade_MessageArrivesBetweenTheCheckAndTheDelete_IsRefusedAsync}
- **A queue that holds messages, or that still has a consumer, is not touched.** Startup fails with an
  `InvalidOperationException` that names the queue, its message and consumer counts, and what to do. A deploy
  never drops a message silently.
  {verified: RabbitMQDeadLetterUpgradeTests.Upgrade_QueueHoldingMessages_IsRefusedByNameAndNotDeletedAsync, RabbitMQDeadLetterUpgradeTests.Upgrade_QueueWithAConsumer_IsRefusedByNameAsync}
- **The DLQ then leaves the earlier fanout `{exchange}.dlx`,** and that exchange is deleted once no DLQ is
  bound to it any more.
  {verified: RabbitMQDeadLetterUpgradeTests.Upgrade_AnotherDeadLetterQueueStillOnTheFanout_KeepsItAsync, RabbitMQDeadLetterUpgradeTests.Upgrade_NoEarlierFanoutOnTheBroker_IsNotAnErrorAsync}

Two choices here are deliberate:

1. **The new exchange has a new name, `{exchange}.dlx.direct`, rather than replacing `{exchange}.dlx`.**
   An exchange's type cannot change in place either, and during a rolling upgrade some services on the
   exchange are still on the earlier version. Their queues keep dead-lettering into the fanout with no
   routing key, and on restart they declare it as a fanout again. Replacing it under the same name would make
   those services fail to start, and a direct exchange would drop their dead letters because no DLQ is bound
   on their keys. Under the new name the fanout keeps serving them until the last one upgrades, and is then
   deleted automatically.
2. **A queue that still has a consumer is refused, even when it is empty.** A consumer may hold delivered,
   unacknowledged messages that RabbitMQ does not count as ready, and deleting the queue would lose them. So
   an instance of the earlier version that is still consuming blocks the upgrade of its queue: **deploy each
   service stop-then-start, not rolling**, for this release. A rolling deploy stalls with the new instance
   failing at startup and naming the queue, while the earlier instances keep running.

To upgrade a queue that was refused:

1. Stop every instance that still consumes from it (the earlier version).
2. Move or drain its messages, for example with a shovel to a temporary queue, or by letting the earlier
   version finish them before stopping it.
3. Delete the queue.
4. Start the new version, which declares the queue again with its own dead-letter route.

Services with `AutoDeclareDeadLetterExchange = false` get the same queue handling but declare no dead-letter
exchange, so there is no fanout for them to leave.

### Inspecting Failed Messages

```bash{title="Inspecting Failed Messages" description="Inspecting Failed Messages" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Inspecting", "Failed"]}
# List messages in DLQ
rabbitmqadmin get queue=orders-queue.dlq count=10

# Republish message from DLQ (manual intervention)
rabbitmqadmin get queue=orders-queue.dlq requeue=true
```

---

## Health Checks

### ASP.NET Core Health Checks

```csharp{title="ASP.NET Core Health Checks" description="ASP.NET Core Health Checks" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "ASP.NET", "Core"] unverified="configuration — no behavior to assert"}
using Whizbang.Transports.RabbitMQ;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddRabbitMQTransport("amqp://localhost:5672/");
builder.Services.AddRabbitMQHealthChecks();

var app = builder.Build();

app.MapHealthChecks("/health");

app.Run();
```

**Health Check Response**:
```json{title="ASP.NET Core Health Checks (2)" description="Health Check Response:" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "ASP.NET", "Core"]}
{
  "status": "Healthy",
  "results": {
    "rabbitmq": {
      "status": "Healthy",
      "description": "RabbitMQ transport is healthy",
      "data": {}
    }
  }
}
```

### Custom Readiness Checks

```csharp{title="Custom Readiness Checks" description="Custom Readiness Checks" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Custom", "Readiness"] unverified="example ITransportReadinessCheck implementation — behavior verified by RabbitMQReadinessCheck's own tests"}
public class RabbitMQReadinessCheck : ITransportReadinessCheck {
    private readonly IConnection _connection;

    public RabbitMQReadinessCheck(IConnection connection) {
        _connection = connection;
    }

    public Task<bool> IsReadyAsync(CancellationToken cancellationToken = default) {
        return Task.FromResult(_connection.IsOpen);
    }
}
```

---

## Testing

### Unit Testing with Test Doubles

```csharp{title="Unit Testing with Test Doubles" description="Unit Testing with Test Doubles" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Unit", "Testing"] unverified="test-authoring example — demonstrates unit testing with test doubles, not a library behavior"}
using Whizbang.Transports.RabbitMQ;
using Whizbang.Transports.RabbitMQ.Tests;

public class ProductServiceTests {
    [Test]
    public async Task CreateProductAsync_PublishesEvent() {
        // Arrange - fake IConnection/IChannel doubles (see tests/Whizbang.Transports.RabbitMQ.Tests/TestDoubles.cs)
        var fakeChannel = new FakeChannel();
        var fakeConnection = new FakeConnection(() => Task.FromResult<IChannel>(fakeChannel));

        var options = new RabbitMQOptions();
        var transport = new RabbitMQTransport(
            fakeConnection,
            JsonContextRegistry.CreateCombinedOptions(),
            new RabbitMQChannelPool(fakeConnection, options.MaxChannels),
            options,
            NullLogger<RabbitMQTransport>.Instance
        );

        var service = new ProductService(transport, NullLogger<ProductService>.Instance);

        // Act
        await service.CreateProductAsync(new CreateProductCommand {
            ProductId = ProductId.From(Guid.NewGuid()),
            Name = "Test Product",
            Price = 10.00m
        });

        // Assert
        await Assert.That(fakeChannel.BasicPublishAsyncCalled).IsTrue();
        await Assert.That(fakeChannel.PublishedMessages[0].Exchange).IsEqualTo("products");
        await Assert.That(fakeChannel.PublishedMessages[0].RoutingKey).IsEqualTo("product.created");
    }
}
```

### Integration Testing with TestContainers

```csharp{title="Integration Testing with TestContainers" description="Integration Testing with TestContainers" category="Configuration" difficulty="ADVANCED" tags=["Messaging", "Transports", "Integration", "Testing"] unverified="test-authoring example — TestContainers publish/subscribe pattern, not a library behavior"}
using Testcontainers.RabbitMQ;

[NotInParallel]  // RabbitMQ container isolation
public class RabbitMQIntegrationTests {
    private RabbitMqContainer? _container;
    private ITransport? _transport;

    [Before(Test)]
    public async Task SetupAsync() {
        // Start RabbitMQ container
        _container = new RabbitMqBuilder()
            .WithImage("rabbitmq:3.13-management-alpine")
            .WithPortBinding(5672, 5672)
            .WithPortBinding(15672, 15672)
            .Build();

        await _container.StartAsync();

        // Create transport
        var services = new ServiceCollection();
        services.AddRabbitMQTransport(_container.GetConnectionString());
        var provider = services.BuildServiceProvider();

        _transport = provider.GetRequiredService<ITransport>();
    }

    [Test]
    public async Task PublishAndSubscribe_MessageReceivedAsync() {
        // Arrange
        var receivedEvent = new TaskCompletionSource<ProductCreatedEvent>();

        var destination = new TransportDestination(
            Address: "test-products",
            RoutingKey: "test-queue"
        );

        // Subscribe (batch receive - handler invoked once per collected batch)
        await _transport!.SubscribeBatchAsync(
            batchHandler: (messages, ct) => {
                foreach (var message in messages) {
                    if (message.Envelope.Payload is ProductCreatedEvent evt) {
                        receivedEvent.SetResult(evt);
                    }
                }
                return Task.CompletedTask;
            },
            destination,
            new TransportBatchOptions(),
            CancellationToken.None
        );

        // Act - Publish
        var expected = new ProductCreatedEvent {
            ProductId = ProductId.From(Guid.NewGuid()),
            Name = "Integration Test Product",
            Price = 99.99m
        };

        var envelope = new MessageEnvelope<ProductCreatedEvent> {
            MessageId = MessageId.New(),
            Payload = expected
        };

        await _transport.PublishAsync(envelope, destination);

        // Assert
        var received = await receivedEvent.Task.WaitAsync(TimeSpan.FromSeconds(5));
        await Assert.That(received.ProductId).IsEqualTo(expected.ProductId);
        await Assert.That(received.Name).IsEqualTo(expected.Name);
    }

    [After(Test)]
    public async Task TeardownAsync() {
        if (_transport != null) {
            await _transport.DisposeAsync();
        }
        if (_container != null) {
            await _container.StopAsync();
        }
    }
}
```

---

## Best Practices

### 1. Channel Pool Sizing

**Guideline**: Set `MaxChannels` based on concurrent publishing threads.

```csharp{title="Channel Pool Sizing" description="Guideline: Set MaxChannels based on concurrent publishing threads." category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Channel", "Pool"] unverified="configuration — no behavior to assert"}
// Low throughput (< 10 msg/sec)
options.MaxChannels = 10;  // Default

// Medium throughput (10-100 msg/sec)
options.MaxChannels = 20;

// High throughput (> 100 msg/sec)
options.MaxChannels = 50;
```

**Why**: Channels are lightweight, but excessive pooling wastes resources. Profile your workload.

### 2. Prefetch Count Tuning

**Guideline**: Set `PrefetchCount` based on message processing time.

```csharp{title="Prefetch Count Tuning" description="Guideline: Set PrefetchCount based on message processing time." category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Prefetch", "Count"] unverified="configuration — no behavior to assert"}
// Batch-receive workloads (default: 200, matched to TransportBatchOptions.BatchSize)
options.PrefetchCount = 200;

// Fast processing (< 100ms per message)
options.PrefetchCount = 20;

// Medium processing (100ms - 1s)
options.PrefetchCount = 10;

// Slow processing (> 1s per message)
options.PrefetchCount = 1;
```

**Why**: Higher prefetch improves throughput but increases memory usage and delays redelivery on failure. The default (200) is sized for the transport consumer's batch receive path.

### 3. Retry Limits

**Guideline**: Set `MaxDeliveryAttempts` based on failure characteristics.

```csharp{title="Retry Limits" description="Guideline: Set MaxDeliveryAttempts based on failure characteristics." category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Retry", "Limits"] unverified="configuration — no behavior to assert"}
// Transient failures (network glitches)
options.MaxDeliveryAttempts = 3;

// Intermittent failures (external API timeouts)
options.MaxDeliveryAttempts = 5;

// Persistent failures (message format errors)
options.MaxDeliveryAttempts = 1;  // Fail fast to DLQ
```

**Why**: Excessive retries delay DLQ routing and waste resources.

### 4. Exchange and Queue Naming

**Convention**: Use hierarchical names for topic routing.

```csharp{title="Exchange and Queue Naming" description="Convention: Use hierarchical names for topic routing." category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Exchange", "Queue"] unverified="configuration — naming-convention snippet, no behavior to assert"}
// Good - hierarchical routing
Address: "ecommerce.products"
RoutingKey: "product.created"

// Good - tenant isolation
Address: "tenant-123.orders"
RoutingKey: "order.*"

// Avoid - flat namespace
Address: "products"
RoutingKey: "created"
```

**How Whizbang names queues** {#queue-naming}: a subscriber's queue is `<service>-<exchange>`, or
`RabbitMQOptions.DefaultQueueName` when that option is set; its dead-letter queue is the queue's name and `.dlq`, and
the dead-letter exchange is the exchange's name and `.dlx.direct`. The names come from one shared function each, which
the transport and the provisioner both call, so the queue that is provisioned is always the queue that is consumed.
Before this was one function, the provisioner ignored `DefaultQueueName`. See
[transport names](../../fundamentals/contracts/transport-names#the-provisioned-queue-is-the-consumed-queue).

### 5. Dead Letter Queue Monitoring

**Setup alerting** for DLQ depth:

```bash{title="Dead Letter Queue Monitoring" description="Setup alerting for DLQ depth:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Dead", "Letter"]}
# Check DLQ message count
rabbitmqadmin list queues name messages | grep dlq

# Set CloudWatch/Prometheus alert
# If dlq_messages > threshold, investigate
```

**Why**: Messages in DLQ indicate persistent failures requiring manual intervention.

---

## Capabilities

The RabbitMQ transport supports the following `TransportCapabilities`:

| Capability | Supported | Notes |
|------------|-----------|-------|
| **PublishSubscribe** | ✅ Yes | Topic exchanges with wildcard routing |
| **Reliable** | ✅ Yes | At-least-once delivery with retries |
| **BulkPublish** | ✅ Yes | Bulk publish over pooled channels |
| **MultiStreamBatch** | ✅ Yes | One batch carries the messages of several streams, in the order given |
| **Ordered** | ⚠️ Conditional | Claimed only when `EnableSingleActiveConsumer` is true |
| **RequestResponse** | ❌ No | Not implemented in v1.0.0 |
| **ExactlyOnce** | ❌ No | Use inbox/outbox pattern (Whizbang.Core) |

**Ordering Considerations**:
- Single Active Consumer enabled: FIFO ordering, transport claims `TransportCapabilities.Ordered`
- Multiple consumers (SAC disabled): No ordering guarantee
- Use partitioning or Azure Service Bus for strict ordering at scale

---

## Troubleshooting

### Connection Refused

**Symptom**: `BrokerUnreachableException: None of the specified endpoints were reachable`

**Causes**:
1. RabbitMQ server not running
2. Incorrect connection string
3. Firewall blocking port 5672

**Solution**:
```bash{title="Connection Refused" description="Connection Refused" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Connection", "Refused"]}
# Check RabbitMQ is running
docker ps | grep rabbitmq

# Verify connection
telnet localhost 5672

# Check RabbitMQ logs
docker logs <rabbitmq-container>
```

### Channel Pool Exhaustion

**Symptom**: `PublishAsync()` hangs or times out

**Cause**: All channels rented, none returned (likely exception in `using` block)

**Solution**:
```csharp{title="Channel Pool Exhaustion" description="Channel Pool Exhaustion" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Channel", "Pool"] unverified="troubleshooting example — user-code channel-return-on-exception pattern"}
// Ensure channel returns on exception
try {
    using (var channel = await pool.RentAsync()) {
        await transport.PublishAsync(envelope, destination);
    }  // Channel auto-returns here
} catch (Exception ex) {
    _logger.LogError(ex, "Publish failed");
    throw;
}
```

### Messages Not Routed

**Symptom**: Messages published but not received

**Causes**:
1. Exchange/queue binding mismatch
2. Incorrect routing key pattern
3. Queue not declared

**Diagnosis**:
```bash{title="Messages Not Routed" description="Messages Not Routed" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Messages", "Not"]}
# Check exchange exists
rabbitmqadmin list exchanges name type

# Check queue bindings
rabbitmqadmin list bindings source destination

# Inspect queue
rabbitmqadmin list queues name messages
```

### Startup Fails: Queue Declared by an Earlier Version

**Symptom**: startup or subscribe fails with `InvalidOperationException: RabbitMQ queue '<queue>' was
declared by an earlier version with other arguments (the dead-letter route changed in #2421) ... but it holds
N ready message(s) and has M consumer(s)`.

**Cause**: the queue was created with the earlier fanout dead-letter arguments and cannot be upgraded in place
safely, because it still holds messages or an instance of the earlier version is still consuming from it.
Typically a rolling deploy where earlier instances are still running.

**Solution**: stop every instance consuming from the queue, move or drain its messages, delete the queue, and
start the new version. See [Upgrading from the fanout dead-letter exchange](#upgrading-dead-letter-exchange).

```bash{title="Queue Declared by an Earlier Version" description="Inspect the refused queue before upgrading it" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Dead", "Letter"]}
# Ready messages and consumers on the refused queue
rabbitmqadmin list queues name messages consumers

# Its current dead-letter arguments (the earlier version has no x-dead-letter-routing-key)
rabbitmqadmin list queues name arguments

# Once it is empty and nothing consumes from it
rabbitmqadmin delete queue name=<queue>
```

### Dead Letter Loop

**Symptom**: Messages cycling between queue and DLQ

**Cause**: Handler always fails, message requeued from DLQ

**Solution**: Disable DLQ auto-requeue or fix handler logic.

---

## Performance Considerations

### Throughput Characteristics

**Publish** (messages of 1 KB on one server with a local broker, measured until the broker stored them):

| How | Messages a second |
|---|---|
| The outbox, in batches | about 8,600 |
| Single publishes, 10 at a time | about 2,900 |
| Single publishes, one at a time | about 470 |

A single publish waits for its [confirm](#publisher-confirms), a round trip to the broker; a batch waits once for all its
messages. A broker further away makes single publishes slower still, so send through the outbox when there are many.

**Baseline** (local RabbitMQ, default settings):
- **Subscribe**: ~1,000-3,000 msg/sec (depends on handler)

**Tuning for High Throughput**:
1. Increase `MaxChannels` (50-100)
2. Increase `PrefetchCount` (20-50)
3. Use multiple consumers
4. Disable unnecessary plugins (management UI)

### Latency Characteristics

**Typical Latencies** (local RabbitMQ):
- **Publish**: 1-5 ms
- **End-to-End**: 10-50 ms (depends on handler)

**Reducing Latency**:
1. Reduce `PrefetchCount` (1-5)
2. Use faster serialization (System.Text.Json with source generation)
3. Optimize handler logic
4. Co-locate publisher and consumer

---

## Related Topics

- [Transports Overview](transports.md) - Compare transport implementations
- [Azure Service Bus Transport](azure-service-bus.md) - Alternative transport with strict ordering
- [In-Memory Transport](in-memory.md) - Testing and development
- [Custom Transports](../../extending/extensibility/custom-transports.md) - Implement your own transport
- [Lifecycle Hooks](../../fundamentals/lifecycle/lifecycle.md) - Pre/post processing for messages
- [Observability](../../fundamentals/persistence/observability.md) - OpenTelemetry tracing

---

## Code References

### Core Implementation
- [`RabbitMQTransport.cs`](https://github.com/whizbang-lib/whizbang/blob/main/src/Whizbang.Transports.RabbitMQ/RabbitMQTransport.cs) - Main transport implementation
- [`RabbitMQChannelPool.cs`](https://github.com/whizbang-lib/whizbang/blob/main/src/Whizbang.Transports.RabbitMQ/RabbitMQChannelPool.cs) - Thread-safe channel pooling
- [`RabbitMQOptions.cs`](https://github.com/whizbang-lib/whizbang/blob/main/src/Whizbang.Transports.RabbitMQ/RabbitMQOptions.cs) - Configuration options
- [`RabbitMQSubscription.cs`](https://github.com/whizbang-lib/whizbang/blob/main/src/Whizbang.Transports.RabbitMQ/RabbitMQSubscription.cs) - Subscription lifecycle

### Tests
- [`RabbitMQTransportTests.cs`](https://github.com/whizbang-lib/whizbang/blob/main/tests/Whizbang.Transports.RabbitMQ.Component.Tests/RabbitMQTransportTests.cs) - Component tests
- [`RabbitMQChannelPoolTests.cs`](https://github.com/whizbang-lib/whizbang/blob/main/tests/Whizbang.Transports.RabbitMQ.Tests/RabbitMQChannelPoolTests.cs) - Channel pool tests
- [Integration Tests](https://github.com/whizbang-lib/whizbang/tree/main/samples/ECommerce/tests/ECommerce.RabbitMQ.Integration.Tests) - TestContainers-based end-to-end tests

---

## Summary

The RabbitMQ transport provides a robust, performant foundation for distributed event-driven architectures with:

✅ **Reliable Delivery** - At-least-once guarantees with automatic retries
✅ **Flexible Routing** - Topic exchanges with wildcard patterns
✅ **AOT-Compatible** - Source-generated JSON serialization
✅ **Thread-Safe** - Channel pooling for concurrent publishing
✅ **Dead Letter Queues** - Automatic failure handling and observability
✅ **Production-Ready** - Health checks, pause/resume, TestContainers integration

**Next Steps**:
1. [Install and configure](#installation) the RabbitMQ transport
2. Review [usage examples](#usage) for publishing and subscribing
3. Explore [integration tests](https://github.com/whizbang-lib/whizbang/tree/main/samples/ECommerce/tests/ECommerce.RabbitMQ.Integration.Tests) for real-world patterns
4. Read [best practices](#best-practices) for production deployments

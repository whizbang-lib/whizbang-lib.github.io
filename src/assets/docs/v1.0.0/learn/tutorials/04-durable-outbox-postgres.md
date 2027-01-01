---
title: "Tutorial 4: Durable Events & Outbox"
pageType: tutorial
version: 1.0.0
category: Getting Started Tutorials
order: 4
description: >-
  Eliminate dual-write bugs by persisting state and outbound events in a single PostgreSQL
  transaction using wh_event_store and wh_outbox, drained in order by background workers.
tags: 'tutorial, outbox, postgres, durability, dual-writes, workers, getting-started'
tutorialTrack: Progressive Getting Started
tutorialStep: 4
totalSteps: 8
prevTutorial: learn/tutorials/03-events-and-perspectives
prevTitle: "Tutorial 3: Domain Events & Perspectives"
nextTutorial: learn/tutorials/05-cross-service-messaging
nextTitle: "Tutorial 5: Splitting Services & Cross-Service Messaging"
codeReferences:
  - src/Whizbang.Core/Workers/OutboxDrainWorker.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Data.EFCore.Custom/WhizbangDbContextAttribute.cs
  - src/Whizbang.Data.EFCore.Postgres/EFCoreWorkCoordinator.cs
  - samples/GettingStarted/Series02.ScaledMonolith/04.DurableOutbox/Final/Storefront.Api/Program.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxDrainWorkerTests.cs
  - samples/GettingStarted/Series02.ScaledMonolith/04.DurableOutbox/Final/Storefront.Api.Tests/OrderOutboxTests.cs
---

# Tutorial 4: Durable Events & Outbox

<wb-video id="tutorial-04" track="Series 2 · Tutorial 04" duration="8:06" title="Stop Losing Events on Crash: The Transactional Outbox Explained"></wb-video>

In-process memory disappears the moment a process restarts or crashes. Writing state changes to a database *and then* calling a message broker in two separate operations creates a classic **Dual-Write Bug**: if the network blips or the host restarts between those two calls, your database changes commit while downstream services never hear about them.

Whizbang solves this automatically with the **Transactional Outbox** (`wh_outbox`) and **Event Store** (`wh_event_store`) committed inside the same PostgreSQL transaction.

> **Runnable Sample**: This tutorial maps directly to the Series 2 E-Commerce Storefront solution in [`samples/GettingStarted/Series02.ScaledMonolith/04.DurableOutbox`](https://github.com/whizbang-lib/whizbang/tree/main/samples/GettingStarted/Series02.ScaledMonolith/04.DurableOutbox) (`Begin/` to code along, `Final/` for the finished `Storefront.Api` + `Storefront.Api.Tests`).

<wb-animated-diagram preset="durable-outbox"></wb-animated-diagram>

```mermaid{caption="ClaimWorker leases pending outbox streams, OutboxDrainWorker fetches batches in FIFO order and publishes them, and failed publishes automatically enter retry tracking instead of getting lost." tests=["OutboxDrainWorkerTests.OutboxDrainWorker_OnStreamId_FetchesBatch_PublishesEach_EnqueuesCompletionAsync", "OutboxDrainWorkerTests.OutboxDrainWorker_PublishThrows_RoutesToFailureChannelAsync"]}
sequenceDiagram
    participant App as Receptor + EF Core Tx
    participant PG as PostgreSQL (wh_outbox)
    participant CW as ClaimWorker
    participant ODW as OutboxDrainWorker
    participant T as Transport / Broker
    App->>PG: Commit domain data + wh_outbox row together
    CW->>PG: Lease eligible stream IDs
    ODW->>PG: Fetch per-stream rows in FIFO order
    ODW->>T: Publish message
    alt Publish succeeds
        T-->>ODW: ACK
        ODW->>PG: Mark outbox row completed
    else Transient failure
        T-->>ODW: Exception / timeout
        ODW->>PG: Route to FailureChannel (backoff retry)
    end
```

## Step 1: Return Events to the Durable Outbox Default

In Tutorial 3, we decorated `OrderPlacedEvent` and `OrderShippedEvent` with `[DefaultRouting(DispatchModes.Local)]` to keep traffic in memory. Removing `[DefaultRouting(DispatchModes.Local)]` returns both events to Whizbang's durable default (`DispatchModes.Outbox`) {verified: OrderOutboxTests.OrderEvents_WithoutLocalRoutingAttribute_DefaultToDurableOutboxAsync}:

```csharp{title="Remove DispatchModes.Local to use durable outbox routing" description="Events keeping [PinnedId] and [StreamId] without [DefaultRouting(DispatchModes.Local)] automatically persist to wh_outbox." framework="NET11" category="Getting Started" difficulty="BEGINNER" tags=["events", "outbox", "routing"] tests=["OrderOutboxTests.OrderEvents_WithoutLocalRoutingAttribute_DefaultToDurableOutboxAsync"]}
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

## Step 2: Point `[WhizbangDbContext]` at PostgreSQL

Add `ConnectionStringName = "StorefrontDb"` on `StorefrontDbContext` so Whizbang's source generator resolves the matching entry in `appsettings.json` and generates the `wh_event_store`, `wh_outbox`, `wh_dead_letters`, and perspective tables under the `storefront` schema:

```csharp{title="Configure StorefrontDbContext for PostgreSQL" description="Declares the PostgreSQL schema and connection string name via [WhizbangDbContext]." framework="NET11" category="Getting Started" difficulty="BEGINNER" tags=["postgres", "ef-core", "dbcontext"] tests=["OrderOutboxTests.PostgresTurnkeyWiring_ResolvesWorkCoordinatorWorkersAndRetryCapAsync"]}
using Microsoft.EntityFrameworkCore;
using Whizbang.Data.EFCore.Custom;

namespace Storefront.Api.Data;

[WhizbangDbContext(Schema = "storefront", ConnectionStringName = "StorefrontDb")]
public partial class StorefrontDbContext(DbContextOptions<StorefrontDbContext> options) : DbContext(options);
```

## Step 3: Switch Turnkey Wiring to PostgreSQL

In `Program.cs`, swap `.WithDriver.InMemory` for `.WithDriver.Postgres`. Calling `AddWhizbang()` automatically registers `ClaimWorker`, `OutboxDrainWorker`, and `FailureFlushWorker`, while `.WithEFCore<StorefrontDbContext>().WithDriver.Postgres` registers `NpgsqlDataSource`, `StorefrontDbContext`, `IEventStore`, and `EFCoreWorkCoordinator<StorefrontDbContext>` {verified: OrderOutboxTests.PostgresTurnkeyWiring_ResolvesWorkCoordinatorWorkersAndRetryCapAsync}:

```csharp{title="Turnkey PostgreSQL and Outbox setup in Program.cs" description="Wires PostgreSQL storage, NpgsqlDataSource, and durable background workers with AddWhizbang().WithEFCore<StorefrontDbContext>().WithDriver.Postgres." framework="NET11" category="Getting Started" difficulty="INTERMEDIATE" tags=["postgres", "outbox", "workers"] tests=["OrderOutboxTests.PostgresTurnkeyWiring_ResolvesWorkCoordinatorWorkersAndRetryCapAsync"]}
using Storefront.Api.Data;
using Whizbang.Core;
using Whizbang.Core.Workers;
using Whizbang.Data.EFCore.Postgres;

var builder = WebApplication.CreateBuilder(args);

builder.Services.Configure<OutboxDrainWorkerOptions>(options => options.MaxOutboxAttempts = 5);

_ = builder.Services
  .AddWhizbang()
  .WithEFCore<StorefrontDbContext>()
  .WithDriver.Postgres;
```

Set `"Whizbang:ServiceName"` and `"ConnectionStrings:StorefrontDb"` in `appsettings.json` so worker leases and `NpgsqlDataSource` resolve your service name and database automatically.

## Step 4: How Crash Recovery & Dead-Letter Protection Work Automatically

1. **Before commit crashes**: If PostgreSQL rolls back, neither your event store append nor the `wh_outbox` row exists. Nothing leaks.
2. **After commit crashes**: When the host restarts or another instance claims stale leases, `ClaimWorker` picks up uncommitted streams and `OutboxDrainWorker` publishes them in strict per-stream FIFO order before notifying `IOutboxCompletionChannel` {verified: OutboxDrainWorkerTests.OutboxDrainWorker_OnStreamId_FetchesBatch_PublishesEach_EnqueuesCompletionAsync, OrderOutboxTests.OutboxDrainWorker_DrainsStreamInFifoOrderAndMarksCompleteAsync}.
3. **Broker outage**: If publishing throws, `OutboxDrainWorker` leaves the completion unmarked and routes the failure to `IFailureChannel` so retry backoff preserves the message {verified: OutboxDrainWorkerTests.OutboxDrainWorker_PublishThrows_RoutesToFailureChannelAsync, OrderOutboxTests.OutboxDrainWorker_WhenPublishThrows_RoutesToFailureChannelInsteadOfCompletingAsync}.
4. **Poison messages**: Once `Attempts` exceeds `MaxOutboxAttempts` (default `10`, configured to `5` here), `OutboxDrainWorker` atomically moves the row into `wh_dead_letters` so failing rows do not stall active streams {verified: OrderOutboxTests.OutboxDrainWorker_WhenAttemptsExceedMax_MovesPoisonRowToDeadLettersAsync}.

See [The Outbox Pattern](../../messaging/outbox-pattern.md) and [Per-Stream Drain](../../fundamentals/work-coordinator/per-stream-drain.md) for deep tuning and lease recovery details.

## Where To Go From Here

Tutorials 5 through 8 (tracked as part of the learning series expansion) continue across:
- **Tutorial 5**: Splitting a service onto RabbitMQ / Azure Service Bus without rewriting business handlers
- **Tutorial 6**: Work queues, competing consumers, per-stream FIFO ordering, and DLQ handling
- **Tutorial 7**: Materialized BFF perspectives and real-time SignalR push UI updates
- **Tutorial 8**: Production readiness (startup gates, `/alive` vs `/health`, circuit breakers, OpenTelemetry)

You can also explore the complete [Microservices Architecture & Patterns Course](../course/course-overview.md) or the [ECommerce Reference Architecture](../tutorial/tutorial-overview.md).

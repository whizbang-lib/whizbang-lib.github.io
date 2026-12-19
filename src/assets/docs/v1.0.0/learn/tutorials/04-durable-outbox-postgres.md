---
title: "Tutorial 4: Durable Events & Outbox with PostgreSQL"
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
  - src/Whizbang.Data.EFCore.Postgres/EFCoreWorkCoordinator.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxDrainWorkerTests.cs
---

# Tutorial 4: Durable Events & Outbox with PostgreSQL

<wb-video id="planned:tutorial-04" track="Getting Started" duration="~12 min" title="Stop Losing Events on Crash: The Transactional Outbox Explained"></wb-video>

In-process memory disappears the moment a process restarts or crashes. Even worse, writing to your database *and then* publishing to a broker in two separate operations creates a classic **Dual-Write Bug**: if the network blips or the pod restarts between the two calls, your database changes are committed while the rest of the system never hears about them.

Whizbang solves this automatically with the **Transactional Outbox** (`wh_outbox`) and **Event Store** (`wh_event_store`).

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

## Step 1: Turn On Postgres Persistence and Outbox Workers

With EF Core + PostgreSQL configured, switching an event from local-only in-memory dispatch to durable outbox delivery only requires registering Postgres storage and workers (removing `[DefaultRouting(DispatchModes.Local)]` returns routing to the durable default):

```csharp{title="Configure Whizbang with EF Core PostgreSQL and Outbox Workers" description="Registers PostgreSQL event store, outbox coordinator, and background drain workers alongside EF Core." framework="NET10" category="Getting Started" difficulty="INTERMEDIATE" tags=["postgres", "outbox", "workers"] unverified="application Program.cs composition root wiring verified by integration hosts"}
builder.Services.AddDbContext<OrdersDbContext>(options =>
  options.UseNpgsql(builder.Configuration.GetConnectionString("OrdersDb")));

builder.Services
  .AddWhizbang(options => {
    options.ServiceName = "Orders";
  })
  .WithEFCore<OrdersDbContext>()
  .WithDriver.Postgres
  .AddWhizbangWorkers();
```

## Step 2: How Failure & Crash Recovery Work Automatically

1. **Before commit crashes**: If PostgreSQL rolls back, neither your table update nor the `wh_outbox` row exists. Nothing leaks.
2. **After commit crashes**: When the pod restarts (or a sibling pod takes over stale leases), `ClaimWorker` picks up the uncommitted outbox stream and `OutboxDrainWorker` publishes it cleanly in per-stream FIFO order {verified: OutboxDrainWorkerTests.OutboxDrainWorker_OnStreamId_FetchesBatch_PublishesEach_EnqueuesCompletionAsync}.
3. **Broker outage**: If the downstream broker throws during publish, `OutboxDrainWorker` routes the row to `IFailureChannel`, where it schedules exponential retry and dead-letters to `wh_dead_letters` only after `MaxOutboxAttempts` {verified: OutboxDrainWorkerTests.OutboxDrainWorker_PublishThrows_RoutesToFailureChannelAsync}.

See [The Outbox Pattern](../../messaging/outbox-pattern.md) and [Per-Stream Drain](../../fundamentals/work-coordinator/per-stream-drain.md) for deep tuning and lease recovery details.

## Where To Go From Here

Tutorials 5 through 8 (tracked as part of the learning series expansion) continue across:
- **Tutorial 5**: Splitting a service onto RabbitMQ / Azure Service Bus without rewriting business handlers
- **Tutorial 6**: Work queues, competing consumers, per-stream FIFO ordering, and DLQ handling
- **Tutorial 7**: Materialized BFF perspectives and real-time SignalR push UI updates
- **Tutorial 8**: Production readiness (startup gates, `/alive` vs `/health`, circuit breakers, OpenTelemetry)

You can also explore the complete [Microservices Architecture & Patterns Course](../course/course-overview.md) or the [ECommerce Reference Architecture](../tutorial/tutorial-overview.md).

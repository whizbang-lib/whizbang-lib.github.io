---
title: "Tutorial 5: Splitting Services & Cross-Service Messaging"
pageType: tutorial
version: 1.0.0
category: Getting Started Tutorials
order: 5
description: >-
  Extract a separate worker service across RabbitMQ or Azure Service Bus without
  rewriting your Receptors, and verify multi-service message flows with MultiServiceHarness.
tags: 'tutorial, microservices, transports, rabbitmq, azure-service-bus, testing, getting-started'
tutorialTrack: Progressive Getting Started
tutorialStep: 5
totalSteps: 8
prevTutorial: learn/tutorials/04-durable-outbox-postgres
prevTitle: "Tutorial 4: Durable Events & Outbox with PostgreSQL"
nextTutorial: learn/tutorials/06-work-queues-and-streams
nextTitle: "Tutorial 6: Work Queues, Ordering & Dead-Lettering"
codeReferences:
  - src/Whizbang.Core/Transports/ITransport.cs
  - src/Whizbang.Core/Transports/TransportOptions.cs
  - src/Whizbang.Testing/MultiService/MultiServiceHarness.cs
testReferences:
  - tests/Whizbang.Testing.Component.Tests/MultiService/MultiServiceHarnessTests.cs
  - tests/Whizbang.Transports.Tests/TransportOptionsTests.cs
---

# Tutorial 5: Splitting Services & Cross-Service Messaging

<wb-video id="planned:tutorial-05" track="Getting Started" duration="~12 min" title="From Modular Monolith to Your First Microservice Without Rewriting Handlers"></wb-video>

Because Tutorials 1 through 4 already separated requests (`ICommand`), domain facts (`IEvent`), write handlers (`IReceptor`), and durable storage (`wh_outbox`), moving a module into its own independent deployable service requires **zero handler rewrites**.

You configure a shared contracts package (`OrderCreated`) and plug in RabbitMQ or Azure Service Bus on the transport boundary.

<wb-animated-diagram preset="cross-service-messaging"></wb-animated-diagram>

```mermaid{caption="MultiServiceHarness wires services together in memory across a simulated wire transport, allowing fault injection and delivery verification without external broker containers." tests=["MultiServiceHarnessTests.ServiceTransport_DelegatesEveryNonReceiveOperationToTheSharedWireAsync", "MultiServiceHarnessTests.SuppressDeliveries_DropsTheNamedServicesDeliveries_ButNotItsPublishesAsync"]}
flowchart LR
    Orders["Orders Service (Outbox)"] --> Wire["Transport (RabbitMQ / ASB / Wire)"]
    Wire --> Shipping["Shipping Service (wh_inbox -> IReceptor)"]
```

## Step 1: Configure Shared Transport Options and Routing

Both RabbitMQ and Azure Service Bus derive from [`TransportOptions`](../../messaging/transports/transport-options.md) so concurrency, prefetch, and retry bounds remain portable across brokers {verified: TransportOptionsTests.ConcurrentMessageLimit_DefaultsTo10Async}.

```csharp{title="Configure RabbitMQ or Azure Service Bus transport" description="Registers cross-service transport delivery while keeping IReceptor implementations unchanged." framework="NET10" category="Getting Started" difficulty="INTERMEDIATE" tags=["transports", "rabbitmq", "microservices"] tests=["TransportOptionsTests.ConcurrentMessageLimit_DefaultsTo10Async", "TransportOptionsTests.FailedMessageRetryLimit_DefaultsTo10Async"]}
builder.Services
  .AddWhizbang(options => {
    options.ServiceName = "Shipping";
  })
  .WithEFCore<ShippingDbContext>()
  .WithDriver.Postgres
  .AddRabbitMQTransport(rabbitmq => {
    rabbitmq.ConnectionString = builder.Configuration.GetConnectionString("RabbitMQ")!;
    rabbitmq.ConcurrentMessageLimit = 10;
    rabbitmq.FailedMessageRetryLimit = 10;
  })
  .AddWhizbangWorkers();
```

## Step 2: Test Cross-Service Flows Deterministically Before Deploying

Before spinning up broker containers, use [`MultiServiceHarness`](../../operations/testing/multi-service-harness.md) to boot two real service hosts connected over `InMemoryWireTransport`, simulate network drops with `SuppressDeliveries`, and verify end-to-end delivery {verified: MultiServiceHarnessTests.ServiceTransport_DelegatesEveryNonReceiveOperationToTheSharedWireAsync, MultiServiceHarnessTests.SuppressDeliveries_DropsTheNamedServicesDeliveries_ButNotItsPublishesAsync}.

## What You Learned

- Handlers remain identical when crossing process boundaries; only routing and transport configuration change.
- Messages land durably in the receiver's `wh_inbox` before broker acknowledgment so typed deserialization errors never silently vanish ([Transport Message Headers](../../messaging/transports/message-headers.md)).
- Next, you will protect concurrent workers against race conditions with **per-stream ordering**, leases, and dead-letter recovery.

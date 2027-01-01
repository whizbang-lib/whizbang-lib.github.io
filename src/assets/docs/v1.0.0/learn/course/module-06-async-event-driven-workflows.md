---
title: "Module 06: Building Asynchronous Event-Driven Workflows"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 7
description: >-
  Walk through Whizbang's durable background worker loop, topic filtering, per-stream FIFO
  sequencing, cursor inversion perspective rewind, and scheduled temporal deadlines.
tags: 'course, workers, claim-loop, per-stream, cursor-inversion, temporal, dead-letter'
tutorialTrack: Microservices Architecture Course
tutorialStep: 6
totalSteps: 18
prevTutorial: learn/course/module-05-service-composition-anti-patterns
prevTitle: "Module 05: Service Composition & Data Join Anti-Patterns"
nextTutorial: learn/course/module-07-edge-gateways-bff-realtime
nextTitle: "Module 07: Edge Gateways, BFF & Real-Time Push UX"
codeReferences:
  - src/Whizbang.Core/Workers/PerStreamSerializer.cs
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
  - src/Whizbang.Core/Workers/PerspectiveWorker.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/PerStreamSerializerTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/CursorInversionDetectorTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Lenses/ITemporalLensQueryTests.cs
---

# Module 06: Building Asynchronous Event-Driven Workflows

<wb-video id="planned:module-06" track="Microservices Course" duration="~17 min" title="Module 06: Building Asynchronous Event-Driven Workflows"></wb-video>

Moving from concept diagrams to reliable distributed production means answering hard mechanics questions: What order do concurrent workers process messages? What happens when an older event lands after a newer one already materialized? How do delayed timers survive pod restarts?

## Lesson 1: The End-to-End Durable Worker Pipeline

Whizbang coordinates async workflows without relying on fragile in-memory background queues:

1. **Outbox Pump (`OutboxDrainWorker`)**: Claims unleased outbox work in batches and publishes across the active broker (`RabbitMQ` or `Azure Service Bus`).
2. **Transport Intake (`TransportConsumerWorker`)**: Receives broker deliveries and persists envelopes durably into `wh_inbox` before acknowledging the broker ([Transport Consumer](../../messaging/transports/transport-consumer.md)).
3. **Serialized Dispatch (`PerStreamSerializer` + `InboxDispatchWorker`)**: Dispatches messages belonging to the same `StreamId` strictly in arrival order while executing different streams concurrently {verified: PerStreamSerializerTests.SameStream_SequentialEnqueue_ProcessesInArrivalOrderAsync} {verified: PerStreamSerializerTests.DifferentStreams_ProcessConcurrentlyAsync}.

<wb-animated-diagram preset="per-stream-workers"></wb-animated-diagram>

```mermaid{caption="Per-stream work serialization isolates ordering per aggregate stream while scaling throughput across distinct streams." tests=["PerStreamSerializerTests.SameStream_SequentialEnqueue_ProcessesInArrivalOrderAsync", "PerStreamSerializerTests.ProcessorThrows_OneStreamFails_OtherStreamsContinueAsync"]}
flowchart LR
    Inbox["wh_inbox Claimed Work"] --> Hash["Group by StreamId"]
    Hash --> S1["Stream A: FIFO e1 -> e2 -> e3"]
    Hash --> S2["Stream B: FIFO e1 -> e2"]
    S1 --> Fail["One Stream Throws -> Others Continue"]
```

## Lesson 2: Routing, Topic Filters, and Out-of-Order Rewind

Services subscribe only to relevant business topics via [`RoutingOptions`](../../fundamentals/dispatcher/routing.md) and [`Topic Filters`](../../messaging/topic-filters.md). When concurrent writers produce events that land out of sequence relative to a perspective's cursor:

- **`CursorInversionDetector`** detects whether late arrivals precede the already-applied checkpoint {verified: CursorInversionDetectorTests.FindCursorInversionAnchor_AllEventsAfterCursor_ReturnsNullAsync}.
- Whizbang automatically rewinds and replays affected perspective slices cleanly without manual operator rebuilds ([Cursor Inversion](../../fundamentals/perspectives/cursor-inversion.md)).

## Lesson 3: Scheduled Timeouts & Temporal Workflows

Instead of `Thread.Sleep` or lost `Task.Delay` timers inside pods:

- **Durable Scheduling**: [`Temporal Engine`](../../fundamentals/temporal/temporal-engine.md) and [`Saga Deadlines`](../../fundamentals/temporal/saga-deadlines.md) persist expiration checkpoints and time-indexed queries cleanly ([`ITemporalLensQuery`](../../fundamentals/perspectives/temporal.md)) {verified: ITemporalLensQueryTests.ITemporalLensQuery_ExtendsILensQueryAsync}.
- **Example Use Case**: Auto-cancelling unpaid inventory reservations cleanly after 15 minutes even if every replica restarts twice in the meantime.

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Tracing a message from `wh_outbox` through `TransportConsumerWorker` into `wh_inbox`.
2. **Slide 2 (05:00)**: Why naive worker concurrency breaks entity state and how `PerStreamSerializer` guarantees per-stream FIFO without serializing the entire cluster.
3. **Slide 3 (10:00)**: How `CursorInversionDetector` detects and repairs out-of-order perspective arrivals.
4. **Slide 4 (13:30)**: Surviving restarts with durable timers (`Saga Deadlines`) and [Claim Loop](../../fundamentals/work-coordinator/claim-loop.md) backpressure.

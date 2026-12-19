---
title: "Module 03: Communication Styles, Outbox, Inbox & Sagas"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 4
description: >-
  Eliminate dual-write corruption with transactional wh_outbox and wh_inbox tables,
  and coordinate multi-service business processes using Sagas without distributed 2PC locks.
tags: 'course, outbox, inbox, sagas, dual-write, choreography, orchestration'
tutorialTrack: Microservices Architecture Course
tutorialStep: 3
totalSteps: 18
prevTutorial: learn/course/module-02-domain-boundaries-event-storming
prevTitle: "Module 02: Domain Boundaries & Event Storming"
nextTutorial: learn/course/module-04-async-rest-semantics
nextTitle: "Module 04: Async Messaging & REST API Semantics"
codeReferences:
  - src/Whizbang.Core/Workers/OutboxDrainWorker.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Sagas.Contracts/SagaOutcome.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxDrainWorkerTests.cs
  - tests/Whizbang.Sagas.Component.Tests/SagaFinalityTests.cs
  - tests/Whizbang.Sagas.Component.Tests/SagaRefusalTests.cs
---

# Module 03: Communication Styles, Outbox, Inbox & Sagas

<wb-video id="planned:module-03" track="Microservices Course" duration="~18 min" title="Module 03: Communication Styles, Outbox, Inbox & Sagas"></wb-video>

Whenever a service updates PostgreSQL and publishes a message to RabbitMQ or Azure Service Bus without coordinating them, it creates a **Dual-Write Race**: one side can commit while the other crashes, silently losing events or inventing phantom updates.

> [!CAUTION]
> **Correcting an Old Anti-Pattern**: Launching `Task.Run(...)` inside an HTTP controller to process work "in the background" drops state on pod termination, bypasses backpressure, and gives no retry ledger. Durable workloads always belong in the database outbox/inbox pipeline.

## Lesson 1: The Dual-Write Bug vs Transactional Outbox & Inbox

Whizbang solves dual-writes without distributed two-phase commit (2PC) across brokers:

1. **Same Transaction Commit**: Your handler writes domain changes and inserts the outbound envelope into `wh_outbox` inside the **same Postgres transaction**.
2. **Background Outbox Drain**: `OutboxDrainWorker` claims rows via lease and publishes to the broker, moving failed deliveries explicitly to failure tracking {verified: OutboxDrainWorkerTests.OutboxDrainWorker_OnStreamId_FetchesBatch_PublishesEach_EnqueuesCompletionAsync} {verified: OutboxDrainWorkerTests.OutboxDrainWorker_PublishThrows_RoutesToFailureChannelAsync}.
3. **Idempotent Inbox**: Receiving services persist arrivals to `wh_inbox` keyed by `MessageId` so at-least-once broker redeliveries execute at most once ([Outbox Pattern](../../messaging/outbox-pattern.md), [Inbox Pattern](../../messaging/inbox-pattern.md)).

<wb-animated-diagram preset="durable-outbox"></wb-animated-diagram>

## Lesson 2: Sagas Trade Isolation, NOT Atomicity (ACD)

A common misconception is that Sagas replace ACID transactions by abandoning atomicity. In reality:

- Every local step in a Saga stays **ACID** within its own service database.
- Because locks cannot span multiple services across seconds or minutes, Sagas give up database **Isolation** (other readers may observe intermediate states such as `StockReserved` before `PaymentCaptured`) and restore logical consistency via forward recovery or **compensating actions**.
- In Whizbang, concurrent completion and cancellation races resolve deterministically: **exactly one finality path wins** and losers never emit duplicate outcomes {verified: SagaFinalityTests.CancelAndCompletionRace_ExactlyOneWins_AndALoserPublishesNothingAsync}. Late work arriving after finality is cleanly refused without retrying {verified: RunProbeItemReceptor.ItemStart_AfterFinality_IsRefusedWithoutRetryOrDeadLetterAsync}.

## Lesson 3: Choreography vs Orchestration

| Style | Best Used When | Risk If Overused | Whizbang Primitives |
|---|---|---|---|
| **Choreography** | 2-3 decoupled services react to domain events independently | Hidden implicit call chains across 10 services | [`PublishOnceAsync`](../../fundamentals/dispatcher/publish-once.md), [`IReceptor<TEvent>`](../../fundamentals/receptors/receptors.md) |
| **Orchestration** | Multi-step business process with explicit deadlines and compensation | Orchestrator becomes bloated god-service | [`Whizbang.Sagas`](../../fundamentals/sagas/whizbang-sagas.md), [`Completion Orchestration`](../../fundamentals/sagas/completion-orchestration.md), [`Commit & Rollback`](../../fundamentals/sagas/commit-rollback.md) |

> [!NOTE]
> **Feature Placeholder ([`whizbang-lib/whizbang#3226`](https://github.com/whizbang-lib/whizbang/issues/3226))**: While `Whizbang.Sagas` already coordinates homogeneous multi-item batches (`[Saga]` + `[SignalsOutcome]`) with deterministic finality, a dedicated step-by-step **heterogeneous workflow orchestration DSL** (`Step -> Reply -> Next Step / Compensate`) is tracked in Issue #3226 for Release 1.0.

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Live demonstration of the Dual-Write Crash Bug when writing to DB + broker separately.
2. **Slide 2 (05:00)**: Walking step-by-step through `wh_outbox`, `OutboxDrainWorker`, and `wh_inbox` deduplication.
3. **Slide 3 (10:30)**: Correcting Saga theory (trading Isolation, not Atomicity) and comparing Choreography vs Orchestration.
4. **Slide 4 (15:00)**: Inspecting deterministic saga finality races (`SagaFinalityTests`) and compensation design.

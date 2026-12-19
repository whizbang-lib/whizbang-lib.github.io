---
title: "Module 01: Why Microservices (and When NOT to Use Them)"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 2
description: >-
  Weigh monolith coupling against distributed-systems operational tax, apply the
  Modular Monolith first rule with IDispatcher, and tour the live ECommerce .NET Aspire topology.
tags: 'course, microservices, monolith, modular-monolith, architecture, aspire, whizbang'
tutorialTrack: Microservices Architecture Course
tutorialStep: 1
totalSteps: 18
prevTutorial: learn/course/course-overview
prevTitle: "Course Overview"
nextTutorial: learn/course/module-02-domain-boundaries-event-storming
nextTitle: "Module 02: Domain Boundaries & Event Storming"
codeReferences:
  - samples/ECommerce/ECommerce.AppHost/Program.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/Transports/InProcessTransport.cs
testReferences:
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Examples/GettingStartedTutorialTests.cs
  - tests/Whizbang.Testing.Component.Tests/MultiService/MultiServiceHarnessTests.cs
---

# Module 01: Why Microservices (and When NOT to Use Them)

<wb-video id="planned:module-01" track="Microservices Course" duration="~14 min" title="Module 01: Why Microservices (and When NOT to Use Them)"></wb-video>

Every distributed call trades compile-time certainty for network latency, partial failure, eventual consistency, and operational overhead. Before splitting one deployable process into ten services, engineers must prove why a **well-structured Modular Monolith** is no longer sufficient.

> [!NOTE]
> **Course vs Progressive Tutorials**: If you want hands-on coding exercises starting with a single-process Mediator, walk through [Tutorial 01: The In-Process Mediator](../tutorials/01-in-process-mediator.md) first, then return here for the architectural trade-offs.

## Lesson 1: Monolith Pain vs Distributed Systems Tax

A **Big Ball of Mud** fails because of missing module boundaries, not because everything runs inside one process. Moving tangled calls across HTTP or message brokers creates a **Distributed Monolith**: all the tight coupling of the monolith combined with network hops, serialization drift, and multi-service outage blast radii.

| Architectural Choice | Latency & Reliability | Schema & Refactoring | Deployment Autonomy | Operational Cost |
|---|---|---|---|---|
| **Unstructured Monolith** | Microseconds (in-memory) | Cross-module foreign keys creep in | Whole-app deploy train | Low (1 binary, 1 DB) |
| **Modular Monolith (W!)** | Microseconds via `IDispatcher` | Explicit commands/events + module schemas | Cohesive release unit | Low (1 process, strict internal contracts) |
| **Event-Driven Microservices** | Milliseconds + async eventual consistency | Independent databases + contract versioning | Independent per-service deploy | High (brokers, OTel, CI/CD, partition leases) |

## Lesson 2: The Modular Monolith First Rule with Whizbang

Whizbang keeps module boundaries explicit inside one binary using [`IDispatcher`](../../fundamentals/dispatcher/dispatcher.md) and [`IReceptor`](../../fundamentals/receptors/receptors.md) before you ever pay for RabbitMQ or Azure Service Bus {verified: GettingStartedTutorialTests.Tutorial01_InProcessMediator_ReturnsTypedResultWithoutBrokerAsync}:

<wb-animated-diagram preset="mediator-in-process"></wb-animated-diagram>

Because callers send typed `ICommand` / `IEvent` messages rather than injecting concrete services across modules, extracting a domain into its own host later requires changing transport configuration rather than business logic ([Dispatcher](../../fundamentals/dispatcher/dispatcher.md), [Dispatch Patterns](../../fundamentals/dispatcher/dispatch-patterns.md)) {verified: MultiServiceHarnessTests.ServiceTransport_DelegatesEveryNonReceiveOperationToTheSharedWireAsync}.

```csharp{title="In-process modular dispatch before extraction" description="Dispatches a cross-module command in memory while keeping contract boundaries identical to distributed messaging." framework="NET10" category="Microservices Course" difficulty="BEGINNER" tags=["modular-monolith", "dispatcher"] tests=["GettingStartedTutorialTests.Tutorial01_InProcessMediator_ReturnsTypedResultWithoutBrokerAsync"]}
public sealed record PlaceOrder(Guid OrderId, string Sku, int Quantity) : ICommand;
public sealed record OrderPlaced(Guid OrderId, string Sku, int Quantity);

// Calling module depends only on IDispatcher + contracts, never internal services:
OrderPlaced receipt = await dispatcher.LocalInvokeAsync<OrderPlaced>(
    new PlaceOrder(orderId, "SKU-101", 2),
    cancellationToken);
```

> [!TIP]
> **Feature Placeholder ([`whizbang-lib/whizbang#3232`](https://github.com/whizbang-lib/whizbang/issues/3232))**: A dedicated zero-infrastructure `AddWhizbangMediator()` preset and standalone `samples/GettingStarted` projects are tracked on the Release 1.0 roadmap so teams can start with zero database or broker dependencies on Day 1.

## Lesson 3: Touring the Live ECommerce Reference Topology

Throughout this course we inspect the multi-service [ECommerce Reference Application](../tutorial/tutorial-overview.md) orchestrated with **.NET Aspire** (`samples/ECommerce/ECommerce.AppHost/Program.cs`), splitting domain ownership into:

- **Orders & Payments**: write-heavy transactional streams (`wh_event_store`, `wh_outbox`)
- **Inventory & Shipping**: asynchronous event consumers (`wh_inbox` + per-stream workers)
- **Analytics & BFF**: materialized read perspectives (`IPerspectiveFor`) + SignalR real-time push

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Why teams jump to microservices too early and build a Distributed Monolith.
2. **Slide 2 (03:30)**: Comparing team scaling, independent release cadence, and failure isolation as the real split triggers.
3. **Slide 3 (07:30)**: Live code walkthrough showing how `IDispatcher` enforces module isolation inside one binary first.
4. **Slide 4 (11:00)**: Previewing the `.NET Aspire` ECommerce solution we evolve across Modules 2 through 18.

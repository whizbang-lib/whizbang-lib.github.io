---
title: "Module 11: Testing Microservices at Every Pyramid Layer"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 12
description: >-
  Replace brittle mock-heavy suites with fast TUnit domain tests, MultiServiceHarness
  component orchestration, chaos fault injection, deterministic synchronization, and Testcontainers.
tags: 'course, testing, tunit, multi-service-harness, chaos, testcontainers, aspire'
tutorialTrack: Microservices Architecture Course
tutorialStep: 11
totalSteps: 18
prevTutorial: learn/course/module-10-contracts-type-identity-evolution
prevTitle: "Module 10: Contracts, Type Identity & Schema Evolution"
nextTutorial: learn/course/module-12-distributed-observability-tracing
nextTitle: "Module 12: Distributed Observability, Tracing & Alerting"
codeReferences:
  - src/Whizbang.Testing/MultiService/MultiServiceHarness.cs
  - src/Whizbang.Core/Messaging/ChaosInjectorInvoker.cs
testReferences:
  - tests/Whizbang.Testing.Component.Tests/MultiService/MultiServiceHarnessTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/ChaosInjectorInvokerTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Examples/GettingStartedTutorialTests.cs
---

# Module 11: Testing Microservices at Every Pyramid Layer

<wb-video id="planned:module-11" track="Microservices Course" duration="~17 min" title="Module 11: Testing Microservices at Every Pyramid Layer"></wb-video>

Traditional microservices testing often swings between two extremes: fragile unit tests mocking 12 repositories (that still fail in production) or slow shared staging environments where teams wait hours to test one change.

## Lesson 1: The Cloud-Native Testing Pyramid

| Layer | What It Proves | Speed & Determinism | Whizbang Tools |
|---|---|---|---|
| **1. Pure Domain Unit** | Business invariants, refusals, perspective fold math | Sub-millisecond, zero IO | TUnit + pure `Apply` / `IReceptor` {verified: GettingStartedTutorialTests.Tutorial02_ValidCommand_CascadesLocalEventAndEmptyCartRefusesAsync} |
| **2. Component Multi-Host** | Multi-service topology, outbox/inbox hops, network drops | Milliseconds, deterministic (`IReceptorFiringObserver`) | [`MultiServiceHarness`](../../operations/testing/multi-service-harness.md) + [`ChaosInjector`](../../operations/testing/chaos-injection.md) |
| **3. Contract & Schema** | Backward/forward compatibility across independent builds | Fast CI gate | `PinnedId`, Upcaster pipelines, CDCT ([`#3230`](https://github.com/whizbang-lib/whizbang/issues/3230)) |
| **4. Ephemeral Container Integration** | Real Postgres SQL, Npgsql, RabbitMQ / ASB emulator | Seconds per fixture | .NET Aspire + Testcontainers |

## Lesson 2: Zero-`Task.Delay` Multi-Service Component Testing

Never sleep in async tests (`await Task.Delay(500)`) hoping background workers finish:

- **[`MultiServiceHarness`](../../operations/testing/multi-service-harness.md)** boots real service dependency-injection graphs connected over `InMemoryWireTransport` and lets you inspect or suppress deliveries selectively (`SuppressDeliveries`) {verified: MultiServiceHarnessTests.ServiceTransport_DelegatesEveryNonReceiveOperationToTheSharedWireAsync}.
- **[`Lifecycle Synchronization`](../../operations/testing/lifecycle-synchronization.md)** & [`IReceptorFiringObserver`](../../operations/testing/receptor-firing-observer.md) await exact completion signals deterministically without wall-clock races.
- **[`Chaos Injection`](../../operations/testing/chaos-injection.md)** exercises faults safely under test configuration while staying inactive by default in production {verified: ChaosInjectorInvokerTests.IsActive_FlagOff_NoInjector_FalseAsync}.

```csharp{title="Simulating a dropped cross-service delivery deterministically" description="Tests partial partition drops across two real Whizbang services without spinning up external brokers." framework="NET10" category="Microservices Course" difficulty="INTERMEDIATE" tags=["testing", "multi-service-harness", "chaos"] tests=["MultiServiceHarnessTests.SuppressDeliveries_DropsTheNamedServicesDeliveries_ButNotItsPublishesAsync"]}
harness.SuppressDeliveries("ShippingService");
// ShippingService still publishes outbound events, but inbound deliveries drop,
// proving idempotent retry and outage tolerance in pure in-memory execution.
```

> [!NOTE]
> **Feature Placeholder ([`whizbang-lib/whizbang#3230`](https://github.com/whizbang-lib/whizbang/issues/3230))**: Dedicated **Consumer-Driven Contract Testing (CDCT)** helpers for verifying independent service contract snapshots side-by-side in CI are tracked in Issue #3230 for Release 1.0.

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Why mock-heavy unit tests and shared manual QA environments both fail distributed teams.
2. **Slide 2 (04:30)**: Walking up the 4-layer testing pyramid using TUnit cleanly at each boundary.
3. **Slide 3 (09:00)**: Running `MultiServiceHarness` + `SuppressDeliveries` + `ChaosInjector` with zero `Task.Delay` flakiness.
4. **Slide 4 (13:30)**: Wiring PostgreSQL and broker Testcontainers cleanly via `.NET Aspire`.

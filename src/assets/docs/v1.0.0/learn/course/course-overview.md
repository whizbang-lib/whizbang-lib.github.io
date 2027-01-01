---
title: Microservices Architecture & Patterns Course
pageType: overview
version: 1.0.0
category: Microservices Patterns Course
order: 1
description: >-
  An 18-module architecture and implementation curriculum teaching modern distributed
  systems, Domain-Driven Design, resilience, observability, and cloud-native .NET 10
  with Whizbang.
tags: 'course, microservices, architecture, ddd, event-driven, cqrs, whizbang, videos'
codeReferences:
  - samples/ECommerce/ECommerce.AppHost/Program.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
testReferences:
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Examples/GettingStartedTutorialTests.cs
---

# Microservices Architecture & Patterns Course

<wb-video id="planned:course-overview" track="Microservices Course" duration="Overview" title="Course Introduction: Modern Microservices Architecture with Whizbang"></wb-video>

This 18-module curriculum teaches microservices from first principles (knowing when to stay in-process, how to find bounded contexts with Event Storming, and how to evolve cleanly to durable event-driven distributed services in .NET 10 and .NET Aspire).

Every module pairs conceptual visuals with runnable code and highlights explicit feature placeholders tracked in the Whizbang Release 1.0 roadmap where library ergonomics continue to expand.

## Phase I: Foundations & Domain Boundaries (Modules 1-3)

| Module | Title | Key Patterns & Modern Corrections | Linked Issue / Placeholder |
|---|---|---|---|
| **01** | [Why Microservices (and When NOT to Use Them)](module-01-why-microservices.md) | Monolith complexity vs distributed tax, Modular Monolith first via `LocalInvokeAsync` & `InProcessTransport` | `whizbang-lib/whizbang#3232` |
| **02** | [Domain Boundaries & Event Storming](module-02-domain-boundaries-event-storming.md) | Events, commands, policies (Receptors), read models (Perspectives), `[StreamId]`, context mapping | - |
| **03** | [Communication Styles, Outbox, Inbox & Sagas](module-03-communication-outbox-sagas.md) | Atomic `wh_outbox` + `wh_inbox`, Sagas trade Isolation (not Atomicity), Choreography vs Orchestration | `whizbang-lib/whizbang#3226` |

## Phase II: APIs, Edge Gateways & Async Flows (Modules 4-7)

| Module | Title | Key Patterns & Modern Corrections | Linked Issue / Placeholder |
|---|---|---|---|
| **04** | [Async Messaging & REST API Semantics](module-04-async-rest-semantics.md) | `202 Accepted` long-running commands, idempotent `PUT`, RFC 9457 `ProblemDetails`, envelope hops | - |
| **05** | [Service Composition & Data Join Anti-Patterns](module-05-service-composition-anti-patterns.md) | Eliminating HTTP fan-out storms with local Perspectives (`IPerspectiveFor`), gRPC & composition fallbacks | `whizbang-lib/whizbang#3228` |
| **06** | [Building Asynchronous Event-Driven Workflows](module-06-async-event-driven-workflows.md) | Durable `ClaimWorker`, FIFO per-stream drain, `PerspectiveRewind`, temporal schedules & deadlines | `whizbang-lib/whizbang#3226` |
| **07** | [Edge Gateways, BFF & Real-Time Push UX](module-07-edge-gateways-bff-realtime.md) | YARP Gateway + OIDC BFF + materialized BFF Perspectives + SignalR push over eventual consistency | `whizbang-lib/whizbang#3228` |

## Phase III: Data, Resilience & Contracts (Modules 8-13)

| Module | Title | Key Patterns & Modern Corrections | Linked Issue / Placeholder |
|---|---|---|---|
| **08** | [Data Ownership, Storage Reclamation & CDC](module-08-data-ownership-cdc.md) | Database/schema isolation, hybrid JSONB + `[PhysicalField]`, compaction, Outbox vs CDC, GDPR G1 | `whizbang-lib/whizbang#1493`–`1499` |
| **09** | [Fault Tolerance, Backpressure & Bulkheads](module-09-fault-tolerance-backpressure.md) | Exponential backoff + jitter, `CircuitBreaker<TResult>`, `StreamRateLimiter`, `DatabaseAvailabilityMiddleware`, push DLQ | `whizbang-lib/whizbang#3231` |
| **10** | [Contracts, Type Identity & Schema Evolution](module-10-contracts-type-identity-evolution.md) | `[PinnedId]`, `PinnedTypeLedger`, `IEventUpcaster`, Tolerant Reader, AsyncAPI 3.0 & CDCT testing | `whizbang-lib/whizbang#3229`, `#3230` |
| **11** | [Testing Microservices at Every Pyramid Layer](module-11-testing-microservices-pyramid.md) | TUnit unit tests, `MultiServiceHarness`, `WireFaultInjection`, `ChaosInjector`, Aspire Testcontainers | `whizbang-lib/whizbang#3230` |
| **12** | [Distributed Observability, Tracing & Alerting](module-12-distributed-observability-tracing.md) | 12-Factor JSON stdout + OTel (`WhizbangActivitySource`, `[WhizbangTrace]`, `WhizbangMeters`), Aspire & Grafana | - |
| **13** | [Analytical Reporting, Caching & Lakehouse ELT](module-13-analytics-caching-lakehouse.md) | Dedicated Analytics Perspectives, `ICacheService` + Redis invalidation, Parquet/Iceberg Lakehouse ELT | `whizbang-lib/whizbang#3227`, `#3233` |

## Phase IV: Delivery, Ops & Scale (Modules 14-18)

| Module | Title | Key Patterns & Modern Corrections | Linked Issue / Placeholder |
|---|---|---|---|
| **14** | [Repository Strategy, CI/CD & GitOps](module-14-repo-strategy-cicd-gitops.md) | Trunk-based dev, immutable OCI containers, CI coverage & Sonar gates, Flux/ArgoCD GitOps | - |
| **15** | [Blue-Green, Canary & Zero-Downtime Upgrades](module-15-zero-downtime-blue-green-canary.md) | Expand-and-Contract DB migrations, `[StoredForm]`, rolling upgrade rule negotiation, standby handshake | - |
| **16** | [Containers, Aspire Orchestration & 12-Factor Config](module-16-containers-aspire-12factor-config.md) | Externalized configuration (never baked into container images), Key Vault, `ConfigurationManifest`, Aspire | - |
| **17** | [Kubernetes Probes, Autoscaling & Partitions](module-17-kubernetes-probes-autoscaling-partitions.md) | `/alive` vs `/health` (`WhizbangManagedHealthCheck`), KEDA queue scaling, stream partition rebalancing | - |
| **18** | [SLIs, SLOs, Metrics & Engineering Governance](module-18-slis-slos-metrics-governance.md) | Golden signals percentiles (`p50`/`p95`/`p99`), error budgets, outbox lag SLIs, ADRs & service catalogs | - |

> [!TIP]
> New to Whizbang or distributed systems? Start with [Tutorial 01: The In-Process Mediator](../tutorials/01-in-process-mediator.md) first and work sequentially toward microservices!

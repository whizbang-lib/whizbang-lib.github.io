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
| **01** | Why Microservices (and When NOT to Use Them) | Monolith complexity vs distributed tax, Modular Monolith first via `LocalInvokeAsync` & `InProcessTransport` | `whizbang-lib/whizbang#3232` |
| **02** | Domain Boundaries & Event Storming | Events, commands, policies (Receptors), read models (Perspectives), `[StreamId]`, context mapping | - |
| **03** | Communication Styles, Outbox, Inbox & Sagas | Atomic `wh_outbox` + `wh_inbox`, Sagas trade Isolation (not Atomicity), Choreography vs Orchestration | `whizbang-lib/whizbang#3226` |

## Phase II: APIs, Edge Gateways & Async Flows (Modules 4-7)

| Module | Title | Key Patterns & Modern Corrections | Linked Issue / Placeholder |
|---|---|---|---|
| **04** | Async Messaging & REST API Semantics | `202 Accepted` long-running commands, idempotent `PUT`, RFC 9457 `ProblemDetails`, envelope hops | - |
| **05** | Service Composition & Data Join Anti-Patterns | Eliminating HTTP fan-out storms with local Perspectives (`IPerspectiveFor`), gRPC & composition fallbacks | `whizbang-lib/whizbang#3228` |
| **06** | Building Asynchronous Event-Driven Workflows | Durable `ClaimWorker`, FIFO per-stream drain, `PerspectiveRewind`, temporal schedules & deadlines | `whizbang-lib/whizbang#3226` |
| **07** | Edge Gateways, BFF & Real-Time Push UX | YARP Gateway + OIDC BFF + materialized BFF Perspectives + SignalR push over eventual consistency | `whizbang-lib/whizbang#3228` |

## Phase III: Data, Resilience & Contracts (Modules 8-13)

| Module | Title | Key Patterns & Modern Corrections | Linked Issue / Placeholder |
|---|---|---|---|
| **08** | Data Ownership, Storage Reclamation & CDC | Database/schema isolation, hybrid JSONB + `[PhysicalField]`, compaction, Outbox vs CDC, GDPR G1 | `whizbang-lib/whizbang#1493`–`1499` |
| **09** | Fault Tolerance, Backpressure & Bulkheads | Exponential backoff + jitter, `CircuitBreaker<TResult>`, `StreamRateLimiter`, `DatabaseAvailabilityMiddleware`, push DLQ | `whizbang-lib/whizbang#3231` |
| **10** | Contracts, Type Identity & Schema Evolution | `[PinnedId]`, `PinnedTypeLedger`, `IEventUpcaster`, Tolerant Reader, AsyncAPI 3.0 & CDCT testing | `whizbang-lib/whizbang#3229`, `#3230` |
| **11** | Testing Microservices at Every Pyramid Layer | TUnit unit tests, `MultiServiceHarness`, `WireFaultInjection`, `ChaosInjector`, Aspire Testcontainers | `whizbang-lib/whizbang#3230` |
| **12** | Distributed Observability, Tracing & Alerting | 12-Factor JSON stdout + OTel (`WhizbangActivitySource`, `[WhizbangTrace]`, `WhizbangMeters`), Aspire & Grafana | - |
| **13** | Analytical Reporting, Caching & Lakehouse ELT | Dedicated Analytics Perspectives, `ICacheService` + Redis invalidation, Parquet/Iceberg Lakehouse ELT | `whizbang-lib/whizbang#3227`, `#3233` |

## Phase IV: Delivery, Ops & Scale (Modules 14-18)

| Module | Title | Key Patterns & Modern Corrections | Linked Issue / Placeholder |
|---|---|---|---|
| **14** | Repository Strategy, CI/CD & GitOps | Trunk-based dev, immutable OCI containers, CI coverage & Sonar gates, Flux/ArgoCD GitOps | - |
| **15** | Blue-Green, Canary & Zero-Downtime Upgrades | Expand-and-Contract DB migrations, `[StoredForm]`, rolling upgrade rule negotiation, standby handshake | - |
| **16** | Containers, Aspire Orchestration & 12-Factor Config | Externalized configuration (never baked into container images), Key Vault, `ConfigurationManifest`, Aspire | - |
| **17** | Kubernetes Probes, Autoscaling & Partitions | `/alive` vs `/health` (`WhizbangManagedHealthCheck`), KEDA queue scaling, stream partition rebalancing | - |
| **18** | SLIs, SLOs, Metrics & Engineering Governance | Golden signals percentiles (`p50`/`p95`/`p99`), error budgets, outbox lag SLIs, ADRs & service catalogs | - |

> [!TIP]
> New to Whizbang or distributed systems? Start with [Tutorial 01: The In-Process Mediator](../tutorials/01-in-process-mediator.md) first and work sequentially toward microservices!

---
title: "Module 17: Kubernetes Probes, Autoscaling & Partitions"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 18
description: >-
  Separate Kubernetes /alive liveness from /health readiness probes safely using WhizbangManagedHealthCheck,
  drain stream leases gracefully on scale-down, and autoscale consumers by queue depth with KEDA.
tags: 'course, kubernetes, health-checks, readiness, autoscaling, keda, partitions, leases'
tutorialTrack: Microservices Architecture Course
tutorialStep: 17
totalSteps: 18
prevTutorial: learn/course/module-16-containers-aspire-12factor-config
prevTitle: "Module 16: Containers, Aspire Orchestration & 12-Factor Config"
nextTutorial: learn/course/module-18-slis-slos-metrics-governance
nextTitle: "Module 18: SLIs, SLOs, Metrics & Engineering Governance"
codeReferences:
  - src/Whizbang.Hosting.AspNet/WhizbangManagedHealthCheck.cs
  - src/Whizbang.Core/Startup/SchemaReadyGatedService.cs
  - src/Whizbang.Core/Workers/LeaseHandle.cs
testReferences:
  - tests/Whizbang.Hosting.AspNet.Tests/WhizbangManagedHealthCheckTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/LeaseHandleTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/PartitionHandoverWorkerTests.cs
---

# Module 17: Kubernetes Probes, Autoscaling & Partitions

<wb-video id="planned:module-17" track="Microservices Course" duration="~16 min" title="Module 17: Kubernetes Probes, Autoscaling & Partitions"></wb-video>

Orchestrators like Kubernetes amplify either resilience or outage severity depending on how probes, shutdown signals, and partition leases are configured.

> [!CAUTION]
> **Fixing the Classic Kubernetes Health-Probe Bug**: Never have `/alive` (**Liveness**) fail because Postgres, RabbitMQ, or another microservice is slow or restarting. Restarting every pod simultaneously creates a **fleet-wide CrashLoopBackOff outage** while dependencies try to recover!

## Lesson 1: Separating Liveness (`/alive`), Readiness (`/health`), and Startup Gates

| Probe Endpoint | Question Answered | Dependency Checks Allowed? | Action on Failure | Whizbang Behavior |
|---|---|---|---|---|
| **Liveness (`/alive`)** | Is this OS process wedged/deadlocked? | **Never check external DB/brokers** | Kill & restart pod | Stays `Healthy` even while dependencies fault {verified: WhizbangManagedHealthCheckTests.Liveness_Faulted_StaysHealthyAsync} |
| **Readiness (`/health`)** | Should ingress route live traffic here? | **Yes** (schema gate, transport warmup) | Remove pod from LoadBalancer (`Degraded` serves safely during migrations) | Reports `Degraded` cleanly during online migrations {verified: WhizbangManagedHealthCheckTests.Readiness_MigratingUnderLenient_IsDegradedButServingAsync} |
| **Startup Gate (`ISchemaReadyGate`)** | Has initial schema migration completed? | Schema ledger check | Hold readiness cleanly before accepting requests | Guards workers until tables/functions exist ([Health Checks](../../operations/infrastructure/health-checks.md)) |

<wb-animated-diagram preset="production-readiness"></wb-animated-diagram>

## Lesson 2: Graceful Shutdown, Lease Renewal & Partition Rebalancing

When pods scale down cleanly (`SIGTERM`):

1. Stop pulling fresh inbox/outbox work immediately.
2. Allow active handlers to complete cleanly before [`LeaseHandle`](../../fundamentals/workers/instance-liveness.md) expiration deadlines cancel tokens {verified: LeaseHandleTests.Token_BeforeDeadline_NotCanceledAsync}.
3. Hand partition leases off cleanly via `PartitionHandoverWorker` so surviving replicas resume work without idle stalls ([Partition Assignment](../../fundamentals/work-coordinator/partition-assignment.md)) {verified: PartitionHandoverWorkerTests.NothingHandingOver_AcknowledgesNothingAsync}.

## Lesson 3: Queue-Depth Autoscaling Beyond CPU Metrics (KEDA)

Worker pods waiting on network I/O (`Postgres`, HTTP, message brokers) often saturate at `20%` CPU while outbox lag grows cleanly into the thousands. Autoscale replicas with **KEDA** triggered by `wh_outbox` backlog depth or broker queue length ([Scaling](../../operations/deployment/scaling.md)) rather than CPU percentage alone.

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Replaying a cluster-wide CrashLoopBackOff outage caused by leaky `/alive` database checks.
2. **Slide 2 (04:30)**: Inspecting `/alive` vs `/health` (`WhizbangManagedHealthCheck`) and `ISchemaReadyGate`.
3. **Slide 3 (09:30)**: Draining active leases and partition handovers cleanly on `SIGTERM`.
4. **Slide 4 (13:00)**: Scaling worker fleets with KEDA queue depth and outbox backlog triggers.

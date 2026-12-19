---
title: "Tutorial 8: Production Readiness: Health, Resilience & OTel"
pageType: tutorial
version: 1.0.0
category: Getting Started Tutorials
order: 8
description: >-
  Prepare services for production with non-blocking startup migrations, separated liveness
  and readiness health checks, circuit breakers, rate limiters, and OpenTelemetry traces.
tags: 'tutorial, production, health-checks, circuit-breaker, opentelemetry, aspire, getting-started'
tutorialTrack: Progressive Getting Started
tutorialStep: 8
totalSteps: 8
prevTutorial: learn/tutorials/07-bff-and-signalr
prevTitle: "Tutorial 7: Real-Time UI Without Polling (BFF & SignalR)"
nextTutorial: learn/course/course-overview
nextTitle: "Continue to Full 18-Module Microservices Course"
codeReferences:
  - src/Whizbang.Hosting.AspNet/HealthChecks/WhizbangManagedHealthCheck.cs
  - src/Whizbang.Core/Resilience/CircuitBreaker.cs
  - src/Whizbang.Core/Tracing/WhizbangTraceAttribute.cs
testReferences:
  - tests/Whizbang.Hosting.AspNet.Tests/WhizbangManagedHealthCheckTests.cs
  - tests/Whizbang.Hosting.AspNet.Tests/WhizbangManagedHealthCheckExtensionsTests.cs
  - tests/Whizbang.Core.Tests/Resilience/CircuitBreakerTests.cs
---

# Tutorial 8: Production Readiness: Health, Resilience & OTel

<wb-video id="planned:tutorial-08" track="Getting Started" duration="~12 min" title="Shipping Event-Driven .NET Services Safely to Production"></wb-video>

The final step before production is separating **process health** from **dependency health**, bounding failures cleanly with resilience primitives, and giving operators end-to-end distributed traces across outbox, broker, and inbox boundaries.

<wb-animated-diagram preset="production-readiness"></wb-animated-diagram>

```mermaid{caption="Liveness (/alive) stays healthy even if downstream resources fault so Kubernetes does not crash-loop pods, while Readiness (/health) accurately reflects startup migrations and dependency state." tests=["WhizbangManagedHealthCheckTests.Liveness_Faulted_StaysHealthyAsync", "WhizbangManagedHealthCheckTests.Readiness_Faulted_IsUnhealthyAsync", "WhizbangManagedHealthCheckTests.Readiness_MigratingUnderLenient_IsDegradedButServingAsync"]}
flowchart LR
    Boot["Startup Pipeline"] --> Live["/alive -> Always Healthy (No DB/HTTP Deps)"]
    Boot --> Ready["/health -> Tracks Schema + Transport Readiness"]
    Ready -->|Faulted| Unhealthy["503 Remove from Load Balancer"]
```

## Step 1: Separate Liveness (`/alive`) from Readiness (`/health`)

Never wire database or downstream HTTP checks onto a liveness probe — transient outages would trigger cascading pod restarts across your entire cluster. Whizbang's managed health checks isolate both probes out of the box {verified: WhizbangManagedHealthCheckTests.Liveness_Faulted_StaysHealthyAsync, WhizbangManagedHealthCheckTests.Readiness_Faulted_IsUnhealthyAsync}.

```csharp{title="Register separated liveness and readiness health probes" description="Configures AddWhizbangManagedHealthChecks so liveness avoids dependency crash loops while readiness gates traffic safely." framework="NET10" category="Getting Started" difficulty="INTERMEDIATE" tags=["health-checks", "kubernetes", "operations"] tests=["WhizbangManagedHealthCheckExtensionsTests.AddWhizbangManagedHealthChecks_RegistersLivenessAndReadinessAsync"]}
builder.Services.AddHealthChecks()
  .AddWhizbangManagedHealthChecks();

app.MapHealthChecks("/alive", new HealthCheckOptions {
  Predicate = r => r.Tags.Contains("live")
});
app.MapHealthChecks("/health", new HealthCheckOptions {
  Predicate = r => r.Tags.Contains("ready")
});
```

## Step 2: Guard External Dependencies & Enable OpenTelemetry Tracing

- Wrap unreliable downstream operations with [`CircuitBreaker<TResult>`](../../resilience/circuit-breaker.md) so sustained failures return safe fallbacks instead of holding thread pools.
- Bound per-stream external backpressure with [`StreamRateLimiter`](../../resilience/stream-rate-limiter.md).
- Mark critical handlers or messages with [`[WhizbangTrace]`](../../operations/observability/tracing.md#explicit-tracing-with-whizbangtrace) and export `Whizbang.Tracing` + OTel meters to .NET Aspire, Jaeger, or Grafana.

## Graduation: Where To Go Next

You have progressed from an in-process Mediator (`LocalInvokeAsync`) all the way to resilient, observable microservices! Continue your mastery with:

- **[18-Module Microservices Architecture & Patterns Course](../course/course-overview.md)**: Deep dives into Event Storming, Sagas, Contracts/Schema Evolution, Lakehouse ELT, CI/CD, and SRE governance.
- **[ECommerce Reference Architecture](../tutorial/tutorial-overview.md)**: A full 7-service Aspire solution demonstrating these patterns working together.

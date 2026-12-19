---
title: "Module 09: Fault Tolerance, Backpressure & Bulkheads"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 10
description: >-
  Prevent cascading retry storms with exponential backoff and full jitter, enforce per-stream
  bulkheads with StreamRateLimiter, trip fast via CircuitBreaker, and recover dead-lettered work.
tags: 'course, resilience, circuit-breaker, bulkhead, rate-limiter, jitter, dlq, backpressure'
tutorialTrack: Microservices Architecture Course
tutorialStep: 9
totalSteps: 18
prevTutorial: learn/course/module-08-data-ownership-cdc
prevTitle: "Module 08: Data Ownership, Storage Reclamation & CDC"
nextTutorial: learn/course/module-10-contracts-type-identity-evolution
nextTitle: "Module 10: Contracts, Type Identity & Schema Evolution"
codeReferences:
  - src/Whizbang.Core/Resilience/CircuitBreaker.cs
  - src/Whizbang.Core/Resilience/StreamRateLimiter.cs
  - src/Whizbang.Hosting.AspNet/DatabaseAvailabilityMiddleware.cs
testReferences:
  - tests/Whizbang.Core.Tests/Resilience/CircuitBreakerTests.cs
  - tests/Whizbang.Core.Component.Tests/Resilience/StreamRateLimiterTests.cs
  - tests/Whizbang.Core.Tests/DataProtection/ProtectedPayloadLeasesTests.cs
---

# Module 09: Fault Tolerance, Backpressure & Bulkheads

<wb-video id="planned:module-09" track="Microservices Course" duration="~17 min" title="Module 09: Fault Tolerance, Backpressure & Bulkheads"></wb-video>

In a distributed system, failure is rarely isolated or total. Most outages begin as slow latency spikes: downstream dependencies stall for 20 seconds, caller thread pools saturate, naive immediate retries double traffic, and the whole platform enters a self-inflicted **retry storm**.

## Lesson 1: Why Naive Retries Cause Thundering Herds

Always pair transient retries with **Exponential Backoff + Equal or Full Jitter**:

- **Fixed-interval retry trap**: Every failed caller retries at exact seconds `1s, 2s, 4s`, synchronizing herd spikes directly onto a recovering service.
- **Full Jitter**: Randomizes sleep between `[0, min(cap, base * 2^attempt)]`, flattening recovery waves cleanly across pods.
- **Idempotency Prerequisite**: Never enable automatic retries unless the target endpoint or `wh_inbox` consumer tolerates duplicate delivery ([Idempotency Patterns](../../messaging/idempotency-patterns.md)).

## Lesson 2: Bulkheads, Stream Rate Limiting & Circuit Breakers

| Pattern | Failure Mode Mitigated | Whizbang Primitive | Verified Behavior |
|---|---|---|---|
| **Circuit Breaker** | Failing dependency dragging callers down while degraded | `CircuitBreaker<TResult>` | Opens after failure threshold; fails fast without queueing {verified: CircuitBreakerTests.ExecuteAsync_FailuresReachThreshold_OpensCircuitAsync} |
| **Per-Stream Bulkhead / Limiter** | One chatty tenant starving other customers' worker capacity | `StreamRateLimiter` | Allows bursts under threshold while throttling runaway streams {verified: StreamRateLimiterTests.TryAcquire_BelowThreshold_ReturnsTrueAsync} |
| **Database Availability Gate** | Returning confusing `500` stacks during transient DB failover | `DatabaseAvailabilityMiddleware` | Translates outage cleanly while workers pause claim loops ([Transient DB Failures](../../fundamentals/workers/transient-database-failures.md)) |

<wb-animated-diagram preset="per-stream-workers"></wb-animated-diagram>

```csharp{title="Protecting a downstream dependency with CircuitBreaker and StreamRateLimiter" description="Combines per-stream rate limits with fast-failing circuit breakers to stop cascading exhaustion." framework="NET10" category="Microservices Course" difficulty="INTERMEDIATE" tags=["resilience", "circuit-breaker", "bulkhead"] tests=["CircuitBreakerTests.ExecuteAsync_FailuresReachThreshold_OpensCircuitAsync", "StreamRateLimiterTests.TryAcquire_BelowThreshold_ReturnsTrueAsync"]}
if (!rateLimiter.TryAcquire(command.StreamId)) {
  throw new InvalidOperationException($"Rate limit exceeded for stream {command.StreamId}");
}

PaymentResult result = await breaker.ExecuteAsync(
    ct => paymentGateway.ChargeAsync(command, ct),
    cancellationToken);
```

## Lesson 3: Backpressure, Leases & Push Dead-Letter Recovery

When poison payloads exhaust retry budgets, route them cleanly out of hot partitions via [Transport Recovery](../../operations/dead-letter-queue/transport-recovery.md) and lease guards {verified: ProtectedPayloadLeasesTests.From_AServiceWithLeasesRegistered_GetsThem_AndOneWithNone_GetsTheRefusingLeasesAsync}.

> [!NOTE]
> **Feature Placeholders on Release 1.0 Roadmap**:
> - **[`whizbang-lib/whizbang#3231`](https://github.com/whizbang-lib/whizbang/issues/3231)**: Direct push dead-letter subscriptions (`SubscribeToDeadLetterAsync`) on Azure Service Bus `$DeadLetterQueue` and RabbitMQ DLX/DLQ bindings to eliminate polling lag.
> - **[`whizbang-lib/whizbang#3228`](https://github.com/whizbang-lib/whizbang/issues/3228)**: Unified `Microsoft.Extensions.Http.Resilience` / Polly outbound client wrappers paired cleanly with `CircuitBreaker<TResult>`.

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Visualizing a cascading retry storm and thread-pool starvation incident.
2. **Slide 2 (04:30)**: Exponential backoff + full jitter math vs fixed retry timers.
3. **Slide 3 (09:30)**: Isolating noisy tenants and unhealthy downstream endpoints with `StreamRateLimiter` and `CircuitBreaker<TResult>`.
4. **Slide 4 (13:30)**: Quarantining poison messages safely into dead-letter queues and replaying after fixes ([Canary Recovery](../../operations/dead-letter-queue/canary-recovery.md)).

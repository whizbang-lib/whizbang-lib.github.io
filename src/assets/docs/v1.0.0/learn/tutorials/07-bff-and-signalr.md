---
title: "Tutorial 7: Real-Time UI Without Polling (BFF & SignalR)"
pageType: tutorial
version: 1.0.0
category: Getting Started Tutorials
order: 7
description: >-
  Deliver responsive user interfaces over eventually consistent architectures by combining
  materialized BFF Perspectives, generated REST/GraphQL Lenses, and SignalR push hooks.
tags: 'tutorial, bff, signalr, perspectives, graphql, rest, eventual-consistency, getting-started'
tutorialTrack: Progressive Getting Started
tutorialStep: 7
totalSteps: 8
prevTutorial: learn/tutorials/06-work-queues-and-streams
prevTitle: "Tutorial 6: Work Queues, Ordering & Dead-Lettering"
nextTutorial: learn/tutorials/08-production-readiness
nextTitle: "Tutorial 8: Production Readiness: Health, Resilience & OTel"
codeReferences:
  - src/Whizbang.SignalR/NotificationHooks/SignalRNotificationExtensions.cs
  - src/Whizbang.Transports.Mutations/Attributes/CommandEndpointAttribute.cs
testReferences:
  - tests/Whizbang.SignalR.Tests/SignalRNotificationHookTests.cs
  - tests/Whizbang.SignalR.Tests/DependencyInjection/SignalRServiceCollectionExtensionsTests.cs
---

# Tutorial 7: Real-Time UI Without Polling (BFF & SignalR)

<wb-video id="planned:tutorial-07" track="Getting Started" duration="~11 min" title="Real-Time UI Over Eventual Consistency: Materialized BFF + SignalR"></wb-video>

Naive microservice tutorials often solve queries with a **Synchronous HTTP Aggregator BFF** that fans out 5–10 HTTP calls per page load, amplifying latency and failures, or ask browsers to poll every 2 seconds until an async command finishes.

With Whizbang, your BFF subscribes to domain events, maintains **local materialized query tables** via `Perspectives`, and notifies connected browsers immediately via **SignalR**.

<wb-animated-diagram preset="bff-signalr"></wb-animated-diagram>

```mermaid{caption="SignalR notification hooks resolve group templates from message properties and scope values so browsers receive targeted real-time push updates with zero polling." tests=["SignalRNotificationHookTests.TenantPlaceholder_ComesFromTheScope_NotAPayloadFieldOfTheSameNameAsync", "SignalRNotificationHookTests.SeveralPlaceholders_AreAllSubstitutedAsync"]}
flowchart LR
    Command["POST /api/orders -> 202 Accepted"] --> Async["Async Workers + Perspective Fold"]
    Async --> SignalR["SignalR Notification Hook"]
    SignalR --> Browser["Browser Group Updated"]
    Browser --> Lens["Read View via [RestLens] / GraphQL"]
```

## Step 1: Register SignalR Notification Hooks

Wire `AddWhizbangSignalR()` alongside your ASP.NET host so post-perspective events push automatically to targeted tenant, user, or stream SignalR groups {verified: SignalRServiceCollectionExtensionsTests.AddWhizbangSignalR_ReturnsSignalRServerBuilderAsync, SignalRNotificationHookTests.TenantPlaceholder_ComesFromTheScope_NotAPayloadFieldOfTheSameNameAsync}.

```csharp{title="Wire Whizbang SignalR real-time notifications" description="Registers SignalR services and binds group templates scoped safely from request security context." framework="NET10" category="Getting Started" difficulty="INTERMEDIATE" tags=["signalr", "bff", "real-time"] tests=["SignalRServiceCollectionExtensionsTests.AddWhizbangSignalR_WithConfigure_AppliesOptionsAsync"]}
builder.Services
  .AddSignalR();

builder.Services
  .AddWhizbangSignalR(options => {
    options.IncludeCorrelationMetadata = true;
  });
```

## Step 2: Expose Queries & Mutations Cleanly

- **Write edge**: Expose commands through [`CommandEndpointAttribute`](../../apis/mutations/command-endpoints.md) for fast endpoints or GraphQL mutations returning `202 Accepted` on async commands.
- **Query edge**: Expose pre-joined materialized BFF perspectives using `[RestLens]` ([REST Setup](../../apis/rest/setup.md)) or `[GraphQLLens]` ([GraphQL Authorization](../../apis/graphql/authorization.md)) so screens render from one local query instead of N downstream RPC calls.

> [!NOTE]
> Roadmap item `whizbang-lib/whizbang#3228` tracks turnkey YARP Gateway helpers and outbound HTTP fallback resilience wrappers when a BFF intentionally falls back to synchronous composition.

## What You Learned

- Materialized BFF perspectives keep UI reads fast and isolated from downstream outages.
- SignalR group notifications eliminate UI polling loops and respect multi-tenant scope boundaries automatically.
- Next, you will harden your deployment for Kubernetes, health checks, circuit breakers, and OpenTelemetry observability.

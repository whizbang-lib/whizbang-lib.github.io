---
title: "Module 07: Edge Gateways, BFF & Real-Time Push UX"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 8
description: >-
  Structure edge ingress cleanly by separating YARP reverse proxy gateways, OIDC token-handling
  BFF hosts, materialized BFF perspectives, PerspectiveSyncAwaiter, and SignalR client push.
tags: 'course, bff, yarp, gateway, oidc, signalr, eventual-consistency, perspective-sync'
tutorialTrack: Microservices Architecture Course
tutorialStep: 7
totalSteps: 18
prevTutorial: learn/course/module-06-async-event-driven-workflows
prevTitle: "Module 06: Building Asynchronous Event-Driven Workflows"
nextTutorial: learn/course/module-08-data-ownership-cdc
nextTitle: "Module 08: Data Ownership, Storage Reclamation & CDC"
codeReferences:
  - src/Whizbang.SignalR/SignalRTokenRefreshNotifier.cs
  - src/Whizbang.Core/Security/JwtClaimSet.cs
testReferences:
  - tests/Whizbang.SignalR.Tests/SignalRNotificationHookTests.cs
  - tests/Whizbang.Core.Component.Tests/Perspectives/Sync/CrossCommandPerspectiveSyncTests.cs
---

# Module 07: Edge Gateways, BFF & Real-Time Push UX

<wb-video id="planned:module-07" track="Microservices Course" duration="~15 min" title="Module 07: Edge Gateways, BFF & Real-Time Push UX"></wb-video>

Browsers and mobile apps should rarely talk directly to 15 internal microservices. Equally, naive "runtime HTTP aggregator BFFs" reintroduce fan-out latency storms (Module 05). Modern cloud-native systems pair a thin edge gateway with **Backend-for-Frontend (BFF) materialized perspectives and SignalR push**.

## Lesson 1: Direct Access vs Gateway vs Materialized BFF

| Layer | Primary Responsibility | What Belongs Here | What Stays Out |
|---|---|---|---|
| **Edge Proxy / Gateway (YARP)** | TLS termination, routing, rate limits, header hygiene | Coarse path routing & cross-cutting security headers | Domain rules & heavy response aggregation |
| **OIDC Token-Handling BFF** | Secure `HttpOnly` cookie session holding refresh/access tokens | Token refresh signaling, CSRF boundaries ([Token Refresh](../../fundamentals/security/token-refresh.md)) | Exposing raw JWT secrets to browser `localStorage` |
| **Materialized BFF Service** | Client-shaped read models + SignalR UI notifications | `IPerspectiveFor` projections + [`SignalR`](../../apis/signalr/signalr.md) hooks | Cross-service SQL joins or synchronous fan-out |

> [!NOTE]
> **Feature Placeholder ([`whizbang-lib/whizbang#3228`](https://github.com/whizbang-lib/whizbang/issues/3228))**: Dedicated YARP BFF composition helpers, `ProblemDetails` translation filters, and outbound HTTP resilience wrappers are tracked in Issue #3228 for Release 1.0.

## Lesson 2: Solving Eventual Consistency UX Without Naive Polling

When a user clicks **Place Order**, returning `202 Accepted` frees the API immediately while downstream workers finalize payment and stock. Instead of polling `GET /api/orders/{id}` every second:

<wb-animated-diagram preset="bff-signalr"></wb-animated-diagram>

1. **Await Strong Consistency When Needed**: Use [`PerspectiveSync`](../../fundamentals/perspectives/perspective-sync.md) (`CrossCommandPerspectiveSync`) when a follow-up step on the server must wait deterministically until a perspective has applied specific events {verified: CrossCommandPerspectiveSyncTests.CrossCommandSync_EReceptorWaitsForCToProcessB_CorrectOrderAsync}.
2. **Push Live Updates via SignalR**: [`Notification Hooks`](../../apis/signalr/notification-hooks.md) resolve group/user target placeholders strictly from trusted [`IScopeContext`](../../fundamentals/security/scope-propagation.md) security scope rather than spoofable payload fields {verified: SignalRNotificationHookTests.TenantPlaceholder_ComesFromTheScope_NotAPayloadFieldOfTheSameNameAsync} {verified: SignalRNotificationHookTests.SeveralPlaceholders_AreAllSubstitutedAsync}.

```csharp{title="Tenant-safe SignalR push when order state updates" description="Resolves tenant and user placeholders from security scope rather than untrusted payload data." framework="NET10" category="Microservices Course" difficulty="INTERMEDIATE" tags=["signalr", "bff", "security"] tests=["SignalRNotificationHookTests.TenantPlaceholder_ComesFromTheScope_NotAPayloadFieldOfTheSameNameAsync", "SignalRNotificationHookTests.SeveralPlaceholders_AreAllSubstitutedAsync"]}
// Configured SignalR notification route uses trusted scope claims:
// Group pattern: "tenant:{TenantId}:orders"
// Payload fields cannot override {TenantId} during group resolution.
```

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Comparing YARP gateways, cookie-backed OIDC BFFs, and runtime HTTP aggregators.
2. **Slide 2 (04:30)**: Backing mobile and SPA dashboards with materialized BFF Perspectives instead of fan-out calls.
3. **Slide 3 (09:00)**: Pushing state completion directly to clients with SignalR notification hooks and scope safety.
4. **Slide 4 (12:30)**: Using `PerspectiveSync` deterministically for read-your-own-writes flows.

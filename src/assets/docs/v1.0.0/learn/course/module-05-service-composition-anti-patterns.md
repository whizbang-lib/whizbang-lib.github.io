---
title: "Module 05: Service Composition & Data Join Anti-Patterns"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 6
description: >-
  Eliminate cross-service SQL joins and fragile synchronous HTTP scatter-gather fan-out
  by materializing local event-driven Perspectives and choosing safe fallback composition boundaries.
tags: 'course, perspectives, data-joins, composition, cqrs, graphql, resilience'
tutorialTrack: Microservices Architecture Course
tutorialStep: 5
totalSteps: 18
prevTutorial: learn/course/module-04-async-rest-semantics
prevTitle: "Module 04: Async Messaging & REST API Semantics"
nextTutorial: learn/course/module-06-async-event-driven-workflows
nextTitle: "Module 06: Building Asynchronous Event-Driven Workflows"
codeReferences:
  - src/Whizbang.Core/Perspectives/IPerspectiveFor.cs
  - src/Whizbang.Core/Resilience/CircuitBreaker.cs
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ExplicitApplyRunnerTests.cs
  - tests/Whizbang.Core.Tests/Resilience/CircuitBreakerTests.cs
---

# Module 05: Service Composition & Data Join Anti-Patterns

<wb-video id="planned:module-05" track="Microservices Course" duration="~16 min" title="Module 05: Service Composition & Data Join Anti-Patterns"></wb-video>

Teams splitting a monolith quickly discover an awkward query need: *"On checkout or admin dashboards, we need Orders joined with Customer Name, Product Title, and Inventory Status."* How you answer that need decides whether your architecture scales independently or becomes slower than the monolith it replaced.

## Lesson 1: Why Cross-Service SQL Joins and HTTP Fan-Out Fail

Two tempting shortcuts both break microservice autonomy:

1. **Cross-Service Database Views / Foreign Keys**: Sharing SQL tables across service teams locks schema deployments together and breaks independent ownership.
2. **Synchronous HTTP Scatter-Gather**: Having `OrdersAPI` call `CustomerAPI` + `CatalogAPI` + `InventoryAPI` + `PricingAPI` multiplies latency and compounds downtime. If each dependency guarantees `99.0%` availability and one request synchronously fans out across 5 services, composite availability drops to `0.99^5 = 95.1%`!

## Lesson 2: Materialized Local Perspectives (`IPerspectiveFor`)

Instead of calling five services at query time, subscribe asynchronously to upstream domain events (`CustomerRenamed`, `ProductUpdated`, `StockChanged`) and maintain a **local read-only projection** inside the owning service's database ([Perspectives](../../fundamentals/perspectives/perspectives.md)) {verified: ExplicitApplyRunnerTests.APerspectiveThatImplementsApplyOnlyExplicitly_IsRunThroughItsInterfacesAsync}:

| Pattern | Query Latency | Read Availability During Upstream Outage | Schema Coupling | Best Fit |
|---|---|---|---|---|
| **Local Perspective (`IPerspectiveFor`)** | Single local Postgres query (milliseconds) | **Stays `200 OK`** with last-known snapshot | Zero DB coupling; consumes immutable `IEvent` contracts | Dashboards, grids, search, BFF views |
| **GraphQL Federation / BFF Lens** | Fast single endpoint query | High when backed by local Perspectives | Typed SDL schema | Client-flexible queries ([GraphQL Index](../../apis/graphql/index.md)) |
| **Protected HTTP / gRPC Composition** | Sum/max of downstream round-trips | Requires fallback & circuit breakers | Direct endpoint availability dependency | Strict real-time credit/inventory checks |

<wb-animated-diagram preset="events-and-perspectives"></wb-animated-diagram>

```csharp{title="Folding cross-service events into one local read model" description="Combines OrderCreated and CustomerUpdated events locally without runtime HTTP joins." framework="NET10" category="Microservices Course" difficulty="INTERMEDIATE" tags=["perspectives", "cqrs", "data-ownership"] tests=["ExplicitApplyRunnerTests.APerspectiveThatImplementsApplyOnlyExplicitly_IsRunThroughItsInterfacesAsync"]}
public sealed record OrderDashboardRow(
    Guid Id,
    Guid CustomerId,
    string CustomerDisplayName,
    decimal TotalAmount);

public sealed class OrderDashboardPerspective :
    IPerspectiveFor<OrderDashboardRow, OrderCreated>,
    IPerspectiveFor<OrderDashboardRow, CustomerUpdated> {
  public OrderDashboardRow Apply(OrderDashboardRow current, OrderCreated evt) =>
      current with { Id = evt.OrderId, CustomerId = evt.CustomerId, TotalAmount = evt.Total };

  public OrderDashboardRow Apply(OrderDashboardRow current, CustomerUpdated evt) =>
      current with { CustomerDisplayName = evt.DisplayName };
}
```

## Lesson 3: Safe Fallbacks When Live Composition Is Unavoidable

When business rules truly demand synchronous live reads (such as strict fraud score lookups), protect the caller with timeout budgets, hedged fallbacks, and [`CircuitBreaker<TResult>`](../../operations/workers/database-readiness.md) {verified: CircuitBreakerTests.ExecuteAsync_FailuresReachThreshold_OpensCircuitAsync}.

> [!NOTE]
> **Feature Placeholder ([`whizbang-lib/whizbang#3228`](https://github.com/whizbang-lib/whizbang/issues/3228))**: Standardized `Microsoft.Extensions.Http.Resilience` outbound wrappers (combining `CircuitBreaker<TResult>`, W3C `WhizbangTrace` propagation, and YARP BFF composition helpers) are tracked on Issue #3228 for Release 1.0.

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Doing the math on synchronous scatter-gather latency and composite SLA collapse.
2. **Slide 2 (04:30)**: Comparing cross-DB joins vs HTTP fan-out vs event-fed materialized read models.
3. **Slide 3 (09:30)**: Building a multi-event `IPerspectiveFor` projection querying one fast Postgres table ([GraphQL & Lens Integration](../../apis/graphql/lens-integration.md)).
4. **Slide 4 (13:30)**: Protecting unavoidable external HTTP calls with circuit breakers and explicit fallbacks.

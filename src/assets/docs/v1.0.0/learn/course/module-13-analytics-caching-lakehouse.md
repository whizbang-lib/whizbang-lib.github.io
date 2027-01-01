---
title: "Module 13: Analytical Reporting, Caching & Lakehouse ELT"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 14
description: >-
  Protect transactional OLTP services from heavy BI queries using dedicated Analytics Perspectives,
  event-invalidated Redis read-model caches, and Parquet/Iceberg Lakehouse ELT pipelines.
tags: 'course, analytics, caching, redis, lakehouse, parquet, cqrs, perspectives'
tutorialTrack: Microservices Architecture Course
tutorialStep: 13
totalSteps: 18
prevTutorial: learn/course/module-12-distributed-observability-tracing
prevTitle: "Module 12: Distributed Observability, Tracing & Alerting"
nextTutorial: learn/course/module-14-repo-strategy-cicd-gitops
nextTitle: "Module 14: Repository Strategy, CI/CD & GitOps"
codeReferences:
  - src/Whizbang.Core/Perspectives/IPerspectiveFor.cs
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ExplicitApplyRunnerTests.cs
  - tests/Whizbang.Core.Component.Tests/Perspectives/Sync/CrossCommandPerspectiveSyncTests.cs
---

# Module 13: Analytical Reporting, Caching & Lakehouse ELT

<wb-video id="planned:module-13" track="Microservices Course" duration="~15 min" title="Module 13: Analytical Reporting, Caching & Lakehouse ELT"></wb-video>

Every growing system eventually hears from finance or product teams: *"We need quarterly cohorts, SKU velocity trends, and churn funnels across every customer order."* Letting BI tools point SQL queries straight at operational `Orders` or `Payments` databases turns analytical reporting into production downtime.

> [!CAUTION]
> **Correcting an Old Anti-Pattern**: Shipping nightly raw database dumps from service internals into a monolithic reporting SQL server tightly couples BI dashboards to private operational schemas. Consume stable published domain events instead.

## Lesson 1: Dedicated Analytics Read Services via CQRS Perspectives

Give analytics its own isolated service (`ECommerce.AnalyticsService`, see [Analytics Service](../../learn/tutorial/analytics-service.md)) subscribing purely to immutable domain events (`OrderCreated`, `PaymentCaptured`, `OrderCancelled`):

- Maintains pre-aggregated daily/hourly Postgres projections using [`IPerspectiveFor`](../../fundamentals/perspectives/perspectives.md) {verified: ExplicitApplyRunnerTests.APerspectiveThatImplementsApplyOnlyExplicitly_IsRunThroughItsInterfacesAsync}.
- Heavy `GROUP BY` dashboard scans never compete with transactional write locks or checkout connections.

## Lesson 2: Event-Invalidated Distributed Read-Model Caching

High-traffic read endpoints often need sub-5ms cached responses without stale-cache headaches:

- **Time-TTL Guesswork Trap**: Arbitrary 5-minute TTLs serve wrong inventory counts immediately after purchase.
- **Event-Driven Invalidation**: Pair [`Caching`](../../data/caching.md) with perspective completion events so cached entries invalidate deterministically right after a new projection snapshot commits ([Perspective Sync](../../fundamentals/perspectives/perspective-sync.md)) {verified: CrossCommandPerspectiveSyncTests.CrossCommandSync_EReceptorWaitsForCToProcessB_CorrectOrderAsync}.

## Lesson 3: Modern Event-Driven Lakehouse ELT

For multi-year machine learning, cohort SQL, and warehouse joins, stream committed events or perspective deltas cleanly into columnar object storage (**Parquet / Apache Iceberg / DuckDB**).

> [!NOTE]
> **Feature Placeholders on Release 1.0 Roadmap**:
> - **[`whizbang-lib/whizbang#3227`](https://github.com/whizbang-lib/whizbang/issues/3227)**: `ICacheService` + Redis distributed read-model lens cache with automatic tag/key invalidation driven by `PerspectiveEventProcessed`.
> - **[`whizbang-lib/whizbang#3233`](https://github.com/whizbang-lib/whizbang/issues/3233)**: **Lakehouse ELT projection & columnar export sink** (Parquet / Iceberg / DuckDB) for zero-impact analytical pipelines.

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Why running BI reports on operational databases or raw SQL backups breaks autonomy.
2. **Slide 2 (04:30)**: Building a dedicated CQRS Analytics Service with `IPerspectiveFor` projections.
3. **Slide 3 (09:00)**: Replacing naive fixed TTL caches with event-driven invalidation (`#3227`).
4. **Slide 4 (12:00)**: Feeding Parquet/Iceberg Lakehouse ELT pipelines from domain event streams (`#3233`).

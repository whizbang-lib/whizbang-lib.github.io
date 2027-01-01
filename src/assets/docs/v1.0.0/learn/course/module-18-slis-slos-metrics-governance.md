---
title: "Module 18: SLIs, SLOs, Metrics & Engineering Governance"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 19
description: >-
  Measure system reliability rigorously with percentile Latency/Traffic/Errors/Saturation SLIs,
  Error Budgets, Whizbang outbox lag indicators, and lightweight architectural governance.
tags: 'course, sre, sli, slo, error-budget, governance, adrs, metrics, golden-signals'
tutorialTrack: Microservices Architecture Course
tutorialStep: 18
totalSteps: 18
prevTutorial: learn/course/module-17-kubernetes-probes-autoscaling-partitions
prevTitle: "Module 17: Kubernetes Probes, Autoscaling & Partitions"
codeReferences:
  - src/Whizbang.Core/Observability/WhizbangMeters.cs
  - src/Whizbang.Core/Observability/BacklogAgeMetrics.cs
testReferences:
  - tests/Whizbang.Core.Tests/Observability/EventCategoryMetricsTests.cs
  - tests/Whizbang.Core.Tests/Observability/StreamIntegrityMetricsRepairedEventsTests.cs
---

# Module 18: SLIs, SLOs, Metrics & Engineering Governance

<wb-video id="planned:module-18" track="Microservices Course" duration="~15 min" title="Module 18: SLIs, SLOs, Metrics & Engineering Governance"></wb-video>

An architecture stays healthy over years only when engineering teams agree objectively on two questions: **How reliable must each service be?** and **How do autonomous teams evolve standards without an ivory-tower approval committee?**

## Lesson 1: Defining Four Golden Signals Without Averaging Away Pain

Averages hide catastrophic tail incidents. Measure Service Level Indicators (**SLIs**) cleanly using percentile histograms across the Four Golden Signals:

1. **Latency (`p50`, `p95`, `p99`)**: Separate successful fast writes (`202 Accepted` checkout response < `150ms`) from failed fast refusals (`422`).
2. **Traffic**: Commands dispatched per second, events persisted per second, active SignalR connections.
3. **Errors**: Explicit distinction between **client refusals (`4xx`)** vs **unexpected platform faults (`5xx` / DLQ)**.
4. **Saturation & Async Lag**: Outbox drain lag seconds (`BacklogAgeMetrics`), inbox retry queue depth, DB pool utilization ([Metrics](../../operations/observability/metrics.md)) {verified: EventCategoryMetricsTests.EventCategoryMetrics_MeterName_IsWhizbangEventCategoriesAsync}.

## Lesson 2: Error Budgets Align Feature Velocity with Stability

100% uptime is both economically wasteful and blocks safe deployment. Set explicit **Service Level Objectives (SLOs)** such as `99.95%` monthly availability (`21.6 minutes` of allowed error budget per 30 days):

- **Healthy Budget Remaining**: Teams ship new capabilities freely under automated CI/GitOps gates.
- **Error Budget Exhausted**: Pause risky feature rollouts automatically and focus sprints strictly on hardening, instrumentation, or partition stability ([Storage Dashboard](../../operations/observability/storage-dashboard.md), stream integrity metrics {verified: StreamIntegrityMetricsRepairedEventsTests.RepairedEvents_AreCountedByDeliveryAndReasonAsync}).

## Lesson 3: Lightweight Engineering Governance That Scales Autonomy

Replace slow monthly architecture review boards with **paved-road templates and transparent ADRs**:

- **Architecture Decision Records (ADRs)**: Short version-controlled documents recording context, options weighed, and consequences inside Git right beside the code.
- **Living Service Catalog**: Track bounded-context owners, exposed REST/GraphQL/AsyncAPI endpoints, and SLO dashboards cleanly in one discoverable portal.
- **Starter Generators & Analyzers**: Bake organization best practices directly into source generators, ROSLYN rules (`WHIZ*` diagnostics), and `.NET` starter templates so "doing the right thing" is also the fastest path for every new developer.

> [!TIP]
> You have completed all 18 Modules of the **Microservices Architecture & Patterns Course**! Revisit the hands-on [Progressive Getting Started Tutorials](../tutorials/01-in-process-mediator.md) or explore the full [ECommerce Reference Architecture](../tutorial/tutorial-overview.md) to apply these patterns in code.

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Why averages (`avg latency = 45ms`) lie while `p95`/`p99` tails expose customer pain.
2. **Slide 2 (04:30)**: Mapping Four Golden Signals and Whizbang outbox/backlog lag to concrete SLIs.
3. **Slide 3 (08:30)**: Using Error Budgets to stop endless debates between shipping speed and reliability.
4. **Slide 4 (11:30)**: Scaling autonomy through paved-road templates, Roslyn diagnostics, and Git-backed ADRs.

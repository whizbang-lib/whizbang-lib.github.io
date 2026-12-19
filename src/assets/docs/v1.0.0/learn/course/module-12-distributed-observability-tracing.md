---
title: "Module 12: Distributed Observability, Tracing & Alerting"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 13
description: >-
  Instrument 12-Factor structured JSON logs, propagate W3C traceparent spans across outbox and
  broker hops with OpenTelemetry, emit six Whizbang metric families, and design noise-free alerts.
tags: 'course, observability, opentelemetry, tracing, metrics, logging, aspire, grafana'
tutorialTrack: Microservices Architecture Course
tutorialStep: 12
totalSteps: 18
prevTutorial: learn/course/module-11-testing-microservices-pyramid
prevTitle: "Module 11: Testing Microservices at Every Pyramid Layer"
nextTutorial: learn/course/module-13-analytics-caching-lakehouse
nextTitle: "Module 13: Analytical Reporting, Caching & Lakehouse ELT"
codeReferences:
  - src/Whizbang.Core/Observability/WhizbangActivitySource.cs
  - src/Whizbang.Core/Tracing/WhizbangTraceAttribute.cs
  - src/Whizbang.Core/Observability/WhizbangMeters.cs
testReferences:
  - tests/Whizbang.Observability.Tests/WhizbangActivitySourceTests.cs
  - tests/Whizbang.Core.Tests/Tracing/WhizbangTraceAttributeTests.cs
  - tests/Whizbang.Core.Tests/Observability/EventCategoryMetricsTests.cs
---

# Module 12: Distributed Observability, Tracing & Alerting

<wb-video id="planned:module-12" track="Microservices Course" duration="~16 min" title="Module 12: Distributed Observability, Tracing & Alerting"></wb-video>

Debugging a failed request across five microservices with `grep` and disconnected timestamps is nearly impossible. Observability brings logs, distributed traces, and metrics together onto one unified OpenTelemetry timeline.

> [!CAUTION]
> **Correcting an Old Anti-Pattern**: Never build custom HTTP batch-shipping pipelines inside application code pushing logs to a single central VM. Follow **12-Factor structured JSON output to `stdout`** + standard **OpenTelemetry (OTLP)** collectors exporting cleanly to Aspire Dashboard locally and Grafana/Prometheus or Azure Monitor in production.

## Lesson 1: Structured Logging & Targeted Tracing

- **12-Factor `stdout` Logs**: Emit structured JSON properties (`TraceId`, `StreamId`, `MessageId`, `ServiceName`) organized by explicit [`Logging Categories`](../../operations/observability/logging-categories.md).
- **Explicit Verbosity Control**: Decorate hot handlers or events selectively with [`[WhizbangTrace]`](../../operations/observability/tracing.md) (`WhizbangTraceAttribute`) so production runs lean while targeted troubleshooting raises trace fidelity {verified: WhizbangTraceAttributeTests.Constructor_Default_UsesNormalVerbosityAsync}.

## Lesson 2: End-to-End Distributed Tracing Across Message Hops

`MessageEnvelope` automatically serializes W3C `traceparent` headers across async storage hops so one distributed trace links:
`HTTP Ingress (Gateway/BFF)` -> `wh_outbox` -> `RabbitMQ / ASB` -> `wh_inbox` -> `PerspectiveWorker`!

<wb-animated-diagram preset="production-readiness"></wb-animated-diagram>

[`WhizbangActivitySource`](../../operations/observability/opentelemetry-integration.md) creates standardized span hierarchies cleanly across dispatch and execution boundaries {verified: WhizbangActivitySourceTests.Execution_ActivitySource_IsInitializedAsync}.

## Lesson 3: Metrics, Apply Stacks & Actionable Alerts

- **Out-of-the-Box Meters**: Track dispatch rates, outbox lag, inbox retry age, event categories, and persistence health via [`WhizbangMeters`](../../operations/observability/metrics.md) {verified: EventCategoryMetricsTests.EventCategoryMetrics_MeterName_IsWhizbangEventCategoriesAsync}.
- **Diagnostic Lineage**: Inspect full perspective event application stacks using [`Apply Stacks`](../../operations/observability/apply-stacks.md) and detect stalled queues with [`Stuck Row Sentinel`](../../operations/observability/stuck-row-sentinel.md).
- **Actionable Alerting Rule**: Page engineers on **symptom SLO burn or growing outbox lag**, never on transient single-pod log warnings that resolve automatically on retry #1.

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Replacing custom HTTP log-shipping daemons with 12-Factor stdout + OTLP collectors.
2. **Slide 2 (04:30)**: Following one `TraceId` through HTTP, Postgres `wh_outbox`, broker delivery, and `wh_inbox`.
3. **Slide 3 (09:30)**: Controlling instrumentation signal-to-noise with `[WhizbangTrace]` and [Verbosity Levels](../../operations/observability/verbosity-levels.md).
4. **Slide 4 (13:00)**: Turning `WhizbangMeters` + outbox lag into noise-free Grafana / Aspire alerts.

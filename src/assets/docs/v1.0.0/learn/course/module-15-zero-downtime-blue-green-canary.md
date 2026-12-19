---
title: "Module 15: Blue-Green, Canary & Zero-Downtime Upgrades"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 16
description: >-
  Coordinate zero-downtime rolling, blue-green, and canary deployments without breaking in-flight
  database schemas, mixed-version workers, or perspective state using Expand-and-Contract.
tags: 'course, deployment, blue-green, canary, zero-downtime, migrations, rolling-upgrades, standby'
tutorialTrack: Microservices Architecture Course
tutorialStep: 15
totalSteps: 18
prevTutorial: learn/course/module-14-repo-strategy-cicd-gitops
prevTitle: "Module 14: Repository Strategy, CI/CD & GitOps"
nextTutorial: learn/course/module-16-containers-aspire-12factor-config
nextTitle: "Module 16: Containers, Aspire Orchestration & 12-Factor Config"
codeReferences:
  - src/Whizbang.Core/Startup/StandbyHandshake.cs
  - src/Whizbang.Core/Perspectives/StoredFormAttribute.cs
testReferences:
  - tests/Whizbang.Core.Unit.Workers.Tests/Startup/StandbyHandshakeCoverageTests.cs
  - tests/Whizbang.Hosting.AspNet.Tests/MigrationReadinessDegradedTests.cs
---

# Module 15: Blue-Green, Canary & Zero-Downtime Upgrades

<wb-video id="planned:module-15" track="Microservices Course" duration="~16 min" title="Module 15: Blue-Green, Canary & Zero-Downtime Upgrades"></wb-video>

In zero-downtime rollouts, **v1 and v2 instances share the exact same database and message queues simultaneously**. Any deployment strategy that couples destructive schema changes (`ALTER TABLE DROP COLUMN`) to application startup causes immediate exceptions on running v1 pods.

## Lesson 1: Expand-and-Contract Across Schema & Events

Decouple database and contract evolution cleanly across three independent releases:

1. **Expand (Release A)**: Add nullable columns or new `[StoredForm]` projections and dual-populate both shapes safely ([`Migrations`](../../operations/infrastructure/migrations.md)).
2. **Migrate Traffic & Backfill (Release B)**: Shift application code cleanly to the new fields and verify [`Migration Readiness`](../../operations/deployment/deployment-strategies.md) reports `Degraded` cleanly rather than aborting serving traffic {verified: MigrationReadinessDegradedTests.LegacySchemaCheck_WhileMigrating_ReportsDegradedNotUnhealthyAsync}.
3. **Contract (Release C)**: Drop legacy columns only after zero v1 pods remain alive.

## Lesson 2: Blue-Green & Canary Coordination with Whizbang Standby Handshakes

| Rollout Pattern | How Traffic Moves | Rollback Speed | Whizbang Coordination |
|---|---|---|---|
| **Rolling Update** | Pods replaced in waves | Minutes (reverse image rollout) | Mixed-version peer lease & rule negotiation |
| **Blue-Green** | Full load-balancer cutover after validation | Seconds (flip ingress route back) | [`Standby Handshake`](../../operations/startup/rolling-upgrades.md) confirms peer version compatibility {verified: StandbyHandshakeCoverageTests.AwaitPeersStandingByAsync_UnreadableVersion_ThrowsArgumentExceptionAsync} |
| **Canary** | 1-5% traffic weighted by ingress / service mesh | Seconds (zero traffic back to v1) | Error-budget + `WhizbangMeters` lag comparison |

## Lesson 3: Separating Deployment from Feature Release (Feature Flags)

Deploy tested dark code continuously into production disabled behind dynamic feature gates. Turning a capability on for 5% of internal beta tenants separates **binary health stability** cleanly from **business rollout risk**, preventing emergency image rebuilds when product metrics dip.

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Why dropping columns or changing event wire shapes during rolling upgrades causes downtime.
2. **Slide 2 (04:30)**: Step-by-step Expand-Contract schema & `[StoredForm]` perspective evolution.
3. **Slide 3 (09:30)**: Blue-green switching vs progressive canary traffic shifting with Whizbang `StandbyHandshake`.
4. **Slide 4 (13:00)**: Keeping release pressure low with dark launches and safe rollback rehearsals.

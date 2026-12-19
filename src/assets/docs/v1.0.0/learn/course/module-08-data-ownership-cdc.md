---
title: "Module 08: Data Ownership, Storage Reclamation & CDC"
pageType: concept
version: 1.0.0
category: Microservices Patterns Course
order: 9
description: >-
  Enforce database-per-service isolation, balance hybrid JSONB and promoted PhysicalField storage,
  reclaim old event streams safely, compare Outbox vs Debezium CDC, and prepare GDPR crypto-shredding.
tags: 'course, data-ownership, postgres, jsonb, physical-fields, cdc, outbox, gdpr, archival'
tutorialTrack: Microservices Architecture Course
tutorialStep: 8
totalSteps: 18
prevTutorial: learn/course/module-07-edge-gateways-bff-realtime
prevTitle: "Module 07: Edge Gateways, BFF & Real-Time Push UX"
nextTutorial: learn/course/module-09-fault-tolerance-backpressure
nextTitle: "Module 09: Fault Tolerance, Backpressure & Bulkheads"
codeReferences:
  - src/Whizbang.Core/DataProtection/SubjectDataProtectionMetrics.cs
  - src/Whizbang.Core/Lifecycle/CryptoShredKeys.cs
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/SplitPhysicalFieldRegistryTests.cs
  - tests/Whizbang.Core.Tests/Configuration/EphemeralBlockerOptionsTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderArchivedDataTests.cs
---

# Module 08: Data Ownership, Storage Reclamation & CDC

<wb-video id="planned:module-08" track="Microservices Course" duration="~17 min" title="Module 08: Data Ownership, Storage Reclamation & CDC"></wb-video>

True service autonomy begins at the storage engine. Two microservices reading and writing the same operational tables share an invisible binary contract that breaks whenever either team alters a column or locks a hot index.

## Lesson 1: Database-per-Service Isolation and Transition Paths

When breaking apart an existing monolith safely, isolate state in disciplined stages:

1. **Logical Schema Isolation First**: Move module tables into dedicated PostgreSQL schemas (`orders.*`, `inventory.*`) behind one connection pool with zero cross-schema foreign keys.
2. **Physical Database Isolation**: Split schemas onto dedicated PostgreSQL clusters/databases once scaling, compliance, or noisy-neighbor protection demands independent failover.

Inside each service, Whizbang pairs document-friendly **JSONB perspective rows** with optional promoted [`[PhysicalField]`](../../fundamentals/perspectives/physical-fields.md) SQL columns for hot filter and sort predicates {verified: SplitPhysicalFieldRegistryTests.TryGet_ARegisteredModel_ReturnsItsColumnsAndCopyAsync}.

## Lesson 2: Transactional Outbox vs Change Data Capture (CDC)

| Approach | How Events Leave Postgres | Schema Contract Hygiene | Best Fit |
|---|---|---|---|
| **Whizbang Outbox (`wh_outbox`)** | Explicit `IEvent` domain facts stored alongside transaction state | Clean versioned public contracts ([Outbox Pattern](../../messaging/outbox-pattern.md)) | Default microservice domain integration |
| **WAL / Debezium CDC** | Database log tailer streams raw row inserts (`wh_outbox` or legacy tables) | Requires filtering/translation if tailing internal entity tables | Legacy strangler-fig migration or extreme write throughput |

## Lesson 3: Event Slimming, Archival, and GDPR Crypto-Shredding

Operational event stores grow unbounded unless teams design retention boundaries early:

- **Ephemeral Events**: High-churn transient telemetry marks itself non-archivable cleanly ([Ephemeral Events](../../fundamentals/events/ephemeral-events.md)) {verified: EphemeralBlockerOptionsTests.Defaults_TheReportIsOn_AndNothingIsReleasedAsync}.
- **Cold Archival**: Completed streams move to blob/cold tiers ([Archive Store](../../fundamentals/events/archive-store.md)), and normal rebuilds safely skip archived streams without reporting false failures {verified: PerspectiveRebuilderArchivedDataTests.Rebuild_ByDefault_SkipsAStreamArchivedWhole_AndReportsItSkippedNotFailedAsync}.
- **GDPR Right-to-Erasure**: Because immutable logs cannot rewrite history arbitrarily, wrap PII fields with subject-keyed encryption ([Subject Data Protection](../../fundamentals/security/subject-data-protection.md)) and destroy per-subject keys (`CryptoShredKeys`) when compliance erasure is requested.

```csharp{title="Isolating promoted SQL columns while keeping flexible JSONB models" description="Shows how Perspective models balance query performance and schema flexibility." framework="NET10" category="Microservices Course" difficulty="INTERMEDIATE" tags=["postgres", "physical-fields", "perspectives"] tests=["SplitPhysicalFieldRegistryTests.TryGet_ARegisteredModel_ReturnsItsColumnsAndCopyAsync"]}
public sealed record OrderProjection {
  [StreamId]
  public Guid OrderId { get; init; }

  [PhysicalField(Indexed = true)]
  public string Status { get; init; } = "Pending";

  [PhysicalField]
  public DateTimeOffset CreatedAtUtc { get; init; }
}
```

## Video & Slide Script Outline

1. **Slide 1 (00:00)**: Stepping safely from shared schema -> separate Postgres schemas -> dedicated databases.
2. **Slide 2 (04:30)**: Hybrid JSONB + `[PhysicalField]` storage design in Whizbang (`Perspectives Storage` & Postgres drivers).
3. **Slide 3 (09:00)**: Comparing `wh_outbox` drain vs Debezium WAL CDC tailing.
4. **Slide 4 (13:00)**: Taming storage growth with Ephemeral events, Cold Archival, and GDPR crypto-shredding.

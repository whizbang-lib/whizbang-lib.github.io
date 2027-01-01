---
title: Query Plans
pageType: guide
version: 1.0.0
category: Testing
order: 8
description: >-
  Capture PostgreSQL EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) plans and assert
  index usage, no sequential scans, and buffer amplification ceilings.
tags: 'testing, postgres, query-plan, explain, performance, indexes, buffers'
codeReferences:
  - src/Whizbang.Testing/QueryPlan.cs
testReferences:
  - tests/Whizbang.Testing.Tests/QueryPlanTests.cs
  - tests/Whizbang.Testing.Integration.Tests/QueryPlanCaptureTests.cs
---

# Query Plans

Correctness tests cannot detect a missing index because sequential scans return identical rows. `QueryPlan` runs `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` against PostgreSQL and exposes chainable assertions over index scans, sequential scans, and shared buffer amplification.

## Parsing and Assertions

`QueryPlan.Parse` is a pure function over PostgreSQL `EXPLAIN` JSON, while `QueryPlan.CaptureAsync` executes against an open `NpgsqlConnection` with bound parameters {verified: QueryPlanTests.Parse_ReadsTheRootTotalsAsync, QueryPlanTests.Assertions_ReturnThePlanSoRulesChainAsync}:

```csharp{title="Assert query plan index usage and buffer amplification" description="Captures an EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) plan and verifies index usage, no sequential scans, and a buffer ceiling." framework="NET10" category="Testing" difficulty="INTERMEDIATE" tags=["testing", "postgres", "query-plan", "performance"] tests=["QueryPlanTests.MustUseIndex_PassesWhenThePlanReadsThatIndexAsync", "QueryPlanTests.MustNotSequentiallyScan_PassesWhenTheRelationIsReadByIndexAsync", "QueryPlanTests.MustNotAmplifyBeyond_PassesOnAProportionatePlanAsync"]}
using Whizbang.Testing;

var plan = await QueryPlan.CaptureAsync(connection, sql, parameters, cancellationToken);

plan
  .MustUseIndex("idx_outbox_outstanding_by_instance")
  .MustNotSequentiallyScan("wh_outbox")
  .MustNotAmplifyBeyond(buffersPerRow: 10);
```

- **`MustUseIndex(indexName)`**: Fails and lists the indexes actually chosen if the target index was not used {verified: QueryPlanTests.MustUseIndex_FailsAndListsTheIndexesActuallyUsedAsync}.
- **`MustNotSequentiallyScan(relation)`**: Fails if any nested node sequentially scans the named relation {verified: QueryPlanTests.MustNotSequentiallyScan_FailsOnANestedScanOfTheNamedRelationAsync}.
- **`MustNotAmplifyBeyond(buffersPerRow)`** and **`MustVisitAtMostSharedBuffers(maxBuffers)`**: Catch nested-loop buffer amplification even when row counts are small {verified: QueryPlanTests.MustNotAmplifyBeyond_FailsOnTheRealWorkClaimPlanAsync, QueryPlanTests.MustVisitAtMostSharedBuffers_FailsOnTheAmplifiedPlanAsync}.

## See Also

- [Testing SQL Against Read Models](./read-model-sql.md)
- [Multi-Service Harness](./multi-service-harness.md)
- [Profiling](../performance/profiling.md)

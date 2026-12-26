---
title: Collective Events
pageType: concept
verifiedAgainstCommit: 883113615
verifiedDate: 2026-10-03
order: 7
codeReferences:
  - src/Whizbang.Core/Perspectives/RedecidedCollectiveEvent.cs
  - src/Whizbang.Core/Messaging/ICollectiveEvent.cs
  - src/Whizbang.Core/Perspectives/CollectiveRoutingAssociations.cs
  - src/Whizbang.Core/Messaging/CollectiveEventBase.cs
  - src/Whizbang.Core/Messaging/CollectiveOrdering.cs
  - src/Whizbang.Core/Messaging/CollectivePredecessorLink.cs
  - src/Whizbang.Data.Postgres/Migrations/190_CollectiveOrderingHeads.sql
  - src/Whizbang.Core/Workers/CollectivePredecessorHolds.cs
  - src/Whizbang.Core/Messaging/CollectiveScope.cs
  - src/Whizbang.Core/Messaging/TenantCollectiveScope.cs
  - src/Whizbang.Core/Messaging/EventFlags.cs
  - src/Whizbang.Core/Messaging/EventFlagsNumberJsonConverter.cs
  - src/Whizbang.Data.Postgres/Migrations/232_EventFlagsNamesKeepEveryBit.sql
  - src/Whizbang.Core/Perspectives/ICollectiveApplyFor.cs
  - src/Whizbang.Core/Perspectives/ICollectiveSpec.cs
  - src/Whizbang.Core/Perspectives/PerspectiveMemberDefaultRegistry.cs
  - src/Whizbang.Core/Perspectives/ICollectiveQuery.cs
  - src/Whizbang.Core/Perspectives/ICollectiveReplayApplier.cs
  - src/Whizbang.Core/Perspectives/CollectiveReplayStart.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRunnerBase.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveRebuilder.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRebuilder.cs
  - src/Whizbang.Core/Perspectives/CollectiveApplyForAttribute.cs
  - src/Whizbang.Core/Perspectives/CollectiveWhereComposer.cs
  - src/Whizbang.Core/Perspectives/CollectiveCoverage.cs
  - src/Whizbang.Core/Perspectives/CollectiveDefaults.cs
  - src/Whizbang.Core/Perspectives/CollectiveReplayLosses.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRowHistoryChange.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveStamps.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveDecisionSql.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveLosses.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveReplayApplier.Redecision.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveReplayApplier.Reads.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveReplayEvents.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveReplayKept.cs
  - src/Whizbang.Core/Perspectives/CollectiveReplayBatch.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveStampingGateStep.cs
  - src/Whizbang.Data.Postgres/Perspectives/PerspectiveRowVersionCommands.cs
  - src/Whizbang.Data.Postgres/Migrations/1352_ACollectiveApplyStampsTheRecordsItReaches.sql
  - src/Whizbang.Core/Perspectives/CollectiveRoutingAssociations.cs
  - src/Whizbang.Core/Messaging/IConsumerRegistry.cs
  - src/Whizbang.Data.EFCore.Postgres/SchemaCollectiveHandlers.cs
  - src/Whizbang.Data.Postgres/Migrations/391_CollectiveRowsOnlyForHandledTypes.sql
  - src/Whizbang.Core/Perspectives/CollectiveDispatcher.cs
  - src/Whizbang.Core/Perspectives/CollectiveRouting.cs
  - src/Whizbang.Core/Perspectives/TenantCollectiveScopeResolver.cs
  - src/Whizbang.Core/Workers/PerspectiveWorker.cs
  - src/Whizbang.Core/Workers/ReceivedEventPostPerspectiveStages.cs
  - src/Whizbang.Data.Postgres/Collective/CollectivePredicateSqlCompiler.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveReplayApplier.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveInMemoryExecutor.cs
  - src/Whizbang.Data.EFCore.Postgres/Collective/EFCoreCollectiveAdapter.cs
  - src/Whizbang.Data.EFCore.Postgres/Collective/CollectiveSettersRewriter.cs
  - src/Whizbang.Data.EFCore.Postgres/CollectiveEventsEFCoreExtensions.cs
  - src/Whizbang.Data.Dapper.Postgres/Collective/DapperCollectiveSpecCompiler.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveElementUpsertSql.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveInMemoryEvaluator.cs
  - src/Whizbang.Data.Postgres/Collective/CollectivePhysicalColumns.cs
  - src/Whizbang.Core/Perspectives/PerspectivePhysicalFieldRegistry.cs
  - src/Whizbang.Core/Perspectives/ICollectiveSetters.cs
  - src/Whizbang.Data.Dapper.Postgres/CollectiveEventsDapperExtensions.cs
  - src/Whizbang.Data.Postgres/Migrations/061_CollectiveEventRouting.sql
  - src/Whizbang.Data.Postgres/Migrations/175_CollectiveSinkQueue.sql
  - src/Whizbang.Data.Postgres/Migrations/215_CollectiveSinkQueueReadsOnlyItsHead.sql
  - src/Whizbang.Data.Postgres/Collective/CollectiveApplyContention.cs
  - src/Whizbang.Data.Postgres/Collective/ArchivedCollectiveStreams.cs
  - src/Whizbang.Data.Postgres/Migrations/272_ArchivedStreamTypeIndex.sql
  - src/Whizbang.Core/Perspectives/RebuildArchivedData.cs
  - src/Whizbang.Data.EFCore.Postgres.Generators/EFCoreServiceRegistrationGenerator.cs
  - src/Whizbang.Generators/Analyzers/CollectivePredicateIndexAnalyzer.cs
  - src/Whizbang.Generators/Analyzers/CollectiveApplyShapeAnalyzer.cs
  - src/Whizbang.Generators/CollectiveApplyShape.cs
  - src/Whizbang.Core/Perspectives/CollectiveApplyEntry.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveApplyProgress.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveApplyReach.cs
  - src/Whizbang.Data.Postgres/Migrations/1440_ACollectiveApplysReachIsDecidedOnce.sql
  - src/Whizbang.Data.Postgres/Migrations/1450_AFanOutFollowsTheKeyByCommitOrderAlone.sql
  - src/Whizbang.Data.Postgres/Collective/CollectiveApplyHookPlan.cs
  - src/Whizbang.Data.Dapper.Postgres/Collective/DapperCollectiveEventApplier.cs
  - src/Whizbang.Data.Postgres/Migrations/279_CollectiveApplyProgress.sql
  - src/Whizbang.Core/Perspectives/CollectiveRowAbsences.cs
  - src/Whizbang.Core/Perspectives/ICollectiveLegacySettling.cs
  - src/Whizbang.Core/Messaging/CollectiveStreamRetainedException.cs
  - src/Whizbang.Core/Messaging/IStreamPurger.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveAbsenceSql.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveReplayApplier.CatchUp.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveReplayApplier.Fingerprints.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveReplayApplier.Losses.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveModelRegistrationStartupStep.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveStreamRetention.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveStampPruneStep.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveRecapture.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveOpenPassesStep.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveLegacySettling.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveDriftReportStep.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveFingerprintChecks.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveSiblingReads.cs
  - src/Whizbang.Data.Postgres/PostgresStreamPurger.cs
  - src/Whizbang.Data.Postgres/Migrations/1353_ACollectiveApplyCatchesUpARecordThatWasAway.sql
  - src/Whizbang.Data.Postgres/Migrations/1354_ACollectiveModelIsRegisteredWhenItsHostStarts.sql
  - src/Whizbang.Data.Postgres/Migrations/1360_ACollectiveStreamKeepsItsHistoryWhileStampsNeedIt.sql
  - src/Whizbang.Data.Postgres/Migrations/1361_ACollectiveStampLeavesWithItsHistory.sql
  - src/Whizbang.Data.Postgres/Migrations/1362_AForcedCollectiveLossIsReportedByTheReplay.sql
  - src/Whizbang.Data.Postgres/Migrations/1363_AnArchiveMovesItsStampsInItsOwnCall.sql
  - src/Whizbang.Data.Postgres/Migrations/1364_AnAbsenceKeepsTheCollectivesItsReturnNeeds.sql
  - src/Whizbang.Data.Postgres/Migrations/1370_ARecaptureDecidesRecordedCollectivesAgain.sql
  - src/Whizbang.Data.Postgres/Migrations/1371_LegacyCollectiveAppliesAreSettledOnce.sql
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveAbsenceEpisodeTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperCollectiveIndexUsageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/CollectivePhysicalCoalesceIndexUsageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/FanOutRoutingSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CollectiveAssociationRegistrationTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathDrainTests.UnreadableRows.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CollectiveEventContractTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/EventFlagsWireFormTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StringEventFlagsStoreTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/CollectiveWhereComposerTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/CollectiveSpecContractTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/TenantCollectiveScopeResolverTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerCollectiveSinkTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerCollectiveSinkTests.LifecycleOnce.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxDispatchWorkerCollectiveLifecycleTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ReceivedEventPostPerspectiveStagesTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveDispatcherEFCoreIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveInMemoryUpsertElementTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveElementUpsertSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperCollectiveApplierIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/CollectiveReplayRebuildIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EmitEventStoreChainCollectiveSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperCollectiveApplierIntegrationTests.cs
  - tests/Whizbang.Generators.Tests/EFCoreServiceRegistrationGeneratorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectivePhysicalColumnIntegrationTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperCollectivePhysicalColumnIntegrationTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/CollectivePhysicalColumnCompilerTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectivePhysicalFieldRegistryTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CollectiveOrderingKeyTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CollectiveSinkQueueSqlTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerCollectiveSinkQueueHeadTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperCollectiveSinkQueueTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveReplayOrderingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveOrderingIntegrationTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperCollectiveOrderingIntegrationTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/CollectivePredicateOrderingTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/CollectivePredicateStoreTypeTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/CollectivePredicateContainsNullTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/CollectivePredicateNegatedNullTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperCollectiveContainsNullTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperCollectiveNegatedNullTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/CollectiveContainsNullTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/CollectiveNegatedNullTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueryTranslation/CollectiveJsonIndexUsageTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveRunnerPhysicalFieldRegistrationTests.cs
  - tests/Whizbang.Generators.Tests/CollectiveApplyShapeAnalyzerTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperArchivedCollectiveReplayTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/ArchivedCollectiveStreamsQueryPlanTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/CollectiveReplayRunnerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveReplayApplierCoverageTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/CollectiveApplyEntryTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveApplyProgressEFCoreTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperCollectiveApplyProgressTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveApplyProgressTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveApplyProgressSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveApplyReachTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveApplyPassedAgreementTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/CollectiveApplyPassedGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveFollowsStartAgreementTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveApplyHookPlanTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveRunnerSplitSnapshotTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveStampingSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveStampsSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveStampingGateTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveApplyProgressTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveLossesSqlTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/CollectiveStampedReplayTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/CollectiveReplayEventsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveReplayAgreementTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveReplaysHeldTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/CollectiveReplayLossesTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/CollectiveOptionsResolutionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveStampingConvergenceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveStampingRetentionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveCoverageSoftDeleteTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveOptionsRecaptureTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectivePayloadLossTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperCollectiveDecisionWriteTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Perspectives/DapperRowHistoryChangeGuardTests.cs
  - tests/Whizbang.Generators.Tests/CollectiveApplyDiscoveryGeneratorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveCoverageAbsenceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveCoverageRaceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveRetentionGateTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveStampPruneTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveStampArchiveTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveModelRegistrationSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveModelRegistrationStartupStepTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveRecaptureTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveFingerprintTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveLegacySettlingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveApplyCoverageFilterTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CollectiveStreamRetainedExceptionTests.cs
lastMaintainedCommit: '4bbbfc6f1'
---

# Collective events

A first-class persistable event that mutates **every row in a scope**
as a unit. The producer expresses **scope + a uniform mutation**; the
projection runner applies it as **one predicate SQL `UPDATE` per
affected projection table** whose `WHERE` clause is the scope predicate
(optionally refined per-perspective by the handler). No per-row
enumeration, no per-row event replication, no per-row tracking, no
per-row tax.

Canonical use cases:

- "Archive every order in tenant T"
- "Mark every order in tenant T removed" (a status column; a collective sets fields, it does not [soft-delete](../perspectives/perspectives-with-actions#soft-delete) records)
- "Change the state of every matching order in a scope"
- "Apply this template to every Draft/Approved/Published order in a tenant"

When the producer expresses **intent + scope** rather than a list of
events, this is the primitive — one event row, one SQL `UPDATE`, one
category-level observed event.

## When to reach for it

```mermaid{caption="Decision tree for choosing ICollectiveEvent vs ICompositeEvent vs staying with individual per-entity events"}
flowchart TD
    Start["Producer wants to mutate multiple streams in one operation"]
    Q1{"Is the mutation uniform across<br/>all targeted streams?"}
    Composite1["ICompositeEvent<br/>(hand-crafted per-stream batch)"]
    Q2{"Does the producer want to name<br/>an explicit list of streams?"}
    Composite2["ICompositeEvent<br/>(enumerate them)"]
    Collective["ICollectiveEvent ← THIS<br/>scope IS the descriptor"]

    Start --> Q1
    Q1 -->|NO| Composite1
    Q1 -->|YES| Q2
    Q2 -->|YES| Composite2
    Q2 -->|NO| Collective

    style Collective fill:#d4edda,stroke:#28a745,stroke-width:2px
```

Pick **collective** when the mutation is uniform across a scope and you
do **not** need a per-entity event for it. Pick **composite** when each
stream gets a distinct payload. Pick neither (stay individual) when a
per-entity event is consumed downstream — a notification, an
acknowledgment, an audit entry, or a receptor keyed off the per-entity
event.

## Composite vs collective — pick one per producer intent

`ICollectiveEvent` sits **next to** `ICompositeEvent` — additive, not a
replacement. They solve different problems and ship on different runtime
paths. The two contracts share **no inheritance**: `ICollectiveEvent`
extends `IEvent`, and the two run separate code paths end-to-end.

| Dimension | `ICompositeEvent` | `ICollectiveEvent` |
|---|---|---|
| Producer expresses | Explicit list of `(streamId, event)` pairs | Scope + uniform mutation |
| Materialization | Receiver expands to N per-stream events | One event persists; one SQL `UPDATE` per projection |
| Per-stream history | Each stream gets its own event row | Streams have no per-stream record |
| Apply contract | Existing pure `Apply(model, evt)` per stream | `Apply(evt) → ICollectiveSpec<TModel>` per projection |
| Replay path | Composite envelope never reaches replay; inner events do | Replay folds the rows the live apply recorded it reached ([stamps](#stamps)); the predicate is evaluated again only when a row's history changes |
| Cost shape (10k matches) | 10k events, 10k Applies, 10k SignalR pushes | 1 event, 1 SQL `UPDATE`, 1 category-level push |
| Right when | Hand-crafted heterogeneous batches | Uniform mutation across a scope |

Both can coexist in the same workflow — a bulk import emits composite
per-order events; a tenant cleanup emits a collective event.

## Determinism is at scope level, not stream level

This is the defining design choice and it deserves its own section.

**The principle**: a collective event is a *descriptor*. It says
"apply this mutation to everything in scope-X at this point in the event
sequence." It does **not** enumerate the streams that happened to be in
scope at the moment the producer emitted the event. The event carries no
matched-stream-id set.

Which rows the collective reached is decided **once, by the live apply**, and recorded: the batch statement that
updates a row [stamps it](#stamps) at the row's last folded event. A replay folds those recorded decisions and evaluates
no predicate ([stamped applies on replay](#stamped-applies-on-replay)), so live, a rewind and a rebuild agree. The
predicate is evaluated again only when a row's history changes under a decision
([a history change decides again](#a-history-change-decides-again)).

:::updated
Before [#3028](https://github.com/whizbang-lib/whizbang/issues/3028), a replay evaluated the predicate again against the
replayed state at the collective's commit position. Live applies a collective on the sink's schedule, not at that
position, so the two could disagree, and a rebuild could fold a collective into rows live never reached or miss rows
it did. Applies recorded before stamping still replay that way ([surviving a rebuild](#surviving-a-rebuild)).
:::

### Why this is *better* than snapshot determinism

Consider a worked example:

> A producer fires a collective event: "disable every High-priority order in tenant T." At the moment of the original
> write, 10 orders are High priority in the projection (`j₁`…`j₁₀`). An eleventh order, `j₁₁`, was raised to High
> priority *before* the collective event in correct stream order, but that event's delivery was delayed by transport
> hiccups, so `j₁₁` was still Low when the collective applied. The original execution disabled 10 orders and recorded
> that it did not reach `j₁₁`.
>
> Later, the delayed event arrives. It lands **behind `j₁₁`'s cursor**, before the collective's commit-order cut, so it
> changes `j₁₁`'s history under a recorded decision. The rewind that folds it decides the apply again for `j₁₁`, on the
> row as it now stands at the cut: High priority. The predicate matches, `j₁₁` is disabled and stamped, and a later
> rewind or rebuild folds that stamp. **11 orders** end disabled, live and on every replay.

That's correct. The original execution was *temporarily wrong* because of out-of-order delivery, and the history
change that corrects the order also corrects the decision. A snapshot model (where the event carried the captured
`[j₁..j₁₀]` set) would lock in the original execution's mistake forever.
{verified: CollectiveStampingConvergenceTests.H05_LateArrivalBeforeTheCutOfARowNotReached_ReDecidesItReachedAndStampsItAsync, CollectiveStampingConvergenceTests.H03_LateArrivalBeforeAReachedMarker_ChangingThePredicatesField_ReDecidesAndDeletesTheStampAsync, CollectiveStampingConvergenceTests.H06_LateArrivalAfterAMarker_LeavesTheStampsUnchangedAsync}

What the collective does **not** reach is a row that did not exist when the apply ran: a stream first stored after the
apply completed, or one whose first event was committed before the collective but whose row the runner had not yet
created when the sink passed its id. No history of an existing row changed, so no decision is revisited, and live, a
rewind and a rebuild all leave the collective out of that row.
{verified: CollectiveStampingConvergenceTests.H09_NewStreamAfterACompletedCollective_FoldsItNowhereAsync, CollectiveStampingConvergenceTests.H10_RunnerLagNewRow_FoldsTheCollectiveNowhereAsync}

The apply progresses by keyset cursor (`id > @cursor`), and the cursor is
recorded with every committed batch, so an apply that is interrupted and
retried resumes where it stopped: it never skips a row, and never applies
the collective to a row twice. See [Resuming an apply](#resuming-an-apply).

### Ordering between collectives: the ordering key {#ordering-key}

The scope-level determinism above holds *given an order* of collectives. Without more, two
collectives have none: each is its own stream, sink streams on different instances apply in
parallel, and the per-scope advisory lock serializes two applies without ordering them. That
is invisible to a collective whose setters commute, and wrong for one that expresses "latest
wins" as a set-based flip (`IsActive = (Id == e.Chosen)` across a family of rows), or for two
collectives that are the halves of one change (deactivate the old record, activate the new
one): the earlier one can land last.

Set an **ordering key** on those collectives:

```csharp{
title: "Order the collectives of one family"
description: "Collectives sharing an ordering key in one scope apply one at a time, in commit order, live and on replay."
framework: "NET10"
category: "Messaging"
difficulty: "INTERMEDIATE"
tags: ["collective-events", "ordering-key", "ordering"]
tests: ["CollectiveOrderingKeyTests.TwoEventTypes_SharingAKeyInOneScope_ShareAStreamAsync", "PerspectiveWorkerCollectiveSinkTests.CollectiveSink_OrderedQueue_AppliesInCommitOrder_WhenIdsRunBackwardAsync", "CollectiveReplayOrderingTests.Fold_TwoCollectivesSharingAKey_EndsAtTheLaterCommitsResultAsync"]
}
await dispatcher.PublishAsync(new DeactivateOrderCollectiveEvent {
  Scope = new TenantCollectiveScope(tenantId),
  OrderingKey = "activation:" + familyId,
  OrderId = previous,
});
await dispatcher.PublishAsync(new ActivateOrderCollectiveEvent {
  Scope = new TenantCollectiveScope(tenantId),
  OrderingKey = "activation:" + familyId,
  OrderId = next,
});
```

What the key guarantees:

- **Collectives sharing a key in one scope apply one at a time, in the order the database
  committed them.** The event's stream id is derived from the scope and the key
  (`CollectiveOrdering.StreamIdFor`), so every such collective, of any type, lands on one
  stream and one `__collective__` sink stream. The sink applies that stream's queue in commit
  order. Within one stream that is the order of the stream's versions: a stream's versions are
  taken under its lock, and `commit_sequence` is stamped in version order, so an event not yet
  stamped takes its place by version too, the place a later replay gives it.
- **Commit order, not id order.** An event id is minted before commit, so two producers can
  commit in the opposite order to their ids. The sink reads the queue by work row, not after
  its cursor, so the later commit applies last even when its id is the smaller.
- **A collective waiting its turn holds everything behind it.** The sink applies the leading
  collectives it holds and stops at the first it does not (leased elsewhere, backing off after
  a failure, or waiting for its apply lock). A failed collective is retried in its place,
  never overtaken.
- **A run reads the head of its queue, not the queue.** Each sink run reads the queue from its
  start through the rows it holds and one row more, on an index in apply order
  (`wh_collective_sink_queue_head`), and asks separately which of its held rows, and which of
  its collectives' predecessors, are still queued (`wh_collective_sink_queue_members`). A busy
  key with a long backlog therefore costs each run its own rows, not the backlog
  {verified: CollectiveSinkQueueSqlTests.SinkQueueHead_StopsAtTheFirstRowTheCallerDoesNotNameAsync, CollectiveSinkQueueSqlTests.SinkQueueHead_ReadsOnlyTheHead_NotTheWholeQueueAsync, CollectiveSinkQueueSqlTests.SinkQueueMembers_AnswersForNamedRowsAndEventsOnlyAsync, PerspectiveWorkerCollectiveSinkQueueHeadTests.CollectiveSink_QueueHead_NeverReadsTheWholeQueueAsync}.
  A queue cut short by a `LIMIT` would not do: a held row the queue no longer contains has
  already been applied and is completed, so a row merely hidden by the cut would be completed
  without being applied.
- **Replay agrees with live.** A rebuild folds the collectives sharing a stream in the same
  commit order, within the positions their ids gave them among the row's own events.
- **Across services** the key's stream travels with the event, and each collective carries a
  link to the one its publisher sent before it on the key, so a receiver that gets them out of
  order puts them back. See [Ordering across services](#ordering-across-services).

Pick the key at the grain of the family (`"activation:" + familyId`): everything sharing a key
is serialized, so a key wider than the family costs throughput for nothing. Collectives
without a key are unchanged. `CollectiveEventBase` derives the stream for you; a hand-written
`ICollectiveEvent` that returns a key must also return `CollectiveOrdering.StreamIdFor(Scope,
OrderingKey)` from its `[StreamId]` property. The derivation is a compatibility contract:
every producer and consumer must compute the same stream.

### Ordering across services {#ordering-across-services}

{verified: CollectiveOrderingHeadSqlTests.Store_TwoPublisherInstancesAlternating_FormOneChainAsync, CollectiveOrderingHeadSqlTests.Store_ConcurrentPublishesOnOneKey_FormOneLinearChainAsync, CollectiveOrderingHeadSqlTests.Store_AfterARestart_TheChainContinuesAsync, CollectiveOrderingHeadSqlTests.Maintenance_PrunesOnlyHeadsIdlePastTheRetentionAsync, EFCoreCollectiveOrderingHeadTests.StoreOutboxMessagesAsync_TwoCoordinators_LinkTheSecondToTheFirstAsync, DispatcherKeyedCollectiveStreamTests.PublishAsync_KeyedCollective_MarksItsOutboxRowForALinkAsync, PerspectiveWorkerCollectiveSinkTests.CollectiveSink_Predecessor_LaterInTheRun_AppliesFirstAsync, PerspectiveWorkerCollectiveSinkTests.CollectiveSink_Predecessor_NothingToWaitFor_AppliesAtOnceAsync, PerspectiveWorkerCollectiveSinkTests.CollectiveSink_Predecessor_NotYetArrived_WaitsThenAppliesBothInOrderAsync, PerspectiveWorkerCollectiveSinkTests.CollectiveSink_Predecessor_NeverArrives_AppliesWhenTheWaitRunsOutAsync, CollectivePredecessorLinkTests.Serialization_TheLinkFields_HaveTheNamesTheStoreWritesAsync}

A receiver applies a key's collectives in the order it committed them, which is the order they
arrived, and a transport can deliver them in another order than they were sent. A receiver that
handles only some of the types on a key also sees gaps in the publisher's sequence, so the raw
origin sequence cannot say whether anything is missing. Instead, each keyed collective names the
one sent before it:

- **The store links each collective, durably.** When a `CollectiveEventBase` with an ordering
  key is stored in the outbox, the store (`store_outbox_messages`) looks up the key's head in
  `wh_collective_ordering_heads`, writes its id and type into the new collective's payload as
  `PredecessorId` and `PredecessorType`, and points the head at the new collective, all in the
  transaction that stores it. The head row stays locked until that transaction commits, so every
  instance of every publisher of a key takes its turn and the result is one linear chain, never
  a fork. The head is in the database, so a restart does not break the chain. A head is kept
  per collective stream, which is derived from the scope and the ordering key, so two tenants
  using the same key never share one. The first collective on a key carries no link. A
  collective the store has already stored (a retry's republish) is not linked again. There is no
  per-process fallback: a host without the Postgres outbox store links nothing, and its
  collectives apply as they always did.
- **Idle keys are forgotten.** `perform_maintenance` prunes a key's head once the key has been
  idle for `collective_ordering_head_retention_days` (a `wh_settings` value, default **7**, set from
  `Whizbang__Workers__Maintenance__Retention__CollectiveOrderingHeadDays`; see
  [database-side settings](../../operations/configuration/configuration-reference#database-side-settings)). The
  next collective on that key goes out unlinked and applies at once, which is right: its
  predecessor applied days ago. Pruning by idleness bounds the table by the keys in use.
- **The receiver applies at once** when the collective has no link, when it does not handle the
  predecessor's type (it would never receive it), or when it has already seen the predecessor:
  earlier in the same run, or in its event store and applied.
- **Otherwise it waits.** The collective, and everything behind it on the key, is held, and the
  collectives ahead of it in the run are completed. When the predecessor arrives, the two apply
  in the order they were sent, whichever was committed first here.
- **The wait is bounded.** `PerspectiveWorkerOptions.CollectivePredecessorWaitSeconds` (default
  **30**; zero or less turns waiting off) caps it, counted from the first run that found the
  predecessor missing. When it runs out the receiver logs a warning (EventId 74), counts it on
  `whizbang.collectives.predecessor_timed_out`, and applies the collective without its
  predecessor. Keep the wait well under the lease, since a held collective's rows are this
  instance's only while their lease lasts.
- **Wire-compatible both ways.** The link is two optional fields on the event, left out of the
  JSON when there is none, so an unlinked collective is written exactly as before. A collective
  from a publisher that sends no link (an older one, or a store without migration 190) reads
  back with none and applies as today; an older receiver ignores the fields.

A hand-written `ICollectiveEvent` carries no link; derive from `CollectiveEventBase` to get one.

### What this requires of the developer

The scope predicate and any handler cohort filter must be **a pure
function of the projection's persistent state and the event payload**.
No `DateTime.UtcNow`, no external lookups, no random numbers — the same
discipline event sourcing requires of a regular `Apply`. If you need a
moment-in-time threshold, capture it on the event payload at write time
(e.g. `e.OlderThan = clock.GetUtcNow()`), not at apply time.

### A collective apply stamps the records it reaches {#stamps}

{verified: CollectiveStampingSqlTests.ABatch_StampsEachRecordItUpdates_AnchoredAtTheRecordsLastFoldedEventAsync, CollectiveApplyProgressTests.Render_WithStamping_InsertsTheStamps_AndRepeatsThePredicateInTheUpdateAsync, CollectiveStampingSqlTests.ABatchThatWaitedOnARecordThatStoppedMatching_DoesNotApplyToItAsync, CollectiveStampingConvergenceTests.H01_SinkLate_LiveRewindAndRebuildAllHoldTheResetAfterTheLaterCreditAsync, CollectiveStampingConvergenceTests.H02_RunnerLate_WithASnapshotTakenAfterTheReset_AllHoldFiveAsync}

The live sink applies a collective on its own schedule, a batch at a time, while the perspective runner folds each
row's own events on its schedule. So the point in a row's history where live applied a collective is the row's state
**when the batch reached it**, which is not always where the collective's commit position would put it. Before
[#3028](https://github.com/whizbang-lib/whizbang/issues/3028), a replay placed the collective by commit order and
evaluated the predicate again on the replayed state, so live, a rewind from a snapshot and a rebuild could end with
three different rows, and a rebuild could fold a collective into rows live never reached, or miss rows it did.

Now the live apply **records its decision**. The batch statement that updates a batch of records inserts, in the same
statement, one **stamp** per record it updated (`wh_collective_stamps`):

| Stamp column | Holds |
|---|---|
| `model_key`, `row_id`, `life_id` | The record, and its [life](../perspectives/perspectives-with-actions#a-perspective-record-has-lives) |
| `apply_id` | The apply: one `[CollectiveApplyFor]` handler's apply of one collective |
| `seq` | A `CACHE 1` sequence, so the stamps of one record keep the order they were written in across backends |
| `anchor_event_id`, `anchor_commit_sequence` | The record's last folded event when the batch reached it: where the collective applies in the record's history |

Two rules make the stamp exact:

- **The anchor is the row the setters landed on.** The batch's `UPDATE` does not change the record's metadata, so its
  `RETURNING` gives the last folded event of the very row version it wrote.
- **The cohort predicate is repeated in the `UPDATE`'s own `WHERE`.** A batch that waited on a record's lock while the
  runner changed it decides on the version its setters land on, so a record that stopped matching while the batch
  waited is not updated, and the decision is a function of the anchor's state.

Stamping costs no statement and no round trip: the stamps are a data-modifying CTE of the batch statement that already
updates the records and moves the apply's [progress record](#resuming-an-apply).

The two worked cases from #3030, a sink and a runner each late, now give one answer everywhere:

| Case | Live | Rewind | Rebuild |
|---|---|---|---|
| Credit 100, a Reset the sink holds, Credit 5, then the sink applies the Reset (anchored at Credit 5) | 0 | 0 | 0 |
| Credit 100, Credit 5 the runner holds, the Reset applied (anchored at Credit 100), then Credit 5 folds | 5 | 5 (from any snapshot) | 5 |

```mermaid{caption="A batch updates the records it reaches and, in the same statement, stamps each at its last folded event; a replay later folds each stamp right after its anchor and evaluates no predicate." tests=["CollectiveStampingSqlTests.ABatch_StampsEachRecordItUpdates_AnchoredAtTheRecordsLastFoldedEventAsync", "CollectiveStampedReplayTests.AStampFoldsRightAfterItsAnchor_InStampOrder_WithItsHandlersSettersAlone_AndTheCollectiveLeavesTheMergeAsync"]}
sequenceDiagram
    participant Sink as Collective sink
    participant DB as Perspective table + wh_collective_stamps
    participant Replay as Rewind or rebuild
    Sink->>DB: one statement: UPDATE the batch WHERE scope AND cohort (repeated)
    DB-->>Sink: RETURNING id, life, last folded event
    Sink->>DB: same statement: INSERT one stamp per record (anchor = last folded event)
    Note over DB: The apply's progress record moves in that statement too
    Replay->>DB: read the row's stamps
    Replay->>Replay: fold the row's own events; after each anchor, apply that stamp's setters, in seq order
```

**Applies before stamping.** Stamping starts on a database once every live instance stamps, through the
[collective stamping gate](../../operations/infrastructure/migrations#collective-stamping); a new database starts with
it open. An apply decides once, when its progress record is created, whether it stamps, so an apply created before the
gate opened, or one an earlier release ran a batch of, stays **unstamped**. A replay folds an unstamped apply by
[the rule before stamping](#surviving-a-rebuild).
{verified: CollectiveStampingGateTests.AnApplyCreatedBeforeTheGateOpened_StaysLegacy_AfterItOpensAsync, CollectiveStampingSqlTests.ABatchAnEarlierReleaseRan_MarksTheApplyUnstamped_AndItStopsStampingAsync, CollectiveStampingConvergenceTests.H19_MixedFleet_OneBatchAppliedByTheEarlierRelease_MarksTheApplyPartialAsync}

Each record's metadata carries `LifeId`, the id of the event that started its life, and a stamp is keyed by it, so a
collective that reached one life of a stream is not folded into a later one.
{verified: CollectiveStampingConvergenceTests.H11_RowDeletedAndRecreated_CollectivesInBothLives_ConvergeAsync}

### Stamped applies on replay {#stamped-applies-on-replay}

{verified: CollectiveStampedReplayTests.AStampFoldsRightAfterItsAnchor_InStampOrder_WithItsHandlersSettersAlone_AndTheCollectiveLeavesTheMergeAsync, CollectiveStampedReplayTests.FromASnapshotWithAStampMark_FoldsTheStampsAboveIt_ThoseAnchoredAtItsEventFirstAsync, CollectiveStampedReplayTests.FromASnapshotWithNoStampMark_FoldsOnlyTheStampsAnchoredAtOrAfterItsEventAsync, CollectiveStampedReplayTests.AStampWhoseAnchorIsGone_FoldsAfterEveryEventCommittedAtOrBeforeIt_ElseAtItsCollectivesPositionAsync, CollectiveStampedReplayTests.APartlyStampedCollective_FoldsItsOtherHandlersByTheRuleBeforeStamping_AndItsStampedOneByItsStampAsync, CollectiveReplayRunnerTests.ARebuild_InterleavesTheRowsStampsByTheRowAsync}

Every replay (a [rewind](../perspectives/rewind), a rebuild in place, a rebuild of named streams and a blue-green
rebuild) folds a row's stamps the same way:

- Each stamp folds **right after its anchor**, applying that handler's setters, in stamp order when several share an
  anchor. **No predicate is evaluated**: the stamp is the decision live made.
- A row with no stamp of a stamped apply was **not reached**, and the replay folds nothing for it.
- A stamped apply **never folds by the commit-order rule**. A collective with some handlers stamped and others not
  folds the stamped ones by their stamps and the others by [the rule before stamping](#surviving-a-rebuild).
- A stamp whose anchor no longer folds (the event was removed from the history) folds after the last event committed
  at or before the anchor's commit sequence, or else at the collective's own position.

So live, a rewind from any snapshot and a rebuild from the stream's start produce the same row
([convergence](../../resilience/integrity-convergence-harness#collective-scenarios)).

**Snapshots record their stamp mark.** A snapshot records the highest stamp it holds (`stamp_mark`, beside the
[collectives mark](../perspectives/snapshots#collectives) it already recorded), read with the row in one statement. A
replay from it folds only the stamps above the mark. A snapshot an earlier release wrote, with no stamp mark, folds the
stamps anchored at its event or after it.

| The replay starts | It folds the stamped applies' |
|---|---|
| At the stream's start | Every stamp of the row |
| From a snapshot with a stamp mark | The stamps above the mark, those anchored at the snapshot's event first |
| From a snapshot with no stamp mark (an earlier release's) | The stamps anchored at the snapshot's event or after it |

**No snapshot fence for a stamped collective.** A collective the sink stamps is never in flight for a snapshot: its
stamps say exactly which records hold it. So the [snapshot deferral](#collective-replay-from-a-start) applies only to a
collective with an unstamped apply.
{verified: CollectiveStampedReplayTests.ACollectiveTheSinkWillStamp_IsNotInFlightWhileQueued_ButOneWithAnUnstampedApplyIsAsync, CollectiveReplayRunnerTests.ALiveSnapshot_RecordsTheRowsStampMark_LeavingOutTheStampsAnchoredAtTheEventItWroteAsync, CollectiveReplayRunnerTests.ARewindFromAStampMarkedSnapshot_StartsAtItsMark_AndItsSnapshotHoldsTheStampsFoldedBeforeItsLastEventAsync, TipSnapshotStoreTests.BothCollectiveMarks_AreWrittenWithTheSnapshot_FloorOrTip_AndReadBackAsync}

**A stamp's collective is read by its id, wherever it is now.** The replay reads the collective a stamp names from the
hot store, or from its tenant's archive. Every rebuild also reads the collective streams [archived
whole](#archived-collective-streams), whatever it chose for archived data. A replay that needs a stamped collective it
cannot read (its stream purged, or its archive deleted) **fails and names it**, leaving the row as it was, instead of
rebuilding the row without it ([#3031](https://github.com/whizbang-lib/whizbang/issues/3031)). Its stream
[keeps its history](#a-collective-stream-keeps-its-history) while a stamp needs it, so this happens only when the
history went past the gates (removed outside Whizbang, or before migration 1360); a collective an operator [forced away](#forcing-a-purge) is reported as a
[loss](#a-collective-whose-payload-is-gone) instead:

```text{title="A replay that cannot read a stamped collective" description="The replay fails naming the collective and leaves the row as it was." tests=["CollectiveStampedReplayTests.AStampedCollectiveThatCannotBeRead_FailsTheReplay_NamingItAsync", "CollectivePayloadLossTests.ARewindOfARowStampedByACollectiveWhoseArchiveWasDeleted_FailsNamingIt_AndTheLossIsLoggedAsync"]}
A replay of {Model} row {RowId} folds collective {ids}, which reached the row live, but its event can no longer be read: its stream was purged or its archive deleted (#3031). The row is left as it was rather than rebuilt without it.
```

A stamp whose apply record is gone fails the same way, naming the apply.
{verified: CollectiveStampedReplayTests.AStampedCollectiveTheMergeDidNotRead_IsReadByItsId_FromTheHotStore_OrTheArchiveOfItsTenantAsync, CollectiveStampedReplayTests.AStampWhoseApplyRecordIsGone_FailsTheReplay_NamingTheApplyAsync, CollectiveReplayOrderingTests.Interleave_InARebuild_ListsTheCollectiveStreamsArchivedWhole_WhateverItChoseForArchivedDataAsync}

**A custom executor or snapshot store.** A replay folds a stamp through `ICollectiveInMemoryExecutor.ApplySettersToRow`
and decides an apply again through `Matches`; the defaults refuse (`NotSupportedException`), so a custom executor
implements both. A custom `IPerspectiveSnapshotStore` implements the `CreateSnapshotAsync` and `CreateTipSnapshotAsync`
overloads that take `CollectiveSnapshotMarks` and reads `PerspectiveSnapshotFloor.StampMark` back, or its snapshots
record no stamp mark.
{verified: CollectiveStampedReplayTests.AnExecutorWrittenBeforeStamping_RefusesToFoldAStamp_AndAStampedFold_IsItsCollectivesScopeAsync}

### A history change decides again {#a-history-change-decides-again}

{verified: CollectiveStampedReplayTests.AHistoryChange_ReDecidesTheStampsWhoseCutIsAtOrAfterIt_AtTheirAnchors_AndFoldsTheOthersAsStampsAsync, CollectiveStampedReplayTests.ARedecision_FoldsTheSettersWhenThePredicateMatchesAtTheCut_ElseNothing_AndRecordsWhichAsync, CollectiveStampedReplayTests.AReDecidedStampWhoseAnchorIsGone_IsDecidedAtItsCommitOrderCut_AnchoredAtTheEventThereAsync, CollectiveStampedReplayTests.AMarkerWhoseCommitOrderCutIsAtOrAfterTheChange_IsDecidedThere_AsNotReachedBeforeAsync, CollectiveStampedReplayTests.Markers_AreReadInPages_EachAfterTheLastOfThePreviousAsync, CollectiveStampedReplayTests.WithNoHistoryChange_NoMarkerIsRead_AndEveryStampFoldsAsRecordedAsync}

A recorded decision stands until the row's **history changes** under it: an event lands behind the row's cursor, the
stream is re-sequenced, or an event is removed. A decision made on a history that no longer exists is then decided
again, by the rewind that applies the change, and only for the applies whose cut that change can reach.

**Where the history changed.** Each path that changes a stream's history records where, on the rewind flag it sets
(`history_changed_at` on the perspective cursor, the earliest change while the flag is set):

| Path | Records |
|---|---|
| A received event stored behind its cursor | That event |
| A local event queued behind its cursor | That event |
| A straggler found at completion | The straggler |
| A received-stream [re-sequence](../../operations/infrastructure/resequencing-received-streams) | The lowest slot it moved |
| A removal that moves a cursor back (a retired type's purge, or the superseding reaper when the reaped older copy sat above the newer one) | The event the cursor moved back to; a move forward records nothing |

{verified: ReconcileRewindDeclarationSqlTests.AReceivedEventStoredBehindItsCursor_RecordsWhereTheHistoryChanged_TheEarliestWhileTheFlagIsSetAsync, PerspectiveWorkStreamVersionSqlTests.ALocalEventQueuedBehindItsCursor_RecordsWhereTheHistoryChanged_ReplacingOneAClearedFlagLeftAsync, ReceivedStreamResequenceSqlTests.AStragglerFoundAtCompletion_RecordsWhereTheHistoryChangedAsync, ReceivedStreamResequenceSqlTests.AReSequence_RecordsTheLowestSlotItMoved_AsWhereTheHistoryChangedAsync, RetiredEventTypePurgeSqlTests.Retire_ACursorOnARetiredEvent_StepsBackToTheEventBeforeIt_AndTheStreamIsPurgedAsync, SupersedingEventReaperSqlTests.Reap_ACursorOnAnOlderCopyStoredAboveTheNewest_MovesBackToTheNewest_AndTheOlderIsReapedAsync}

**What the rewind decides.** A rewind that carries a change point decides again every apply whose cut is at or after it:

- **A stamp** at its anchor, or, when its anchor no longer folds, after the last event committed before it.
- **An apply that did not reach the row** (completed, or past the row, with no stamp) at its commit-order cut: after
  every event of the row the collective was committed after. These are read in pages of 1,000.

The predicate is evaluated on the row **as the rewind folded it at that point**. A match folds the setters and writes
the stamp at the new anchor; no match folds nothing and deletes the stamp. A handler the current release no longer has
reaches nothing.

**Written with the row.** The decisions are written in the statement that writes the row, guarded by the row's version,
so a refused row write writes no decision. That statement also deletes the row's snapshots taken after the rewind's
start, and the rewind takes no snapshot of its own. A rewind with no change point (an operator rewind, a fan-out's late
apply, a carried flag) decides nothing and folds the stamps as recorded.
{verified: CollectiveReplayRunnerTests.ARewindThatDecidesAgain_WritesEachDecisionWithTheRow_InFoldOrder_AndTakesNoSnapshotAsync, DapperCollectiveDecisionWriteTests.AWriteCarryingDecisions_RestampsReached_DeletesNotReached_CountsANewStamp_AndDropsTheSnapshotsAfterItsStartAsync, DapperCollectiveDecisionWriteTests.AWriteCarryingNoDecisions_AndAnUnboundCommand_WriteTheRowAloneAsync, CollectiveStampingRetentionTests.H30_SnapshotAboveAReDecisionPoint_IsDeletedByTheRewindAsync}

```mermaid{caption="A late event lands behind the cursor and records where the history changed; the rewind that applies it decides again each apply whose cut is at or after that point, on the row as folded there, and writes the decisions with the row." tests=["CollectiveStampedReplayTests.AHistoryChange_ReDecidesTheStampsWhoseCutIsAtOrAfterIt_AtTheirAnchors_AndFoldsTheOthersAsStampsAsync", "CollectiveReplayRunnerTests.ARewindThatDecidesAgain_WritesEachDecisionWithTheRow_InFoldOrder_AndTakesNoSnapshotAsync", "CollectiveStampingConvergenceTests.H03_LateArrivalBeforeAReachedMarker_ChangingThePredicatesField_ReDecidesAndDeletesTheStampAsync"]}
flowchart TD
  A["Late event stored behind the cursor"] --> B["Rewind flag set, history_changed_at = that event"]
  B --> C["Rewind replays the row from below the change"]
  C --> D{"Apply's cut at or after the change?"}
  D -- no --> E["Fold the stamp as recorded"]
  D -- yes --> F{"Predicate on the row as folded at the cut"}
  F -- match --> G["Fold the setters; stamp at the new anchor"]
  F -- no match --> H["Fold nothing; delete the stamp"]
  E --> W["One statement: the row, its decisions, its later snapshots deleted"]
  G --> W
  H --> W
```

The [worked example](#why-this-is-better-than-snapshot-determinism) above is this path: `j₁₁` was not reached, its late
event lands behind its cursor before the collective's commit-order cut, and the rewind decides the apply again there.

**A removal that lowers the row's position (H07).** When a removal moves history back below the row's recorded
position, the rewind's write lowers the recorded position to its frontier when that frontier is at or above the change
point, so the ordering guard does not refuse the rewind. For a [versioned apply target](../perspectives/versioned-apply)
"at or above" is by stream position: the write's event at or after the change point's event in the stream, by the
version the store holds each at, and by commit sequence only when they are not events of one stream (#3153). An
ordinary late event's change point carries a fresh commit sequence, above the row's, so it never lowers it; every other
write keeps the ordering guard as it is.
{verified: DapperRowHistoryChangeGuardTests.AReplayWrite_LowersTheRecordedPosition_OnlyToAFrontierAtOrAboveARemovalsChangePoint_NeverAnOrdinaryLateEventsAsync, DapperRowHistoryChangeGuardTests.AReplayWriteOfAVersionedRow_LowersItsRecordedEvent_OnlyToOneAtOrAfterTheChangePointInTheStreamAsync, CollectiveStampingConvergenceTests.H07_RewriteRemovesTheAnchor_ReDecidesAtTheCommitOrderCutOfTheAnchorAsync}

**A rebuild leaves deciding to the rewind.** A rebuild folds the recorded decisions and decides none again, so its
cursor write keeps a rewind flag that carries a change point, whether it was set before the rebuild or while it ran;
the rewind still runs after the rebuild and decides. A flag with no change point is cleared as before.
{verified: CollectiveStampingConvergenceTests.ARebuild_BeforeTheRewindAHistoryChangeAsksFor_LeavesThatRewindToDecideAsync, CollectiveStampingConvergenceTests.AHistoryChangeFlaggedWhileARebuildRuns_IsDecidedByTheRewindAfterItAsync, ArchivedStreamRebuildSqlTests.Completer_KeepsARewindFlagThatSaysWhereTheHistoryChanged_AndClearsAnyOtherAsync, StrictOrderRebuildHoldSqlTests.Completing_KeepsARewindFlagThatSaysWhereTheHistoryChanged_AndClearsAnyOtherAsync}

**How many.** Each rewind records how many applies it decided again in `whizbang.collective.redecisions_per_rewind`
(tag `model`), and warns, naming the row, above `RedecisionWarnThreshold` (default 1,000,
[`Whizbang:Collectives`](../../operations/configuration/configuration-reference#collectives)). It decides them all
either way: a rewind is one unit.
{verified: CollectiveStampedReplayTests.ARewindThatDecidesAgain_RecordsHowMany_AndWarnsNamingTheRow_AboveTheThresholdAsync}

### A collective whose payload is gone {#a-collective-whose-payload-is-gone}

{verified: CollectivePayloadLossTests.ACollectiveAppliedBeforeStamping_WhosePayloadIsGone_IsLeftOut_RecordedOnceNamingIt_AlertedAndCounted_AndTheRebuildReportsItAsync, CollectiveLossesSqlTests.Losses_AreTheUnstampedAppliesNothingHolds_RecordedOnce_ATenantlessOneOnlyWhereAnArchiveWasDeletedAsync, CollectiveReplayLossesTests.ARebuildResult_SaysHowItEnded_LossesNeverAPlainSuccessAsync}

A collective applied **before stamping** whose payload is gone (its stream archived and the archive deleted, or
purged) cannot be folded, and nothing says which rows it reached. It does not fail the replay. The first replay that
meets it:

- records the loss on its apply (`payload_lost_at` on `wh_collective_apply_progress`), once;
- raises one error naming the collective, its apply, its handler, tenant and model;
- counts it in `whizbang.perspective.collective_replay.collectives_lost`.

```text{title="A lost legacy collective" description="The one Error a lost collective raises, by the replay that recorded it." tests=["CollectivePayloadLossTests.ACollectiveAppliedBeforeStamping_WhosePayloadIsGone_IsLeftOut_RecordedOnceNamingIt_AlertedAndCounted_AndTheRebuildReportsItAsync"]}
Collective {CollectiveId} (apply {ApplyId}, handler {EntryKey}) of tenant {TenantId} was applied before stamping and can no longer be read: its stream was archived and the archive deleted, or purged. Replays of {ModelName} leave it out, so rows rebuilt or rewound lack it (#3031). The loss is recorded on the apply; this is its one alert
```

Every replay after that leaves it out, without another alert. A rebuild that met one reports
[`RebuildOutcome.CompletedWithRecordedLosses`](../perspectives/rebuild#reading-the-result), with the losses in
`RebuildResult.RecordedLosses`, and never a plain success.

A stamped collective cannot be lost by accident: its stream [keeps its history](#a-collective-stream-keeps-its-history)
while a stamp needs it, and a replay that needs one it cannot read [fails and names it](#stamped-applies-on-replay). The
one way to lose it is an operator's [forced purge](#forcing-a-purge), which records the loss first. A replay that meets
a stamped collective forced away handles it as a lost legacy collective: it leaves it out, raises one error per
collective, counts it in `collectives_lost`, and a rebuild reports `CompletedWithRecordedLosses`.
{verified: CollectivePayloadLossTests.AStampedCollectiveWhoseStreamWasForcedAway_IsLeftOut_RecordedOnceNamingIt_AlertedAndCounted_AndTheRebuildReportsItAsync}

```text{title="A stamped collective forced away" description="The one Error a stamped collective an operator purged with ForceCollectiveLoss raises." tests=["CollectivePayloadLossTests.AStampedCollectiveWhoseStreamWasForcedAway_IsLeftOut_RecordedOnceNamingIt_AlertedAndCounted_AndTheRebuildReportsItAsync"]}
Collective {CollectiveId} (apply {ApplyId}, handler {EntryKey}) of tenant {TenantId} can no longer be read: an operator purged its stream with ForceCollectiveLoss, and its loss report names it. Replays of {ModelName} leave it out, so the rows it reached, rebuilt or rewound, lack it (#3028 D8). This is its one alert
```

### Stamp retention {#stamp-retention}

{verified: CollectiveStampPruneTests.ThePrune_RefusesAboveTheFloor_AndStopsAtItsBudgetAsync, CollectiveStampPruneTests.AStreamThatKeepsItsHistory_HasNoFloor_SoNoStampIsPrunedAsync, CollectiveStampPruneTests.ACoveredSnapshot_IsAFloorOnlyWhenItsPerspectiveHasNoUncoveredOneAsync, CollectiveStampPruneTests.WithNoSnapshotAReplayCanStartFrom_EveryStampOfTheStreamIsBelowTheFloorAsync, CollectiveStampPruneTests.ThePrune_ExaminesAtMostItsBudgetOfStreams_AndResumesAfterThemAsync, CollectiveStampPruneTests.TheStep_RecordsTheStampsTotal_ThePrunableAndPruned_AndTheOldestHeldAgeAsync, CollectiveStampingRetentionTests.H17_AnchorPurgedBelowAFloorSnapshot_ThePruneRefusesAboveTheFloorAsync}

A stamp is a decision a replay folds, so it is kept while **a replay of its record can start below it**. That point is
the record's **replay floor**:

| The record's stream | Its floor | Stamps kept |
|---|---|---|
| Keeps its history (hot, or archived and the archive still there) | None: a replay can start at the stream's first event | Every stamp |
| Its archive was deleted, and a snapshot a replay can start from remains | The lowest [stamp mark](#stamped-applies-on-replay) of those snapshots: per perspective, the snapshots no archive covers, or, when it has none, the covered ones at or above the archive's cut | The stamps above the floor |
| Its archive was deleted, and no snapshot can start a replay | Every stamp is below it | None |

The **`collective-stamp-prune`** [maintenance step](../workers/maintenance-steps#collective-stamp-maintenance) deletes
the stamps at or below their record's floor, and never one above it. It walks the stream lifecycle ledger in key order
from a cursor it keeps (`wh_settings` key `collective_stamp_prune_cursor`) and starts over when it reaches the end, so the
ledger gains no index and its appends stay heap-only. Each batch is one transaction that reads at most
`StampPruneBatchSize` ledger rows and deletes at most as many stamps (default 1,000); a cycle runs at most
`StampPruneMaxBatchesPerCycle` batches (default 50, so about 50,000 stamps a cycle), and a stream the budget stopped in
is taken first next cycle. Both are under [`Whizbang:Collectives`](../../operations/configuration/configuration-reference#collectives).
The same batch prunes the closed, caught-up [absence](#absences) records whose floor has passed their return.
{verified: CollectiveStampPruneTests.ThePrune_TakesTheClosedCaughtUpAbsencesTheFloorPassed_WithinItsBudgetAsync, CollectiveStampPruneTests.ThePrune_AsksTheAbsencesExtensionPoint_WithTheBudgetItsStampsLeftAsync}

Each cycle sets three gauges and a counter ([metrics](../../operations/observability/metrics#collective-stamps)):
`whizbang.collective.stamps.total` (the planner's estimate, both stamp tables), `.prunable`, `.pruned`, and
`.oldest_above_floor_age`. **An age that keeps growing means floors do not advance**: stamps grow with every collective
until a stream's history is archived and its archive deleted, which is expected for history kept forever and a signal
otherwise.

**Stamps move with their history.** Archiving a stream's prefix, or the whole stream, moves the stamps anchored in the
archived history into `wh_collective_stamps_archive` (migration 1361), keyed as they were. The archive's own function
(`wh_archive_stream`, migration 1363) moves them, in the archive's transaction, once, so every caller and
[either archive store](../events/archive-store#writing-an-archive) moves them the same way and the hot table holds only
the stamps of hot history. Every replay, rewind and rebuild reads a record's stamps from both tables, so a replay that
reads its history through the archive folds the archived stamps where they belong. With an object (blob) archive store
the archived stamps stay in the Postgres table for now; moving them into the archived objects is
[#3114](https://github.com/whizbang-lib/whizbang/issues/3114).
{verified: CollectiveStampArchiveTests.AnArchivedPrefixsStamps_MoveBesideIt_AndARebuildReadsThemThroughTheArchiveAsync, CollectiveStampArchiveTests.AStreamArchivedWhole_TakesEveryAnchoredStampWithIt_InEitherStoreAsync, CollectiveStampArchiveTests.AnArchiveThroughEitherStore_MovesTheStampsOnce_InTheArchivesOwnCallAsync, CollectiveStampArchiveTests.TheArchiveFunctionItself_MovesTheStampsAnchoredInWhatItArchivedAsync, CollectiveStampPruneTests.ThePrune_TakesArchivedStampsBelowTheFloor_AndRefusesThoseAboveAsync, CollectiveStampingRetentionTests.H16_AnchorArchivedByPrefix_ARewindThroughTheArchiveFoldsTheStampAsync}

A [restore](../events/archive-store#restoring-an-archive) brings the archived stamps back with the history they are
anchored in. Deleting the archive deletes the archived stamps its new floor has passed, once the
[gates](#a-collective-stream-keeps-its-history) let the deletion through.

**An eviction keeps a record's stamps.** A [row-retention](../perspectives/row-retention#what-an-eviction-removes)
eviction removes the record and keeps its events hot, so the wake that rebuilds it, and any rebuild, still fold its
stamps.
{verified: CollectiveStampingRetentionTests.H26_EvictedRow_KeepsItsStamps_ForTheReplaysItsHistoryStillAllowsAsync}

**A purge takes them.** An operator [stream purge](../../operations/infrastructure/purging-streams#collective-streams)
deletes the stamps of the records it removes (from both tables, reported as `wh_collective_stamps`), and a
`ModelAction.Purge` deletes the stamps of every life of its record.
{verified: CollectiveRetentionGateTests.APurgeOfAStampedRecord_TakesItsStampsWithItAsync, CollectiveRetentionGateTests.AnApplyWhoseStampsAreArchived_HoldsItsStream_AndAPurgeTakesARecordsArchivedStampsAsync, CollectiveStampingRetentionTests.H24_ErasureOfAStampedStream_RemovesItsStampsAsync, CollectiveCoverageAbsenceTests.H48_PurgeThenResurrect_NoCatchUp_AndThePurgeRemovesTheStampsAsync}

**The stamps-by-apply index.** Every question of the form "does this apply still hold a stamp" is one index read on each
table (`ix_collective_stamps_apply`, `ix_collective_stamps_archive_apply`, migrations 1360 and 1361), never the `stamps`
count on the apply record, which is an upper bound (the records selected, not the records stamped). The collective-stream
gate, the apply-record sweep and the prune ask it. The index costs about 5% more WAL on the stamping batch and about
22 MB per million stamps; the design first left it out (decision D13 of
[#3028](https://github.com/whizbang-lib/whizbang/issues/3028)), and the owner reversed that so the checks stay bounded
as stamps grow and move into the archive.
{verified: CollectiveRetentionGateTests.AStampedApplyStillRunning_HoldsItsStream_AndOneWhoseStampsAreGoneDoesNotAsync}

### A collective stream keeps its history {#a-collective-stream-keeps-its-history}

{verified: CollectiveRetentionGateTests.APurge_WithLiveStampsOrOpenAbsences_IsRefusedAsync, CollectiveRetentionGateTests.AnArchiveDeletion_OfACollectiveStreamAnApplyNeeds_IsRefused_NamingTheAppliesAsync, CollectiveRetentionGateTests.AnObjectArchiveDeletion_OfACollectiveStreamAnApplyNeeds_IsRefused_AndKeepsItsObjectsAsync, CollectiveRetentionGateTests.AnArchiveDeletion_RemovesItsArchivedStamps_OnlyWhenTheGatesAllowAsync, CollectiveRetentionGateTests.AnAbsence_AwaitsAnApply_OnlyWhileTheRecordsReturnMayStillCatchItUpAsync, CollectiveRetentionGateTests.AnApplyRecord_NamesItsCollectivesStream_HotOrArchivedAsync, CollectiveStampingRetentionTests.H21_CollectiveStreamPurgeWithLiveStamps_IsRefused_AndADeletedArchiveIsReportedAsync}

A stamp names its collective, and a replay reads the setters from the collective's event. So a collective's stream must
keep its history while any apply of it still needs the payload. An apply **needs its collective's stream** while:

- **it holds a stamp**, hot or archived (one index read, above);
- **it is stamped and unfinished**: it will stamp the records it has still to reach; or
- **an absence awaits it**: a record [away from the covered set](#absences) whose return will catch the apply up (an
  apply that defers that state, in the record's tenant, whose collective committed after the record left or was in
  flight then), until its catch-up has passed the apply.

Each apply record names the stream its collective is stored on (`collective_stream_id`, filled when the record is
created from the stored event, hot or archived, migration 1360), so the gate finds a stream's applies whichever store
holds it now.

Three gates hold the stream:

| Path | While an apply needs the stream |
|---|---|
| Automatic retention | Never purges a collective's stream (decision D8) |
| Deleting its archive (`IArchiveStore.DeleteAsync`, `wh_delete_stream_archive`) | Refused: nothing is deleted, the call returns 0, and one warning names the applies. A blob archive keeps its objects |
| An operator [stream purge](../../operations/infrastructure/purging-streams#collective-streams) | Refused before any batch runs: `CollectiveStreamRetainedException` names the applies, and `whizbang.collective.stream_purge_refused` counts it, unless [forced](#forcing-a-purge) |

The apply-record sweep holds the other end: the
[`purge_collective_apply_progress`](../workers/maintenance-steps#ledger-retention) task never deletes an apply record a
stamp still names, or one an open absence may still need.
{verified: CollectiveRetentionGateTests.AStampedApplyStillRunning_HoldsItsStream_AndOneWhoseStampsAreGoneDoesNotAsync}

```mermaid{caption="The retention gates: automatic retention never purges a collective's stream; an archive deletion and an operator purge ask whether any apply still needs it, and only a forced purge goes ahead, recording the loss." tests=["CollectiveRetentionGateTests.APurge_WithLiveStampsOrOpenAbsences_IsRefusedAsync", "CollectiveRetentionGateTests.AnArchiveDeletion_OfACollectiveStreamAnApplyNeeds_IsRefused_NamingTheAppliesAsync", "CollectiveRetentionGateTests.AForcedPurge_RecordsALossReport_AndPurgesAsync", "CollectiveStampPruneTests.ThePrune_RefusesAboveTheFloor_AndStopsAtItsBudgetAsync"]}
flowchart TD
  A["Remove a collective's stream history"] --> B{"Which path?"}
  B -- "automatic retention" --> N["Never: collective streams are not purged automatically"]
  B -- "delete its archive" --> G{"Does an apply still need it?<br/>(stamps, unfinished, awaited by an absence)"}
  B -- "operator stream purge" --> P{"Does an apply still need it?"}
  G -- yes --> R1["Refused: returns 0, warning names the applies"]
  G -- no --> D["Archive deleted; archived stamps below the new floor go with it"]
  P -- no --> PU["Purged, with the stamps of the records it removes"]
  P -- yes --> F{"ForceCollectiveLoss?"}
  F -- no --> R2["CollectiveStreamRetainedException;<br/>stream_purge_refused + 1"]
  F -- yes --> L["Loss report recorded, payload_lost_at set;<br/>stream_purge_forced + applies; purged"]
  D --> S["collective-stamp-prune deletes stamps at or below each record's floor"]
```

#### Forcing a purge {#forcing-a-purge}

{verified: CollectiveRetentionGateTests.AForcedPurge_RecordsALossReport_AndPurgesAsync, CollectiveRetentionGateTests.AForcedDryRun_CountsTheLosses_AndRecordsNothingAsync, CollectiveStreamRetainedExceptionTests.TheRefusal_NamesEachApply_WhyItNeedsTheStream_AndHowToForceItAsync}

A purge that must go ahead sets `StreamPurgeRequest.ForceCollectiveLoss`. In each batch it records a **loss report**
first: one row per apply it takes the payload of (`wh_collective_retention_losses`: who, why, the stream, the apply, the
collective, whether it held stamps), and `payload_lost_at` on each apply record. It counts the applies in
`whizbang.collective.stream_purge_forced`, logs one warning per batch, and purges. A forced dry run counts the losses
and records nothing. The flag changes nothing for a purge of a stream no apply needs.

```csharp{title="A forced purge records the loss" description="From CollectiveRetentionGateTests: the purge goes ahead, and the loss report names the apply it took the payload of." framework="NET10" category="Operations" difficulty="ADVANCED" tags=["collective-events", "stream-purge", "retention", "ForceCollectiveLoss"] testFile="tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveRetentionGateTests.cs" testMethod="AForcedPurge_RecordsALossReport_AndPurgesAsync" tests=["CollectiveRetentionGateTests.AForcedPurge_RecordsALossReport_AndPurgesAsync"]}
var purger = new PostgresStreamPurger(_ => sql.OpenConnectionAsync(), logger: logger) { CollectiveMetrics = meters.Metrics };

var report = await purger.PurgeAsync(_request([stream]) with { ForceCollectiveLoss = true });

// report.Totals["wh_collective_retention_losses"] == 1, payload_lost_at is set on the apply,
// the stream's events are gone, and whizbang.collective.stream_purge_forced counted 1.
```

Every replay of a record a lost apply reached then [leaves it out and reports it](#a-collective-whose-payload-is-gone),
once per collective, and a rebuild that met one ends `CompletedWithRecordedLosses`.

### Surviving a rebuild {#surviving-a-rebuild}

:::updated
Where a replay places a collective, which rows it folds it into and the snapshot fence, as this section and
[rewinds and rebuilds from a snapshot](#collective-replay-from-a-start) describe them, are the rules for an apply
recorded **before stamping**: one created before the [stamping gate](../../operations/infrastructure/migrations#collective-stamping)
opened, or one an earlier release ran a batch of. A stamped apply folds by its [stamps](#stamped-applies-on-replay)
instead, and never by the commit-order rule. The seam, the archived collective streams, the checkpoint and the compiled
specs below serve every replay.
:::

The rebuilder replays each perspective's own `Apply()`
events per stream and **never runs the set-based collective SQL path**,
so a collective mutation would be lost on rebuild without a dedicated
seam. `ICollectiveReplayApplier` (default `CollectiveReplayApplier`)
supplies it: during a rebuild it loads the tenant's persisted collective
events for the model being rebuilt, folds them into each stream's event
list, and lets the replay order place them among the per-stream events:
by commit sequence, and an unstamped collective by its id, the replay's one
documented fallback, since collectives of different streams share no stream
position ([#2551](https://github.com/whizbang-lib/whizbang/issues/2551)); collectives that share an
[ordering key](#ordering-key) are then put in commit order among themselves,
the order the live sink applied them in. For each matching `[CollectiveApplyFor]` entry it invokes the
handler for the spec and hands it to the per-model, **driver-neutral**
`CollectiveInMemoryExecutor<TModel>`, which evaluates the
self-referential `Where` and applies the setters to the one in-memory
row. (The `ICollectiveQuery` it passes throws on use — replay-safe specs
never reach for a sibling, enforced by `WHIZ106`.) Tenant scoping is
essential: a collective for a global template G in tenant A must never
fold into tenant B's row for the same G.

**This holds for every rebuild scope, including a rebuild narrowed to
specific streams.** The seam sits inside the single per-stream replay
path that every mode goes through, and the collective events are found
by tenant and model rather than by being present in the rebuild's stream
set. So a rebuild of one stream folds in the collectives that cross it
exactly as a rebuild of the whole perspective does, and a caller does
**not** have to discover and include the collective events' own streams
in the request. Reading the rebuilder alone suggests the opposite —
it replays the physical streams it was given, and a collective event
lives on its own stream — so this is worth stating plainly: the
interleave, not the stream set, is what makes a collective survive.

The order is a guarantee, not an accident of iteration. Within a row's
replay, the merge places each collective among that stream's own events
by commit order alone (#3192): the collectives are put in commit order
first (the stamped ones by commit sequence, then the unstamped ones,
which the stamper will number after every stamped event, by stream
version), and each is placed among the row's events by
[the follows rule](#collective-replay-from-a-start) below. That is the order the live sink applied them in.
An id decides nothing but a tie: two unstamped collectives of different
streams, which no commit order relates yet, are put in the order of
their ids' canonical text so the replay is deterministic. An id is
never compared with a commit position: a derived id keeps its cause's
timestamp, so a rename derived from an older cause can sort before an
event it committed after, and placing it by id folded it before that
event, so the replay ended on the event's value where live ended on the
rename's.
{verified: CollectiveReplayOrderingTests.Interleave_CollectivesOfDifferentStreams_FoldInCommitOrder_NotByIdAsync, CollectiveReplayOrderingTests.Interleave_TwoUnstampedCollectives_FoldInStreamOrder_NotByIdAsync, CollectiveReplayOrderingTests.Interleave_AnUnstampedCollective_FoldsAfterTheStampedOnesAsync, CollectiveReplayApplierCoverageTests.InterleaveAfterAsync_AStampedCollectiveBelowTheStampedEvent_PrecedesItAndTheUnstampedOneAfterIt_WhateverTheIdsAsync, FanOutReplayIntegrationTests.Rebuild_WithTheStamperBehind_FoldsAnUnstampedRenameAfterTheStampedEventItCommittedAfter_AsLiveAsync} The order in which *rows* are
rebuilt is unspecified and does not matter, because each row's replay
carries the cross-stream events it needs.

A collective is folded after every stream event it was committed after,
wherever the replay places that event. A stream's replay order does not
always rise with its commit sequence: a late-arriving event replays at
its origin position, ahead of older events committed before it arrived.
Placing a collective before the first stream event committed after it
would put it ahead of such a late event and of the older events
replaying after it, which would then overwrite the collective's change
while the rebuild reported success. "Committed after" is decided by
commit sequences alone, by the follows rule: a collective precedes the
events after a point when it follows none of them, judged against the
lowest stamped sequence among them, and an unstamped collective follows
every event, so it folds last. Rebuild a
perspective that has collective applies and late-arriving events to
correct rows an earlier rebuild wrote.
{verified: CollectiveReplayApplierCoverageTests.InterleaveAfterAsync_WithALateEventReplayedAtItsOrigin_KeepsEachCollectiveAfterEveryEventItFollowedAsync, CollectiveReplayApplierCoverageTests.InterleaveAfterAsync_WithAnUnsequencedLateEvent_KeepsEachCollectiveAfterEveryEventItFollowedAsync, CollectiveReplayApplierCoverageTests.InterleaveAfterAsync_AStampedCollectiveBelowTheStampedEvent_PrecedesItAndTheUnstampedOneAfterIt_WhateverTheIdsAsync}

For an operator this is the property that makes a targeted repair safe:
replaying a known-stale row through its perspective reproduces the
collective mutations that row received, so a repair scoped to a handful
of streams does not quietly drop them.

#### Rewinds and rebuilds from a snapshot {#collective-replay-from-a-start}

{verified: CollectiveReplayRunnerTests.ARewindWithoutASnapshot_FoldsTheCollectivesFromTheStreamsStart_WithoutMovingTheCheckpointAsync, CollectiveReplayRunnerTests.ARewindFromASnapshot_FoldsTheCollectivesCommittedAfterTheSnapshotsEventAsync, CollectiveReplayRebuildIntegrationTests.Rewind_WithoutASnapshot_FoldsTheCollectives_AndCheckpointsOnTheRowsOwnEventAsync, CollectiveReplayRebuildIntegrationTests.Rewind_FromASnapshot_FoldsTheCollectivesCommittedAfterItAsync, CollectiveReplayRebuildIntegrationTests.Rewind_FromASnapshot_DoesNotFoldAgainACollectiveCommittedBeforeItAsync, CollectiveReplayRebuildIntegrationTests.Rebuild_ByDefault_FromTheNewestLiveSnapshot_FoldsACollectiveCommittedAfterItAsync, CollectiveReplayRunnerTests.ARewindsCatchUpPasses_FoldEachCollectiveOnce_AndNeverAnchorTheReadOnOneAsync, CollectiveReplayRunnerTests.ARewindFromASnapshotThatRecordsItsCollectives_StartsFromItsMarkAsync, CollectiveReplayRebuildIntegrationTests.Rewind_FromASnapshotThatRecordsItsCollectives_FoldsACollectiveCommittedBeforeItsEvent_ThatWasInFlightAsync, CollectiveReplayRebuildIntegrationTests.Rewind_FromASnapshotThatRecordsItsCollectives_DoesNotFoldAgainACollectiveCommittedAfterItsEvent_ThatItHoldsAsync}

A [rewind](../perspectives/rewind) replays one row, from a snapshot or from its stream's start. A default rebuild of a
stream [archived through a prefix](../perspectives/rebuild#archived-data-per-stream) starts from the stream's newest
live snapshot through the same replay. Both fold the row's collectives as a full rebuild does: merged among the
stream's events in commit order, through the same merge. Where the replay starts decides which collectives it folds:

| The replay starts | It folds |
|---|---|
| At the stream's start (no snapshot) | Every collective of the row's tenant for the model |
| From a snapshot that records a [collectives mark](../perspectives/snapshots#collectives) H | The collectives stamped past H, and every unstamped one, whatever their position against the snapshot's event |
| From a snapshot that records no mark (taken before migration 275) | Only the collectives committed after the snapshot's event, by its commit sequence wherever the event now lives |

**"Committed after the start" is one rule, by commit sequences alone** (#3154). The start's position is the snapshot's
collectives mark when it records one, else the snapshot event's commit sequence, read wherever that event lives: the hot
store, the table archive, or the object archive's position index ([version questions](../events/archive-store#version-questions)).
Then:

- **A start that names no position** (the stream's start) is followed by every event.
- **An unstamped event follows every start**: the stamper numbers it after every event it numbered before.
- **A stamped event follows a stamped start** only when its commit sequence is higher, and **never follows an unstamped
  start**: it was numbered first.
- **An unstamped collective follows an unstamped start**, so it folds; their order is not decided yet.

The rule is `CollectiveReplayStart.FollowsStart` in C# and `wh_collective_follows_start` in SQL (migration 1450), held
to one answer over every case by a test, and the [missed fan-out lookup](../perspectives/multi-stream#live-comes-out-as-replay)
asks the same function. No id is compared: before #3154 both fell back to comparing ids when the start or the
collective carried no commit sequence, and a derived id sorts by its cause's timestamp, not by when it committed.
{verified: CollectiveFollowsStartAgreementTests.FollowsStart_InCSharpAndInSql_AgreeOnEveryCaseAsync, CollectiveFollowsStartAgreementTests.AStartsFollows_AndTheLookupsNaming_AgreeOnEveryCaseAsync, CollectiveReplayRunnerTests.AReplayFromTheStart_FollowsEveryCollectiveAsync, CollectiveReplayRunnerTests.AStart_IsFollowedByEveryUnstampedCollective_WhateverItsIdAsync, CollectiveReplayRunnerTests.AnUnstampedStart_IsFollowedByNoStampedCollective_WhateverItsIdAsync, CollectiveReplayRunnerTests.AnUnstampedStart_IsFollowedByAnUnstampedCollective_WhateverItsIdAsync, CollectiveReplayRunnerTests.AStartNamingOnlyACommitSequence_IsPlacedByItAsync, CollectiveReplayRebuildIntegrationTests.Rebuild_FromASnapshotWithNoMark_WhoseEventIsArchived_FoldsAStampedCollectiveCommittedAfterItAsync}

:::warning
**An unstamped start depends on the stamper.** Every Postgres store runs the [commit-order stamper](../work-coordinator/commit-sequence)
by default, so a start and a collective stay unstamped only for the moment before the stamper reaches them. A store
stays unstamped only under the `DisableStamper` killswitch, and there a rewind from an unstamped start folds again an
unstamped collective the snapshot may already hold, since nothing orders the two.
:::

| Choice | Reason | Verified |
|---|---|---|
| A rewind folds the row's collectives, whatever the ambient processing mode. | A rewind is a replay. A row rebuilt without the collectives it received live loses every collective mutation, which is what a rewind did before #1956. | {verified: CollectiveReplayRunnerTests.ARewindWithoutASnapshot_FoldsTheCollectivesFromTheStreamsStart_WithoutMovingTheCheckpointAsync, CollectiveReplayRebuildIntegrationTests.Rewind_WithoutASnapshot_FoldsTheCollectives_AndCheckpointsOnTheRowsOwnEventAsync} |
| A replay from a snapshot with no mark folds only the collectives committed after the snapshot's event. | Such a snapshot was taken under that rule: it holds the ones committed before it, so folding them again would apply them twice. | {verified: CollectiveReplayRunnerTests.ARewindFromASnapshot_FoldsTheCollectivesCommittedAfterTheSnapshotsEventAsync, CollectiveReplayRebuildIntegrationTests.Rewind_FromASnapshot_FoldsTheCollectivesCommittedAfterItAsync, CollectiveReplayRebuildIntegrationTests.Rewind_FromASnapshot_DoesNotFoldAgainACollectiveCommittedBeforeItAsync} |
| "Committed after" is decided by commit sequences alone (the follows rule above). A replay from the stream's start folds every collective. | It is the order the merge uses to place a collective among a stream's events, so the cut and the merge never disagree; and an id is no commit position, since a derived id keeps its cause's timestamp. | {verified: CollectiveReplayRunnerTests.AStart_ComparesCommitSequences_WhenBothCarryOneAsync, CollectiveReplayRunnerTests.AStart_IsFollowedByEveryUnstampedCollective_WhateverItsIdAsync, CollectiveReplayRunnerTests.AnUnstampedStart_IsFollowedByNoStampedCollective_WhateverItsIdAsync, CollectiveReplayRunnerTests.AReplayFromTheStart_FollowsEveryCollectiveAsync, CollectiveFollowsStartAgreementTests.FollowsStart_InCSharpAndInSql_AgreeOnEveryCaseAsync} |
| A replay from a snapshot that records a mark folds the collectives stamped past the mark and every unstamped one, and none at or below it. | The mark, not the snapshot's event, says which collectives the live snapshot holds: the sink applies collectives on its own, so a collective committed before the snapshot's event can still have been in flight, and one committed after it already applied. A rewind and a default rebuild from the newest snapshot use the same mark. See [snapshots of a row with collectives](../perspectives/snapshots#collectives). | {verified: CollectiveReplayRunnerTests.AStart_FromASnapshotThatRecordsItsCollectives_FollowsTheStampedCollectivesAboveTheMark_OnlyAsync, CollectiveReplayRunnerTests.AStart_FromASnapshotThatRecordsItsCollectives_FollowsAnUnstampedCollective_WhateverItsIdAsync, CollectiveReplayRunnerTests.ARewindFromASnapshotThatRecordsItsCollectives_StartsFromItsMarkAsync, CollectiveReplayRunnerTests.ADefaultRebuildFromTheNewestSnapshot_StartsFromItsMarkAsync, CollectiveReplayRebuildIntegrationTests.Rewind_FromASnapshotThatRecordsItsCollectives_FoldsACollectiveCommittedBeforeItsEvent_ThatWasInFlightAsync, CollectiveReplayRebuildIntegrationTests.Rewind_FromASnapshotThatRecordsItsCollectives_DoesNotFoldAgainACollectiveCommittedAfterItsEvent_ThatItHoldsAsync} |
| A default rebuild from the newest live snapshot folds the collectives the snapshot does not hold (past its mark, or committed after it for a snapshot with no mark), even when no stream event follows the snapshot. That first pass folds the collectives of the tenant the row is stored under. | The replay has no stream event to read the tenant from, and the collectives committed since the snapshot are still the row's news. The replay already reads the stored row for its version, which carries the tenant. | {verified: CollectiveReplayRebuildIntegrationTests.Rebuild_ByDefault_FromTheNewestLiveSnapshot_FoldsACollectiveCommittedAfterItAsync, CollectiveReplayRebuildIntegrationTests.Rebuild_ByDefault_FromASnapshotAtTheStreamsLastEvent_StillFoldsTheCollectivesCommittedAfterItAsync} |
| A snapshot a replay takes at an event is the row at that event, before the collectives committed after it fold. This holds for the rewind's final snapshot and for a rebuild's snapshots. | A later rewind from that snapshot folds the collectives committed after its event, so a snapshot that already held them would have them folded twice. See [snapshots](../perspectives/snapshots#a-replays-snapshot-and-collectives). | {verified: CollectiveReplayRunnerTests.ARewindsSnapshot_IsTheRowAtItsLastEvent_BeforeTheCollectivesCommittedAfterItAsync, CollectiveReplayRunnerTests.ARebuildsSnapshot_IsTheRowAtItsLastEvent_BeforeTheCollectivesCommittedAfterItAsync, PerspectiveRunnerSplitSnapshotTests.Runner_TakesTheSnapshotBeforeTheWriteAtBothWritesThatSnapshotAsync} |
| An [overwrite-only](../perspectives/rewind#overwrite-only) perspective whose model has collectives is rewound by a full fold. | A collective committed after the stream's last event changes the row the last event alone would write. A model with no collectives keeps the last-event-only rewind. | {verified: CollectiveReplayRunnerTests.ARewindOfAnOverwriteOnlyPerspective_WhoseModelHasCollectives_FoldsEveryEventAndTheCollectivesAsync, CollectiveReplayRunnerTests.ARewindOfAnOverwriteOnlyPerspective_WhoseModelHasNoCollectives_StillAppliesOnlyTheLastEventAsync} |

Collective streams [archived whole](#archived-collective-streams) are folded by every replay: a rewind, and a rebuild
whatever it chose for archived data. A collective never anchors the rewind's [catch-up
read](../perspectives/rewind#catch-up-loop), which re-reads the row's own stream, and each collective folds once
across the catch-up passes.
{verified: CollectiveReplayRunnerTests.ARewindsCatchUpPasses_FoldEachCollectiveOnce_AndNeverAnchorTheReadOnOneAsync}

The replay applier provides the merge through `InterleaveAfterAsync`, and `CollectiveReplayStart` names where the
replay starts and whose collectives it folds:

```csharp{title="Merging the collectives committed after a replay's start" description="ICollectiveReplayApplier.InterleaveAfterAsync and CollectiveReplayStart: a rewind or a rebuild from a snapshot merges the row's collectives committed after where it starts" framework="NET10" category="Perspectives" difficulty="ADVANCED" tags=["Collective Events", "Rewind", "Replay", "Snapshots"] tests=["CollectiveReplayApplierCoverageTests.InterleaveAfterAsync_OutsideARebuild_MergesTheCollectivesAfterTheStart_OnlyAsync", "CollectiveReplayApplierCoverageTests.InterleaveAfterAsync_WithNoStreamEvents_ReturnsTheCollectivesAloneAsync", "CollectiveReplayRunnerTests.AnApplierWrittenBeforeRewindsFoldedCollectives_InterleavesNoneAfterAStartAsync", "CollectiveReplayRunnerTests.AStart_ComparesCommitSequences_WhenBothCarryOneAsync", "CollectiveReplayRunnerTests.AStart_FromASnapshotThatRecordsItsCollectives_FollowsTheStampedCollectivesAboveTheMark_OnlyAsync", "CollectiveFollowsStartAgreementTests.FollowsStart_InCSharpAndInSql_AgreeOnEveryCaseAsync"]}
namespace Whizbang.Core.Perspectives;

// Where a replay of one row starts: after the snapshot's event, or at the stream's start (AfterEventId null).
public sealed record CollectiveReplayStart(string? TenantId, Guid? AfterEventId = null, long? AfterCommitSequence = null) {
  // The snapshot's collectives mark (#1963), or null for a snapshot that records none.
  public long? CollectivesThroughSequence { get; init; }

  // The start's commit sequence: the snapshot's mark when it records one, else its event's; null while unstamped.
  public long? StartSequence { get; }

  // True when the replay folds this collective: FollowsStart(NamesAStart, StartSequence, its commit sequence).
  public bool Follows(MessageEnvelope<IEvent> collective);

  // The one rule, by commit sequences alone: every event follows a start that names no position; an unstamped
  // event follows every start; a stamped event follows only a stamped start with a lower sequence.
  public static bool FollowsStart(bool startNamed, long? startSequence, long? commitSequence);
}

public interface ICollectiveReplayApplier {
  // ...

  // The stream's events with the start's tenant's collectives for the model that it Follows merged in.
  // Merges outside a rebuild too, and with no stream events returns the collectives alone.
  // The default merges none, so an applier written before this replays as it always did.
  Task<IReadOnlyList<MessageEnvelope<IEvent>>> InterleaveAfterAsync(
      Type modelType,
      IReadOnlyList<MessageEnvelope<IEvent>> streamEvents,
      CollectiveReplayStart start,
      CancellationToken cancellationToken) => Task.FromResult(streamEvents);
}
```

| Choice | Reason | Verified |
|---|---|---|
| `InterleaveAfterAsync` is a separate member, not a change to `InterleaveForReplayAsync`. | A rewind runs in the live processing mode, and `InterleaveForReplayAsync` merges only in a rebuild and only when there are stream events to merge into. | {verified: CollectiveReplayApplierCoverageTests.InterleaveAfterAsync_OutsideARebuild_MergesTheCollectivesAfterTheStart_OnlyAsync, CollectiveReplayApplierCoverageTests.InterleaveAfterAsync_WithNoStreamEvents_ReturnsTheCollectivesAloneAsync} |
| It is a default interface method that returns the stream's events unchanged. | An applier written before it keeps compiling and behaves as it did: it folds nothing on a rewind. | {verified: CollectiveReplayRunnerTests.AnApplierWrittenBeforeRewindsFoldedCollectives_InterleavesNoneAfterAStartAsync} |
| `CollectiveReplayStart.Follows` holds the "committed after" rule. | The applier and any other caller share one rule, and it is testable on its own. A null collective is refused, as are null arguments to the default applier's `InterleaveAfterAsync`. | {verified: CollectiveReplayRunnerTests.AStart_RefusesANullCollectiveAsync, CollectiveReplayApplierCoverageTests.InterleaveAfterAsync_RefusesNullArgumentsAsync} |

**A rewind from a live snapshot ([#1963](https://github.com/whizbang-lib/whizbang/issues/1963)).** A live snapshot is
the row as the live apply read it, and the collective sink applies collectives to rows on its own, so the snapshot's
event alone cannot say which collectives it holds. A live snapshot of a row with collectives now records a mark, taken
only when no collective of the row is in flight, and a replay from it folds exactly the collectives past the mark. A
snapshot taken while a collective of the row is in flight is deferred to the next apply and counted in
`whizbang.perspective.snapshots_deferred`. See [snapshots of a row with collectives](../perspectives/snapshots#collectives).
Snapshots written before migration 275 record no mark and keep the snapshot-event rule.

**How far each collective folds ([#1970](https://github.com/whizbang-lib/whizbang/issues/1970), [#1981](https://github.com/whizbang-lib/whizbang/issues/1981)).**
Where the replay starts decides which collectives it folds (the first table in this section). Each one it folds goes only into the rows where the live row
holds it, or never will. The live sink applies a collective one batch at a time and [records how far each handler's
apply reached](#resuming-an-apply), so the replay reads those records (`wh_collective_apply_reach`, one call for every
collective it merges in) and folds each handler's apply by them:

| The handler's apply of the collective | Rows the replay folds it into |
|---|---|
| Completed | Every row |
| Partway (its work row still pending) or abandoned by a [dead letter](#dead-lettered-collectives) | The rows up to its `through_id`, in Postgres uuid order: the rows its committed batches reached |
| No record, and the collective is still queued (not started) | None: the live sink applies it to the replayed row afterwards, once |
| No record, and a dead letter recorded that nothing else was applied | None |
| No record otherwise (applied before migration 279, or its record was swept) | Every row |

{verified: CollectiveApplyReachTests.ACompletedApply_ReachesEveryRowAsync, CollectiveApplyReachTests.AnApplyPartway_ReachesTheRowsUpToItsThroughId_OnlyAsync, CollectiveApplyReachTests.AnAbandonedApply_ReachesTheRowsUpToItsThroughId_OnlyAsync, CollectiveApplyReachTests.ARecordWithNoThroughId_ThatIsNotComplete_ReachesNoRowAsync, CollectiveApplyReachTests.AHandlerWithNoRecord_WhileTheCollectiveIsQueued_ReachesNoRowAsync, CollectiveApplyReachTests.AHandlerWithNoRecord_AfterADeadLetterRecordedNothingElseApplied_ReachesNoRowAsync, CollectiveApplyReachTests.AHandlerWithNoRecord_OtherwiseReachesEveryRowAsync, CollectiveApplyProgressSqlTests.Reach_ReadsEveryRecordOfTheEvents_AndWhichCollectivesAreStillQueuedAsync}

**A replay that meets a collective still in flight takes no snapshot.** While a collective's sink work row is pending
(queued, partway, or recovered from a dead letter), the live sink may yet apply it to rows the replay did not fold it
into, and no mark can say which of them a snapshot would hold. So a rewind that folds such a collective writes the row
without its final snapshot, and a rebuild takes no snapshot of the rows it folds one into. The next replay or live apply
after the collective completes takes the snapshot. `ICollectiveReplayApplier.IsInFlight` tells the runner; it is a
default interface method that answers `false`, so an applier written before it behaves as it did.

| Choice | Reason | Verified |
|---|---|---|
| A replay folds each handler's apply of a collective only into the rows the live sink reached, read from the apply's progress record. | A collective dead-lettered partway leaves some live rows holding it and the rest not, and a rewind that folded it into every row (as it did after #1962) changed rows the live path never changed. | {verified: CollectiveReplayRebuildIntegrationTests.Rebuild_ACollectiveDeadLetteredPartway_FoldsOnlyIntoTheRowsItReachedAsync, CollectiveReplayApplierCoverageTests.ApplyInMemory_FoldsACollective_OnlyIntoTheRowsItsApplyReached_AndSaysItIsInFlightAsync} |
| A collective dead-lettered before its first batch folds into no row. | It applied nothing live, and the dead letter records that (the `*` record), so folding it would give the replayed row a collective the live row never received. | {verified: CollectiveReplayRebuildIntegrationTests.Rebuild_ACollectiveDeadLetteredBeforeItsFirstBatch_FoldsIntoNoRowAsync} |
| A collective still queued and not started folds into no row; one mid-apply folds only into the rows its committed batches reached. | The live sink applies the rest to the row afterwards. A rewind that folded it in full gave the rewound row a collective the live row did not yet hold, and the live sink then applied it to the row again (#1981: the live row held 105, the rewound row 115). | {verified: CollectiveReplayRebuildIntegrationTests.Rewind_WhileACollectiveIsQueuedAndNotStarted_DoesNotFoldIt_AsTheLiveRowDoesNotHoldItYetAsync, CollectiveReplayRebuildIntegrationTests.Rewind_WhileACollectiveIsMidApply_FoldsItOnlyIntoTheRowsItReachedAsync} |
| A completed apply, and a collective with no record and no pending work row, fold into every row. | A completed apply reached every row of its cohort. A collective with no record was applied before records existed, or its record was swept after it finished, and either way it finished. | {verified: CollectiveReplayRebuildIntegrationTests.Rebuild_ACompletedCollective_AndOneWithNoRecord_FoldIntoEveryRowAsync} |
| The reach is read once per replay, for the collectives it merges in, and not at all when the start follows none. | One read answers for every collective of the replay, by the progress table's primary key and the unprocessed-work index (migration 073); a replay that folds no collective pays nothing. | {verified: CollectiveReplayApplierCoverageTests.InterleaveAfterAsync_WhenTheStartFollowsNoCollective_ReadsNoReachAsync, CollectiveApplyProgressSqlTests.Reach_ReadsEveryRecordOfTheEvents_AndWhichCollectivesAreStillQueuedAsync} |
| A rewind or a rebuild that folds a collective still in flight takes no snapshot; one that meets none takes its snapshots as before. | The snapshot would record a row the live sink is still changing, and a later rewind from it could not say which of the collective's rows it holds. | {verified: CollectiveReplayRebuildIntegrationTests.Rewind_ThatMeetsACollectiveStillInFlight_TakesNoSnapshotAsync, CollectiveReplayRebuildIntegrationTests.Rewind_ThatMeetsNoCollectiveInFlight_TakesItsSnapshotAsync, CollectiveReplayRebuildIntegrationTests.Rebuild_ThatFoldsACollectiveStillInFlight_TakesNoSnapshotOfTheRowsItFoldsItIntoAsync, CollectiveReplayRebuildIntegrationTests.Rebuild_ThatMeetsNoCollectiveInFlight_TakesItsSnapshotsAsync, PerspectiveRunnerSplitSnapshotTests.Runner_DecidesWhetherASnapshotIsDueBeforeTheWrite_AndSnapshotsOnThatDecisionAsync} |
| `IsInFlight` is a default interface method that answers `false`. | An applier written before it keeps compiling and keeps taking its snapshots. | {verified: CollectiveReplayRunnerTests.AnApplierWrittenBeforeInFlightCollectivesWereKnown_SaysNoneIsInFlightAsync} |

**A batch that commits while a rewind runs.** The rewind reads the records once, before it folds. A batch that commits
after that read updates the live row, so the rewind's version-checked row write is refused and the rewind replays
again, reading fresh progress. On the EF Core store the version is the row's `xmin`, which every `UPDATE` moves (see
[Rows that also receive per-stream events](#rows-that-also-receive-per-stream-events)); the Dapper store does not check
versions yet, so there a rewind that races a live batch is not caught.

#### Archived collective streams {#archived-collective-streams}

{verified: CollectiveReplayOrderingTests.Interleave_InAReplay_ListsTheCollectiveStreamsArchivedWhole_WhateverARebuildWouldChooseAsync, CollectiveReplayOrderingTests.Interleave_InARebuild_ListsTheCollectiveStreamsArchivedWhole_WhateverItChoseForArchivedDataAsync, CollectiveReplayRebuildIntegrationTests.Rebuild_IncludeAll_FoldsACollectiveArchivedWhole_ThatIsTheRowsLastEvent_AndCheckpointsOnTheRowsOwnEventAsync, CollectiveReplayRebuildIntegrationTests.Rebuild_ByDefault_StillFoldsACollectiveArchivedWhole_AndSucceedsAsync, DapperArchivedCollectiveReplayTests.AddCollectiveEventsDapper_TheReplayReadsTheTenantsArchivedCollectiveStreams_ListedFromTheLedgerAsync}

A collective's stream can be [archived](../events/archive-store). A stream archived through a prefix keeps hot
rows, so the replay finds it in the hot store and reads its archived prefix through the archive in the same read. A
stream archived whole has no hot row, so the hot store cannot name it. The replay applier therefore also lists the
tenant's archived streams of every registered collective type from the stream lifecycle ledger, then reads them
through the event store's archive seam like the hot ones.

| Choice | Reason | Verified |
|---|---|---|
| A rewind always folds the collectives whose stream is archived whole. | Rewinds read through the archive, so a rewound row gets every collective it received live. | {verified: CollectiveReplayOrderingTests.Interleave_InAReplay_ListsTheCollectiveStreamsArchivedWhole_WhateverARebuildWouldChooseAsync} |
| A rebuild folds them too, whatever it chose for [archived data](../perspectives/rebuild#archived-data) ([#3028](https://github.com/whizbang-lib/whizbang/issues/3028), D12). | A rebuild that left them out by default dropped their collectives from every row it rebuilt and still reported success ([#3031](https://github.com/whizbang-lib/whizbang/issues/3031)). Collective streams are small, and the rebuild reads them, not the rows' own archived history. | {verified: CollectiveReplayOrderingTests.Interleave_InARebuild_ListsTheCollectiveStreamsArchivedWhole_WhateverItChoseForArchivedDataAsync, CollectiveReplayRebuildIntegrationTests.Rebuild_ByDefault_StillFoldsACollectiveArchivedWhole_AndSucceedsAsync} |
| Every registered collective type is listed, not only the types of the model being rebuilt. | Collectives that share an [ordering key](#ordering-key) share a stream, and the ledger records a stream's type as its first event's, which can be another model's collective. | {verified: DapperArchivedCollectiveReplayTests.AddCollectiveEventsDapper_TheReplayReadsTheTenantsArchivedCollectiveStreams_ListedFromTheLedgerAsync} |
| A key's collectives read back from the archive are put in commit order by the commit sequence their archived events carry. | They have no hot position to order by, and the archive keeps each event's commit sequence. | {verified: CollectiveReplayOrderingTests.Interleave_AKeysCollectives_InAStreamArchivedWhole_FoldInTheCommitOrderTheirEventsCarryAsync} |
| The lookup reads an index of the archived streams by type and tenant (`idx_stream_lifecycle_archived_type`, migration 272). | A rebuild asks once per stream it replays, and the ledger has a row per stream, so the lookup must not scan it. | {verified: ArchivedCollectiveStreamsQueryPlanTests.ArchivedCollectiveStreams_OnALargeLedger_ReadTheArchivedStreamIndex_WithAndWithoutATenantAsync} |

Both drivers hand the applier their database, so both list archived collective streams.

#### A collective never moves the row's checkpoint {#collective-replay-checkpoint}

{verified: CollectiveReplayRebuildIntegrationTests.Rebuild_IncludeAll_FoldsACollectiveArchivedWhole_ThatIsTheRowsLastEvent_AndCheckpointsOnTheRowsOwnEventAsync, CollectiveReplayRunnerTests.ARewindWithoutASnapshot_FoldsTheCollectivesFromTheStreamsStart_WithoutMovingTheCheckpointAsync, CollectiveReplayRebuildIntegrationTests.Rewind_WithoutASnapshot_FoldsTheCollectives_AndCheckpointsOnTheRowsOwnEventAsync, CollectiveReplayRunnerTests.ARebuild_ACollectiveAfterAPurge_LeavesTheCheckpointOnTheStreamsOwnEventAsync, CollectiveReplayRunnerTests.ARewindsCatchUpPasses_FoldEachCollectiveOnce_AndNeverAnchorTheReadOnOneAsync}

In a rebuild or a rewind, a collective folds into the row but does not move the row's cursor. The cursor names the
row's own last event; the row's recorded commit sequence is still the highest among the events it folded, collectives
included. This matches the live path, where the set-based sink never touches a row's cursor. A collective is another
stream's event, and that stream may be archived whole: a cursor naming it would name an event the hot store does not
hold, which the EF Core schema's cursor foreign key refuses. Parking the cursor is no answer there, because the row's
own stream is not archived and would never be restored.

| Choice | Reason | Verified |
|---|---|---|
| A rewind's collectives move neither the checkpoint nor the replay's frontier, and never anchor its catch-up read. | The frontier is the row's own position, and a collective is not one of the row's events. | {verified: CollectiveReplayRunnerTests.ARewindWithoutASnapshot_FoldsTheCollectivesFromTheStreamsStart_WithoutMovingTheCheckpointAsync, CollectiveReplayRebuildIntegrationTests.Rewind_WithoutASnapshot_FoldsTheCollectives_AndCheckpointsOnTheRowsOwnEventAsync, CollectiveReplayRunnerTests.ARewindsCatchUpPasses_FoldEachCollectiveOnce_AndNeverAnchorTheReadOnOneAsync} |
| A collective the rebuild meets after the row's purge folds into nothing and still leaves the checkpoint on the stream's own event ([#1957](https://github.com/whizbang-lib/whizbang/issues/1957)). | A purged row has nothing to fold into, and the collective is still another stream's event, which may be archived. Before #1957 the rebuild took it as the row's last event and the completion's checkpoint named it. A collective is now recognized before the purged-row check, so it never reaches it. | {verified: CollectiveReplayRunnerTests.ARebuild_ACollectiveAfterAPurge_LeavesTheCheckpointOnTheStreamsOwnEventAsync} |

#### A replay compiles each collective once {#replay-compiles-each-collective-once}

{verified: CollectiveReplaySpecCacheTests.AReplay_CompilesEachCollectiveOnce_AndReusesIt_ForEveryRowAfterTheFirstAsync, CollectiveReplaySpecCacheTests.ARowOutsideTheCohort_IsCheckedByTheCompiledPredicate_WithoutBuildingTheSpecAgainAsync, CollectiveReplaySpecCacheTests.ADifferentCollective_OrADifferentModel_NeverReusesAnothersCompiledSpecAsync, CollectiveReplaySpecCacheTests.EachRow_GetsItsOwnCopyOfTheEventsValues_NeverOneSharedThroughTheCacheAsync, CollectiveReplaySpecCacheTests.TheCache_KeepsTheMostRecentlyUsed_UpToItsCapacityAsync, CollectiveReplaySpecCacheTests.ACollectiveSettingOnlyImmutableValues_IsBuiltOnce_AndItsValuesFoldEveryRowAsync, CollectiveReplaySpecCacheTests.ACollectiveMixingAnImmutableAndAMutableValue_StillGivesEachRowItsOwnCopyAsync}

A rebuild or rewind folds a collective into every row it replays, and the spec's `Where` and setters are expression
trees: compiling them costs far more than running them. Compiled again for every row, one collective cost about 650
microseconds per row on the JIT (about 11 CPU minutes per million rows), and about 95 on the interpreted path Native
AOT takes. The replay now compiles each collective once and reuses it for every row after the first.

| Fold, per (row, collective) | Before | After |
|---|---|---|
| Row outside the cohort (`Where` only), JIT | 650 us | 0.6 us |
| Row in the cohort (`Where` and setters), JIT | 1,163 us | about 20 us |
| Row outside the cohort, interpreted (Native AOT) | 95 us | 4.7 us |
| Row in the cohort, interpreted (Native AOT) | 131 us | 36 us |

A row in the cohort of a collective that sets a list, an element or any other value that could be changed in place
still costs more than a check: its handler builds the row's own spec, which is most of what is left, so the row folds
the values of its own copy of the event (below). A collective whose every value is immutable skips that too
([#3055](https://github.com/whizbang-lib/whizbang/issues/3055)): every row folds the values of the one spec the replay
compiled.

| Row in the cohort, per (row, collective) | Each row builds its spec | Immutable values shared |
|---|---|---|
| JIT | about 20 us | about 2 us |
| Interpreted (Native AOT) | 29 to 49 us | about 15 us |

| Choice | Reason | Verified |
|---|---|---|
| A compiled spec is kept per apply (the `[CollectiveApplyFor]` entry or fan-out, which names the model) and per collective event id. | An event id names one immutable payload, and a pure handler builds the same spec from it every time. Two collectives, or two models' applies of one collective, never share a compiled spec. | {verified: CollectiveReplaySpecCacheTests.ADifferentCollective_OrADifferentModel_NeverReusesAnothersCompiledSpecAsync, CollectiveReplaySpecCacheTests.AFanOut_IsCompiledOnce_ForEveryRowItsKeyReachesAsync} |
| A row outside the cohort is checked with the compiled predicate alone; the handler builds no spec for it. | The predicate needs nothing of the row's own copy of the event. | {verified: CollectiveReplaySpecCacheTests.ARowOutsideTheCohort_IsCheckedByTheCompiledPredicate_WithoutBuildingTheSpecAgainAsync} |
| A row in the cohort of a collective that sets any value that could be changed in place builds its spec from its own copy of the event, and the compiled setters run with that spec's values. | The setters are compiled with the event's values lifted out, so two rows never share a list or an element the event carries, which a later apply of one row could change under the other. | {verified: CollectiveReplaySpecCacheTests.EachRow_GetsItsOwnCopyOfTheEventsValues_NeverOneSharedThroughTheCacheAsync} |
| When every value the setters write is immutable, the rows after the first fold the values of the spec the replay compiled, and the handler is not asked to build it again ([#3055](https://github.com/whizbang-lib/whizbang/issues/3055)). Immutable means a string, a number, a Boolean, a `Guid`, an enum, a `DateTime`, `DateTimeOffset`, `TimeSpan`, `DateOnly` or `TimeOnly`, a strongly typed id, or a nullable of one. | A value that cannot be changed in place cannot be changed under another row, and building the spec again was most of what a row in the cohort cost. Replay results are identical either way. | {verified: CollectiveReplaySpecCacheTests.ACollectiveSettingOnlyImmutableValues_IsBuiltOnce_AndItsValuesFoldEveryRowAsync, CollectiveSetterValuesTests.AnImmutableType_IsSharedAsync, CollectiveSetterValuesTests.SettersOfOnlyImmutableValues_AreSharedAsync} |
| One value of any other type keeps every row building its own spec: an `object`, a collection, an array, a record, a struct, or setters that are not a plain chain of `SetProperty` and `UpsertElement` calls (a helper, a conditional). | The decision reads only the static type of each value in the setters' expression tree, so it needs no reflection and holds under Native AOT; a type it cannot see into, such as a record, may hold something mutable, so it is treated as mutable. It is made once per collective, when the replay compiles it. | {verified: CollectiveReplaySpecCacheTests.ACollectiveMixingAnImmutableAndAMutableValue_StillGivesEachRowItsOwnCopyAsync, CollectiveReplaySpecCacheTests.EachRow_GetsItsOwnCopyOfTheEventsValues_NeverOneSharedThroughTheCacheAsync, CollectiveSetterValuesTests.AnyOtherType_KeepsEachRowItsOwnCopyAsync, CollectiveSetterValuesTests.SettersBuiltThroughAHelper_KeepEachRowItsOwnCopyAsync, CollectiveSetterValuesTests.ConditionalSetters_KeepEachRowItsOwnCopyAsync} |
| Setters of another shape than the compiled ones are applied as the row's spec builds them. | Only a handler that is not pure builds two shapes for one event, and the row still folds what its spec says. A collective whose values are all immutable is built once, so its handler, which must be pure, is not asked again. | {verified: CollectiveReplaySpecCacheTests.AHandlerThatBuildsADifferentSpecForTheSameEvent_IsAppliedFromEachRowsOwnSpecAsync} |
| The cache belongs to the scope's replay applier (one rebuild, or one drain group's rewinds), not to the process. | A compiled spec holds the handler instance its scope resolved, and must not outlive it. | {verified: CollectiveReplaySpecCacheTests.AReplay_CompilesEachCollectiveOnce_AndReusesIt_ForEveryRowAfterTheFirstAsync} |
| It keeps at most `ReplaySpecCacheCapacity` collectives (`Whizbang:Collectives`, default 4096), least recently used out; `0` keeps none and compiles every fold. A rebuild raises its own to what the rows of its batch fold, up to `MaxReplayCollectivesKept` (default 25,000). | A rebuild across many tenants could meet any number of collectives, so memory is bounded: a kept spec takes about 5.5 KB (4 KB interpreted), about 22 MB at the default. Rows of one tenant reuse that tenant's collectives, the most recently used ones, and fold them in one order, so a rebuild's cache that held fewer than a row folds would compile every one again. | {verified: CollectiveReplayEventsTests.ABatchWhoseRowsFoldMoreCollectivesThanTheSpecCacheHolds_CompilesEachOnceAsync, CollectiveReplaySpecCacheTests.TheCache_KeepsTheMostRecentlyUsed_UpToItsCapacityAsync, CollectiveReplaySpecCacheTests.ACapacityOfZero_CompilesEveryFoldAsync, CollectiveReplaySpecCacheTests.TheDefaultCapacity_Is4096Async} |
| An event the replay applier did not read itself is compiled as it is folded. | Its id is known only from the read, and an unknown event has nothing to be kept under. | {verified: CollectiveReplaySpecCacheTests.ACollectiveTheReplayDidNotRead_IsFoldedAndCompiledEachTimeAsync} |

A row folds its tenant's collectives in the same order every time, so in a rewind a tenant with more collectives for one
model than the capacity evicts each one before its next use and gains nothing; a rebuild raises its own capacity, up to
`MaxReplayCollectivesKept`. `whizbang.perspective.collective_replay.specs`
([metrics](../../operations/observability/metrics#perspectives)) shows it: its `compiled` count keeps pace with
`reused` and `shared`. Its `shared` count is the folds of collectives whose immutable values every row shares; its
`reused` count is the folds that reused a compiled spec and, in the cohort, built the row's own values. Raise `ReplaySpecCacheCapacity` under `Whizbang:Collectives` for such a host
([configuration reference](../../operations/configuration/configuration-reference#collectives)).

#### Replays hold one copy of each collective {#replays-hold-one-copy-of-each-collective}

{verified: CollectiveReplayEventsTests.ReplaysHeldTogether_HoldOneCopyOfEachCollective_AndEnvelopesOfTheirOwnAsync, CollectiveReplaysHeldTests.ReplaysHeldAtOnce_ThroughTheDriversStore_HoldOneCopyOfEachCollectiveAsync, CollectiveReplayEventsTests.TheCopiesNoReplayHolds_AreLetGo_AndTheirEntriesSweptAsync, CollectiveDefaultsRegistrationTests.TheCopiesReplaysShare_AreTheProcesss_NotAScopesAsync}

A rebuild or rewind folds each row's collectives back into it, so it reads them from the event store, and holds what it
read until the row is written: a rebuild for the rows of one batch, the workers for each rewind they run at once. The
replays of one process share what they hold. Each collective's payload and hops are held once per model, however many
replays hold it, and are collected when the last replay lets them go. The order a replay folds in and its result do not
depend on what is shared.

**What a replay reads.** The positions of the tenant's collectives and the row's stamps are read first, and they say
which payloads are needed:

| Collective | Read by |
|---|---|
| [Stamped](#stamps) by every handler of the model | Only a replay whose row has a stamp that names it, since it folds only through a stamp |
| Applied before stamping, by any handler of the model | Every replay, until the settling pass records its decisions |
| On a stream archived whole, or whose first collectives are archived | Every replay |
| Any, where an [upcaster](../events/event-upcasting) changes a stored type into one of the model's | Every replay: the stored type does not say which handlers it has |

A stream is read whole, so a stream with one collective a replay needs is read with its others.
{verified: CollectiveStampedReplayTests.AReplayOfAStampedTenant_ReadsOnlyTheCollectivesItsRowsStampsName_AndFoldsAsBeforeAsync, CollectiveStampedReplayTests.ACollectiveNotFullyStamped_IsReadAndFoldedByTheRuleBeforeStamping_BesideOnesThatAreAsync, CollectiveStampedReplayTests.AStreamWhoseFirstCollectiveIsArchived_IsReadThoughItsHotOnesAreStamped_AndItsArchivedOneIsAskedAboutAsync, CollectiveStampedReplayTests.WhereAnUpcasterChangesACollectiveIntoTheModels_EveryCollectiveIsReadAsync}

**A rebuild reads them once for a batch.** The rows of one rebuild batch
(`Whizbang:Perspectives:Rebuild:StreamReadBatchSize` streams) fold the collectives an earlier row of the batch read, as
they fold [their own events from one read](../perspectives/rebuild#batched-reads). Each row still asks the store where the
tenant's collectives stand, and a stream listed otherwise than when it was read is read again. A rebuild also keeps the
compiled spec of every collective its rows fold, so each is compiled once.
{verified: CollectiveReplayEventsTests.TheRowsOfOneBatch_ReadEachCollectiveStreamOnceAsync, CollectiveReplayEventsTests.ARowOfABatch_ReadsAStreamAgain_WhenItIsListedOtherwise_OrMayNotBeKeptAsync, CollectiveReplayEventsTests.AnArchivedStream_WhichNoPositionLists_IsReadForEveryRowOfABatchAsync, PerspectiveRebuilderBatchedWriteTests.EachBatchOfARebuild_IsOneCollectiveReplayBatchAsync}

**What is not shared.** A payload whose handler sets a value a row could change in place (a list, a class, a record) is
read for each replay, so no row holds another row's list. Its hops are still shared. The counter below shows it. When a
tenant has many collectives, carry values of immutable types on them, or settle the ones applied before stamping.
{verified: CollectiveReplayEventsTests.APayloadARowCouldChange_StaysEachReplaysOwn_AndItsHopsAreSharedAsync}

| Setting (`Whizbang:Collectives:`) | Default | What it bounds |
|---|---|---|
| `MaxConcurrentReplayCollectiveReads` | `4` | How many replays of a process read collectives at a time. The rest wait for their turn, holding no read of their own. Zero or less: no bound. {verified: CollectiveReplayEventsTests.ReplaysStartedTogether_ReadCollectives_AtMostTheBoundAtATimeAsync, CollectiveReplayEventsTests.ABoundOfZero_LetsEveryReplayReadAtOnceAsync} |
| `ReplayCollectiveReadBatchSize` | `1000` | How many collective streams one read takes. At least 1, checked at host start. {verified: CollectiveReplayEventsTests.AReplay_ReadsItsCollectiveStreams_ABatchAtATime_InTheSameOrderAsync} |
| `MaxReplayCollectivesKept` | `25000` | How many collectives, and compiled specs, a rebuild keeps while it folds one batch of rows (about 2 KB and 5.5 KB each). Past it, each row reads and compiles the rest. Zero or less keeps none. {verified: CollectiveReplayEventsTests.TheDefaults_BoundTheReads_AndWhatABatchKeepsAsync} |

```json{title="Bound what replays read and keep of collectives" description="The three bounds on the collectives a process's rebuilds and rewinds read and keep, shown with their defaults" category="Configuration" difficulty="ADVANCED" tags=["Collectives", "Rebuild", "Memory", "Configuration"] tests=["CollectiveReplayEventsTests.TheDefaults_BoundTheReads_AndWhatABatchKeepsAsync"]}
{
  "Whizbang": {
    "Collectives": {
      "MaxConcurrentReplayCollectiveReads": 4,
      "ReplayCollectiveReadBatchSize": 1000,
      "MaxReplayCollectivesKept": 25000
    }
  }
}
```

`whizbang.perspective.collective_replay.events{result}` ([metrics](../../operations/observability/metrics#perspectives))
counts the collectives read: `shared` took the payload another replay holds, `own` holds one of its own. `own` keeping
pace with the replays means the model's collectives set values that cannot be shared.
{verified: CollectiveReplayEventsTests.TheCounter_TellsCopiesReadFromCopiesSharedAsync, CollectiveReplayEventsTests.TheCounter_CountsWhatABatchFoldsFromItsOneRead_AsShared_ThoughItKeepsNoSpecsAsync}

| Choice | Why | Verified |
|---|---|---|
| Copies are held only while a replay holds them. | It needs no capacity and no expiry, and keeps no erased or purged event. | {verified: CollectiveReplayEventsTests.TheCopiesNoReplayHolds_AreLetGo_AndTheirEntriesSweptAsync} |
| Copies are kept per model. | A payload one model's setters may share, another's may not. | {verified: CollectiveReplayEventsTests.AnotherModelsReplays_KeepACopyOfTheirOwn_SinceItsSettersMayWriteWhatThisOnesDoNotAsync} |
| Reads are bounded as well as shared. | A read makes its own copy before it can take a shared one, so replays starting together would each hold everything at once. | {verified: CollectiveReplayEventsTests.ReplaysStartedTogether_ReadCollectives_AtMostTheBoundAtATimeAsync} |

Both drivers register this seam automatically:
`AddCollectiveEventsEFCore` / `AddCollectiveEventsDapper` register the
replay applier, and every `AddCollectiveExecutor{EFCore,Dapper}<TModel>`
registers the matching per-model in-memory executor alongside the SQL
executor.

## The event IS the descriptor

Derive a collective event from **`CollectiveEventBase`**
(`Whizbang.Core.Messaging`). The base carries the event's own
`[StreamId] [GenerateStreamId]` stream id — **each collective event is
its own single-event stream**, minted by the framework at dispatch (the
producer never sets it) — and the `Scope`. Add a `[PinnedId]` and any
mutation-payload fields.

```csharp{
title: "Author a collective event by deriving from CollectiveEventBase"
description: "A collective event carries only its Scope and payload; the framework mints its own single-event stream id at dispatch and persists it like any other event."
framework: "NET10"
category: "Messaging"
difficulty: "INTERMEDIATE"
tags: ["collective-events", "collective-event-base", "scope", "publish", "generate-stream-id"]
unverified: "Consumer authoring illustration deriving a domain event from CollectiveEventBase and publishing it; the depicted framework stream-id minting at dispatch is not isolated by a candidate unit test."
}
[PinnedId("…")]
public sealed record ArchiveOrdersCollectiveEvent : CollectiveEventBase {
  public required DateTimeOffset OccurredAt { get; init; }
}

// Publish once — the framework mints the event's own stream id,
// persists it, routes it, and applies it collectively:
await dispatcher.PublishAsync(new ArchiveOrdersCollectiveEvent {
  Scope = new TenantCollectiveScope(tenantId),
  OccurredAt = DateTimeOffset.UtcNow,
});
```

A collective event carries exactly three things:

- **`Scope`** — the cohort descriptor and the source of the SQL
  `UPDATE`'s scope `WHERE` predicate (see [Scope](#scope)).
- **The event's own runtime type** — dispatches to the matching handlers
  via the generator-emitted registry.
- **The event's payload** — fields the handler reads (e.g.
  `e.OccurredAt`, `e.NewStatus`, `e.OlderThan`).

There is no captured matched-stream-id set, no per-row audit pointer, no
per-stream amplification on the inbox. The event's identity (its
`event_id`) plus the `wh_event_store` row is the complete audit trail.

## Authoring a handler

The mutation lives on a **perspective handler**, not the event. Mark a
method `[CollectiveApplyFor]`; it returns the SET clauses (and an
optional per-model `Where`) as an `ICollectiveSpec<TModel>`, and the
framework composes the `WHERE` from the scope resolver.

```csharp{
title: "Author a collective-event handler with [CollectiveApplyFor]"
description: "A handler describes only the uniform mutation (set Status and ArchivedAt) while the framework composes the scope resolver's WHERE clause for the single SQL UPDATE."
framework: "NET10"
category: "Messaging"
difficulty: "INTERMEDIATE"
tags: ["collective-events", "collective-apply-for", "collective-spec", "set-property", "scope"]
tests: ["CollectiveSpecContractTests.ICollectiveSpec_Setters_IsLinqExpressionTreeAsync", "CollectiveSpecContractTests.ICollectiveSetters_ConstantSetProperty_OverloadCompilesAsync"]
}
public sealed class OrderCollectivePerspective {
  [CollectiveApplyFor]
  public ICollectiveSpec<OrderModel> ArchiveOrders(ArchiveOrdersCollectiveEvent e) =>
    new CollectiveSpec<OrderModel>(s => s
      .SetProperty(j => j.Status, "Archived")
      .SetProperty(j => j.ArchivedAt, e.OccurredAt));
}
```

The handler describes **only the mutation**. The `WHERE` clause that
gates the SQL `UPDATE` is composed by the framework from the scope
resolver's `ScopeFilter(evt.Scope)` — optionally AND-ed with a
per-model `Where` you supply (see below).

Handlers are discovered at **compile time** by the
`CollectiveApplyDiscoveryGenerator`, which emits a reflection-free
`CollectiveApplyRegistry.Entries` dispatch table **per assembly**:
one typed `Invoker` lambda per `(ModelType, EventType)`. At runtime the
dispatcher indexes by `(ModelType, EventType)` and invokes the lambda;
no reflection, AOT-clean by construction. The attribute is read on the
**method**, not the type, so one perspective class can declare several
`[CollectiveApplyFor]` handlers for different events.

Each assembly's table registers itself: you never pass it in. The
dispatcher reads the union of every registered assembly's handlers, so
handlers spread across several assemblies all receive their events, and
a handler registered twice still runs once. In a process that loads
several services' code (a test host, a gateway), a host anchored to its
service gets only its own service's handlers and those of the libraries
it uses, the same [service scoping](../../extending/extensibility/replaceable-services.md#service-scope)
every generated registration follows.
{verified: MultiAssemblyCollectiveDispatchTests.TwoAssemblies_TheDispatcher_AppliesEachAssemblysCollectiveEventsAsync, MultiAssemblyCollectiveDispatchTests.AddWhizbang_GivesTheDispatcherThisAssemblysHandlers_WithNothingPassedByHandAsync, MultiAssemblyCollectiveDispatchTests.AHandPassedTableTheHostAlsoContributes_DispatchesEachHandlerOnceAsync, DapperMultiAssemblyCollectiveDispatchTests.TwoAssemblies_TheDispatcher_AppliesEachAssemblysCollectiveEventsAsync}

### Handler shapes {#handler-shapes}

The generator binds a handler by its shape, not by an interface, and accepts two:

| Shape | Use when |
|---|---|
| `ICollectiveSpec<TModel> Name(TEvent e)` | the handler does not need the query context (most handlers) |
| `ICollectiveSpec<TModel> Name(TEvent e, ICollectiveQuery query)` | the handler scopes by a sibling perspective through `query` |

`TModel` comes from the return type and `TEvent` from the first parameter. A method with the attribute but another
shape is not bound and its event is not registered.

:::new
The build reports a method meant to be a collective handler that does not match a bound shape:
[WHIZ116](../../operations/diagnostics/whiz116), an error. Such a method used to be left out of the registry without a
word, so its collective event never changed the model.
:::

WHIZ116 names what is wrong: a method carrying `[CollectiveApplyFor]` with no parameters or more than two, a first
parameter that is not an `ICollectiveEvent`, a second that is not an `ICollectiveQuery`, or a return that is not
`ICollectiveSpec<TModel>`. It also reports an implementation of `ICollectiveApplyFor<TModel, TEvent>.Apply` that does not
carry `[CollectiveApplyFor]`: the interface documents the shape, but the attribute is how the generator finds the
handler, so the implementation needs both.

{verified: CollectiveApplyShapeAnalyzerTests.AnAttributedMethodThatDoesNotMatchTheShape_IsAnErrorNamingWhatIsWrongAsync, CollectiveApplyShapeAnalyzerTests.AnICollectiveApplyForImplementationWithoutTheAttribute_IsAnErrorAsync, CollectiveApplyShapeAnalyzerTests.AnICollectiveApplyForImplementationWithTheAttribute_IsNotReportedAsync, CollectiveApplyShapeAnalyzerTests.AHandlerThatMatchesTheShape_OrAMethodThatIsNotOne_IsNotReportedAsync}

**Unused-parameter rules.** Declare `ICollectiveQuery` only when the handler reads it; leave it out otherwise, so no
unused-parameter rule flags it. The event parameter is required even when the handler ignores the event (a constant
setter, say), because it names the event. The analyzer package suppresses IDE0060, CA1801, Roslynator RCS1163 and
Sonar S1172 on exactly that parameter; see [Convention-bound parameters](../../operations/diagnostics/convention-bound-parameters.md).

> Whizbang ships `CollectiveSpec<TModel>(Setters) { Where, Options }`, so a handler
> returns it directly. A spec record of your own still works: it implements
> `ICollectiveSpec<TModel>`, whose default members `Where => null` and
> `Options => CollectiveApplyOptions.Inherit` keep a Setters-only spec working unchanged.

### What the SET surface can express

`ICollectiveSetters<TModel>` exposes two `SetProperty` overloads, plus `UpsertElement` for [keyed array elements](#keyed-array-elements):

- **`SetProperty(selector, value)`** — assign a **constant** or
  event-supplied (captured) value. This is the primary shape and is
  supported on **both** drivers. Multiple `SetProperty` calls compose
  into one SQL `UPDATE`.
- **`SetProperty(selector, computed)`** — assign an expression of the
  row's own current state. In v1 the **only** computed shape both
  drivers translate is a **property-vs-constant boolean comparison**
  (`j => j.SomeProp == value` or `!= value`) — e.g.
  `SetProperty(j => j.IsActive, j => j.Status == "Active")`.

Computed **arithmetic / increment / string / date** setters
(`j => j.ViewCount + 1`, `j => j.Balance + e.Amount`) and relational
comparisons other than `==` / `!=` (`<`, `>`) are **not supported in
v1** — both the EF Core `CollectiveSettersRewriter` and the
`DapperCollectiveSpecCompiler` throw `NotSupportedException` pointing at
`SpecKind = RawSql`. Nested paths (`j => j.Nested.X`) and indexed access
likewise throw. The `CollectiveSpecKind.RawSql` enum value is defined as
the intended escape hatch, but **no concrete raw-SQL spec type ships in
v1**, so these richer computed shapes have no working path yet.

### Keyed array elements {#keyed-array-elements}

{verified: CollectiveDispatcherEFCoreIntegrationTests.DispatchAsync_UpsertElement_ReplacesTheMatchingElement_KeepingOrderAsync, CollectiveDispatcherEFCoreIntegrationTests.DispatchAsync_UpsertElement_AppendsWhenNoElementHasTheKeyAsync, CollectiveDispatcherEFCoreIntegrationTests.DispatchAsync_UpsertElement_OnAMissingArray_WritesAOneElementArrayAsync, CollectiveDispatcherEFCoreIntegrationTests.DispatchAsync_UpsertElement_ComposesWithSetProperty_InOneUpdateAsync, DapperCollectiveApplierIntegrationTests.UpsertElement_ReplacesTheMatchingElement_KeepingOrder_WithinScopeAsync, CollectiveInMemoryUpsertElementTests.Upsert_ReplacesTheMatchingElement_KeepingOrderAsync}

A read model often keeps a second, rendered copy of a field inside a keyed array: one element per
field, keyed by a field id, carrying what a UI renders. `SetProperty` on the top-level field leaves
that element alone, and every surface that reads the array (a preview panel, a read-only view, a
snapshot captured into a published version) keeps showing the old value.

`UpsertElement` writes the element too, in the same set-based UPDATE:

```csharp{title="Updating a field and its rendered element together" description="Sets the top-level family fields and replaces the family cell in the Cells array for every job in the cohort, in one UPDATE" category="Messaging" difficulty="INTERMEDIATE" tags=["Collective Events", "Perspectives", "Keyed Arrays", "jsonb"] tests=["CollectiveDispatcherEFCoreIntegrationTests.DispatchAsync_UpsertElement_ComposesWithSetProperty_InOneUpdateAsync"]}
[CollectiveApplyFor]
public ICollectiveSpec<JobFieldsModel> ApplyFamily(FamilyAppliedToJobsCollectiveEvent e) {
  var familyCell = FamilyField.RenderCell(e.FamilyId, e.FamilyName);
  return new CollectiveSpec<JobFieldsModel>(
    Setters: s => s
      .SetProperty(m => m.FamilyId, (Guid?)e.FamilyId)
      .SetProperty(m => m.FamilyName, (string?)e.FamilyName)
      .UpsertElement(m => m.Cells, c => c.FieldId, familyCell),
    Where: r => e.JobIds.Contains(r.Data.Id));
}
```

- **Replace or append.** The element whose key equals the new element's key is replaced where it
  stands; every other element keeps its value and its position. When none matches, the element is
  appended. A missing or null array becomes a one-element array.
- **Several upserts on one list compose, in call order.** Each upsert starts from the list as the
  earlier setters in the same spec left it, so upserting a family cell and then a career cell into
  `Cells` keeps both, and a second upsert of the same key wins. The same holds on the EF Core,
  Dapper and in-memory replay paths.
- **Serialized once, as the writer serializes it.** The element is built in C#, once per event, and
  stored exactly as the model's own writer would store it, so the rendered copy cannot drift in
  shape from one a normal apply produces.
- **Keys compare as stored JSON,** so a string, number or identifier key works without a cast.
- **In a jsonb column too.** When the array is a `[PhysicalField(ColumnType = "jsonb")]`, the element is
  upserted in the column by the same rules (see [Physical columns](#physical-columns)).
- **Direct members only.** The array must be a top-level property and the key a direct property of
  the element; anything else throws `NotSupportedException`.
- **Both drivers, and replay.** EF Core and Dapper share one SQL expression, and replay applies the
  same rule in memory, so a rebuilt read model matches the live one.

### Physical columns {#physical-columns}

{verified: CollectivePhysicalColumnIntegrationTests.Apply_EnumSetter_WritesTheUnderlyingNumberToTheColumnAsync, CollectivePhysicalColumnIntegrationTests.Apply_WhereOnAnEnumPhysicalField_ComparesTheNumberAsync, CollectivePhysicalColumnIntegrationTests.Apply_VectorSetter_WritesTheVectorColumnAsync, CollectivePhysicalColumnIntegrationTests.Apply_UpsertElementOnAPhysicalJsonbArray_UpsertsInTheColumnAsync, CollectivePhysicalColumnIntegrationTests.Replay_MatchesLive_ForEnumVectorAndKeyedArrayAsync, DapperCollectivePhysicalColumnIntegrationTests.Apply_EnumSetterAndPredicate_UseTheUnderlyingNumberAsync, DapperCollectivePhysicalColumnIntegrationTests.Apply_VectorSetter_WritesTheVectorColumnAsync, DapperCollectivePhysicalColumnIntegrationTests.Apply_UpsertElementOnAPhysicalJsonbArray_UpsertsInTheColumnAsync, DapperCollectivePhysicalColumnIntegrationTests.Replay_MatchesLive_ForEnumVectorAndKeyedArrayAsync, CollectivePhysicalColumnIntegrationTests.Apply_PhysicalOnlySetter_UpdatesTheColumn_AndLeavesDataByteIdenticalAsync, CollectivePhysicalColumnIntegrationTests.Apply_SetterKeptInBothPlaces_UpdatesTheColumnAndTheDocumentAsync, CollectivePhysicalColumnIntegrationTests.Apply_MixedSetters_UpdateTheColumnAndTheDocument_InOneStatementAsync, CollectivePhysicalColumnIntegrationTests.Apply_WhereOnAPhysicalField_FiltersOnTheColumnAsync, CollectivePhysicalColumnIntegrationTests.Replay_MatchesLive_ForColumnAndDocumentAsync, DapperCollectivePhysicalColumnIntegrationTests.Apply_PhysicalOnlySetter_UpdatesTheColumn_AndLeavesDataByteIdenticalAsync, DapperCollectivePhysicalColumnIntegrationTests.Apply_MixedSetters_UpdateTheColumnAndTheDocument_InOneStatementAsync}

A property marked [`[PhysicalField]`](../perspectives/physical-fields.md) is a real column. A
collective setter that targets one writes the column, as a typed parameter, in the same `UPDATE` as
every other setter. Whether the document is written too depends on the model's
[storage mode](../perspectives/physical-fields.md#FieldStorageMode):

| Storage mode | The column | The document path in `data` |
|---|---|---|
| `Extracted` (and `JsonOnly` with a `[PhysicalField]`) | written | written, with the same value |
| `Split` | written | left alone: the field lives only in the column |

A collective whose setters touch only physical-only (`Split`) fields does not assign `data` at all.
Postgres writes a complete new copy of a jsonb value whenever it changes, including its TOAST
storage and every index entry over the document, so on a table of large documents that copy is most
of the cost of a bulk update. Leaving `data` out of the `SET` leaves the document, its TOAST and its
GIN index untouched, and when no index covers the changed columns the update can be a HOT update.

```csharp{title="A collective that changes only physical columns" description="Lane and Priority are physical-only columns on a Split model, so the collective writes two columns and never rewrites the jsonb document" category="Messaging" difficulty="INTERMEDIATE" tags=["Collective Events", "Perspectives", "Physical Fields", "Performance"] tests=["CollectivePhysicalColumnIntegrationTests.Apply_PhysicalOnlySetter_UpdatesTheColumn_AndLeavesDataByteIdenticalAsync"]}
[PerspectiveStorage(FieldStorageMode.Split)]
public sealed class TicketModel {
  [PhysicalField] public string Lane { get; set; } = "";
  [PhysicalField] public int Priority { get; set; }
  public string Title { get; set; } = "";      // document only
}

[CollectiveApplyFor]
public ICollectiveSpec<TicketModel> Reroute(TicketsReroutedCollectiveEvent e) =>
  new CollectiveSpec<TicketModel>(
    Setters: s => s
      .SetProperty(t => t.Lane, e.ToLane)
      .SetProperty(t => t.Priority, e.Priority),
    Where: r => r.Data.Lane == e.FromLane);
// UPDATE wh_per_ticket SET "lane" = @…, "priority" = @…, updated_at = @…, version = version + 1
//  WHERE id = ANY(@ids)          -- no "data =" in the statement
```

- **Mixed setters are one statement.** A spec that sets a physical field and a document field writes
  the column and the `jsonb_set` chain in the same `UPDATE`.
- **The `Where` reads the column.** A condition on a physical property (`r.Data.Lane == value`,
  `values.Contains(r.Data.Lane)`) compiles to the column, compared against a typed parameter, so an
  index declared on the column serves it. Conditions on document fields keep compiling to
  `data->>'X'`.
- **Computed comparisons read the column too.** `SetProperty(t => t.IsUrgent, t => t.Lane == "hot")`
  compares the `lane` column, null-safely (`IS NOT DISTINCT FROM`), so the result matches the C#
  comparison the in-memory replay makes.
- **Replay matches live.** Replay applies the same setters to the in-memory model, and the
  perspective runner writes the model's physical fields to their columns (and, outside `Split`, to
  the document) exactly as it does after any event. A rebuilt row has the same columns and the same
  document as one the live `UPDATE` produced.
- **No reflection.** Which properties are columns, their names, their storage mode, an enum's scalar
  type and a declared column type come from the
  perspective runner the source generator emits: it registers them at module load in
  `PerspectivePhysicalFieldRegistry`, and both drivers read that. A model with no perspective has no
  registration, and its setters stay document writes.
- **Enumerations are stored as numbers.** An enum column holds the enum's underlying number, and a
  setter, a `Where` condition and a computed comparison all bind that number, the same scalar the
  per-event write stores (see [Physical Fields](../perspectives/physical-fields.md#enum-columns)).
- **Vectors.** A setter on a `[VectorField]` writes the vector column in the same `UPDATE`, in the
  form the per-event write uses (a pgvector parameter on EF Core, the vector's text form on
  Dapper). A vector cannot be compared: a `Where` condition or computed comparison on one throws
  `NotSupportedException`.
- **Keyed arrays in a jsonb column.** `UpsertElement` on an array declared with
  `[PhysicalField(ColumnType = "jsonb")]` upserts the element in the column, in the same statement
  and with the same rules as a document array: replace where it stands or append, several upserts
  on one list compose in call order, and the document array is upserted too outside `Split`. Any
  other column type holds no keyed elements, so `UpsertElement` on it throws
  `NotSupportedException`.
- **An enumeration in a column whose type you declared** (`ColumnType = "text"`, say) throws
  `NotSupportedException`: its stored form is then your choice, which a collective cannot know.

#### jsonb columns: one key, or the whole value {#jsonb-columns}

{verified: CollectivePhysicalColumnIntegrationTests.Apply_KeyInsideAJsonbColumn_SetsThatKey_KeepsTheRest_AndLeavesTheDocumentAsync, CollectivePhysicalColumnIntegrationTests.Apply_WholeJsonbValues_BindAsJsonb_ForAnObjectADictionaryAndNullAsync, CollectivePhysicalColumnIntegrationTests.Replay_MatchesLive_ForJsonbKeysAndWholeValuesAsync, DapperCollectivePhysicalColumnIntegrationTests.Apply_KeyInsideAJsonbColumn_SetsThatKey_AndKeepsTheRestAsync, DapperCollectivePhysicalColumnIntegrationTests.Apply_WholeJsonbValues_ForAnObjectADictionaryAndNullAsync, DapperCollectivePhysicalColumnIntegrationTests.Replay_MatchesLive_ForJsonbKeysAndWholeValuesAsync}

A property declared `[PhysicalField(ColumnType = "jsonb")]` holds an object (or a dictionary, or a keyed
array) in a jsonb column. A collective can set **one key** of the stored object, keeping every other key, or
replace **the whole value**, both in the same `UPDATE` as every other setter and on both drivers.

```csharp{title="One key of a jsonb column, and a whole value" description="Theme is one key of the Settings object in its jsonb column; Counters is replaced whole" category="Messaging" difficulty="INTERMEDIATE" tags=["Collective Events", "Physical Fields", "jsonb"] tests=["CollectivePhysicalColumnIntegrationTests.Replay_MatchesLive_ForJsonbKeysAndWholeValuesAsync"]}
[PerspectiveStorage(FieldStorageMode.Split)]
public sealed class WorkspaceModel {
  [PhysicalField(ColumnType = "jsonb")] public WorkspaceSettings? Settings { get; set; }
  [PhysicalField(ColumnType = "jsonb")] public Dictionary<string, int>? Counters { get; set; }
}

[CollectiveApplyFor]
public ICollectiveSpec<WorkspaceModel> Rebrand(WorkspacesRebrandedCollectiveEvent e) =>
  new CollectiveSpec<WorkspaceModel>(
    Setters: s => s
      .SetProperty(w => w.Settings!.Theme, e.Theme)      // one key; the rest of Settings is kept
      .SetProperty(w => w.Counters, e.Counters));        // the whole value
// UPDATE … SET "settings" = jsonb_set(NULLIF("settings", 'null'::jsonb), '{Theme}', @p0::jsonb),
//              "counters" = @p1::jsonb, …
```

- **One key** (`m => m.Settings.Theme`) compiles to `jsonb_set` over the column. Several keys of one column, or
  a whole value followed by a key, compose in call order. Outside `Split` the same key is set in the document too.
  The key is one level down, set to a value; a deeper path or a computed value throws `NotSupportedException`,
  as does a key of anything but a jsonb physical column.
- **A null object stays null.** A key of a column holding no object changes nothing, live and in the replay:
  set the whole value first when the object may be missing.
- **The whole value** is bound as its JSON and cast to `jsonb`, for an object, a dictionary or a list; `null`
  clears the column, as the per-event write of a null property does. It used to be bound as a CLR value with no
  type, which neither driver could send.
- **Replay matches live.** The in-memory replay sets the same member of the model's object (or replaces the
  value), and the runner writes the column from the model: a rebuilt row's column and document equal the live
  ones. The Dapper per-event write now sends an object in a jsonb column as its JSON; it used to send the
  type's name.

### Per-perspective projection (`Where`)

The **same persisted collective event projects independently into every
perspective that handles it** — across models and across services.
`CollectiveApplyRegistry` is generated **per assembly**, so each service
declares its own `[CollectiveApplyFor]` handler for its own `TModel`;
the one routed event fans out to all of them, and each perspective
interprets the collective intent in **its own** columns.

Each handler projects two things onto its model:

- **the SET clauses** — already per-model via `ICollectiveSpec<TModel>.Setters`;
- **the `WHERE`** — via the optional `ICollectiveSpec<TModel>.Where`
  (an `Expression<Func<PerspectiveRow<TModel>, bool>>?`, default
  `null`). The handler — which *knows its model* — shapes the cohort
  onto its own columns, e.g. `r => r.Data.Status == "Draft"`.

How `Where` composes with the resolver's scope filter is governed by
`[CollectiveApplyFor(ScopeHandling = …)]`, via `CollectiveWhereComposer`:

| `ScopeHandling` | Effective `WHERE` | Use when |
|---|---|---|
| **`Framework`** (default) | `scopeFilter AND Where` (or the scope filter alone when `Where` is null) | The scope envelope (e.g. tenant) must always bind; the handler only *refines* within it and can't over-mutate. |
| **`Custom`** | `scopeFilter AND Where` (a non-null `Where` is **required**) | The handler owns the **cohort** predicate the model-agnostic resolver can't express — but the scope envelope **still binds**. A null `Where` here is a misconfiguration and throws. |

> **The scope envelope always binds.** Both modes AND the resolver's
> scope filter into the SQL `WHERE`; a `Custom` handler refines *within*
> its scope and can never escape it — perspective tables are shared
> multi-tenant, so this is a data-safety guarantee, not a convenience.
> (A `null` scope filter — an explicitly unscoped/global resolver — is
> the only case where a `Custom` handler's `Where` stands alone.) The
> only remaining difference between the modes is that `Framework`
> permits a null `Where` (scope alone) while `Custom` requires the
> handler to supply the cohort predicate.

```csharp{
title: "Refine the cohort within the scope envelope with a per-model Where"
description: "Framework mode ANDs the handler's Where onto the resolver scope filter; Custom mode requires a Where but the resolver scope is still AND-ed in for tenant safety."
framework: "NET10"
category: "Messaging"
difficulty: "ADVANCED"
tags: ["collective-events", "collective-apply-for", "scope-handling", "where", "tenant-safety"]
tests: ["CollectiveWhereComposerTests.Framework_WithHandlerWhere_AndsScopeAndHandlerAsync", "CollectiveWhereComposerTests.Custom_WithHandlerWhere_StillAndsScopeAsync", "CollectiveSpecContractTests.CollectiveApplyForAttribute_AcceptsExplicitScopeHandlingCustomAsync"]
}
// Refine WITHIN the tenant envelope — only orders with no overlay, in the
// event's tenant. Framework mode ANDs the scope filter and this Where:
[CollectiveApplyFor]                                    // ScopeHandling = Framework (default)
public ICollectiveSpec<OrderModel> ApplyTemplate(TemplateAppliedCollectiveEvent e) =>
  new CollectiveSpec<OrderModel>(
    Setters: s => s.SetProperty(j => j.TemplateId, e.TemplateId),
    Where:   r => r.Data.OverlayId == null);

// Own the cohort predicate on the handler's own columns — the resolver
// scope is STILL AND-ed in (tenant safety), even under Custom:
[CollectiveApplyFor(ScopeHandling = CollectiveScopeHandling.Custom)]
public ICollectiveSpec<OrderModel> ClearOverlay(OverlayClearedCollectiveEvent e) =>
  new CollectiveSpec<OrderModel>(
    Setters: s => s.SetProperty(j => j.OverlayId, (Guid?)null),
    Where:   r => r.Data.OverlayId == e.OverlayId);
```

### Ordering comparisons in `Where` {#ordering-comparisons}

A `Where` can compare with `<`, `<=`, `>` and `>=` as well as `==`, `!=` and
`Contains`, over a **numeric, enumeration or temporal** member (`DateTime`,
`DateTimeOffset`, `DateOnly`, `TimeOnly`, `TimeSpan`), on a document path or on a
[physical column](#physical-columns). The natural use is a monotonic guard that keeps a
stale collective from overwriting a newer one:

```csharp{
title: "A monotonic guard in a collective Where"
description: "Only rows whose recorded ordinal is older than the event's are flipped; a missing key counts as 0 through ??."
framework: "NET10"
category: "Messaging"
difficulty: "INTERMEDIATE"
tags: ["collective-events", "where", "ordering", "guard"]
tests: ["DapperCollectiveOrderingIntegrationTests.Ordering_Coalesced_CountsTheMissingKeyAsTheDefaultAsync", "CollectiveOrderingIntegrationTests.Ordering_Coalesced_CountsTheMissingKeyAsTheDefaultAsync"]
}
[CollectiveApplyFor]
public ICollectiveSpec<OrderModel> Activate(ActivationCollectiveEvent e) =>
  new CollectiveSpec<OrderModel>(
    Setters: s => s.SetProperty(o => o.ActiveOrdinal, e.Ordinal),
    Where:   r => (r.Data.ActiveOrdinal ?? 0) < e.Ordinal);   // long? ActiveOrdinal
```

How the comparison is made, and why:

- **A document member is compared through the same cast its `[Indexed]` index is built over**,
  so the index answers the filter: `((data->>'Rank')::integer)`, `((data->>'Reference')::uuid)`,
  `((data->>'Flag')::boolean)`, and the value is bound as the scalar that cast produces. `->>`
  alone is text, and text orders `'10'` before `'9'`. A string member stays text
  (`data->>'Title'`), and an ordering on a member with no index cast (an unsigned long) reads
  `::numeric`. Before [#2823](https://github.com/whizbang-lib/whizbang/issues/2823) every number
  was read as `::numeric`, which no index matched, and a `bool`, `decimal` or temporal equality
  could find no rows at all.
- **A temporal member is compared as its stored microsecond count** (the
  [stored form](../perspectives/jsonb-containment.md) of every date, time and duration), so
  the event's value is bound as the same count and the comparison is exact to the
  microsecond. A key still holding an old rendering makes PostgreSQL refuse the statement
  rather than answer it wrongly.
- **A physical column is compared as itself**, the value bound as the scalar the column
  stores (a `DateTimeOffset` at offset zero, which is all `timestamptz` accepts).
- **A non-nullable member reads a missing key as its declared default**, so the comparison
  answers what the replay answers: `long Ordinal` reads as `0`,
  `string Status { get; init; } = "Draft"` reads as `"Draft"`, an enumeration as its zero
  member. A document has no key for a member whenever the member was **added to the model
  after those rows were written**, so without this the rows that silently leave the cohort are
  the oldest ones.
- **A member with a declared default is still compared through its own read**, so its index
  answers the filter. The compiler decides, when it builds the SQL, whether the default
  satisfies the comparison, and adds `OR <read> IS NULL` only when it does:
  `Status == "Draft"` (default `"Draft"`) emits `(data->>'Status' = @p OR data->>'Status' IS NULL)`,
  `Status != "Draft"` emits `data->>'Status' <> @p`, and `Ordinal < 5` (default `0`) emits
  `(((data->>'Ordinal')::bigint) < @p OR ((data->>'Ordinal')::bigint) IS NULL)`. `Contains`
  follows the same rule. Numbers are compared on the wider of the two types, as PostgreSQL
  does. A null test on a defaulted member is the constant `FALSE` (`== null`) or `TRUE`
  (`!= null`), since the member is never null. Under `!` the member is read as
  `COALESCE(<read>, @default)`, because no index answers a negation anyway. Before
  [#2953](https://github.com/whizbang-lib/whizbang/issues/2953) every defaulted member was read
  through `COALESCE`, which no index is built over.
- **A comparison between two members honors both members' defaults.** A defaulted side is
  expanded, `(a = b OR (a IS NULL AND @default = b))`, and a member of a sibling perspective uses
  that perspective's own defaults.
- **A nullable member's missing key, or a JSON `null`, compares as C# compares a null.** An
  ordering, and `==` against a value, are false for it. `!=` is true for it, so
  `r.Data.X != v` emits `(x <> @p OR x IS NULL)`. Two members are equal when both are null:
  `(a = b OR (a IS NULL AND b IS NULL))`, and `a != b` is `a IS DISTINCT FROM b`. Under `!`
  the compiler makes the comparison false for a null before negating it
  (`NOT (COALESCE(a < b, FALSE))`, and `NOT (COALESCE(x = @p, FALSE))` for an equality), and
  two members under `!` compare with `IS NOT DISTINCT FROM`, so `!(r.Data.X < 5)`,
  `!(r.Data.X == v)` and `!(a == b)` select a row with a missing key in SQL just as the
  in-memory replay does. The row id and a member with a declared default never read as null
  and compare as before. Before [#3000](https://github.com/whizbang-lib/whizbang/issues/3000)
  `!=` and a negated equality compared a null as SQL does, as unknown, and those rows silently
  left the cohort.
  {verified: CollectivePredicateNegatedNullTests.AComparison_IsNullSafeWhereCSharpAndSqlDisagreeAboutANullAsync, CollectiveNegatedNullTests.AComparisonOnAMemberThatCanBeNull_SelectsTheReplaysRowsAsync, DapperCollectiveNegatedNullTests.AComparisonOnAMemberThatCanBeNull_SelectsTheReplaysRowsAsync}
- **To have a nullable member's missing key count as a value**, coalesce it explicitly:
  `(r.Data.X ?? 0) < e.Y`. On a nullable member that is the author's own statement of what the
  absence means, and it is rewritten the same way as a declared default, so `X`'s index still
  answers it. A `??` over a member that already declares a default is ignored (the member is
  never null). A `??` over a [physical column](#physical-columns) is rewritten the same way, over
  the column itself: `(r.Data.Score ?? 0) < 5` on a `[PhysicalField]` member emits
  `("score" < @p OR "score" IS NULL)`, so the column's index answers it, and the NULL rows are
  added only when the fallback satisfies the comparison. Before
  [#2987](https://github.com/whizbang-lib/whizbang/issues/2987) it compiled to
  `COALESCE("score", @p)`, which no index is built over.
  {verified: CollectivePredicateOrderingTests.Compile_CoalescedPhysicalColumn_ComparesTheColumnAndAddsItsNullsWhenTheFallbackSatisfiesAsync, CollectivePredicateOrderingTests.Compile_CoalescedPhysicalColumn_IsTheBareComparisonWhenTheFallbackDoesNotSatisfyAsync, CollectivePhysicalCoalesceIndexUsageTests.ACoalesceOverAPhysicalColumn_FindsTheNullsExactly_ThroughTheColumnsIndexAsync, DapperCollectiveIndexUsageTests.ACollectiveFilter_FindsExactlyItsRows_ThroughTheIndexAsync}
- **A `char` member is compared as the character it is stored as.** C# compares two chars as
  their code points, so `r.Data.Letter == 'x'` carries `120`; the compiler binds `"x"` and reads
  the member as a character, for `==`, `!=` and `Contains`. Before
  [#2954](https://github.com/whizbang-lib/whizbang/issues/2954) it bound the text `"120"`, so
  `==` matched nothing and `!=` matched everything. The member is read through `character(1)`,
  `((data ->> 'Letter')::character(1)) = @p::character(1)`, the cast Entity Framework compares
  a `char` through, so the one index `[Indexed]` builds on a `char` answers both a lens query
  and a collective filter (`==`, `!=`, `Contains`, null tests). The bound value is cast too:
  compared with plain text, PostgreSQL would compare the two as text and the index would go
  unused. A `char` still cannot be ordered: PostgreSQL orders `character(1)` by collation and
  C# orders chars by code point. Before
  [#2986](https://github.com/whizbang-lib/whizbang/issues/2986) a `char` could not be indexed.
  {verified: CollectivePredicateStoreTypeTests.CharEquality_BindsTheCharacterNotItsCodePointAsync, CollectivePredicateStoreTypeTests.CharContains_CastsEachBoundCharacterAsync, CollectivePredicateStoreTypeTests.CharIndexCandidate_IsTheCastTheIndexIsBuiltOverAsync, CollectivePredicateStoreTypeTests.CharOrdering_IsRefusedAsync, CollectiveJsonIndexUsageTests.ACollectiveFilter_IsAnsweredByTheMembersIndexAsync, CollectiveJsonIndexUsageTests.ANegatedCharFilter_FindsEveryOtherRowAsync, JsonIndexUsageTests.TheGeneratedIndexExpression_IsTheOneAQueryUsesAsync, DapperCollectiveIndexUsageTests.ACollectiveFilter_FindsExactlyItsRows_ThroughTheIndexAsync}
- **`== null` and `!= null` compile to `IS NULL` and `IS NOT NULL`.** Binding null as a
  parameter would give `x = NULL`, which is `NULL` for every row, so the test could never
  hold. A **missing key and an explicit JSON `null` are the same thing** here and
  deliberately indistinguishable: `->>` reads both as SQL `NULL`, which is the collapse
  deserialization makes, so separating them in SQL alone would put the apply and the replay
  back out of step in the other direction.
- **A null in a `Contains` list is a null test.** `IN` never matches a NULL, so
  `wanted.Contains(r.Data.Note)` with a null in `wanted` emits
  `(data->>'Note' IN (@p0) OR data->>'Note' IS NULL)` (or `data->>'Note' IS NULL` when the
  null is all the list holds), which the member's index answers. The same holds for a `char`
  read through its `character(1)` cast and for a physical column. A member with a declared
  default is never null, so a listed null matches nothing there, exactly as in the replay.
  Under `!` the membership is made false before it is negated,
  `NOT (COALESCE(<membership>, FALSE))`, so `!wanted.Contains(x)` keeps a row whose member is
  null and unlisted, and `!empty.Contains(x)` keeps every row. Before
  [#2998](https://github.com/whizbang-lib/whizbang/issues/2998) the null was bound into the
  list and those rows silently left the cohort.
  {verified: CollectivePredicateContainsNullTests.ANullBesideAValue_IsANullTestBesideTheListAsync, CollectivePredicateContainsNullTests.OnlyANull_IsTheNullTestAloneAsync, CollectivePredicateContainsNullTests.UnderNot_TheMembershipIsMadeFalseBeforeItIsNegatedAsync, CollectivePredicateContainsNullTests.UnderNot_AnEmptyList_SelectsEveryRowAsync, CollectivePredicateContainsNullTests.ADefaultedMember_IgnoresTheNull_AndAddsItsAbsentKeysForTheDefaultAsync, CollectivePredicateContainsNullTests.ACharMember_CastsTheListAndTestsTheCastForNullAsync, CollectivePredicateContainsNullTests.APhysicalColumn_TestsTheColumnForNullAsync, CollectiveContainsNullTests.AContainsOverAListHoldingANull_SelectsTheReplaysRows_ThroughTheIndexAsync, DapperCollectiveContainsNullTests.AContainsOverAListHoldingANull_SelectsTheReplaysRows_ThroughTheIndexAsync}

> **Index note.** An `[Indexed]` member's index answers every comparison above except one
> under `!`, which reads the member through `COALESCE`.

The defaults are emitted by the perspective generator into `PerspectiveMemberDefaultRegistry`
as a `[ModuleInitializer]`, the same turnkey path the physical columns take — nothing is
discovered by reflection, and a generator is the only thing that *can* see `= "Draft"`, since
`default(T)` at run time reports null for it. Only a literal initializer is read; a member
initialized with an arbitrary expression is left alone rather than registered with a guess.

Refused, with the reason: ordering the row id (PostgreSQL orders a `uuid` by its bytes and
.NET orders a `Guid` by its fields, so the SQL apply and the replay would disagree), a member
that is neither numeric nor temporal, and a document temporal against a physical one (a
microsecond count against a timestamp).

The live apply and the in-memory replay select the same rows; both drivers are held to it by
tests that apply live and replay against the same rows, including the text-ordering trap,
a JSON null and a missing key with and without `!` and `??`.

Making a null compare as C# compares it costs no index use. A positive `==` against a value is
unchanged and is the form an index answers; no inequality is answered by a btree index in any
form (`<>`, `(x <> @p OR x IS NULL)` or `IS DISTINCT FROM`), before or after, which is measured
against a real plan rather than assumed. Inside `q.Of<T>().Any(...)` a `!` around the `Any`
does not reach the inner predicate, because `EXISTS` is never unknown, so the inner comparison
keeps its index under `NOT EXISTS`.
{verified: CollectiveNegatedNullTests.OnlyAPositiveEquality_IsAnsweredByTheIndexAsync, CollectivePredicateNegatedNullTests.AComparison_IsNullSafeWhereCSharpAndSqlDisagreeAboutANullAsync}

### Cross-perspective cohorts (`ICollectiveQuery`)

A `Where` over `row.Data` only sees the table being mutated. When the
cohort is defined by a field on a **sibling** read model — e.g.
the order service's `OrderModel` carries no status (it lives on the sibling
`OrderStatusModel`, keyed by the same id) — the handler's `Apply`
receives an **`ICollectiveQuery`** and reaches the sibling through it:

```csharp{
title: "Reach a sibling read model in the cohort with ICollectiveQuery"
description: "q.Of<TOther>() returns a queryable over a sibling perspective's rows; a correlated .Any(...) translates to a correlated EXISTS in the same single UPDATE on both drivers."
framework: "NET10"
category: "Messaging"
difficulty: "ADVANCED"
tags: ["collective-events", "collective-query", "sibling", "exists", "cohort"]
tests: ["CollectiveDispatcherEFCoreIntegrationTests.DispatchAsync_CrossPerspectiveCohort_ScopesBySiblingTableAsync", "DapperCollectiveApplierIntegrationTests.ApplyAsync_CrossPerspectiveCohort_ScopesBySiblingTableAsync"]
}
[CollectiveApplyFor]                                  // Framework: tenant envelope AND this cohort
public ICollectiveSpec<OrderModel> ApplyTemplate(TemplateAppliedCollectiveEvent e, ICollectiveQuery q) =>
  new CollectiveSpec<OrderModel>(
    Setters: s => s.SetProperty(j => j.TemplateId, e.TemplateId),
    Where:   r => q.Of<OrderStatusModel>()
                   .Any(st => st.Id == r.Id && Eligible.Contains(st.Data.Status)));
```

`ICollectiveQuery.Of<TOther>()` returns a queryable over the sibling
perspective's rows. Both drivers translate the resulting `.Any(...)`
into a **correlated `EXISTS`** in the same single `UPDATE`:

- **EF Core** — `Of<TOther>()` is the live
  `DbContext.Set<PerspectiveRow<TOther>>()`; EF funcletizes the `q.Of()`
  call and emits `EXISTS (SELECT 1 FROM <sibling> s WHERE s.id = d.id AND …)`.
- **Dapper** — the filter compiler reads the `q.Of<TOther>()` node,
  resolves the sibling table (registered via `AddCollectiveTableDapper<TOther>`),
  and emits the same `EXISTS` SQL; `.Any` → `EXISTS`, `Contains` → `IN`.

Supported inside the `.Any(...)`: an `Id`-correlation (`st.Id == r.Id`)
plus equality, ordering and `Contains` leaf predicates over the sibling's
`Data`/`Scope`. Richer shapes (disjunctions, nested `EXISTS`) throw a
clear `NotSupportedException`. Handlers that don't need a sibling simply
ignore the `ICollectiveQuery` parameter.

## Scope

`Scope` is a **`CollectiveScope`** — an abstract polymorphic **record**
(not a bare interface) so the event round-trips through the AOT-strict,
source-generated message serializer via a `$scopeKind` discriminator.
`CollectiveScope` implements `ICollectiveScope` (the behavioral contract
the resolvers use). The built-in scope is
`TenantCollectiveScope(string TenantId)` (kind `"tenant"`). The
`ScopeKind` string selects the `ICollectiveScopeResolver` that owns the
`WHERE`-predicate composition for that scope family.

> **Why an abstract record, not an interface.** The AOT serializability
> analyzer (WHIZ062) rejects a bare non-generic interface property on an
> event — there is no concrete shape to source-generate a serializer
> for. A single polymorphic value on a serializable type uses an
> abstract base with `[JsonDerivedType]` discriminators (the same
> pattern as `AbstractFieldSettings`).

:::updated
**Discriminator contract correction (verified against library commits `f2657adc` and `1b31f58d`)**: the generator does **not** honor custom `TypeDiscriminatorPropertyName` (e.g. `$scopeKind`) or custom `[JsonDerivedType]` strings (e.g. `"tenant"`). Generated serialization always uses **`$type`** with **simple type names** (`"TenantCollectiveScope"`); the attributes act as discovery markers only. Wire payloads and any consumers must expect the `$type`/type-name form, or typed readback returns zero events.
:::

### `TenantCollectiveScope`

```csharp{
title: "Emit a collective event scoped by TenantCollectiveScope"
description: "TenantCollectiveScopeResolver auto-registers by ScopeKind 'tenant' and composes a row.Scope.TenantId == tenantId predicate for the single scope-wide UPDATE."
framework: "NET10"
category: "Messaging"
difficulty: "BEGINNER"
tags: ["collective-events", "tenant-scope", "collective-scope", "publish", "scope-resolver"]
tests: ["TenantCollectiveScopeResolverTests.TenantCollectiveScope_ScopeKind_IsTenantAsync", "TenantCollectiveScopeResolverTests.TenantCollectiveScope_CarriesTenantIdAsync", "TenantCollectiveScopeResolverTests.ScopeFilter_CompiledExpression_MatchesRowsByTenantIdAsync"]
}
var evt = new ArchiveOrdersCollectiveEvent {
  Scope = new TenantCollectiveScope("t-1"),
  OccurredAt = clock.GetUtcNow(),
};
await dispatcher.PublishAsync(evt);
```

`TenantCollectiveScopeResolver` is registered by `ScopeKind` = `"tenant"`
and composes `row => row.Scope.TenantId == tenantId` as the scope
`WHERE` predicate (which compiles to a `scope->>'t'` equality against
the perspective row's scope column).

### Custom scopes

To add a new scope kind (e.g. `OrganizationCollectiveScope`):

1. Derive a record from **`CollectiveScope`** with a unique `ScopeKind`
   string. Deriving from the abstract base — not just implementing
   `ICollectiveScope` — is what makes it AOT-serializable through the
   `$scopeKind` discriminator, and the scope kind must be registered for
   polymorphic serialization the same way the built-in `"tenant"` scope
   is on the base.
2. Implement `ICollectiveScopeResolver` for that kind — return the
   correct `Expression<Func<PerspectiveRow<TModel>, bool>>` for your row
   shape.
3. Register the resolver in DI:
   `services.AddSingleton<ICollectiveScopeResolver, OrgCollectiveScopeResolver>();`

The dispatcher indexes resolvers by `ScopeKind`. A missing resolver is a
handled failure (logged with a structured error class), not a crash.

## `EventFlags` — categorizing events without column churn

Whizbang categorizes events on `wh_event_store` / `wh_outbox` /
`wh_inbox` using a single `flags INTEGER NOT NULL DEFAULT 0` column
that's a bitmask of the `EventFlags` enum:

```csharp{
title: "EventFlags bitmask for categorizing events without column churn"
description: "A [Flags] enum stored in one flags column on wh_event_store/wh_outbox/wh_inbox that lets the pipeline route collective and composite events without adding a boolean column per category."
framework: "NET10"
category: "Messaging"
difficulty: "INTERMEDIATE"
tags: ["collective-events", "event-flags", "bitmask", "routing", "schema"]
unverified: "Reproduces the library EventFlags enum; its Collective and Composite bit values are exercised by EventFlagsTransportTests, which is not among this page's testReferences."
}
[Flags]
public enum EventFlags {
  None       = 0,
  Collective = 1 << 0,
  Composite  = 1 << 1,
  // treatment flags (e.g. NoRebroadcast) and future categories add new
  // flag bits without schema migrations
}
```

The producer stamps `EventFlags.Collective` (`flags & 1`) on the
outbox/inbox row; the pipeline branches on it to route to the collective
apply path. New event categories ship by adding a flag value — no
boolean column per category, no migration tax.

### Flags on the wire {#event-flags-wire-form}

`OutboxMessage.Flags` and `InboxMessage.Flags` carry `EventFlagsNumberJsonConverter`, a
property-level converter that outranks the serializer options, so the flags always travel as the
number. A host whose JSON options carry `JsonStringEnumConverter` (added to its own options or
registered with `JsonContextRegistry`) still hands the store every bit; before this, such a host had
every bit except `Collective` dropped when the event was stored, so an ephemeral event was stored
as Sourced. The converter also reads the comma-separated name list that `JsonStringEnumConverter`
writes, so a message written in that form still reads.
{verified: EventFlagsWireFormTests.OutboxMessage_OptionsWithAStringEnumConverter_WritesFlagsAsTheNumberAsync, EventFlagsWireFormTests.InboxMessage_OptionsWithAStringEnumConverter_WritesFlagsAsTheNumberAsync, EventFlagsWireFormTests.Converter_ReadsANameListAsync}

The outbox and inbox store functions (migration 232) read a name list too, for any writer that
still sends one: each `EventFlags` name sets its bit, matched without regard to case, spaces,
underscores or hyphens (so every `JsonNamingPolicy` reads the same), and a number among the names is
read as its bits. A name `EventFlags` does not define is refused with SQLSTATE `22P02` naming the
token, and nothing is stored, rather than storing an event whose kind cannot be read. Events stored
with lost bits before this change are not repaired.
{verified: StringEventFlagsStoreTests.StoreOutbox_FlagsWrittenAsNames_KeepsEveryBitAsync, StringEventFlagsStoreTests.StoreOutbox_FlagsNamedUnderANamingPolicy_KeepsEveryBitAsync, StringEventFlagsStoreTests.StoreOutbox_FlagsWrittenAsNamesAndANumber_KeepsEveryBitAsync, StringEventFlagsStoreTests.StoreOutbox_FlagsNameNoEventFlagsValueHas_RaisesAndStoresNothingAsync}

### Schema additions

The collective-events feature adds the `flags` column to the three
message tables (all carrying the same `EventFlags` value, preserved
through transport). It adds **no new columns on perspective tables**
(`wh_per_*`) and no per-event array column — perspectives that never
receive collective events pay no schema tax.

> The tenant-scope filter needs a btree `((scope->>'t'))` expression
> index (a `gin(scope)` index cannot serve `->>` equality). That index
> is created **at service startup** by the EF Core schema generator
> (`EFCoreServiceRegistrationGenerator`) — the same one lens tenant
> queries already use — **never in the apply path**. It is a general
> tenant-scope index, not a collective-specific one.

## Persistence, routing, and dispatch {#persistence-routing-and-dispatch}

A collective event is a **first-class persisted `IEvent`**
(`ICollectiveEvent : IEvent`), so it flows through the normal
produce → persist → project pipeline, with one branch at the apply seam.

```mermaid{title="Collective-event apply pipeline from producer to projection UPDATE" description="A collective event flows through outbox, transport, and inbox; the event-store chain routes it to the fixed __collective__ sink, and the perspective worker dispatches it once through the collective dispatcher into a single scope-filtered SQL UPDATE." caption="End-to-end collective-event pipeline: producer to outbox to transport to event store, routed to the fixed __collective__ sink and dispatched once into a single scope-filtered SQL UPDATE"}
sequenceDiagram
  autonumber
  participant P as Producer
  participant OB as wh_outbox (flags)
  participant TX as Transport
  participant ES as wh_event_store (flags)
  participant PE as wh_perspective_events
  participant W as PerspectiveWorker
  participant D as CollectiveDispatcher
  participant H as Perspective handler
  participant A as Executor + Adapter
  participant DB as Projection table

  P->>OB: Publish event (flags |= Collective)
  OB->>TX: Outbox publish (flags preserved)
  TX->>ES: Event-store chain (mig 061) carries flags
  ES->>PE: One '__collective__' sink row (driven by flags & 1)
  PE->>W: Worker leases the __collective__ sink
  W->>D: DispatchAsync (exactly once per event)
  D->>H: Invoke each (TModel, TEvent) handler → ICollectiveSpec
  H-->>D: spec (SET clauses + optional Where)
  D->>A: Compose scope filter ⨯ handler Where ⨯ SET
  A->>DB: Keyset-batched UPDATE ... jsonb_set(...) WHERE <scope AND cohort>
  DB-->>A: Affected row count
  A-->>W: Success → complete sink row by event_work_id
```

1. **Persist.** Published like any event; the producer stamps
   `EventFlags.Collective` on the outbox/inbox row. Migration **061**
   (`061_CollectiveEventRouting.sql`) carries `flags` into
   `wh_event_store` (it was previously dropped on the copy) and stores
   the event on its own stream.
2. **Route.** For each stored event with `(flags & 1) = 1`, migration
   061 creates **exactly one** `wh_perspective_events` row with
   `perspective_name = '__collective__'` (the
   `CollectiveRouting.SINK_PERSPECTIVE_NAME` sink) — driven purely by
   the flag. One sink row per event regardless of how many model handlers
   subscribe. Since migration **391**, a row is created only for a type a
   handler on the service applies, once the service has said which types
   those are; see [only handled types are queued](#only-handled-types-are-queued).
3. **Dispatch.** `PerspectiveWorker` special-cases the `__collective__`
   sink (both channel and drain paths): it loads the collective event(s)
   on the sink stream, resolves `ICollectiveDispatcher` + the projection
   session, calls `DispatchAsync` **exactly once** per event, advances
   the sink cursor, and **skips the per-stream runner** (a collective
   event has no single target stream). The dispatcher fans out internally
   to every matching `TModel` handler.
4. **Complete the sink row.** On a successful dispatch the worker
   completes its own `__collective__` work rows **by `event_work_id`**
   (`_completeCollectiveSinkWorkRows`) — the same completion path every
   standard perspective uses — so an orphan-claim sweep can't re-lease
   them. (Omitting this by-`event_work_id` completion once left applied
   sink rows with `processed_at = NULL`, so they were re-leased and the
   whole-cohort `UPDATE` re-dispatched every tick — a self-sustaining
   re-dispatch loop. That is fixed and regression-locked.)

### Only handled types are queued {#only-handled-types-are-queued}
{verified: CollectiveRowGateSqlTests.Outbox_OnceTheMarkerExists_AHandledTypeGetsItsRow_AndAnUnhandledTypeGetsNoneAsync}

The store creates a `__collective__` row for a stored collective event only on a service whose
`[CollectiveApplyFor]` handlers apply its type. A service stores the collective events of every namespace it
subscribes to, and without this each event of a type nothing there applies became a row that was claimed and then
completed for nothing.

- **Which types.** The consumer registry (`IConsumerRegistry.GetHandledCollectiveEventTypes`) lists the collective
  event types a handler on this service applies. It counts every assembly: each assembly's generated registration
  lists its own handlers, and the registry is the union. A collective type the service only declares, or only
  receives, is not in the list. The startup step and the perspective drain both read this one answer, so they cannot
  disagree.
- **Written at startup.** The schema initialization's associations step writes one `collective` association per
  handled type and one `collective_gate` marker for the service into `wh_message_associations`, in the same call as
  the perspective associations. The step's hash covers the handled set, so a start whose handlers changed writes them
  again even when no table or perspective changed.
- **Gated in the store.** The emit chains (outbox and inbox) skip a collective event of an unassociated type only
  when a marker exists and every service with associations in the schema has written its own.

Every gap in what the gate knows creates rows; none drops them:

| Situation | Result |
|---|---|
| Rolling deploy: the migration is applied before an instance of the new version registers, or an older instance registers after it (its registration removes the marker) | No marker, every row is created, as before |
| The service cannot tell what it handles (no consumer registry, or an assembly built by an older generator) | No marker is written; every row is created |
| Another service shares the schema and has not written a marker | Every row is created for the schema |
| A handler is added | The next start writes its type; past events of the type are applied by a [rebuild](#surviving-a-rebuild) |

A row created before the gate was on, or while it was off, is still concluded by the drain as below.

### Fan-out rows {#fan-out-rows}
{verified: FanOutRoutingSqlTests.Outbox_AFanOutEvent_GetsOneSinkRow_ThoughItCarriesNoCollectiveFlagAsync}

A [perspective fan-out](../perspectives/multi-stream#fan-out-from-another-stream) is the consumer's half of the same
set update: an ordinary event of another stream (`CustomerRenamed`) changes every row of a perspective whose key holds
its stream id. It reaches the sink without any change to the emit chains. The startup associations step writes each
fan-out event type as a `perspective` association whose target is `__collective__`, beside the collective entries,
and the store's existing perspective insert does the rest:

| Case | Rows | Verified |
|---|---|---|
| A fan-out event, outbox or inbox | One `__collective__` row, though the event carries no collective flag | {verified: FanOutRoutingSqlTests.Outbox_AFanOutEvent_GetsOneSinkRow_ThoughItCarriesNoCollectiveFlagAsync}, {verified: FanOutRoutingSqlTests.Inbox_AFanOutEvent_GetsOneSinkRow_ThoughThePassStoredNoCollectiveAsync} |
| Two perspectives, or two services in the schema, fan out one type | Still one row: the sink dispatches each event once and runs every fan-out of it | {verified: FanOutRoutingSqlTests.Outbox_TwoPerspectivesAndTwoServicesFanningOutOneType_StillGetOneSinkRowAsync} |
| The service gates collectives and handles none | The fan-out row is still created; the gate applies to collectives only | {verified: FanOutRoutingSqlTests.Outbox_AFanOutEvent_IsNotGatedByTheCollectiveGate_WhichGatesOnlyCollectivesAsync} |
| A type that is both a collective and fanned out | One row | {verified: FanOutRoutingSqlTests.Outbox_AFanOutEventThatIsAlsoACollective_GetsOneSinkRowAsync} |
| An ordinary event | Its perspective rows and no sink row, with no extra statement | {verified: FanOutRoutingSqlTests.Outbox_AnOrdinaryEvent_GetsItsPerspectiveRow_AndNoSinkRowAsync} |
| A fan-out event the foreign stream's own perspective also reads | One row for each | {verified: FanOutRoutingSqlTests.Outbox_AFanOutEventAPerspectiveAlsoReads_GetsOneRowForEachAsync} |
| A rewind of the sink from a fan-out event | Nothing is flagged or queued, as for a collective: the sink has no runner to replay with | {verified: FanOutRoutingSqlTests.Rewind_OfTheSinkFromAFanOutEvent_FlagsAndQueuesNothing_AsForACollectiveAsync} |
| An ephemeral fan-out event, consumed and past its grace | Its body is reaped: the entries mark the sink as keeping no rewind floor, so the reap never waits for a snapshot the sink would not take | {verified: FanOutRoutingSqlTests.Reap_AFanOutEphemeralBody_IsNotHeldForASnapshotTheSinkNeverTakesAsync}, {verified: FanOutRoutingSqlTests.Reap_WithoutTheSinksNoFloorMarker_AFanOutEphemeralBodyIsHeldAsync} |

The associations step's hash covers the fan-out set, so a start that adds or removes a fan-out writes the
associations again, and the migration ledger records the change. The release that first carries a fan-out therefore
runs the [standby handshake](../../operations/startup/rolling-upgrades): an older instance, whose sink knows nothing of
the fan-out, stands by instead of claiming its rows. An instance that overrides the stand-down and meets a sink row it
cannot apply completes it as before, but never silently: it is counted on `whizbang.collectives.unhandled` and named in
a Warning ([fan-out events](../../operations/workers/perspective-worker#fan-out-events)).

Adding a fan-out to a deployed perspective does not, today, rebuild the perspective: rows written before the fan-out
existed pick up the foreign events committed earlier only once replay folds fan-out events, in the slice that follows.

### A service subscribed to a namespace receives its collective events {#unhandled-collective-events}
{verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_CollectiveRowsNoHandlerHereApplies_AreCompletedWithoutApplying_WarnedOncePerTypeAndCountedAsync}

A service subscribes to the namespace of every event it consumes (see
[event flow](../dispatcher/routing#outbox-routing)), and a namespace subscription carries every event published
to that namespace, collective events included. So a service that consumes some of a namespace's events also stores
each of that namespace's collective events, whether or not it has a `[CollectiveApplyFor]` handler for the type.

- **If the service should apply the event,** add a `[CollectiveApplyFor]` handler for it.
- **If it has no handler,** the store creates no row once the service gates
  ([only handled types are queued](#only-handled-types-are-queued)). A row that exists anyway (created before the
  gate, or while it is off) is completed by the worker without applying it. Whether a handler applies the type is
  the consumer registry's answer, the one the gate reads; a type the registry lists that this instance cannot read
  is left for one that can. The worker counts the row on
  `whizbang.collectives.unhandled` and logs one Warning per event type per batch (`PerspectiveWorker`
  EventId 80) naming the service, the type, the count and a stream. The event stays in the event store, and a
  [rebuild](#surviving-a-rebuild) applies it once a handler is added.
- **If the service has no perspectives at all,** the same applies: the perspective worker
  [waits idle on its drain channel](../../operations/workers/perspective-worker#no-perspective-registry) instead of
  ending, and concludes the sink rows the claim hands it.

Completing the row matches what happens to an event no perspective consumes. Before, the row could not be read and
was never concluded, so the claim offered the oldest such rows again on every poll and the rest of the service's
perspective backlog waited behind them. The details are under
[unhandled collective events](../../operations/workers/perspective-worker#unhandled-collective-events).

### Failure semantics

- Each batch's SQL `UPDATE` either commits or rolls back, with **no per-row
  soft-fail** (there is no `ApplyResult.Delete`/`Purge` equivalent for
  the set-based path). The target use cases ("archive all in tenant T")
  don't want partial-row outcomes.
- A failure between batches leaves the batches that committed in place. The
  retry resumes after the last of them, so every row of the cohort ends up
  holding the collective exactly once (see [Resuming an apply](#resuming-an-apply)).
  A collective dead-lettered partway is recorded as such (see
  [Dead-lettered collectives](#dead-lettered-collectives)).
- A missing resolver or missing executor is a **handled** failure,
  logged with a structured error class on `EventCategoryMetrics.Errors`,
  not a crash.

### Rows that also receive per-stream events

A collective's `UPDATE` and a per-stream apply can write the same row at
the same time: an activation flip across a family
(`IsActive = Id == activated`) runs while the activated member's own event
is being applied to that member's row. The per-stream apply reads the
whole row, folds its event in memory and writes the whole row back, so a
collective that commits between that read and that write used to be
**overwritten silently** by the stale copy, leaving the family with no
active member.

**The guarantee: a collective's committed change is never overwritten by a
per-stream write computed before it.** The per-stream write lands only on
the row version it read; when the collective moved the row in between, the
write is refused, and the per-stream apply re-reads the row, re-applies its
event onto the collective's result and writes again. The final row reflects
both. Neither side has to be ordered or timed against the other, and a
mirror perspective in another service is covered the same way.

Nothing is required of the collective. The version is the PostgreSQL row's
`xmin`, which every `UPDATE` moves on its own, so a collective whose apply
hooks skip or override the `version` bump is still seen. The details, and
what happens when a row keeps changing, are under
[Concurrent writers](../perspectives/perspectives.md#concurrent-writers).
The guard covers the EF Core PostgreSQL perspective store; the Dapper store
does not check versions yet.

## Collective options {#collective-options}

{verified: CollectiveOptionsResolutionTests.Resolve_TakesEachFieldFromTheMostSpecificLayerThatSetsItAsync, CollectiveOptionsResolutionTests.Resolve_WithNothingOverridden_IsTheDefaultsAsync, CollectiveOptionsResolutionTests.Resolve_APerApplyBatchSizeBelowOne_InheritsAsync, CollectiveApplyDiscoveryGeneratorTests.Generator_WithCoverageTreatments_CarriesThemOnTheEntryAsync, CollectiveOptionsRecaptureTests.H54_PerApplyOverHandlerOverConsumerDefault_FieldByField_TheRecordIsTheMergeAsync}

Each apply runs with **options**: its [coverage](#coverage) of records that are not plain live records, and its
execution bounds. They come in layers, and the most specific layer that sets a field wins, **field by field**:

| Layer | Set by | Example |
|---|---|---|
| 1. Built in | Whizbang | `ArchivedRows = Defer` |
| 2. The consumer's defaults | `Whizbang:Collectives` and `services.Configure<CollectiveDefaults>(…)` ([configuration reference](../../operations/configuration/configuration-reference#collectives)) | `"BatchSize": 500` |
| 3. The handler | `[CollectiveApplyFor(SoftDeletedRows = …, ArchivedRows = …, EvictedRows = …, BatchSize = …, StatementTimeoutSeconds = …)]` | A model whose deleted records keep their final state |
| 4. The apply | `Options` on the spec the handler returns, chosen from the event's own data | An event that says whether archived records are in scope |

`Inherit` (the zero value of each treatment) and a batch size or timeout below 1 mean "not set here". The execution
knobs `SerializeApplies`, `LockWaitSeconds` and `LockWaitRenewals` stay global. The options are resolved **once per
apply**, when the handler returns its spec, and [recorded on the apply](#recorded-options), so a replay never resolves
them again and a later change to a default never changes how a past apply replays.

```csharp{title="The layers, merged field by field" description="Soft-deleted coverage and the timeout come from the apply, archived coverage and the batch size from the handler, evicted coverage from the consumer's defaults." framework="NET10" category="Messaging" difficulty="ADVANCED" tags=["collective-events", "collective-options", "coverage", "CollectiveDefaults"] testFile="tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/CollectiveOptionsResolutionTests.cs" testMethod="Resolve_TakesEachFieldFromTheMostSpecificLayerThatSetsItAsync" tests=["CollectiveOptionsResolutionTests.Resolve_TakesEachFieldFromTheMostSpecificLayerThatSetsItAsync"]}
var defaults = new CollectiveDefaults { EvictedRows = AbsentRowTreatment.Skip, BatchSize = 100, StatementTimeoutSeconds = 9 };
var entry = _entry(softDeleted: SoftDeletedRowTreatment.Defer, archived: AbsentRowTreatment.Skip, batchSize: 50);
var perApply = new CollectiveApplyOptions { SoftDeletedRows = SoftDeletedRowTreatment.Skip, StatementTimeoutSeconds = 3 };

var resolved = defaults.Resolve(entry, perApply);
```

Whizbang ships the spec type, `CollectiveSpec<TModel>(Setters) { Where, Options }`, so per-apply options have one
place to go; `ICollectiveSpec<TModel>.Options` defaults to `CollectiveApplyOptions.Inherit` for a spec type of your own:

```csharp{title="A handler's coverage, and an apply's own" description="The attribute sets the handler's treatments; the spec's Options override them per apply, from the event." framework="NET10" category="Messaging" difficulty="INTERMEDIATE" tags=["collective-events", "collective-options", "coverage", "CollectiveSpec"] tests=["CollectiveOptionsRecaptureTests.H54_PerApplyOverHandlerOverConsumerDefault_FieldByField_TheRecordIsTheMergeAsync"]}
[CollectiveApplyFor(SoftDeletedRows = SoftDeletedRowTreatment.Defer, ArchivedRows = AbsentRowTreatment.Skip)]
public ICollectiveSpec<StampAccount> ResetWithOptions(StampResetWithOptions e, ICollectiveQuery _) =>
  new CollectiveSpec<StampAccount>(s => s.SetProperty(a => a.Balance, e.To)) {
    Options = new CollectiveApplyOptions { SoftDeletedRows = e.SoftDeleted, ArchivedRows = e.Archived },
  };
```

The producer does not choose coverage: a collective crosses services whose models differ. A handler that wants the
producer's intent reads it from the event, as above.

:::updated
`CollectiveApplyOptions` used to be the global policy. It is now the per-apply options type, and the global policy is
`CollectiveDefaults`, with the same knobs plus coverage. Rename a registration of your own `CollectiveApplyOptions`
singleton to `CollectiveDefaults`, or configure it with `services.Configure<CollectiveDefaults>(...)`. The per-database
`CollectiveApplyBatchSize`, `CollectiveApplyStatementTimeoutSeconds` and `CollectiveReplaySpecCacheCapacity` of
`PostgresOptions` are now `BatchSize`, `StatementTimeoutSeconds` and `ReplaySpecCacheCapacity` under
`Whizbang:Collectives`, process-wide.
:::

### Coverage {#coverage}

{verified: CollectiveOptionsResolutionTests.Coverage_PacksTheTreatmentsTwoBitsEachAsync, CollectiveCoverageSoftDeleteTests.H39_SoftDeletedRow_Apply_IsReachedInPlace_AndStampedByItsLifeAsync, CollectiveCoverageSoftDeleteTests.H40_SoftDeletedRow_Skip_ThenUndeleted_NothingPendingAsync, CollectiveCoverageSoftDeleteTests.H41_SoftDeletedRow_Defer_UndeletedLater_CaughtUpAfterTheUndeleteEventAsync, CollectiveCoverageAbsenceTests.H31_ArchivedRowRestoredAfterThreeApplies_CaughtUpAtTheDepartureAnchorAsync, CollectiveCoverageAbsenceTests.H32_ArchivedRowsSkipped_NothingIsCaughtUp_AndAllAgreeAsync, CollectiveCoverageAbsenceTests.H38_EvictedRowWokenByAnEvent_CaughtUpBeforeTheWakingEvent_OrNotAsync}

A collective applies to the whole dataset it targets. Coverage says, per **row state**, what an apply does with a
record that is not a plain live record. A live record is always applied.

| Row state | `Apply` | `Defer` | `Skip` | Default |
|---|---|---|---|---|
| [Soft-deleted](#soft-deleted-records) (`SoftDeletedRows`) | Update it in place | Hold it back; apply right after its undelete event | Never, even after an undelete | `Apply` |
| Archived with its stream (`ArchivedRows`) | Not possible | Apply when it comes back, at the point it left | Never | `Defer` |
| Evicted by row retention (`EvictedRows`) | Not possible | Apply when the row is rebuilt, before the events that woke it | Never | `Defer` |

Every treatment is in force, live and on replay, and is [recorded](#recorded-options) on each apply, so a replay uses the
treatment the apply ran with, never today's default. A record away from its table when an apply runs is not reached
then; under `Defer` it is [caught up when it returns](#absences). Rows an archive leaves in their table (the `Keep`
[policy](../events/archive-store#perspective-rows)) are live rows and are applied in place; they never left.
{verified: CollectiveCoverageAbsenceTests.H51_KeepPolicyArchivedRow_IsReachedInPlaceAsync}

#### Soft-deleted records {#soft-deleted-records}

A [soft-deleted](../perspectives/perspectives-with-actions#soft-delete) record stays in its table. Its stamp is keyed by
the record's life, so a replay folds a collective into the life it reached only.

| `SoftDeletedRows` | The live batch | At the undelete |
|---|---|---|
| `Apply` | Reaches the deleted record as it reaches a live one and updates it in place | Nothing is pending |
| `Defer` | Leaves the record out of its batch: a live-record filter (`deleted_id` is the live key) joins the cohort predicate, evaluated when the batch selects and again in the `UPDATE`'s own `WHERE` | The apply is caught up **right after the undelete event**, decided on the record as the undelete left it |
| `Skip` | Leaves the record out of its batch | Nothing is pending: the apply never reaches it |

{verified: CollectiveCoverageSoftDeleteTests.H39_SoftDeletedRow_Apply_IsReachedInPlace_AndStampedByItsLifeAsync, CollectiveCoverageSoftDeleteTests.H40_SoftDeletedRow_Skip_ThenUndeleted_NothingPendingAsync, CollectiveCoverageSoftDeleteTests.H41_SoftDeletedRow_Defer_UndeletedLater_CaughtUpAfterTheUndeleteEventAsync, CollectiveStampingConvergenceTests.H11_RowDeletedAndRecreated_CollectivesInBothLives_ConvergeAsync}

A deleted record keeps folding its own events while it is deleted, and the undelete is an event in the stream's order,
so the point a deferred apply folds at is deterministic. A rewind that decides an apply again at a cut where the record
is deleted follows the apply's recorded treatment: under `Defer` or `Skip` the apply does not reach the record (no
setters, its stamp deleted), and under `Defer` it joins the record's open absence, so the undelete catches it up once.
{verified: CollectiveCoverageSoftDeleteTests.H43_ALateEventMovesTheDeleteAcrossTheCut_ReDecidesReachedIntoDeferredAsync, CollectiveCoverageSoftDeleteTests.H43_ADeferredReDecision_IsCaughtUpAfterTheUndeleteEventAsync, CollectiveCoverageSoftDeleteTests.H43_ALateEventMovesTheDeleteAcrossTheCut_Skip_ReDecidesReachedIntoNotReached_NothingPendingAsync, CollectiveCoverageSoftDeleteTests.H43_ALateEventMovesTheDeleteAcrossTheCut_Apply_ReachesTheDeletedRecordInPlaceAsync, CollectiveCoverageSoftDeleteTests.H41_ALateEventBeforeALiveDelete_KeepsTheDeferredApplyPending_AndTheUndeleteCatchesItUpOnceAsync}

### Absences: a record away, and its return {#absences}

{verified: CollectiveCoverageAbsenceTests.H31_ArchivedRowRestoredAfterThreeApplies_CaughtUpAtTheDepartureAnchorAsync, CollectiveCoverageAbsenceTests.H36_NewGenerationAppend_PendingAppliesFoldBeforeTheNewEventAsync, CollectiveCoverageAbsenceTests.H37_AutoRestoreInline_CatchesUpBeforeTheAppendedWriteFoldsAsync, CollectiveCoverageAbsenceTests.H38_EvictedRowWokenByAnEvent_CaughtUpBeforeTheWakingEvent_OrNotAsync, CollectiveCoverageAbsenceTests.H44_MorePendingAppliesThanTheCap_CatchUpInSeveralRewinds_ToTheSameRowAsync, CollectiveCoverageAbsenceTests.AnArchivedWholeStream_RecordsItsRecordsAbsence_WithTheCollectivesInFlight_AndDeletingTheArchiveClosesItAsync, CollectiveCoverageSoftDeleteTests.H41_SoftDeletedRow_Defer_UndeletedLater_CaughtUpAfterTheUndeleteEventAsync}

A record **leaves the covered set** when it is soft deleted under an apply that defers deleted records, when its stream
is archived whole and its table drops or archives it (the `Drop` or `Archive` row policy), or when row retention evicts
it. An apply that runs while it is away cannot reach it. Under `Defer` the apply reaches it when it comes back, at the
point it left, so the record reads as if it had never been away.

**One record per absence.** The departure writes one row to `wh_collective_absences` (migration 1353), whatever the
number of applies that pass while the record is away:

| Column | Holds |
|---|---|
| `model_name`, `row_id`, `life_id` | The record and the life that left |
| `kind` | How it left: soft deleted (1), archived (2), dropped (3), evicted (4) |
| `tenant` | The record's tenant when it left |
| `left_mark` | The commit-order position of collective events when it left |
| `unfinished` | The collectives at or below `left_mark` whose apply had not passed the record then |
| `left_event_id`, `left_commit_sequence` | The record's last folded event when it left: where the catch-up anchors |
| `returned_mark`, `return_event_id` | Where it came back (null while it is away) |
| `caught_up_through`, `caught_up_at` | How far the catch-up has decided, and when it finished |

#### "Has the apply passed this record?" is decided once {#apply-passed-decided-once}

{verified: CollectiveApplyPassedAgreementTests.ThePassedRule_InTheReachTheCatchUpAndTheDeparture_AgreesOverGeneratedRecordsAsync, CollectiveApplyPassedAgreementTests.TheRule_IsInlined_NeverCalledByTheDepartureOrTheCatchUpAsync, CollectiveApplyPassedGuardTests.TheReachTheCatchUpAndTheDeparture_EachReadTheOneImplementationAsync, CollectiveApplyPassedGuardTests.NoSqlFunction_DecidesWhetherAnApplyPassedARecordInline_OutsideTheOneImplementationAsync, CollectiveApplyPassedGuardTests.NoCSharpPath_DecidesWhetherAnApplyPassedARecord_OutsideTheOneImplementationAsync}

An apply has **passed** a record when it completed, or when the record's id sorts at or below the apply's `through_id`
in uuid order. The departure's unfinished collectives, the catch-up's pending applies and the replay's reach all ask
that question, and it is answered in one place in each language (#3156):

- **In SQL, `wh_collective_apply_passed`** (migration 1440). The departure (both of its uses) and the catch-up's pending
  read ask it. It is an inlinable SQL function, declared `STABLE` on purpose, so the planner writes its expression into
  each caller's plan and nothing calls it at run time: each plan is the plan it had.
- **In C#, `CollectiveApplyReach.Passed`**, which the replay's reach (`Reaches`) asks.

The two were written three times before, and agreed only because uuid order is the order of the ids' text, which the C#
compared. Now a property test holds the reach, the catch-up, the departure and the function to one answer over 576
generated apply and record pairs, with ids drawn so their in-memory byte order and their uuid order disagree; it fails
when the C# compares bytes. It also counts no call of the function through the departure and the catch-up. A guard
test fails on any SQL function or C# path that compares a record with `through_id` outside the one implementation; the
sink's batch walk, which defines `through_id`, is the one site it allows, by its exact text.

#### The departure is lock-free (Option C) {#lock-free-departure}

{verified: CollectiveCoverageRaceTests.H33_AppliesInFlightAndUnstartedAtTheDeparture_ArePendingAtReturn_OnePastItIsNotReDecidedAsync, CollectiveCoverageRaceTests.H34_ABatchAndADepartureRacing_EitherOrder_ExactlyOneOutcome_NoLossAsync, CollectiveCoverageRaceTests.H35_ABatchAndAReturnRacing_EitherOrder_NoDoubleApply_NoMissAsync, CollectiveCoverageRaceTests.H42_TheRunnerSoftDeletingWhileABatchPassesTheRow_EitherOrder_DeferredExactlyOnceAsync}

The departure is recorded by the write that takes the record out (the runner's write that deletes it, the whole-stream
archive, the eviction reap), in the same statement, after that write holds the record's row lock. It reads the
commit-order position P of collective events then (`left_mark`). Every committed collective at or below P whose apply has
not passed the record counts as **unfinished** for it, including a collective still queued with no progress record yet,
unless a stamp of its apply is already on the record. There is no model-wide or cross-tenant lock: a batch and a
departure racing on the same record are ordered by the record's own row lock.

| Who takes the row lock first | Outcome |
|---|---|
| The batch | It updates and stamps the record; the departure then sees the stamp and does not list the apply. An archive takes the updated, stamped record with it |
| The departure | The batch's `UPDATE` finds the record gone (or deleted, under `Defer`), and the apply is already listed as unfinished, so the return catches it up |

Either order gives exactly one outcome and loses nothing. The fenced alternative the design kept as a fallback (a
per-model and per-tenant advisory lock taken by every departure and batch) was not needed: the race scenarios H33 to H35
and H42, written first with held transactions in both orders, converge with the lock-free departure.

```mermaid{caption="Departure and return: the record's write records where it left, applies pass it while it is away, and the rewind its return flags decides each pending apply at the point it left, in apply order." tests=["CollectiveCoverageAbsenceTests.H31_ArchivedRowRestoredAfterThreeApplies_CaughtUpAtTheDepartureAnchorAsync", "CollectiveCoverageRaceTests.H34_ABatchAndADepartureRacing_EitherOrder_ExactlyOneOutcome_NoLossAsync", "CollectiveCoverageAbsenceTests.H44_MorePendingAppliesThanTheCap_CatchUpInSeveralRewinds_ToTheSameRowAsync"]}
sequenceDiagram
    participant W as Record's write (delete, archive, eviction)
    participant A as wh_collective_absences
    participant S as Collective sink
    participant R as Return (undelete, restore, wake)
    participant RW as Rewind
    W->>A: same statement, under the row lock: left_mark = P, unfinished, left event
    S->>S: batches pass the record's place; it is not there (or is filtered out)
    R->>A: returned_mark, return event; cursor flagged, catch-up pending
    RW->>A: pending applies: Defer recorded, committed after P or unfinished, at or before the return, no stamp on the record
    RW->>RW: fold to the return point; decide each pending apply there, in apply order
    RW->>A: row, stamps and caught_up_through in one write (at most MaxCatchUpAppliesPerRewind)
    Note over RW,A: More pending: the flag stays set and the next rewind takes the rest
```

#### The return and the catch-up {#absence-catch-up}

{verified: CollectiveCoverageAbsenceTests.H44_MorePendingAppliesThanTheCap_CatchUpInSeveralRewinds_ToTheSameRowAsync, CollectiveCoverageSoftDeleteTests.H44_MoreDeferredAppliesThanTheCap_CatchUpAfterTheUndeleteInSeveralRewinds_InApplyOrderAsync, CollectiveCoverageAbsenceTests.H46_TwoTenants_ARestoreInOne_CatchesUpOnlyThatTenantsAppliesAsync, CollectiveCoverageAbsenceTests.H47_APendingAppliesCollectiveStreamArchivedWhole_ReadThroughTheArchive_DeletionRefusedAsync, CollectiveStampsSqlTests.Pending_LeavesOutAnApplyThatStampedTheRecord_HotOrArchivedAsync, CollectiveStampsSqlTests.Pending_LeavesOutAnApplyWhosePayloadWasForcedAwayAsync}

The write that brings the record back records the return point and flags the record's cursor for a rewind, which stays
flagged until its catch-up has run. Where the record returns:

| How it left | It returns | The return point |
|---|---|---|
| Soft deleted | The undelete event | Right after the undelete event |
| Archived whole (`Archive` policy) | The [restore](../events/archive-store#restoring-an-archive), or the `AutoRestore` an append runs inline, in the write's own call | The event it left on, before the appended write |
| Dropped with its stream (`Drop` policy) | The restore of its stream: the cursor the `Drop` policy deleted is made again at the return point and flagged, so the rewind that makes the record again catches it up | The event it left on |
| Evicted | The replay that makes the record again (the wake from its floor snapshot) | The event it left on, before the events that woke it |
| Its stream started a [new generation](../events/archive-store#new-generation) | The new generation, its parked cursor brought back live and flagged | Before the new generation's first event |

The rewind folds the record to the return point and, in apply order, decides each **pending** apply there: an apply of
the record's model and tenant (or with no tenant) whose recorded coverage defers the state the record was in, whose
collective committed after `left_mark` or was unfinished then, at or before the return, that passed the record while it
was away, and that left no stamp on it, hot or archived. A collective the commit-order stamper has not reached yet at
the return has no commit sequence to compare; it can only be newer than the departure (one that reached the record
before it left would have left a stamp), so it counts as after it, and the passed-the-record and no-stamp checks still
filter it. Its stream's archive is held for the return the same way. The predicate is evaluated on the record as it is at that point,
after the earlier pending applies; a match folds the setters and writes a stamp anchored at the return point. Then the
rewind folds the record's events after the return point and writes the record, its stamps and the absence's progress in
one statement. The pending collectives are read by id, through the archive when their stream is archived.

**Capped catch-up.** One rewind decides at most `MaxCatchUpAppliesPerRewind` pending applies (default 512,
[`Whizbang:Collectives`](../../operations/configuration/configuration-reference#collectives)) and records how far it
got; the cursor stays flagged and the next rewind decides the rest at the same point, after the ones already stamped
there. All of them sit at one anchor in apply order, so a partly caught-up record is a valid state, and the record reads
the same however many rewinds it took. A record with nothing pending closes its absence. A storm of restores spreads its
catch-ups over cycles the same way.
{verified: CollectiveCoverageAbsenceTests.H45_RestoreStorm_SpreadOverCycles_AndAWaiterWaitsForTheCatchUpAsync}

Until its catch-up commits, a returned record is readable without its pending applies. A caller that
[waits for the perspective](../perspectives/perspective-sync) waits for the catch-up, because the record's rewind is
still owed.

```csharp{title="An archived record caught up at its return" description="From CollectiveCoverageAbsenceTests (H31): three applies pass a record archived whole; its return folds all three at the event it left on, in apply order, under either row policy." framework="NET10" category="Messaging" difficulty="ADVANCED" tags=["collective-events", "coverage", "absences", "archive"] testFile="tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveCoverageAbsenceTests.cs" testMethod="H31_ArchivedRowRestoredAfterThreeApplies_CaughtUpAtTheDepartureAnchorAsync" tests=["CollectiveCoverageAbsenceTests.H31_ArchivedRowRestoredAfterThreeApplies_CaughtUpAtTheDepartureAnchorAsync"]}
await h.SetRowPolicyAsync(policy);                 // Archive or Drop
var (a, events) = await h.OpenCreditedAsync(100m);
await h.FoldAsync(a, events);
await h.ArchiveWholeAsync(a);                      // the record leaves: one absence
var applies = new[] {
  await h.AppendCollectiveAsync(new StampBonus { Scope = CollectiveHarness.Scope(), Amount = 10m }),
  await h.AppendCollectiveAsync(new StampReset { Scope = CollectiveHarness.Scope(), To = 1m }),
  await h.AppendCollectiveAsync(new StampBonus { Scope = CollectiveHarness.Scope(), Amount = 5m }),
};
foreach (var apply in applies) {
  await h.ApplyAsync(apply);                       // each passes the record while it is away
}

await h.ReturnAsync(a, policy);                    // restore (Archive) or recreate (Drop)

// Balance 1, Bonus 5: bonus 10, reset to 1, bonus 5, folded in apply order;
// every catch-up stamp anchors at events[^1], the event the record left on, and live, rewind and rebuild agree.
```

**Where the return is marked, and why the departure is not marked the same way.** A return is marked where commit order
stands: the commit-order stamper's sequence, never below the highest commit sequence the hot rows hold
(`_wh_commit_order_mark`, migration 1390). An archive takes a stream's newest rows out of the hot store, so a collective
archived whole before the return sat above a mark read from the hot rows alone, and the catch-up passed it over. The
departure stays at the hot maximum. The two marks err in opposite directions on purpose and must not be unified:

| Mark | Reads | Errs | Why that direction is safe |
|---|---|---|---|
| Departure (`left_mark`) | The highest commit sequence the hot rows hold | Low | The catch-up covers a wider range, and the no-stamp check leaves out what already reached the record. Marked at the sequence instead, it would sit above an apply committing just after the departure with a lower sequence, which would then never be caught up |
| Return (`returned_mark`) | Where commit order stands | High | A stamp in flight can put the sequence ahead of what is committed, but that only admits a collective whose apply must already have passed the record, with no stamp on it, to be pending |

{verified: CollectiveStampsSqlTests.AReturn_IsMarkedWhereCommitOrderStands_SoACollectiveArchivedBeforeItIsPendingAsync, CollectiveStampsSqlTests.ADeparture_IsMarkedAtTheHotMaximum_SoAnApplyAboveItIsCaughtUp_ThoughTheSequenceRanAheadAsync, CollectiveCoverageAbsenceTests.H47_APendingAppliesCollectiveStreamArchivedWhole_ReadThroughTheArchive_DeletionRefusedAsync}

**A restore returns archived and dropped records.** The restore of a stream archived whole (and the
[`AutoRestore`](../events/archive-store#restoring-an-archive) an append runs inline) returns every record the archive
moved out (migration 1390): an archived record at the event it left on, and a dropped one too. The `Drop` policy deleted
the dropped record's cursors, so each of the model's perspectives without a parked cursor gets one made again at the
return point and flagged, and the rewind that makes the record again catches it up.
{verified: CollectiveStampArchiveTests.ARestore_ReturnsTheRecordsTheArchiveMovedOut_AndBringsTheirStampsBackHotAsync, CollectiveCoverageAbsenceTests.ARestoreUnderDrop_ReturnsTheDroppedRecord_WithACursorFlaggedForItsCatchUpAsync, CollectiveStampingRetentionTests.H27_RowArchivedAndRestored_UnderArchiveOrDrop_BothCatchUpAsync, CollectiveCoverageAbsenceTests.H37_AutoRestoreInline_CatchesUpBeforeTheAppendedWriteFoldsAsync}

**Archived stamps come back hot.** A restore, or a [new generation](../events/archive-store#new-generation) of the
stream, moves the record's stamps kept beside the archive back to the hot table, keyed as they were; a stamp the hot
table already holds wins. A rewind of the returned record then folds both its earlier stamps and its catch-up stamps.
{verified: CollectiveStampArchiveTests.ARestore_ReturnsTheRecordsTheArchiveMovedOut_AndBringsTheirStampsBackHotAsync, CollectiveStampArchiveTests.ANewGeneration_BringsTheArchivedStampsBackHotAsync}

**A record moved out before absences existed.** A record archived or dropped before its release recorded absences has
no absence row. The restore and the new generation record one for it before the archived rows go back, as having left
at the stamping floor (the first stamped apply, `left_mark` 0), for a record of a registered collective model. So every
stamped apply that ran while it was away is pending at its return, and its legacy applies fold by the rule before
stamping.
{verified: CollectiveCoverageAbsenceTests.ARestoredRecordWithNoAbsence_ReturnsAsHavingLeftAtTheStampingFloorAsync, CollectiveCoverageAbsenceTests.H49_RowArchivedBeforeTheUpgrade_RestoredAfterStampedApplies_LeftAtTheStampingFloorAsync}

**A collective the stamper has not reached is still caught up.** The commit-order stamper can lag behind the apply, so
at a record's return an apply's collective may have no commit sequence yet. It counts as after the departure (above),
so the returned record still gets it, and the retention gate keeps its stream's archive until it has.
{verified: CollectiveCoverageAbsenceTests.ACollectiveTheStamperHasNotReachedAtTheReturn_IsStillCaughtUpAsync, CollectiveStampsSqlTests.Pending_TakesAnApplyWhoseCollectiveTheStamperHasNotReachedAsync, CollectiveRetentionGateTests.AnAbsence_AwaitsAnApplyWhoseCollectiveTheStamperHasNotReachedAsync}

**When an absence ends without a return.** Deleting a stream's archive closes the open absences of its records: with the
archive gone they can never come back from it. A `ModelAction.Purge` removes the record's absences with its stamps, and
a later `Resurrect` starts a new life with nothing to catch up. Closed, caught-up absences are pruned with the stamps once the
record's [floor](#stamp-retention) passes their return.
{verified: CollectiveCoverageAbsenceTests.AnArchivedWholeStream_RecordsItsRecordsAbsence_WithTheCollectivesInFlight_AndDeletingTheArchiveClosesItAsync, CollectiveCoverageAbsenceTests.H48_PurgeThenResurrect_NoCatchUp_AndThePurgeRemovesTheStampsAsync, CollectiveStampsSqlTests.AnAbsence_IsPrunable_OnlyCaughtUp_AndOnceTheFloorPassesItsReturnAsync}

An apply an absence awaits holds its collective's stream: the stream [keeps its
history](#a-collective-stream-keeps-its-history) until the catch-up has passed the apply. An apply dead-lettered while the
record is away is pending at the return only if it is recovered; purged, it never reaches the record.
{verified: CollectiveCoverageAbsenceTests.H50_ApplyDeadLetteredWhileTheRowIsAway_RecoveredOrPurgedAsync}

#### Collective models are registered when their host starts {#collective-model-registration}

{verified: CollectiveModelRegistrationStartupStepTests.AtHostStart_EachModelAHandlerNames_IsRegistered_BeforeItsFirstApplyAsync, CollectiveModelRegistrationStartupStepTests.ARestart_RegistersNothingNew_AndKeepsEveryKeyAsync, CollectiveModelRegistrationStartupStepTests.AnAccountEvicted_BeforeAnyApply_RecordsItsAbsenceAsync, CollectiveModelRegistrationStartupStepTests.AHostThatFoldsTheModels_WithEveryHandlerRemoved_RetiresThem_AndKeepsTheirKeysAsync, CollectiveModelRegistrationStartupStepTests.AHostWithNoCollectivesAndNoPerspectives_ReachesNoDatabaseAsync, CollectiveModelRegistrationSqlTests.AnEvictedRecord_OfAModelNoCollectiveCovers_RecordsNoAbsenceAsync, CollectiveModelRegistrationSqlTests.AModelWhoseHandlersAreAllRemoved_KeepsItsAbsences_AndRecordsNoNewOnes_UntilAHandlerReturnsAsync, CollectiveModelRegistrationSqlTests.Registration_IsIdempotent_AcrossRestarts_AndKeepsEveryKeyAsync}

An eviction records an absence only for a model a collective handler names, so a model no collective covers writes
nothing and absence rows stay bounded. Each such model is registered in `wh_collective_models` when its host starts, by
the blocking **`CollectiveModels`** startup step (after `Migrate`, on every instance), from the generated collective
registry, before any eviction of it can run (`wh_register_collective_models`, migration 1354). The step is idempotent:
a model registered before keeps its key, which names its stamps and is never reused, and hosts starting together take
turns on one transaction lock. A host with no collectives and no perspectives reaches no database.

**Retirement.** A model the host folds (one of its perspectives' models) that no handler names any more is retired
(`retired_at`): its absences stay until the prune takes them, and its evictions record no new one. A handler declared
again in a later release brings it back with its key. A model the host does not fold is left as it is, so a service
sharing the schema never retires another service's model.

### Recorded options and fingerprints {#recorded-options}

{verified: CollectiveStampingSqlTests.AnApply_RecordsItsResolvedOptions_TheirCoverage_AndTheFingerprintsOfWhatItRanAsync, CollectiveApplyProgressTests.Parameters_OfARecord_CarryTheModelTenantOptionsAndFingerprintsAsync, CollectiveApplyProgressTests.Recording_TakesTheTenantOfATenantScope_AndNoneOfAnotherAsync, CollectiveOptionsResolutionTests.ToJson_IsCanonical_KeysInAFixedOrderAsync, CollectiveOptionsResolutionTests.Fingerprint_CoversTheTreatments_NotTheExecutionKnobsAsync, CollectiveOptionsResolutionTests.CollectiveFingerprint_IsTheSameWhateverTheParameterOrder_AndChangesWithAValueAsync}

The first batch of an apply records, on its [progress record](#resuming-an-apply) and in the same statement (no extra
round trip), what the apply ran with:

| Column on `wh_collective_apply_progress` | Holds |
|---|---|
| `apply_id` | The apply's id, which its stamps reference |
| `model_key`, `tenant` | The model (from `wh_collective_models`) and the tenant of a tenant scope (null for another scope kind) |
| `options` | The resolved options as canonical JSON, keys in a fixed order, with the payload version `"v"` |
| `coverage` | The three treatments packed two bits each (soft-deleted, archived, evicted) |
| `options_fp` | SHA-256 of the semantic options: the version and the three treatments. Batch size and timeout are left out, since they never change a result |
| `predicate_fp`, `setters_fp` | SHA-256 of the SQL the apply actually ran: the rendered `WHERE` and `SET` list, each with its bound parameter values in parameter-name order |
| `stamped`, `stamps` | Whether the apply stamps, and how many records its batches selected: an upper bound on its stamps, never read to decide [retention](#stamp-retention) |
| `collective_stream_id` | The stream the collective is stored on, filled when the record is created (migration 1360), so the [retention gates](#a-collective-stream-keeps-its-history) find a stream's applies |
| `payload_lost_at` | When the apply's payload was lost: a replay found the payload of an apply recorded before stamping [gone](#a-collective-whose-payload-is-gone), or an operator [forced a purge](#forcing-a-purge) of its stream |

```json{title="An apply's recorded options" description="Canonical JSON with the payload version first; the timeout is null when unset." tests=["CollectiveOptionsResolutionTests.ToJson_IsCanonical_KeysInAFixedOrderAsync"]}
{"v":1,"SoftDeletedRows":"Apply","ArchivedRows":"Defer","EvictedRows":"Skip","BatchSize":250,"StatementTimeoutSeconds":7}
```

The fingerprints let a later release tell when today's code and defaults would decide an apply differently than they
did: [when the code or the defaults change](#when-the-code-or-the-defaults-change) compares them, and a
[recapture](#recapturing-recorded-decisions) decides an apply again on request.

### When the code or the defaults change {#when-the-code-or-the-defaults-change}

{verified: CollectiveFingerprintTests.TheRenderedFingerprints_EqualTheOnesTheApplyRecordedAsync, CollectiveFingerprintTests.ARebuildOfManyRows_ComparesEachApplyOnceAsync, CollectiveFingerprintTests.TheMemory_ComparesOncePerApply_UpToItsCapacityAsync, CollectiveFingerprintTests.APredicateChange_IsAWarning_AndASettersChange_IsReportedRebuildAdvisedAsync, CollectiveFingerprintTests.AComparisonThatThrows_IsLogged_AndTheReplayGoesOnAsync, CollectiveFingerprintTests.AChangedHandler_IsReportedOnce_WithACappedCountAsync, CollectiveFingerprintTests.AChangedDefault_IsReportedOnce_WithAnExactCountUnderTheCap_ThroughTheMaintenanceStepAsync, CollectiveOptionsRecaptureTests.H53_DefaultsChangedBetweenReleases_EachApplyReplaysWithItsRecordedOptionsAsync, CollectiveOptionsRecaptureTests.H55_CoverageMismatchOnRebuild_ReDecideOff_TheRecordedCoverageHolds_AndIsReportedAsync, CollectiveOptionsRecaptureTests.H61_AnApplyResumedByAReleaseWithDifferentDefaults_KeepsItsRecordedOptionsAsync}

**A recorded decision never changes by itself.** A replay folds an apply with the options it recorded and the decisions
it stamped, whatever the defaults or the handler's code are today. Two things say when today's would differ:

**At replay, once per apply per process.** The first time a process's replay folds a stamped apply, it resolves the
apply's options with today's defaults, renders its predicate and `SET` list through the driver, and compares them with
the fingerprints the apply recorded. A difference is counted in `whizbang.collective.apply.fingerprint_mismatch`
(tag `kind`) and logged once:

| `kind` | Level | What the replay does |
|---|---|---|
| `options` | Information | Uses the recorded options (its coverage included) |
| `predicate` | Warning | Keeps the recorded decisions; a [history change](#a-history-change-decides-again) re-decides with today's predicate |
| `setters` | Warning, naming the model with a rebuild advised | Folds today's setters at the recorded anchors, so a rebuilt row can differ from its live row |

The process remembers up to `FingerprintCheckCapacity` applies (default 65,536; `0` compares on every fold), so a rebuild
of many rows compares each apply once. A comparison that throws is logged and the replay goes on without it.

**At the first maintenance cycle after a deploy.** Each generated `CollectiveApplyEntry` carries `HandlerHash`, the
fingerprint of the handler method's code with trivia removed. The **`collective-drift-report`**
[maintenance step](../workers/maintenance-steps#collective-stamp-maintenance) compares each handler's hash, and the
fingerprint of today's defaults, with the ones it stored last time (`wh_collective_handler_fingerprints`, migration
1370), logs each change once with the number of recorded applies decided under the earlier one, and stores today's. A
changed handler is a warning; changed defaults are information. The count stops at `DriftReportCountCap` (default 10,000)
and then reads "at least". The first sight of a handler is stored without a report, and every later cycle finds nothing
changed, so the fleet hears of a change once.

```text{title="The drift report" description="The two lines the collective-drift-report step logs, once each per change." tests=["CollectiveFingerprintTests.AChangedHandler_IsReportedOnce_WithACappedCountAsync", "CollectiveFingerprintTests.AChangedDefault_IsReportedOnce_WithAnExactCountUnderTheCap_ThroughTheMaintenanceStepAsync"]}
Collective handler {EntryKey} changed since the last start; {Applies} recorded applies were decided by the earlier code. Their decisions stand; a recapture re-decides them, and a rebuild is advised when the setters changed (#3028 addendum A.5)
The collective defaults (Whizbang:Collectives coverage) changed since the last start; {Applies} recorded applies keep the options they recorded, and applies from now on take the new ones. A recapture re-decides recorded applies (#3028 addendum A.5)
```

Neither report changes a decision. Only a recapture does.

### Recapturing recorded decisions {#recapturing-recorded-decisions}

{verified: CollectiveRecaptureTests.TheDelta_HoldsOnePageAtATime_AndResumesAtItsCursorAsync, CollectiveRecaptureTests.SeveralAppliesOnOneRow_RewindItOnce_FromTheLowestCutAsync, CollectiveRecaptureTests.ADryRun_OpensNoPass_AndADryRunOfNothing_CountsNothingAsync, CollectiveRecaptureTests.AnOpenPass_RefusesARequestForOtherApplies_UntilItsRewindsRanAsync, CollectiveRecaptureTests.ARowWhoseHistoryIsGone_IsFrozen_AndNotRewoundAsync, CollectiveRecaptureTests.AnInterruptedPass_IsResumedAndClosedByTheMaintenanceStep_ACycleAtATimeAsync, CollectiveOptionsRecaptureTests.H56_CoverageMismatch_ReDecideOn_RowsReDecided_AndTheRecordedOptionsReplacedAsync, CollectiveOptionsRecaptureTests.H57_OptionsWidenCoverage_RowsAdded_AtTheCommitOrderCut_OrTheReturnPointAsync, CollectiveOptionsRecaptureTests.H58_OptionsNarrowCoverage_RowsDropped_NoResidueOfTheSettersAsync, CollectiveOptionsRecaptureTests.H59_APredicateChangeThatAddsAndDropsRows_CountsReported_RowsAgreeAsync, CollectiveOptionsRecaptureTests.H60_ACrashMidRecapture_ThenResume_CompletesOnce_WithExactCountsAsync, CollectiveOptionsRecaptureTests.H62_RecaptureDryRun_CountsOnly_WritesNothingAsync}

`ICollectiveRecapture.RunAsync(model, applies, dryRun)` decides the stamped applies of a model (or only the collectives
named) again under today's options and code. Run the dry run first: it counts and writes nothing.

| Count (`CollectiveRecaptureResult`, and `whizbang.collective.recapture.rows{result}`) | A record that |
|---|---|
| `Added` | The apply now reaches and did not |
| `Dropped` | The apply reached and no longer does |
| `Unchanged` | Keeps its decision |
| `Frozen` | Is below its [replay floor](#stamp-retention): its history is gone, so its decision is final and it is not rewound |

**How a pass runs.** The delta replays each record in memory from its stream's start, a page of `RecaptureBatchSize`
records at a time (default 1,000), at most `MaxBatchesPerCycle` pages a cycle (default 50). Each page flags a rewind of
each changed record from its lowest changed cut (several applies on one record rewind it once), adds its counts and moves
the pass's stored cursor in one transaction (`wh_collective_recaptures`, migration 1370), so an interrupted pass resumes
where it stopped and counts each record once. The flagged rewind decides the pass's applies again under the target: a
record added folds the collective at its commit-order cut (or its [return point](#absence-catch-up)) and gains a stamp,
and a record dropped is replayed without it, so no setter leaves a residue. When the delta passes the last record the
applies take the target options and fingerprints, and the pass closes once its rewinds have run. One model has one open
pass at a time; a request for other applies of that model is refused until it closes.

**Open passes finish on their own.** The **`collective-open-passes`**
[maintenance step](../workers/maintenance-steps#collective-stamp-maintenance) carries every open recapture and
[legacy settling](#settling-legacy-applies) pass forward by one bounded cycle each, and closes a recapture whose rewinds
have run, so a pass an operator started, or one a crash interrupted, completes without being asked again. A cycle with
no open pass reads two small tables and does nothing else.

**A predicate that reads a sibling model is refused.** A predicate that reads another model through
`ICollectiveQuery.Of<>()` was decided against that model's state when it ran, which cannot be reconstructed. A
recapture leaves such an apply's recorded decisions as they stand, logs it, and names it in
`CollectiveRecaptureResult.Refused` with the reason; the other applies asked for are decided again.

```csharp{title="A recapture refuses an apply whose predicate reads a sibling" description="From CollectiveRecaptureTests: the dry run and the run both name the refused apply and its reason; the other apply is decided again." framework="NET10" category="Messaging" difficulty="ADVANCED" tags=["collective-events", "recapture", "ICollectiveRecapture"] testFile="tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveRecaptureTests.cs" testMethod="AnApplyWhosePredicateReadsASibling_IsRefused_NamingWhy_AndTheOthersAreDecidedAgainAsync" tests=["CollectiveRecaptureTests.AnApplyWhosePredicateReadsASibling_IsRefused_NamingWhy_AndTheOthersAreDecidedAgainAsync", "CollectiveRecaptureTests.TheSiblingProbe_RefusesASpecBuiltFromASibling_AndPassesOneWithNoSiblingAsync"]}
var counted = await _recapture(h).RunAsync(typeof(StampAccount), [sibling], dryRun: true);
var result = await _recapture(h).RunAsync(typeof(StampAccount), [flag, sibling], dryRun: false);

CollectiveRecaptureRefusal[] refusal = [new CollectiveRecaptureRefusal(sibling, SIBLING_KEY, CollectiveSiblingReads.IN_PREDICATE)];
// counted == new CollectiveRecaptureResult(0, 0, 0, 0) { Refused = refusal }: a refused apply is named, not counted.
// result.Refused == refusal, and result.Dropped == 3: the other apply is decided again as asked.
```

The reason reads "its predicate reads a sibling model through ICollectiveQuery.Of<>()", or, for a handler that reads
one while it builds its spec, "its handler reads a sibling model through ICollectiveQuery.Of<>() while it builds its
spec".

**Archived anchors.** A record whose changed cut is on an event archived with the stream's prefix is flagged from the
stream's first hot event, after its snapshots at or above the archived event are deleted, so the rewind reads below the
cut through the archive. A record archived whole is caught up at its return instead.
{verified: CollectiveRecaptureTests.ARecordWhoseAnchorIsArchived_IsFlaggedFromItsFirstHotEvent_AndRewoundThroughTheArchiveAsync}

**An apply the record was away for is decided at its return.** A recapture carries its target's whole coverage, and
while it decides a request the replay reads the record's episodes away that ended in a return from its absence rows,
the one source of where they were. An apply that passed the record while it was archived, dropped or evicted is
decided at the record's return under the target's treatment of that state: `Defer` decides it there, and `Skip` leaves
it out, whatever its predicate says (`RedecidedCollectiveEvent.LeftOut`, true on such a decision). Any other apply keeps
its commit-order cut. Before this, a recapture carried only the soft-deleted treatment of its target, so an apply caught
up at an archived or evicted record's return kept its stamp under a target that skips that state.
{verified: CollectiveAbsenceEpisodeTests.AnApplyThatPassedTheRecordWhileAway_IsPlacedAtTheReturn_OrLeftOutUnderSkipAsync, CollectiveAbsenceEpisodeTests.AnApplyNoEpisodeCovers_OrWhoseReturnIsNotFolded_KeepsItsCutAsync, CollectiveOptionsRecaptureTests.H56_Evicted_ReDecideOn_TheCaughtUpApplyIsDropped_UnderTheTargetsSkipAsync}

A soft-deleted record is reached by a re-decision only under `SoftDeletedRows = Apply`, a history change's re-decision
included. An apply whose handler is gone is dropped from every record and keeps its recorded options.
{verified: CollectiveRecaptureTests.AnApplyWhoseHandlerIsGone_IsDroppedEverywhere_AndKeepsItsRecordedOptionsAsync, CollectiveRecaptureTests.AHistoryChange_DecidesAStampAgain_AndARecaptureOfAnotherApply_KeepsItAsRecordedAsync}

### Settling legacy applies {#settling-legacy-applies}

{verified: CollectiveLegacySettlingTests.ADryRun_CountsTheRecordsThatDiffer_AndWritesNothingAsync, CollectiveLegacySettlingTests.ThePass_StopsAtItsBudget_AndResumesAtItsCursorAsync, CollectiveLegacySettlingTests.ARecordWrittenBeforeLifeIds_GetsItsRealLife_AndItsStampsMoveToItAsync, CollectiveLegacySettlingTests.ARecordWrittenBeforeLifeIds_ItsArchivedStampsMoveToItsRealLife_WhereTheyAreKeptAsync, CollectiveLegacySettlingTests.ARecordWithNoEvents_AndOneWhoseHistoryIsGone_AreLeftAsTheyAreAsync, CollectiveLegacySettlingTests.AnInterruptedPass_IsResumedByTheMaintenanceStep_ACycleAtATimeAsync, CollectiveLegacySettlingTests.ALegacyApplyWhoseCollectiveIsArchived_GetsItsTenantThroughTheArchive_AndSettlesAsync, CollectiveStampingRetentionTests.H29_LegacyCollectiveAppliedBeforeTheFloor_SettledAfterADryRunCount_RowsAgreeAsync}

An apply recorded [before stamping](#surviving-a-rebuild) has no stamps, so every replay still evaluates its predicate by
the rule before stamping. `ICollectiveLegacySettling.SettleAsync(model, dryRun)` settles a model's legacy applies once
(decision D5): each is decided on every record at its commit-order cut, the rule a replay folds it by today, and recorded
as stamps, so no replay evaluates its predicate again.

```csharp{title="Count first, then settle" description="From CollectiveLegacySettlingTests: the dry run counts one legacy apply and three records whose stored value differs, and writes nothing." framework="NET10" category="Messaging" difficulty="ADVANCED" tags=["collective-events", "legacy", "ICollectiveLegacySettling"] testFile="tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveLegacySettlingTests.cs" testMethod="ADryRun_CountsTheRecordsThatDiffer_AndWritesNothingAsync" tests=["CollectiveLegacySettlingTests.ADryRun_CountsTheRecordsThatDiffer_AndWritesNothingAsync", "CollectiveLegacySettlingTests.ThePass_StopsAtItsBudget_AndResumesAtItsCursorAsync"]}
var counted = await _settling(h).SettleAsync(typeof(StampAccount), dryRun: true);
// counted == new CollectiveLegacySettleResult(Applies: 1, Differing: 3, SettledRows: 0); nothing written.

var settled = await _settling(h).SettleAsync(typeof(StampAccount), dryRun: false);
// settled.SettledRows == 3, the apply is recorded stamped, each record holds one stamp of it,
// and the read-model verdict converges.
```

**Run the dry run first.** It replays each record of the model in memory with the model's completed legacy applies
decided at their commit-order cut and counts the records whose stored value differs from the settled one
(`Differing`), writing nothing. Those are the records whose value the pass will change.

**The pass.** It captures the model's legacy applies when it starts, then rewinds each record from its stream's start
with them decided again, writing the record and a stamp for each apply that reaches it in one statement,
`RecaptureBatchSize` records a page and `MaxBatchesPerCycle` pages a cycle, and stores its cursor after each page
(`wh_collective_legacy_settles`, migration 1371), so it resumes where it stopped; the `collective-open-passes` step
carries an interrupted pass forward. When it passes the last record, its applies are recorded stamped.

- **Real life ids.** The replay writes each record's real life id (the id of the event that started its life) into its
  metadata, and the record's earlier stamps, filed under the placeholder life of a record written before life ids, move
  to it, hot or archived.
- **Missing keys.** An apply recorded before the model key and tenant were recorded is given them from its entry key
  and its collective's scope, read through the archive for a collective archived whole.
- **Left alone.** A record with no events, and one whose history is gone, keep their value.

`whizbang.collective.legacy.settled_rows` counts the records settled, and `whizbang.collective.legacy.unsettled_applies`
the legacy applies that remain. A legacy collective whose payload is gone cannot be settled: replays leave it out and
[report it as a loss](#a-collective-whose-payload-is-gone).


## Apply execution — scoped, bounded, indexed

Each handler's apply is **one predicate `UPDATE` per projection table**,
hardened so a large cohort can never convoy locks or run away:

- **Predicate `UPDATE`, no whole-cohort id-gather.** The composed
  `WHERE` (scope envelope AND the handler cohort) is compiled straight to
  SQL by the shared `CollectivePredicateSqlCompiler` — no
  `SELECT id … ToList` of the whole cohort. One code path serves both
  drivers.
- **Scope always binds.** The resolver's scope predicate is always
  AND-ed in, even under `Custom` (see the [ScopeHandling
  table](#per-perspective-projection-where)).
- **Keyset batching, one statement per batch.** The cohort is applied in
  `BatchSize` chunks ([resolved](#collective-options), default **1000**), each in its
  own short transaction: bounded lock holds, never the whole cohort in
  memory. Each batch is one statement that reads the apply's
  [progress record](#resuming-an-apply), selects the next
  `… WHERE <pred> AND id > through_id ORDER BY id LIMIT n`, moves the record
  and updates exactly those rows
  {verified: CollectiveDispatcherEFCoreIntegrationTests.DispatchAsync_CohortLargerThanBatchSize_UpdatesAllInMultipleBatchesAsync, CollectiveDispatcherEFCoreIntegrationTests.DispatchAsync_RawPath_SelectsAreBoundedNoWholeCohortGatherAsync}.
- **Server-side `statement_timeout`.** `SET LOCAL statement_timeout`
  per batch (via `set_config(..., true)` — the only form that survives
  PgBouncer transaction pooling) so a runaway batch is cancelled by
  Postgres itself, never left a zombie. Null (default) leaves the
  server/role default in place.
- **Per-(table, scope) exclusive advisory lock.** When
  `SerializeApplies` is true (default), each batch takes
  `pg_advisory_xact_lock(hash(table, scope))` — DB-global, so it
  serializes same-scope collective applies **across pods** while
  disjoint scopes (e.g. different tenants) run concurrently.
- **A bounded lock wait that keeps its lease.** A batch waits at most
  `LockWaitSeconds` (default **30**) for the lock. When a wait ends without it,
  the batch reports progress through the same callback the worker renews the work
  lease from, and waits again, up to `LockWaitRenewals` more times (default **5**,
  about three minutes in all; `0` gives up after one wait). The lease outlives the
  wait, so the work is not leased again underneath it and its attempt count does
  not rise. When every wait is used up the batch gives up with a
  `CollectiveApplyLockBusyException` naming the table and the total wait.
- **Busy is not failed.** The worker treats that exception as busy: it reports no
  failure (the failure count is what drives dead-lettering) and does not complete the
  busy collective, so it is applied later, resuming after the last batch that committed
  (see [Resuming an apply](#resuming-an-apply)). `PerspectiveWorkerOptions.CollectiveLockBusyCountsAsFailure = true`
  restores the older accounting, a busy lock reported like a failed apply.
- **What applied is complete.** A collective is complete as soon as every one of its
  batches has committed in a run. When a later collective in the same run finds its lock
  busy, or fails, the ones applied before it are completed (their rows, the cursor, and
  their post-apply receptors), so the retry starts at the one that did not apply rather
  than applying the others again.
  {verified: PerspectiveWorkerCollectiveSinkTests.CollectiveSink_BusyApplyLock_CollectivesAppliedBeforeIt_AreCompleteAndNotReappliedAsync, PerspectiveWorkerCollectiveSinkTests.CollectiveSink_Failure_CollectivesAppliedBeforeIt_AreCompleteAsync, PerspectiveWorkerCollectiveSinkTests.CollectiveSink_BusyApplyLock_WithoutAQueue_MovesTheCursorPastTheAppliedOnesAsync}
- **An advisory lock has no queue.** PostgreSQL wakes its waiters in no guaranteed
  order, so a batch that waits has no place in line to keep: a later collective on the
  same table and scope can take the lock first. Collectives whose order matters carry
  an [ordering key](#ordering-key); those wait in their key's queue, which a busy lock
  cannot reorder.
- **Index the fields the cohort filters.** Each `r.Data.X` in a handler's
  `Where` is read as `data ->> 'X'` (or the promoted column), which only an
  index over that field answers; the whole-document GIN index doesn't.
  Nothing creates indexes in the apply path, so declare `[Indexed]` on each
  field the cohort filters. [WHIZ309](../../operations/diagnostics/whiz309.md)
  warns at a predicate on an unindexed field, and its code fix adds the
  attribute.
- **Store-managed columns.** The `UPDATE` also stamps `updated_at` and
  bumps `version` (a collective `UPDATE` writing only `data` would leave
  them stale and break change-detection). The per-stream lost-update guard
  does not depend on that bump (see
  [Rows that also receive per-stream events](#rows-that-also-receive-per-stream-events)).

The EF Core apply runs each batch as raw parameterized SQL via
`ExecuteSqlRawAsync` — a hand-built
`UPDATE … SET data = jsonb_set(jsonb_set(data, @path0, @p0::jsonb), …)`
composed from the setters rewriter and predicate compiler — not
`ExecuteUpdateAsync`.

Per-handler knobs override the consumer's [`CollectiveDefaults`](#collective-options) for a
heavy or light handler:
`[CollectiveApplyFor(BatchSize = …, StatementTimeoutSeconds = …)]`
(`0` = inherit), and a spec's per-apply `Options` override both.

### Resuming an apply {#resuming-an-apply}

{verified: CollectiveApplyProgressEFCoreTests.AnApplyRetriedAfterABusyLock_ResumesAfterTheLastCommittedBatch_SoEveryRowHoldsItOnceAsync, DapperCollectiveApplyProgressTests.AnApplyRetriedAfterABusyLock_ResumesAfterTheLastCommittedBatch_SoEveryRowHoldsItOnceAsync, CollectiveApplyProgressEFCoreTests.AnApplyRetriedAfterItFailedBetweenBatches_ResumesAfterTheLastCommittedBatchAsync, DapperCollectiveApplyProgressTests.AnApplyRetriedAfterItFailedBetweenBatches_ResumesAfterTheLastCommittedBatchAsync, CollectiveApplyProgressTests.RunAsync_GoesOnFromWhereEachBatchLeftTheRecord_UntilItIsFinishedAsync}

A collective is applied a batch at a time, each batch in a transaction of its own, so an apply can stop with some
batches committed and the rest not: its apply lock stayed busy, a batch failed, the host was cancelled or crashed. Until
[#1969](https://github.com/whizbang-lib/whizbang/issues/1969) the cursor lived only in memory, and every retry applied
the collective again from its first row. The rows of the committed batches received it twice. A constant setter
usually lands on the same value the second time, but not always: a stream event that changed the row between the two
applications was overwritten, and `version` and `updated_at` moved twice.

Each handler's apply of a collective now keeps a **progress record** in `wh_collective_apply_progress` (migration 279),
one row per collective event and handler:

| Column | Holds |
|---|---|
| `event_id` | The collective event |
| `entry_key` | The handler's [entry key](#the-entry-key) |
| `through_id` | The greatest row id the apply's committed batches reached |
| `completed` | Every batch committed |
| `abandoned` | The apply was [dead-lettered](#dead-lettered-collectives) before it completed |
| `applied_at` | When the apply started; a resumed apply reuses it |

**The record costs nothing per row.** Collectives exist for bulk-update speed: one event, one set-based `UPDATE`, no
per-row tracking. So the record is written by the statement that applies each batch, not beside it. That statement
reads the record, selects the next batch after `through_id`, moves the record and updates the batch, inside the
batch's transaction and under the apply lock the batch already takes. It replaces the batch's earlier `SELECT` and
`UPDATE`, so there is no extra round trip, no write per row and no new lock, and the table's primary key is its only
index. A cohort of a million rows at the default batch size moves one record about a thousand times, and writes nothing else.

```mermaid{caption="One batch statement: it reads the apply's progress record, selects the next batch after through_id, moves the record by compare-and-set, and updates the batch only when the record moved." tests=["CollectiveApplyProgressTests.Render_MovesTheRecord_OnlyFromTheThroughIdTheBatchStartedAfterAsync", "CollectiveApplyProgressTests.RunAsync_GoesOnFromWhereEachBatchLeftTheRecord_UntilItIsFinishedAsync", "CollectiveApplyProgressTests.RunAsync_ABatchThatLostTheRecord_AppliesNothing_AndTheNextReadsTheRecordAgainAsync"]}
flowchart LR
    R["Read the record<br/>(FOR UPDATE when applies<br/>are not serialized)"] --> F{"Completed?"}
    F -->|yes| S["Select nothing,<br/>record nothing"]
    F -->|no| B["Select the next batch<br/>id > through_id<br/>ORDER BY id LIMIT n"]
    B --> M{"Move the record<br/>from the through_id<br/>the batch started after"}
    M -->|moved| U["Update the batch's rows"]
    M -->|another applier moved it| N["Update nothing;<br/>the next batch reads<br/>the record again"]

    class R,B,M layer-core
    class U layer-command
    class S,N layer-event
```

Every retry path resumes after the last committed batch:

| The apply stopped because | The retry |
|---|---|
| Its apply lock stayed busy past every renewal ([busy is not failed](#apply-execution-scoped-bounded-indexed)) | Resumes after `through_id` |
| A batch failed, or the host was cancelled or crashed between batches | Resumes after `through_id` |
| It finished, but the worker had not yet written the completion when the collective was delivered again | Finds the record completed and applies nothing |
| One handler of a fan-out finished and a later one failed | Skips the finished handler and resumes the other |
| It was dead-lettered, then recovered | Resumes after `through_id` and completes the rest once ([dead-lettered collectives](#dead-lettered-collectives)) |

#### The entry key {#the-entry-key}

The record is kept under `CollectiveApplyEntry.EntryKey`: the handler type, the method and the model, by name, for
example `MyApp.OrderCollectivePerspective.ArchiveOrders:MyApp.OrderModel`. Two handlers that apply one event to one
model keep their own progress, so a fan-out whose second handler failed does not run the first again.

The key is built from names only, so it is the same after a restart or a redeploy, and the dispatcher's copy of an
entry (with an invoker that records the changed properties) keeps it. **Renaming the handler type, the method or the
model while a collective is partway through gives the retry a new key**, which has no record, so the retry applies
the collective in full again and the rows of the committed batches receive it twice. Let pending collectives finish,
or recover their dead letters, before you ship such a rename.

#### What the record decides {#resuming-an-apply-rules}

- **Compare-and-set.** A batch moves the record only from the `through_id` it started after, and updates its rows only
  when the record moved. Two appliers that both believe they own the collective cannot both apply one range: the one
  that loses applies nothing, reads the record again, and goes on from where the other got.
- **`FOR UPDATE` without the apply lock.** With `SerializeApplies = true` (the default) the apply lock already
  serializes the batches of one table and scope. With `SerializeApplies = false` the batch reads the record
  `FOR UPDATE`, so a second applier waits on the record instead of computing a batch it would then lose.
- **A finished apply is skipped.** Its record is completed, so the batch selects nothing and records nothing. An apply
  whose cohort matches no row is recorded finished by its first batch and skipped the same way.
- **One timestamp per apply.** A store column the apply stamps with its timestamp (`updated_at` under the default
  `whizbang.timestamps` [apply hook](apply-hooks)) takes `applied_at` from the record, so the rows a resumed apply
  reaches carry the time the apply started, not the time it resumed. Columns a hook sets to another value keep it.
- **An apply with no event id** (`Guid.Empty`, a direct call to a driver's apply) records under an id of its own, so
  it is never resumed and never skipped by an earlier apply.

| Choice | Reason | Verified |
|---|---|---|
| The record moves inside the batch statement, under the batch's existing lock, with the primary key as the only index. | Collectives exist for bulk-update speed. A record written per row, or in a statement of its own, would add a write or a round trip to every batch of every collective. | {verified: CollectiveDispatcherEFCoreIntegrationTests.DispatchAsync_CohortLargerThanBatchSize_UpdatesAllInMultipleBatchesAsync, CollectiveDispatcherEFCoreIntegrationTests.DispatchAsync_RawPath_SelectsAreBoundedNoWholeCohortGatherAsync} |
| Progress is kept per handler, not per collective. | A fan-out applies one collective through several handlers, and a retry must skip the ones that finished and resume the one that did not. | {verified: CollectiveApplyProgressEFCoreTests.AFanOutRetriedAfterItsSecondHandlerFailed_DoesNotApplyTheFirstAgain_AndResumesTheSecondAsync, DapperCollectiveApplyProgressTests.AFanOutRetriedAfterItsSecondHandlerFailed_DoesNotApplyTheFirstAgain_AndResumesTheSecondAsync, CollectiveApplyEntryTests.EntryKey_DiffersForTwoMethodsOfOneHandlerAsync} |
| The key is names only, and a copy of the entry keeps it. | A retry can run in another process or after a redeploy, so the key must not depend on anything that changes between runs. | {verified: CollectiveApplyEntryTests.EntryKey_NamesTheHandlerTheMethodAndTheModelAsync, CollectiveApplyEntryTests.EntryKey_IsKeptByACopyWithAnotherInvokerAsync} |
| A finished apply is skipped. | A collective can be delivered again in the window after its last batch committed and before the worker wrote its completion. | {verified: CollectiveApplyProgressEFCoreTests.AFinishedApply_AppliedAgain_ChangesNoRowAsync, DapperCollectiveApplyProgressTests.AFinishedApply_AppliedAgain_ChangesNoRowAsync, CollectiveApplyProgressTests.RunAsync_AnApplyFinishedBefore_RunsOneBatch_ThatAppliesNothingAsync} |
| An apply that reaches no row is recorded finished. | Applying it again would find nothing either, and a finished record tells a replay the collective is complete. | {verified: DapperCollectiveApplyProgressTests.AnApplyThatReachesNoRow_IsRecordedFinished_AndIsSkippedWhenAppliedAgainAsync} |
| The record moves by compare-and-set on the `through_id` the batch started after. | Two appliers can both believe they own a collective (a lease that lapsed under a long apply, for example), and they must never both apply one range. | {verified: CollectiveApplyProgressEFCoreTests.ABatch_WhoseRecordAnotherApplierMoved_AppliesNothing_AndGoesOnFromWhereTheOtherGotAsync, DapperCollectiveApplyProgressTests.ABatch_WhoseRecordAnotherApplierMoved_AppliesNothing_AndGoesOnFromWhereTheOtherGotAsync, CollectiveApplyProgressTests.Render_MovesTheRecord_OnlyFromTheThroughIdTheBatchStartedAfterAsync, CollectiveApplyProgressTests.RunAsync_ABatchThatLostTheRecord_AppliesNothing_AndTheNextReadsTheRecordAgainAsync} |
| The record is read `FOR UPDATE` only when the apply lock does not serialize the applies. | Under the apply lock a second applier already waits; a row lock on top would cost a lock for nothing. Without it, waiting on the record is cheaper than computing a batch that loses the compare-and-set. | {verified: CollectiveApplyProgressTests.Render_WhenTheAppliesAreNotSerialized_LocksTheRecordItReadsAsync, CollectiveApplyProgressTests.Render_WhenTheApplyLockSerializesTheApplies_DoesNotLockTheRecordItReadsAsync} |
| A resumed apply stamps its rows with `applied_at`, the time the apply started. | Every row of one apply should carry one timestamp, whichever attempt reached it, as an uninterrupted apply's rows do. | {verified: CollectiveApplyProgressEFCoreTests.AResumedApply_StampsTheRowsItReaches_WithTheTimeTheApplyStartedAsync, DapperCollectiveApplyProgressTests.AResumedApply_StampsTheRowsItReaches_WithTheTimeTheApplyStartedAsync, CollectiveApplyHookPlanTests.RenderStoreColumnSetTail_WithTheAppliedAtSql_StampsTheApplyTimestampColumnFromItAsync, CollectiveApplyHookPlanTests.RenderStoreColumnSetTail_AColumnSetToAnotherTime_KeepsItsOwnValueAsync, CollectiveApplyHookPlanTests.RenderStoreColumnSetTail_APlanWithNoApplyTimestamp_BindsEveryColumnAsync, CollectiveApplyHookPlanTests.RenderStoreColumnSetTail_WithNoAppliedAtSql_BindsEveryColumnAsync, CollectiveApplyHookPlanTests.Resolve_CarriesTheApplysTimestamp_SoAResumedApplyCanRecognizeItAsync} |
| An apply with no event id records under an id of its own. | Without an event there is nothing to resume, and sharing `Guid.Empty` would let one direct call skip the next. | {verified: CollectiveApplyProgressEFCoreTests.AnApplyWithNoEventId_IsNeverSkipped_ByAnEarlierOneAsync, DapperCollectiveApplyProgressTests.AnApplyWithNoEventId_IsNeverSkipped_ByAnEarlierOneAsync} |

Finished records are swept by maintenance after
`Whizbang:Workers:Maintenance:Retention:CollectiveApplyProgressDays` (default 7), never while the collective's work row
is pending; see [ledger retention](../workers/maintenance-steps#ledger-retention). A collective whose record was swept
replays in full, which is right: it finished.

**What it does not change yet.** Neither driver applies arithmetic computed setters live today (see
[What the SET surface can express](#what-the-set-surface-can-express)), so before this change the double application
showed as moved `version` and `updated_at` and as rows overwritten when an event changed them between the two
applications, not yet as a doubled increment. The record makes the live apply exact for the setters that come later.

### Dead-lettered collectives {#dead-lettered-collectives}

{verified: CollectiveApplyProgressSqlTests.DeadLetteringACollectiveSinkRow_MarksItsUnfinishedApplyAbandoned_AndLeavesTheFinishedOneAsync, CollectiveApplyProgressSqlTests.DeadLetteringACollectiveThatAppliedNothing_RecordsThatNothingWasAppliedAsync, CollectiveApplyProgressSqlTests.DeadLetteringAnotherPerspectivesWorkRow_RecordsNothingAsync, CollectiveApplyProgressEFCoreTests.ARecoveredDeadLetter_ResumesTheAbandonedApply_AndCompletesTheRestOnceAsync, DapperCollectiveApplyProgressTests.ARecoveredDeadLetter_ResumesTheAbandonedApply_AndCompletesTheRestOnceAsync}

A collective whose sink work row fails often enough is dead-lettered like any perspective work. When that happens
after some of its batches committed, some live rows hold it and the rest do not. Until
[#1970](https://github.com/whizbang-lib/whizbang/issues/1970) nothing recorded that: the collective counted as
processed, and a rewind folded it into every row.

A trigger on `wh_dead_letters` now records it whenever a `__collective__` work row is dead-lettered, by whatever path:

- **Every unfinished record of the collective is marked `abandoned`.** It stops at its `through_id`, and a replay folds
  that handler's apply only into the rows up to it ([how far each collective folds](#collective-replay-from-a-start)).
- **A record under entry key `*` says that a handler with no record of its own applied nothing,** so a replay folds
  it into no row.
- **A finished record is left as it is.** That handler's apply reached every row.

**Recovery resumes.** [Dead-letter recovery](../../operations/dead-letter-queue/recovery#outbox-perspective-reentry)
re-queues the collective's work row. Its batches resume after each record's `through_id`, complete the rest once, and
clear `abandoned` as they move the record. The `*` record stays until the dead letter is purged; it only answers for
handlers with no record, which a completed recovery no longer has.

**An abandoned record goes with its dead letter.** Maintenance never sweeps an abandoned record by age, nor a finished
record of a collective that still has one. When the last dead letter of the collective is deleted (purged by an
operator, or swept by [dead-letter retention](../../operations/dead-letter-queue/recovery#retention)), a second
trigger deletes the collective's abandoned records. From then on a rewind folds that collective in full again, into
rows the abandoned apply never reached.

| Choice | Reason | Verified |
|---|---|---|
| A trigger on `wh_dead_letters` marks the records, for `__collective__` work rows only. | Every path that dead-letters a work row inserts into `wh_dead_letters`, so a trigger records it whichever path ran; other perspectives' dead letters have no collective record to mark. | {verified: CollectiveApplyProgressSqlTests.DeadLetteringACollectiveSinkRow_MarksItsUnfinishedApplyAbandoned_AndLeavesTheFinishedOneAsync, CollectiveApplyProgressSqlTests.DeadLetteringAnotherPerspectivesWorkRow_RecordsNothingAsync} |
| A dead letter records under `*` that a handler with no record applied nothing. | A handler can be dead-lettered before its first batch committed, and without a record a replay could not tell that from an apply that finished before records existed. | {verified: CollectiveApplyProgressSqlTests.DeadLetteringACollectiveThatAppliedNothing_RecordsThatNothingWasAppliedAsync, CollectiveReplayRebuildIntegrationTests.Rebuild_ACollectiveDeadLetteredBeforeItsFirstBatch_FoldsIntoNoRowAsync} |
| Recovery resumes the abandoned apply and completes the rest once. | The rows the apply reached already hold the collective; applying it to them again is the double application this record exists to prevent. | {verified: CollectiveApplyProgressEFCoreTests.ARecoveredDeadLetter_ResumesTheAbandonedApply_AndCompletesTheRestOnceAsync, DapperCollectiveApplyProgressTests.ARecoveredDeadLetter_ResumesTheAbandonedApply_AndCompletesTheRestOnceAsync} |
| An abandoned record is deleted with the last dead letter of its collective, not by age (the owner's choice). | While the dead letter exists, the record is what makes a rewind agree with the live rows and what lets recovery resume. Once the dead letter is gone, nothing will resume the apply, and the record goes with the evidence it describes. | {verified: CollectiveApplyProgressSqlTests.PurgingTheDeadLetter_SweepsItsAbandonedRecords_AndKeepsTheFinishedOnesAsync, CollectiveApplyProgressSqlTests.PurgingADeadLetter_KeepsTheAbandonedRecords_WhileAnotherDeadLetterOfTheCollectiveRemainsAsync} |

**Snapshots.** A dead-lettered collective has no pending work row, so the
[snapshot fence](../perspectives/snapshots#collectives) treats it as complete. One gap remains: a snapshot taken while
the collective is dead-lettered records it as held, and when recovery later completes the rows past `through_id`, a
rewind from that snapshot does not fold it into them. See
[snapshots of a row with collectives](../perspectives/snapshots#collectives-and-progress).

### Observability — traces + metrics

A collective event's fan-out and apply are **traced** so a single slow
event is investigable by type/namespace, not just an aggregate metric:

- **`Collective Dispatch` span** (`ActivitySource` `Whizbang.Tracing`,
  from `CollectiveDispatcher`) wraps the whole fan-out. Tags include
  `whizbang.collective.event_type`, `…event_namespace`, `…scope_kind`,
  `…event_id`, and `…handler_count`. A failed apply sets the span status
  to `Error`.
- **`Collective Apply` span** (child, from `EFCoreCollectiveAdapter`)
  wraps the keyset-batched `UPDATE` loop. Tags include
  `whizbang.collective.model_type`, `…table`, `…event_id`,
  `…batch_size`, `…affected_rows`, and `…batches`. It nests under the
  dispatch span, so a slow event drills down to which table / how many
  batches consumed the time. Register the source with
  `.AddSource("Whizbang.Tracing")` in your OTel pipeline.
- **Metrics** (`EventCategoryMetrics`, meter `Whizbang.EventCategories`,
  category `COLLECTIVE`) carry the same `event_type` / `event_namespace`
  / `scope_kind` dimensions: `dispatched`, `fanout`, `errors` — so
  dashboards and traces line up on the same tag keys.

## DI wiring

### EF Core (Postgres)

```csharp{
title: "Register collective events on the EF Core Postgres driver"
description: "AddCollectiveEventsEFCore reads every registered assembly's collective handlers and wires the dispatcher, tenant resolver, session accessor, and replay applier; one AddCollectiveExecutorEFCore per perspective model that has a [CollectiveApplyFor] handler."
framework: "NET10"
category: "Messaging"
difficulty: "INTERMEDIATE"
tags: ["collective-events", "dependency-injection", "ef-core", "postgres", "registration"]
unverified: "Consumer DI-wiring illustration; the AddCollectiveEventsEFCore and AddCollectiveExecutorEFCore extension methods are not exercised by a candidate test (EFCoreServiceRegistrationGeneratorTests covers generator-emitted registration and schema, not these calls)."
}
services
  .AddCollectiveEventsEFCore<MyPerspectiveDbContext>() // dispatcher + resolver + session + replay applier
  .AddCollectiveExecutorEFCore<OrderModel>();// one per model with a [CollectiveApplyFor]
// Custom scope kinds: also register your ICollectiveScopeResolver.
```

`AddCollectiveExecutorEFCore<TModel>` is an explicit compile-time
generic call (no `MakeGenericType`) to stay AOT-clean, and it also
registers the model's driver-neutral `CollectiveInMemoryExecutor<TModel>`
for the rebuild path.

### Dapper (Postgres)

Dapper DI mirrors EF Core: `AddCollectiveEventsDapper()` +
`AddCollectiveExecutorDapper<TModel>(tableName)` (Dapper supplies the
`wh_per_*` table name since it has no entity model to derive it from),
plus `AddCollectiveTableDapper<TOther>(tableName)` for any **query-only
sibling** a handler reaches via `q.Of<TOther>()`.

:::updated
**Upgrading: the handler table is no longer passed in (#2238).** `AddCollectiveEventsEFCore<TDbContext>()` and
`AddCollectiveEventsDapper()` take no argument and read every registered assembly's handlers. The overloads that take
`CollectiveApplyRegistry.Entries` still work but are obsolete: drop the argument. A table still passed in is added to the
registered handlers, so no handler runs twice. Any `CS0436` suppression added to pick one assembly's
`CollectiveApplyRegistry` can go too. A build that treats warnings as errors fails on the obsolete overload until the
argument is dropped.
{verified: MultiAssemblyCollectiveDispatchTests.TheObsoleteHandPassedTable_StillApplies_AlongsideTheContributedOnesAsync, DapperMultiAssemblyCollectiveDispatchTests.TheObsoleteHandPassedTable_StillApplies_AlongsideTheContributedOnesAsync}
:::

## Driver support

| Driver | SET → SQL | WHERE → SQL | Apply | Status |
|---|---|---|---|---|
| **EF Core** (`Whizbang.Data.EFCore.Postgres`) | `CollectiveSettersRewriter` → nested `jsonb_set` | shared `CollectivePredicateSqlCompiler` | `EFCoreCollectiveAdapter` — keyset-batched predicate `UPDATE` (raw parameterized SQL via `ExecuteSqlRawAsync`) + advisory lock + `statement_timeout` | **Complete** |
| **Dapper** (`Whizbang.Data.Dapper.Postgres`) | `DapperCollectiveSpecCompiler` → `jsonb_set` | shared `CollectivePredicateSqlCompiler` | `DapperCollectiveEventApplier` — keyset-batched + advisory lock + `statement_timeout` | **Parity** (no apply-completion log yet) |

:::new{type="breaking"}
**Upgrading: two driver signatures changed (#1969).** Code that goes through the dispatcher and the registered
executors needs no change. Code that calls a driver's apply directly does:

- `EFCoreCollectiveAdapter<TModel>.ExecuteAsync` takes a required `string entryKey` after `Guid collectiveEventId`.
  Pass the handler entry's `CollectiveApplyEntry.EntryKey`, so the call keeps the same progress record as the sink.
  Positional arguments after the event id move one place.
- `DapperCollectiveEventApplier<TModel>.ApplyAsync` takes an optional `Guid collectiveEventId` after `onBatchApplied`.
  Pass the collective's event id to resume and skip as the sink does; leave it out and the call records under an id
  of its own, so it is never resumed or skipped.

Both now return the rows the call updated, not the whole cohort: a resumed apply counts only the rows it reached, and
an apply that was already finished returns `0`.
:::

Both drivers share **one** WHERE compiler
(`CollectivePredicateSqlCompiler`, in `Whizbang.Data.Postgres`) and the
same keyset-batched apply shape. The shared compiler translates equality
over a **scope** field (`row.Scope.Prop == value` → `scope->>'Prop'`)
**or a data** field (`row.Data.Prop == value` → `data->>'Prop'`, or the
column itself when `Prop` is a `[PhysicalField]`);
`&&`-chains mixing both; `Contains` (→ `IN`); ordering comparisons over numeric and
temporal members (see [Ordering comparisons](#ordering-comparisons)); and
`q.Of<TOther>().Any(...)` cross-perspective cohorts (→ a correlated
`EXISTS`). It throws for richer predicates (disjunctions,
arbitrary top-level columns, nested `EXISTS`).

For SET clauses, both compilers support scalar top-level
`SetProperty(j => j.Prop, constant)` with constant/captured-value
sources, chained setters, and the property-vs-constant `==`/`!=` computed
comparison. A setter or a condition on a `[PhysicalField]` property
targets its column (see [Physical columns](#physical-columns)). Arithmetic-computed setters and nested paths throw
`NotSupportedException` in both (see [What the SET surface can
express](#what-the-set-surface-can-express)).

## Observer model

A collective event surfaces as **one observed event** at the category
level — receptors, sagas, and SignalR pushes see a single
`ICollectiveEvent`. No per-stream amplification on the observer side.

Because a collective event has no per-stream runner, it never reaches
the normal `PostAllPerspectives` gate — but the set-based apply
*finishing* is its "all-perspectives-complete" moment. On the success
path **only**, the worker runs each applied event through the four
terminal lifecycle stages in order — `PostAllPerspectivesDetached` →
`PostAllPerspectivesInline` → `PostLifecycleDetached` →
`PostLifecycleInline` — via `IReceptorInvoker`
(`_fireCollectivePostApplyLifecycleAsync`; a no-op when no
`IReceptorInvoker` is registered). This is what lets a
`[FireAt(PostAllPerspectivesInline)]` receptor and any
`[NotificationTag]` fire *after* the apply is durably done — e.g. a
completion receptor that publishes the tag-bearing "orchestration
completed" event a UI's progress toast waits on. Per-event failures in
this terminal stage are **isolated and logged** — the apply already
committed and its sink rows are completed, so a throwing completion
receptor must neither crash the sink nor undo the apply. A **failed**
apply returns before this step, so a completion signal is never emitted
for an apply that did not happen.

### Once per event, after the apply commits {#post-perspective-stages-once}

In a service that runs the collective sink, the `PostAllPerspectives`
and `PostLifecycle` stages of a collective event fire **once per event,
after the collective apply commits**, not when the event is received.
That holds however many collective handlers apply the event and however
many batches the sink's run spans. The receive paths (the inbox and the
Service Bus consumer) see that the service registers the collective
sink and leave those stages to it.

A service that receives a collective event but does not run the sink
never applies it, so there the receive path fires both stages on
receipt, once, as it does for any event no perspective folds.

{verified: PerspectiveWorkerCollectiveSinkTests.CollectiveEvent_ReceivedThenApplied_FiresEachPostPerspectiveStageOnceInTheServiceAsync, PerspectiveWorkerCollectiveSinkTests.CollectiveEvent_AppliedByTwoCollectiveHandlers_FiresEachPostPerspectiveStageOnceAsync, PerspectiveWorkerCollectiveSinkTests.CollectiveEvents_InTwoBatchesOfOneRun_FireEachPostPerspectiveStageOncePerEventAsync, InboxDispatchWorkerCollectiveLifecycleTests.CollectiveEvent_InAServiceRunningTheCollectiveSink_LeavesThePostPerspectiveStagesToTheSinkAsync, InboxDispatchWorkerCollectiveLifecycleTests.CollectiveEvent_InAServiceWithoutTheCollectiveSink_StillFiresThePostPerspectiveStagesOnceAsync, ReceivedEventPostPerspectiveStagesTests.CollectiveEvent_WithTheCollectiveSinkRegistered_IsLeftToTheSinkAsync, ReceivedEventPostPerspectiveStagesTests.CollectiveEvent_WithoutTheCollectiveSink_IsFiredOnReceiptAsync}

Earlier versions fired those stages on receipt as well as after the
apply, so a hook at either stage (a `PostAllPerspectivesDetached`
notification hook, for example) ran twice for every collective event
received from another service, the first time before the apply had
committed. A hook that compensated for the duplicate can drop that
logic.

## Sample project

A self-contained walkthrough lives at `samples/CollectiveEvents/` in the
library repo. It shows a tiny `OrderModel`, a consumer-owned
`CollectiveSpec<TModel>` record, a perspective with `[CollectiveApplyFor]`
handlers (including a per-model `Where` that refines onto the model's own
columns), and the DI registration. It compiles standalone as a
demonstration of the authoring surface.

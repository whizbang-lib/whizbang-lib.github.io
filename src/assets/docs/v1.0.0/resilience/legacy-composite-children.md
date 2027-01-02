---
title: Legacy Composite Children
pageType: guide
version: 1.0.0
category: Resilience
order: 7
description: >-
  Composite children a receiver holds under the ids it derived before #2266: the five states they can be in and what
  each needs, how a duplicate is recognized by structure whatever its body, how to identify them in a store, and how an
  operator clears the duplicates among them now instead of after days of re-asks, through the integrity exclusion path,
  reversibly.
tags: 'stream-integrity, legacy-composite-children, composite-events, exclusions, operator, runbook, duplicates'
codeReferences:
  - src/Whizbang.Core/Messaging/LegacyCompositeChildren.cs
  - src/Whizbang.Core/Messaging/IntegrityExclusions.cs
  - src/Whizbang.Core/Messaging/StreamIntegrityOptionsValidator.cs
  - src/Whizbang.Data.Postgres/PostgresLegacyCompositeChildren.cs
  - src/Whizbang.Data.Postgres/LegacyCompositeChildHealthStep.cs
  - src/Whizbang.Core/Observability/IntegrityHealth.cs
  - src/Whizbang.Data.EFCore.Postgres/PostgresDriverExtensions.cs
  - src/Whizbang.Data.Dapper.Postgres/ServiceCollectionExtensions.cs
  - src/Whizbang.Hosting.AspNet/LegacyCompositeChildEndpoints.cs
  - src/Whizbang.Data.Postgres/Migrations/1400_LegacyCompositeChildrenAreIdentifiedAndTheirDuplicatesClearedNow.sql
  - src/Whizbang.Data.Postgres/Migrations/984_AnOriginPlacesAChildByItsLegacyId.sql
  - src/Whizbang.Data.Postgres/Migrations/1460_LegacyCompositeChildrenAreStatedInTheHealthReport.sql
  - src/Whizbang.Data.Postgres/Migrations/1971_TheLegacyChildrenHealthStepReadsOneOriginAtATime.sql
  - src/Whizbang.Data.Postgres/Migrations/1550_ALegacyChildIsADuplicateByStructure.sql
  - src/Whizbang.Data.Postgres/Migrations/1551_TheLegacyChildrenReportSaysWhatAwaitsAnOperator.sql
  - src/Whizbang.Core/Messaging/LegacyCompositeChildIds.cs
  - src/Whizbang.Core/Addressing/IntegrityCapability.cs
  - src/Whizbang.Data.EFCore.Postgres/OriginPositionReceptors.cs
  - src/Whizbang.Data.Postgres/Migrations/1571_AnOldOriginsUnknownBesideATwinDoesNotCount.sql
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LegacyCompositeChildSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LegacyCompositeChildSqlTests.Structure.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LegacyCompositeChildSqlTests.States.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/LegacyDuplicateByStructureConvergenceTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LegacyCompositeChildIdsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LegacyCompositeChildrenApiTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LegacyCompositeChildrenApiTests.HealthFacts.cs
  - tests/Whizbang.Core.Tests/Observability/IntegrityHealthLogTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/OriginCopyPredicateGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/PlacedChildOriginIdReadGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/LegacyDuplicateCleanupConvergenceTests.cs
  - tests/Whizbang.Hosting.AspNet.Component.Tests/LegacyCompositeChildEndpointsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LegacyCompositeChildOptionsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LegacyCompositeChildSqlTests.TwinLevel.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceOriginBeforeTwinSetAsideTests.cs
---

# Legacy composite children

Before #2266, a receiver that expanded a composite event derived each child's id from its own rendering of the child's
type name, while the origin stored the child under an id of its own. A receiver that ran those releases still holds
such children under ids the origin never stored: **legacy composite children**. The
[stream integrity](stream-integrity) engine settles them on its own, by
[placing them by correspondence](stream-integrity#composite-children-derived-before-2266) and by
[excluding the duplicates among them by rule](stream-integrity#an-event-the-origin-never-stored-is-resolved). This page
is the operator's view of the same thing: which state each child is in, which states need anything, how to count them
in a store, and how to clear the duplicates now rather than after the rule's re-asks.

`ILegacyCompositeChildren` (registered by both Postgres drivers, next to the
[integrity exclusions](integrity-exclusions)) answers both questions, and
[opt-in endpoints](#the-operator-endpoints) put them on HTTP.

## Which kind needs what {#which-kind-needs-what}

{verified: LegacyCompositeChildSqlTests.Identify_NamesEachKind_PerOriginTenantAndType_WithACountAndASampleAsync, LegacyCompositeChildSqlTests.Identify_AChildWhoseStreamHoldsTheOriginsCopy_IsEligible_AndAnyOtherWaitsAsync, LegacyCompositeChildSqlTests.Identify_APlacedChildExcludedAfterItsPlacement_IsCountedOnce_AsExcludedAsync, LegacyCompositeChildSqlTests.Identify_AnEscalatedChild_AwaitsAnOperator_AndAWaitingGroupSaysWhenItIsAskedAgainAsync}

Every legacy child is in exactly one state, and two states are an operator's to act on:

| State | The child | What it needs |
| --- | --- | --- |
| `Placed` | Was placed at the origin's position by correspondence, with the origin's own id recorded beside it (`wh_placed_child_origin_ids`) | **Nothing.** Every integrity fold reads it under the origin's id, by design ([a placed child folds under the origin's id](stream-integrity#a-placed-child-folds-under-the-origins-id)) |
| `Excluded` | Is excluded from integrity, by the #2818 rule or by an operator: a duplicate the origin never stored | Nothing: it is settled |
| `EligibleDuplicate` | Is held without a position, and its stream holds the origin's copy of it: the same body, or [the same child by structure](#a-duplicate-is-recognized-by-structure) with the rest of its composite settled | Nothing, eventually: the #2818 rule excludes it once the origin has answered it unknown three times, asked once a day with a backoff, so days from now. [The cleanup](#clearing-the-duplicates) excludes it now |
| `AwaitingOperator` | Is held without a position, with no copy of the origin's beside it, and was [escalated to an operator](stream-integrity#an-event-the-origin-keeps-answering-unknown-backs-off): the origin answered it unknown to the bound | **An operator.** No further answer from the origin will change it. [What to do](#awaiting-an-operator) |
| `Waiting` | Is held without a position, with no copy of the origin's beside it, not escalated | The origin will be asked about it again; `NextAskAt` says when. If the origin keeps answering unknown, it is escalated once and becomes `AwaitingOperator` |
| `UnknownToOrigin` | **Is no legacy child** (#3267): held without a position under an id older than the boundary, but with [no composite's structure](#which-events-are-legacy-children), and the origin answered it unknown. An event of a stream the origin purged before it kept positions, or a lone event | Reported apart so no one looks for composite children that do not exist. Escalated ones count among the [held events awaiting an operator](stream-integrity#an-event-the-origin-keeps-answering-unknown-backs-off), never in `legacy_child_awaiting_operator` |

```mermaid{caption="Each legacy composite child is in one state: a placed child is corrected by design and an excluded one is settled; a child held without a position is an eligible duplicate when its stream holds the origin's copy, awaits an operator once escalated, and waits otherwise." tests=["LegacyCompositeChildSqlTests.Identify_NamesEachKind_PerOriginTenantAndType_WithACountAndASampleAsync", "LegacyCompositeChildSqlTests.Identify_AChildWhoseStreamHoldsTheOriginsCopy_IsEligible_AndAnyOtherWaitsAsync", "LegacyCompositeChildSqlTests.Identify_APlacedChildExcludedAfterItsPlacement_IsCountedOnce_AsExcludedAsync", "LegacyCompositeChildSqlTests.Identify_AnEscalatedChild_AwaitsAnOperator_AndAWaitingGroupSaysWhenItIsAskedAgainAsync"]}
flowchart TD
  A[A received composite child whose id embeds a time<br/>before this store's legacy-child boundary] --> X{excluded from integrity?}
  X -- yes --> E[Excluded: settled]
  X -- no --> P{placed, origin's id recorded?}
  P -- yes --> PL[Placed: corrected by design,<br/>never re-keyed]
  P -- no, held without a position --> C{stream holds the origin's copy, positioned:<br/>same body, or same child by structure<br/>with its composite otherwise settled?}
  C -- yes --> D[EligibleDuplicate: the rule excludes it after its re-asks;<br/>the cleanup excludes it now]
  C -- no --> S{a composite's structure: another event<br/>under its prefix, or a first hop naming its composite?}
  S -- no --> U[UnknownToOrigin once answered unknown:<br/>no legacy child, reported apart]
  S -- yes --> O{escalated to an operator?}
  O -- yes --> AO[AwaitingOperator: an operator's to settle]
  O -- no --> W[Waiting: asked again at NextAskAt]
  class E,PL layer-core
  class D,AO layer-command
  class W,U layer-read
```

**Why a placed child is never re-keyed.** A placed child keeps the legacy id it is stored under, and the folds correct it
to the origin's id instead. The stored id is what the inbox's deduplication, every perspective that folded the event,
and the archive know the event by. Re-keying it would mean rewriting all of them, and missing one would make the same
event two events; a correction derived from the rows leaves every one of them as it is and stops applying on its own
when the child is excluded, purged, archived or moved. So `Placed` is a finished state, not a backlog, however large its
count.
{verified: PlacedChildOriginIdSqlTests.AFill_ThatNamesTheOriginsId_RecordsIt_AndEveryWindowedFoldFoldsTheOriginsIdAsync, PlacedChildOriginIdSqlTests.AnExcludedPurgedArchivedOrRepositionedChild_StopsBeingCorrected_WithNothingToUndoAsync}

## Which events are legacy children {#which-events-are-legacy-children}

{verified: LegacyCompositeChildSqlTests.Identify_NamesEachKind_PerOriginTenantAndType_WithACountAndASampleAsync, LegacyCompositeChildSqlTests.Select_LegacyDuplicates_PicksExactlyTheEligibleDuplicates_InBoundedBatchesAsync, LegacyCompositeChildSqlTests.Identify_CountsOnlyWhatTheEpochFoldCounts_AndItsBoundCountsOnlyThatAsync, OriginCopyPredicateGuardTests.TheLegacyChildrenReport_CountsByTheEpochFoldsOwnRuleAsync, LegacyCompositeChildSqlTests.Identify_AnEventWithNoCompositeStructure_IsNoLegacyChild_AndOneTheOriginAnsweredUnknownIsReportedApartAsync, LegacyCompositeChildrenApiTests.Identify_MapsAnEventTheOriginAnsweredUnknownThatIsNoChild_ToItsOwnStateAsync}

A legacy child is recognized from its id, without reading a body. Every id involved is a version 7 UUID, whose first 48
bits are the millisecond it was made. Each store records the instant it first ran the release that places legacy
children (`wh_legacy_child_id_boundary`, migration 984); #2266 shipped earlier, so nothing this store derived after that
instant is a legacy id. An event counts as a legacy child when:

- it was received from another service (its origin is neither empty nor this service), and
- its id embeds a time before the boundary (`_wh_legacy_child_id`, migration 1400), and
- for an event held without the origin's position, it carries a composite's structure (`_wh_composite_child_by_structure`,
  migration 1577, #3267): another event held or archived under its composite prefix (its first 80 bits, which every child
  of a composite and its twin share), or a first hop whose cause carries the same prefix (the lineage hop a composite's
  fan-out gives every child). The time an id embeds is not enough on its own: the held events of a stream its origin
  purged before it kept positions, and lone events, predate the boundary too, and none is a composite's child. Such an
  event is reported as `UnknownToOrigin` once its origin answered it unknown, and not at all before, and
- it is placed (recorded in `wh_placed_child_origin_ids`), excluded (a mark in `wh_integrity_exclusions`), or held
  without the origin's position; a held one counts only when the epoch fold counts it (migration 1553, #3244). An audit
  event, an event delivered at most once and an ephemeral event are none, whatever their id: integrity never compares
  them, and the origin is never asked about them. A guard test fails if the report's rule differs from the epoch fold's.

A child of either kind that is excluded counts once, as `Excluded`. An event this service wrote itself, or received
after the boundary, is never one.

## A duplicate is recognized by structure {#a-duplicate-is-recognized-by-structure}

{verified: LegacyCompositeChildSqlTests.AChildBesideTheOriginsCopyOfTheSameChild_IsADuplicateByStructure_ForTheReportTheRuleAndTheCleanupAlikeAsync, LegacyCompositeChildIdsTests.MatchByCorrespondence_ALegacyCopyBesideTheOriginsCopyOfTheSameChild_IsSetAside_AndItsSiblingsArePlacedAsync, LegacyCompositeChildIdsTests.MatchByCorrespondence_ASetAsideThatWouldShiftTheRanks_LeavesThePrefixUnknownAsync, LegacyDuplicateByStructureConvergenceTests.ADuplicateWithADifferentBody_IsExcluded_ItsSiblingsArePlaced_AndThePairConvergesAsync, LegacyDuplicateByStructureConvergenceTests.ADuplicateWithADifferentBody_Alone_IsReportedEligible_ThenExcludedByRule_AndThePairConvergesAsync}

A receiver that holds a legacy child and, later, the origin's copy of the same child (delivered by a repair under the
origin's id) holds a duplicate. The two bodies need not be equal: the receiver's copy is the body it rendered from the
composite as published, while the origin stored its own rendering, which can carry fields it stamps at store time (an
account, the sending service, the send time a few milliseconds apart). A copy whose body differs is still the same child.

So a held legacy child is a duplicate when its stream holds a positioned event of the same origin that is **the same
child by structure** (migration 1552, #3242):

- the same composite prefix, the id's first 80 bits, which every id derived for a composite's child keeps;
- the same ordinal field, the next 12 bits: the child's position in the composite as the producer packed it;
- the same type;

and the rest of its composite is settled: no other legacy child of the composite is held from the origin without a
position, unless it is itself such a duplicate. An equal body remains a proof on its own.

**Why the guard.** An origin that numbered its copies over a composite's non-null children, against a receiver that
numbered them by place, nulls included, can hold the copy of another child of the same type at the duplicate's ordinal.
Correspondence places a composite's children only when they correspond exactly, so once the rest of the composite is
placed, the copy a duplicate stands beside is the one it duplicates. A child with no positioned twin is never a duplicate
by structure.

**Why siblings could not be placed while the duplicate was held.** [Correspondence](stream-integrity#composite-children-derived-before-2266)
leaves out the events both sides hold under one id, then needs equal counts. A duplicate the receiver still holds has no
copy left on the origin's side, so the counts differed and the whole composite stayed unknown, its siblings with it,
and the epoch they sit in never matched. The origin's correspondence now sets a structural duplicate aside: the copy it
duplicates joins the comparison at its rank, and the duplicate must take exactly that rank, so setting it aside shifts no
other child. The siblings are then placed, and the duplicate is excluded by the rule on its next answer.

```mermaid{caption="A legacy child beside the origin's copy of the same child: the origin sets it aside and places its siblings; with the composite settled, the rule excludes it by structure, whatever its body." tests=["LegacyCompositeChildIdsTests.MatchByCorrespondence_ALegacyCopyBesideTheOriginsCopyOfTheSameChild_IsSetAside_AndItsSiblingsArePlacedAsync", "LegacyCompositeChildSqlTests.APlacementUnderAComposite_MakesItsDuplicateDueAtOnce_AndTheRuleExcludesItOnTheNextAnswerAsync"]}
sequenceDiagram
  participant R as Receiver
  participant O as Origin
  R->>O: ask the legacy children L0, L1, L2, holding the origin's copy O1 too
  O->>O: L1 is the same child as O1: set aside at O1's rank
  O-->>R: L0 at O0's position, L2 at O2's position; L1 unknown
  R->>R: place L0 and L2; L1 is due again at once
  R->>O: ask L1
  O-->>R: L1 unknown
  R->>R: at the bound, L1 is a duplicate by structure: excluded by rule
```

## Siblings are asked at once {#siblings-are-asked-at-once}

{verified: LegacyCompositeChildSqlTests.AnExclusionUnderAComposite_MakesItsChildrenWaitingOnUnknownAnswersDueAtOnce_AndTheNextAskAsksThemAsync, LegacyCompositeChildSqlTests.APlacementUnderAComposite_MakesItsDuplicateDueAtOnce_AndTheRuleExcludesItOnTheNextAnswerAsync, LegacyCompositeChildSqlTests.TheUpgrade_AsksEveryLegacyChildBesideItsTwinAndItsCompositesWaitingChildrenAgainAtOnce_OnceAsync}

When a composite's settlement changes, its other children have something new to be judged by, so they are not left to
wait out their backoff (two to eight days or more). After any exclusion (by the rule, the cleanup or an operator) and any
placement that records the origin's id, the composite's other children held without a position and waiting on an unknown
answer are due at once, and their origin's position walk wakes: the next fill cycle asks them, under its own budget.
Database triggers on the exclusion marks and the placement record do this, so no path that excludes or places can forget
it.

**On upgrade, once.** Migration 1552 asks again, at once, every legacy child already answered unknown whose stream holds
its positioned twin, with its composite's waiting children. A deployment that escalated such duplicates and gave up on
their siblings recovers on deploy with no operator action: the origin places the siblings, and the rule excludes each
duplicate on its next answer, through the exclusion path with its audit log and reversal. Nothing is excluded by the
migration itself; the setting `legacy_duplicates_by_structure_asked_again` records how many rows it made due.

**Rolling deploys.** An origin on an earlier release does not set a duplicate aside, so a duplicate beside unplaced
siblings waits for the origin's upgrade; a duplicate with no unplaced sibling is excluded at once. What the consumer does
with that earlier origin's answers, and how it notices the upgrade, is the next section.

## An earlier origin cannot set a twin aside {#an-earlier-origin-cannot-set-a-twin-aside}

{verified: ConvergenceOriginBeforeTwinSetAsideTests.AConsumerUpgradedBeforeItsOrigin_NeverCountsTheOldOriginsUnknownForATwinsSiblings_AndSealsToTheHeadAsync, LegacyCompositeChildSqlTests.AnUnknownBelowTheTwinLevel_IsUnableForTheSiblingsOfATwin_AndCountsForTheTwinAndElsewhereAsync, LegacyCompositeChildSqlTests.AnOriginFirstAnsweringAtTheTwinLevel_AsksEveryChildBesideATwinAgainAtOnce_AndWakesItsWalk_OnceAsync, LegacyCompositeChildSqlTests.TheUpgrade_GivesBackTheAnswersCountedForATwinsSiblings_KeepsEveryOtherCount_AndAsksThemAtOnce_OnceAsync}

Setting a twin aside is a capability of the origin's release, so it has an [integrity level](../messaging/addressed-delivery#the-integrity-capability)
of its own: `IntegrityCapability.SETS_ASIDE_LEGACY_TWINS` (2), which the PostgreSQL drivers announce (#3264). Without it, a
rolling deploy that upgrades the consumer first goes wrong. The consumer's upgrade asks every twinned composite again at
once; the origin's earlier release, at level 1, cannot set the twin aside, so it answers unknown for every child of the
composite. Counted, that answer pushes the siblings, already past the bound, into a backoff of days, and nothing asks
them again when the origin is upgraded minutes later: the sealed epoch holding them cannot match until the backoff ends.

The consumer now reads each answer by the level on it, [as it does for every capability](stream-integrity#an-answer-counts-only-for-the-questions-its-level-can-answer):

- **Below level 2, a sibling's unknown is not evidence.** An unknown about a legacy child held without a position, under a
  composite that holds a twin (a legacy child without a position, unexcluded, whose stream holds the origin's positioned
  copy of the same child), is recorded as an unable answer: it counts toward neither the unknown-answer bound nor its
  backoff, the child is asked again at the recheck interval, and the answer is counted in
  `whizbang.stream_integrity.incompatible_answers{kind=composite_child_unknown}`.
- **The twin's own legacy copy still counts.** Every release answers it unknown, because no release stores it under
  that id, so its answers are evidence and it reaches the bound at which the [rule](#a-duplicate-is-recognized-by-structure)
  excludes it once its siblings are placed. Counting it apart from them is what keeps that exclusion from waiting on
  answers the origin can never change.
- **The first answer at level 2 asks the composite again.** The consumer records the highest level each origin
  answered at (`wh_origin_answers_ids.integrity_level`); the first answer at level 2 records that every child of a
  twinned composite waiting on an unknown answer is to be asked again, and the next fill cycle makes them due at once,
  in [bounded batches](#the-re-ask-runs-in-bounded-batches), and wakes the origin's position walk, which asks them under
  its own budget. Later answers find the level recorded and write nothing.
- **On upgrade, once.** Migration 1571 gives back the answers already counted for such siblings: they become unable
  answers, the escalation made on them is withdrawn, and the siblings are asked at once. The twin's own copy and every
  other child keep their counts. The setting `legacy_twin_siblings_answers_given_back` records how many rows it gave back.

Deploy order then does not matter. A consumer upgraded first records the earlier origin's answers as unable and asks again
the moment the origin answers at level 2; an origin upgraded first answers at level 2 from the start. An earlier consumer
reads a level 2 announcement as the highest it knows, and counts answers as it did before.

```mermaid{caption="A consumer upgraded before its origin: the earlier origin's unknowns about a twin's siblings do not count, and the origin's first answer at level 2 asks the composite again at once." tests=["ConvergenceOriginBeforeTwinSetAsideTests.AConsumerUpgradedBeforeItsOrigin_NeverCountsTheOldOriginsUnknownForATwinsSiblings_AndSealsToTheHeadAsync", "LegacyCompositeChildSqlTests.AnOriginFirstAnsweringAtTheTwinLevel_AsksEveryChildBesideATwinAgainAtOnce_AndWakesItsWalk_OnceAsync"]}
sequenceDiagram
  participant R as Receiver (upgraded)
  participant O1 as Origin, earlier release (level 1)
  participant O2 as Origin, upgraded (level 2)
  R->>O1: ask L0, L1, L2 (holding the origin's copy O1 too)
  O1-->>R: all unknown, at level 1
  R->>R: L0, L2 unable (not counted); L1, the twin's copy, counted
  R->>O2: ask L0, L2 at the recheck interval
  O2-->>R: L0, L2 placed, at level 2
  R->>R: first answer at level 2: the re-ask is due; the next fill cycle makes the composite due; L1 due on placement
  R->>O2: ask L1
  O2-->>R: L1 unknown
  R->>R: L1 excluded by rule; the epoch matches and the seal passes it
```

## The re-ask runs in bounded batches {#the-re-ask-runs-in-bounded-batches}

{verified: LegacyCompositeChildSqlTests.AFirstAnswerAtTheTwinLevel_FromAnOriginWithMoreUnknownsThanATimeoutAllows_IsApplied_AndTheReaskFinishesInBoundedBatchesAsync, LegacyCompositeChildSqlTests.TheTwinReask_ReadsAtMostItsBatchOfTheOriginsRows_FromItsCursor_AndEndsOnceAsync, ConvergenceOriginBeforeTwinSetAsideTests.AnOriginsFirstTwinLevelAnswer_WhoseReaskRunsPastItsTimeoutInOneStatement_IsApplied_AndSealsToTheHeadAsync}

Finding which children to ask again costs one probe per unknown row the consumer holds for the origin: whether the row's
composite holds a twin. The first answer at level 2 used to pay for all of them inside its own transaction (#3264). On a
consumer holding thousands of unknown rows for an origin, that answer ran past its command timeout and rolled back,
taking the recorded level with it. The origin stayed at level 1, so its next answer paid the same probes and timed out
too: a one-time step done inside the work it gates never committed, and every answer from that origin was retried and
dropped, its positions never filled (#3281).

The answer now records only the level and that the re-ask is due, in the one write it already made, and reads none of
the origin's unknown rows. Its cost no longer depends on how many the consumer holds. The re-ask runs at the start of
each position fill cycle, before the walk, as the `twinned-children` source:

- **In batches, each its own statement.** A batch (`wh_origin_position_twin_reask`, migration 1600) reads at most
  `MaxRowsReadPerBatch` of one origin's unknown rows (default 2,000), probes only those, makes each child of a twinned
  composite among them due at once and wakes the origin's walk. A cycle runs at most `MaxBatchesPerCycle` batches
  (default 10).
- **Resuming from a cursor.** The origin's row keeps the last unknown row a batch read
  (`wh_origin_answers_ids.twin_reask_after`); the next batch starts after it. A batch that reads fewer rows than it may
  ends the origin's pass, which is not run again.
- **A failed batch costs only itself.** The level and the answers stay recorded, the failure is logged and counted as
  `whizbang.stream_integrity.origin_position_fill_source_failures{source="twinned-children"}`, and the next cycle
  resumes from the same cursor. Rows, a walk or an origin another statement holds are skipped, never waited on.

A deployment whose origin is stuck at level 1 this way recovers on deploy: the next answer from the origin is applied,
and the cycles that follow ask the children again. The excluding workaround (an operator exclusion of the origin's
unresolved unknowns, which shrank the probe because excluded events are skipped) is no longer needed, and was right only
where those events were really lost.

The reason for the design: a step that must happen once must not be done inside the work it gates, or its failure keeps
the gate shut. The test that fails if it flips is
`LegacyCompositeChildSqlTests.AFirstAnswerAtTheTwinLevel_FromAnOriginWithMoreUnknownsThanATimeoutAllows_IsApplied_AndTheReaskFinishesInBoundedBatchesAsync`,
which models the command timeout by the work one transaction does, so it is deterministic: run inside the answer, the
re-ask fails it.

## Identifying them {#identifying-them}

{verified: LegacyCompositeChildrenApiTests.Identify_MapsEachState_PerOriginTenantAndType_UnderTheConfiguredBoundsAsync, LegacyCompositeChildrenApiTests.Identify_MapsAwaitingOperator_AndSaysWhenAWaitingGroupIsAskedAgain_UnderTheFillsBackoffAsync, LegacyCompositeChildSqlTests.Identify_CountsEveryChildOfAGroup_AndSamplesTheFirstIdsAsync, LegacyCompositeChildSqlTests.Identify_ReadsEachSourceUpToItsBound_AndSaysWhenItStoppedThereAsync, LegacyCompositeChildSqlTests.Identify_OnALargeStore_ReadsItsBoundThroughTheIndexes_NeverTheStoreAsync, LegacyCompositeChildSqlTests.Identify_EachOriginReadsToItsOwnBound_AndSaysWhetherItsOwnReadStoppedThereAsync, LegacyCompositeChildrenApiTests.Identify_AReadThatStoppedAtItsBoundWithNothingClassified_SaysSo_AndNamesNoGroupAsync, LegacyCompositeChildrenApiTests.Identify_AStateANewerReleaseNames_IsIgnoredByThisOneAsync}

`IdentifyAsync` answers a store's legacy children per origin, tenant, type and state, each group with its count and a
sample of its ids, for every origin or one. It is read-only and bounded, so it is safe to run on a busy store:

```csharp{
title: "Count a store's legacy composite children by state"
description: "Identifies the legacy children of every origin or one, then sums one state over every group; Truncated says a read stopped at its bound, so the counts are floors."
framework: "NET10"
category: "Operations"
difficulty: "INTERMEDIATE"
tags: ["stream-integrity", "legacy-composite-children", "operator", "identification"]
nugetPackages: ["Whizbang.Data.Postgres"]
tests: ["LegacyCompositeChildrenApiTests.Identify_MapsEachState_PerOriginTenantAndType_UnderTheConfiguredBoundsAsync", "LegacyCompositeChildOptionsTests.Report_CountOf_SumsOneStateOverEveryGroupAsync"]
}
var children = services.GetRequiredService<ILegacyCompositeChildren>();

var report = await children.IdentifyAsync();            // every origin
var one = await children.IdentifyAsync(originServiceId); // one origin

foreach (var group in report.Counts) {
  // OriginServiceId, TenantScope, EventType, State, Count, SampleEventIds; NextAskAt on a Waiting group
  Console.WriteLine($"{group.OriginServiceId} {group.EventType} {group.State}: {group.Count} (next ask {group.NextAskAt})");
}

var eligible = report.CountOf(LegacyCompositeChildState.EligibleDuplicate);
var floorsOnly = report.Truncated;   // a read stopped at MaxRowsRead: the counts are at least these
var cut = report.TruncatedOrigins;   // #3267: the origins whose own read stopped there
```

**Bounded reads, per origin.** The identification (`wh_legacy_composite_children`) reads three sources, each through its
own index and, for each origin, at most `MaxRowsRead` rows (and one more, to know it stopped there), so one origin's rows
never hide another's (#3267). The origins are found by one probe of each source's origin index each. The sources are the placed record by its origin index, the
exclusion marks by their origin index, and the events held without a position by the index that holds only those. Each
held legacy child costs two more probes, one by primary key and one by the stream index, to decide between
`EligibleDuplicate` and the other held states, plus one primary-key probe of its unknown-answer row to tell
`AwaitingOperator` from `Waiting`, and the structure probe: one primary-key range probe under its composite prefix that
stops at its first row other than the event (at most two rows), and only when it finds nothing one of the archive and one
of its body. It never reads the store whole, however large it is. The held read keeps only the
events the epoch fold counts, so its bound counts only events integrity compares; it reads past held events no fold
compares to fill it.

**When a waiting group is asked again.** A `Waiting` group's `NextAskAt` is the earliest next ask of a child the origin
answered unknown, by the position fill's own backoff (`OriginPositionFill:UnknownRecheckAfter`,
`UnknownAnswersBeforeResolution` and `UnknownRecheckBackoffFactor`): the same arithmetic the ask uses. It is null when
none of the group was answered unknown yet (each is asked on the fill's next lap). A time already past means the next
fill cycle asks it.

**A read that stopped at its bound** is stated for its origin (#3267): each row's `truncated` says whether its origin's
read stopped there, `TruncatedOrigins` names those origins, and `Truncated` says any did. Their counts are floors; every
other origin's are complete. When an origin's read stopped there and classified nothing, one row names that origin alone,
with no tenant, type or state, so an empty answer for it is never taken for a complete one. Raise `MaxRowsRead`, or ask
one origin at a time.

**Rolling deploys.** A state a newer release names is left out by this one instead of failing the read.

```sql{title="The identification in SQL" description="The same report, per origin, tenant, type and state, for every origin (NULL) or one, under a bound of rows read per source and a sample size; with the fill's recheck interval, bound and backoff factor, each waiting group says when it is next asked." category="Operations" difficulty="INTERMEDIATE" tags=["stream-integrity", "legacy-composite-children", "sql", "operator"] tests=["LegacyCompositeChildSqlTests.Identify_NamesEachKind_PerOriginTenantAndType_WithACountAndASampleAsync", "LegacyCompositeChildSqlTests.Identify_ReadsEachSourceUpToItsBound_AndSaysWhenItStoppedThereAsync", "LegacyCompositeChildSqlTests.Identify_AnEscalatedChild_AwaitsAnOperator_AndAWaitingGroupSaysWhenItIsAskedAgainAsync"]}
SELECT origin_service_id, tenant_scope, event_type, state, event_count, sample_event_ids, truncated, next_ask_at
FROM wh_legacy_composite_children(NULL, 10000, 5,            -- every origin, MaxRowsRead, SampleSize
                                  INTERVAL '1 day', 3, 2.0); -- the fill's recheck interval, bound and backoff factor
```

## Clearing the duplicates {#clearing-the-duplicates}

{verified: LegacyCompositeChildrenApiTests.Clear_ByDefault_ReportsTheEligibleDuplicates_AndChangesNothingAsync, LegacyCompositeChildrenApiTests.Clear_WhenApplied_QueuesAnExclusion_ThatTheStepAppliesInBoundedBatches_WithItsAuditLogAsync, LegacyCompositeChildrenApiTests.Clear_AnAppliedExclusion_IsReversedByItsRequest_AndTheDuplicatesAreEligibleAgainAsync, LegacyCompositeChildrenApiTests.Clear_ValidatesTheRequestAsync, LegacyDuplicateCleanupConvergenceTests.WithTheCleanupApplied_TheDuplicateIsExcludedOnTheFirstDay_WithoutTheRulesReAsks_AndThePairConvergesAsync, LegacyDuplicateCleanupConvergenceTests.WithoutIt_TheRuleExcludesTheDuplicate_OnlyOnceTheOriginHasAnsweredItUnknownThreeTimesAsync}

An eligible duplicate holds its window undecided until the #2818 rule excludes it: three unknown answers from the
origin, asked a day apart, then excluded. `ClearDuplicatesAsync` excludes exactly what the rule would exclude, now:

- **Report-only by default.** Without `Apply` it counts, per origin, what would be excluded, and changes nothing: no
  mark and no queued request. A report stops counting at 100,000 events and says so with `Capped`.
- **Applied, it is an integrity exclusion.** With `Apply = true` it queues an
  [integrity exclusion](integrity-exclusions) whose selection is the kind
  [`LegacyDuplicates`](integrity-exclusions#selections), optionally narrowed to one origin. The maintenance step applies
  it in bounded batches of `Exclusions:BatchSize`, writes the audit log, and records who asked and why on every mark. The
  call returns the request id, and it is logged at Warning with that id.
- **Reversed by its request id**, through the existing unexclude: the marks go, and the duplicates are eligible again.
- **Only eligible duplicates.** A child still `Waiting` is never excluded, and neither is a placed child.
- **A reason and who asked are required**; the default reason names the cleanup. Naming this service as the origin is
  refused.

With the cleanup applied before an audit, the duplicate is excluded in the maintenance cycle that applies the request,
on the first day, and the rule's re-asks never happen; left alone, the pair converges too, once the origin has answered
the duplicate unknown three times. Both are runs of the [convergence harness](integrity-convergence-harness#the-scenario-set).

```csharp{
title: "Report, apply and reverse the legacy duplicate cleanup"
description: "A report-only run first, then the cleanup applied for one origin, which queues an integrity exclusion the maintenance step applies; its request id reverses it."
framework: "NET10"
category: "Operations"
difficulty: "INTERMEDIATE"
tags: ["stream-integrity", "legacy-composite-children", "exclusions", "operator"]
nugetPackages: ["Whizbang.Data.Postgres"]
tests: ["LegacyCompositeChildrenApiTests.Clear_ByDefault_ReportsTheEligibleDuplicates_AndChangesNothingAsync", "LegacyCompositeChildrenApiTests.Clear_WhenApplied_QueuesAnExclusion_ThatTheStepAppliesInBoundedBatches_WithItsAuditLogAsync", "LegacyCompositeChildrenApiTests.Clear_AnAppliedExclusion_IsReversedByItsRequest_AndTheDuplicatesAreEligibleAgainAsync"]
}
// 1. Report: what would be excluded, per origin (outcome "marked"); nothing changes.
var report = await children.ClearDuplicatesAsync(new LegacyDuplicateCleanupRequest {
  RequestedBy = "operator-a",
});

// 2. Apply: queues an integrity exclusion of the eligible duplicates; the maintenance step applies it.
var applied = await children.ClearDuplicatesAsync(new LegacyDuplicateCleanupRequest {
  RequestedBy = "operator-a",
  OriginServiceId = origin,
  Apply = true,
});

// 3. Reverse, if needed: the request id names every mark the cleanup made.
await exclusions.UnexcludeAsync(new IntegrityUnexclusionRequest {
  Reason = "reverse the cleanup",
  RequestedBy = "operator-a",
  RequestId = applied.RequestId,
});
```

## In the integrity health report {#in-the-integrity-health-report}

{verified: LegacyCompositeChildrenApiTests.HealthStep_TwoOriginsEachPastTheBound_BothStateTheirChildrenAwaitingAnOperatorAsync, LegacyCompositeChildrenApiTests.HealthStep_AReadThatStoppedAtOneOriginsBound_StillRecordsEveryOtherOriginAsync, LegacyCompositeChildrenApiTests.HealthStep_RecordsEachOriginsChildrenAwaitingAnOperator_AndWhetherTheReadStoppedAtItsBoundAsync, LegacyCompositeChildrenApiTests.HealthStep_RecordsEachOriginsEligibleDuplicates_AndTheHealthReportStatesThemAsync, LegacyCompositeChildrenApiTests.HealthStep_AStoreWithOnlyWaitingChildren_ReportsTheirOriginHealthyAsync, LegacyCompositeChildrenApiTests.HealthStep_OnceTheDuplicatesAreCleared_RecordsZero_AndAnOriginNoLongerCounted_IsRecordedZeroAsync, LegacyCompositeChildrenApiTests.HealthStep_AfterAReadThatStoppedAtItsBound_LeavesTheOriginsItDidNotReachAsTheyWereAsync, LegacyCompositeChildrenApiTests.ThePostgresDriver_RegistersTheHealthStep_AfterTheExclusionStepAsync, IntegrityHealthLogTests.EligibleLegacyDuplicates_AreNamedAsSuch_AndPointAtClearingThemAsync}

Eligible duplicates need an operator, so the [integrity health report](stream-integrity#integrity-health-report) states
them without being asked. The maintenance step `LegacyCompositeChildHealthStep` (`legacy-composite-child-health`),
which both Postgres drivers register after the exclusion step, runs the identification for each origin in turn, each cycle, and records
each origin's `EligibleDuplicate` count as the [health fact](stream-integrity#health-facts)
`legacy_child_eligible_duplicates`. The report, the `health_facts` gauge and the log read that fact and count nothing of
their own: there is one source, the identification, under its bound and through its own indexes, on the instance
holding the maintainer duty, never on a claim, inbox, outbox or emit path. Because the step runs after the exclusion
step, a cleanup applied in a cycle is counted in the same cycle.

- **A pair with eligible duplicates is unhealthy for that reason.** Its 31640 line names the fact,
  `legacy_child_eligible_duplicates`, says the duplicates are ones an operator can clear now, and links
  [clearing the duplicates](#clearing-the-duplicates).
- **Children awaiting an operator are stated per origin** as `legacy_child_awaiting_operator` (#3244): the origin
  answered each unknown to the bound, and no answer will change it. See [awaiting an operator](#awaiting-an-operator).
- **A read that stopped at its bound is stated** per origin as `legacy_child_report_truncated` (#3267; service-wide
  before it): 1 while the last identification read that origin to `MaxRowsRead`, so that origin's counts are floors; 0
  after a complete read of it. Raise `MaxRowsRead` until it reads 0.
- **Waiting children are not a health fact.** A child held without a position and no copy beside it is the normal state
  while the origin's re-ask is pending, and the engine settles it on its own, or escalates it once if the origin keeps
  answering unknown. Its origin is reported healthy for it. Waiting children stay visible through the
  [identification](#identifying-them) and `wh_legacy_composite_children`.
- **Every origin is read, so an origin with none clears.** Each origin is read to its own bound (#3267), so an origin
  the identification no longer names (its duplicates were cleared, or the rule excluded them) holds none and is recorded
  at zero, even when another origin's read stopped at its bound. An origin whose own read stopped there is recorded at
  the read's count, a floor its truncation fact states.
- **One slow origin does not hold back the others**
  ([#3388](https://github.com/whizbang-lib/whizbang/issues/3388)). Each origin is read by a statement of its own and
  recorded at once. An origin that cannot be read, for example because its read timed out, keeps its earlier facts, and the
  step still fails, so the cycle logs it. A cycle starts no new origin after 30 seconds; the next one goes on with the
  origin that follows. {verified: LegacyCompositeChildrenApiTests.HealthStep_AReadThatTimesOutForOneOrigin_StillRecordsTheOthersAsync, LegacyCompositeChildrenApiTests.HealthStep_OutOfTime_GoesOnWithTheNextOriginInTheNextCycleAsync}
- **Only audited origins appear per origin.** The report lists an origin pair only for an origin this service holds a
  seal for and knows a request address of, so the duplicates of an origin it does not audit are counted but not stated
  per origin; the identification still names them.

### Awaiting an operator {#awaiting-an-operator}

{verified: LegacyCompositeChildSqlTests.Identify_AnEscalatedChild_AwaitsAnOperator_AndAWaitingGroupSaysWhenItIsAskedAgainAsync, LegacyCompositeChildrenApiTests.Identify_MapsAwaitingOperator_AndSaysWhenAWaitingGroupIsAskedAgain_UnderTheFillsBackoffAsync}

An `AwaitingOperator` child was answered unknown by its origin to the bound and escalated once
([backoff and escalation](stream-integrity#an-event-the-origin-keeps-answering-unknown-backs-off)); its stream holds no
copy of the origin's that proves it a duplicate. The origin is still asked about it on the backoff, and a new answer, or
its composite settling, can still resolve it, but nothing is expected to. Read its sample ids: if the origin truly never
wrote the event, [exclude it](integrity-exclusions) (selection `Unresolved = UnknownAnswers`); if it is a child whose
siblings are still unplaced, check that the origin runs a release that sets structural duplicates aside.

## One predicate {#one-predicate}

{verified: OriginCopyPredicateGuardTests.TheOriginCopyPredicate_IsWrittenOnce_AndTheRuleTheCleanupAndTheIdentificationCallItAsync, OriginCopyPredicateGuardTests.TheGuard_FlagsASecondCopyOfThePredicate_AndNotACommentAsync, OriginCopyPredicateGuardTests.TheStructureOfADuplicate_IsWrittenOnce_AndTheOriginCopyPredicateReadsItWithItsGuardAsync, LegacyCompositeChildSqlTests.TheRule_ExcludesAtItsBound_ExactlyWhatTheCleanupSelectsNowAsync, LegacyCompositeChildSqlTests.AChildBesideTheOriginsCopyOfTheSameChild_IsADuplicateByStructure_ForTheReportTheRuleAndTheCleanupAlikeAsync}

"Its stream holds the origin's copy" is decided in one place, `_wh_origin_copy_held` (migration 1400, extended by 1552):
the event's stream holds a positioned event of the same origin, other than it, of the same type, and either with the same
body or, for a legacy child whose composite is otherwise settled, [the same child by structure](#a-duplicate-is-recognized-by-structure).
The key two copies of one child share is taken in one place too, `_wh_composite_child_key`, and the origin's
correspondence reads the same structure (`LegacyCompositeChildIds.SameChild`). The #2818
rule ([an event the origin never stored is resolved](stream-integrity#an-event-the-origin-never-stored-is-resolved)),
the cleanup's selection and the identification each call it, so the cleanup excludes now exactly what the rule would
exclude later, and the identification's `EligibleDuplicate` is exactly what the cleanup would pick. A guard test fails
when a second function compares two events' bodies or takes an id's prefix and ordinal field, or when any of the three
stops calling the predicate.

| Choice | Why | Verified |
| --- | --- | --- |
| One predicate, called by the rule, the cleanup and the identification | Three copies of "the same body" drift: a cleanup that picked a child the rule would not exclude would exclude real data, and an identification that disagreed would send an operator after the wrong count. | {verified: OriginCopyPredicateGuardTests.TheOriginCopyPredicate_IsWrittenOnce_AndTheRuleTheCleanupAndTheIdentificationCallItAsync, LegacyCompositeChildSqlTests.TheRule_ExcludesAtItsBound_ExactlyWhatTheCleanupSelectsNowAsync} |
| The cleanup goes through the exclusion path, not a step of its own | The exclusion path already queues, batches, audits and reverses. A second way to mark events would need all four again. | {verified: LegacyCompositeChildrenApiTests.Clear_WhenApplied_QueuesAnExclusion_ThatTheStepAppliesInBoundedBatches_WithItsAuditLogAsync, LegacyCompositeChildrenApiTests.Clear_AnAppliedExclusion_IsReversedByItsRequest_AndTheDuplicatesAreEligibleAgainAsync} |
| Report-only by default | Excluding is an operator's act on integrity; the safe call is the one that changes nothing. | {verified: LegacyCompositeChildrenApiTests.Clear_ByDefault_ReportsTheEligibleDuplicates_AndChangesNothingAsync, LegacyCompositeChildOptionsTests.CleanupRequest_IsReportOnlyByDefault_WithTheDocumentedReasonAsync} |
| `LegacyDuplicates` is a kind of its own, outside `All` | `All` keeps its value, so a selection an operator saved before this release picks what it picked then. | {verified: LegacyCompositeChildOptionsTests.LegacyDuplicates_IsAKindOfItsOwn_OutsideAllAsync, LegacyCompositeChildSqlTests.Select_AnEarlierReleasesKinds_PickAsBefore_AndABitItDoesNotKnowPicksNothingAsync} |

**Cost.** Nothing on the emit, claim, inbox or apply paths. The rule's per-event probe has the same plan as before (one
primary-key probe and one stream-index probe), now behind a function call. The selection kind reads the held rows of
the selection's origin, as `Undecided` does, and probes the predicate per legacy row.

**Rolling deploys.** No function signature changes. A release before 1400 calls the rule with the same arguments and
gets the same answers; its selections name only the kinds it knows, which pick as before. Migration 1400 is reversible:
its down file restores the earlier rule and selection and drops the new functions, and exclusions the cleanup made stay,
reversible through their request id.

## The operator endpoints {#the-operator-endpoints}

{verified: LegacyCompositeChildEndpointsTests.Get_AnswersTheIdentification_ForEveryOriginOrOneAsync, LegacyCompositeChildEndpointsTests.Get_AnOriginThatIsNoServiceId_AnswersBadRequestAsync, LegacyCompositeChildEndpointsTests.Clear_WithoutApply_IsAReport_AndAnswersOkWithWhatWouldBeExcludedAsync, LegacyCompositeChildEndpointsTests.Clear_WithApply_QueuesIt_AndAnswersAcceptedWithTheRequestAsync, LegacyCompositeChildEndpointsTests.Clear_ARefusedOrUnreadableRequest_AnswersBadRequestAsync, LegacyCompositeChildEndpointsTests.Map_RejectsANullBuilderOrAnEmptyPrefixAsync}

Opt-in, from `Whizbang.Hosting.AspNet`, beside the [exclusion](integrity-exclusions#the-operator-endpoints) endpoints,
and like them unauthenticated until the host requires authorization on the returned group, which it should before
exposing them. Mount them on the service that holds the children:

```csharp{
title: "Mapping the legacy composite child endpoints"
description: "The opt-in operator endpoints over a store's legacy composite children, behind the host's authorization."
framework: "NET10"
category: "Operations"
difficulty: "BEGINNER"
tags: ["stream-integrity", "legacy-composite-children", "asp-net-core", "operator"]
nugetPackages: ["Whizbang.Hosting.AspNet"]
tests: ["LegacyCompositeChildEndpointsTests.Get_AnswersTheIdentification_ForEveryOriginOrOneAsync", "LegacyCompositeChildEndpointsTests.Map_RejectsANullBuilderOrAnEmptyPrefixAsync"]
}
app.MapWhizbangLegacyCompositeChildEndpoints()      // "/whizbang/integrity/legacy-children"
   .RequireAuthorization("operators");
```

| Endpoint | Body | Answer |
| --- | --- | --- |
| `GET /whizbang/integrity/legacy-children?origin={id}` | | `200` with the identification (`origin` optional), `400` for an origin that is no service id |
| `POST /whizbang/integrity/legacy-children/clear` | `{ "requestedBy", "reason"?, "originServiceId"?, "apply"? }` | `200` with what would be excluded (no `apply`), `202` with the queued request's id (`"apply": true`), `400` for a refused or unreadable request |

JSON is camel-case and source-generated, and states are written by name (`"state": "EligibleDuplicate"`,
`"state": "AwaitingOperator"`); a `Waiting` group carries `nextAskAt`.

### A runbook {#a-runbook}

To clear one origin's legacy duplicates on a service, report first, then apply, then confirm; keep the request id until
you are sure.

1. **Count.** `GET /whizbang/integrity/legacy-children?origin={origin}`. Read the `EligibleDuplicate` groups: that is
   what the cleanup would exclude. `Placed` and `Excluded` need nothing; `Waiting` is not touched by the cleanup, and
   `AwaitingOperator` is [yours to settle](#awaiting-an-operator) another way. If
   `truncated` is `true`, the counts are floors: raise `LegacyCompositeChildren:MaxRowsRead` or read again later.
2. **Report.** `POST /whizbang/integrity/legacy-children/clear` with `{ "requestedBy": "operator-a", "originServiceId":
   "{origin}" }`. The answer's `outcomes` count, per origin, the events that would be `marked`; nothing changes.
3. **Apply.** The same body with `"apply": true` and a reason for the audit log:

   ```json{title="Apply the legacy duplicate cleanup for one origin" description="Queues an integrity exclusion of the origin's eligible legacy duplicates; the answer is 202 with the request id that reverses it." category="Operations" difficulty="BEGINNER" tags=["stream-integrity", "legacy-composite-children", "operator", "http"] tests=["LegacyCompositeChildEndpointsTests.Clear_WithApply_QueuesIt_AndAnswersAcceptedWithTheRequestAsync"]}
   { "requestedBy": "operator-a", "reason": "runbook step 4",
     "originServiceId": "0199a1b2-0000-7000-8000-0000000000aa", "apply": true }
   ```

   The answer is `202` with `requestId`. Record it. The maintenance step applies the request in batches, under the
   maintainer duty; each batch logs a Warning per origin and writes `wh_integrity_exclusion_log`.
4. **Confirm.** Once the request is applied (`GET /whizbang/integrity/exclusions` shows no request still queued), count
   again: `EligibleDuplicate` is gone and `Excluded` grew by as much. The audit then compares the windows the duplicates
   held without them.
5. **Reverse, if needed.** `POST /whizbang/integrity/exclusions/unmark` with `{ "reason": "...", "requestedBy":
   "operator-a", "requestId": "{requestId}" }`. The marks go, the events are folded back, and the duplicates are
   eligible again, for the rule or a later cleanup.

## Configuration {#configuration}

{verified: LegacyCompositeChildOptionsTests.LegacyCompositeChildren_HaveTheDocumentedDefaultsAsync, LegacyCompositeChildOptionsTests.LegacyCompositeChildren_BindFromTheirSectionAsync, LegacyCompositeChildOptionsTests.LegacyCompositeChildren_ABoundOutsideItsRange_FailsNamingTheKeyAsync, LegacyCompositeChildOptionsTests.LegacyCompositeChildren_AtTheirBounds_AreValidAsync, LegacyCompositeChildrenApiTests.ThePostgresDriver_RegistersTheLegacyChildrenAsync, LegacyCompositeChildrenApiTests.FromServices_ReadsTheHostsOptions_AndLogsToTheHostsLoggerAsync}

`Whizbang:StreamIntegrity:LegacyCompositeChildren`, bound with its defaults and validated at host start.
`ILegacyCompositeChildren` is registered by both Postgres drivers with nothing to call.

| Key | Default | Meaning |
| --- | --- | --- |
| `MaxRowsRead` | `10000` | The most rows one identification reads of each of its three sources, for each origin (#3267). At least 1. |
| `SampleSize` | `5` | The ids each group names. From 0 to 100. |

The cleanup's batches and the audit log's retention are the [exclusions' settings](integrity-exclusions#configuration).

## Related {#related}

- [Composite children derived before #2266](stream-integrity#composite-children-derived-before-2266)
- [A placed child folds under the origin's id](stream-integrity#a-placed-child-folds-under-the-origins-id)
- [An event the origin never stored is resolved](stream-integrity#an-event-the-origin-never-stored-is-resolved)
- [Integrity exclusions](integrity-exclusions)
- [The integrity health report](stream-integrity#integrity-health-report) and its [health facts](stream-integrity#health-facts)

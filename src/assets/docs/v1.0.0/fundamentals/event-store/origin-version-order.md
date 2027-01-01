---
title: Origin version order
pageType: concept
audience: consumer
status: current
version: 1.0.0
category: Fundamentals
order: 3
description: >-
  Within one origin's stream, two events that both carry an origin stream version are ordered by that version. The
  origin's commit sequence decides only when either lacks one. The rule takes effect once every live instance of a
  service has reached it, received history is asked for its versions, and the streams it reorders are stored and
  replayed a bounded number per pass. A composite's child that arrives without a position takes its composite's place.
tags: 'event-store, stream-order, origin-stream-version, commit-sequence, StreamOrderRule, rolling-deploy, re-sequence, rewind, composite-children, design-choice'
codeReferences:
  - src/Whizbang.Core/Perspectives/StreamOrderRule.cs
  - src/Whizbang.Core/Perspectives/ReplayEventOrder.cs
  - src/Whizbang.Core/Messaging/CompositeChildIdentity.cs
  - src/Whizbang.Core/Perspectives/ReceivedStreamOrder.cs
  - src/Whizbang.Core/Perspectives/LastInReplayOrder.cs
  - src/Whizbang.Core/Perspectives/RebuildRowRouting.cs
  - src/Whizbang.Core/Perspectives/ReplayOrderCatchUp.cs
  - src/Whizbang.Core/Messaging/HeartbeatRequest.cs
  - src/Whizbang.Core/Messaging/OriginPositions.cs
  - src/Whizbang.Core/Messaging/IReceivedStreamResequencer.cs
  - src/Whizbang.Core/Messaging/ReceivedStreamResequenceOptions.cs
  - src/Whizbang.Core/Workers/ReceivedStreamResequenceStep.cs
  - src/Whizbang.Core/Observability/PerspectiveMetrics.cs
  - src/Whizbang.Core/Observability/StreamIntegrityMetrics.cs
  - src/Whizbang.Data.Postgres/StreamOrderGate.cs
  - src/Whizbang.Data.Postgres/OriginPositionFillStep.cs
  - src/Whizbang.Data.Postgres/OriginPositionStore.cs
  - src/Whizbang.Data.Postgres/PostgresReceivedStreamResequencer.cs
  - src/Whizbang.Data.Postgres/ReplayOrderCatchUpStep.cs
  - src/Whizbang.Data.EFCore.Postgres/OriginPositionReceptors.cs
  - src/Whizbang.Data.Postgres/Migrations/1200_AStreamIsOrderedByTheRuleEveryInstanceHasReached.sql
  - src/Whizbang.Data.Postgres/Migrations/1201_AReceivedStreamIsStoredInItsOriginsVersionOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/1202_AnEventAfterTheCursorIsJudgedByTheStreamOrderRuleInForce.sql
  - src/Whizbang.Data.Postgres/Migrations/1203_TheResequenceStoresAStreamByTheRuleInForce.sql
  - src/Whizbang.Data.Postgres/Migrations/1204_ReceivedHistoryIsGivenItsOriginStreamVersion.sql
  - src/Whizbang.Data.Postgres/Migrations/1205_AFanOutsProducerOrderFollowsTheStreamOrderRuleInForce.sql
  - src/Whizbang.Data.Postgres/Migrations/1207_AReleaseBeforeTheStreamOrderSwitchStandsDownOnceItOpens.sql
  - src/Whizbang.Data.Postgres/Migrations/197_CommitSequenceInsertionOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/1391_TheResequenceWindowAsksTheOrderItself.sql
  - src/Whizbang.Data.Postgres/Migrations/1393_AFanOutAppliedLateFollowsTheOneOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/1490_ACompositeChildTakesItsCompositesPlace.sql
  - src/Whizbang.Data.Postgres/Migrations/1491_TheReceiveChainPlacesACompositeChildByItsComposite.sql
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReplayEventOrderVersionFirstTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReceivedStreamOrderVersionFirstTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/LastInReplayOrderVersionFirstTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/StreamOrderRuleSourceTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/OriginVersionOrderRewindTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/OriginPositionFillOptionsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/HeartbeatRequestStoredFormLevelTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ReceivedStreamResequenceStepTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamOrderGateSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamOrderGateSqlTests.Switch.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.AfterTheSwitchIsRolledBack.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceiveOrderVersioningSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CursorOriginMarksSqlTests.VersionFirst.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.VersionFirst.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OriginPositionFillSqlTests.StreamVersions.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/FanOutLateApplyRewindSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/OriginVersionBeforeSequenceGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/StreamOrderOneImplementationGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.OneRule.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/FanOutLateApplyRewindSqlTests.OneOrder.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReplayEventOrderCompositeChildTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CompositeChildIdentityTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CompositeChildOfSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CursorOriginMarksSqlTests.CompositeChildren.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveRewindLoopTests.CompositeChildren.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CursorOriginMarksSqlTests.CompositePlace.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReplayOrderCatchUpTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReplayOrderCatchUpStepTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.Guard.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergencePartialOriginVersionsTests.cs
---

# Origin version order

A received event carries two positions from the service that wrote it: the **origin stream version** it was appended
at, and the **origin commit sequence** the origin's stamper gave it after the commit. Within one origin's stream, two
events that both carry a version are ordered by that version. The commit sequence decides only when either event lacks
a version, and the event id stays the last tie-break
([#2994](https://github.com/whizbang-lib/whizbang/issues/2994)).

This page is the design record for that rule: why it replaced the earlier one, every place that applies it, how a
service's instances agree on it during a rolling deploy, how history received before versions traveled is given its
versions, and how the streams the rule reorders are repaired without flooding the workers.

## The problem {#the-problem}
{verified: ReplayEventOrderVersionFirstTests.Order_ACreatingEventStampedAfterItsUpdate_ARowThatDropsUpdatesWithoutARow_EndsWithTheUpdatesValueAsync, ReplayEventOrderVersionFirstTests.Order_ACreatingEventStampedAfterItsUpdate_ReplaysFirst_ByItsOriginVersionAsync}

Every earlier release ordered one origin's events by the origin's commit sequence first
([the precedence](version-ordering#the-precedence)). That holds only while a stream's commit sequences follow its
versions, and they do not always. A commit sequence is assigned after the commit, by the origin's stamper. Since
migration 197 the stamper numbers a stream in version order. Sequences stamped before it, history stamped after the
fact included, can be **inverted within a stream**: an earlier version holding the higher sequence.

One stream, as its origin wrote it and as it was stamped:

| Event | Origin stream version | Origin commit sequence |
|---|---|---|
| The creating event | 1 | 306,060 |
| An update | 49 | 298,355 |

By commit sequence the update comes first. A receiver stored the stream that way and replayed it that way. A
perspective that ignores an update for a stream with no row then dropped the update, and its row ended with the
creating event's values. That happened on a rebuild, on a rewind, and after the
[received-stream re-sequence](../../operations/infrastructure/resequencing-received-streams), which left the stream in
that order because it stores the order the replay folds.

The origin stream version is assigned in the transaction that appends the event, under the stream's lock, so it is the
order the origin wrote and applied its own stream in. It cannot be inverted.

## The rule {#the-rule}
{verified: ReplayEventOrderVersionFirstTests.Order_OverManyRandomStreams_EqualsTheRuleAsWrittenAsync, ReplayEventOrderVersionFirstTests.Order_AMixedStream_IsOneTotalOrder_WhateverOrderItIsReadInAsync, ReplayEventOrderVersionFirstTests.Order_AStreamWhoseEventsCarryNoOriginVersions_StillOrdersByTheOriginsSequenceAsync}

The rule that orders one origin's events within a stream has a version (`StreamOrderRule`):

| Rule | Name | Order of one origin's events on a stream |
|---|---|---|
| 1 | `StreamOrderRule.SequenceFirst` | The commit sequence, then the stream version for an event published before its stamp, then the id. The rule of every earlier release |
| 2 | `StreamOrderRule.VersionFirst` | The stream version for two events that both carry one. The commit sequence only when either lacks a version. The id last |

Rule 2, exactly:

1. **The backbone.** The origin's events that carry a version, in version order. Two events of one version break the
   tie on the id.
2. **The events without a version** keep, among themselves, the order rule 1 gives them: by commit sequence, an
   unsequenced one placed by its id.
3. **Each of them is placed against the backbone.** It goes before the first backbone event it precedes: by commit
   sequence when both carry one, by id otherwise. When it precedes none, it goes after the backbone.

```mermaid{caption="Rule 2 for one origin's events on a stream: the versioned events are the backbone in version order, and each event without a version is placed before the first backbone event it precedes." tests=["ReplayEventOrderVersionFirstTests.Order_OverManyRandomStreams_EqualsTheRuleAsWrittenAsync", "ReplayEventOrderVersionFirstTests.Order_AMixedStream_VersionedEventsInVersionOrder_TheOthersPlacedAmongThemByTheirSequenceAsync"]}
flowchart TD
    S["One origin's events on a stream"] --> V{"Does any event carry an<br/>origin stream version?"}
    V -- no --> R1["Rule 1's order, unchanged"]
    V -- yes --> B["Backbone: the versioned events<br/>by version, ties on the id"]
    B --> O{"Any event without<br/>a version?"}
    O -- no --> Pure["Pure version order"]
    O -- yes --> K["They keep rule 1's order<br/>among themselves"]
    K --> P{"Against a backbone event:<br/>do both carry a commit sequence?"}
    P -- yes --> PS["It precedes a backbone event<br/>with a higher commit sequence"]
    P -- no --> PI["It precedes a backbone event<br/>whose id sorts above its own"]
    PS --> Place["Placed before the first backbone event it precedes,<br/>after the backbone when it precedes none"]
    PI --> Place
```

So three things hold:

- **A stream with no versions orders exactly as before.** Rule 2 changes nothing for it.
- **A fully versioned stream is in pure version order**, whatever its commit sequences say.
- **A mixed stream has one total, deterministic order**, the same on every run and whatever order the events are read
  in. The replay and the re-sequence share it.

### A mixed stream, worked {#a-mixed-stream-worked}
{verified: ReplayEventOrderVersionFirstTests.Order_AMixedStream_VersionedEventsInVersionOrder_TheOthersPlacedAmongThemByTheirSequenceAsync}

Six events of one origin, with ids that ascend from `e1` to `e6`, in the order the receiver stored them:

| Stored | Event | Origin stream version | Origin commit sequence |
|---|---|---|---|
| 1 | `e6` | 3 | 30 |
| 2 | `e4` | none | 45 |
| 3 | `e3` | none | 15 |
| 4 | `e2` | 2 | 10 |
| 5 | `e1` | none | none |
| 6 | `e5` | 1 | 40 |

1. The backbone is `e5` (version 1), `e2` (version 2), `e6` (version 3). Their sequences, 40, 10 and 30, decide nothing
   between them.
2. The events without a version keep rule 1's order among themselves: `e1`, `e3`, `e4`. `e3` and `e4` are in sequence
   order, and `e1`, which has no sequence, is placed by its id.
3. `e1` has no sequence, so the id decides: it goes before `e5`, the first backbone event whose id sorts above its own.
   `e3` (sequence 15) goes before the first backbone event with a higher sequence, again `e5` (40). `e4` (sequence 45)
   precedes none of them and goes last.

| | Order |
|---|---|
| Rule 2 | `e1`, `e3`, `e5`, `e2`, `e6`, `e4` |
| Rule 1 | `e1`, `e2`, `e3`, `e6`, `e5`, `e4` |

Rule 1 folds version 3 before version 1. Rule 2 never does.

### Between origins {#between-origins}
{verified: ReplayEventOrderVersionFirstTests.Order_TwoOriginsOnOneStream_KeepTheirInterleaving_EachInItsOwnVersionOrderAsync}

Nothing changes between origins. Two services that write one stream have no true order between their writes, so a
receiver keeps the order it received them in: each origin's events are dealt, in that origin's order, into the arrival
slots that origin holds. Rule 2 changes only the order inside one origin's slots. No version of one origin places an
event of another.

## What is not changed {#what-is-not-changed}

- **Origin commit sequences are never renumbered.** They are global positions: perspective cursors and the
  [integrity audit](../../resilience/stream-integrity) walk an origin's lane by them. The rule changes which position
  is read first within a stream, not the positions.
- **A stream written here** is ordered by the version each event is appended at
  ([emission order](version-ordering#emission-order)). It has no origin to follow.
- **The refile of fan-out children across streams** (`wh_refile_events`) still orders by the commit sequence. It moves
  events from several streams onto one, and the commit sequence is the only position that events of different streams
  share. A version orders one stream only. The re-sequence then stores the target stream by the rule in force.
- **A rebuild that merges several streams of one origin into one row** keeps each stream in its own version order and
  merges across the streams by the commit sequence, for the same reason.
- **The superseding-copy comparison** (`_wh_supersedes`) decides which copy of a superseding key is the newer. It is
  given no versions, and what it decides is read by the integrity lanes. Converting it is tracked apart from #2994.
- **The hold-back key** of the receive chain still breaks a tie between rows of one arrival instant by sequence and then
  version. It exists so two claims never wait for each other, and both claims read one definition.

The refile and the superseding-copy comparison are entries in the SQL allow-list of
[the guard test](#locked-by-a-test), and the rebuild merge is one in its C# allow-list, each with its reason.

## Every place that decides a position {#every-place-that-decides-a-position}

One rule in one place would not be enough: the receive chain stores a stream, a replay folds it, the re-sequence
stores it again, and several checks decide whether a late event needs a rewind. If two of them took different rules,
each would undo the other's order. Every one of them takes the rule in force.

Where a whole stream (or a read of some of its event types) is ordered by its origins, one implementation in each
language does it (#3132): `wh_received_stream_order`, migration 1391, in SQL, and
`ReplayEventOrder.InOriginOrderWithinTheirSlots` in C#. The SQL function returns each received event's stored version
and the version its origins' order gives it, under the rule its caller names. A property test over generated streams
(several origins and local events, positions and versions each present or missing, ids minted out of commit order and
derived ids, both rules, and a read of one event type) holds the two to the same moves.
`StreamOrderOneImplementationGuardTests` reads the latest definition of every SQL function and the C# of the runners
and drivers, and fails on any other site that decides that order inline: a neighbor inversion read with `lag` or
`lead`, a ranking by an origin's position, two positions or two ids compared, or a position and an id compared as one
row value. The sites in the table below that judge one arriving event against what is already applied, where reading
its whole stream is not affordable, are allowed by their exact text and reason
([the order](../../operations/infrastructure/resequencing-received-streams#the-order)).
{verified: ReceivedStreamResequenceSqlTests.TheOrder_InSqlAndInCSharp_AgreeOverGeneratedStreams_UnderBothRulesAsync, StreamOrderOneImplementationGuardTests.NoSqlFunction_DecidesAReceivedStreamsOrderInline_OutsideTheOneImplementationAsync, StreamOrderOneImplementationGuardTests.NoCSharpPath_OrdersAStreamByItsOrigins_OutsideTheOneImplementationAsync}

| Place | Code | Under rule 2 | Verified |
|---|---|---|---|
| The replay: a rewind, a rebuild, and a fan-out replay | `ReplayEventOrder.Order`, which deals each origin's events through `ReplayEventOrder.InOriginOrderWithinTheirSlots` | Folds by [the rule](#the-rule), read once per replay. A rewind of the stream in [the problem](#the-problem) ends with the update's value; while the store's rule is rule 1 it folds by commit sequence, as an earlier release does | {verified: ReplayEventOrderVersionFirstTests.Order_OverManyRandomStreams_EqualsTheRuleAsWrittenAsync, OriginVersionOrderRewindTests.ARewind_OfAStreamWhoseCreatingEventWasStampedAfterItsUpdate_EndsWithTheUpdatesValueAsync, OriginVersionOrderRewindTests.ARewind_WhileTheStoresRuleIsRuleOne_FoldsByCommitSequence_AsAnEarlierReleaseDoesAsync} |
| The receive chain's stored order | `_wh_emit_received_events`, migration 1201 | A received batch is versioned in the order the replay folds it | {verified: ReceiveOrderVersioningSqlTests.OneClaim_ACreatingEventStampedAfterItsUpdate_IsStoredFirst_OnceRuleTwoIsInForceAsync, ReceiveOrderVersioningSqlTests.OverManyArrangementsWithRetroactiveStamps_TheStoredOrderIsTheReplaysOrder_UnderEachRuleAsync} |
| The receive chain's straggler test | `_wh_emit_received_events`, migration 1201; confirmed through `wh_received_stream_order` since migration 1431 | The cursor's marks are a screen: with every applied event of the origin versioned, a versioned newcomer is flagged when an applied version is after its own. A flagged event is a straggler only when the one order places an event of its origin at or below the cursor's version after it ([the marks are a screen](../perspectives/rewind#origin-marks)); an unflagged receipt costs what it did | {verified: CursorOriginMarksSqlTests.TheVerdict_IsTheScreensFlagConfirmedByTheReplay_UnderEachRule_WhateverTheMarksAsync, CursorOriginMarksSqlTests.UnderRuleTwo_AnUpdateArrivingAfterItsCreatingEvent_IsNoStraggler_ThoughItsSequenceIsLowerAsync, CursorOriginMarksSqlTests.UnderRuleTwo_TheMarks_DeclareWhenTheReplayNeedsIt_AndExactlyThatWhenEveryEventIsVersionedAsync} |
| A pending event below the cursor [applied without a rewind](../perspectives/rewind#after-the-cursor-in-its-origins-order) | `_wh_follows_origin_marks`, migration 1202 | A versioned event follows when no applied version is at or after its own, and either every applied event of its origin is versioned and positioned, or its position is above every applied position and no applied unpositioned id sorts above its own. An event without a version is never judged to follow: the rewind decides ([why](#an-event-without-a-version-is-never-judged-to-follow)) | {verified: CursorOriginMarksSqlTests.TheFollowsRule_UnderRuleTwo_AgreesWithTheReplay_ForEveryPendingEventOfTheCursorsOriginAsync} |
| The received-stream re-sequence: its window and its plan | `wh_received_stream_order_window` and the plan both read `wh_received_stream_order` (migration 1391); the apply is `wh_resequence_stream_by_rule` (migration 1203) | Finds and stores a stream whose stored order differs from its version order. The window marks a stream exactly when the order would move one of its events, and the plan is those moves | {verified: ReceivedStreamResequenceSqlTests.Window_UnderRuleTwo_MarksEveryStreamThePlannerWouldMove_AndNoPureStreamInOrderAsync, ReceivedStreamResequenceSqlTests.Resequence_ACreatingEventStampedAfterItsUpdate_IsLeftByRuleOne_AndStoredFirstWithItsPerspectivesRewoundByRuleTwoAsync, ReceivedStreamOrderVersionFirstTests.OverManyRandomStreams_TheStoredOrderAfterAResequence_IsTheOrderAReplayFoldsAsync, ReceivedStreamResequenceSqlTests.TheOrder_InSqlAndInCSharp_AgreeOverGeneratedStreams_UnderBothRulesAsync, StreamOrderOneImplementationGuardTests.TheWindowAndThePlan_BothReadTheOneImplementationAsync} |
| The fan-out late-apply check | `wh_rewind_fan_out_rows_applied_late`, migration 1393 | Whether an applied fan-out follows the late one is read from `wh_received_stream_order` over the key stream's events of the fan-out's types, the read the rows' replay folds | {verified: FanOutLateApplyRewindSqlTests.UnderRuleTwo_AFanOutStampedAfterTheOneItPrecedes_IsOrderedByItsOriginVersionAsync, FanOutLateApplyRewindSqlTests.OverGeneratedKeyStreams_TheRowIsRewoundFromBeforeTheEarliestFanOutTheReplayFoldsAfterTheLateOneAsync} |
| The origin-position fill's reorder check | `ReceivedStreamOrder.FirstSlotTheFillChanges` | Whether a filled position reorders a perspective's events is judged by the rule in force: a fill that leaves the version order changes nothing | {verified: ReceivedStreamOrderVersionFirstTests.FirstSlotTheFillChanges_UnderVersionFirst_AFillThatLeavesTheVersionOrder_ChangesNothingAsync} |
| A replay's last event, for a perspective that folds only it | `LastInReplayOrder` | The event with the highest version, once every event without a version precedes a versioned one. Otherwise undecided, and the stream is folded in full | {verified: LastInReplayOrderVersionFirstTests.Last_EveryUnversionedEventPrecedesAVersionedOne_IsTheHighestVersionAsync, LastInReplayOrderVersionFirstTests.Last_AnUnversionedEventThatMayFollowTheVersionedOnes_IsNotDecided_SoTheCallerFoldsInFullAsync, LastInReplayOrderVersionFirstTests.OverManyRandomStreams_WhenItNamesAnEvent_ItIsTheOneAFullReplayFoldsLastAsync} |
| The transitional [replay-order catch-up](../perspectives/rewind#replay-order-catch-up) | `ReplayOrderCatchUp.FirstOutOfPlace` | Compares a cursor's applied order with the replay order of the rule in force | |

Where any of these places would place an event without a position by its id, a composite's child takes its
composite's place instead ([composite children](#composite-children)).

**The perspective claim is unchanged.** It orders a stream's queued work by the stream version each row carries
([claiming a stream's perspective work](version-ordering#claiming-perspective-work), migrations 922 and 923). That is
the version the receive chain stored the event at and the re-sequence keeps, so the claim follows the rule without
reading it: its query and its indexes are as they were, and it gains no read and no write.
{verified: CursorOriginMarksSqlTests.UnderRuleTwo_TheClaim_TakesTheCreatingEventBeforeItsUpdate_InTheOrderTheReceiveChainStoredThemAsync}

**What it costs.** The SQL paths read one flag, a primary-key probe of `wh_settings`, once per call. A replay reads it
once, before it starts, never per event. No read of the event store and no write is added to the receive, claim or
drain paths.

### An event without a version is never judged to follow {#an-event-without-a-version-is-never-judged-to-follow}
{verified: CursorOriginMarksSqlTests.TheFollowsRule_UnderRuleTwo_AgreesWithTheReplay_ForEveryPendingEventOfTheCursorsOriginAsync}

The rule that lets a pending event below the cursor be
[applied without a rewind](../perspectives/rewind#after-the-cursor-in-its-origins-order) answers from the cursor's
origin marks, and it answers yes only where the marks prove the replay places the event after every applied event of
its origin. Under rule 2:

| Pending event | Judged to follow when |
|---|---|
| Carries a version | No applied version is at or after its own, **and** either every applied event of its origin is versioned and positioned, or its position is above every applied position and no applied unpositioned id sorts above its own |
| Carries no version | Never |

An event without a version is placed against the origin's versioned events by all of them, applied or not. A versioned
event the cursor has not applied yet can sit between it and an applied event, and the marks hold neither. So the marks
cannot prove it follows, and the rewind decides, as it did before the rule existed
([#2933](https://github.com/whizbang-lib/whizbang/issues/2933)). The rewind is correct; it is only not always needed.

This costs little: a producer of this release always sends a version, so only history and events from a producer of
an earlier release are judged this way.

## Composite children {#composite-children}
{verified: ReplayEventOrderCompositeChildTests.Order_ACompositeChildWhoseIdSortsBelowTheCreatingEvent_IsFoldedAfterItAsync, ReplayEventOrderCompositeChildTests.Order_CompositeChildren_TakeTheCompositesPlaceAmongItsSiblings_InTheirOrdinalOrderAsync, PerspectiveRewindLoopTests.CompositeChildrenWhoseFirstIdSortsBelowCreation_AreKept_LiveThroughARewindAndThroughARebuildAsync}

Wherever the rules above place an event that carries no origin position, they place it by its id. For the children of
an ordinary composite the id is the wrong place, so a child without a position takes the top of its composite's place
instead ([#3216](https://github.com/whizbang-lib/whizbang/issues/3216), migrations 1490, 1491 and 1511 to 1513). A
producer of this release sends each child its own origin position
([each child carries its origin position](../messaging/composite-events#each-child-carries-its-origin-position),
migration 1510), so the rule here is for the children that still arrive without one: from a producer of an earlier
release, or stored before this release.

### Why a child arrives without a position {#why-a-child-arrives-without-a-position}

An ordinary [composite](../messaging/composite-events), one that carries neither ids nor positions for its children
(as a [coalesced or re-delivery bundle does](../messaging/composite-events#coalesced-child-origin-sequence)), is never
stored as an event at its origin. Before migration 1510 it went out with no origin commit sequence and no origin stream
version, and the receiver's expansion copied that to every child, so every child was received and stored with neither.
A producer of this release [sends each child's position](../messaging/composite-events#each-child-carries-its-origin-position);
a producer of an earlier release still sends none.

Each child's id is derived from the composite's
([deterministic child ids](../messaging/composite-events#deterministic-child-ids)):
`CompositeChildIdentity.ForChild(composite id, ordinal, type)` is the composite id's first 80 bits, then the child's
ordinal among its siblings, then a hash. The handling that emitted the composite often emitted the stream's other
events too, and [every event one handling emits](../dispatcher/message-cascade#every-dispatch-path-derives) carries
the handled message's first 80 bits followed by its own emission ordinal. For example, one handling that creates a
stream and emits a composite in the same pass:

| Emitted by one handling | Id | Origin position on the wire |
|---|---|---|
| The stream's creating event | The handled message's 80 bits, emission ordinal 0, hash | Commit sequence and stream version |
| An ordinary composite | The handled message's 80 bits, emission ordinal 1, hash | None |
| Its first child | The composite's 80 bits (the same), child ordinal 0, hash | None |
| Its second child | The composite's 80 bits, child ordinal 1, hash | None |
| The next event of the handling | The handled message's 80 bits, emission ordinal 2, hash | Commit sequence and stream version |

The first child and the creating event share their 80 bits and their ordinal, so only their hashes decide which id
sorts first: at random. Placed by its own id, the first child was folded before the creating event whenever its hash
sorted lower. A replay, a rewind and a rebuild folded it there, a perspective that ignores an event for a stream with no row
dropped it, and the receive chain's straggler test declared a rewind for it on every receipt.

### A child is recognized by its derived id {#a-child-is-recognized-by-its-derived-id}
{verified: CompositeChildIdentityTests.IsDerivedChild_TheIdForChildDerives_IsRecognized_AndNothingElseAsync, CompositeChildOfSqlTests.CompositeChildOf_IsTheCSharpDerivation_ForEveryOrdinalAndType_AndNullOtherwiseAsync, ReplayEventOrderCompositeChildTests.CompositeOf_NamesTheComposite_OnlyForItsDerivedChildAsync}

A receiver holds the composite's id for every child, live or stored: the child's first hop names the composite as its
cause, and the stored form keeps that hop. An event is a composite's child when its id is exactly
`ForChild(first-hop cause, ordinal, type)`, with the ordinal read back from the event's own id and the type the
event is stored as. The id's ordinal field holds 12 bits, so a child at ordinal 4095 or above carries the saturated value
and its hash cannot be recomputed without the true ordinal: such an id is the composite's child when it carries the
composite's first 80 bits (migration 1511).
{verified: CompositeChildIdentityTests.IsDerivedChild_PastTheSaturatedOrdinal_IsRecognizedByItsCompositesPrefixAsync, CompositeChildIdentityTests.IsDerivedChild_AChildDerivedBefore2266_IsNotRecognized_AndNothingStoredCanTellItFromAnEmissionAsync}

:::warning[Known limit: an emission past the 4,095th of one handling reads as a composite child]
At the saturated ordinal the first 80 bits alone decide, and an ordinary event a receptor emits shares the first 80
bits of the message it was handling, which its first hop names as its cause
([returned message lineage](../messages/cascade-context.md#returned-message-lineage)). So an ordinary event that is the
4,096th or later emission of one handling (ordinal 4095 and up) is recognized as a composite child of the handled
message. It matters only when that event is received with no origin position at all: it is then placed at the handled
message's place instead of by its own id, which can put it before lower-ordinal emissions of the same handling that
also lack a position. Counts, ids and digests are not affected. The emission at ordinal 4094 is not recognized. This is
a limit of the recognition, not a wanted behavior; closing it changes the recognition in both languages and needs a
migration.
:::

{verified: CompositeChildIdentityTests.IsDerivedChild_KnownLimit_AnOrdinaryEmissionAtTheSaturatedOrdinal_IsTakenForAChildOfItsCauseAsync}
One check does it in each language:

| Language | Check |
|---|---|
| C# | `CompositeChildIdentity.IsDerivedChild`, read from an envelope by `ReplayEventOrder.CompositeOf` |
| SQL | `_wh_composite_child_of(event id, first-hop cause, event type)`, migration 1490, which answers the composite's id or NULL |

A test holds the two to the same answer over real ids, for every ordinal and type it generates. Any other event keeps
its own id: an event the same handling emitted without a position already carries its emission ordinal, and a child
that carries a position is placed by that position.

### The rule {#composite-children-the-rule}
{verified: ReplayEventOrderCompositeChildTests.Order_CompositeChildren_TakeTheCompositesPlaceAmongItsSiblings_InTheirOrdinalOrderAsync, ReplayEventOrderCompositeChildTests.Order_AnEmissionWithoutAPosition_AndAPositionedChild_KeepTheirOwnPlacesAsync}

A composite's child that carries neither an origin commit sequence nor an origin stream version is placed at the
**top of its composite's place** wherever the order would place an event by its id: the composite's first 92 bits (its
80-bit prefix and its ordinal field), with every hash bit set (`CompositeChildIdentity.PlaceOf` in C#,
`_wh_composite_place` in SQL, migration 1511). Every event that shares the composite's prefix and ordinal sorts at or
below that place, and the next ordinal sorts above it. So the children land where the composite was emitted, after the
creating event and after anything else emitted under the same prefix and ordinal, and before whatever the handling
emitted next. Siblings share that place, and their own ids, which sort by their ordinal, break the tie among them. The
[rule in force](#the-rule) decides everything else as before.

**Why the top, not the composite's id (migration 1511).** Migration 1490 placed such a child by its composite's id.
When a receptor of the stream's creating event emits the composite (a nested cascade), the composite's id is derived
from the creating event's and shares its prefix and its ordinal (both 0 under the root), so only their hashes ordered
them and a child could still be folded before creation. At the top of the composite's place it never can. The cost of
this deterministic answer: an event that a handler of a child emitted under the same ordinal is folded before the
children, which changes an order and loses nothing; the case that loses data, a child folded before the event that
created its stream, cannot happen.
{verified: ReplayEventOrderCompositeChildTests.Order_ANestedCompositesChildren_AreFoldedAfterTheCreatingEvent_WhateverTheCompositesIdAsync, ReplayEventOrderCompositeChildTests.Order_AChildPastOrdinal4095_TakesItsCompositesPlace_BeforeTheNextEmissionAsync, CompositeChildIdentityTests.PlaceOf_IsTheCompositesPrefixAndOrdinal_WithEveryHashBitSetAsync, CompositeChildOfSqlTests.CompositePlace_IsTheCompositesIdAtTheTopOfItsOrdinal_AsInCSharpAsync, PerspectiveRewindLoopTests.NestedCompositeChildren_FromAnOlderProducer_AreKept_LiveThroughARewindAndThroughARebuildAsync, PerspectiveRewindLoopTests.NestedCompositeChildren_SentWithTheirOriginPositions_AreKept_LiveThroughARewindAndThroughARebuildAsync}

```mermaid{caption="One handling emits a stream's creating event, an ordinary composite and a later event. The children arrive without a position; placed by their own ids the first could sort before creation, placed by their composite's id they take the composite's place, in ordinal order." tests=["ReplayEventOrderCompositeChildTests.Order_ACompositeChildWhoseIdSortsBelowTheCreatingEvent_IsFoldedAfterItAsync", "ReplayEventOrderCompositeChildTests.Order_CompositeChildren_TakeTheCompositesPlaceAmongItsSiblings_InTheirOrdinalOrderAsync"]}
flowchart LR
    subgraph H["One handling at the origin: ids share its first 80 bits"]
        C["Creating event<br/>emission ordinal 0<br/>positioned"]
        K["Ordinary composite<br/>emission ordinal 1<br/>no position"]
        N["Next event<br/>emission ordinal 2<br/>positioned"]
    end
    K -. expanded at the receiver .-> X0["Child, ordinal 0<br/>no position"]
    K -. expanded at the receiver .-> X1["Child, ordinal 1<br/>no position"]
    subgraph O["The order a receiver folds"]
        O1["Creating event"] --> O2["Child, ordinal 0"] --> O3["Child, ordinal 1"] --> O4["Next event"]
    end
    X0 -->|"top of the composite's place"| O2
    X1 -->|"top of the composite's place"| O3

    style C fill:#fff3cd,stroke:#ffc107
    style N fill:#fff3cd,stroke:#ffc107
    style K fill:#f8f9fa,stroke:#6c757d
    style O fill:#d4edda,stroke:#28a745
```

The same rule holds in every place that decides a position for such a child:

| Place | Code | What changes | Verified |
|---|---|---|---|
| The replay: a rewind, a rebuild, and a fan-out replay | `ReplayEventOrder.Order` | Reads each event's composite from its first hop (`ReplayEventOrder.CompositeOf`) and places a child without a position at the top of its place (`CompositeChildIdentity.PlaceOf`) | {verified: ReplayEventOrderCompositeChildTests.Order_ACompositeChildWhoseIdSortsBelowTheCreatingEvent_IsFoldedAfterItAsync, PerspectiveRewindLoopTests.CompositeChildrenWhoseFirstIdSortsBelowCreation_AreKept_LiveThroughARewindAndThroughARebuildAsync} |
| The one order of a received stream, and so the re-sequence's window and plan and the straggler confirmation | `wh_received_stream_order`, migrations 1490 and 1511; its C# twin `ReceivedStreamOrder`, given each event's composite as `StoredStreamEvent.CompositeId` | Places a child without a position at the top of its composite's place (`_wh_composite_place`), its own id breaking the tie among siblings | {verified: CursorOriginMarksSqlTests.TheOneOrder_PlacesCompositeChildrenWhereTheCompositeWasEmitted_InTheirOrdinalOrderAsync, ReceivedStreamResequenceSqlTests.TheOrder_InSqlAndInCSharp_AgreeOverGeneratedStreams_UnderBothRulesAsync} |
| The receive chain's stored order | `_wh_emit_received_events`, migrations 1491 and 1512 | Each candidate carries the id it is placed by: the top of its composite's place for such a child, its own otherwise | {verified: CursorOriginMarksSqlTests.CompositeChildrenReceivedTogetherWithTheCreatingEvent_AreStoredAfterIt_WhateverTheirIdsAsync} |
| The receive chain's straggler test | `_wh_emit_received_events`, migrations 1491 and 1512 | The filter compares an applied event without a position as the whole of its 80-bit prefix (`_wh_prefix_floor`): every id derived beside it, its composite's and so its place, shares that prefix, so it flags whatever the place would, including a positioned newcomer that an applied child is placed after though the child's own id sorts below it. It flags more only within one prefix, and the confirmation by the one order decides | {verified: CursorOriginMarksSqlTests.CompositeChildrenReceivedAfterTheAppliedCreatingEvent_AreNoStragglers_WhateverTheirIdsAsync, CursorOriginMarksSqlTests.ACompositeChildWhoseCompositeSortsBelowAnAppliedEvent_IsDeclared_ThoughItsOwnIdSortsAboveAsync} |
| The origin position fill's plan | `wh_origin_position_fill_plan`, migration 1513 | Returns each unpositioned event's composite, so the fill's C# order places such a child by the same rule and no longer declares a rewind for filling a child's position | {verified: PerspectiveRewindLoopTests.CompositeChildrenGivenTheirPositionsByTheFill_DeclareNoRewindAsync} |
| The replay-order catch-up | `wh_replay_order_catch_up_events`, migration 1513 | Returns each unpositioned event's composite, so a stream stored in the replay's order is no longer found out of place | {verified: ReplayOrderCatchUpTests.ACompositesChildWithoutAPosition_IsPlacedByItsComposite_NotByItsOwnIdAsync, ReplayOrderCatchUpStepTests.ACompositesChildren_StoredWhereTheirCompositeWasEmitted_AreInTheReplaysOrder_WhateverTheirIdsAsync} |

The property test that holds the SQL and C# orders together generates composite children, their stored first hops
included, so [one implementation per language](#every-place-that-decides-a-position) still holds for them.

### History and the rolling deploy {#composite-children-history}

**Children stored before this release are placed the same way.** The rule reads the first hop each child stored, so
nothing is rewritten. The scheduled [re-sequence](#the-repair-is-throttled) reads the one order, so it finds each
stream the rule now moves, stores it in that order and rewinds its perspectives from the first event it moved, capped
per pass. No action is needed.

**No signature changes.** An instance of an earlier release still replays such a child by its own id (or, from 1490 to
1510, by its composite's id) until a newer instance's re-sequence moves the stream and rewinds it. Events that carry a
position are untouched. The fill plan and the catch-up append their `composite_id` column, so an instance of an earlier
release, which names the columns it reads, reads what it read before.

**The straggler filter flags a little more, never less.** It compares an applied event without a position as its whole
80-bit prefix, so it can flag a newcomer that shares the prefix (one handling's cascade) with an applied child; each flag
is confirmed by the one order. No read, write or mark is added: after migration 1510 such an applied child is one from a
producer of an earlier release or stored before this release.
{verified: CursorOriginMarksSqlTests.APositionedNewcomer_BelowAnAppliedChildsPlace_IsDeclared_ThoughTheChildsOwnIdSortsBelowItAsync, CursorOriginMarksSqlTests.ANestedCompositesChildrenReceivedAfterTheAppliedCreatingEvent_AreNoStragglers_WhateverTheCompositesIdAsync}

**What it costs.** An event that carries an origin position reads and writes exactly what it did. In the one order, an
event without one reads its body row by its key (one probe of the `wh_event_body` primary key) and hashes once. In the
receive chain, a candidate without a position hashes once and reads its stored envelope's first hop, a row the pass
already joins, and a newcomer without one reads its body row once for the straggler filter. Nothing extra is written.

### Known limits {#composite-children-known-limits}

- **Children derived before #2266 cannot be recognized.** Their hash covered a type rendering the store does not keep
  (the assembly version), and without it such a child carries nothing an ordinary emission does not, so it still sorts
  by its own id. The [origin position fill](../../resilience/stream-integrity#filling-missing-origin-positions) places
  them by correspondence with the origin's copies; see
  [composite children derived before #2266](../../resilience/stream-integrity#composite-children-derived-before-2266)
  and [legacy composite children](../../resilience/legacy-composite-children#which-kind-needs-what).
- **An event a child's own handler emitted under the same ordinal** is folded before the children, since the children
  take the top of the place. That changes an order and loses nothing.

Two limits of the first form of this rule (migrations 1490 and 1491) are gone since migration 1511:

- **A nested cascade.** A composite emitted by a receptor of the stream's creating event shares the creating event's
  prefix and ordinal, so placed by the composite's id its children could still sort before creation. At the top of the
  composite's place they follow every event that shares the prefix and ordinal, the creating event included.
- **A child past ordinal 4095** is recognized by its composite's 80-bit prefix and placed with its siblings, before the
  next emission, instead of sorting by its own id at the end of the prefix.

The transitional [replay-order catch-up](../perspectives/rewind#replay-order-catch-up) and the origin position fill now
read each child's composite too (migration 1513), so they place it by the same rule.

## The rule version and the rolling deploy {#the-rule-version}
{verified: StreamOrderGateSqlTests.Gate_AFreshService_OpensOnlyOnceThisInstanceHasRegisteredWithItsMarkerAsync, StreamOrderGateSqlTests.Gate_StaysClosedWhileALiveInstanceLacksTheMarker_AndOpensOnceItIsGoneOrStaleAsync, StreamOrderGateSqlTests.Gate_OnceOpen_StaysOpen_AndNamesHowManyLiveInstancesOfAnEarlierReleaseRemainAsync, StreamOrderGateSqlTests.Rule_IsOneUntilTheGateOpens_AndTwoAfterAsync, StreamOrderGateSqlTests.TheRuleSource_ReadsRuleOneUntilTheGateOpens_ThenRuleTwo_AndStopsAskingAsync, HeartbeatRequestStoredFormLevelTests.StreamOrderLevel_IsOne_TheLevelThatOrdersByOriginStreamVersionAsync}

A service's instances share one store. An instance of an earlier release folds and re-sequences by rule 1, and it
cannot be told otherwise. If the instances of this release took rule 2 beside it, one stream would be stored in two
orders, each instance rewinding the other's. So **rule 2 takes effect only once every live instance of the service has
reached it**, and until then every instance and every SQL path keeps rule 1.

The mechanism is the heartbeat marker that the
[trim gate](../../data/event-store#trim-gate), the [packing gate](../../data/event-store#packing-gate) and the
[read contract window](../perspectives/read-contract#the-rolling-deploy) use:

1. **The marker.** Each heartbeat of this release writes `stream_order_level` 1 in the instance's registry metadata
   (`HeartbeatRequest.STREAM_ORDER_LEVEL`). A release before it writes none.
2. **The gate.** The `stream-order-gate` [maintenance step](../workers/maintenance-steps) (`StreamOrderGateStep`,
   registered by both Postgres drivers) calls `wh_open_stream_order_gate()` each cycle. It latches `wh_settings`
   `stream_order_rule` = `2` once at least one instance is [live](../workers/instance-liveness#liveness-rule) and every
   live instance records level 1 or higher (migration 1200).
3. **One-way.** Nothing in a running fleet clears the latch. Only rolling the schema back does
   ([below](#rolling-the-image-back-after-the-switch)).
4. **The switch.** Every SQL path that decides a position reads `_wh_stream_order_version_first()`. An instance reads
   it once per replay through `IStreamOrderRuleSource` (`PostgresStreamOrderRuleSource`): it asks the store before each
   replay until it has read rule 2, and never again. Every instance therefore switches at the latch without a restart,
   the ones that do not run the maintenance cycle included.

Code that calls an ordering API (`ReplayEventOrder.Order`, `ReceivedStreamOrder.FirstSlotTheFillChanges`,
`RebuildRowRouting.Merge`) passes the rule, and reads it with one helper, `StreamOrderRules.InForceAsync(IServiceProvider, CancellationToken)`: the
answer of the host's `IStreamOrderRuleSource`, or rule 2 for a host that registers none.

```mermaid{caption="A rolling deploy: the gate stays closed while an instance of an earlier release is live, latches rule 2 once none is, and each instance reads the latch before its next replay." tests=["StreamOrderGateSqlTests.Gate_StaysClosedWhileALiveInstanceLacksTheMarker_AndOpensOnceItIsGoneOrStaleAsync", "StreamOrderGateSqlTests.TheRuleSource_ReadsRuleOneUntilTheGateOpens_ThenRuleTwo_AndStopsAskingAsync"]}
sequenceDiagram
    participant E as Instance of an earlier release
    participant N as Instance of this release
    participant S as The service's store
    E->>S: heartbeat, no marker
    N->>S: heartbeat, stream_order_level 1
    N->>S: wh_open_stream_order_gate()
    S-->>N: closed (1 of 2 live instances order streams by origin stream version)
    Note over E,S: Rule 1 everywhere. The earlier instance is replaced, or its heartbeat goes stale.
    N->>S: wh_open_stream_order_gate()
    S-->>N: opened, stream_order_rule = 2 is latched
    Note over N,S: Rule 2 in every SQL path from this commit on.
    N->>S: the rule in force, before the next replay
    S-->>N: rule 2, and this instance never asks again
```

| Gate status | Meaning | Logged at |
|---|---|---|
| `closed (n of m live instances order streams by origin stream version)` | An instance of an earlier release is live, or none is live yet. Rule 1 is in force | Debug |
| `opened` | This call latched rule 2 | Information |
| `open` | Rule 2 is in force and every live instance has reached it | Debug |
| `open (n live instance(s) of an earlier release still order by commit sequence)` | An instance of an earlier release started after the switch. It folds by rule 1 until it is replaced | Warning, each cycle |

**A host with no such driver takes rule 2.** A store that is not shared by a fleet (an in-memory store, a test host)
has no earlier release to agree with, so every replay there folds by rule 2.
{verified: StreamOrderRuleSourceTests.AHostWithNoRuleSource_TakesTheAcceptedRule_AndOneWithASourceTakesItsAnswerAsync}

**An earlier release that starts after the switch stands down** ([below](#rolling-the-image-back-after-the-switch)).
One served anyway, with the [incompatibility override](../../operations/startup/rolling-upgrades#the-incompatibility-override),
**cannot store a stream back.** This release applies a plan with
`wh_resequence_stream_by_rule`, which takes the rule its caller planned by. `wh_resequence_stream`, the function an
earlier release calls, keeps its argument list and applies the plan as one made by rule 1. A plan made by another rule
than the one in force is not applied: the outcome is `rule_changed` and nothing is written.
A mixed-version pair therefore stores one order. Such an instance still replays by rule 1, so a rewind or rebuild it
runs can fold a stream in another order than the store holds; the gate's Warning names how many there are, and they
are to be replaced.
{verified: ReceivedStreamResequenceSqlTests.Apply_APlanMadeByAnotherRuleThanTheOneInForce_ChangesNothing_SoAMixedFleetStoresOneOrderAsync, ReceivedStreamResequenceSqlTests.Apply_AnEarlierReleasesCall_WhichNamesNoRule_IsAppliedOnlyWhileRuleOneIsInForceAsync}

To read the rule in force:

```sql{title="The stream order rule in force" description="Answers 1 while an instance of an earlier release is live, and 2 once the gate has latched" category="Operations" difficulty="BEGINNER" tags=["Event store", "Stream order", "Diagnostics"] tests=["StreamOrderGateSqlTests.Rule_IsOneUntilTheGateOpens_AndTwoAfterAsync"]}
SELECT wh_stream_order_rule();
```

## Rolling the image back after the switch {#rolling-the-image-back-after-the-switch}
{verified: StreamOrderGateSqlTests.Gate_ClosedWhileAReleaseBeforeItIsLive_RecordsNothing_SoARollingDeployIsAsItWasAsync, StreamOrderGateSqlTests.Gate_Opening_RecordsTheSwitchAsAChangeOfTheReleaseThatApplied1200_Lossy_WhoseReverseScriptClearsItAsync, StreamOrderGateSqlTests.AfterTheSwitch_TheReleaseBeforeIt_StandsDown_NamingItself_TheReleaseThatSwitched_When_AndTheWaysOutAsync, StreamOrderGateSqlTests.AfterTheSwitch_WithItsLossyRollbackAllowed_TheReleaseBeforeIt_Rolls1207To1200Back_ClearsTheSwitch_AndServesAsync, StreamOrderGateSqlTests.Record_WithNoLedger_OrNo1200InIt_RecordsNothing_AndTheSwitchStillOpensAsync, ReceivedStreamResequenceSqlTests.AfterTheSwitchIsRolledBack_TheReleaseBeforeIt_StoresAStreamOrderedByRuleTwo_BackInItsOwnOrderAsync}

**After the switch, an image rollback needs the schema rolled back first.** A release before rule 2 folds and stores by
rule 1, and it cannot be told otherwise. Started after the switch, for example when the image is rolled back or a late
replica comes up on the old tag, it would store streams in a different order from the instances on rule 2. So it does not
serve. It stands down at startup through the [rollback gate](../../operations/startup/rolling-upgrades#the-rollback-gate)
that every release already has, like any other schema a newer version changed.

The call that latches the switch also records it in the migration ledger, in the same transaction (migration 1207,
`_wh_record_stream_order_switch`). The record is one row of `wh_schema_migrations`:

- **applied by the release that applied migration 1200**, so the gate names that release, the one to deploy;
- **lossy**, so the release before it stands down unless the operator allows a lossy rollback of the W! migrations;
- **with a reverse script that clears the switch**;
- **named with what to do**, because that name is what the earlier release prints:
  `0000_stream order switched to rule 2 at <UTC time>: deploy the release that switched it or newer, or start this image
  once with Whizbang:Startup:Platform:AllowLossyRollback=true`. The `0000_` prefix sorts it before every other change
  the gate names, so it is never left out.

Nothing is recorded before the switch opens, so a rolling deploy works as it did before: the gate stays closed while an
instance of the earlier release is live.

What the release before the switch logs when it stands down (its own versions first, then the switch and the release
that applied it):

```text{title="A release before the switch stands down" description="The Assess reason of an instance of a release before rule 2, started after the switch" category="Operations" difficulty="INTERMEDIATE" tags=["Event store", "Stream order", "Rollback", "Startup"] tests=["StreamOrderGateSqlTests.AfterTheSwitch_TheReleaseBeforeIt_StandsDown_NamingItself_TheReleaseThatSwitched_When_AndTheWaysOutAsync"]}
W! migrations: since this instance's version (library 1.4.0, application 7.2.0), 9 schema change(s) were applied by a
newer version that this version did not make, and reversing 3 would discard data the newer version wrote: 0000_stream
order switched to rule 2 at 2026-12-10 15:04Z: deploy the release that switched it or newer, or start this image once
with Whizbang:Startup:Platform:AllowLossyRollback=true (applied by library 1.5.0, application 7.3.0), ...
```

The instance stands down and exits as a [stand-down](../../operations/startup/rolling-upgrades#standing-down) does. There are two
ways out:

1. **Deploy the release that switched, or a newer one.** Nothing is rolled back, and rule 2 stays in force.
2. **Roll the schema back with the earlier release.** Start its image once with
   `Whizbang:Startup:Platform:AllowLossyRollback=true` (`Whizbang__Startup__Platform__AllowLossyRollback=true`). Its
   [rollback](../../operations/startup/rolling-upgrades#rolling-back) runs the reverse scripts the newer release stored
   in the ledger, newest first: 1207 to 1200, then the switch's own row, which clears the switch. Every path then reads
   rule 1, and the instance serves. Its own [re-sequence](../../operations/infrastructure/resequencing-received-streams)
   then stores each stream that rule 2 had reordered back in commit sequence order, its rule, and rewinds that stream's
   perspectives. Turn the key off afterwards.

```bash{title="Roll the schema back with the release before the switch" description="One start of the earlier image with the platform's lossy rollback allowed" category="Operations" difficulty="INTERMEDIATE" tags=["Event store", "Stream order", "Rollback", "Configuration"] tests=["StreamOrderGateSqlTests.AfterTheSwitch_WithItsLossyRollbackAllowed_TheReleaseBeforeIt_Rolls1207To1200Back_ClearsTheSwitch_AndServesAsync", "ReceivedStreamResequenceSqlTests.AfterTheSwitchIsRolledBack_TheReleaseBeforeIt_StoresAStreamOrderedByRuleTwo_BackInItsOwnOrderAsync"]}
# One instance of the earlier image, with the W! migrations' lossy rollback allowed:
Whizbang__Startup__Platform__AllowLossyRollback=true
# Once it has rolled the schema back and serves, remove the setting.
```

Rolling back discards what rule 2 wrote: the origin stream versions that the [version walk](#history-is-given-its-versions)
filled stay on the events, but the walk itself is dropped, and the store's order goes back to rule 1. Deploying this
release again later opens the switch again once every live instance has reached it.

## History is given its versions {#history-is-given-its-versions}
{verified: OriginPositionFillSqlTests.Answer_CarriesTheVersionTheOriginAppendedTheEventAt_ForAnEventItWroteAndHoldsAsync, OriginPositionFillSqlTests.Ask_NamesTheReceivedEventsThatHoldASequenceAndNoVersion_InTheOriginsOrder_AndAdvancesPastWhatItReadAsync, OriginPositionFillSqlTests.Ask_WhileRuleOneIsInForce_AsksNothingAsync, OriginPositionFillSqlTests.Fill_WritesTheAnsweredVersion_OnlyWhereTheEventIsHeldFromThatOriginAndHoldsNoneAsync, OriginPositionFillSqlTests.Fill_DeclaresNoRewind_TheResequenceDoesAsync, OriginPositionFillSqlTests.Step_AsksForStreamVersions_WithinItsOwnBudget_AndTheAnswerFillsThemAsync, OriginPositionFillSqlTests.AnAnswerFromAnOriginOfAnEarlierRelease_SetsTheWalkBack_AndWaits_SoItsHistoryIsAskedAgainAsync, ReceivedStreamResequenceSqlTests.Guard_VersionsFilledBetweenPasses_AreNewEvidence_SoTheStreamIsNotHeld_AndReachesItsVersionOrderAsync, ConvergencePartialOriginVersionsTests.AStreamWhoseVersionsArriveInBatches_OutOfCommitOrder_ReachesItsVersionOrder_WithNoStreamHeldAsync}

Rule 2 orders two events by their versions only when both carry one. Every event has traveled with its origin stream
version since [#2800](https://github.com/whizbang-lib/whizbang/issues/2800). Events received before that hold none,
and they are the ones whose commit sequences can be inverted. So that history has to be given its versions before the
rule can repair it, and only the origin knows them.

The [origin-position fill](../../resilience/stream-integrity#filling-missing-origin-positions) already asks each
origin for the commit sequences this service lacks. Once rule 2 is in force it also asks for stream versions
(migration 1204):

1. **The ask.** `wh_origin_version_ask` takes one origin's next received events that hold a commit sequence and no
   version, in the order of the origin's commit sequence, after that origin's position in `wh_origin_version_walk`. The
   origin asked longest ago is served first.
2. **The answer.** The origin answers the version it appended each event at (`OriginPosition.StreamVersion`, from
   `wh_origin_positions_of.stream_version`), for an event it wrote and still holds in its store or its database
   archive, and says that it answers versions (`OriginPositionsAnswer.AnswersStreamVersions`). An origin of an earlier
   release answers positions only and does not say so.
3. **The fill.** `wh_fill_origin_stream_versions` writes each answered version on the event it names, where the event
   is held from that origin and holds none. It never overwrites a version, and it writes nothing while rule 1 is in
   force.
4. **No rewind here.** The fill declares none. The [re-sequence](#the-repair-is-throttled) finds each stream whose
   order the new versions change. A stream whose history spans several batches gains its versions over several passes
   and can be moved after each; the re-sequence's
   [convergence guard](../../operations/infrastructure/resequencing-received-streams#a-stream-that-keeps-coming-back)
   counts a filled version as new evidence, as it counts a new received event, so such a stream is never held for it
   and ends in its version order (migration 1570, #3250).

The requests have **a budget of their own**: `Whizbang:StreamIntegrity:OriginPositionFill:StreamVersionBatchesPerCycle`
(default 10) requests per maintenance cycle, each naming up to `BatchSize` events and reading up to
`MaxRowsReadPerBatch` rows. A backlog of missing positions never starves them, and they never spend its requests. Zero
or less asks for none. The answer to a position request carries the versions of the events it positions too, so an
event received without either is given both by one answer.

### Either service can be upgraded first {#either-service-can-be-upgraded-first}
{verified: OriginPositionFillSqlTests.AnAnswerFromAnOriginOfAnEarlierRelease_SetsTheWalkBack_AndWaits_SoItsHistoryIsAskedAgainAsync}

A service can reach rule 2 while one of its origins still runs an earlier release. That origin answers a version ask
with positions and no versions, and its answer does not carry `AnswersStreamVersions`. The asker then keeps the
history for later instead of passing it (`wh_origin_version_ask_again`, `OriginPositionStore.AskVersionsAgainAsync`):

- The origin's walk is **set back** to the first event the answer named that is still held with a commit sequence and
  no version.
- The walk is **held** until now plus `Whizbang:StreamIntegrity:OriginPositionFill:LapPause` (default 30 minutes), kept
  in `wh_origin_version_walk.next_ask_at`. The origin is not asked before then.
- One line at Information says so: `'{name}' ({id}) runs a release that answers no origin stream versions (#2994): its
  received history is asked for them again from {time}, and is ordered by commit sequence until it answers`.

So the same history is asked again at the lap pause until the origin is upgraded, and then it is filled. Until then
those events hold no version and are ordered by commit sequence, as before. No order of upgrade is required between a
service and its origins.

```mermaid{caption="An origin of an earlier release answers no stream versions, so the asker sets that origin's walk back and waits the lap pause; once the origin is upgraded, the same history is asked again and filled." tests=["OriginPositionFillSqlTests.AnAnswerFromAnOriginOfAnEarlierRelease_SetsTheWalkBack_AndWaits_SoItsHistoryIsAskedAgainAsync"]}
sequenceDiagram
    participant C as Consumer, rule 2 in force
    participant O as Origin
    C->>O: RequestOriginPositions for events with a sequence and no version
    O-->>C: positions only, an earlier release
    C->>C: wh_origin_version_ask_again, walk set back, next_ask_at = now + LapPause
    Note over C,O: Not asked before next_ask_at. The events stay ordered by commit sequence.
    Note over O: The origin is upgraded.
    C->>O: the same events, asked again
    O-->>C: positions with stream versions, AnswersStreamVersions
    C->>C: wh_fill_origin_stream_versions, the walk moves on
```

**An origin of this release that answers an event without a version no longer holds it**: it keeps the event only as a
position. That event is not asked about again, and the walk moves on. The walk follows the origin's lane as it grows and
never starts over on its own. An operator who wants one origin's history asked again sets its position back:

```sql{title="Ask an origin for its stream versions again" description="Sets one origin's walk back to its start, so its received events without a version are asked about once more" category="Operations" difficulty="INTERMEDIATE" tags=["Event store", "Stream order", "Origin position fill"]}
UPDATE wh_origin_version_walk SET after_sequence = 0 WHERE origin_service_id = '<origin service id>';
```

## The repair is throttled {#the-repair-is-throttled}
{verified: ReceivedStreamResequenceSqlTests.Resequence_ADeclaringRun_StopsAtItsCapOnRewinds_AndResumesThereAsync, ReceivedStreamResequenceSqlTests.DryRun_CountsTheRewindsItWouldDeclare_WhateverTheCap_AndChangesNothingAsync, ReceivedStreamResequenceStepTests.ADeclareMode_PassesTheCapOnRewinds_AndResumesWhereItStoppedAsync, ReceivedStreamResequenceStepTests.ADryRunMode_AsksForADryRun_AndCountsWhatItWouldDeclareAsync, ReceivedStreamResequenceStepTests.TheDefaults_DeclareTheRewinds_CappedPerPassAsync}

Once history holds its versions, many streams can turn out to be stored out of their version order at once, and
re-sequencing a stream rewinds every perspective that reads it. The scheduled
[received-stream re-sequence](../../operations/infrastructure/resequencing-received-streams#on-a-schedule)
(`Whizbang:ReceivedStreamResequence`, on by default) does the repair, a bounded amount per pass:

```mermaid{caption="From the latch to a repaired read model: the fill gives received history its versions, the scheduled re-sequence stores each stream they reorder, and the rewinds it declares are capped per pass." tests=["OriginPositionFillSqlTests.Fill_DeclaresNoRewind_TheResequenceDoesAsync", "ReceivedStreamResequenceSqlTests.Resequence_ADeclaringRun_StopsAtItsCapOnRewinds_AndResumesThereAsync"]}
flowchart LR
    G["Gate latches rule 2"] --> A["Fill asks each origin<br/>for stream versions"]
    A --> F["Versions written where<br/>an event holds none"]
    F --> W["Re-sequence window marks streams<br/>out of their version order"]
    W --> M{"Mode"}
    M -- DryRun --> D["Count and log,<br/>write nothing"]
    M -- Declare --> C{"Would this stream pass<br/>MaxRewindsPerPass?"}
    C -- no --> R["Store the stream, rewind its<br/>perspectives from the first<br/>event it moved"]
    C -- yes --> N["Stop here and resume<br/>at this stream next pass"]
    R --> C
```

- **`Whizbang:ReceivedStreamResequence:Mode`**: `Declare` (the default) stores each stream and declares its rewinds,
  capped. `DryRun` counts and logs what it would store and rewind, and writes nothing.
- **`Whizbang:ReceivedStreamResequence:MaxRewindsPerPass`** (default 100): the most perspective rewinds one maintenance
  pass declares. The walk stops at the stream that would pass it and resumes there on the next pass. The first stream
  of a pass is always taken whole, so a stream read by more perspectives than the cap cannot stop the walk for good.
  A pass that stopped at its cap continues on the next maintenance cycle, without waiting the lap interval. Zero or
  less declares none, and the walk waits.

A rewound perspective keeps its snapshots below the first event the re-sequence moved and replays from that event, in
version order
([a re-sequence rewinds from the first event it moved](../perspectives/rewind#a-re-sequence-rewinds-from-the-start)).

## What an operator sees {#what-an-operator-sees}

Nothing has to be configured, and a service and its origins can be upgraded in either order. The gate opens by itself
once the rolling deploy has finished, the fill and the re-sequence run in the maintenance cycle, and the defaults
repair.

**To count before repairing**, set `Whizbang:ReceivedStreamResequence:Mode` to `DryRun` before deploying. Each pass
then logs and counts the streams it would store and the rewinds it would declare. Setting the mode back to `Declare`
repairs on the next lap.

```json{title="Dry-run the re-sequence first" description="Count and log the streams the rule would reorder and the rewinds a repair would declare, without writing anything" category="Configuration" difficulty="BEGINNER" tags=["Operations","Configuration","Ordering"] tests=["ReceivedStreamResequenceStepTests.TheTurnkeyPipeline_BindsTheOptionsFromConfiguration_AndValidatesThemAsync","ReceivedStreamResequenceStepTests.ADryRunMode_AsksForADryRun_AndCountsWhatItWouldDeclareAsync"]}
{
  "Whizbang": {
    "ReceivedStreamResequence": {
      "Mode": "DryRun",
      "MaxRewindsPerPass": 100
    }
  }
}
```

| Key | Default | Meaning |
|---|---|---|
| `Whizbang:ReceivedStreamResequence:Mode` | `Declare` | `Declare` stores each out-of-order stream and declares its rewinds, capped per pass. `DryRun` counts and logs, and writes nothing |
| `Whizbang:ReceivedStreamResequence:MaxRewindsPerPass` | `100` | The most perspective rewinds one maintenance pass declares in `Declare` mode. Zero or less declares none |
| `Whizbang:StreamIntegrity:OriginPositionFill:StreamVersionBatchesPerCycle` | `10` | The requests one maintenance cycle sends for origin stream versions. Zero or less asks for none |

{verified: ReceivedStreamResequenceStepTests.TheDefaults_DeclareTheRewinds_CappedPerPassAsync, ReceivedStreamResequenceStepTests.TheTurnkeyPipeline_BindsTheOptionsFromConfiguration_AndValidatesThemAsync, OriginPositionFillOptionsTests.OriginPositionFill_IsOnByDefault_WithTheDocumentedBoundsAsync, OriginPositionFillOptionsTests.OriginPositionFill_BindsFromItsSectionAsync}

`Whizbang:StreamIntegrity:OriginPositionFill:LapPause` (default `00:30:00`), an existing key, is also how long an
origin of an earlier release waits before its history is asked for versions again.

| What to look at | Where |
|---|---|
| The rule in force | `SELECT wh_stream_order_rule();` answers 1 or 2 |
| The gate | The `stream-order-gate` step logs `opened` once at Information, and a Warning each cycle while an instance of an earlier release is live after the switch |
| How far each origin's history has been asked, and whether an origin is waiting to be asked again | `SELECT origin_service_id, after_sequence, asked, filled, next_ask_at, updated_at FROM wh_origin_version_walk;` |
| Versions asked for | Counter `whizbang.stream_integrity.origin_stream_versions_requested`, tagged by `origin`. Log: `Asked origin '{name}' ({id}) for the stream versions of {n} received event(s) stored without one (#2994)` |
| Versions filled | Counter `whizbang.stream_integrity.origin_stream_versions_filled`, tagged by `origin`. Log: `Gave {n} received event(s) the origin stream version '{name}' ({id}) answered (#2994). The received-stream re-sequence stores each stream whose order they change and rewinds its perspectives` |
| An origin that cannot answer versions yet | Log at Information: `'{name}' ({id}) runs a release that answers no origin stream versions (#2994): its received history is asked for them again from {time}, and is ordered by commit sequence until it answers` |
| Streams found out of order | Counter `whizbang.perspective.received_stream_resequence.out_of_order`, tagged `mode` = `declare` or `dry_run` |
| Rewinds declared | Counter `whizbang.perspective.received_stream_resequence.declared` |
| A pass that found streams out of order, under its cap | Log at Information: `Received stream re-sequence ({Mode}): {n} stream(s) out of their origins' order, {n} perspective rewind(s), under the cap. A dry run stores and declares nothing: set Whizbang:ReceivedStreamResequence:Mode to Declare (the default) to store them and rewind their perspectives (#2994)` |
| A pass that stopped at its cap | Log at Information: `Received stream re-sequence ({Mode}): {n} stream(s) out of their origins' order, {n} perspective rewind(s); stopped at the cap of {N} rewind(s) a pass (Whizbang:ReceivedStreamResequence:MaxRewindsPerPass) and resumes there on the next pass (#2994)` |

History has been asked once `origin_stream_versions_requested` stops rising and no origin's `next_ask_at` is still
ahead: an event received since arrives with its version, so the walk reads past it and asks nothing. The repair is
done when a whole lap of the re-sequence then finds no stream out of order.

## Locked by a test {#locked-by-a-test}
{verified: OriginVersionBeforeSequenceGuardTests.NoFunction_OrdersByAnOriginsCommitSequence_AheadOfAKnownOriginStreamVersion_InItsLatestDefinitionAsync, OriginVersionBeforeSequenceGuardTests.EveryFunctionThatDecidesAPositionByTheRuleInForce_ReadsTheSwitchAsync, OriginVersionBeforeSequenceGuardTests.NoRunnerOrDriver_OrdersAStreamByAnOriginsCommitSequence_OutsideTheRuleAsync}

A new function, or a definition copied forward into a later migration, could bring the earlier rule back without
anyone choosing to. `OriginVersionBeforeSequenceGuardTests` reads the latest definition of every function in the
migrations, and the C# that orders a stream, and fails on three things:

| It fails | Why |
|---|---|
| A function whose latest definition orders by an origin commit sequence ahead of a known origin stream version | That is rule 1, written again |
| A sort or comparison in C# keyed on an origin commit sequence, outside the places the rule puts one | The runners and the drivers order a stream only through the rule |
| A position-deciding function that does not read the switch | It would decide by one rule for good, whatever the fleet has reached |

The SQL is found by what it does, so a new function is covered without being listed. A site that is sequence-first on
purpose is allowed only by its function and its reason ([what is not changed](#what-is-not-changed)), and an allowance
that no longer matches anything fails too, so the list cannot go stale.

Each choice on this page has its own test:

| Choice | Why | Locked by |
|---|---|---|
| Two versioned events are ordered by their versions | The version is the order the origin wrote its stream in. A commit sequence stamped before migration 197 can be inverted within a stream | `ReplayEventOrderVersionFirstTests.Order_ACreatingEventStampedAfterItsUpdate_ReplaysFirst_ByItsOriginVersionAsync` |
| The commit sequence still places an event without a version | History received before versions traveled holds none, and a stream with no versions must order exactly as it did | `ReplayEventOrderVersionFirstTests.Order_AStreamWhoseEventsCarryNoOriginVersions_StillOrdersByTheOriginsSequenceAsync`, `ReplayEventOrderVersionFirstTests.Order_AMixedStream_VersionedEventsInVersionOrder_TheOthersPlacedAmongThemByTheirSequenceAsync` |
| The store, the re-sequence and the replay share one order | Two orders for one stream would each rewind the other | `ReceiveOrderVersioningSqlTests.OverManyArrangementsWithRetroactiveStamps_TheStoredOrderIsTheReplaysOrder_UnderEachRuleAsync`, `ReceivedStreamOrderVersionFirstTests.OverManyRandomStreams_TheStoredOrderAfterAResequence_IsTheOrderAReplayFoldsAsync` |
| A stream's order by its origins has one implementation per language, and nothing else decides it inline | A second implementation drifts: the re-sequence window once marked, on every pass, streams its plan never moved | `ReceivedStreamResequenceSqlTests.TheOrder_InSqlAndInCSharp_AgreeOverGeneratedStreams_UnderBothRulesAsync`, `StreamOrderOneImplementationGuardTests.NoSqlFunction_DecidesAReceivedStreamsOrderInline_OutsideTheOneImplementationAsync`, `StreamOrderOneImplementationGuardTests.NoCSharpPath_OrdersAStreamByItsOrigins_OutsideTheOneImplementationAsync` |
| The rule in force is the highest every live instance has reached, latched one-way | The instances share a store, and an earlier release cannot be told the new rule | `StreamOrderGateSqlTests.Gate_StaysClosedWhileALiveInstanceLacksTheMarker_AndOpensOnceItIsGoneOrStaleAsync`, `StreamOrderGateSqlTests.Gate_OnceOpen_StaysOpen_AndNamesHowManyLiveInstancesOfAnEarlierReleaseRemainAsync` |
| Opening the switch records it in the migration ledger as a lossy change of the release that applied 1200, named with what to do | A release before rule 2 started after the switch stands down through the gate it already has, and its message tells the operator to deploy that release or roll back with `Whizbang:Startup:Platform:AllowLossyRollback=true` (owner decision on #2994) | `StreamOrderGateSqlTests.Gate_Opening_RecordsTheSwitchAsAChangeOfTheReleaseThatApplied1200_Lossy_WhoseReverseScriptClearsItAsync`, `StreamOrderGateSqlTests.AfterTheSwitch_TheReleaseBeforeIt_StandsDown_NamingItself_TheReleaseThatSwitched_When_AndTheWaysOutAsync`, `StreamOrderGateSqlTests.AfterTheSwitch_WithItsLossyRollbackAllowed_TheReleaseBeforeIt_Rolls1207To1200Back_ClearsTheSwitch_AndServesAsync` |
| A re-sequence plan names the rule it was made by | An earlier release that starts after the switch cannot store a stream back in rule 1's order | `ReceivedStreamResequenceSqlTests.Apply_APlanMadeByAnotherRuleThanTheOneInForce_ChangesNothing_SoAMixedFleetStoresOneOrderAsync` |
| History is asked for its versions, on a budget of its own | Only the origin knows them, and asking must not starve the fill of missing positions | `OriginPositionFillSqlTests.Step_AsksForStreamVersions_WithinItsOwnBudget_AndTheAnswerFillsThemAsync` |
| An origin of an earlier release is asked again later, not passed | Either service can be upgraded first, and no operator step is needed once the origin is upgraded | `OriginPositionFillSqlTests.AnAnswerFromAnOriginOfAnEarlierRelease_SetsTheWalkBack_AndWaits_SoItsHistoryIsAskedAgainAsync` |
| An event without a version is never judged to follow the cursor under rule 2 | The cursor's marks cannot prove it: a versioned event not applied yet can sit between it and an applied event. The rewind decides | `CursorOriginMarksSqlTests.TheFollowsRule_UnderRuleTwo_AgreesWithTheReplay_ForEveryPendingEventOfTheCursorsOriginAsync` |
| The fill declares no rewind; the re-sequence does, capped per pass | One place stores and rewinds, so one cap bounds the load on the workers | `OriginPositionFillSqlTests.Fill_DeclaresNoRewind_TheResequenceDoesAsync`, `ReceivedStreamResequenceSqlTests.Resequence_ADeclaringRun_StopsAtItsCapOnRewinds_AndResumesThereAsync` |
| A composite's child without a position takes its composite's place, its own id breaking the tie among siblings | An ordinary composite carries no position, and a child's own id ties with the stream's creating event on its ordinal, so it sorted before creation at random | `ReplayEventOrderCompositeChildTests.Order_ACompositeChildWhoseIdSortsBelowTheCreatingEvent_IsFoldedAfterItAsync`, `CursorOriginMarksSqlTests.TheOneOrder_PlacesCompositeChildrenWhereTheCompositeWasEmitted_InTheirOrdinalOrderAsync`, `CursorOriginMarksSqlTests.CompositeChildrenReceivedTogetherWithTheCreatingEvent_AreStoredAfterIt_WhateverTheirIdsAsync` |
| A child is recognized only by its derived id, one check in each language | Any other event without a position already sorts by its own emission ordinal, and the replay, the one order and the receive chain must recognize the same children | `CompositeChildOfSqlTests.CompositeChildOf_IsTheCSharpDerivation_ForEveryOrdinalAndType_AndNullOtherwiseAsync`, `ReplayEventOrderCompositeChildTests.Order_AnEmissionWithoutAPosition_AndAPositionedChild_KeepTheirOwnPlacesAsync` |

## Related

- [Stream version ordering](version-ordering): the positions a stream is ordered by, and
  [the precedence](version-ordering#the-precedence) between them
- [Re-sequencing received streams](../../operations/infrastructure/resequencing-received-streams): the repair, its
  schedule, its cap and its dry run
- [Filling missing origin positions](../../resilience/stream-integrity#filling-missing-origin-positions): the exchange
  that also carries stream versions
- [Perspective rewind: replay ordering](../perspectives/rewind#replay-ordering) and
  [after the cursor in its origin's order](../perspectives/rewind#after-the-cursor-in-its-origins-order)
- [Rolling upgrades: stored forms a newer release writes](../../operations/startup/rolling-upgrades#stored-forms-a-newer-release-writes):
  the other gates that wait for the fleet
- [Composite events: deterministic child ids](../messaging/composite-events#deterministic-child-ids): how a child's id
  is derived from its composite's
- [Migrations](../../operations/infrastructure/migrations): migrations 1200 to 1205, 1490 and 1491

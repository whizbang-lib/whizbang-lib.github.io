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
  replayed a bounded number per pass.
tags: 'event-store, stream-order, origin-stream-version, commit-sequence, StreamOrderRule, rolling-deploy, re-sequence, rewind, design-choice'
codeReferences:
  - src/Whizbang.Core/Perspectives/StreamOrderRule.cs
  - src/Whizbang.Core/Perspectives/ReplayEventOrder.cs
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
  - src/Whizbang.Data.Postgres/Migrations/197_CommitSequenceInsertionOrder.sql
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReplayEventOrderVersionFirstTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReceivedStreamOrderVersionFirstTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/LastInReplayOrderVersionFirstTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/StreamOrderRuleSourceTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/HeartbeatRequestStoredFormLevelTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ReceivedStreamResequenceStepTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamOrderGateSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceiveOrderVersioningSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CursorOriginMarksSqlTests.VersionFirst.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.VersionFirst.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OriginPositionFillSqlTests.StreamVersions.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/FanOutLateApplyRewindSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/OriginVersionBeforeSequenceGuardTests.cs
---

# Origin version order

A received event carries two positions from the service that wrote it: the **origin stream version** it was appended
at, and the **origin commit sequence** the origin's stamper gave it after the commit. Within one origin's stream, two
events that both carry a version are ordered by that version. The commit sequence decides only when either event lacks
a version, and the event id stays the last tie-break
([#2994](https://github.com/whizbang-lib/whizbang/issues/2994)).

This page is the design record for that rule: why it replaced the earlier one, every place that applies it, how a
service's instances agree on it during a rolling deploy, how history received before versions travelled is given its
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

| Place | Code | Under rule 2 | Verified |
|---|---|---|---|
| The replay: a rewind, a rebuild, and a fan-out replay | `ReplayEventOrder.Order` | Folds by [the rule](#the-rule), read once per replay | {verified: ReplayEventOrderVersionFirstTests.Order_OverManyRandomStreams_EqualsTheRuleAsWrittenAsync} |
| The receive chain's stored order | `_wh_emit_received_events`, migration 1201 | A received batch is versioned in the order the replay folds it | {verified: ReceiveOrderVersioningSqlTests.OneClaim_ACreatingEventStampedAfterItsUpdate_IsStoredFirst_OnceRuleTwoIsInForceAsync, ReceiveOrderVersioningSqlTests.OverManyArrangementsWithRetroactiveStamps_TheStoredOrderIsTheReplaysOrder_UnderEachRuleAsync} |
| The receive chain's straggler test | `_wh_emit_received_events`, migration 1201 | With every applied event of the origin versioned, a versioned newcomer is late exactly when an applied version is after its own | {verified: CursorOriginMarksSqlTests.UnderRuleTwo_AnUpdateArrivingAfterItsCreatingEvent_IsNoStraggler_ThoughItsSequenceIsLowerAsync, CursorOriginMarksSqlTests.UnderRuleTwo_TheMarks_DeclareWhenTheReplayNeedsIt_AndExactlyThatWhenEveryEventIsVersionedAsync} |
| A pending event below the cursor [applied without a rewind](../perspectives/rewind#after-the-cursor-in-its-origins-order) | `_wh_follows_origin_marks`, migration 1202 | A versioned event follows when no applied version is at or after its own and the marks place every applied event without a version before it. An event without a version never follows once a versioned event of its origin was applied: the rewind is kept, which is correct, only not always needed | {verified: CursorOriginMarksSqlTests.TheFollowsRule_UnderRuleTwo_AgreesWithTheReplay_ForEveryPendingEventOfTheCursorsOriginAsync} |
| The received-stream re-sequence: its window and its apply | `wh_received_stream_order_window`, `wh_resequence_stream`, migration 1203; `ReceivedStreamOrder.Resequence` | Finds and stores a stream whose stored order differs from its version order | {verified: ReceivedStreamResequenceSqlTests.Window_UnderRuleTwo_MarksEveryStreamThePlannerWouldMove_AndNoPureStreamInOrderAsync, ReceivedStreamResequenceSqlTests.Resequence_ACreatingEventStampedAfterItsUpdate_IsLeftByRuleOne_AndStoredFirstWithItsPerspectivesRewoundByRuleTwoAsync, ReceivedStreamOrderVersionFirstTests.OverManyRandomStreams_TheStoredOrderAfterAResequence_IsTheOrderAReplayFoldsAsync} |
| The fan-out late-apply check | `wh_rewind_fan_out_rows_applied_late`, migration 1205 | Two fan-outs of one producer are compared by version first | {verified: FanOutLateApplyRewindSqlTests.UnderRuleTwo_AFanOutStampedAfterTheOneItPrecedes_IsOrderedByItsOriginVersionAsync} |
| The origin-position fill's reorder check | `ReceivedStreamOrder.FirstSlotTheFillChanges` | Whether a filled position reorders a perspective's events is judged by the rule in force | |
| A replay's last event, for a perspective that folds only it | `LastInReplayOrder` | The event with the highest version, once every event without a version precedes a versioned one. Otherwise undecided, and the stream is folded in full | |
| The transitional [replay-order catch-up](../perspectives/rewind#replay-order-catch-up) | `ReplayOrderCatchUp.FirstOutOfPlace` | Compares a cursor's applied order with the replay order of the rule in force | |

**The perspective claim is unchanged.** It orders a stream's queued work by the stream version each row carries
([claiming a stream's perspective work](version-ordering#claiming-perspective-work), migrations 922 and 923). That is
the version the receive chain stored the event at and the re-sequence keeps, so the claim follows the rule without
reading it: its query and its indexes are as they were, and it gains no read and no write.

**What it costs.** The SQL paths read one flag, a primary-key probe of `wh_settings`, once per call. A replay reads it
once, before it starts, never per event. No read of the event store and no write is added to the receive, claim or
drain paths.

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
3. **One-way.** The latch is never cleared.
4. **The switch.** Every SQL path that decides a position reads `_wh_stream_order_version_first()`. An instance reads
   it once per replay through `IStreamOrderRuleSource` (`PostgresStreamOrderRuleSource`): it asks the store before each
   replay until it has read rule 2, and never again. Every instance therefore switches at the latch without a restart,
   the ones that do not run the maintenance cycle included.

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

**An earlier release that starts after the switch cannot store a stream back.** `wh_resequence_stream` takes the rule
its caller planned by, as a trailing parameter that defaults to 1, so a call from an earlier release names rule 1. A
plan made by another rule than the one in force is not applied: the outcome is `rule_changed` and nothing is written.
A mixed-version pair therefore stores one order. Such an instance still replays by rule 1, so a rewind or rebuild it
runs can fold a stream in another order than the store holds; the gate's Warning names how many there are, and they
are to be replaced.
{verified: ReceivedStreamResequenceSqlTests.Apply_APlanMadeByAnotherRuleThanTheOneInForce_ChangesNothing_SoAMixedFleetStoresOneOrderAsync}

To read the rule in force:

```sql{title="The stream order rule in force" description="Answers 1 while an instance of an earlier release is live, and 2 once the gate has latched" category="Operations" difficulty="BEGINNER" tags=["Event store", "Stream order", "Diagnostics"] tests=["StreamOrderGateSqlTests.Rule_IsOneUntilTheGateOpens_AndTwoAfterAsync"]}
SELECT wh_stream_order_rule();
```

## History is given its versions {#history-is-given-its-versions}
{verified: OriginPositionFillSqlTests.Answer_CarriesTheVersionTheOriginAppendedTheEventAt_ForAnEventItWroteAndHoldsAsync, OriginPositionFillSqlTests.Ask_NamesTheReceivedEventsThatHoldASequenceAndNoVersion_InTheOriginsOrder_AndAdvancesPastWhatItReadAsync, OriginPositionFillSqlTests.Ask_WhileRuleOneIsInForce_AsksNothingAsync, OriginPositionFillSqlTests.Fill_WritesTheAnsweredVersion_OnlyWhereTheEventIsHeldFromThatOriginAndHoldsNoneAsync, OriginPositionFillSqlTests.Fill_DeclaresNoRewind_TheResequenceDoesAsync, OriginPositionFillSqlTests.Step_AsksForStreamVersions_WithinItsOwnBudget_AndTheAnswerFillsThemAsync}

Rule 2 orders two events by their versions only when both carry one. Every event has travelled with its origin stream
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
   archive. An origin of an earlier release answers none.
3. **The fill.** `wh_fill_origin_stream_versions` writes each answered version on the event it names, where the event
   is held from that origin and holds none. It never overwrites a version, and it writes nothing while rule 1 is in
   force.
4. **No rewind here.** The fill declares none. The [re-sequence](#the-repair-is-throttled) finds each stream whose
   order the new versions change.

The requests have **a budget of their own**: `Whizbang:StreamIntegrity:OriginPositionFill:StreamVersionBatchesPerCycle`
(default 10) requests per maintenance cycle, each naming up to `BatchSize` events and reading up to
`MaxRowsReadPerBatch` rows. A backlog of missing positions never starves them, and they never spend its requests. Zero
or less asks for none. The answer to a position request carries the versions of the events it positions too, so an
event received without either is given both by one answer.

**The walk never starts over.** It follows the origin's lane as it grows. An event answered without a version (the
origin runs an earlier release, or no longer holds the event) is not asked about again. To ask an origin again, for
example after it has been upgraded, set its position back:

```sql{title="Ask an origin for its stream versions again" description="Sets one origin's walk back to its start, so its received events without a version are asked about once more" category="Operations" difficulty="INTERMEDIATE" tags=["Event store", "Stream order", "Origin position fill"]}
UPDATE wh_origin_version_walk SET after_sequence = 0 WHERE origin_service_id = '<origin service id>';
```

An origin that already runs this release when the walk reaches its events answers them the first time, so upgrading a
service's origins before the service itself avoids that step.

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
    C -- no --> R["Store the stream, rewind its<br/>perspectives from its start"]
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

A rewound perspective replays its stream from the start, in version order
([a re-sequence rewinds from the start](../perspectives/rewind#a-re-sequence-rewinds-from-the-start)).

## What an operator sees {#what-an-operator-sees}

Nothing has to be configured. The gate opens by itself once the rolling deploy has finished, the fill and the
re-sequence run in the maintenance cycle, and the defaults repair.

**To count before repairing**, set `Whizbang:ReceivedStreamResequence:Mode` to `DryRun` before deploying. Each pass
then logs and counts the streams it would store and the rewinds it would declare. Setting the mode back to `Declare`
repairs on the next lap.

```json{title="Dry-run the re-sequence first" description="Count and log the streams the rule would reorder and the rewinds a repair would declare, without writing anything" category="Configuration" difficulty="BEGINNER" tags=["Operations","Configuration","Ordering"] tests=["ReceivedStreamResequenceStepTests.ADryRunMode_AsksForADryRun_AndCountsWhatItWouldDeclareAsync"]}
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

| What to look at | Where |
|---|---|
| The rule in force | `SELECT wh_stream_order_rule();` answers 1 or 2 |
| The gate | The `stream-order-gate` step logs `opened` once at Information, and a Warning each cycle while an instance of an earlier release is live after the switch |
| How far each origin's history has been asked | `SELECT origin_service_id, after_sequence, asked, filled, updated_at FROM wh_origin_version_walk;` |
| Versions asked for | Counter `whizbang.stream_integrity.origin_stream_versions_requested`, tagged by `origin`. Log: `Asked origin '{name}' ({id}) for the stream versions of {n} received event(s) stored without one (#2994)` |
| Versions filled | Counter `whizbang.stream_integrity.origin_stream_versions_filled`, tagged by `origin`. Log: `Gave {n} received event(s) the origin stream version '{name}' ({id}) answered (#2994)` |
| Streams found out of order | Counter `whizbang.perspective.received_stream_resequence.out_of_order`, tagged `mode` = `declare` or `dry_run` |
| Rewinds declared | Counter `whizbang.perspective.received_stream_resequence.declared` |
| A pass that found something | Log at Information: `Received stream re-sequence ({Mode}): {n} stream(s) out of their origins' order, {n} perspective rewind(s)`, then `stopped at the cap of {N} rewind(s) a pass and resumes there` or `under the cap` |

History has been asked once `origin_stream_versions_requested` stops rising: an event received since arrives with its
version, so the walk reads past it and asks nothing. The repair is done when a whole lap of the re-sequence then finds
no stream out of order.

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
| The commit sequence still places an event without a version | History received before versions travelled holds none, and a stream with no versions must order exactly as it did | `ReplayEventOrderVersionFirstTests.Order_AStreamWhoseEventsCarryNoOriginVersions_StillOrdersByTheOriginsSequenceAsync`, `ReplayEventOrderVersionFirstTests.Order_AMixedStream_VersionedEventsInVersionOrder_TheOthersPlacedAmongThemByTheirSequenceAsync` |
| The store, the re-sequence and the replay share one order | Two orders for one stream would each rewind the other | `ReceiveOrderVersioningSqlTests.OverManyArrangementsWithRetroactiveStamps_TheStoredOrderIsTheReplaysOrder_UnderEachRuleAsync`, `ReceivedStreamOrderVersionFirstTests.OverManyRandomStreams_TheStoredOrderAfterAResequence_IsTheOrderAReplayFoldsAsync` |
| The rule in force is the highest every live instance has reached, latched one-way | The instances share a store, and an earlier release cannot be told the new rule | `StreamOrderGateSqlTests.Gate_StaysClosedWhileALiveInstanceLacksTheMarker_AndOpensOnceItIsGoneOrStaleAsync`, `StreamOrderGateSqlTests.Gate_OnceOpen_StaysOpen_AndNamesHowManyLiveInstancesOfAnEarlierReleaseRemainAsync` |
| A re-sequence plan names the rule it was made by | An earlier release that starts after the switch cannot store a stream back in rule 1's order | `ReceivedStreamResequenceSqlTests.Apply_APlanMadeByAnotherRuleThanTheOneInForce_ChangesNothing_SoAMixedFleetStoresOneOrderAsync` |
| History is asked for its versions, on a budget of its own | Only the origin knows them, and asking must not starve the fill of missing positions | `OriginPositionFillSqlTests.Step_AsksForStreamVersions_WithinItsOwnBudget_AndTheAnswerFillsThemAsync` |
| The fill declares no rewind; the re-sequence does, capped per pass | One place stores and rewinds, so one cap bounds the load on the workers | `OriginPositionFillSqlTests.Fill_DeclaresNoRewind_TheResequenceDoesAsync`, `ReceivedStreamResequenceSqlTests.Resequence_ADeclaringRun_StopsAtItsCapOnRewinds_AndResumesThereAsync` |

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
- [Migrations](../../operations/infrastructure/migrations): migrations 1200 to 1205

---
title: Re-sequencing Received Streams
pageType: guide
version: 1.0.0
category: Infrastructure
order: 13
description: >-
  Store a received stream that was stored out of its origin's order back in that order, in place: each origin's events
  take the versions they already hold in the origin's order, local events stay put, one function decides the order the
  window finds a stream by and the plan stores, the stream's perspectives replay it from the first event it moved, and
  the run is bounded, never waits on a writer, caps the rewinds it declares, holds a stream that keeps coming back with
  no new evidence of its origin's order, can be repeated, and has a dry run
tags: >-
  operations, streams, ordering, received events, origin order, origin stream version, re-sequence, repair, dry run,
  rewind, snapshots, convergence guard, held stream, wh_received_stream_order, IReceivedStreamResequencer
codeReferences:
  - src/Whizbang.Core/Messaging/IReceivedStreamResequencer.cs
  - src/Whizbang.Core/Perspectives/ReceivedStreamOrder.cs
  - src/Whizbang.Core/Perspectives/ReplayEventOrder.cs
  - src/Whizbang.Data.Postgres/PostgresReceivedStreamResequencer.cs
  - src/Whizbang.Data.Postgres/Migrations/555_ReceivedStreamsAreResequencedInTheirOriginsOrder.sql
  - src/Whizbang.Core/Workers/ReceivedStreamResequenceStep.cs
  - src/Whizbang.Core/Messaging/ReceivedStreamResequenceOptions.cs
  - src/Whizbang.Core/Perspectives/StreamOrderRule.cs
  - src/Whizbang.Core/Observability/PerspectiveMetrics.cs
  - src/Whizbang.Data.Postgres/Migrations/1203_TheResequenceStoresAStreamByTheRuleInForce.sql
  - src/Whizbang.Data.Postgres/Migrations/1328_TheResequenceWindowReadsOnlyItsStreams.sql
  - src/Whizbang.Data.Postgres/Migrations/1395_AReSequencedStreamThatComesBackWithoutNewEventsIsHeld.sql
  - src/Whizbang.Data.Postgres/Migrations/1391_TheResequenceWindowAsksTheOrderItself.sql
  - src/Whizbang.Data.Postgres/Migrations/1392_AResequenceRewindsFromTheFirstEventItMoved.sql
  - src/Whizbang.Data.Postgres/Migrations/1570_AFilledOriginPositionIsNewEvidenceToTheResequenceGuard.sql
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.Window.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ReceivedStreamResequenceStepTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReceivedStreamOrderTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperStreamPurgeTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReceivedStreamOrderVersionFirstTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.VersionFirst.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.Guard.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ReceivedStreamResequenceStepTests.Guard.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.OneRule.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.RewindScope.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/StreamOrderOneImplementationGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergencePartialOriginVersionsTests.cs
---

# Re-sequencing Received Streams

Before the receive-order fix (#1607), a receiver could store one producer stream's events out of the producer's order:
two inbox claims holding the same stream could store its later events first, so a stream's initializer ended up after
the field events it initializes. A replay already deals each origin's events back into that origin's order (see
[replay ordering](../../fundamentals/perspectives/rewind.md#replay-ordering)), but everything that reads a stream **by
version** still saw the stored order: a read from a version, a rewind's snapshot floor, a superseding comparison between
copies without origin sequences, and a driver whose reads carry no origin.

`IReceivedStreamResequencer`, registered by both Postgres drivers, stores such streams in the order a replay folds them.
It runs [on a schedule](#on-a-schedule) by default; run it by hand, dry run first, to see or repair a receiver at once.

A late event in the normal flow leaves the same shape behind: a transport that delivers a stream's events out of order
gets the later one stored first, the late one after it, and the read model rewound so a replay folds the origin's order
(see [ordered delivery](../../fundamentals/messaging/sequence-integrity#ordered-delivery)). The scheduled re-sequence
then stores the stream in that order too.

It is also what repairs a stream stored by the earlier order rule. Until
[#2994](https://github.com/whizbang-lib/whizbang/issues/2994) an origin's events were ordered by its commit sequence
first, and sequences stamped before the origin's stamper followed a stream's versions can be inverted within a stream.
Once every live instance of the service orders by the origin stream version, the re-sequence stores each such stream in
its version order and rewinds its perspectives, a bounded number per pass
([origin version order](../../fundamentals/event-store/origin-version-order)).

## The order {#the-order}

The order is the replay's own rule, and it has one implementation in each language (#3132). Nothing else decides a
received stream's order by its origins:

| Language | The one implementation | What reads it |
|---|---|---|
| SQL | `wh_received_stream_order(p_stream_id, p_version_first, p_event_types DEFAULT NULL)`, migration 1391 | The re-sequence's [window](#finding-the-streams) and its plan; the collective sink's [late-apply check](../../fundamentals/perspectives/multi-stream#fan-out-choice-received-order); the receive chain's confirmation of a [flagged straggler](../../fundamentals/perspectives/rewind#origin-marks) (migration 1431) |
| C# | `ReplayEventOrder.InOriginOrderWithinTheirSlots` | Every replay: a rewind, a rebuild and a fan-out replay |

`wh_received_stream_order` returns each received event of the stream with the version it is stored at
(`stored_version`) and the version its origins' order deals it into (`ordered_version`). An event whose two versions
differ is one the re-sequence moves; a stream where none differ is in its origins' order. Local events are not read, so
they never move. `p_version_first` names the rule (true for rule 2). It reads the stream's received events once, by the
stream's own index, and orders them in memory with window functions, never by comparing every pair.

**A read of some event types is ordered on its own.** Given `p_event_types`, the function reads only the events of
those types and orders them as a replay that reads only them does. That is not always the whole stream's order cut down
to those types: an event without a position is placed by the positioned events of its origin around it, and a read of
fewer events has fewer around it. So a subset is never cut from the whole stream's order; it is ordered as it is read.
The late-apply check reads the order this way, over the types its replay folds.

**The two implementations are held to each other.** A property test generates streams (several origins and local
events; commit sequences and origin stream versions each present or missing, ties included; ids minted out of commit
order and ids [derived](../../fundamentals/identity/whizbang-ids#derived-ids) from an earlier event of the stream) and
checks, under both rules, that the SQL and the C# move the same events to the same versions, for the whole stream and
for a read of one event type, and that the window marks exactly the streams the plan moves.
{verified: ReceivedStreamResequenceSqlTests.TheOrder_InSqlAndInCSharp_AgreeOverGeneratedStreams_UnderBothRulesAsync}

**No second implementation can creep in.** `StreamOrderOneImplementationGuardTests` reads the latest definition of
every SQL function in the migrations, and the C# of the runners and the drivers, and fails the build on any other site
that decides a stream's order inline: a neighbor's position or id read with `lag` or `lead` to find an inversion, a
ranking by an origin's position, two events' origin positions compared, a position and an id compared as one row value,
two ids compared as positions, or an id read out of a row's JSON and compared as text. The sites are found by what they
do, so a new one is covered without being listed. A site that predates the one implementation and decides something
else (a page boundary, a lookup, a merge across streams), or places one arriving event on the receive path where
reading its whole stream is not affordable, is allowed only by its exact text and its reason, and an allowance that no
longer matches anything fails too, so the list cannot go stale. The guard also checks that the window and the plan both
call `wh_received_stream_order`. The receive chain's straggler test is allowed its inline comparisons only as a screen:
the guard fails if the chain stops confirming each flagged event through the one order (#3165).
{verified: StreamOrderOneImplementationGuardTests.NoSqlFunction_DecidesAReceivedStreamsOrderInline_OutsideTheOneImplementationAsync, StreamOrderOneImplementationGuardTests.NoCSharpPath_OrdersAStreamByItsOrigins_OutsideTheOneImplementationAsync, StreamOrderOneImplementationGuardTests.TheWindowAndThePlan_BothReadTheOneImplementationAsync, StreamOrderOneImplementationGuardTests.TheReceiveChain_ConfirmsEveryFlaggedStraggler_ThroughTheOneOrderAsync, StreamOrderOneImplementationGuardTests.TheGuard_FlagsEachWayOfDecidingTheOrderInline_AndPassesTheOneImplementationAsync}

Within one origin the rule has a version, and the re-sequence plans by the
[stream order rule in force](../../fundamentals/event-store/origin-version-order#the-rule-version), read from the store
the stream is in:

| Rule in force | One origin's events are stored |
|---|---|
| 2: every live instance of the service orders by origin stream version | Its versioned events in version order. An event without a version goes before the first versioned event it precedes: by commit sequence when both carry one, by id otherwise |
| 1: an instance of an earlier release is live | By commit sequence. An event without one is placed among the others by its origin stream version, or by its id only when neither event carries a version (history from before versions) |

Under rule 1 a stream whose creating event was stamped after one of its updates is left as it is: by commit sequence it
is in order. Under rule 2 the creating event is stored first and the stream's perspectives are rewound.
{verified: ReceivedStreamOrderVersionFirstTests.Resequence_ACreatingEventStampedAfterItsUpdate_IsStoredFirst_ByItsOriginVersionAsync, ReceivedStreamResequenceSqlTests.Resequence_ACreatingEventStampedAfterItsUpdate_IsLeftByRuleOne_AndStoredFirstWithItsPerspectivesRewoundByRuleTwoAsync, ReceivedStreamOrderVersionFirstTests.OverManyRandomStreams_TheStoredOrderAfterAResequence_IsTheOrderAReplayFoldsAsync}

Across a stream, under either rule:

| Events in the stream | What the re-sequence stores |
|---|---|
| One origin throughout | That origin's order, by the rule in force. A cascade received before its origin stamped it carries its versions and is therefore left in the order it was stored in ([the precedence](../../fundamentals/event-store/version-ordering#the-precedence)) |
| One origin among local events | The origin's events take its order in the versions they already hold; the local events keep their versions |
| Several origins | Each origin's events take that origin's order in its own versions, independently; which version belongs to which origin does not change, so the interleaving of origins stays as stored |
| No origins (local events only) | Nothing: a local stream's order is never an origin's to correct |

{verified: ReceivedStreamOrderTests.Resequence_ASingleOriginStoredAgainstItsSequences_IsStoredInTheOriginsOrderAsync, ReceivedStreamOrderTests.Resequence_FanOutChildrenWithoutSequences_AreStoredInTheirIdOrder_TheInitializerFirstAsync, ReceivedStreamOrderTests.Resequence_AMixedStream_ReordersTheOriginsEventsInTheirOwnSlots_AndLeavesLocalEventsInPlaceAsync, ReceivedStreamOrderTests.Resequence_SeveralOrigins_FixesEachOnesOrder_AndKeepsTheirInterleavingAsync, ReceivedStreamOrderTests.Resequence_AStreamAlreadyInItsOriginsOrder_MovesNothingAsync, ReceivedStreamOrderTests.Resequence_AnUnpositionedEvent_IsPlacedAmongThePositionedOnesByItsIdAsync}

The versions are only **permuted** among the events that move. The stream holds the same versions afterwards, gaps
included, so its first and last version, its length, its integrity digests (folded by event id) and its commit
sequences are all unchanged.
{verified: ReceivedStreamOrderTests.Resequence_KeepsTheStreamsVersionSet_GapsIncluded_AndReadsTheStreamInAnyOrderAsync, ReceivedStreamResequenceSqlTests.Resequence_ASingleOriginStoredOutOfOrder_IsStoredInTheOriginsOrderAsync, ReceivedStreamResequenceSqlTests.Apply_AStreamStartingAtVersionZero_IsRenumberedWithoutMeetingItselfAsync}

After a re-sequence, folding the stream in version order and folding it in replay order are the same fold, and a second
re-sequence moves nothing. This is checked over every arrangement of a stream that mixes two origins, events with and
without origin sequences, and a local event.
{verified: ReceivedStreamOrderTests.Resequence_OverEveryArrangement_StoresExactlyTheOrderAReplayFoldsAsync}

## Finding the streams {#finding-the-streams}

The run walks the store a window of streams at a time, in stream id order (`wh_received_stream_order_window`, migration
555). A stream is read only when the window marks it.

**The window marks exactly what the order would move** (migration 1391, #3132). It marks a stream when
[`wh_received_stream_order`](#the-order), under the stream order rule in force, would move one of its events, and the
plan for a marked stream is that same function's moves: each event whose `ordered_version` differs from its
`stored_version`. The window and the plan ask one function one question, so they cannot disagree. A stream the window
marks is one the plan moves, and a stream in its origins' order is never marked, under either rule and whatever its ids
say.

```mermaid{caption="The window and the plan read one function: a stream is marked exactly when the plan would move one of its events." tests=["StreamOrderOneImplementationGuardTests.TheWindowAndThePlan_BothReadTheOneImplementationAsync", "ReceivedStreamResequenceSqlTests.TheOrder_InSqlAndInCSharp_AgreeOverGeneratedStreams_UnderBothRulesAsync", "ReceivedStreamResequenceSqlTests.Window_AStreamOutOfItsOriginsOrder_IsMarked_FixedInOnePass_AndNotMarkedAgainAsync"]}
flowchart LR
    ES[("wh_event_store:<br/>the stream's received events")] --> O["wh_received_stream_order<br/>stored_version, ordered_version"]
    R["Stream order rule in force"] --> O
    O --> W{"Window: does any event's<br/>ordered_version differ?"}
    W -- no --> N["Not marked:<br/>never read"]
    W -- yes --> P["Plan: those events,<br/>to their ordered_version"]
    O --> P
    P --> A["wh_resequence_stream_by_rule<br/>renumbers and rewinds"]
    C["ReplayEventOrder (C#):<br/>every replay"] -.->|"property test:<br/>same moves"| O

    class ES,O,P,A layer-event
    class W,N layer-command
    class C layer-read
    class R layer-core
```

**Derived ids no longer mark a stream in order.** Before 1391 the window was a candidate filter with a check of its own:
under rule 1, a later version holding a lower event id. The plan placed events by the origin's commit sequence and used
the id only to break a tie or to place an event without a position. A
[derived id](../../fundamentals/identity/whizbang-ids#derived-ids)
([#2274](https://github.com/whizbang-lib/whizbang/issues/2274)) keeps its cause's timestamp, so a cascade a replay
appended at a stream's tail sorts just after its cause, below the events committed between them. Such a stream was in
its origin's commit order: the window marked it on every pass, and the plan never moved it. Now it is not marked, and
a stream that is out of order is marked, stored in one pass, and not marked again.
{verified: ReceivedStreamResequenceSqlTests.Window_ARuleOneStreamInCommitOrder_WithADerivedIdAtItsTail_IsNotMarked_AndTwoPassesMoveNothingAsync, ReceivedStreamResequenceSqlTests.Window_AStreamOutOfItsOriginsOrder_IsMarked_FixedInOnePass_AndNotMarkedAgainAsync, ReceivedStreamResequenceSqlTests.TheOrder_InSqlAndInCSharp_AgreeOverGeneratedStreams_UnderBothRulesAsync, ReceivedStreamResequenceSqlTests.Window_MarksEveryStreamThePlannerWouldMove_AndNoStreamInOrder_OverEveryArrangementAsync, ReceivedStreamResequenceSqlTests.Window_UnderRuleTwo_MarksEveryStreamThePlannerWouldMove_AndNoPureStreamInOrderAsync, ReceivedStreamResequenceSqlTests.Window_AStreamInItsOriginVersionOrder_IsNotMarked_WhateverItsIdsAsync, ReceivedStreamResequenceSqlTests.Resequence_AStreamTheWindowMarksWhoseOrderIsRight_IsNotMovedAsync, ReceivedStreamResequenceSqlTests.Resequence_StreamsAlreadyInOrder_AreExaminedAndLeftUntouchedAsync}

Since the window and the plan agree, a marked stream the run does not re-sequence is one it left alone for a reason it
reports ([what is left alone](#what-is-left-alone)). A run capped by `MaxRewinds` whose every marked stream is being
written takes no lock, so it has no plan to count rewinds for: it reports each stream `Busy`, declares nothing, and has
not reached its cap.
{verified: ReceivedStreamResequenceSqlTests.Resequence_ACappedRunWhoseCandidatesAreAllBusy_CountsNothing_AndReportsThemBusyAsync}

**A window reads its own streams, nothing else of the store** (migration 1328, #3087). The window gathered the store's
distinct streams after the walk's position and joined them to the event table for their received events. Under the
generic plan a prepared caller settles into, or on a store whose statistics trail a bulk load, that join was planned as
a scan of the whole event table, so at production volume every window of a hundred streams read the store about twice.
The window now finds its streams one index descent at a time (the first stream after the last, through
`idx_event_store_stream`), reads each stream's received events by that stream's own probe of the same index, whatever
the statistics say, and reads the stream order rule once per call. What it marks, its skip reasons and its order are
unchanged, and no index is added. Asking the order (migration 1391) keeps that cost: the window calls
`wh_received_stream_order` once per stream, which reads the stream's received events once by its own probe (the
function is PL/pgSQL, so it is never inlined into a plan that reads them twice), and the verdict is materialized, so it
is asked once.
{verified: ReceivedStreamResequenceSqlTests.Window_OnALargeStore_ReadsAtMostItsWindowPerCallAsync}

## On a live system {#on-a-live-system}

The re-sequence is built to run while the service runs:

- **One transaction per batch.** A batch examines at most `BatchSize` streams (100 by default) and holds at most that
  many stream locks until it commits.
- **It never waits for a writer.** It tries each stream's append lock (the lock every append and inbox store takes) and
  never waits for one. A stream being written is reported `Busy` and left for the next run.
- **It reads again under the lock.** The streams it holds are read again after the locks are taken, and the plan comes
  from that read. An append that arrives during the write waits for the batch to commit and lands after the stream's
  last version, which the re-sequence never changes.
- **It checks before it writes.** Every planned event must still be at the version the plan read. A path that removes
  an event without the stream's lock (between the read and the write) leaves the stream unwritten and reported
  `Changed`.
- **A crash loses nothing.** A batch that fails rolls back whole, renumbering included; batches already committed stay.
  Run it again: a stream already in its origins' order is not touched.
- **It can be bounded.** `MaxStreams` stops the run after that many streams, and `MaxRewinds` stops it at the stream
  whose perspectives would take it past that many rewinds. The report's `ResumeAfterStreamId` says where the next run
  starts.
- **It plans and applies by one rule.** The plan is made by the stream order rule in force, and the apply names that
  rule. If the rule in force is another one by then, nothing is written for the stream
  ([a plan made by another rule](#a-plan-made-by-another-rule)).

{verified: ReceivedStreamResequenceSqlTests.Resequence_AStreamBeingWritten_IsReportedBusy_AndARerunFixesItAsync, ReceivedStreamResequenceSqlTests.Apply_AnAppendDuringTheRun_WaitsForIt_AndLandsAfterTheStreamsLastVersionAsync, ReceivedStreamResequenceSqlTests.Resequence_AnEventRemovedByAPathThatTakesNoStreamLock_LeavesTheStreamForARerunAsync, ReceivedStreamResequenceSqlTests.Apply_APlanTheStreamNoLongerMatches_ChangesNothingAsync, ReceivedStreamResequenceSqlTests.Resequence_ACrashMidRun_RollsBackItsBatchWhole_AndARerunFinishesAsync, ReceivedStreamResequenceSqlTests.Resequence_ABoundedRun_StopsWhereItSays_AndResumesFromThereAsync}

## On a schedule {#on-a-schedule}

{verified: ReceivedStreamResequenceStepTests.AFirstCycle_WalksABoundedNumberOfStreams_FromTheStart_AndSaysWhoAndWhyAsync, ReceivedStreamResequenceStepTests.ACycleThatStopsPartWay_IsResumedByTheNextCycle_AndOnlyAWholeLapWaitsTheIntervalAsync, ReceivedStreamResequenceStepTests.Disabled_OrWithoutARepairRegistered_DoesNothingAsync, ReceivedStreamResequenceStepTests.TheTurnkeyPipeline_BindsTheOptionsFromConfiguration_AndValidatesThemAsync, DapperStreamPurgeTests.AddWhizbangPostgres_RegistersPurgeMarkersAndStreamPurger_BothOverloadsAsync}

Both Postgres drivers register the `received-stream-resequence` [maintenance step](../../fundamentals/workers/maintenance-steps),
so the repair runs without anyone asking. It runs inside the maintenance cycle, so it is idle-gated and deferred under a
bulk import like the rest of maintenance. Each cycle examines a bounded number of streams and resumes where the previous
cycle stopped; once a lap has walked the whole store, the next lap waits the interval. A run is recorded as requested
by `maintenance`, with the reason naming #1627, and its report is logged at Information when it re-sequenced or left
something alone, at Debug otherwise.

**Mode and the cap on rewinds.** Re-sequencing a stream rewinds every perspective that reads it, and once received
history is [given its origin stream versions](../../fundamentals/event-store/origin-version-order#history-is-given-its-versions)
many streams can need it at once. So a pass declares a bounded number of rewinds:

- **`Mode`** is `Declare` by default: store each out-of-order stream and declare its perspectives' rewinds, up to the
  cap. `DryRun` counts and logs what a pass would store and rewind and writes nothing; no cap bounds it, since it
  declares nothing. Setting the mode back to `Declare` repairs on the next lap.
- **`MaxRewindsPerPass`** (default 100) is the most perspective rewinds one maintenance pass declares. The walk stops at
  the stream that would pass it and resumes at that stream on the next maintenance cycle, without waiting the interval.
  The first stream of a pass is always taken whole, so a stream read by more perspectives than the cap cannot stop the
  walk for good. Zero or less declares none, and the walk waits where it is.

{verified: ReceivedStreamResequenceStepTests.TheDefaults_DeclareTheRewinds_CappedPerPassAsync, ReceivedStreamResequenceStepTests.ADeclareMode_PassesTheCapOnRewinds_AndResumesWhereItStoppedAsync, ReceivedStreamResequenceStepTests.ADryRunMode_AsksForADryRun_AndCountsWhatItWouldDeclareAsync, ReceivedStreamResequenceSqlTests.Resequence_ADeclaringRun_StopsAtItsCapOnRewinds_AndResumesThereAsync, ReceivedStreamResequenceSqlTests.DryRun_CountsTheRewindsItWouldDeclare_WhateverTheCap_AndChangesNothingAsync}

```json{title="Configure the scheduled re-sequence" description="The defaults: on, a lap an hour, at most 1,000 streams a cycle, storing and rewinding at most 100 perspective rewinds a pass, and holding a stream that comes back a second time in a row with no new received event" category="Configuration" difficulty="BEGINNER" tags=["Operations","Configuration","Ordering"] tests=["ReceivedStreamResequenceStepTests.TheDefaults_RunTheRepair_HourlyInBoundedCyclesAsync","ReceivedStreamResequenceStepTests.TheDefaults_DeclareTheRewinds_CappedPerPassAsync","ReceivedStreamResequenceStepTests.TheDefaults_HoldAStreamThatComesBackAfterOneRepeatWithoutNewReceivedEventsAsync","ReceivedStreamResequenceStepTests.TheTurnkeyPipeline_BindsTheOptionsFromConfiguration_AndValidatesThemAsync","ReceivedStreamResequenceStepTests.TheTurnkeyPipeline_BindsTheBoundOnRepeatsFromConfigurationAsync"]}
{
  "Whizbang": {
    "ReceivedStreamResequence": {
      "Enabled": true,
      "Interval": "01:00:00",
      "BatchSize": 100,
      "MaxStreamsPerCycle": 1000,
      "Mode": "Declare",
      "MaxRewindsPerPass": 100,
      "MaxRepeatsWithoutNewEvents": 1
    }
  }
}
```

| Key | Default | Meaning |
|---|---|---|
| `Whizbang:ReceivedStreamResequence:Enabled` | `true` | Run the repair in the maintenance cycle |
| `Whizbang:ReceivedStreamResequence:Interval` | `01:00:00` | The pause after a lap has walked the whole store; must be positive |
| `Whizbang:ReceivedStreamResequence:BatchSize` | `100` | Streams per batch (one transaction); at least 1 |
| `Whizbang:ReceivedStreamResequence:MaxStreamsPerCycle` | `1000` | The most streams one maintenance cycle examines; at least 1 |
| `Whizbang:ReceivedStreamResequence:Mode` | `Declare` | `Declare`: store each out-of-order stream and declare its perspectives' rewinds, capped per pass. `DryRun`: count and log what a pass would store and rewind, and write nothing |
| `Whizbang:ReceivedStreamResequence:MaxRewindsPerPass` | `100` | The most perspective rewinds one maintenance pass declares in `Declare` mode. The walk stops at the stream that would pass it and resumes there next pass; the first stream of a pass is always taken whole. Zero or less declares none, and the walk waits |
| `Whizbang:ReceivedStreamResequence:MaxRepeatsWithoutNewEvents` | `1` | The most times in a row a pass re-sequences a stream with no new evidence (a new received event, or an origin position filled on one) since its previous re-sequence. A stream that comes back past it is [held](#a-stream-that-keeps-coming-back). Zero holds a stream the first time it comes back; at least 0 |

An `Interval`, `BatchSize` or `MaxStreamsPerCycle` that would walk nothing or spin is refused at host start, and so is
a negative `MaxRepeatsWithoutNewEvents`.

The scheduled step binds all seven keys from configuration.
{verified: ReceivedStreamResequenceStepTests.TheTurnkeyPipeline_BindsTheOptionsFromConfiguration_AndValidatesThemAsync, ReceivedStreamResequenceStepTests.TheDefaults_DeclareTheRewinds_CappedPerPassAsync, ReceivedStreamResequenceStepTests.TheTurnkeyPipeline_BindsTheBoundOnRepeatsFromConfigurationAsync, ReceivedStreamResequenceStepTests.TheValidator_RefusesANegativeBoundOnRepeatsAsync}

**What a pass reports.** A pass logs one line at Information when it found a stream out of order or stopped at its
cap. A pass that stayed under its cap:

```text
Received stream re-sequence ({Mode}): {Streams} stream(s) out of their origins' order, {Rewinds} perspective rewind(s), under the cap. A dry run stores and declares nothing: set Whizbang:ReceivedStreamResequence:Mode to Declare (the default) to store them and rewind their perspectives (#2994)
```

A pass that stopped at its cap:

```text
Received stream re-sequence ({Mode}): {Streams} stream(s) out of their origins' order, {Rewinds} perspective rewind(s); stopped at the cap of {MaxRewindsPerPass} rewind(s) a pass (Whizbang:ReceivedStreamResequence:MaxRewindsPerPass) and resumes there on the next pass (#2994)
```

`{Mode}` is `Declare` or `DryRun`.
{verified: ReceivedStreamResequenceStepTests.ADeclareMode_PassesTheCapOnRewinds_AndResumesWhereItStoppedAsync, ReceivedStreamResequenceStepTests.ADryRunMode_AsksForADryRun_AndCountsWhatItWouldDeclareAsync}

| Instrument (meter `Whizbang.Perspectives`) | Kind | Meaning |
|---|---|---|
| `whizbang.perspective.received_stream_resequence.out_of_order` | Counter | Received streams a scheduled pass found out of their origins' order. Tagged `mode`: `declare` (it stored them) or `dry_run` (it only counted) |
| `whizbang.perspective.received_stream_resequence.declared` | Counter | Perspective rewinds a scheduled pass declared. Not counted in a dry run |

To see what a repair would do before it does it, set `Mode` to `DryRun` before deploying, read the line and the
`out_of_order` counter, then set it back to `Declare`.

### A stream that keeps coming back {#a-stream-that-keeps-coming-back}

A stream the re-sequence has stored settles: a second re-sequence moves nothing. That holds for every stream, including
one whose versioned events' commit sequences run against their versions and whose other events sit among them: the
order is decided from the events' origin positions alone, never from where they are stored, so a stream stored in its
plan's order is planned again as it is.
{verified: ReceivedStreamOrderVersionFirstTests.OverManyRandomStreams_PlanningThePlannedOrderAgain_MovesNothingAsync, ReceivedStreamResequenceSqlTests.Resequence_UnderRuleTwo_AMixedStreamWhoseVersionedEventsAreOutOfCommitOrder_IsStoredOnce_AndNotMarkedAgainAsync, ReceivedStreamResequenceSqlTests.Resequence_UnderRuleTwo_GeneratedMixedStreams_ReachAFixedPointInOnePassAsync}

A stream that a later pass finds out of order again, with no new evidence of its origin's order in between, is one that
never settles, whatever the cause (a disagreement over the order, or a replay that appends events the next pass reads
as out of order). Left alone, every lap would store
it again and rewind its perspectives from the first event it moved, and the only sign would be those rewinds. So the
re-sequence keeps a record of each stream it re-sequences, counts a stream that comes back, and past a bound holds it
(migration 1395, #3133).

**What is recorded.** Each stream a declaring pass re-sequences records, on its row in the stream ledger
(`wh_stream_lifecycle`, one row per stream), in the same transaction as the batch:

| Column | What it holds |
|---|---|
| `resequenced_at` | When the stream was last re-sequenced |
| `resequence_moved` | How many events that re-sequence moved |
| `resequence_received_events` | The received events (events with an origin) the stream held then |
| `resequence_positions_digest` | A digest of those events' origin positions (origin, commit sequence, origin stream version) then (migration 1570). Null for a stream last re-sequenced by a version before 1570 |
| `resequence_repeats` | How many times in a row the stream has been re-sequenced with no new evidence since the time before: 0 the first time, and after a new received event or a filled origin position |
| `resequence_held_at` | When the stream was first held; cleared when it is re-sequenced again |

**What counts as new evidence.** The order is decided from a stream's received events and their origin positions, so
the guard compares exactly those (`_wh_received_stream_evidence`): the count of received events and the digest of their
positions. A re-sequence only permutes versions, so neither changes unless a received event arrives or a position is
filled. A local event, such as one a replay appends, changes neither, and the count goes on.
{verified: ReceivedStreamResequenceSqlTests.Guard_AStreamReSequencedAgainWithNoNewReceivedEvents_IsRecordedAsARepeat_AndAnUnboundedRunNeverHoldsItAsync, ReceivedStreamResequenceSqlTests.Guard_ALocalEventBetweenPasses_IsNoNewReceivedEvent_AndTheCountGoesOnAsync, ReceivedStreamResequenceSqlTests.Guard_AStreamComingBackWithTheSameReceivedEventsAndPositions_IsStillARepeatAsync}

A filled position is new evidence (migration 1570, #3250). The
[origin-position fill](../../fundamentals/event-store/origin-version-order#history-is-given-its-versions) gives received
history its origin stream versions a batch at a time, in the origin's commit order across all of that origin's streams,
so a stream with a long history gains its versions over several passes with no new received event. Under rule 2 each
batch can move the stream: its versioned events are ordered by version, and the others are placed among them by commit
sequence. Before 1570 the guard counted only received events, so it read each of those passes as a repeat and held the
stream after its second, in an order its versions no longer gave. Now each pass that follows a batch is a first answer
(repeats 0), and once the fill is done the stream is in its version order and no candidate.
{verified: ReceivedStreamResequenceSqlTests.Guard_VersionsFilledBetweenPasses_AreNewEvidence_SoTheStreamIsNotHeld_AndReachesItsVersionOrderAsync, ConvergencePartialOriginVersionsTests.AStreamWhoseVersionsArriveInBatches_OutOfCommitOrder_ReachesItsVersionOrder_WithNoStreamHeldAsync}

The guard reads its evidence before it plans the batch's streams, under the streams' locks, and the record keeps what it
read. A position filled after that read is planned or not, but never absorbed into the record, so it is new evidence on
the next pass.

**The bound and the hold.** `Whizbang:ReceivedStreamResequence:MaxRepeatsWithoutNewEvents` (default `1`, at least `0`)
is the most repeats in a row a pass allows. The first repeat is allowed, since a change of the
[stream order rule](../../fundamentals/event-store/origin-version-order#the-rule-version) can move a settled stream
once more. A stream whose next re-sequence would pass the bound is **held**: it is reported as `Held`, left in its
stored order, and its perspectives are not rewound again. Its ledger row keeps the record of its last re-sequence and is
marked held. Zero holds a stream the first time it comes back. The guard reads no order, so it holds whatever the order
rule in force is.
{verified: ReceivedStreamResequenceSqlTests.Guard_PastTheBound_AStreamIsHeld_NotRewoundAgain_AndReportedEveryPassAsync, ReceivedStreamResequenceStepTests.TheDefaults_HoldAStreamThatComesBackAfterOneRepeatWithoutNewReceivedEventsAsync, ReceivedStreamResequenceStepTests.EachMode_AsksTheRepairToHoldAStreamPastTheBoundOnRepeatsAsync}

**What releases it.** A held stream stays held until new evidence reaches it: a new received event, or a position filled
on one of its received events. The next pass then re-sequences it as a first re-sequence (its repeats back to 0) and
clears the hold. A local event does not release it. An operator's run through
[`IReceivedStreamResequencer`](#running-it) without a bound also re-sequences it.
{verified: ReceivedStreamResequenceSqlTests.Guard_ANewReceivedEventBetweenPasses_ResetsTheCount_AndReleasesAHeldStreamAsync, ReceivedStreamResequenceSqlTests.Guard_ALocalEventBetweenPasses_IsNoNewReceivedEvent_AndTheCountGoesOnAsync}

**After the upgrade to 1570.** A stream recorded by an earlier version has no digest, so nothing shows its evidence is
unchanged: its next re-sequence is a first answer. That releases the streams the earlier guard held while their versions
were still being filled; each is stored once more in the order its versions now give. During the rolling deploy an
instance of the earlier version asks the guard (`wh_received_stream_resequence_guard`) and records its re-sequences
(`wh_record_received_stream_resequences`) through the calls it knows. Both keep their names and columns and now decide
and record by the same evidence as `wh_received_stream_resequence_guard_with_positions` and
`wh_record_received_stream_resequences_with_positions`, the calls this version makes, so the next pass of either version
judges the same evidence.
{verified: ReceivedStreamResequenceSqlTests.Guard_AStreamRecordedBeforeTheDigest_IsAFirstAnswer_WhichReleasesItsHoldAsync, ReceivedStreamResequenceSqlTests.Guard_AnEarlierReleasesRecord_KeepsTheDigestToo_SoTheNextPassJudgesTheSameEvidenceAsync, ReceivedStreamResequenceSqlTests.Guard_AnEarlierReleasesGuard_JudgesTheSameEvidenceAsync}

```mermaid{caption="One received stream under the convergence guard, with the default bound of 1: its first re-sequence, one repeat allowed, then held until new evidence reaches it. New evidence is a new received event or a filled origin position." tests=["ReceivedStreamResequenceSqlTests.Guard_AStreamReSequencedAgainWithNoNewReceivedEvents_IsRecordedAsARepeat_AndAnUnboundedRunNeverHoldsItAsync", "ReceivedStreamResequenceSqlTests.Guard_PastTheBound_AStreamIsHeld_NotRewoundAgain_AndReportedEveryPassAsync", "ReceivedStreamResequenceSqlTests.Guard_ANewReceivedEventBetweenPasses_ResetsTheCount_AndReleasesAHeldStreamAsync", "ReceivedStreamResequenceSqlTests.Guard_ALocalEventBetweenPasses_IsNoNewReceivedEvent_AndTheCountGoesOnAsync", "ReceivedStreamResequenceSqlTests.Guard_VersionsFilledBetweenPasses_AreNewEvidence_SoTheStreamIsNotHeld_AndReachesItsVersionOrderAsync"]}
stateDiagram-v2
    [*] --> Resequenced: out of order, re-sequenced (repeats 0)
    Resequenced --> Repeated: out of order again, no new evidence (repeats 1, warned)
    Resequenced --> Resequenced: new evidence, then out of order (repeats 0)
    Repeated --> Held: out of order again, no new evidence (warned once)
    Repeated --> Resequenced: new evidence, then out of order (repeats 0)
    Held --> Held: each pass that reaches it (counted, not rewound)
    Held --> Resequenced: new evidence reaches it (hold cleared)
```

**What a pass counts and logs.** Both counters are on the meter `Whizbang.Perspectives` and tagged `mode`, `declare`
or `dry_run`:

| Instrument | Kind | Meaning |
|---|---|---|
| `whizbang.perspective.received_stream_resequence.repeats` | Counter | Streams a scheduled pass re-sequenced again with no new received event since their previous re-sequence. A re-sequenced stream settles, so a steady rate here names streams that never do |
| `whizbang.perspective.received_stream_resequence.held` | Counter | Held streams a scheduled pass found, counted on every pass that reaches them. A held stream is not counted in `out_of_order` |

{verified: ReceivedStreamResequenceStepTests.AStreamReSequencedAgainWithNoNewReceivedEvents_IsCountedEachTime_AndWarnedOnceAsync, ReceivedStreamResequenceStepTests.AHeldStream_IsCountedEveryPass_AndWarnedOnceWhenItIsFirstHeldAsync}

In `Declare` mode the step names each stream in a warning twice at most: once when it first comes back, and once on the
pass that first holds it. The first warning:

```text
Received stream {StreamId} was re-sequenced again with no new received events since its previous re-sequence ({Moved} event(s) moved, {Rewinds} perspective rewind(s)): a re-sequenced stream settles, so this one may never. It is held once it comes back more than Whizbang:ReceivedStreamResequence:MaxRepeatsWithoutNewEvents ({MaxRepeats}) time(s) in a row (#3133)
```

The second:

```text
Received stream {StreamId} held: it came back with no new received events after Whizbang:ReceivedStreamResequence:MaxRepeatsWithoutNewEvents ({MaxRepeats}) re-sequence(s) in a row, so it is left in its stored order and not rewound again until a new received event reaches it (#3133)
```

The pass's report line at Information adds `repeat {n} with no new received events` to a stream that came back, and
lists a held stream as `left alone (Held)`.
{verified: ReceivedStreamResequenceStepTests.AStreamReSequencedAgainWithNoNewReceivedEvents_IsCountedEachTime_AndWarnedOnceAsync, ReceivedStreamResequenceStepTests.AHeldStream_IsCountedEveryPass_AndWarnedOnceWhenItIsFirstHeldAsync}

**In a dry run.** `DryRun` mode passes the bound too, and counts the repeats and holds a declaring pass would make, but
records nothing and logs no warning: since it records nothing, it would name the same streams on every pass.
{verified: ReceivedStreamResequenceStepTests.ADryRun_CountsTheRepeatsAndHoldsItWouldMake_AndWarnsOfNoneAsync, ReceivedStreamResequenceSqlTests.Guard_ADryRun_ReportsTheRepeatAndTheHoldItWouldMake_AndRecordsNothingAsync}

**A stream the ledger has not reached.** The guard keeps its record on the stream's ledger row and never writes a row
of its own. A stream with no ledger row yet (the ledger's one-time backfill is still running) is re-sequenced
unguarded, as before migration 1395, and records nothing.
{verified: ReceivedStreamResequenceSqlTests.Guard_AStreamWithoutALedgerRow_IsReSequencedUnguarded_AndRecordsNothingAsync}

**Finding held streams.** Each held stream is a stream to look into: something stores it out of order again after
every re-sequence.

```sql{title="List the streams the re-sequence holds" description="Each held stream with when it was last re-sequenced, how many events moved, its repeats in a row and when it was first held" category="Operations" difficulty="INTERMEDIATE" tags=["Operations","Ordering","Re-sequence","Stream ledger"]}
SELECT stream_id, resequenced_at, resequence_moved, resequence_repeats, resequence_held_at
FROM wh_stream_lifecycle
WHERE resequence_held_at IS NOT NULL;
```

The record lives on the ledger row, so it goes with the stream: a purge removes the row, and the ledger's own retention
carries it. A rolling deploy is safe: a version before 1395 neither reads nor writes the columns, re-sequences as it
did, and holds nothing.

### What it costs {#what-it-costs}

Every stream a declaring pass stores rewinds each perspective that reads it, from the first event it moved. When the
[origin-version fill](../../fundamentals/event-store/origin-version-order#history-is-given-its-versions) gives a stream's
creating event its version 1, that event moves to the stream's first slot: nothing sits below the trigger, no snapshot
can be restored, and the rewind replays the whole stream. A replay from the stream's start also folds every
[collective](../../fundamentals/messaging/collective-events.md) of the row's tenant again, each counted among the events
it replays, so a stream of a few dozen events in a tenant with thousands of collectives replays thousands. Which tenant
the walk reaches decides the cost, not the traffic.

Three things keep that cost visible and away from live work:

- **Per perspective.** `whizbang.perspective.received_stream_resequence.declared` is tagged with the perspective each
  rewind flagged (`perspective_name`), and each declaring pass logs one line: "Received stream re-sequence declared N
  perspective rewind(s) this pass, by perspective: ...". `StreamResequence.RewoundPerspectives` names them in the report.
- **Behind live work.** These rewinds are [repair rewinds](../../fundamentals/perspectives/rewind#repair-rewinds-yield-to-live-work):
  an instance runs at most `Whizbang:Perspectives:Rewind:MaxConcurrentRepairRewinds` of them at a time (default 1), and
  leaves the rest pending, so a sweep never holds every consumer loop.
- **The fill's progress.** The position fill reports an origin whose count of events without a position has not moved
  as [making no progress](../../resilience/stream-integrity#a-fill-that-makes-no-progress), and its answer line says how
  many events each answer gave their version.

`MaxRewindsPerPass` still caps the rewinds a pass declares; `Mode = DryRun` counts the sweep without running it.
{verified: ReceivedStreamResequenceStepTests.ADeclaringPass_CountsItsRewindsPerPerspective_AndLogsThemByPerspectiveAsync, ReceivedStreamResequenceSqlTests.AReSequencedStream_NamesThePerspectivesItRewinds_ButNotTheCollectiveSinkAsync, CollectiveReplayRunnerTests.ARewindWithoutASnapshot_CountsEveryCollectiveOfTheTenantItFoldsAgain_AmongTheEventsReplayedAsync}

## Running it {#running-it}

Resolve `IReceivedStreamResequencer` from a service's container and run a dry run first. A dry run takes no lock and
writes nothing; its report lists each stream it would re-sequence, every event's move, and how many perspectives and
snapshots the write would affect.

```csharp{title="IReceivedStreamResequencer" description="Re-sequence received streams stored out of their origin's order, dry run first" category="Operations" difficulty="INTERMEDIATE" tags=["Operations", "Infrastructure", "Streams", "IReceivedStreamResequencer", "Ordering"] tests=["ReceivedStreamResequenceSqlTests.DryRun_ReportsWhatItWouldChange_AndChangesNothingAsync", "ReceivedStreamResequenceSqlTests.Resequence_ABoundedRun_StopsWhereItSays_AndResumesFromThereAsync", "ReceivedStreamResequenceSqlTests.Resequence_ADeclaringRun_StopsAtItsCapOnRewinds_AndResumesThereAsync"]}
public sealed class ResequenceEndpoint(IReceivedStreamResequencer resequencer) {
  public async Task<string> ResequenceAsync(string operatorName, string reason, bool dryRun, Guid? resumeAfter) {
    var report = await resequencer.ResequenceAsync(new ReceivedStreamResequenceRequest {
      RequestedBy = operatorName,
      Reason = reason,
      DryRun = dryRun,                    // a dry run reads without locks and writes nothing
      MaxStreams = 10_000,                // optional: bound one run; null walks the whole store
      MaxRewinds = 500,                   // optional: stop at the stream that would pass this many rewinds
      StartAfterStreamId = resumeAfter,   // where the previous bounded run stopped
    });
    return report.Format();               // one line for the run, one per stream re-sequenced or left alone
  }
}
```

| Request field | Meaning |
|---|---|
| `RequestedBy`, `Reason` | Who asked and why; required, recorded in the log |
| `DryRun` | Report what would change and change nothing |
| `BatchSize` | Streams per batch (one transaction); default 100 |
| `MaxStreams` | The most streams one run examines; null walks the whole store |
| `MaxRewinds` | The most perspective rewinds one run declares; null declares as many as it finds. The run stops at the stream that would pass it. The first stream a run re-sequences is always taken whole. Zero or less re-sequences nothing. Not read by a dry run |
| `MaxRepeatsWithoutNewEvents` | The most times in a row this run re-sequences a stream with no new received event since its previous re-sequence; a stream that comes back past it is [held](#a-stream-that-keeps-coming-back) and reported `Held`. Null (the default) holds nothing, so an operator's run is never held, though a declaring run records every re-sequence either way. Zero holds a stream the first time it comes back. A dry run reports the holds a declaring run would make. Below 0 is refused |
| `StartAfterStreamId` | Start after this stream: a previous report's `ResumeAfterStreamId` |
| `RunId` | Identifies the run in the log; a new id by default |

An operator's run holds nothing unless it names the bound. To run by hand under the same guard as the scheduled step,
set `MaxRepeatsWithoutNewEvents` and read the held streams from `Skipped`:

```csharp{title="Run the re-sequence under the convergence guard" description="An operator's run bounded by MaxRepeatsWithoutNewEvents, as in ReceivedStreamResequenceSqlTests.Guard_PastTheBound_AStreamIsHeld_NotRewoundAgain_AndReportedEveryPassAsync: a stream that comes back past the bound is reported Held and left alone" framework="NET10" category="Operations" difficulty="INTERMEDIATE" tags=["Operations", "Streams", "IReceivedStreamResequencer", "Convergence guard"] tests=["ReceivedStreamResequenceSqlTests.Guard_PastTheBound_AStreamIsHeld_NotRewoundAgain_AndReportedEveryPassAsync", "ReceivedStreamResequenceSqlTests.Guard_AStreamReSequencedAgainWithNoNewReceivedEvents_IsRecordedAsARepeat_AndAnUnboundedRunNeverHoldsItAsync"]}
var bounded = new ReceivedStreamResequenceRequest {
  RequestedBy = "operator-1",
  Reason = "streams stored before the receive-order fix",
  MaxRepeatsWithoutNewEvents = 1,   // one repeat allowed; a stream that comes back again is held
};

var report = await resequencer.ResequenceAsync(bounded);

var repeated = report.Resequenced.Where(s => s.Repeats > 0);   // came back with no new received event
var newlyHeld = report.Skipped.Where(s => s.Reason == ResequenceSkipReason.Held && s.NewlyHeld);
```

| Report member | Meaning |
|---|---|
| `Resequenced`, `Skipped` | Each stream re-sequenced (in a dry run: that would be), with its moves, and each stream left alone, with its reason |
| `StreamResequence.PerspectivesRewound`, `StreamResequence.SnapshotsRemoved` | The perspectives flagged to replay the stream from the first event the re-sequence moved, and the snapshots removed: those at that event's version or above, or with no version ([what a re-sequence changes](#what-a-re-sequence-changes)). A dry run counts the same snapshots |
| `StreamResequence.Repeats` | How many times in a row the stream has now been re-sequenced with no new received event since the re-sequence before: 0 the first time, and after a new received event. In a dry run, what a declaring run would record. `Format()` adds `repeat {n} with no new received events` to the stream's line |
| `StreamLeftAlone.NewlyHeld` | For a `Held` stream, true on the first run that holds it; a held stream the window still marks is reported on every run after, with this false |
| `Rewinds` | The perspective rewinds the run declared, or in a dry run would declare |
| `RewindCapReached` | True when the run stopped because the next stream would have passed `MaxRewinds`; it resumes at that stream |
| `ResumeAfterStreamId` | Where the next run starts; null when the whole store was walked |

A request without who or why, with a `BatchSize` or `MaxStreams` below 1, or with a `MaxRepeatsWithoutNewEvents` below
0, is refused before anything is read.
{verified: ReceivedStreamResequenceSqlTests.Request_WithoutWhoOrWhyOrAPositiveBound_IsRefusedAsync, ReceivedStreamResequenceStepTests.ARequest_WithANegativeBoundOnRepeats_IsRefusedAsync, ReceivedStreamResequenceSqlTests.Guard_AStreamReSequencedAgainWithNoNewReceivedEvents_IsRecordedAsARepeat_AndAnUnboundedRunNeverHoldsItAsync, ReceivedStreamResequenceSqlTests.Report_Format_SaysWhatChangedAndWhatWasLeftAloneAsync, ReceivedStreamResequenceSqlTests.Resequence_WithALogger_RecordsTheRunAndEachBatch_AndAnEmptyStoreWalksNothingAsync, ReceivedStreamResequenceSqlTests.Resequence_ADeclaringRun_StopsAtItsCapOnRewinds_AndResumesThereAsync, ReceivedStreamResequenceSqlTests.DryRun_CountsTheRewindsItWouldDeclare_WhateverTheCap_AndChangesNothingAsync}

The run logs its start and each batch at Information, and its outcome at Warning, with every count. It works the same
on the EF Core and the Dapper driver. On Dapper it matters most: a Dapper read carries no origin, so a replay there
folds in stored order and only the re-sequence puts the stream right.
{verified: ReceivedStreamResequenceSqlTests.Resequence_WithANamedSchema_ReadsAndWritesThatSchemasTablesAsync, DapperStreamPurgeTests.Resequence_OnADapperMigratedDatabase_StoresAReceivedStreamInItsOriginsOrderAsync, DapperStreamPurgeTests.AddWhizbangPostgres_RegistersPurgeMarkersAndStreamPurger_BothOverloadsAsync}

## What a re-sequence changes {#what-a-re-sequence-changes}

For each stream it re-sequences, in the same transaction as the renumbering (`wh_resequence_stream_by_rule`):

- **The moved events' versions**, and nothing else about them.
- **Where the replay starts.** The re-sequence finds the lowest version it moved (the first moved slot) and the event it
  put there. Every slot below it still holds the event it held, so a fold below it is still the replay's fold, as a
  [position fill](../../resilience/stream-integrity#filling-missing-origin-positions) already reasons. The rewind
  starts at that event (migration 1392, #3134). Before, it started at the stream's first event, so a long stream
  replayed its whole history, and every side effect of that replay, to fix its last few events.
- **Snapshots.** The snapshots at the first moved version or above are removed: each holds a fold in the old order. A
  snapshot that records no version cannot say where it folded to, so it is removed too. The snapshots below the first
  moved version fold what the replay still folds there, and are kept. A dry run counts the snapshots by the same bound.
- **Perspectives.** Each perspective that reads the event at the first moved slot, or a later one, is flagged to rewind
  (the collective sink's cursor is not). Its trigger is the first such event it reads, its replay frontier is cleared,
  and that trigger is queued as work at its new version. A perspective that reads none of them folds nothing that moved:
  it is not flagged, and its snapshots are kept
  ([#3464](https://github.com/whizbang-lib/whizbang/issues/3464), migration 1880). A dry run counts by the same rule. A cursor already flagged from a lower version keeps its trigger: its rewind replays the moved slots
  too. A cursor flagged from the first moved slot or above, including one whose trigger the re-sequence itself moved,
  takes the new trigger. The [rewind](../../fundamentals/perspectives/rewind.md#a-re-sequence-rewinds-from-the-start)
  restores the latest kept snapshot below its trigger and replays from there in the new order; when the first slot of
  the stream moved, nothing sits below it and the stream replays whole. A worker that claimed work before the
  re-sequence and completes after it cannot settle the rewind: the queued trigger sits below its cursor and flags it
  again.
- **A plan that moves no event** changes no fold: it removes no snapshot and rewinds nothing.

{verified: ReceivedStreamResequenceSqlTests.Resequence_APerspectiveThatReadsNothingFromTheFirstMovedEvent_IsLeftAsItIs_WithItsSnapshotsAsync, ReceivedStreamResequenceSqlTests.Resequence_APerspectiveThatReadsOnlyALaterEvent_RewindsFromItAsync, ReceivedStreamResequenceSqlTests.Resequence_ATailOnlyMove_KeepsTheSnapshotsBelowTheFirstMovedEvent_AndRewindsFromItAsync, ReceivedStreamResequenceSqlTests.Resequence_AMoveAtTheStreamsStart_StillRewindsFromTheStartAsync, ReceivedStreamResequenceSqlTests.Resequence_ACursorFlaggedBelowTheFirstMovedEvent_KeepsItsTrigger_AndOneFlaggedAboveItTakesTheNewOneAsync, ReceivedStreamResequenceSqlTests.Apply_APlanThatMovesNoEvent_RemovesNoSnapshot_AndRewindsNothingAsync, ReceivedStreamResequenceSqlTests.Resequence_RewindsEveryPerspectiveOfTheStreamFromItsStart_AndLeavesTheCollectiveSinkAloneAsync, ReceivedStreamResequenceSqlTests.Apply_ACompletionThatRacesTheFlag_LeavesTheRewindAskedForAsync, ReceivedStreamResequenceSqlTests.DryRun_ReportsWhatItWouldChange_AndChangesNothingAsync}

A stream whose tail is stored against its origin's commit order, with snapshots at versions 1, 2 and 3 and one that
records no version:

| Version | Stored before | Stored after | Snapshot |
|---|---|---|---|
| 1 | a | a | Kept |
| 2 | b | b | Kept |
| 3 | d | c | Removed: the first moved slot; `c` is the trigger, queued at version 3 |
| 4 | c | d | |
| (none) | | | Removed: it records no version |

The run reports two snapshots removed, and so does a dry run of the same stream.
{verified: ReceivedStreamResequenceSqlTests.Resequence_ATailOnlyMove_KeepsTheSnapshotsBelowTheFirstMovedEvent_AndRewindsFromItAsync}

One case is not covered: if the event at the first moved slot is itself being applied by a worker at the moment the
re-sequence commits, that worker's completion consumes the queued trigger. For a stream stored before the fix, that
event was applied long ago.

**Audit records keep the stream position they recorded.** An `EventAudited` record states where its event was stored
when it was audited; that is a fact about the store at that time, and an audit trail is not rewritten. The record also
carries the event's id, which does not change, so the event is found by its id. The run's report (and its Warning log
line) lists every move with its old and new version.

Cached copies of a version (a stream position a client kept, a version-based wait) see the new numbering on their next
read.

### A plan made by another rule {#a-plan-made-by-another-rule}
{verified: ReceivedStreamResequenceSqlTests.Apply_APlanMadeByAnotherRuleThanTheOneInForce_ChangesNothing_SoAMixedFleetStoresOneOrderAsync, ReceivedStreamResequenceSqlTests.Apply_AnEarlierReleasesCall_WhichNamesNoRule_IsAppliedOnlyWhileRuleOneIsInForceAsync}

This release applies a plan with `wh_resequence_stream_by_rule`, which takes the stream order rule its caller planned
by. `wh_resequence_stream`, the function an earlier release calls, keeps its argument list and applies the plan as one
made by rule 1. When the rule named is not the rule in force, the function answers `rule_changed` and writes nothing:
no version, no snapshot, no rewind. The run reports the stream as `Changed`, and the next run plans it again by the
rule then in force.

The rule travels in a function of its own name, not in one more parameter of `wh_resequence_stream`: a second
argument list for one name is a second function beside the first, and a replay of an earlier migration that defines
the name would leave both.

This is what keeps a mixed fleet to one stored order. While rule 1 is in force every instance, of either release, plans
and stores the same thing. Once rule 2 is in force, an instance of an earlier release that started late still plans by
rule 1, and its plan is not applied, so it cannot store a stream back
([the rule version](../../fundamentals/event-store/origin-version-order#the-rule-version)).

## What is left alone {#what-is-left-alone}

An out-of-order stream in one of these shapes is reported with its reason and not touched:

| Reason | Why | What to do |
|---|---|---|
| `Busy` | Another transaction held the stream's lock: it was being written | Run again |
| `Changed` | An event moved or went between the read and the write, by a path that does not take the stream's lock; or the plan was made by another [stream order rule](#a-plan-made-by-another-rule) than the one in force when it was applied | Run again |
| `Ephemeral` | The stream holds ephemeral events, whose history is reaped, so its perspectives cannot replay it from the start | Nothing; replay already folds origin order within what is kept |
| `Collective` | The stream holds collective events, whose sink queue follows the stored version | Nothing |
| `Archived` | Part of the stream's history is archived, and the archive keeps the versions it was written with | Nothing |
| `Held` | The stream came back again with no new received event after `MaxRepeatsWithoutNewEvents` re-sequences in a row: it [never settles](#a-stream-that-keeps-coming-back), so it is not re-sequenced or rewound again | Find what stores it out of order again. A new received event releases it, and so does a run without the bound |

{verified: ReceivedStreamResequenceSqlTests.Resequence_EphemeralCollectiveAndArchivedStreams_AreLeftAloneAndReportedAsync, ReceivedStreamResequenceSqlTests.Resequence_AStreamBeingWritten_IsReportedBusy_AndARerunFixesItAsync, ReceivedStreamResequenceSqlTests.Resequence_AnEventRemovedByAPathThatTakesNoStreamLock_LeavesTheStreamForARerunAsync, ReceivedStreamResequenceSqlTests.Guard_PastTheBound_AStreamIsHeld_NotRewoundAgain_AndReportedEveryPassAsync}

## Related

- [Perspective rewind: replay ordering](../../fundamentals/perspectives/rewind.md#replay-ordering): the rule the
  re-sequence stores
- [Origin version order](../../fundamentals/event-store/origin-version-order): the rule within one origin's stream, the
  version of it in force, and how received history is given the versions the repair reads
- [Purging streams: refiling composite children](purging-streams.md#refiling-composite-children): the other repair for
  receivers that stored events before a receive fix
- [Perspectives: rebuild](../../fundamentals/perspectives/perspectives.md#rebuild)
- [Migrations](migrations.md): migration 555 adds the window, the lock helper and the apply; migration 1203 makes
  both follow the stream order rule in force; migration 1391 adds the one order the window and the plan read; migration
  1392 rewinds from the first moved event and keeps the snapshots below it

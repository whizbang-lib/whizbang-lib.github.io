---
title: Re-sequencing Received Streams
pageType: guide
version: 1.0.0
category: Infrastructure
order: 13
description: >-
  Store a received stream that was stored out of its origin's order back in that order, in place: each origin's events
  take the versions they already hold in the origin's order, local events stay put, the stream's perspectives replay it
  from its start, and the run is bounded, never waits on a writer, caps the rewinds it declares, can be repeated, and
  has a dry run
tags: >-
  operations, streams, ordering, received events, origin order, origin stream version, re-sequence, repair, dry run,
  rewind, IReceivedStreamResequencer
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
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.Window.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ReceivedStreamResequenceStepTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReceivedStreamOrderTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperStreamPurgeTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/ReceivedStreamOrderVersionFirstTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceivedStreamResequenceSqlTests.VersionFirst.cs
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

The order is the replay's own rule (`ReplayEventOrder`); the re-sequence calls the same code, so the stored order and
the replay order cannot disagree. Within one origin that rule has a version, and the re-sequence plans by the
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
555). A stream is read only when the window marks it. The window is a candidate filter: the planner
(`ReceivedStreamOrder`) decides the moves, so the window must never miss a stream the planner would move, and may mark
one it then leaves alone.

| Rule in force | A stream is a candidate when, for one origin |
|---|---|
| 1 | A later version holds a lower event id, or a later event with an origin sequence holds a lower one |
| 2 (migration 1203) | Its versioned events are out of version order; or its events without a version are out of rule 1's order among themselves; or an event without a version is misplaced against the versioned ones (a versioned event stored before it carries a higher commit sequence, or the versioned event stored just after it does not) |

A stream in none of these shapes is already in its origins' order. Under rule 2 a stream in version order is no
candidate, whatever its commit sequences say. The window can mark a stream whose order is right (under rule 1,
positioned events in their origin's order whose ids run backward); the re-sequence then reads it and moves nothing.
{verified: ReceivedStreamResequenceSqlTests.Window_MarksEveryStreamThePlannerWouldMove_AndNoStreamInOrder_OverEveryArrangementAsync, ReceivedStreamResequenceSqlTests.Resequence_AStreamTheWindowMarksWhoseOrderIsRight_IsNotMovedAsync, ReceivedStreamResequenceSqlTests.Resequence_StreamsAlreadyInOrder_AreExaminedAndLeftUntouchedAsync, ReceivedStreamResequenceSqlTests.Window_UnderRuleTwo_MarksEveryStreamThePlannerWouldMove_AndNoPureStreamInOrderAsync}

**A window reads its own streams, nothing else of the store** (migration 1328, #3087). The window gathered the store's
distinct streams after the walk's position and joined them to the event table for their received events. Under the
generic plan a prepared caller settles into, or on a store whose statistics trail a bulk load, that join was planned as
a scan of the whole event table, so at production volume every window of a hundred streams read the store about twice.
The window now finds its streams one index descent at a time (the first stream after the last, through
`idx_event_store_stream`), reads each stream's received events by that stream's own probe of the same index, whatever
the statistics say, and reads the stream order rule once per call. What it marks, its skip reasons and its order are
unchanged, and no index is added.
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

```json{title="Configure the scheduled re-sequence" description="The defaults: on, a lap an hour, at most 1,000 streams a cycle, storing and rewinding at most 100 perspective rewinds a pass" category="Configuration" difficulty="BEGINNER" tags=["Operations","Configuration","Ordering"] tests=["ReceivedStreamResequenceStepTests.TheDefaults_RunTheRepair_HourlyInBoundedCyclesAsync","ReceivedStreamResequenceStepTests.TheDefaults_DeclareTheRewinds_CappedPerPassAsync","ReceivedStreamResequenceStepTests.TheTurnkeyPipeline_BindsTheOptionsFromConfiguration_AndValidatesThemAsync"]}
{
  "Whizbang": {
    "ReceivedStreamResequence": {
      "Enabled": true,
      "Interval": "01:00:00",
      "BatchSize": 100,
      "MaxStreamsPerCycle": 1000,
      "Mode": "Declare",
      "MaxRewindsPerPass": 100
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

An `Interval`, `BatchSize` or `MaxStreamsPerCycle` that would walk nothing or spin is refused at host start.

The scheduled step binds all six keys from configuration.
{verified: ReceivedStreamResequenceStepTests.TheTurnkeyPipeline_BindsTheOptionsFromConfiguration_AndValidatesThemAsync, ReceivedStreamResequenceStepTests.TheDefaults_DeclareTheRewinds_CappedPerPassAsync}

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
| `StartAfterStreamId` | Start after this stream: a previous report's `ResumeAfterStreamId` |
| `RunId` | Identifies the run in the log; a new id by default |

| Report member | Meaning |
|---|---|
| `Resequenced`, `Skipped` | Each stream re-sequenced (in a dry run: that would be), with its moves, and each stream left alone, with its reason |
| `Rewinds` | The perspective rewinds the run declared, or in a dry run would declare |
| `RewindCapReached` | True when the run stopped because the next stream would have passed `MaxRewinds`; it resumes at that stream |
| `ResumeAfterStreamId` | Where the next run starts; null when the whole store was walked |

A request without who or why, or with a `BatchSize` or `MaxStreams` below 1, is refused before anything is read.
{verified: ReceivedStreamResequenceSqlTests.Request_WithoutWhoOrWhyOrAPositiveBound_IsRefusedAsync, ReceivedStreamResequenceSqlTests.Report_Format_SaysWhatChangedAndWhatWasLeftAloneAsync, ReceivedStreamResequenceSqlTests.Resequence_WithALogger_RecordsTheRunAndEachBatch_AndAnEmptyStoreWalksNothingAsync, ReceivedStreamResequenceSqlTests.Resequence_ADeclaringRun_StopsAtItsCapOnRewinds_AndResumesThereAsync, ReceivedStreamResequenceSqlTests.DryRun_CountsTheRewindsItWouldDeclare_WhateverTheCap_AndChangesNothingAsync}

The run logs its start and each batch at Information, and its outcome at Warning, with every count. It works the same
on the EF Core and the Dapper driver. On Dapper it matters most: a Dapper read carries no origin, so a replay there
folds in stored order and only the re-sequence puts the stream right.
{verified: ReceivedStreamResequenceSqlTests.Resequence_WithANamedSchema_ReadsAndWritesThatSchemasTablesAsync, DapperStreamPurgeTests.Resequence_OnADapperMigratedDatabase_StoresAReceivedStreamInItsOriginsOrderAsync, DapperStreamPurgeTests.AddWhizbangPostgres_RegistersPurgeMarkersAndStreamPurger_BothOverloadsAsync}

## What a re-sequence changes {#what-a-re-sequence-changes}

For each stream it re-sequences, in the same transaction as the renumbering (`wh_resequence_stream_by_rule`):

- **The moved events' versions**, and nothing else about them.
- **Snapshots.** Every snapshot of the stream is removed: each one holds a fold in the old order.
- **Perspectives.** Every perspective cursor on the stream, except the collective sink's, is flagged to rewind, with the
  stream's first event as the trigger and its replay frontier cleared, and that trigger is queued as work. With no
  snapshot below the first event, the [rewind](../../fundamentals/perspectives/rewind.md#a-re-sequence-rewinds-from-the-start)
  replays the whole stream in its new order. A worker that claimed work before the re-sequence and completes after it
  cannot settle the rewind: the queued trigger sits below its cursor and flags it again.

{verified: ReceivedStreamResequenceSqlTests.Resequence_RewindsEveryPerspectiveOfTheStreamFromItsStart_AndLeavesTheCollectiveSinkAloneAsync, ReceivedStreamResequenceSqlTests.Apply_ACompletionThatRacesTheFlag_LeavesTheRewindAskedForAsync, ReceivedStreamResequenceSqlTests.DryRun_ReportsWhatItWouldChange_AndChangesNothingAsync}

One case is not covered: if the event that becomes the stream's first is itself being applied by a worker at the moment
the re-sequence commits, that worker's completion consumes the queued trigger. For a stream stored before the fix, that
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

{verified: ReceivedStreamResequenceSqlTests.Resequence_EphemeralCollectiveAndArchivedStreams_AreLeftAloneAndReportedAsync, ReceivedStreamResequenceSqlTests.Resequence_AStreamBeingWritten_IsReportedBusy_AndARerunFixesItAsync, ReceivedStreamResequenceSqlTests.Resequence_AnEventRemovedByAPathThatTakesNoStreamLock_LeavesTheStreamForARerunAsync}

## Related

- [Perspective rewind: replay ordering](../../fundamentals/perspectives/rewind.md#replay-ordering): the rule the
  re-sequence stores
- [Origin version order](../../fundamentals/event-store/origin-version-order): the rule within one origin's stream, the
  version of it in force, and how received history is given the versions the repair reads
- [Purging streams: refiling composite children](purging-streams.md#refiling-composite-children): the other repair for
  receivers that stored events before a receive fix
- [Perspectives: rebuild](../../fundamentals/perspectives/perspectives.md#rebuild)
- [Migrations](migrations.md): migration 555 adds the window, the lock helper and the apply; migration 1203 makes
  both follow the stream order rule in force

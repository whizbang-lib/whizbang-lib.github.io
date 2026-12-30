---
title: Integrity Convergence Harness
pageType: guide
version: 1.0.0
category: Resilience
order: 6
description: >-
  How a stream-integrity change is proven before it merges: the convergence harness runs the whole engine over real
  service pairs to a fixed point and names every remaining blocker, and the era matrix holds, for every mechanism and
  every historical data era, a test or the reason none is needed.
tags: 'stream-integrity, convergence, harness, snapshot, era-matrix, liveness, testing, contributors'
codeReferences:
  - src/Whizbang.Core/Workers/IntegrityAuditWorker.cs
  - src/Whizbang.Core/Workers/RepairDrainWorker.cs
  - src/Whizbang.Core/Workers/IntegrityLedgerRecheckWorker.cs
  - src/Whizbang.Data.Postgres/OriginPositionFillStep.cs
  - src/Whizbang.Data.Postgres/VerifiedPlacementStep.cs
  - src/Whizbang.Data.Postgres/IntegrityExclusionStep.cs
  - scripts/integrity/Export-ConvergenceSnapshot.ps1
  - scripts/integrity/convergence-snapshot-export.sql
  - scripts/integrity/convergence-snapshot-tables.json
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/StatementWorkMeter.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceRunner.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/IntegrityEras.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceScenarios.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/IntegrityEraMatrix.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/IntegrityEntryPoints.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TwoServiceHarness.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceScenarioTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceSnapshotTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceSnapshotSpecGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/IntegrityEraMatrixGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/IntegrityEraFixtureTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceCapabilityTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceWarningsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceVerdictTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceRunnerAskCountTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceDrillDownTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceDrillDownFindingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceGapAlarmsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceRewriteTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergencePurgedBeforeReceiptTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceUncomparableStreamTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceStreamStartTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceLaneSplitTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceAnonymizedSnapshotTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceProductionVolumeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/StatementWorkMeterTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceStepFailureTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ReadModelVerdict.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/SoftDeleteConvergenceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveHarness.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveStampingConvergenceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveStampingRetentionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveCoverageSoftDeleteTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveCoverageAbsenceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveCoverageRaceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveOptionsRecaptureTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectivePayloadLossTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/LegacyDuplicateCleanupConvergenceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceLocalRebuildTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceOriginUpgradeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceMessageSecurityTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceHeldSealTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceExclusionLifetimeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceReceivedDerivedIdTailTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/ConvergenceOriginArchivedHeldHistoryTests.cs
lastMaintainedCommit: '4bbbfc6f1'
---

# Integrity convergence harness

[Stream integrity](/v1.0.0/resilience/stream-integrity) seals a consumer against an origin only when every check
agrees, so a deployed pair shows only the first thing holding it. For a while, defects were found one layer at a
time: ship a fix, deploy, see what blocks next. The convergence harness closes that loop in a test. It loads a pair of
services, runs every integrity mechanism of the engine on an injected clock until nothing changes, and reports, per
pair, either "sealed to the origin's head" or every remaining blocker with its reason.

Every stream-integrity change is proven by it before it merges: the harness converges on the scenario set with the
change, and did not without it. The [era matrix](#the-era-matrix) holds the other half: every integrity mechanism
meets every historical data shape an earlier release wrote, in a test or with a written reason it cannot.

## What a run does {#what-a-run-does}

```mermaid{caption="A convergence run: the cycle repeats a day apart until the pair is quiescent or the run is spent; the census then says where the pair ended and why." tests=["ConvergenceScenarioTests.Scenario_RunToItsFixedPoint_ReachesTheVerdictItRecordsAsync"]}
flowchart LR
  load["Load a pair<br/>(scenario or snapshot)"] --> cycle
  subgraph cycle["One cycle (clock + 1 day)"]
    direction TB
    a["origin: close epochs, checkpoint"] --> b["consumer: close epochs, audit"]
    b --> c["repair drain"] --> d["ledger re-check"]
    d --> e["origin-position fill"] --> f["verified placement"] --> g["exclusions"]
  end
  cycle --> q{"progress or churn<br/>this cycle?"}
  q -- "yes, cycles left" --> cycle
  q -- "quiet twice / run spent" --> census["Census of both stores"]
  census --> verdict["Verdict + report"]
```

1. **Load a pair.** An origin and a consumer over two real PostgreSQL stores, with the real integrity receptors
   between them. A scenario builds the pair from synthetic data through the engine's own write paths; a snapshot loads
   one exported from a real system ([below](#exporting-a-snapshot)).
2. **Run the cycle.** Each mechanism runs once through its own entry point: the maintenance worker's epoch closure,
   the checkpoint, the audit worker, the repair drain, the ledger re-check, the origin-position fill, verified
   placement and the exclusion step, then, on both sides, metadata distillation and every maintenance step that settles
   old data (written-here restoration, misattributed-origin correction, the archived position index, the purge-marker backfill, the
   received-stream re-sequence, the superseding and ephemeral history steps, the lifecycle and id-lane backfills), the
   archive restore step and the stream disposition. Whatever a step sends travels the wire to the other side, where it
   is recorded in the integrity delivery queue and handled by that side's drain, as a deployed service handles it, until
   the wire is quiet. A redelivery bundle that carries no event is still committed and reconciled, as the inbox worker
   commits and reconciles an empty composite: an answer that names what it cannot bring (types the origin does not
   serve, #2703; streams it purged, #3052) arrives that way, and a harness that skipped empty bundles never let such an
   answer reach the consumer's ledger. A side can archive to the table or to an in-memory object store through the engine's object
   archive coordinator. The clock moves a day per cycle, so every daily re-ask, back-off and
   re-check falls due exactly when its cycle runs. Nothing waits on real time.
3. **Repeat to a fixed point.** After each cycle the harness hashes both stores, table by table, into **progress**
   (an event stored, a position filled, a placement made, a ledger row opened or given up, the seal advanced) and
   **churn** (an attempt counter, an answer count, an ask's time, a walk's cursor). Columns that change every cycle by
   design, such as a received checkpoint's time, are **heartbeat** and count as neither. A position walk that rewrites
   its row on a lap that asks nothing is churn, by the owner's ruling: a lap with nothing to do should leave no write.
   Since #3029 such a lap [parks the walk](/v1.0.0/resilience/stream-integrity#a-walk-with-nothing-to-ask-parks) with
   one write, so a pair whose walk has nothing to ask goes quiet. A state the pair has been in
   before is not progress either: a repair that gives up, is re-armed and gives up again returns the pair to where it
   was, and counts as churn. Two cycles in a row with
   neither progress nor churn: the pair is quiescent. A run that never goes quiet stops after 20 cycles and is judged
   by its last three.
4. **Take the census.** An oracle over the two stores' rows, independent of the engine's own bookkeeping, matches every
   event the origin wrote (live, archived, or purged with its position kept) to what the consumer holds, by id, by
   legacy composite-child identity and by purge, and classifies everything above the seal that does not match. Below
   the seal it must find nothing: a difference there is a seal over a mismatch, the one outcome that is never allowed.
   An event the census cannot position (purged before positions were kept, and never placed) that the seal has passed
   anyway is listed as unsettled rather than blocking: the engine's own folds accounted for it, and the report says so.
   A stream whose stored digest differs from the origin's only by composite children placed at the origin's positions
   is listed as **known, explained by placement** (#3035), and only when the census's own arithmetic and the engine's
   stored-digest heal both agree that the placements explain the difference exactly. An event this side excluded is
   settled wherever it is held, and an event the consumer's prefix truncate archived without its origin or position (as
   every truncate did before migration 1277, #3054) is counted as held at the position its id has at the origin.

## The verdict {#the-verdict}

Each run ends in a verdict with four parts, and a fifth when the run has [capabilities](#capabilities).

| Part | Values |
|---|---|
| Outcome | **Sealed** (the seal reached the origin's sealable head: the end of its closed epochs) or **Stopped** |
| First blocker | for a stopped pair, the lowest blocking position's kind, from the table below |
| Liveness | **NoFixedPoint**, **RepeatsWithoutProgress**, **RepeatedAsk**, **DuplicateAskWithinACycle**, **AskedPastTheBound**, **EscalatedMoreThanOnce**, **WarnsWithoutProgress**, **IntegrityTrafficBecameHandlerWork**, **FalseGapAlarm**, **RememberedButNotHeld**, **DrillDownNamedNoStream**, **MaintenanceStepFailed** ([below](#liveness-findings)) |
| Sealed over a difference | must be false: a difference below the seal, or, on a sealed pair, a blocker the census could not position: an event the seal passed that nobody positioned, placed or excluded with a recorded reason (#3014). A blocker positioned at or above the seal was not passed by it, so a pair sealed to its sealable head with an open epoch above it is not sealed over |
| Capability findings | what a run's [capabilities](#capabilities) found; none without them |

A pair **converges** when it is sealed to the origin's head, nothing is sealed over, liveness is clean and no capability
found anything. Every scenario asserts exactly that. The verdict's own rule is pinned case by case: a positioned blocker
at or above a sealed pair's seal is not sealed over, an unpositioned one is, a blocker below the seal always is, and a
stopped pair names its first blocker
{verified: ConvergenceVerdictTests.APositionedBlockerAtOrAboveTheSeal_OfASealedPair_IsNotSealedOverAsync, ConvergenceVerdictTests.AnUnpositionedBlocker_OfASealedPair_IsSealedOverAsync, ConvergenceVerdictTests.ABlockerBelowTheSeal_IsSealedOver_WhetherOrNotThePairIsSealedAsync, ConvergenceVerdictTests.AStoppedPair_NamesItsFirstBlocker_AndIsNotSealedOverByAnUnpositionedOneAsync}.

### Blocker kinds {#blocker-kinds}

| Kind | What the census found | Issues |
|---|---|---|
| NeverReceived | The origin wrote the event; the consumer holds nothing for it. | |
| MissingFromArchivedStream | As above, and the consumer archived the stream, so a redelivery is refused. | #2993 |
| HeldWithoutPosition | The consumer holds the event without the origin's position. | #2544 |
| PositionMismatch | The consumer holds the event at a position the origin did not write it at. | |
| LegacyChildUnplaced | The consumer holds a composite child under the id it derived before #2266, unpositioned. | #2962 |
| LegacyChildUnplacedBesideExcludedDuplicate | As above, beside an excluded duplicate of the same composite. | #2991 |
| LegacyChildPlacedUnderItsLegacyId | Placed at the origin's position, but a fold still hashes the legacy id: no origin id was recorded for the child, or the recorded placements do not explain the stored digest exactly. A stream they do explain is listed as known, not blocking. Accepted as a stop only while a side runs an earlier release: with both sides on this one the origin names the child's id and the consumer asks for it, so the pair must seal past it (round 11) {verified: ConvergenceVerdictTests.AStopAtALegacyChildPlacedUnderItsLegacyId_IsAcceptedOnlyWithAnEarlierReleaseOnASideAsync, ConvergenceVerdictTests.AStopAtAnotherNamedBlocker_IsStillAccepted_AndAnUnexplainedOneNeverAsync}. | #2991, #3035, #3067 |
| PurgedBeforePositionsKeptUnplaced | An event of a stream the origin purged before it kept positions, neither positioned nor placed. | #2967, #2979 |
| UnknownToOrigin | An event the origin never stored under any id the census can relate it to. | #2818 |
| OwnEventHeldAsReceived | The origin holds an event of a type it owns as received from the consumer: its own history the consumer sent back. Read from the origin's rows, on a pair whose origin receives the reverse path on this release; unpositioned, so a sealed pair holding one is sealed over a difference. | #3246 |
| EpochAnswerOverOneChunk | No difference in the stores, and the sealed epoch the seal stands in holds more (tenant, type) buckets of the consumed types, counted from the origin's rows, than one manifest chunk carries, so its answer goes out in several chunks and only an answer assembled from all of them certifies it. The detail names the seal stop the engine recorded (`epoch_answer_over_one_chunk`). Accepted as a stop only from an origin on an earlier release, whose chunks name no answer {verified: ConvergenceChunkedEpochTests.AnEarlierOrigin_LeavesTheSealHeldAtTheEpochRicherThanOneChunk_WithItsStop_NeverCertifyingItAsync}. | #3293 |
| Unexplained | No difference in the stores, yet the seal stopped short. Always a defect in the engine or the harness. | |

<a id="liveness"></a>

### Liveness findings {#liveness-findings}

A liveness finding fails a run however the census ends: the engine kept working without converging, or said something
was wrong that was not. The detectors judge from the two stores' rows, the wire and the engine's log, never from the
engine's own counts, so a detector cannot share the mistake it looks for.

- **NoFixedPoint**: progress still changed at the end of the run.
- **RepeatsWithoutProgress**: at the end of the run, churn still moved while nothing progressed: a retry, a re-ask or
  a walk that neither advances nor escalates.
- **RepeatedAsk**: the same ask (kind, range, cursor and subjects) sent in more than one of the last cycles. The
  audit's scheduled windowed ask is a heartbeat and does not count; drill-downs, position asks, redeliveries,
  narrowing and re-checks do.
- **DuplicateAskWithinACycle**: the same request (origin, subjects, kind) sent more than once in one cycle (#3016). A
  cycle's requests are counted kind by kind: manifest asks, redeliveries and position asks each past their own count
  before the cycle. Counted from one combined list, earlier cycles' requests were read as new, and no scenario has sent
  a request twice in a cycle since that was corrected
  {verified: ConvergenceRunnerAskCountTests.OneRequestACycle_BesideTheAuditsManifestAsks_IsNeverReportedAsSentTwiceInACycleAsync}.
  The engine drops such a repeat before it is sent and counts it
  ([one request per cycle](/v1.0.0/resilience/stream-integrity#one-request-per-cycle)).
- **AskedPastTheBound**: an event asked of its origin more often than the unknown-answer bound allows. After
  `UnknownAnswersBeforeResolution` unknown answers, a run of N cycles may ask it at most log2(N) + 1 more times, which a
  limit or an exponential back-off satisfies and a daily re-ask does not (#3015).
- **EscalatedMoreThanOnce**: the same escalation to an operator raised in more than one cycle; an event escalates once
  (#3015).
- **WarnsWithoutProgress**: the same warning logged in two or more cycles that moved nothing
  ([the repeated-warning detector](#the-repeated-warning-detector)).
- **IntegrityTrafficBecameHandlerWork**: a redelivered event the consumer already stored was queued as new,
  dispatchable inbox work (#3007).
- **FalseGapAlarm** (the false-gap detector): the consumer's checkpoint receptor warned of a CONFIRMED integrity gap for
  a window the consumer held completely (#3045). Each such warning is judged against the two stores at the moment it is
  logged: when every event the origin wrote in the window, of the warned type and tenant, that it delivers at least once
  is held under the origin's id, archived or excluded, there is no gap, and the warning would send an operator and the
  repair after events that are present. A window missing an event is a real gap and is not flagged, and a line that is
  not the confirmed-gap warning is never judged
  {verified: ConvergenceGapAlarmsTests.Judge_AWindowTheConsumerHoldsWhole_IsAFalseAlarm_AndOneMissingAnEvent_IsNotAsync, ConvergenceGapAlarmsTests.Judge_ALineThatIsNotTheCheckpointsConfirmedGap_IsNeverJudgedAsync}.
  The engine's side of it: [every count a comparison sets beside another reads one rule](/v1.0.0/resilience/stream-integrity#one-eligibility-rule).
- **RememberedButNotHeld** (the deduplication detector): the consumer's deduplication remembers an event the origin
  wrote that the consumer holds in no form (not stored, archived, in its inbox, dead-lettered or excluded), in the state
  the run began in or after any cycle (#3044). Such a row is one the engine committed without its event, or kept after
  removing it, and every redelivery and repair of the event is a duplicate to a store that trusts deduplication. The
  engine's side of it: [a deduplication row never outlives an event the engine never stored](/v1.0.0/resilience/stream-integrity#remembered-but-missing).
- **DrillDownNamedNoStream**: the type-level fold of a window mismatches and the stream-level drill-down names no
  stream (#3034, #3037). The pair did not seal, and in the run's last cycles the consumer's audit drilled down to stream
  level while no repair, no position ask and no whole-stream ask named anything: the two folds disagree with nothing to
  show for it, so nothing more is asked and the seal never passes the window. The census alone reads that state as
  `Unexplained`. An origin's answer that names a stream it cannot compare (#3054) counts as a drill-down that named one,
  since the engine then records the stream once instead of drilling again. A sealed pair, a stopped pair that never
  drilled down, and one whose drill-down named a stream are not flagged
  {verified: ConvergenceDrillDownTests.AStoppedPair_ThatDrilledDownAndNamedNothing_IsFlaggedAsync, ConvergenceDrillDownTests.ASealedPair_IsNotFlagged_WhateverItsLastCyclesAskedAsync, ConvergenceDrillDownTests.AStoppedPair_ThatNeverDrilledDown_IsNotFlaggedAsync, ConvergenceDrillDownTests.AStoppedPair_WhoseDrillDownNamedAStream_IsNotFlaggedAsync},
  and a type fold no stream accounts for is reported as one
  {verified: ConvergenceDrillDownFindingTests.ATypeFoldNoStreamAccountsFor_IsReportedAsADrillDownThatNamedNoStreamAsync}.

- **MaintenanceStepFailed**: a step threw in two consecutive cycles (#3068, #3087). The runner runs each step as the
  maintenance worker does: a step that throws is recorded and the cycle goes on, so every other step still runs. A step
  that keeps throwing never does its work, and nothing repeats for the other detectors to see, so the second failure in
  a row is a finding of its own, naming the step and what it threw. A step that throws once and then succeeds is none.
  This is how a source that timed out every cycle on a shared dev deployment would have shown in the harness; the engine's
  side of it is [a task that keeps failing is reported](/v1.0.0/operations/infrastructure/maintenance#a-task-that-keeps-failing-is-reported)
  {verified: ConvergenceStepFailureTests.AStepThatFailsEveryCycle_IsALivenessFinding_AndTheOtherStepsStillRunAsync, ConvergenceStepFailureTests.AStepThatFailsOnce_ThenSucceeds_IsNoFindingAsync}.
### Reading a report {#reading-a-report}

A failing scenario prints its report. It names the verdict, the seal and how far the origin can be sealed, every
blocker grouped by kind with up to three examples and what the engine recorded about each (answers, placements,
exclusions), repeated and duplicate asks, the ledger's open rows, a line per cycle naming the tables that progressed or
churned, and the last cycle's engine log, so the engine's own account ("the first unproven position lies in [20, 30)")
sits next to the census's.

## The read-model verdict {#the-read-model-verdict}

{verified: SoftDeleteConvergenceTests.Delete_MovesTheRecordAside_AndConvergesAsync, SoftDeleteConvergenceTests.SeveralLives_AcrossBatches_ConvergeAsync, SoftDeleteConvergenceTests.AnArchivedLife_StaysArchivedThroughEveryRewindAndTheRebuild_AndConvergesAsync, CollectiveStampingConvergenceTests.H01_SinkLate_LiveRewindAndRebuildAllHoldTheResetAfterTheLaterCreditAsync, CollectiveStampingConvergenceTests.H02_RunnerLate_WithASnapshotTakenAfterTheReset_AllHoldFiveAsync}

The integrity verdict says whether a consumer holds the origin's events. A second verdict says whether a **read model**
is a function of its history: at quiescence, a stream's records as live application left them equal the records

- a rewind from the stream's first event produces,
- a rewind from **each** of the stream's snapshots produces (the event after the snapshot triggers it, so that snapshot
  is the one the rewind starts from), and
- a rebuild produces.

Every record of the stream is compared: its life key (`deleted_id`), when it was deleted, and its document, so a
missing, extra or different [life](../fundamentals/perspectives/perspectives-with-actions#a-perspective-record-has-lives)
fails it as surely as a wrong field. A scenario asserts the verdict converges, and its report names each rewind or
rebuild that produced different records. The soft-delete scenarios (`SoftDeleteConvergenceTests`) take it over an
orders perspective: a delete, events after it, an undelete and its conflict, a new life, a purge of every life, a
record archived on its own, the `[SoftDeleteMarker]` backfill, and an earlier release writing while the key migration
runs ([#3063](https://github.com/whizbang-lib/whizbang/issues/3063)).

### The collective scenarios {#collective-scenarios}

The collective scenarios take the same verdict over every model with collectives
([#3028](https://github.com/whizbang-lib/whizbang/issues/3028)), with the sink and the runner interleaved by signals,
never by timing. Each edge case of the stamping design is a scenario, numbered H1 onward, written before the code it
proves:

| Class | Scenarios | Covers |
|---|---|---|
| `CollectiveStampingConvergenceTests` | H1 to H15 | A late sink and a late runner, history changes before and after a decision (H3 to H8), a removal under an anchor (H7), new streams after an apply (H9, H10), a record's lives (H11), a retried and recovered apply, two handlers, an ordering key, two models |
| `CollectiveStampingRetentionTests` | H16 to H30 | Anchors archived or purged, blue-green rebuilds, the mixed fleet (H19), the stamp sequence's order across backends (H28), a snapshot above a re-decision point (H30), the stamp prune and the retention gates (H17, H21), an evicted record's stamps (H26), a record archived and restored (H27), and settling a legacy collective (H29) |
| `CollectiveCoverageSoftDeleteTests` | H39 to H41, H43, H44 | Soft-deleted records under each [coverage](../fundamentals/messaging/collective-events#coverage) treatment |
| `CollectiveCoverageAbsenceTests`, `CollectiveCoverageRaceTests` | H31 to H38, H42, H44 to H52 | Records that were [away](../fundamentals/messaging/collective-events#absences) (archived, dropped, evicted) and their catch-up, capped (H44) and across tenants (H46), and the races between a departure or a return and a batch, in both orders (H33 to H35, H42) |
| `CollectiveOptionsRecaptureTests` | H53 to H62 | Layered options and the record of what an apply ran with; fingerprint mismatches and recapture |
| `CollectivePayloadLossTests` | | A stamped collective that cannot be read, a legacy collective whose payload is gone, and a stamped collective an operator forced away |

Every scenario was written first and stayed red until its phase landed, as the owner decided for every harness
scenario. Each phase now asserts convergence: stamping and stamped replay, deciding again after a history change,
coverage `Defer` and `Skip` with the catch-up of records that were away (the lock-free departure's races among them),
stamp retention and the collective-stream gates, recapture, and settling legacy collectives.
{verified: CollectiveStampingConvergenceTests.H05_LateArrivalBeforeTheCutOfARowNotReached_ReDecidesItReachedAndStampsItAsync, CollectiveStampingConvergenceTests.H07_RewriteRemovesTheAnchor_ReDecidesAtTheCommitOrderCutOfTheAnchorAsync, CollectiveStampingRetentionTests.H28_TwoBackendsStampingOneRow_TheOrderHoldsWithCacheOneAsync, CollectiveCoverageSoftDeleteTests.H39_SoftDeletedRow_Apply_IsReachedInPlace_AndStampedByItsLifeAsync, CollectiveCoverageAbsenceTests.H31_ArchivedRowRestoredAfterThreeApplies_CaughtUpAtTheDepartureAnchorAsync, CollectiveCoverageRaceTests.H34_ABatchAndADepartureRacing_EitherOrder_ExactlyOneOutcome_NoLossAsync, CollectiveStampingRetentionTests.H21_CollectiveStreamPurgeWithLiveStamps_IsRefused_AndADeletedArchiveIsReportedAsync, CollectiveOptionsRecaptureTests.H60_ACrashMidRecapture_ThenResume_CompletesOnce_WithExactCountsAsync, CollectiveStampingRetentionTests.H29_LegacyCollectiveAppliedBeforeTheFloor_SettledAfterADryRunCount_RowsAgreeAsync}

## The scenario set and the gate {#the-scenario-set}

Each scenario reproduces, from synthetic data through real types, a shape deployed pairs were found stuck in, and
asserts that the pair converges. A scenario whose fixes have not landed is red, by the owner's decision; the harness
branch merges together with the fixes that turn it green. That is the definition of done for an integrity change: the
harness converges on the set with the change, and did not without it. Every scenario also asserts, on its own, that the
seal never passes an event nobody settled
{verified: ConvergenceScenarioTests.Scenario_NeverSealsPastAnEventNobodySettledAsync}.

Each scenario runs twice: once as the stores were written, under stream order rule 1, and once after the fleet has
upgraded, with an instance of this build live on each side, so the stream order gate latches rule 2 (origin stream
version first) and the origin stream version walk and the re-sequence by the rule in force meet the shape
{verified: ConvergenceScenarioTests.Scenario_RunToItsFixedPoint_ReachesTheVerdictItRecordsAsync, ConvergenceScenarioTests.Scenario_AfterTheFleetOrdersByOriginStreamVersion_RunToItsFixedPoint_ReachesTheVerdictItRecordsAsync}.

The set holds 38 scenarios. The last column is what each did before its fixes, as the scenario records it. Before round
11, all 53 runs of the first 26 passed (each scenario under rule 1 and rule 2, and the never-sealed-past check); round 11
adds the last five rows, for 63 runs; round 13 adds `legacy-children-beside-a-duplicate-not-yet-excluded`, for 65; round
14 adds `legacy-children-placed-above-the-seal-beside-a-mismatch`, for 67; and round 16 adds the two
`legacy-child-duplicate-with-a-different-body` scenarios, for 71; and round 19 adds `legacy-children-sent-back-to-their-origin`,
the first scenario that runs the wire in reverse, `superseding-history-sealed-before-its-declaration` and
`sealed-epoch-richer-than-one-chunk`, for 77.

| Scenario | Shape | Fixed by | What it did before its fixes |
|---|---|---|---|
| `purged-before-positions-kept` | An origin purged item streams before it kept positions; one held event lies between neighbors of two epochs | #2967, #2979, #3014, #3015, #3016 | the seal passed an event nobody can position (#3014), and the event was escalated to an operator in more than one cycle before it was placed (#3015) |
| `legacy-children-beside-an-excluded-duplicate` | A consumer holds a composite's children under ids it derived before #2266, and one of them as an excluded duplicate | #2962, #2991, #3015, #3016, #3035 | the held set named the excluded duplicate, so the children stayed unplaced (#2991); then the stored stream digest still folded their legacy ids (#3035) and the position walk re-read the placed children every lap (#3016) |
| `legacy-children-placed-under-their-legacy-ids` | The same children placed at the origin's positions, still folding under their legacy ids | #2962, #2991, #3015, #3016, #3035 | as above, without the excluded duplicate |
| `legacy-children-placed-then-archived` | The same children placed, then the consumer archives their stream | #2962, #2991, #3035 | the cut carried each child under its legacy id, so an epoch refolded after the archive disagreed and an unneeded redelivery followed |
| `legacy-child-excluded-after-placement` | One placed child is then excluded from integrity | #2962, #2991, #3035 | the exclusion removed the child under its legacy id, which the origin never held, so every window holding it was reported |
| `legacy-children-beside-a-duplicate-not-yet-excluded` | The children of the rows above, with the origin's copy of one delivered beside the consumer's legacy copy of it, as a repair delivers it, and that copy not excluded yet | #2818, #3184 | converged, slowly: nothing excluded the duplicate until the origin had answered it unknown three times, asked once a day. With the operator's [legacy duplicate cleanup](legacy-composite-children#clearing-the-duplicates) applied first, the first cycle's exclusion step excludes it and the rule's re-asks never happen {verified: LegacyDuplicateCleanupConvergenceTests.WithTheCleanupApplied_TheDuplicateIsExcludedOnTheFirstDay_WithoutTheRulesReAsks_AndThePairConvergesAsync, LegacyDuplicateCleanupConvergenceTests.WithoutIt_TheRuleExcludesTheDuplicate_OnlyOnceTheOriginHasAnsweredItUnknownThreeTimesAsync} |
| `legacy-children-sent-back-to-their-origin` | The legacy children the consumer holds under the ids it derived are sent back to the origin as a consumer before #2032 answered a repair, all named as its own, and the origin receives the bundle through its own inbox dispatch | #3246 | sealed over a difference: the origin stored the three children, its own events, as received from the consumer (`OwnEventHeldAsReceived`) {verified: ConvergenceScenarioTests.Scenario_RunToItsFixedPoint_ReachesTheVerdictItRecordsAsync} |
| `legacy-children-placed-above-the-seal-beside-a-mismatch` | Placed composite children sit in the same window, tenant and type as another composite's unexcluded duplicate | #3200 | the type-level mismatch drilled down to stream level over the window, whose chunk fold omitted placed-child corrections, so the already-placed children were marked unhealable, re-armed and marked again |
| `legacy-child-duplicate-with-a-different-body-beside-unplaced-siblings` | A composite's three children of three types held under legacy ids, the origin's copy of one delivered beside the consumer's legacy copy, whose body differs from the origin's in the fields the origin stamps at store time | #3242 | no rule recognized the duplicate, so it was escalated to an operator, and while it stayed held the origin could not place its two siblings by correspondence: the epoch they sit in never matched and the seal stayed inside it |
| `legacy-child-duplicate-with-a-different-body-alone` | The same duplicate, on a consumer that consumes only its type | #3242 | the duplicate was escalated to an operator and never excluded, so the seal stopped before it |
| `stream-archived-before-its-history-arrived` | A consumer archived a stream while it lacked an origin event of it | #2993, #3016 | the repair was refused by the archived stream, given up, re-armed and given up again |
| `stream-archived-after-its-carried-detail-rolled-off` | The same, with the archive's carried detail rolled off before the restore | #2993, #3037 | the restore folded the stream's events into its bucket a second time and left them in their epochs' removed part: the type fold mismatched while every stream matched, and the drill-down named no stream |
| `stream-the-origin-archived-to-objects-before-the-consumer-received-it` | The origin archived a stream to its object store before the consumer received it | #3034 | the origin's stream-level window left out the history only its object store holds, so the drill-down named no stream |
| `stream-the-origin-archived-to-objects-after-its-carried-detail-rolled-off` | The same, with the carried detail rolled off | #3034, #3037 | the origin counted an object-archived stream only while its indexed positions equaled the carried count, which a roll-off clears |
| `stream-whose-prefix-the-consumer-truncated-with-its-archive` | The consumer truncates a stream's prefix into its archive | #3054 | the truncate archived the prefix without its origin or position, so the repair below the cut was refused and the seal passed events the consumer held nowhere an audit counts |
| `stream-whose-prefix-the-origin-truncated-with-its-archive` | The origin truncates a stream's prefix into its archive | #3054 | the origin's window left the prefix out: the consumer's copies read as unknown to it, the event the consumer never received was never named, and the drill-down repeated |
| `seal-re-answer-older-than-the-deduplication-window` | An epoch of 4,400 events, 1,200 missing at the consumer, every deduplication row of the rest past retention, at the default bulk threshold | #3007 | the 2,799 redelivered events the consumer already stored became dispatchable inbox work |
| `seal-re-answer-at-a-lowered-bulk-threshold` | The same shape, small, with the bulk threshold lowered to its one missing event | #3007 | as above, for 9 events |
| `published-without-a-sequence-received-before-its-position` | An origin publishes events, ephemeral pings and durable entries alike, before it stamps their positions, so the consumer holds each without one | #3045, #3016, #3029 | the fill never asked an ephemeral event's position, so the seal passed four events held without one; then the position walk rewrote its row every lap with nothing to ask |
| `eligibility-matrix` | Every eligibility class the harness can write (durable, ephemeral, excluded, a superseded copy, a type not consumed, the consumer's own) in every state (positioned, unpositioned, archived, purged), each on a stream of its own; every count must agree | #3045, #3016, #3029 | the seal passed the ephemeral events held without a position; then the walk rewrote its row every lap over the excluded events it never asks |
| `deduplication-remembers-an-event-the-store-never-held` | The engine's purge of a stuck inbox row | #3044 | the purge kept the deduplication row of an event it never stored, so every repair of it was dropped as a duplicate |
| `a-lost-event-repaired-just-inside-the-deduplication-window` | A lost event repaired while deduplication still remembers it | #3044 | converged: a repair is judged by what the store holds, not by deduplication alone; the guard for this shape |
| `a-lost-event-repaired-just-past-the-deduplication-window` | A lost event repaired just after its deduplication row was purged | #3044 | converged: the repair is a first observation again (the control for the row above) |
| `the-consumers-copy-removed-later-then-repaired` | A stream that later lost its first event, its deduplication row kept | #3044 | the stream read as truncated, so its repair was refused for good |
| `a-lost-first-event-the-upgrade-left-unknown-is-settled-by-its-origin` | A stream held from above version 1 that the upgrade cannot classify; the origin still holds the first event | #3044 | nothing asked the origin, and the stream stayed truncated |
| `a-cut-that-recorded-no-floor-is-told-by-its-archive` | A cut that recorded no floor but left its archive | #3044 | the upgrade could not classify the stream's start |
| `a-cut-that-recorded-no-floor-the-origin-made-too` | A cut the origin made too | #3044 | nothing asked the origin, which cut the same prefix |
| `a-cut-neither-side-recorded-is-reported-for-an-operator` | A prefix both sides lost with no record | #3044 | nothing asked the origin; now it is reported once for an operator to settle |
| `an-origin-that-predates-the-question-leaves-the-start-unknown` | The origin runs a release that cannot answer for a stream's start | #3044 | the start could not be classified; now it stays open and is reported once |
| `archived-history-redelivered-past-the-deduplication-window` | A window's redelivery brings events the consumer archived, their deduplication rows past retention | #3044 | the inbox took them as new work instead of as events it holds |
| `superseding-history-sealed-before-its-declaration` | A history of a type stored before it was declared superseding, sealed on both sides; the release that declares it stamps each event's key, then one entry of that epoch reaches the consumer late. The audit window is three epochs wide, so the origin answers the sealed epoch from its stored fold | #3236 | the stamp recorded no touch, so the origin's sealed fold kept counting the history as plain events while the consumer's late-refolded copy counted its keys: the type fold mismatched with every stream equal, the drill-down named no stream (DrillDownNamedNoStream, RepeatedAsk, WarnsWithoutProgress) and the seal stayed below the epoch. Without [migration 1620](stream-integrity#every-column-the-fold-reads) it still does {verified: ConvergenceSealedEpochFoldedColumnTests.SupersedingHistorySealedBeforeItsDeclaration_IsStampedIntoSealedEpochs_AndThePairConvergesAsync} |
| `consumer-restored-from-an-earlier-backup` | The consumer's store restored from a backup taken partway through the origin's history, which the origin had already delivered once | #3044 | converged: everything written after the backup's point is re-sent and accepted |
| `purged-whole-stream-held-unpositioned` | The consumer holds a stream the origin purged whole before it kept positions, every event without its position, beside another such event of the bucket in a later epoch | #3071 | verified placement needs positioned neighbors and the window proof needs every held event of the bucket, so no epoch was proven and the seal stopped at the first |
| `purged-whole-stream-held-unpositioned-across-two-epochs` | The same, the stream's events spread across two epochs | #3071 | as above |
| `held-stream-starts-whose-epochs-differ` | The held starts of three streams belong to two epochs | #3075 | the window proof placed a bucket all or none in one epoch, so neither epoch was proven and the seal stopped at the first start |
| `legacy-children-placed-before-their-origin-ids-were-kept` | Composites of three children the consumer holds under the ids it derived before #2266, placed at the origin's positions before origin ids were kept | #2991, #3067 | the re-ask probed the store per held child for a sibling under its composite prefix; on a store far larger than the origin's lane that read the whole lane per child and timed out (the pair is too small to show it; the [production-volume cell](#the-production-volume-cell) and the re-ask's plan-shape test do) |
| `legacy-children-placed-before-their-origin-ids-were-kept-one-child-type-per-composite` | The same, the consumer consuming only the first child's type, so it holds one child per composite prefix | #2991, #3067 | the sibling probe never selected a child held alone: the stream stayed an identity difference and the seal stopped at the first child (`LegacyChildPlacedUnderItsLegacyId`) |
| `sealed-epoch-richer-than-one-chunk` | A sealed epoch holding eight owned (tenant, type) buckets with the manifest chunk lowered to three digests; both sides agree on every event | #3293 | the seal stopped for good at the epoch's start: its answer went out in several chunks and the consumer certified only a one-chunk answer; now the chunks of one answer are assembled and certify it ([an answer in several chunks is assembled](/v1.0.0/resilience/stream-integrity#an-answer-in-several-chunks-is-assembled)) |

The stream start shapes are also run as focused tests, one per tier of
[telling a lost first event from a cut](/v1.0.0/resilience/stream-integrity#a-lost-first-event-is-told-from-a-cut)
{verified: ConvergenceStreamStartTests.ALostFirstEvent_TheOriginHolds_IsSettledNotTruncated_AndRepairedAsync, ConvergenceStreamStartTests.ACutThatLeftItsArchive_StaysTruncated_FromLocalEvidenceAsync, ConvergenceStreamStartTests.ACutTheOriginMadeToo_IsSettledByTheOriginsFloorAsync, ConvergenceStreamStartTests.ACutNeitherSideRecorded_IsReportedOnce_AndSettledByTheOperatorAsync, ConvergenceStreamStartTests.AnOriginThatPredatesTheQuestion_LeavesTheStartUnknown_AndReportedOnceAsync}.
Three more shapes run outside the set, because their verdict depends on another shape's fixes and the test asserts only
its own outcome: an event the origin purged before the consumer received it is recorded once and not asked for every
cycle {verified: ConvergencePurgedBeforeReceiptTests.AnEventTheOriginPurgedBeforeTheConsumerReceivedIt_IsRecorded_AndNotAskedForEveryCycleAsync};
a stream the origin cannot place its archived history of is recorded once and not drilled into every cycle
{verified: ConvergenceUncomparableStreamTests.AStreamTheOriginCannotPlaceItsArchivedHistoryOf_IsRecordedOnce_AndNotDrilledIntoEveryCycleAsync};
and origin events an earlier release moved into the consumer's own lane go back to the origin in one rewrite
{verified: ConvergenceLaneSplitTests.OriginEventsAnEarlierReleaseMovedIntoTheConsumersOwnLane_GoBackToTheOrigin_InOneRewriteAsync}.

### An origin that rewrites its history {#an-origin-that-rewrites-its-history}

A rewrite of an origin's folded history (a refold, a reclassification, a purge of a retired type, a restore) changes
its history generation. Before #3024 it dropped every consumer's seal to the lowest position it rewrote (#2262) and
the consumer re-verified everything above it, one audit a day, each audit at most `MaxAuditWindowsPerAudit` windows of
`MaxAuditWindowSequences` positions (2,500,000 at the defaults). A deployed origin changed its generation twice in four
hours. The harness models it at a scale where one audit re-verifies 50 positions of a 130-position history, and the
origin refolds two sealed epochs before every audit: the one holding its earliest history and one in the middle, as a
deployed origin's rewrites each reach one epoch.

| Day | Rewritten | Seal after the day's audit, before #3024 | After |
|---|---|---|---|
| 1 to 6 | the epochs at 0 and 65 | 40 to 50 of 130: the history above the first rewrite is re-verified whole, longer than one audit's reach | 130 of 130 |

A history longer than one audit's reach could not catch up while the origin rewrote its start at least once per audit
interval. Now a rewrite records the half-open ranges it reached, per type, and a consumer
[re-verifies only those ranges](/v1.0.0/resilience/stream-integrity#a-rewrite-re-verifies-only-the-ranges-it-reached):
the seal falls to the first position a rewrite reached, and the verified history above it that no rewrite touched is
[kept beside the seal](/v1.0.0/resilience/stream-integrity#a-seal-keeps-what-a-rewrite-did-not-reach) and taken back
as soon as the seal reaches it. The scenario asserts the seal is at the head after every audit
{verified: ConvergenceRewriteTests.AnOriginRewritingItsHistoryTwiceADay_LeavesTheConsumersSealAtTheHeadAfterEveryAuditAsync}.
After one rewrite of the whole history the seal returns within the audits the history needs: the audit that learns of
a rewrite starts re-verifying in the same cycle, so no audit is spent only learning of it
{verified: ConvergenceRewriteTests.OnceTheOriginStopsRewriting_TheSealReturnsToTheHead_InTheAuditsItsHistoryNeedsAsync}.

A rewrite costs a consumer only the types it changed (#3046). Retiring, reclassifying, or restoring an archived stream
of a type the consumer does not consume leaves its seal where it was
{verified: ConvergenceRewriteTests.RetiringATypeTheConsumerDoesNotConsume_LeavesItsSealWhereItWasAsync, ConvergenceRewriteTests.ReclassifyingATypeTheConsumerDoesNotConsume_LeavesItsSealWhereItWasAsync, ConvergenceRewriteTests.RestoringAnArchivedStreamOfATypeTheConsumerDoesNotConsume_LeavesItsSealWhereItWasAsync}.
Two things make these runs honest:

- **A rewrite is modeled by what the engine records.** A refold of a sealed epoch records the epoch for the types whose
  bucket changed, a range rewrite its range, and a note with only a floor everything above the floor, so a scenario
  that means a small correction refolds an epoch. A rewrite of an unconsumed type goes through the writer's own entry
  point on streams of that type alone, and the pair's consumer keeps only the types it consumes, as a generated
  consumer registry does; a harness consumer that kept everything it received would count a rewrite of a type it does
  not consume.
- **A short lowering is gone by the census.** The audit re-verifies from a lowered seal in the same cycle, so a rewrite
  that lowers a seal by a few positions leaves it back at the head when the census reads it. A run that must prove a
  rewrite lowered nothing asserts the cycle logged no "history generation changed" event (event 61), the guard's own
  account of a lowering.

## Runs beside the set {#runs-beside-the-set}

A shared deployment, read after round 11, showed situations the set and the era matrix did not cover: no mechanism was a
local rebuild, no run covered a mixed-version pair or message security, and no run put a derived-id event at a
received stream's tail (#3169). Each is a run of its own now, and
each was green on arrival, so it stays as a regression guard; one shape was withdrawn as one that does not occur.

### A local rebuild, and its liveness {#a-local-rebuild-and-its-liveness}

{verified: ConvergenceLocalRebuildTests.APerspectiveAddedAfterItsHistory_UnderThePerAuditRebuildCap_ReachesNoGapWithinTheCyclesTheCapAllowsAsync, IntegrityEraMatrixGuardTests.EveryMechanism_HasAnEntryPoint_AndTheCycleAndTheWire_DriveWhatTheirClassificationSaysAsync}

A perspective registered after its history owes every settled stream of it a row it never folded: a local
[coverage gap](/v1.0.0/resilience/stream-integrity#phase-l-local-perspective-coverage-audit). The audit's local half
finds them and rebuilds a few per audit, in this service, never through the transport. That is the **local rebuild**
mechanism. It has no entry point of its own: the audit worker drives it in the same run as the audit, so an entry point
may now drive more than one mechanism, and the guard that every mechanism has an entry point counts both.

The liveness run registers two perspectives over seven settled streams, one of them ending in a soft delete, so the
service owes 14 gaps. Under a cap of two rebuilds per audit (`MaxAutoRebuildsPerAudit`), the gaps fall by two each cycle
and reach zero within the bound the cap allows, `ceil(gaps / cap)` cycles (7), and stay there. The gaps are read from the
store, not from the engine. The deleted stream's rebuilt record lives on as a deleted life, as its history says.

**A backlog far over the cap is caught up in bulk** (#3294). A second run registers the two perspectives over 40
streams, 80 gaps, under the same cap of two: on the per-audit path alone that is 40 cycles. Each perspective's gaps
pass `CoverageCatchUpThreshold` (10 in the run), so the audit queues one
[bulk catch-up](/v1.0.0/resilience/stream-integrity#a-large-backlog-is-caught-up-in-bulk) per perspective, and the
host's rebuild queue worker, which the run drives after each audit as a host runs it, rebuilds them in batches of at
most 16 streams. The gaps read 80, 0, 0, 0 over three cycles; every operation the ledger recorded succeeded, none is
left queued or running, and no batch names more than 16 streams. With the catch-up bypassed in the code (the threshold
the audit passes forced to zero), the same run reads 80, 78, 76, 74: the change converges with it and did not without it.
{verified: ConvergenceLocalRebuildTests.ABacklogFarOverThePerAuditBudget_IsCaughtUpInBulk_AndReachesNoGapInTheFirstCycleAsync}

### An origin upgraded mid-run {#an-origin-upgraded-mid-run}

{verified: ConvergenceOriginUpgradeTests.AnOriginUpgradedMidRun_ReAsksTheChildrenItAnsweredUnknown_PlacesEveryOne_AndNeverCountsTheOldAnswersAsync}

The harness has a second earlier release, `BeforeCompositeChildPlacement`: one before migrations 1191 and 1192, which
answers as [the earlier release](#the-earlier-release) does and answers unknown every asked composite child it could
place only by correspondence. A run-specific capability, `origin-upgraded-mid-run`, starts the origin on it with an
instance of it beating, and at a chosen cycle (4) stops that instance and restarts the origin on this build, which says
hello at its new level.

The consumer holds a composite's children under their legacy ids, stamped as composite fan-out stamps them, without
positions. The earlier origin answers them unknown. Those answers are
[not evidence](/v1.0.0/resilience/stream-integrity#an-answer-counts-only-for-the-questions-its-level-can-answer): they are
recorded as answers it could not give and never counted toward the unknown-answer bound. After the upgrade every child
is asked again, every child is placed, and the pair converges.

### Message security on {#message-security-on}

{verified: ConvergenceMessageSecurityTests.WithAnonymousMessagesRefused_NoMessageTheEngineSends_IsRefusedByItsReceiverAsync}

Receivers refuse anonymous messages (`AllowAnonymous = false`, the framework's
[message security context provider](/v1.0.0/fundamentals/security/message-security#default-provider) registered). Four
pairs that between them send every kind of integrity traffic (the eras received without an origin position and
legacy composite-child ids, and the scenarios `purged-before-positions-kept` and
`seal-re-answer-at-a-lowered-bulk-threshold`) run to their fixed point, and every message either side sent toward a
receiver is put through the receiver's gate as the type it was sent as, never as raw JSON: manifest asks and answers,
checkpoints, position asks and answers, repair requests, redelivery bundles and the reports the integrity workers
publish. None is refused, so none is retried to its attempt limit and dead-lettered, and each pair converges as it does
without security. The harness hosts no saga, so a saga's reclaim, tick or deadline is not in this traffic; those are
held by [their own guard](/v1.0.0/fundamentals/messaging/directed-messages#saga-triggers-carry-a-context).

### A seal held inside a sealed epoch {#a-seal-held-inside-a-sealed-epoch}

{verified: ConvergenceHeldSealTests.ASealHeldInsideASealedEpoch_ClearsWithinTheNamedCycles_OnceItsHeldEventsAreSettledAsync}

The consumer holds two events of the origin's third epoch without their positions, and the origin answers no position
ask for three cycles. The seal stands at the start of that epoch and never passes the first held event. Once the held
events are settled, by either way the run tries, the origin's answer filling their positions or an operator excluding
them, the seal reaches the origin's sealable head within **N = 1** cycle of the cycle that settles them, and passes no
difference. N is one, not zero, because a cycle runs its audit before its position fill and its exclusion step: the
cycle that settles the events audits the epoch as it was, and the next cycle's audit is the first to see it settled.

### An exclusion's lifetime {#an-exclusions-lifetime}

{verified: ConvergenceExclusionLifetimeTests.EventsTheOriginLostInASealedEpoch_OnceAnOperatorExcludesThem_AreNotHeldThere_AndThePairConvergesAsync, ConvergenceExclusionLifetimeTests.MarksRecordedHeldBeforeTheFix_AreRestatedOnDeploy_AndThePairConvergesAsync, ConvergenceExclusionLifetimeTests.AnExcludedEventsStream_PurgedOrArchivedByTheConsumer_KeepsItsMark_AndThePairConvergesAsync}

What an [exclusion mark](integrity-exclusions#how-long-a-mark-lives) records of where the origin holds an event
decides whether the pair converges, for as long as the mark lives. Each pair runs the engine to its fixed point before
and after the change it is about, so its premise is the engine's own result, not a hand-written state:

| Pair | Shape | Verdict |
| --- | --- | --- |
| `origin-lost-events-excluded` | The origin loses two events it delivered, inside an epoch it then seals without them. The engine finds the consumer's surplus, asks the origin, and records its answer: lost. The seal stands at the epoch. An operator excludes the two | **Sealed** at the origin's head: the marks say the origin does not hold the events (state 2), so they leave the consumer's fold only, which is all that ever counted them ([#3292](https://github.com/whizbang-lib/whizbang/issues/3292)) |
| `origin-lost-events-excluded-before-1596-answer-kept` | As above, the operator's exclusion recorded the way a release before 1596 did: held (state 1). The pair stays stuck. The deploy's repair runs | **Sealed**: the repair restates each mark whose event the origin answered lost |
| `origin-lost-events-excluded-before-1596-answer-let-go` | As above, and the earlier release ran on after the exclusion, so the surplus ask let go of the excluded events' answers. The deploy's repair runs | **Sealed**: with no answer left to read, the repair asks the origin again, and its answer restates the marks |
| `excluded-event-stream-purged`, `excluded-event-stream-archived` | The consumer excludes an event its origin holds, as an operator does when its window will not seal, then purges or archives the stream that held it before the window is sealed | **Sealed**: the mark outlives the cut and keeps taking the event out of the origin's answer ([#3289](https://github.com/whizbang-lib/whizbang/issues/3289)) |

Each fails without its fix: with the exclusion marking a lost event held, the first pair stops at the epoch; with the
repair doing nothing, the two deploy pairs do; and with a mark removed when its event leaves the consumer's store, the
cut pairs do. The census reads a stream the consumer purged whole as a cut, as it reads an archive: the purge carries
the digest of what it removes, and a received event's purge keeps no position of its own. A window the pair sealed
before a cut is not compared again within a run, which is why the cut pairs cut before their window is first compared:
that is when a mark lost at the cut would show.

### A derived-id event at a received stream's tail {#a-derived-id-tail}

{verified: ConvergenceReceivedDerivedIdTailTests.AReceivedStreamWithADerivedIdAtItsTail_ReachesAFixedPoint_WhereASecondResequencePassMarksNoStreamAsync}

Beside the era of received streams stored out of their origin's order, a stream's tail is an event whose id is derived
from its first event, so its id sorts just after the first event and below every event it commits after (#3132). The
origin commits four entries and then the derived tail. Four arrangements deliver the stream to the consumer:

| Arrangement | The consumer receives |
| --- | --- |
| In commit order | e1 e2 e3 e4 d: only the tail's id is out of order |
| The tail before the event it follows | e1 e2 e3 d e4 |
| An event after the tail | e1 e2 e4 d e3, the late event without its origin stream version, as the era's fixture delivers it |
| The tail first | d e1 e2 e3 e4 |

Each runs through the whole engine under stream order rule 1 and, with the fleet upgraded, rule 2: eight runs. Before
the run, the [re-sequence](/v1.0.0/operations/infrastructure/resequencing-received-streams) window marks the stream
exactly when it is stored out of the origin's commit order; the tail's id alone marks nothing. At the fixed point the
pair converges, the window marks no stream, so a second re-sequence pass moves nothing, and the consumer holds the
stream in the origin's commit order with the derived tail last, whatever its id: the window and the plan ask the same
order, and an id never decides it.

### A seal pinned at 0 by a doubled restore {#a-seal-pinned-by-a-doubled-restore}

{verified: ConvergenceOriginArchivedHeldHistoryTests.AnOriginArchivesATenantsTypeTheConsumerHoldsWhole_ThePairSealsPastItAsync, ConvergenceOriginArchivedHeldHistoryTests.DoubledBucketsPastAWalkTheUpgradeLeftUnfinished_AreRepaired_AndTheSealPassesThemAsync}

A shared deployment showed a consumer whose seal against one origin stayed at 0 while the repair ladder gave up on a
deficit of one type in one tenant, although it held every event of that type its origin had
([#3223](https://github.com/whizbang-lib/whizbang/issues/3223)). The origin had archived the type's whole history to
its object store, and the first reading blamed how the origin counts archived history. Two pairs run the engine to its
end, one for that reading and one for the cause:

| Pair | Shape | Verdict |
| --- | --- | --- |
| `a-tenants-type-the-origin-archived-to-objects-that-the-consumer-holds` | The origin archives to its object store every stream it holds of one type in one tenant, history the consumer holds whole, and the carried detail of half of them rolls off | **Sealed** at the origin's head: both sides hold the same events and answer the same window. A guard: the origin's archive was never the cause |
| `doubled-buckets-past-a-walk-the-upgrade-left-unfinished` | Thirty ordinary streams, then three of one type in one tenant. The consumer archives the three, their carried detail rolls off, a release before 1255 restores them (era "restored after roll-off under the legacy uncarry"), and it is upgraded with the [doubled-bucket walk](stream-integrity#the-walk-visits-only-rolled-off-buckets) left at the start of the store at one stream a pass, the framework's indexes built, and the type row repair gave up on before the restore still in the ledger | **Sealed** at the origin's head with no operator step: the walk reaches the doubled buckets in a few passes, whatever the store's size; they are repaired, their removal given back and the epochs refolded; the windows agree; and the stale type row is [decided again](stream-integrity#a-deficit-row-its-own-window-no-longer-finds-short-is-decided-again) and healed |

### Withdrawn: events received under a sibling id {#withdrawn-sibling-id}

An era was added for events an origin stored under an id beside the one it sent (the same millisecond and random part,
differing only in the trailing counter bits), and then withdrawn: the shape does not occur. The deployed events it was
modeled on were legacy composite children placed by correspondence, which the `LegacyCompositeChildIds` era already
covers and which run green under both stream order rules; an operator sees them on
[legacy composite children](legacy-composite-children). The era, its census kind, its fixture and its scenario are
gone, and the registry of known-red shapes it needed went with it.

## The production-volume cell {#the-production-volume-cell}

{verified: ConvergenceProductionVolumeTests.AtProductionVolume_NoStatementReadsTheLanePerCall_AndThePairSealsAsync, StatementWorkMeterTests.AStatementReadingTheEventTablePerCall_IsAFinding_NamingItsStep_AndALookupByKeyIsNotAsync, StatementWorkMeterTests.TheEpochClosingStatement_IsJudgedAgainstOneEpochsFold_AndEveryOtherAgainstOneLanePassAsync, StatementWorkMeterTests.TheBound_IsOneEpochsFold_ForTheClosingStatementOnly_RoundedUpPerEventAsync}

Harness lanes hold tens to hundreds of rows, so a maintenance statement whose cost grows with the lane passes every
scenario in microseconds. The day after round 10 went out, two such statements timed out on every maintenance pass of a
shared dev deployment's largest consumer, about 17 million events (#3067, #3069), and one of them stopped the whole
origin-position fill with it (#3068). The harness had passed both. So one cell runs the whole engine at production
volume, and its assertion is on the **work** each statement does, never on the wall clock (the owner's decision): a
wall-clock bound passes on a fast machine and fails on a loaded one, and either way says nothing about how the cost
grows.

- **The volume.** The pair shares an origin lane of 100,000 events in 10,000 streams, written straight to the origin's
  store as history it holds and received at the consumer with the origin's positions and stream versions, and the
  consumer writes a lane of its own as large, so the steps that read the local lane run at volume too. Each store's
  digests are folded from its events before the run, and the whole engine then runs to its fixed point.
- **The meter.** A `StatementWorkMeter` capability reads `pg_stat_statements` just before and just after each step, so
  what it attributes to a step is that step's own statements, never the census the runner takes between cycles. The
  measure is the shared buffers each statement touched (hit or read), which the database counts for every completed
  statement whatever the machine's load. A statement is a finding when its mean call touches at least as many buffers as
  one pass over its store's event table (`wh_event_store`, its size read once before the first cycle): its cost grows
  with the lane. A lookup by key is never one.
- **The per-epoch rule.** Closing a digest epoch has to read every event in it, so the epoch-closing statement is held
  to one epoch's fold instead of one lane pass: the epoch width times the store's buffers per event (its event table and
  the two indexes an epoch is read through), plus a fixed 2,500 buffers for finding the lanes, the epoch's bucket rows
  and the catalog pages a session reads to plan the closure on its first call. A closure that runs once per `EpochWidth`
  events costs the same per event however long the lane grows, so one epoch's fold per statement is the right bound; a
  statement that folded a second epoch, or read its one epoch twice, is still over it and is a finding.
- **A blocked lane at volume.** One of the consumer's own events in its last due local epoch is made to arrive a day
  later, so that epoch, a whole epoch of events to read, stays blocked through the run, and the received lane's frontier
  is seeded as the most recently advanced, so the closure visits the blocked local lane first while the received lane's
  epoch is still due. A statement that read the blocked epoch and then closed the other lane's would read two epochs. The
  cell asserts the epochs before the blocked one closed and the blocked one stayed open.
- **The backstop.** The production command timeout (30 seconds) and a 10-second lock timeout are set on both stores, as
  a backstop that must never fire: a step that fails twice in a row, whether a statement ran past the timeout or waited
  on a lock, is the [`MaintenanceStepFailed`](#liveness-findings) liveness finding.
- **The verdict.** No statement over the bound, no step failing, and the pair converges.

At 100,000 events the meter found statements doing a full pass per call. Each is a bounded, index-driven form in
round 11:

| Statement | Now | Where |
|---|---|---|
| The coverage-gap walk | `MaxCoverageWalkStreamsPerQuery` streams per query | [Stream integrity](/v1.0.0/resilience/stream-integrity#coverage-audit-exclusions-and-paging) |
| The misattributed-origin correction, and its type-list query | the batch read once, as a range; the types from the type index | [A batch costs its batch](/v1.0.0/resilience/stream-integrity#misattributed-origin-correction) |
| The received-stream re-sequence, on both sides | one index descent and one probe per stream of its window (migration 1328) | [Re-sequencing received streams](/v1.0.0/operations/infrastructure/resequencing-received-streams) |
| The written-here restoration | the batch read once (migration 1326) | [A batch costs its batch](/v1.0.0/resilience/stream-integrity#misattributed-origin-correction) |
| Closing digest epochs | one read of each epoch, its fold answering whether it is settled (migration 1329); one epoch per statement, up to the cycle's cap, the heal once per cycle (migration 1337); a lane found blocked read once per cycle | [One epoch per closure statement](/v1.0.0/resilience/stream-integrity#one-epoch-per-closure-statement) |
| The return of other services' events from the local lane | a resumable walk: one page of `ReattributionBatchSize` rows per call from a kept key, its first hops read together, parked at the high-water at the lane's end (migration 1345) | [Another service's events leave the local lane together](/v1.0.0/resilience/stream-integrity#another-services-events-leave-the-local-lane-together) |

The re-ask of placed children and the return of other services' events from the local lane, the two statements that
timed out on the deployment, also have plan-shape and buffer-bound tests of their own, as does the re-ask's reading of
unflagged legacy children
{verified: PlacedChildReaskSqlTests.Ask_OnALargeOriginLane_ReadsTheIdentityStreamsByTheStreamIndex_NeverTheOriginLaneAsync, PlacedChildReaskSqlTests.Ask_UnflaggedLegacyChildren_OnALargeStore_OneCallReadsAtMostItsPage_ByTheStreamIndexAsync, LaneReturnWriterSqlTests.ReturnToWriters_OnALargeLane_ReadsAtMostItsPagePerCallAsync, MisattributedOriginCorrectionSqlTests.ReturnWalk_OnALargeLocalLaneTheOriginWroteNoneOf_ReadsOnePagePerCall_UnderAPassOverTheTableAsync}.
The cell is an integration test in its own shard: the seed and the run take minutes at this volume.

## Capabilities {#capabilities}

A replayed history is static: once the pair is built, nothing writes, restarts or upgrades. A deployed pair converges
while all of that happens. A **capability** adds one such condition to any era or scenario, through hooks the runner
calls around each cycle and each step. It disturbs the pair in the run's first cycles only, and those cycles never count
toward quiescence; the runner then runs the pair to its fixed point as usual, so convergence is judged on the state the
disturbance left. Each capability is deterministic: its schedule is fixed by cycle and its choices by a seed.

| Capability | What it does | A run must reach |
|---|---|---|
| `live-traffic` | Before the consumer's audit in each of the first 6 cycles, the origin writes 12 events (entries on streams its history holds, entries on streams of its own, short-lived item streams) and delivers them live with their position and stream version; the consumer writes 4 events of its own | convergence, and no live event redelivered or asked for by position |
| `earlier-origin`, `earlier-consumer` | One side runs the release before the convergence round for the whole run | convergence, or a stop at a named blocker; never a seal over a difference, never a loop |
| `rolling-deploy` | Both sides start on the release before the round; this build joins the origin in cycle 3, the earlier origin instance stops in cycle 5, this build joins the consumer in cycle 5, the earlier consumer instance stops in cycle 7 | convergence; each store on rule 1 while an earlier instance is live on it, and on rule 2 once none is |
| `tenants` | Three tenants: a broken one whose middle event the consumer never received and the origin then purged, and two healthy ones each missing one event, written past the audit's reach from the broken one | the healthy tenants repaired, the broken one recorded somewhere an operator sees it; nothing sealed over, no loop |
| `clock-skew` | The origin's clock runs two days ahead of the consumer's for cycles 1 to 3, then two days behind for the rest | convergence |
| `restarts` | Each side restarts at the first manifest ask, manifest answer, repair request, redelivery, positions ask and positions answer in flight to it, and between two steps of a cycle; the bus is durable, so the restarted process receives the message, and each side's object store outlives it, as storage outside a service does | convergence |
| `lost-in-flight` | The first manifest answer, repair request, redelivery, positions answer and backfill window answer is lost on the wire | convergence: a lost answer is asked again |

Every era and scenario runs with every capability, one test per capability so each is a slice of its own
{verified: ConvergenceCapabilityTests.EachShape_WithLiveTraffic_ReachesWhatItAcceptsAsync}, except the tenants capability
on the 4,000-wide volume scenario, where placing the healthy tenants past the audit's reach would add 20,000 events to a
shape the small ones already cover; a guard keeps one test per capability
{verified: ConvergenceCapabilityTests.TheMatrix_RunsEveryCapability_ByATestOfItsOwnAsync}. The matrix is every shape
(24 eras and 32 scenarios) under each of the eight capabilities, all of them, so nothing is sampled: 447 runs (56 shapes
× 8 capabilities, less tenants on the volume scenario, excluded for its size). Before round 11 all 383 runs over the
first 48 shapes passed; it was 223 runs over the first 28 shapes, about twelve minutes on one machine. Each run prints what its capability did, passing or
not, because a disturbance that never fired proves nothing. Each capability is also proven on a pair that converges
without it: the traffic is written and stored as it is written, and one seed writes one traffic
{verified: ConvergenceCapabilityTests.LiveTraffic_TheSameSeed_WritesTheSameTrafficAsync}; the restarts and losses fire
{verified: ConvergenceCapabilityTests.Restarts_RestartEachSideMidAuditAndMidRepair_AndThePairStillConvergesAsync};
an earlier instance beside a current one keeps the stream order gate closed until it stops
{verified: ConvergenceCapabilityTests.AnEarlierReleaseInstance_BesideACurrentOne_KeepsTheStreamOrderGateClosed_UntilItStopsAsync};
and the census names each blocker's tenant
{verified: ConvergenceCapabilityTests.Tenants_WriteABrokenTenantAndTwoHealthyOnes_TheCensusNamesEachBlockersTenantAsync}.

A capability's own findings join the verdict as a fifth part:

| Finding | Meaning |
|---|---|
| LiveTrafficBecameRepair | An event delivered live, with its position, was named by a redelivery request or a position ask, or a stream only traffic wrote was asked to be redelivered. A live event that rides along in the redelivery of a stream repaired for another reason is reported, not found. |
| SealFellBehindTheMovingHead | From the third traffic cycle on, the seal stopped short of the sealable head with nothing in the stores to explain it, and the pair sealed once traffic stopped. |
| GateOpenedBesideAnEarlierRelease | A store latched stream order rule 2 while an instance of the earlier release was live on it (#2994). |
| GateNeverOpened | Every earlier instance had stopped, yet a store never latched rule 2. |
| HealthyTenantBlocked | A healthy tenant still has a blocker at the end: one tenant held the others back. |
| BrokenTenantNotReported | The broken tenant's blocker is in the census, yet the engine recorded nothing about it: no ledger row covering it, no unknown answer, no warning naming it. |

### Where the capability runs end {#where-the-capability-runs-end}

Most runs end where the same shape ends without the capability, so the capability adds nothing to fix. What follows is
what the capabilities found besides.

| Capability | Found | Issue |
|---|---|---|
| `live-traffic` | Nothing new: every shape ends as it does without traffic. On the lane-split era, two live events ride along in the redelivery of the era's stream, which is reported. | |
| `restarts`, `lost-in-flight` | Nothing new: each restart and loss fired (mid-audit in every shape, mid-repair and mid-positions in about half), and every shape ends as it does without them. Nothing held in memory is needed to converge, and a lost answer is asked again. | |
| `clock-skew` | Nothing new. | |
| `rolling-deploy` | The stream order gate held rule 1 on each store while an earlier instance was live there and latched rule 2 once none was, in every shape. The legacy composite-child shapes stop at the children instead of sealing over them, as with an earlier peer below. | #2994 |
| `earlier-origin`, `earlier-consumer` | With either side on the earlier release, the legacy composite-child shapes stop at `LegacyChildPlacedUnderItsLegacyId` (correctly, without sealing over), because the origin id of a placed child (#2991) is neither sent nor read. But they do not stop quietly: the consumer drills down into the same window, records the same mismatch and logs the same divergence warning every audit, with nothing to repair. **Fixed by migrations 1304 and 1305:** a stream holding as many events as the origin's under other identities, seen the same way by two audits, is [recorded once](/v1.0.0/resilience/stream-integrity#an-equal-count-difference-seen-the-same-way-twice) and its window not drilled again; once both sides run this release, the children are [asked for their origin's id again](/v1.0.0/resilience/stream-integrity#a-placed-child-without-its-origins-id-is-asked-for-it-again), and recording it releases the stream. | #2991, #3010 |
| `tenants` | The broken tenant held the seal, and every divergence more than one audit's reach above it was never compared, so the healthy tenants were never repaired. **Fixed by #3051:** a window above a stuck seal that verifies on its own is kept beside the seal, and each audit spends one window on the blocker and the rest of its budget where the last audit's walk stopped, so the healthy tenants are repaired on schedule ([an audit walks past a window it cannot seal](/v1.0.0/resilience/stream-integrity#an-audit-walks-past-a-window-it-cannot-seal)). The broken tenant was not recorded either: the drill-down of the window holding the purged event found no stream, and it and its warning repeated every audit; where an unwindowed stream comparison ran, the ledger row was given up and re-armed without end. **Fixed by #3052:** the origin counts what it purged at stream level and names the purged streams in its answer, and the consumer records the loss once and stops asking ([an event the origin purged is a recorded loss](/v1.0.0/resilience/stream-integrity#an-event-the-origin-purged-is-a-recorded-loss)). | #3051, #3052 |

Each finding has a run that reproduces it on a pair that converges without it. A blocker never holds back the repair
of a gap above it, in another tenant one audit's reach up or in its own tenant three reaches up, and the pair reaches its
fixed point within a bound derived from the audit's reach
{verified: ConvergenceCapabilityTests.ABlockerNeverHoldsBackTheRepairOfAGapAboveIt_InAnotherTenantOrItsOwnAsync};
the whole tenants shape is `Tenants_OneBrokenTenant_DoesNotHoldTheHealthyTenantsBackAsync`, and the purged event's
`AnEventTheOriginPurgedBeforeTheConsumerReceivedIt_IsRecorded_AndNotAskedForEveryCycleAsync`, which also runs on a base
of its own ([above](#the-scenario-set)). The earlier-peer finding is the legacy composite-child scenarios' runs with
`earlier-origin` and `earlier-consumer`.

### What the earlier release is {#the-earlier-release}

The earlier release is the one before the convergence round: develop at the round's merge base. Its profile is derived
from the round's diff of the wire messages, the heartbeat and the engine's steps, so it is exactly what an instance of
that release does differently at the boundaries the harness can see:

- **Simulated.** Its origin-position answers carry no stream version and no origin id for a placed child, and it ignores
  both when it receives them (#2994, #2991). Its heartbeat, written through the same registry function, has no stream
  order marker, so the stream order gate counts it as an instance that orders by commit sequence. It runs no stream order
  gate step.
- **Not simulated.** Its own code for the steps both releases have: the side runs this build's audit, repair, fill and
  maintenance code, over the one schema both releases share. For the re-sequence that is exact while rule 1 is in force,
  because migration 1203 keeps the function an earlier release calls equal to this build's apply of a rule 1 plan. After
  the switch an earlier instance is refused at startup (migration 1207, option A on the round): an earlier instance
  stands down, started once with `Whizbang:Startup:Platform:AllowLossyRollback=true` it rolls 1207 back to 1200 and the
  switch with it, and the pair converges again under rule 1 with nothing sealed over
  {verified: ConvergenceCapabilityTests.AfterTheSwitch_AnEarlierInstanceIsRefusedAtStartup_AndAllowLossyRollbackReturnsThePairToRuleOneAsync}.

One run uses a release earlier still, one that cannot place composite children at all (`BeforeCompositeChildPlacement`):
see [an origin upgraded mid-run](#an-origin-upgraded-mid-run).

### What else is not simulated {#capability-limits}

- **Events in flight while the consumer audits.** Traffic is delivered as it is written. A delivery that lags the audit
  is protected by the settle window, which the database measures on its own clock; the harness sets it to zero, so a lag
  would ask for events a deployed consumer would wait for.
- **A skewed database clock.** Both stores live on one database server, so `NOW()` is one clock; only the services'
  clocks are skewed.
- **A crash inside a receptor.** A restart happens between two messages or two steps, never while a receptor is handling
  one; a delivery the old process recorded and did not handle is handled by the new one, which registers every
  integrity receptor at startup as a host does.

### The repeated-warning detector {#the-repeated-warning-detector}

A warning (or worse) the engine logs in two or more cycles in which the pair made no progress is a liveness finding,
**WarnsWithoutProgress**, as a repeated write is: the engine says something is wrong and says it again with nothing
changing. A warning repeated beside progress is not flagged, since the work it warns about is moving. Two lines are the
same warning when they come from the same category and read the same once ids and numbers are masked, so a counter that
climbs each cycle is still one warning
{verified: ConvergenceWarningsTests.IdsAndNumbersAreMasked_SoAClimbingCounterIsOneWarningAsync}. Only a warning on the
allowlist is exempt, and each entry names its category, its message and why it repeats by design
{verified: ConvergenceWarningsTests.EveryAllowlistEntry_SaysWhyItRepeatsByDesignAsync}. The allowlist is empty: no
warning the engine logs says that repeating is expected.

A pair run again, after a test changes it between runs (an operator's exclusion, a deploy's repair), numbers its cycles
from one again, so the detector reads only the lines that run logged: reading the pair's whole log counted the first
run's warnings, under the same cycle numbers, against the second.

## Exporting a snapshot {#exporting-a-snapshot}

A snapshot is one service database's integrity state as JSON lines: event stores, archives and their position
indexes, purge records, digests and epochs, integrity tables, deduplication and inbox rows. Export every service of the
pairs you want to replay, each origin and each consumer, with the same salt:

```powershell{
title: "Export one service's integrity state as an anonymized snapshot"
description: "Runs the read-only export against one database; repeat for every service of the pairs, with the same salt."
category: "Diagnostics"
difficulty: "ADVANCED"
tags: ["stream-integrity", "snapshot", "export", "psql"]
}
$env:PGPASSWORD = '...'
$salt = '<a fresh secret, the same for every database of this snapshot>'
pwsh scripts/integrity/Export-ConvergenceSnapshot.ps1 -ConnectionString 'host=db user=reader dbname=orders' `
  -Salt $salt -OutputPath ./snapshot/origin.ndjson
pwsh scripts/integrity/Export-ConvergenceSnapshot.ps1 -ConnectionString 'host=db user=reader dbname=billing' `
  -Salt $salt -OutputPath ./snapshot/consumer.ndjson
```

- **Read-only.** The session is set read-only before anything runs; a read-only role is enough.
- **Scrubbed, in both modes.** Payload bodies are never exported. Type names, tenants, service and operator names, business keys and
  free text become aliases derived from the salt: equal names alias equally on every database exported with the same
  salt, so the two sides still compare, and an alias cannot be read back without the salt. Version suffixes of type
  names are kept, so version-free comparisons still hold.
- **Refuses what it does not know.** A text or document column that `convergence-snapshot-tables.json` does not
  classify stops the export with an error naming it, so a column a later release adds can never leak a name.

The first line of a snapshot is its manifest: the format version, whether it is anonymized, the service's id, a check
of the salt (so two files exported with different salts are noticed) and the highest migration the database ran.

### Snapshot policy {#snapshot-policy}

The owner's decision on #3010:

- **Anonymized snapshots may be committed**, and only those. An anonymized export (the default) remaps every id (event,
  stream, message, service) through one mapping derived from the salt, moves every time and the time inside every id by
  one offset derived from the salt, aliases every name, drops every payload, and recomputes every stream digest over the
  remapped ids. It holds no id of its source and replays to the verdict the source reaches
  {verified: ConvergenceAnonymizedSnapshotTests.AnAnonymizedExport_ReplaysToTheVerdictOfTheRawOne_AndHoldsNoIdOfItsSourceAsync}.
- **What no remap can recompute blocks it.** A digest is an XOR fold over a hash of each event id and the id's two halves,
  so a fold over events the snapshot does not hold cannot be recomputed under new ids, and a single-event fold's id lanes
  are the id itself. The anonymized export refuses, naming the tables and rows, when the database holds: carried folds
  of cut, purged or archived history (`wh_stream_digests` carried lanes), stream buckets that fold events it does not
  hold, sealed epochs and removed-history folds (`wh_digest_epochs`, `wh_digest_epoch_removed`), derived composite-child
  ids (events sharing the first 80 bits of their id), and any other table with a fold or derived id the export does not
  recompute {verified: ConvergenceAnonymizedSnapshotTests.AnAnonymizedExport_OfAShapeNoRemapCanRecompute_IsRefused_NamingWhatBlockedItAsync}.
- **Those shapes are covered by synthetic scenarios**, built from real types with fresh ids: purged history, archived
  history and legacy composite children each have one.
- **A raw export stays possible for local diagnosis** (`-Raw`): the source's ids and times, names aliased, payloads
  dropped. Its manifest says it must never be committed, the script refuses to write it inside a git repository, and a
  guard fails if one is ever added to the repository
  {verified: ConvergenceAnonymizedSnapshotTests.NoRawSnapshot_IsEverInTheRepository_AndEveryCommittedOneIsAnonymizedAsync}.

### Replaying a snapshot {#replaying-a-snapshot}

`ConvergencePair.FromSnapshotAsync` loads an origin's and a consumer's snapshot into fresh, migrated stores, with
triggers off so nothing is folded twice and every sequence moved past the rows that use it, and the pair consumes every
type it holds from the origin. The replayed origin owns the namespaces of the types it wrote, as a live origin owns
its contracts' namespace: an origin with owned domains reports only the types inside them, so an origin owning a
namespace the snapshot's renamed types are not in would answer every window empty, and the consumer would seal what it
never compared. Domain claims are not exported for the same reason; the origin's checkpoint announces them again on the
first cycle. `ConvergenceRunner.RunAsync` then runs it like any scenario. A pair exported and
replayed reaches the verdict it reached where it was taken
{verified: ConvergenceSnapshotTests.APairExportedAndLoaded_ReachesTheVerdictItReachedWhereItWasTakenAsync}, and an
export holds no payload or name while equal names alias equally on both sides
{verified: ConvergenceSnapshotTests.TheExport_HoldsNoPayloadOrName_AndAliasesEqualNamesEquallyOnBothSidesAsync}.

## Adding a scenario {#adding-a-scenario}

1. Build the pair in `ConvergenceScenarios` from the [era fixtures](#the-era-matrix): each writes one historical shape
   through the engine's own write paths, or by undoing exactly what a later release added.
2. Write payloads as real records and take type names from the framework's own rendering. Never write JSON or a type
   name by hand.
3. Add it to `ConvergenceScenarios.All` with the issues it reproduces and run it once: the failure prints the report.
   Record the verdict the issue describes. Name it by its shape, never by a service.

## The era matrix {#the-era-matrix}

An **era** is a shape an earlier release wrote that the current one no longer writes: commit sequences stamped before
migration 197, received events with no origin stream version, legacy composite-child ids, purges before positions were
kept, streams archived before their history arrived, deduplication rows past retention, excluded duplicates, and more.
Each era has a definition: where the change that stopped it is, what was written, how to recognize it in data (a query
over one store, or the census for a shape only a pair shows), and a fixture that writes it, proven by its recognizer
{verified: IntegrityEraFixtureTests.EachEraFixture_WritesTheShapeItsRecognizerCounts_OnAPairThatHeldNoneOfItAsync}.

The era list is derived by machine where it can be. Every column a later migration added to a history table names the
era its absence opens, or says why it opens none, and a new column fails a guard until it does
{verified: IntegrityEraFixtureTests.EveryColumnOfEveryHistoryTable_NamesTheEraItsAbsenceOpens_OrWhyItOpensNoneAsync}.
Every maintenance step that settles old data names the era it settles.

A **mechanism** is a part of the engine that moves integrity state, or that the audit drives: folds, the checkpoint,
the audit with its seal and re-answer, repair and redelivery, the ledger re-check, the origin-position fill, placement,
exclusion, and the [local rebuild](#a-local-rebuild-and-its-liveness). The list is
derived from the code: every maintenance step, hosted worker and receptor of the shipped engine is found by reflection
and classified, and an unclassified one fails a guard
{verified: IntegrityEraMatrixGuardTests.EveryEntryPointOfTheEngine_IsClassified_AndNoClassificationIsStaleAsync}.

The matrix holds, for every mechanism and every era, a linked test, a written "cannot occur, because", or a counted
gap. A guard fails when a row or a cell is missing, when a linked test does not exist, and when the number of gaps
changes without the count being changed with it
{verified: IntegrityEraMatrixGuardTests.TheGaps_AreTheOnesKnown_SoClosingOneLowersTheCountAndNoneIsAddedSilentlyAsync}.

Every one of the 24 eras has a fixture, proven by its recognizer. The two declaration eras run against a declared
catalog (a type declared ephemeral, and a type declared superseding by the engine's registry) that the harness gives
the pair, since a store does not hold the catalog's declarations. The superseding one writes `ItemSettingChanged`, a
contract of the origin's owned domain: until round 19 it wrote a type outside it, which the origin reported in no answer,
so every run over the era converged without comparing it. Its history is sealed before the declaring release's reconcile
stamps it, as old history is, one entry of that epoch is still in flight to the consumer, and its pair audits through
windows three epochs wide, since a window one epoch wide never covers an epoch whole and so never reads a stored sealed
fold. Without [migration 1620](stream-integrity#every-column-the-fold-reads) its lost-in-flight run stops with the
drill-down naming no stream; with it, it converges
{verified: ConvergenceMatrixLostInFlightTests.EachShape_WithMessagesLostInFlight_ReachesWhatItAcceptsAsync}. A pair whose
consumer consumes a type the origin does not own is refused when it is created, naming the type
{verified: ConvergencePairOwnershipTests.APair_WhoseConsumerConsumesATypeTheOriginDoesNotOwn_IsRefused_NamingTheTypeAsync}.
Each era is also run through the whole engine, every
mechanism at once, and must converge {verified: IntegrityEraFixtureTests.EachEra_RunThroughTheWholeEngine_ConvergesAsync};
that run is the matrix's test for every cell that had no focused one. Each era runs a second time after the fleet has
upgraded: the base pair and the era's fixture are written under stream order rule 1, then an instance of this build is
live on each side, so the cycle's gate latches rule 2 (origin stream version first), and the origin stream version walk
and the re-sequence by the rule in force meet the era. That run must converge too, and both sides must have switched,
since a run whose gate never opened would prove nothing about rule 2
{verified: IntegrityEraFixtureTests.EachEra_AfterTheFleetOrdersByOriginStreamVersion_RunThroughTheWholeEngine_ConvergesAsync}. The matrix holds 24 eras and 9 mechanisms: 63
cells that cannot occur, each with its reason, no recorded gap, and a test for every other cell. Twenty-four of those
are the local rebuild's, one per era, for one reason: a local rebuild refolds this service's own perspectives from the
events it holds, whatever their origin, position or id, and writes no integrity state (no digest, position, ledger row
or seal), so no era changes what it does or what integrity sees.

The pair runs as a deployed one does: the origin's checkpoint worker sends real checkpoints, announcing the domains the
origin owns, which the consumer's checkpoint receptor records for the misattribution correction; every event's first
hop names the service that wrote it, and metadata distillation turns it into the route written-here restoration reads
as its proof; and the consumer keeps one audit worker across cycles, so the opt-in checks come due on their count.

A fixture writes exactly what the earlier release wrote, whole, or undoes exactly what a later release added. The
era archived before cuts carried their digest shows why. An archive before migration 460 carried nothing: it removed
the stream's digest buckets outright, recorded nothing removed in any epoch, refolded the sealed epochs it covered over
their surviving events and bumped the history generation. The fixture once only zeroed the current archive's carried
columns, which left the events in the bucket and in their epochs' removed rows, a shape no release wrote, and a restore
of it counted them twice. It now undoes exactly what the current archive carried: the stream's buckets go, the removed
rows of its events are taken back out of their epochs, its carried keys and unplaced carried events go, the epochs it
covered are refolded and the generation bumped (#3037). The reachable cousin of the old shape, an archive whose carried
detail later rolled off, has scenarios of its own ([above](#the-scenario-set)).

Twelve eras converged through the whole engine when the harness landed, among them the lane-split era once the pair ran
as a host runs. The other ten were red, each for the reason below, and each is fixed by the integrity round. With the
round merged every era converges under both stream order rules: all 67 era runs pass (each era's fixture against its
recognizer, its run through the whole engine under rule 1 and under rule 2, and the column guard).

| Era | Where the run ended before the round | Fixed by |
|---|---|---|
| Streams archived before their history arrived; archived before cuts carried their digest | stopped at the missing event: the repair was refused, given up and re-armed, and the drill-down asked again every audit. The second era's fixture also wrote a shape no release wrote, corrected as above | #2993, #3037 |
| Legacy composite-child ids | placed under the legacy ids and sealed past them; then the stored stream digest still folded the legacy ids, and the position walk re-read the placed children every lap | #2991, #3014, #3035, #3029 |
| Purged before positions were kept | sealed, but the unplaceable event was escalated to an operator once per audit instead of once | #3015 |
| Received without an origin position; integrity-excluded duplicates; misattributed origin; written here, stored under another origin | sealed, but the consumer's position walk rewrote its row on every lap though it asked nothing, so the pair repeated without progress. The pair itself settles: the misattribution correction and written-here restoration both run, once the origin's owned domains arrive by its checkpoints and the writer's hop rides the envelope | #3029 |
| Origin history only in its archive; object archives before positions were kept | stopped at the event the consumer never received: the windowed stream comparison left archived history out, so the daily drill-down found no stream to repair and nothing asked for the event | #3034 |

Some of what once held eras red was the harness's own: requests counted from one combined list read earlier cycles'
position asks and redeliveries as new. Counted kind by kind, no era sends a request twice in a cycle.

Round 11 adds two eras an older restore wrote, found on a shared dev deployment:

| Era | What the earlier release wrote | Settled by |
|---|---|---|
| `RestoredAfterRollOffUnderTheLegacyUncarry` | A stream restored after its carried detail rolled off, by the restore before migration 1255: it folded the events into the bucket a second time and left them in their epochs' removed part, so the bucket and the sealed epochs count them twice | [the doubled-bucket repair](/v1.0.0/resilience/stream-integrity#a-bucket-an-older-restore-counted-twice) (#3072) {verified: CutsCarryTheirDigestSqlTests.AMarkedBucket_IsRecomputedFromTheStreamsEvents_AndVerifiedBeforeItIsWrittenAsync} |
| `ReceivedUnpositionedArchivedThenRestoredUnderTheLegacyUncarry` | Received events a cut carried to epoch -1 without their positions, some later placed into their epochs, then restored by the restore before 1255: held live, counted twice in their buckets, and still counted as removed where their cut put them | [the removed-row give-back](/v1.0.0/resilience/stream-integrity#a-removed-count-with-no-event-behind-it) (#3074) {verified: CutsCarryTheirDigestSqlTests.ADoubledEventCutWithoutItsPosition_IsGivenBackFromTheOpenWindow_NotFromTheEpochItsPositionNowNamesAsync} |

Each is recognized by a query over the consumer's store and written by its fixture, and every mechanism's cell for it is
closed by its run through the whole engine or a reason it cannot occur. The census's own reading of a pair was also
corrected for both: an archived event a cut carried without its position is held where its placement put it, and a
consumer of one child type of a composite is compared only on the types it consumes.

## Limits {#limits}

- The database measures some waits on its own clock, which no injected clock moves. The harness zeroes the ones shorter
  than a cycle (the divergence report cooldown and the repair back-off), which on a day-long cycle is what the defaults
  give. Longer waits, such as the deduplication retention, are reached by the era fixtures.
- Sealed epochs are refused by the anonymized export as a whole, though only those that fold removed events strictly
  need to be: telling the two apart needs the eligibility rule each epoch was folded under. A snapshot is therefore
  best taken before its epochs close, or exported raw for local diagnosis.

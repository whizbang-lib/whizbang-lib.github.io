---
title: Housekeeping Arbitration — Ranks, Idle Gating, and the Starvation Floor
pageType: concept
verifiedAgainstCommit: 04fcb537e7397619eac5b6dbf5da102e2b17e19a
verifiedDate: 2026-09-03
version: 1.0.0
category: Workers
order: 6
description: >-
  How dead-letter recovery, integrity work, and maintenance sweeps share one
  service without racing each other or degrading live traffic: the rank order,
  the settledness gate and what counts as busy, the bounded-deferral escape
  that prevents permanent starvation, and the decisions, running, run-duration and items metrics
  that make every verdict a dashboard fact.
tags: >-
  housekeeping, arbitration, dead-letter-recovery, maintenance, integrity,
  idle, settledness, deferral, wait-for-idle, starvation, observability
codeReferences:
  - src/Whizbang.Core/Workers/HousekeepingCoordinator.cs
  - src/Whizbang.Core/Workers/HousekeepingSettingsValidator.cs
  - src/Whizbang.Core/Workers/DeadLetterRecoveryWorker.cs
  - src/Whizbang.Core/Workers/MaintenanceWorker.cs
  - src/Whizbang.Core/Observability/HousekeepingMetrics.cs
  - src/Whizbang.Core/Workers/IntegrityAdmission.cs
  - src/Whizbang.Core/Workers/IntegrityDeliveryWorker.cs
  - src/Whizbang.Core/Workers/IntegrityAuditWorker.cs
  - src/Whizbang.Core/Workers/RepairDrainWorker.cs
  - src/Whizbang.Core/Workers/IntegrityCheckpointWorker.cs
  - src/Whizbang.Data.Postgres/CoordinatorFleetSql.cs
  - src/Whizbang.Core/Messaging/SteadyIntegrityTraffic.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Core/Workers/HousekeepingDeferralStore.cs
  - src/Whizbang.Data.Postgres/Migrations/399_TheForcedPassCeilingSurvivesARestart.sql
testReferences:
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/HousekeepingCoordinatorTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/HousekeepingCooldownTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/HousekeepingDeferralCeilingTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/HousekeepingIntegrityAdmissionTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/IntegrityTimerWorkersOnTheMaintainerTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/IntegrityDeliveryWorkerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CountServiceBacklogSqlTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/HousekeepingIntegrityTrafficTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/SteadyIntegrityTrafficTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceWorkerHousekeepingLogTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperFleetRecoveryTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/HousekeepingHigherRankDeferralTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/HousekeepingPersistedDeferralTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/HousekeepingDeferralStoreTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceWorkerDeferralStoreTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/HousekeepingDeferralSqlTests.cs
  - tests/Whizbang.Core.Tests/Observability/HousekeepingMetricsTests.cs
---

# Housekeeping Arbitration

Three background activities want the same quiet moments: dead-letter recovery re-drives parked
messages, integrity work verifies and repairs streams, and maintenance sweeps reclaim space.
Left uncoordinated they race each other and the live workload — a recovery pass in the middle
of a drain puts its re-driven messages straight back onto the queues it is competing with,
which is how a recovery becomes a second storm.

The `HousekeepingCoordinator` arbitrates. Every activity asks permission before running
(`TryBegin`), receives a verdict, and reports completion (`End`). One coordinator per service;
every verdict is counted on the `Whizbang.Housekeeping` meter.

## The rank order

Activities yield only to a **strictly higher** rank:

| rank | activity | why it wins |
|------|----------|-------------|
| 0 | Dead-letter recovery | The DLQ frequently holds the very messages integrity would detect as gaps and ask an origin to redeliver over the wire — healing locally removes the reason to ask |
| 1 | Integrity | Correctness before tidiness |
| 2 | Maintenance | Space reclamation waits for everyone |

Equal ranks never overlap themselves (`AlreadyRunning`), and a lower rank starting while a
higher one runs is refused (`HigherPriorityRunning`). That refusal still counts toward the lower
activity's forced-pass ceiling (see [a higher rank spends the ceiling](#a-higher-rank-spends-the-ceiling)),
so a long run of the higher activity delays the lower one by at most `MaxDeferral`.

## The settledness gate

Every activity is gated on **service settledness**: the store's own backlog counts
(unprocessed inbox rows, active leases, oldest-row age), measured by the same eligibility
predicate the claim path uses. Rows parked with a future `scheduled_for` — operator
quarantine, tag-bound coalescing — are deliberately not claimable, so they are not busy-ness:
counting them once held recovery and maintenance on `ServiceBusy` for a day against a service
that was genuinely idle. Integrity work has been gated the same way since
[#2001](https://github.com/whizbang-lib/whizbang/issues/2001); see
[integrity is idle-gated](#integrity-is-idle-gated).

A gate that cannot measure must not silently disable what it gates: when the backend reports
no backlog measurement at all, the activity proceeds with the distinct `ProceedUnmeasured`
verdict rather than waiting on evidence that will never arrive.

### What counts as work {#what-counts-as-work}

{verified: HousekeepingIntegrityTrafficTests.AServiceWhoseOnlyTrafficIsIntegrityCheckpoints_AdmitsMaintenanceAfterTheCooldownAsync, HousekeepingIntegrityTrafficTests.ApplicationWork_StillResetsTheDwellAsync, HousekeepingIntegrityTrafficTests.WithoutTheFigure_EveryRowStillCountsAsWorkAsync, CountServiceBacklogSqlTests.IntegrityTraffic_IsBacklog_ButNotWorkBesidesIntegrityAsync, CountServiceBacklogSqlTests.ApplicationWork_IsWorkBesidesIntegrity_InEachTableAsync, CountServiceBacklogSqlTests.AServiceWithOnlyIntegrityCheckpoints_AdmitsMaintenanceAfterTheCooldownAsync, SteadyIntegrityTrafficTests.TheTraffic_IsTheCheckpoint_TheRedeliveryRequest_AndItsAnswerAsync, HousekeepingIntegrityTrafficTests.IntegrityOnlyTraffic_AdmitsTheIdleDrainAsync, HousekeepingIntegrityTrafficTests.ApplicationWork_StillHoldsTheIdleDrainBackAsync}

The gate waits for the service to read idle continuously for `SettledCooldown` (default two minutes). It reads idle when
nothing anyone waits for is queued or leased, the idle band is empty, and no perspective events are pending, **leaving
out the framework's steady-state integrity traffic**: the `IntegrityCheckpoint` every peer publishes, the
`RequestRedeliveryCommand` a checkpoint can set off, and the `RedeliveryComposite` that answers it. Application work
still counts, in the inbox, under a peer's lease, or in the outbox, and still resets the cooldown.

The idle drain is admitted on the same reading, with one difference: it asks whether the service is **settled**, so the
idle-band rows it exists to drain do not hold it back. A service whose only traffic is integrity checkpoints and their
redeliveries reads settled and drains its idle band; application work or pending perspective events hold the drain back.

| Choice | Reason | Verified |
|---|---|---|
| Integrity traffic is not work for the idle gate. | With stream integrity on, every peer publishes a checkpoint on its own cadence, and each one (with the redelivery chatter it sets off) is a background-band row for a moment, whether or not the service has any work. Counted as work, those rows reset the dwell every half minute, so a two-minute dwell never completed and maintenance ran only as the forced pass at `MaxDeferral` (about once an hour), carrying the reaper, retention and every other cleanup step at that pace. | {verified: HousekeepingIntegrityTrafficTests.AServiceWhoseOnlyTrafficIsIntegrityCheckpoints_AdmitsMaintenanceAfterTheCooldownAsync} |
| The backlog reading reports it as a separate figure (`ServiceBacklog.NonIntegrityWorkRows`); the other figures still count integrity rows. | The integrity receptors read those figures to tell a row in flight from a row missing, and a redelivery still in the inbox is in flight. Only the housekeeping gate reads the new figure (`IsQuiescentApartFromIntegrity`). | {verified: CountServiceBacklogSqlTests.IntegrityTraffic_IsBacklog_ButNotWorkBesidesIntegrityAsync} |
| The traffic is not moved to the idle band instead. | The idle band is withheld while the service is busy and is itself counted by the gate, so it would delay checkpoints and redeliveries under load, change their claim order, and still keep maintenance waiting. Leaving it out of one reading changes nothing else. | {verified: CountServiceBacklogSqlTests.IdleBandApplicationRows_AreCountedApart_NotAsWorkBesidesIntegrityAsync} |
| Integrity does not also hold maintenance back through the reading. | Integrity already outranks maintenance through the coordinator's slots (see [the rank order](#the-rank-order)), so a sweep never runs over integrity work in this service. | {verified: HousekeepingIntegrityAdmissionTests.Integrity_KeepsItsRankAboveTheSweepAsync} |
| The idle drain leaves integrity traffic out too (#2263). | It was admitted on a reading that still counted every integrity row, so with stream integrity on a service that only exchanged checkpoints rarely read settled, and the idle-band work it had withheld waited. It reads `ServiceBacklog.IsSettledApartFromIntegrity`: the same figure as the dwell, without requiring the idle band to be empty. | {verified: HousekeepingIntegrityTrafficTests.IntegrityOnlyTraffic_AdmitsTheIdleDrainAsync, HousekeepingIntegrityTrafficTests.AnIdleBandBesideIntegrityTraffic_StillAdmitsTheIdleDrainAsync, HousekeepingIntegrityTrafficTests.ApplicationWork_StillHoldsTheIdleDrainBackAsync, SteadyIntegrityTrafficTests.OnlyIntegrityTraffic_IsSettledApartFromIntegrity_ButNotSettledAsync, SteadyIntegrityTrafficTests.ApplicationWork_OrPerspectiveRows_AreNotSettled_ButTheIdleBandIsAsync} |
| A backend that does not measure the figure counts every row, as before. | A gate that cannot tell integrity traffic apart must not read busier traffic as idle. This holds for the dwell and for the idle drain. | {verified: HousekeepingIntegrityTrafficTests.WithoutTheFigure_EveryRowStillCountsAsWorkAsync, HousekeepingIntegrityTrafficTests.WithoutTheFigure_TheIdleDrainStillReadsEveryRowAsWorkAsync, SteadyIntegrityTrafficTests.AnUnmeasuredFigure_FallsBackToSettledAsync} |

The figure is answered as zero or not (it stops at the first application row), and the type names are compared through
`normalize_event_type`, so the stored form and the versioned name the dispatcher writes to the outbox both match. The
deferral and forced-pass log lines print it beside the idle-band rows, the two figures that decide whether the service
reads idle.

### A live lease counts only while its row is unprocessed {#live-lease-unprocessed-only}

{verified: CountServiceBacklogSqlTests.AProcessedRowStillCarryingALiveLease_IsNotAnActiveLeaseAsync, CountServiceBacklogSqlTests.TheCount_ReadsTheInboxStateTableOnlyThroughItsIndexes_WhateverItRetainsAsync}

The active-lease part of the backlog counts inbox rows that are leased to an instance, whose lease
has not expired, **and that are still unprocessed**. Two reasons, either one enough on its own:

- **A completed row is not in-flight work.** The store pass can complete a refused event where it
  stands (a sealed, archived or mixed stream) and leave the claim's lease on the row. Nobody is
  dispatching it. Counting it held the service unsettled until the leftover lease expired, deferring
  every gated activity for no reason.
- **The count must be answered by an index.** The integrity checkpoint measures the backlog on every
  checkpoint, so the count runs constantly. Every index on the inbox state table covers unprocessed
  rows only, so without the unprocessed filter no index could answer the count and each call read the
  whole table, every processed row it retains included: about 126 ms per call on a service retaining
  1.6 million processed rows. With the filter the count is read through the index of owned, unprocessed rows
  (`idx_inbox_state_expired`) and costs the same whatever history the table keeps; on a copy of that
  table the whole count went from 27 ms to 1 ms.

The rule this follows: a count over a work table carries the predicate of the partial index that is
meant to answer it, and its test seeds the rows that predicate excludes, because an empty table hides
the scan.

### Integrity is idle-gated {#integrity-is-idle-gated}

{verified: HousekeepingIntegrityAdmissionTests.Integrity_IsDeferredWhileTheServiceIsBusyAsync, HousekeepingIntegrityAdmissionTests.Integrity_IsDeferredWhileTheServiceIsCoolingDownAsync, HousekeepingIntegrityAdmissionTests.Integrity_ProceedsOnceTheServiceHasStayedQuietAsync, HousekeepingIntegrityAdmissionTests.Integrity_AnUnmeasuredReading_ProceedsAsBeforeAsync, HousekeepingIntegrityAdmissionTests.Integrity_IsForcedAtMaxDeferral_AndNotAMomentBeforeAsync, HousekeepingIntegrityAdmissionTests.Integrity_ACompletedPass_RearmsTheBudgetAsync, HousekeepingIntegrityAdmissionTests.Integrity_SpendsItsOwnBudget_NotTheSweepsAsync, HousekeepingIntegrityAdmissionTests.Integrity_EachRequesterSpendsAndRearmsItsOwnBudgetAsync, HousekeepingIntegrityAdmissionTests.Integrity_KeepsItsRankAboveTheSweepAsync, HousekeepingIntegrityAdmissionTests.Integrity_KeepsItsRankBelowRecoveryAsync, HousekeepingIntegrityAdmissionTests.Integrity_AStrayRelease_DoesNotRearmTheBudgetAsync, HousekeepingCooldownTests.IntegrityIsHeldByTheDwell_LikeRecoveryAsync, IntegrityTimerWorkersOnTheMaintainerTests.TheAudit_OnABusyService_WaitsUntilMaxDeferral_ThenIsForcedThroughAsync, IntegrityTimerWorkersOnTheMaintainerTests.TheRepairDrain_OnABusyService_WaitsUntilMaxDeferral_ThenIsForcedThroughAsync, IntegrityDeliveryWorkerTests.AfterMaxDeferral_ThePassIsForcedThrough_AndDeferredSinceClearsAsync}

Integrity work asks for its slot under the same rule as dead-letter recovery: deferred while the
service is busy or cooling down, admitted once it has stayed settled for `SettledCooldown`, and
forced through once it has been deferred for `MaxDeferral`. Its rank does not change: it still
yields to dead-letter recovery and still holds off the cleanup sweep.

The [stream-integrity](../../resilience/stream-integrity#integrity-work-runs-on-the-maintainer)
activities ask, each on the instance holding the maintainer duty: the integrity delivery drain
(`IntegrityDeliveryWorker`), the deep audit (`IntegrityAuditWorker`), the paced repair drain
(`RepairDrainWorker`), and the idle ledger re-check (`IntegrityLedgerRecheckWorker`) among them. They go through one helper, `IntegrityAdmission`, which measures the backlog,
asks for the slot under the requester's name, and releases it when the pass ends.

**Each requester spends its own deferral budget.** They share one slot but tick at very
different rates. With one shared budget, whichever requester asked first after the ceiling would
take the forced pass and re-arm the ceiling for all of them, starving a requester on a slower tick
for as long as the load lasted. Each requester's ceiling runs from its own first deferral and is
re-armed only by its own completed pass; a release by a requester that did not hold the slot
re-arms nothing.

**Why this changed.** Integrity was originally exempt, on the reasoning that it is
correctness-bearing and that the checkpoint path applies its own rule (a lagging consumer is not a
deficit). That rule still applies on top. The exemption was reversed because the receive side of
integrity work (reconciling a redelivery bundle, comparing a manifest chunk, building a redelivery
for another service) is the expensive part of the feature, and running it alongside ordinary
traffic held a shared database's CPU at its ceiling. None of that work has a deadline measured in
seconds; all of it competes for the same database as the traffic it verifies.

### Checkpoints are exempt {#checkpoints-are-exempt}

{verified: IntegrityTimerWorkersOnTheMaintainerTests.Checkpoints_AreNotIdleGated_BecauseAMissingCheckpointIsTheConsumersLivenessAlarmAsync, IntegrityTimerWorkersOnTheMaintainerTests.TheLivenessCheck_AllowsForTheTimeReceivedCheckpointsWaitedInTheQueueAsync}

Publishing continuity checkpoints is the one integrity activity that never asks for the slot. A
consumer reads a missing checkpoint as its liveness alarm, so deferring checkpoints while their
origin is busy would make every busy service look dead to its consumers. A checkpoint is a
watermark advance and a publish, cheap enough to keep its cadence under any load. It still runs
only on the maintainer. A *received* checkpoint waits in the integrity delivery queue like any other
integrity delivery, so the consumer's stale-origin warning widens its bound by how long the drain
has been deferred; see
[checkpoints are not idle-gated](../../resilience/stream-integrity#checkpoints-are-not-idle-gated).

## The starvation floor

A service with a permanent trickle of inbound work never reads settled at the instant a scan
fires. Without a floor, its dead letters defer forever — observed in production as 20,000 due
rows behind a rule working exactly as written, on a service whose backlog never once touched
zero.

Every gated activity therefore carries a **bounded-deferral escape**: once `MaxDeferral` (default
one hour) has passed since an activity's first deferral, its next request forces one pass through
anyway. The ceiling is a time, not a count of ticks, so it stays put when an operator shortens or
lengthens a scan interval. The forced pass is reported as `ProceedDeferralLimit`, distinct from
`Proceed`, so a dashboard can tell "ran because idle" from "ran because it was never idle once all
hour". The window re-arms when a pass completes, making the escape a bounded trickle under
sustained load, never an open gate. It is measured from the first deferral even across a restart
(see [the ceiling survives a restart](#the-ceiling-survives-a-restart)), and a refusal behind a
higher rank counts toward it (see [a higher rank spends the ceiling](#a-higher-rank-spends-the-ceiling)). The windows are per activity: recovery's deferrals cannot open
maintenance's escape, and each measures from its own first deferral. Integrity goes one step
further and keeps a window per requester (see [integrity is idle-gated](#integrity-is-idle-gated)).

### A higher rank spends the ceiling {#a-higher-rank-spends-the-ceiling}

{verified: HousekeepingHigherRankDeferralTests.ARefusalBehindIntegrity_StartsTheCeiling_SoTheFirstFreeAskPastItIsForcedAsync, HousekeepingHigherRankDeferralTests.ARefusalBehindIntegrity_DoesNotForceThePassBeforeTheCeilingAsync, HousekeepingHigherRankDeferralTests.PastTheCeiling_TheFreedSlotAdmitsTheSweepWithoutWaitingOutTheCooldownAsync, HousekeepingHigherRankDeferralTests.PastTheCeiling_IntegrityIsStillNeverInterruptedAsync, HousekeepingHigherRankDeferralTests.IntegrityRefusedByRecovery_SpendsItsOwnRequestersBudgetOnlyAsync, HousekeepingHigherRankDeferralTests.TheSweepRefusedBehindRecovery_SpendsItsOwnBudgetAsync, HousekeepingHigherRankDeferralTests.WithTheLegacyCount_ARefusalBehindAHigherRankIsCountedAsync}

A `HigherPriorityRunning` refusal spends the refused activity's deferral budget exactly as
`ServiceBusy` and `ServiceCoolingDown` do: the first one starts the ceiling, and each one counts
toward the legacy count when that governs. Once `MaxDeferral` has passed, the first ask that finds
the higher slot free is admitted as `ProceedDeferralLimit`, without also waiting out a fresh
`SettledCooldown`. The rank itself is unchanged: while integrity (or recovery) holds the slot, the
lower activity is refused however long it has waited, and the higher activity is never interrupted.
The same holds one rank up: an integrity requester refused while recovery holds the slot spends its
own requester's budget, and only that one.

**Why.** The refusal used to return before the budget was touched, so time held back behind a
higher rank did not count. A long integrity audit, such as the multi-window catch-up after a
restart, kept maintenance waiting for its whole length, and the hour only began once the slot was
free; a service that kept integrity busy kept its cleanup waiting with no bound. Time held back is
time held back, whichever activity holds the slot. Waiting out the cooldown past the ceiling would
add the cooldown to the bound every time the higher activity let go, which is the delay the ceiling
exists to stop.

### The ceiling survives a restart {#the-ceiling-survives-a-restart}

{verified: HousekeepingPersistedDeferralTests.AfterARestart_TheCeilingRunsFromTheStoredFirstDeferralAsync, HousekeepingPersistedDeferralTests.TheFirstDeferral_IsReportedForTheStore_AndOnlyOnceItHoldsNoneAsync, HousekeepingPersistedDeferralTests.AStoreThatMissedTheRecord_IsGivenThisProcesssFirstDeferralAgainAsync, HousekeepingPersistedDeferralTests.WithoutTheFigure_NothingIsRecorded_AndTheCeilingIsMeasuredInMemoryAsync, HousekeepingPersistedDeferralTests.AGrantWhileTheStoreHoldsTheBudget_AsksForItToBeClearedOnceThePassEndsAsync, HousekeepingPersistedDeferralTests.TheEarlierOfTheStoredAndTheInMemoryFirstDeferral_GovernsAsync, HousekeepingPersistedDeferralTests.EachIntegrityRequester_HasItsOwnStoredBudgetAsync, HousekeepingPersistedDeferralTests.ARefusalBehindAHigherRank_IsRecordedTooAsync, HousekeepingPersistedDeferralTests.AnAskRefusedBecauseThePassIsAlreadyRunning_ChangesNothingStoredAsync, HousekeepingDeferralStoreTests.AFailedRecord_IsLogged_AndThePassGoesOnAsync, HousekeepingDeferralStoreTests.AFailedClear_IsLogged_AndThePassGoesOnAsync, MaintenanceWorkerDeferralStoreTests.ADeferredSweep_RecordsItsFirstDeferral_AndAPassThatEnds_ClearsItAsync, HousekeepingDeferralSqlTests.TheFirstDeferral_IsReadWithTheBacklog_AndTheFirstWriterWinsAsync, HousekeepingDeferralSqlTests.AClear_RemovesOnlyItsOwnBudgetAsync}

The moment each budget was first deferred is held in the service's store, in
`wh_housekeeping_deferrals` (one row per budget being spent: `maintenance`,
`dead-letter-recovery`, and `integrity:<requester>` for each integrity requester). It is keyed by
budget within the service's own schema, the same scope the backlog that decides settledness is
measured over, so every instance of the service shares it: any instance deferring starts the
clock, and any instance completing a pass of that activity clears it.

```mermaid{caption="The first deferral of a run is recorded in the service's store, read back with the backlog after a restart, forces the pass at the ceiling, and is cleared once the pass ends." tests=["HousekeepingPersistedDeferralTests.AfterARestart_TheCeilingRunsFromTheStoredFirstDeferralAsync", "HousekeepingPersistedDeferralTests.TheFirstDeferral_IsReportedForTheStore_AndOnlyOnceItHoldsNoneAsync", "MaintenanceWorkerDeferralStoreTests.ADeferredSweep_RecordsItsFirstDeferral_AndAPassThatEnds_ClearsItAsync"]}
sequenceDiagram
    participant W as Worker (maintenance, recovery, integrity)
    participant C as HousekeepingCoordinator
    participant S as Service store
    W->>S: Measure the backlog (with the stored first deferrals)
    S-->>W: ServiceBacklog + HousekeepingDeferrals
    W->>C: TryBegin(activity, backlog)
    C-->>W: Refused, DeferralToRecord (first deferral of a run)
    W->>S: Record it (the first writer wins)
    Note over W,S: The process restarts; the stored moment stays
    W->>S: Measure the backlog
    S-->>W: The earlier first deferral
    W->>C: TryBegin(activity, backlog)
    C-->>W: ProceedDeferralLimit, DeferralToClear
    W->>W: Run the pass, End
    W->>S: Clear the budget's record
```

The coordinator decides under its lock and does no I/O there. The stored moments arrive with the
backlog reading, in the same statement, and a decision reports what the caller changes: the first
deferral of a run to record (`Decision.DeferralToRecord`), and, for a grant while the store held
the budget, the record to clear once the pass ends (`Decision.DeferralToClear`). Maintenance,
dead-letter recovery and the integrity requesters all apply them through one internal helper, so
none of them can forget to.

**The rules, and why.**

| rule | why |
|------|-----|
| The earlier of the stored and the in-memory first deferral governs. | The store can only move the ceiling earlier, never later than the one the process measured itself, so a record that is lost, late, or never written (a failed write, a backend that accepts the reading but not the write) costs nothing over the in-memory behavior. |
| The first deferral is recorded only when the store holds none for the budget, and the first writer wins. | One write per run of deferrals, not one per tick; two instances deferring at once keep the earlier moment. |
| A grant asks for a clear only when the store held the budget, and the clear happens after the pass ends. | A completed pass is what re-arms the ceiling, as it always has; a pass that dies with its process leaves the record, so the next process forces its pass promptly. A delete per pass for nothing would be a write per pass. |
| A refusal for `AlreadyRunning` changes nothing stored. | The activity is running, so nothing is being held back. |
| A failed write is logged as a warning and the pass goes on. | Recording is best-effort; the in-memory ceiling still holds. |
| Without the figure (a backend that does not report it, an unmeasured reading, or an in-memory host), the ceiling is measured in memory exactly as before. | A gate that cannot measure keeps its prior behavior. |
| The legacy count (`MaxConsecutiveDeferrals`) is not stored. | It counts ticks of one process; only the time ceiling has a meaning across processes. |

The record is written on the instance's clock and compared on the clock of whichever instance
reads it, so clock skew between instances moves the ceiling by that skew, seconds against an hour.

### Tick, idle gate, and forced ceiling

Three settings decide when maintenance runs, and they answer different questions:

| setting | default | question it answers |
|---------|---------|---------------------|
| `Whizbang:Workers:Maintenance:IntervalMinutes` (the tick) | `10` | How often the sweep asks to run |
| `Whizbang:Housekeeping:SettledCooldown` (the idle gate) | `00:02:00` | How long the service must read settled, without a break, before an ask is granted |
| `Whizbang:Housekeeping:MaxDeferral` (the forced ceiling) | `01:00:00` | The longest asks can keep being refused before one is granted anyway |

The forced pass lands on the first tick at or after the ceiling, so the actual wait is at most
`MaxDeferral` plus one tick. Dead-letter recovery asks on its own tick
(`Whizbang:DeadLetterRecovery:ScanIntervalMinutes`) and shares the same idle gate and ceiling, and
so do the integrity requesters, on theirs (`Whizbang:StreamIntegrity:IntegrityDeliveryIntervalSeconds`
for the delivery drain, the audit interval, and the repair drain's one-second tick).

### Precedence over the legacy count

Before `MaxDeferral`, the ceiling was `MaxConsecutiveDeferrals` (default 6) deferred asks, which made
the real limit the count times the tick. The count still works, with this precedence:

1. `MaxDeferral` is configured: the time governs, and the count is ignored.
2. Only `MaxConsecutiveDeferrals` is configured: the legacy count governs, unchanged.
3. Neither is configured: the default one-hour time ceiling governs.

At the default 10-minute tick, the default hour forces the same seventh ask the default count did,
so a host that configured neither sees no change until it changes the tick.

## Recovery's own opt-down

`DeadLetterRecoveryOptions.WaitForIdle` (default `true`) is what enrolls recovery in the
arbitration. Setting it `false` restores the legacy anytime-runner: no settledness gate, and
no slot held — it never defers integrity or maintenance either. The safety mechanisms that are
not scheduling — the loop breaker, redelivery observation accounting, poison detection — apply
in both modes.

## Configuration

Bound turnkey from configuration (no host code; hosts without `IConfiguration` keep code
defaults):

| section | key | default | meaning |
|---------|-----|---------|---------|
| `Whizbang:Housekeeping` | `MaxDeferral` | `01:00:00` | Longest time an activity can be deferred before a forced pass; the starvation floor for recovery, integrity and maintenance alike. Must be positive |
| `Whizbang:Housekeeping` | `SettledCooldown` | `00:02:00` | How long the service must read settled continuously before a pass is admitted |
| `Whizbang:Housekeeping` | `MaxConsecutiveDeferrals` | `6` | Legacy fallback, used only when set and `MaxDeferral` is not: busy verdicts tolerated before a forced pass |
| `Whizbang:DeadLetterRecovery` | `WaitForIdle` | `true` | Enrolls recovery in the arbitration at the highest rank |

## Observability

Everything above is a dashboard fact on the `Whizbang.Housekeeping` meter:

| instrument | tags | reads as |
|------------|------|----------|
| `whizbang.housekeeping.decisions` | `activity`, `verdict` | Every arbitration answer: `Proceed`, `ProceedUnmeasured`, `ProceedDeferralLimit`, `ServiceBusy`, `AlreadyRunning`, `HigherPriorityRunning` |
| `whizbang.housekeeping.running` | `activity` | Which activity holds the slot right now |
| `whizbang.housekeeping.run_duration` | `activity`, `requester` (integrity only) | How long each run held the slot, in seconds, recorded when it ends |
| `whizbang.housekeeping.items` | `activity` | Volume rollup: rows recovered, swept, or repaired per activity |
| `whizbang.idle.seconds_since_activity` | `last_source` | The idle signal the gate ultimately protects |

A healthy service under load shows `ServiceBusy` deferrals punctuated by `Proceed` grants in
idle windows; a permanently busy one shows the periodic `ProceedDeferralLimit` heartbeat, one per `MaxDeferral` after
the first deferral. A
`decisions` stream that is entirely absent means the coordinator is not the metered one — a
wiring defect, not quiet.

### When each activity ran, and for how long {#when-each-activity-ran-and-for-how-long}

Two instruments answer this together:

- **`whizbang.housekeeping.running`** is a timeline: 1 while an activity holds the slot, 0 otherwise. It is sampled at
  each metric export, so a run that starts and ends between two exports leaves no mark on it.
- **`whizbang.housekeeping.run_duration`** is a histogram in seconds, with one measurement for every run that ended. Its
  count is the number of runs, however short, and its sum over a period is the time spent.

Group either one by `activity`: `Integrity`, `Maintenance` or `DeadLetterRecovery`. Integrity work shares one slot, so its
durations also carry `requester`, the worker that ran: the audit, the repair drain, the delivery drain and the others.
A hold that names no worker has no `requester`.

| question | chart |
|----------|-------|
| Is integrity or maintenance running now? | `running` by `activity`, per instance |
| How often does the audit run, and how long does it take? | count and average of `run_duration` where `requester` is `IntegrityAuditWorker` |
| How much time went to maintenance today? | sum of `run_duration` where `activity` is `Maintenance` |

A run is recorded when it ends, so the one in progress shows only on `running`. Checkpoints are exempt from the
arbitration, so neither instrument counts them. For one maintenance task, use `whizbang.maintenance.task_duration`; for
the steps inside one audit, use its [trace](/v1.0.0/resilience/stream-integrity#integrity-traces).

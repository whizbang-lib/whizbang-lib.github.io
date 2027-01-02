---
title: Claim loop
pageType: concept
order: 2
description: >-
  How ClaimWorker polls claim_work: wake sources, one second between
  claims, the command
  lane, row-bounded acquisition, breadth-first head probing, claim-latency
  feedback on the adaptive window, work stealing, the per-category outstanding
  budget with the perspective drain cap, the release of unstarted leases by a
  stuck instance, outbox stream runs with the immediate re-claim after a full
  outbox acquisition, why the re-offer hands on only streams the drain can
  fetch, why a claim runs only the statements that can find work, how a claim
  keeps the queue tables' planner statistics
  true, how a claim ranks only the peers that are alive and eligible for work,
  why a caller that is not eligible claims nothing, how a claim decides by
  the published partition map and, with ownership by map on, waits rather
  than ranking itself, how an owner renews the
  inbox leases it let run out, why the perspective drain's calls are priced
  by their batch rather than the backlog or the applied history, why the
  per-stream walk stops at its row bound at every depth, where each re-offer
  walk starts and how a measurement fixes that start,
  why a claim no longer announces the caller's lifecycle phase, what wakes the
  loop and what does not, why the drain linger polls on every host, why the
  short-circuit and the guards ask only for work the claim could take now, why
  a claim plans its holder reads per call, and how lapsed leases are recovered
  from one release function and a slow safety sweep, and how fresh and
  re-taken inbox work each get a share of every claim, and how the outbox
  acquisition locks its rows in one sequence in stream order while overlapping
  claimers settle each stream by a token and move on, and why a claim leases an
  outbox stream only from its first row.
tags: 'work-coordinator, claim-loop, claim-work, acquisition, backpressure, work-stealing, command-lane'
codeReferences:
  - src/Whizbang.Core/Workers/StreamsOwedAClaim.cs
  - src/Whizbang.Data.Postgres/Migrations/1430_APerspectiveClaimKeepsTheStreamOrderWithoutItsIndexes.sql
  - src/Whizbang.Data.Postgres/PerspectiveClaimIndexNotices.cs
  - src/Whizbang.Core/Workers/ClaimWorker.cs
  - src/Whizbang.Data.Dapper.Postgres/DapperWorkCoordinator.cs
  - src/Whizbang.Core/Workers/AdaptiveClaimWindow.cs
  - src/Whizbang.Core/Workers/AdaptiveOutstandingBudget.cs
  - src/Whizbang.Core/Workers/ClaimCycleReport.cs
  - src/Whizbang.Core/Messaging/ClaimWorkRequest.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Data.Postgres/Migrations/145_BoundedAcquisitionRewrite.sql
  - src/Whizbang.Data.Postgres/Migrations/150_BucketAwareClaim.sql
  - src/Whizbang.Data.Postgres/Migrations/157_ClaimAcquisitionBounded.sql
  - src/Whizbang.Data.Postgres/Migrations/171_OutboxStreamRuns.sql
  - src/Whizbang.Data.Postgres/Migrations/204_DirectInstancesAreLiveByTheirAliveLock.sql
  - src/Whizbang.Data.Postgres/Migrations/207_ClaimRefreshesStaleQueueStatistics.sql
  - src/Whizbang.Data.Postgres/Migrations/661_AClaimNeverWaitsToRefreshStatistics.sql
  - src/Whizbang.Data.Postgres/QueueStatisticsRefreshNotices.cs
  - src/Whizbang.Data.Postgres/Migrations/229_OnlyReadyInstancesAreEligibleForWork.sql
  - src/Whizbang.Data.Postgres/Migrations/278_OneWriterOfTheInstancePhase.sql
  - src/Whizbang.Data.Postgres/Migrations/300_AnIneligibleCallerClaimsNothing.sql
  - src/Whizbang.Data.Postgres/Migrations/230_ReceivedStreamsKeepTheProducersOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/349_ReOfferOnlyFetchableStreams.sql
  - src/Whizbang.Data.Postgres/Migrations/367_TheClaimRunsOnlyWhatCanFindWork.sql
  - src/Whizbang.Data.Postgres/Migrations/390_TheClaimLeasesNoInboxAFullWorkingSetWouldHandBack.sql
  - src/Whizbang.Data.Postgres/Migrations/462_HeldLeasesAreRenewedByTheirOwner.sql
  - src/Whizbang.Data.Postgres/Migrations/536_PerspectiveWorkQueueCallsArePricedByTheBatch.sql
  - src/Whizbang.Data.Postgres/Migrations/557_TheStreamWalkStopsAtItsBoundAtEveryDepth.sql
  - src/Whizbang.Data.Postgres/Migrations/598_TheReOfferWalkStartCanBeSeededForAMeasurement.sql
  - src/Whizbang.Data.Postgres/ConcurrentIndexBuild.cs
  - src/Whizbang.Core/Workers/OutboxDrainWorker.cs
  - src/Whizbang.Core/Signals/BasePollSignalSource.cs
  - src/Whizbang.Core/Signals/PollIdleBackoff.cs
  - src/Whizbang.Core/Workers/TransportConsumerWorker.cs
  - src/Whizbang.Core/Workers/MaintenanceWorker.cs
  - src/Whizbang.Core/Messaging/InboxStoreReport.cs
  - src/Whizbang.Data.Postgres/InboxStoreWorkSql.cs
  - src/Whizbang.Data.Postgres/ClaimAcquisitionNotices.cs
  - src/Whizbang.Data.Postgres/LapsedLeaseSweep.cs
  - src/Whizbang.Data.Postgres/Notifications/PgWorkAvailablePollSources.cs
  - src/Whizbang.Data.Postgres/Migrations/1110_AWakeAsksForWorkTheInstanceCouldTakeNow.sql
  - src/Whizbang.Data.Postgres/Migrations/1120_AClaimAsksOnlyForWorkItCouldTakeNow.sql
  - src/Whizbang.Data.Postgres/Migrations/1121_AnInstanceThatOwnsEveryPartitionReadsNoOwnershipSet.sql
  - src/Whizbang.Data.Postgres/Migrations/1122_AnUnownedOutboxRowIsFoundByWhenItIsDue.sql
  - src/Whizbang.Data.Postgres/Migrations/1140_EveryReleaseGoesThroughOneFunction.sql
  - src/Whizbang.Data.Postgres/Migrations/1340_OutboxClaimsAndContinuationsLockInOnePass.sql
  - src/Whizbang.Data.Postgres/Migrations/1690_AClaimLeasesAStreamOnlyFromItsFirstRow.sql
  - src/Whizbang.Data.Postgres/Migrations/1711_AnInboxClaimLeasesAStreamOnlyFromItsFirstRow.sql
  - src/Whizbang.Data.Postgres/Migrations/1712_APerspectiveClaimLocksItsRowsInOnePass.sql
  - src/Whizbang.Data.Postgres/Migrations/1714_LapsedLeasesAreReleasedTableByTable.sql
  - src/Whizbang.Data.Postgres/Migrations/1800_TheInboxDrainDispatchesAStreamOnlyAsAPrefix.sql
  - src/Whizbang.Data.Postgres/Migrations/1801_TheStorePassWritesItsRowsInMessageIdOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/1802_TheReOfferPassesOverAStreamThatWaitsForItsHead.sql
  - src/Whizbang.Data.Postgres/Migrations/1803_ALeasedInboxRowBehindAFailedOneIsReported.sql
  - src/Whizbang.Data.EFCore.Postgres/EFCoreWorkCoordinator.cs
  - src/Whizbang.Data.Postgres/Migrations/1500_AClaimPassesOverAStreamInFlightInOneProbe.sql
  - src/Whizbang.Core/Workers/ClaimInFlightStreams.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LostDoorbellIntegrationTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ClaimWorkerCalmCadenceTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ClaimWorkerDoorbellInFlightTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PerspectiveClaimIndexNoticesTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimWorkRegistrationSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CoalesceFoldCoordinatorSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/MultiStream/MultiStreamCommandStoreSqlTests.cs
  - tests/Whizbang.Core.Component.Tests/ClaimWorkerLifecyclePhaseTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/WorkEligibilitySqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/HeartbeatPhaseOrderSqlTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ClaimWorkerAcquisitionBoundsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimInboxWorkingSetSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OwnerLeaseRenewalSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimWorkPlanShapeTests.ExpiredLeases.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ClaimWorkerRunPermitTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperWorkCoordinatorGuardAndGateTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/AdaptiveClaimWindowLatencyTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/BoundedAcquisitionRewriteSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimWorkPlanShapeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/HeldBackEventsDoNotCrowdTheReOfferTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimReofferPlanShapeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimReofferWalkCostSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimReofferInFlightWalkCostSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimInFlightReofferSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimWalkSeedSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimFixedCostSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PerspectiveWorkQueueBacklogCostSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimWorkStaleStatisticsTests.cs
  - tests/Whizbang.Core.Component.Tests/Signals/PollSignalSourceIdleBackoffTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxStreamRunSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxStreamRunDrainMeasurementTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxDrainWorkerStreamRunTests.cs
  - tests/Whizbang.Core.Component.Tests/ClaimWorkerAliveLockTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/AliveLockLivenessSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Performance/AliveLockRankCostScenarioTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Performance/ClaimPollPerCallCostScenarioTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerWakeTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ClaimWorkerBusWiredLingerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ClaimWorkerReemissionBackoffTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ClaimWorkerStealLogTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceWorkerLapsedLeaseSweepTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxStoreWorkForInstanceSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PgWorkAvailablePollSourceClaimableWorkTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimableWorkExistsSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimableCandidatesSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimDueAwarenessSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimGuardSoundnessPropertyTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimHolderReadPlansSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimPlanCacheTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimInboxAcquiredNoticeSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimAcquisitionNoticesTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimMapModeExpiredLeaseSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/HolderReleaseSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/HolderReleaseCoordinatorTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperHolderReleaseTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperInboxStoreWorkForInstanceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxStreamRunDeadlockSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxStreamRunDeadlockSqlTests.OnePass.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxHeadOverfetchClaimSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxStreamPrefixClaimSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxStreamPrefixClaimSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxDrainPrefixSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxWaitingStreamsDoNotCrowdTheReOfferTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxRowsAwaitingHeadReportSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StorePassLockOrderSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PerspectiveWorkCanonicalLockOrderSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LapsedLeaseReleaseLockOrderSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Performance/OutboxClaimLockPassCostScenarioTests.cs
---

# Claim loop

`ClaimWorker` is the only worker that polls the database. Every other worker is producer/consumer-driven (channel reads, bounded buffers, on-demand). This page describes the claim loop's design and tunables.

## What it does

```
loop:
  await wake (semaphore released by NOTIFY signal | local channel produce | adaptive timeout)
  using hold = await RunPermit.EnterAsync(ct)   ← waits while the run permit is closed; a stop ends the loop
  workBatch = await coordinator.ClaimWorkAsync(req, ct)
  if workBatch.InboxWork ∪ OutboxStreamIds ∪ InboxStreamIds ∪ PerspectiveStreamIds is non-empty:
    consecutiveEmptyPolls = 0
    OnBatchClaimed(workBatch)         ← downstream wiring (channels)
  else:
    consecutiveEmptyPolls++
  await semaphore.WaitAsync(adaptivePollWaitMs)
```

Three things make this efficient:

1. **Empty-call short-circuit in `claim_work` SQL** — when no work exists, the function returns in ≤ 1 ms (vs the legacy 17 ms floor).
2. **Adaptive backoff**: empty polls double the wait until `PollingMaxIntervalMilliseconds` (10 s default).
3. **Wake semaphore** — `RequestImmediatePoll()` releases the wait so notifications and local producers wake the worker immediately.

## Each claim is a hold of the run permit {#run-permit}

`ClaimWorker` takes each claim, and hands its batch to the drain channels, inside a hold of the instance's
[run permit](/v1.0.0/resilience/managed-resource-run-control#one-run-control-path). While the permit is closed (a
pause, a stand-down or a stop) no claim is made: the first claim waits for the permit to open, and a stopped permit
ends the loop without a claim. The [run-control path](/v1.0.0/resilience/managed-resource-run-control#halt-sequence)
waits for the hold in hand to be disposed before it releases anything, so it never releases a batch that is still
being handed off.
{verified: ClaimWorkerRunPermitTests.AClosedPermit_HoldsTheFirstClaim_AndEveryClaimIsTakenInsideAHoldAsync, ClaimWorkerRunPermitTests.AStoppedPermit_EndsTheClaimLoopWithoutAClaimAsync}

The other claiming workers do the same: the multi-stream command worker, the coalesce shipper and the schedule worker.
A source guard fails any claim call that neither takes a hold nor asks the maintainer question (see
[enforcement](/v1.0.0/resilience/managed-resource-run-control#run-permit-enforcement)).
{verified: CoordinationSourceGuardTests.EveryClaim_ObeysTheRunPermitAsync}

**Why in the process, not only in the claim SQL.** Earlier releases broadcast `Pausing` and `Paused` while the claim
loop kept polling, and only the claim function refused a caller whose row was no longer eligible. That cost a round
trip per poll to learn nothing, and it left a window between the phase being written and the next claim seeing it. The
permit is in memory, so the next claim is held the moment the permit closes.

### On a halt, unstarted leases are released {#release-on-halt}

`ClaimWorker` is an `IReleasesHeldWork`: step 4 of the run-control path. Once no claim is in hand, it names the
inbox and perspective streams of its **last claim** that the drain channels report as not in flight, and calls
`IWorkCoordinator.ReleaseUnstartedLeasesAsync` on them, the same release a [stuck instance](#releasing-unstarted-work)
makes. A peer takes those streams over at once instead of after their leases lapse. A stream a drain has begun is
finished here, never released under it, and before any claim there is nothing to release.
{verified: ClaimWorkerRunPermitTests.ReleaseHeldWork_ReleasesTheLastClaimsStreamsThatNoDrainHasStartedAsync, ClaimWorkerRunPermitTests.ReleaseHeldWork_BeforeAnyClaim_ReleasesNothingAsync}

Both drivers implement the release: the Dapper coordinator calls `release_unstarted_leases` as EF Core does, and two
empty lists cost no round trip.
{verified: DapperWorkCoordinatorGuardAndGateTests.ReleaseUnstartedLeasesAsync_ReleasesThisInstancesUnprocessedInboxLease_AndEndsItsStreamOwnershipAsync, DapperWorkCoordinatorGuardAndGateTests.ReleaseUnstartedLeasesAsync_NoStreams_CostsNoRoundTripAsync, DapperWorkCoordinatorGuardAndGateTests.ReleaseUnstartedLeasesAsync_ThroughTheGate_ReleasesAsync}

## One second between claims {#one-second-between-claims}
{verified: ClaimWorkerCalmCadenceTests.Calm_ItClaimsEverySecond_AndNeverSlowsDownAsync, LostDoorbellIntegrationTests.WorkStoredWhileCalm_WhoseDoorbellNeverArrives_IsClaimedWithinASecondAsync}

Doorbells wake the loop at once. While nothing wakes it, it still claims **every second**
(`NotifyHealthyPollingIntervalMilliseconds`, default 1000), so work whose doorbell was lost is claimed in about a second
([#3495](https://github.com/whizbang-lib/whizbang/issues/3495)). Before, the loop napped 5 to 10 seconds after an empty
claim and then waited up to 10 more for a wake, so such work waited up to about 20 seconds.

A doorbell is lost when its sender dies between its commit and its ring, which runs after the commit, or when the
listening connection drops before its keepalive notices. The work is committed in both cases. It is late, not lost.

Work is noticed in three layers, each covering the failures of the one above it:

| Layer | When it acts | What it covers |
|---|---|---|
| Doorbell | At once, after the commit | The normal case |
| [Drain linger](#the-drain-linger) | In half-second pauses for 8 s after work is found | Doorbells held back under a flood, for at most 7 s |
| The next claim | Within a second of the last one | A doorbell that was lost, and work that rings none |

```
after fresh work, inside the drain linger     → half-second pauses, unchanged
after an empty claim                          → 1 s, however long the service has been idle
after a claim that offered only the same work → 1 s
after a failed claim                          → 1 s, 2 s, 4 s, 8 s, then 10 s (PollingMaxIntervalMilliseconds) until one succeeds
```

| Choice | Why | Verified |
|---|---|---|
| The interval does not grow while the service is idle. | An idle service is where a lost doorbell waits longest. A claim with nothing to take ends at its [short-circuit](#claimable-candidates): one round trip, about a millisecond and 60 buffers, so there is nothing worth backing off. | {verified: ClaimWorkerCalmCadenceTests.Calm_ItClaimsEverySecond_AndNeverSlowsDownAsync} |
| The claim itself is the check. | A separate, cheaper question would have to repeat the claim's rules exactly. One that wrongly answers no strands the work it was meant to find, and it was no cheaper when measured. | {verified: LostDoorbellIntegrationTests.WorkBehindADeepBacklog_IsClaimedWithinASecondAsync} |
| A claim that finds nothing writes nothing and locks no row. | Every instance makes one every second for as long as it runs. | {verified: LostDoorbellIntegrationTests.AClaimThatFindsNothing_WritesNothing_AndLocksNoRowAsync} |
| The second also holds after a claim that only offered the same work again. | New work can lose its doorbell while this instance is still busy with what it holds. | {verified: LostDoorbellIntegrationTests.WorkStoredWhileOtherWorkIsOfferedAgain_WhoseDoorbellNeverArrives_IsClaimedWithinASecondAsync, ClaimWorkerCalmCadenceTests.OfferingTheSameWorkAgain_ItClaimsEverySecondAsync} |
| Completions never make it claim sooner. | The system's own traffic wakes the loop constantly and once set its pace, at many claims a second ([#635](https://github.com/whizbang-lib/whizbang/issues/635)). One a second still damps that. | {verified: ClaimWorkerCalmCadenceTests.UnderConstantCompletions_ItStillClaimsOnceASecondAsync} |
| Failed claims back off on a count of their own. | A failing database must not be tried every second, and a long idle spell before a failure must not stretch the wait after it. A claim that failed keeps its doorbell without retrying at once; a new doorbell cuts the wait short. | {verified: ClaimWorkerCalmCadenceTests.AFailingDatabase_IsTriedLessAndLess_AndTheFirstAnswerRestoresTheSecondAsync, ClaimWorkerCalmCadenceTests.AFailedClaim_KeepsItsDoorbell_ButDoesNotRetryAtOnceAsync, ClaimWorkerCalmCadenceTests.ADoorbell_CutsAFailuresWaitShortAsync} |
| Every host gets the same second. | The loop needs no notification driver for it. A Dapper host, or one whose NOTIFY is down, used to wait 10 seconds. | {verified: ClaimWorkerCalmCadenceTests.WithoutANotificationDriver_ItClaimsEverySecondAsync, ClaimWorkerCalmCadenceTests.WhileNotifyIsDown_ItClaimsAtLeastEverySecondAsync} |

**What it costs.** An idle instance makes one claim a second, which takes about a millisecond. During an import, an instance
that has work already claims many times a second, so nothing changes for it. An instance that has none beside a peer that
is importing pays more per claim, because it reads past the peer's moving rows: about 50 milliseconds, once a second. With
four instances, one of them importing and three calm, the database was busy about 15% longer, claims kept about the same
share of its time, and the import was no slower. With all four importing there was no difference at all.

**Whose work it covers.** The second covers the work this instance may take. Work that belongs to an instance that died
is taken once that instance is declared dead: every live instance is then woken, and the work is claimed by whichever
owns it next. Without ownership by map, an instance with nothing of its own may also [steal](#stealing) unowned work of
another's, after two empty claims as before. {verified: HolderReleaseCharacterizationSqlTests.Reap_WakesEveryLiveInstanceItself_AndQueuesNoDoorbellAsync, ClaimWorkerAcquisitionBoundsTests.Claim_StealsOnlyAfterTwoConsecutiveEmptyInboxClaimsAsync}

**With the safety net off.** `EnableSafetyNetPoll = false` means no safety net while NOTIFY is healthy, and so **gives up
the one-second guarantee**: work whose doorbell is lost then waits up to 20 seconds on a host with the signal bus wired,
and without one until something else wakes the loop. The default is on. {verified: ClaimWorkerCalmCadenceTests.WithTheSafetyNetOff_AHealthyHostWaitsAsBefore_AndOneWithoutNotifyDoesNotAsync}

**A known limit without ownership by map.** While [ownership by map](partition-assignment.md#ownership-by-map) is off,
stored rows name no owner, so each claim reads a bounded number of the oldest unowned rows, whichever instance they
belong to. Behind a live peer's deeper unowned backlog a claim does not reach this instance's own row, however often it
runs, and the row waits until the peer has caught up. For the outbox that is 200 rows at the loop's smallest window. The
inbox keeps moving: an instance with nothing of its own [takes the peer's rows](#stealing) as well. With ownership by
map, the default once every live instance supports it, a claim reads this instance's rows by themselves and the limit does
not exist. {verified: LostDoorbellIntegrationTests.WithoutOwnershipByMap_BehindAPeersDeepUnownedOutbox_TheRowWaitsForThePeerAsync, LostDoorbellIntegrationTests.WithoutOwnershipByMap_BehindAPeersDeepUnownedInbox_TheCalmInstanceTakesThePeersRowsAsync}

**Configuration.** Below 250 the host refuses to start, naming the key. `null` sets no interval: the loop then backs off
from `PollingIntervalMilliseconds` to `PollingMaxIntervalMilliseconds` while idle, and the guarantee is gone.
{verified: ClaimWorkerOptionsValidatorTests.Validate_AClaimIntervalBelowItsMinimum_FailsNamingTheKeyAsync, ClaimWorkerCalmCadenceTests.TheInterval_IsTheConfiguredOneAsync, V502DefaultsTests.NotifyHealthyPollingIntervalMilliseconds_DefaultsToOneSecondAsync}

The pause cap (`PollingMaxIntervalMilliseconds`) is auto-clamped at startup to
`AbandonStaleInstanceThresholdSeconds × 1000 / 3` so the heartbeat budget stays satisfied.

### What is measured in time {#what-is-measured-in-time}
{verified: ClaimWorkerCalmCadenceTests.WorkOfferedAgainAndAgain_IsReportedByHowLong_NotByHowManyClaimsAsync}

The loop warns when it keeps offering the same work again, because the work is then not completing. It used to warn after
eight such claims in a row, which took over a minute. At one claim a second eight take eight seconds, which ordinary work
can need. So the warning now also waits until the repeats have lasted `RepeatStallWarningSeconds` (default 75), and comes
again when they have lasted four times as long. Its meaning does not change with how often the loop claims.

### The store-backed pull sources back off too

The claim loop is not the only thing that polls. Each work category has a pull source that asks the
store "is there anything for this instance" on a fixed cadence (5 s) as a backstop for a missed
NOTIFY, plus a due-schedule probe. With every queue empty those probes were most of the transactions
a busy database committed: over a hundred a second, a third of the server's CPU with nothing to do.

A pull source now stretches its own cadence while it keeps finding nothing: three empty ticks at the
base interval, then the interval doubles per empty tick up to a ceiling of one minute. A tick that
finds work returns it to the base interval and restarts the count, and so does the push transport
flipping (unavailable tightens the cadence to 500 ms, but only while the database itself answers; available relaxes
it), because that reschedule sets a new base. A tick that fails backs off instead, one tick at a time
([a pull source and a failing database](../signal-bus/signal-bus#pull-sources-and-a-failing-database)).

```
empty tick #1..#3 → 5 s     (base; lulls between bursts cost nothing)
empty tick #4     → 10 s
empty tick #5     → 20 s
empty tick #6     → 40 s
empty tick #7+    → 60 s    (ceiling)

work found, or the signaling gate flips → back to the base interval
```

The ceiling applies only while nothing arrives; a service under load never leaves the base cadence. It no longer
bounds how long unannounced work waits: the loop's own claim does, [within a second](#one-second-between-claims). The
sources back off because there are three of them, each with a query of its own, and that number of queries was the cost. {verified: PollSignalSourceIdleBackoffTests.EmptyTicksPastTheThreshold_DoubleTheIntervalUpToTheCeilingAsync, PollSignalSourceIdleBackoffTests.WorkFound_ReturnsToTheBaseIntervalAsync, PollSignalSourceIdleBackoffTests.RescheduleFromOutside_ResetsTheStreakAndBecomesTheNewBaseAsync}

What remains of the idle transaction rate after the backoff is connection churn, not queries. Each
probe opens a pooled connection and closes it, and the driver resets a returned connection with a
`DISCARD ALL` on its next use, which the server counts as a transaction of its own: several hundred a
second per database were measured with nothing else running. That is a connection-string decision
on the consumer's side (`No Reset On Close=true` removes the reset; take it only where nothing relies
on session state being cleared, which the framework's own connections do not), or a smaller pool with
longer-lived connections.

## What wakes the claim loop {#what-wakes-the-claim-loop}
{verified: TransportConsumerWorkerWakeTests.ADeliveryThatMadeNoWorkForTheInstance_DoesNotWakeTheClaimLoopAsync, TransportConsumerWorkerWakeTests.ADeliveryThatMadeWorkForTheInstance_WakesTheClaimLoopOnceAsync, TransportConsumerWorkerWakeTests.AStoreThatCannotSay_WakesTheClaimLoopAsBeforeAsync, InboxStoreWorkForInstanceSqlTests.AMessageSettledOnReceive_IsNoWorkAsync, InboxStoreWorkForInstanceSqlTests.InMapMode_OnlyRowsInAPartitionTheInstanceOwns_AreItsWorkAsync}

A wake costs a claim, and a claim that finds nothing still plans and runs its short-circuit. Measured over 21.8 minutes
on a development fleet of 20 instances, 75 percent of claims leased nothing, and on the quiet single-instance services
about two thirds of claims followed an inbound delivery that had made no work at all: every message was settled on
receive (no local consumer), so the claim had nothing to take. Each source below therefore wakes the loop only for work
this instance could take ([#2958](https://github.com/whizbang-lib/whizbang/issues/2958)).

| Source | Wakes when | Verified |
|---|---|---|
| **Doorbell** (NOTIFY on the instance's `wh_work_i_` channel, heard through the signal bus) | A store rang this instance: in map mode the owner of each new stream's partition, otherwise the stream's holder or the partition's owner in the published map ([wake-up routing](partition-assignment.md#wake-up-routing)). A store rings on a stream's [empty to non-empty edge](notifications-and-pgbouncer.md#doorbell-empty-to-non-empty-edge), and the [debounce](notifications-and-pgbouncer.md#the-doorbell-backs-off-under-a-flood) holds back rings toward an instance that is already draining. | {verified: NotifyDebounceCalibrationSqlTests.ALoneRingAfterAFlood_ResetsTheRun_AndIsRungAsync} |
| **Inbound delivery** | The transport consumer's store made work this instance could claim now: new rows, not settled on receive, not duplicates, and in map mode only rows in a partition it owns. A store that cannot say counts as work. | {verified: TransportConsumerWorkerWakeTests.ADeliveryThatMadeWorkForTheInstance_WakesTheClaimLoopOnceAsync, TransportConsumerWorkerWakeTests.AnIsolatedDelivery_WhoseStoredPartsMadeNoWork_DoesNotWakeTheClaimLoopAsync} |
| **[Pull sources](#pull-sources)** | A backstop probe finds work this instance could take now. | {verified: PgWorkAvailablePollSourceClaimableWorkTests.Outbox_OnlyRowsTheInstanceHolds_DoesNotRaiseAsync, PgWorkAvailablePollSourceClaimableWorkTests.Inbox_InMapMode_AnUnownedRowInAPartitionTheInstanceOwns_RaisesAsync} |
| **Local store flush** | A strategy in this process persisted new rows (`IOutboxChannelWriter`, `OnNewWorkAvailable`). | |
| **Drains** | The inbox drain filled a stream's cap and more rows may be pending, or the working set drained to the mark where acquisition resumes ([working-set budget](per-stream-drain#working-set-budget)). | |
| **Signaling gate flip** | NOTIFY became available again after an outage, so the loop catches up at once. | |
| **Orphan wake** | The heartbeat's reap removed a dead instance and woke every live one (`WorkOrphanedSignal`, `RequestImmediatePoll`). | |
| **Timer** | The wait between claims ran out: 500 ms inside the [drain linger](#the-drain-linger), otherwise [one second](#one-second-between-claims) after the last claim. | {verified: ClaimWorkerBusWiredLingerTests.AfterFreshWork_TheWakeWaitIsTheLingerCadenceAsync, ClaimWorkerCalmCadenceTests.Calm_ItClaimsEverySecond_AndNeverSlowsDownAsync} |

Wake is idempotent: several wakes between claims collapse into one (semaphore capacity 1), and a wake that lands
while a claim runs is served by one follow-up claim, because the running claim may have read the store before the work
that rang ([put-back](#a-doorbell-is-spent-by-the-claim-it-brings)).

```mermaid{caption="From a stored delivery to a claim: the store counts what is work for this instance, the receiver wakes itself only for that, the owner hears the doorbell, the pull source backs up a lost ring with the same question, and the loop keeps only a doorbell that rang during its claim." tests=["TransportConsumerWorkerWakeTests.ADeliveryThatMadeNoWorkForTheInstance_DoesNotWakeTheClaimLoopAsync", "TransportConsumerWorkerWakeTests.ADeliveryThatMadeWorkForTheInstance_WakesTheClaimLoopOnceAsync", "PgWorkAvailablePollSourceClaimableWorkTests.Inbox_InMapMode_AnUnownedRowInAPeersPartition_DoesNotRaiseAsync", "ClaimWorkerReemissionBackoffTests.AKeptDoorbell_IsSpentByTheClaimItBrings_SoTheNextRepeatIsSpacedOutAsync", "ClaimWorkerBusWiredLingerTests.AfterFreshWork_TheWakeWaitIsTheLingerCadenceAsync"]}
sequenceDiagram
    autonumber
    participant T as Transport consumer
    participant DB as Database
    participant P as Pull source
    participant C as ClaimWorker
    T->>DB: store_inbox_messages, counting the rows that are work for this instance
    DB-->>T: work for this instance (a count, or unknown)
    alt count above zero, or unknown
        T->>C: SignalNewWork (local wake)
    else zero: settled on receive, duplicates, or another owner's partitions
        Note over T,C: no local wake
    end
    DB-->>C: doorbell to the partition's owner, for a stream that had no pending row
    P->>DB: wh_claimable_work_exists(queue), on the backstop cadence
    DB-->>P: true only for work this instance could take now
    P->>C: SignalNewWork when true
    C->>C: note the doorbell count, take a run-permit hold
    C->>DB: claim_work
    DB-->>C: work, or an empty answer at the short-circuit
    C->>C: a doorbell rang during the claim? keep it for one more claim, else it is spent
    C->>C: wait: 500 ms in the linger after fresh work, otherwise one second
```

**Why a delivery that made no work does not wake its receiver.** A claim on the receiver would find nothing. In map
mode with several instances a delivery stored in another instance's partitions is that instance's to claim, and the
store already rang it for every new stream; if that ring is lost, the owner's pull source finds the work. The count is
the store's own result (`store_inbox_messages` returns one row per message it stored as new work), read in the same
statement, so it adds no round trip and no write. `IWorkCoordinator.StoreInboxMessagesForInstanceAsync` returns it as
`InboxStoreReport.WorkForInstance`; its default implementation stores as before and reports null, which the transport
consumer treats as work, so a coordinator that does not count still wakes the loop.
{verified: InboxStoreForInstanceDefaultTests.TheDefault_StoresAsBefore_AndCannotSayWhetherItMadeWorkAsync, TransportConsumerWorkerWakeTests.AnIsolatedDelivery_OneOfWhosePartsCannotSay_WakesTheClaimLoopAsync, DapperInboxStoreWorkForInstanceTests.InMapMode_OnlyRowsInAPartitionTheInstanceOwns_AreItsWorkAsync}

### Pull sources {#pull-sources}
{verified: PgWorkAvailablePollSourceClaimableWorkTests.Outbox_OnlyRowsTheInstanceHolds_DoesNotRaiseAsync, PgWorkAvailablePollSourceClaimableWorkTests.Outbox_OnlyRowsNotYetDue_DoesNotRaiseAsync, PgWorkAvailablePollSourceClaimableWorkTests.Inbox_OnlyIdleBandEventsWhileTheBandIsWithheld_DoesNotRaiseAsync, PgWorkAvailablePollSourceClaimableWorkTests.Perspective_InMapMode_AnUnownedEventInAPeersPartition_DoesNotRaiseAsync, PgWorkAvailablePollSourceClaimableWorkTests.Outbox_AnUnownedRowOnTheStreamOfADeadOwner_RaisesAsync, PgWorkAvailablePollSourceClaimableWorkTests.Inbox_AnUnownedRowOnAStreamWhoseLedgerLeaseRanOut_RaisesAsync, PgWorkAvailablePollSourceClaimableWorkTests.Inbox_ARowTheInstanceHoldsWhoseLeaseRanOut_RaisesAsync, ClaimableWorkExistsSqlTests.InMapMode_AWindowFullOfAPeersRows_IsTakenAsWork_SoATickStaysBoundedAsync}

Each work category (outbox, inbox, perspective events) has a pull source that backs up a lost doorbell on the cadence
[above](#the-store-backed-pull-sources-back-off-too). Each tick asks one question, `wh_claimable_work_exists(queue,
instance, now)` (migration 1110): is there work of this queue this instance could take now?

- an unowned pending row that is **due** (`scheduled_for` unset or reached), outside the idle band unless the band is
  admitted (by the caller, or by its 30-minute trickle bound); in map mode in a partition the instance owns
  (`wh_i_own`), otherwise on a stream no other live instance holds under a live ledger lease;
- a pending row of its own whose lease ran out, in map mode only in a partition it still owns.

A row the instance holds under a live lease never counts: every claim re-offers it anyway. The rows are found by the
claim's own filter, [`_wh_claimable_candidates`](#claimable-candidates), and ownership is decided on those same rows.
At most 500 candidates are examined; when that many were examined without one of the instance's own, the answer is
yes, so a peer's backlog never makes a tick expensive.

**Why one predicate.** Before, a source asked whether any unprocessed row sat on a stream the ledger assigned to the
instance. That counted rows it already held and rows not due for days (a saga timer), so on a service holding either the
source was true on every tick: a permanent new-work wake that also cut the spacing nap. In map mode it missed the other
way, because a stored row names no owner in the ledger. The perspective source asked whether any event anywhere was
unowned, so every instance woke for every other instance's work. Asking the claim's own filter leaves no second
definition to drift from what a claim can take.

| Choice | Why | Verified |
|---|---|---|
| A bounded answer may be broader than the claim, never narrower. | An extra wake costs one claim; a missed one costs latency until the next wake. | {verified: ClaimableWorkExistsSqlTests.InMapMode_AWindowFullOfAPeersRows_IsTakenAsWork_SoATickStaysBoundedAsync, ClaimableWorkExistsSqlTests.ACandidateWithNeitherPartitionNorStream_IsWork_InEitherModeAsync} |
| Another holder's lapsed lease does not wake a pull source. | The release paths and the [safety sweep](#the-safety-sweep) hand those back and ring the owner; the claim's own cadence covers the rest. | {verified: ClaimableWorkExistsSqlTests.APeersLapsedLease_CountsOnlyWhenAskedForAsync, PgWorkAvailablePollSourceClaimableWorkTests.Perspective_InMapMode_APeersLeaseThatRanOut_DoesNotRaiseAsync} |
| Liveness is judged without the alive-lock. | Leaving the lock out can only call a live direct instance dead, which makes the answer broader, never narrower. | {verified: PgWorkAvailablePollSourceClaimableWorkTests.Outbox_AnUnownedRowOnTheStreamOfADeadOwner_RaisesAsync} |

### The drain linger polls on every host {#the-drain-linger}
{verified: ClaimWorkerBusWiredLingerTests.AfterFreshWork_TheWakeWaitIsTheLingerCadenceAsync, ClaimWorkerBusWiredLingerTests.WithNoFreshWork_TheWakeWaitIsTheBackstopAsync, ClaimWorkerBusWiredLingerTests.AfterARepeatClaim_TheWakeWaitIsTheBackstopAsync, ClaimWorkerBusWiredLingerTests.WithTheLingerOff_AfterFreshWork_TheWakeWaitIsTheBackstopAsync, ClaimWorkerBusWiredLingerTests.ABackstopShorterThanTheLingerCadence_IsKeptAsync}

After a claim that found fresh work, the loop lingers for `NotifyDrainLingerSeconds` (default 8) and polls every
500 ms, because producers may be [holding back doorbells](notifications-and-pgbouncer.md#doorbell-debounce-and-drain-linger)
toward it while its found-work watermark is fresh. On a host with the signal bus wired, the wait for a wake was always
the 10 s backstop, so the 500 ms shortened only the spacing nap: a held-back doorbell's work waited for some other wake
or the backstop, past the 7 s debounce window the linger exists to outlast. Inside the linger the wait for a wake is now
the linger cadence on every host.

| Choice | Why | Verified |
|---|---|---|
| The linger (8 s) is longer than the longest the store holds a doorbell back (7 s). | They overlap on purpose, so no held-back doorbell outlives the polling that covers it. Never shorten the linger or widen the hold-back past it. | {verified: LostDoorbellIntegrationTests.TheDrainLinger_OutlastsTheLongestHoldBackAsync, ClaimWorkerCalmCadenceTests.AfterFreshWork_TheLingerPollsAsBefore_ThenItIsEverySecondAsync} |
| A repeat claim does not linger. | The spacing nap damps re-offer spin; lingering would undo it. | {verified: ClaimWorkerBusWiredLingerTests.AfterARepeatClaim_TheWakeWaitIsTheBackstopAsync} |
| The linger never lengthens a wait. | A backstop configured shorter than 500 ms is kept: the backstop is the longest wait, never the shortest. | {verified: ClaimWorkerBusWiredLingerTests.ABackstopShorterThanTheLingerCadence_IsKeptAsync} |
| `NotifyDrainLingerSeconds = 0` turns the linger off. | The loop then waits for the backstop after fresh work, as with no linger; set the SQL debounce window to 0 with it. | {verified: ClaimWorkerBusWiredLingerTests.WithTheLingerOff_AfterFreshWork_TheWakeWaitIsTheBackstopAsync} |

### A doorbell whose stream is in flight is answered when the drain ends {#a-doorbell-whose-stream-is-in-flight}
{verified: ClaimWorkerDoorbellInFlightTests.ADoorbellWhoseStreamIsInFlight_IsAnsweredWhenTheDrainEndsAsync, ClaimWorkerDoorbellInFlightTests.ADrainThatEndsBeforeTheDoorbellsClaimIsJudged_IsStillAnsweredAsync, ClaimWorkerDoorbellInFlightTests.ADoorbellOwedTwice_IsAnsweredOnceAsync, ClaimWorkerDoorbellInFlightTests.ADrainWhoseMarkerLapses_AnswersTheDoorbellAsync, ClaimWorkerDoorbellInFlightTests.ADrainEnd_NoDoorbellPassedOver_StartsNoClaimAsync}

A claim does not re-offer a stream whose drain is [in flight](#a-stream-in-flight-is-passed-over-in-one-probe). That
drain may have read the stream before the work a doorbell announced was visible: an event committed while an older
transaction in the same database was still open becomes visible only when that transaction ends
([the ordering fence](commit-sequence#fenced-retry)), so the drain found nothing, ended with nothing to complete, and
the claim the doorbell started passed the stream over. The event then waited for the
[drain linger](#the-drain-linger) or the backstop poll (then 5 to 10 seconds) to reach its perspectives and outbox.

Now the claim loop records each stream a doorbell's claim passed over because its drain was in flight, on the
perspective, outbox and inbox lanes, and claims again as soon as that drain ends.

| Behavior | Why |
|---|---|
| The owed claim is asked for once, whether the drain ends before or after the claim that passed the stream over is recorded. | Both sides remove the stream from the owed set, and only the side that removes it wakes the loop. |
| An owed claim is paid once: a later drain of the same stream ends owing nothing. | The stream leaves the owed set when its claim is asked for, so a drain end never wakes the loop twice for one doorbell. |
| A drain whose in-flight marker lapses, rather than being cleared, also answers the doorbell. | A lapsed marker is a drain end too. |
| A drain end with no doorbell passed over starts no claim. | Nothing is owed, so the loop is not woken for nothing. |

The drain channels report a drain end through their `StreamDrained` event. A custom drain channel that does not raise
it keeps the earlier behavior: such a doorbell waits for the next claim.

### A doorbell is spent by the claim it brings {#a-doorbell-is-spent-by-the-claim-it-brings}
{verified: ClaimWorkerReemissionBackoffTests.AKeptDoorbell_IsSpentByTheClaimItBrings_SoTheNextRepeatIsSpacedOutAsync, ClaimWorkerReemissionBackoffTests.RepeatedWorkSet_DoorbellDuringTheRepeatClaim_IsKeptForTheNextClaim_WhichSkipsTheNapAsync}

The loop reads a count of doorbells before and after each claim. After an empty claim or a repeat (a claim that
re-offered exactly the previous work set), it keeps a doorbell for the next claim only when one rang **during** that
claim: such a doorbell may have raced past the claim it was meant to cause, so the next claim skips the spacing nap. A
doorbell that rang before the claim brought that claim and is spent by it, whatever it found. A claim that throws keeps
its doorbell.

**Why.** Before, any doorbell was put back after every repeat. One ring then stayed alive through a whole streak of
repeats, no repeat was spaced, and a service re-claimed many times a second on its own drains' wakes.

## RAISE NOTICE in-band signaling

With [ownership by map](partition-assignment.md#ownership-by-map) on, a claim that finds no valid map raises
`whizbang.partition_map_unavailable=true` and returns nothing (see
[With ownership by map on](#claims-in-map-mode)). It is a diagnostic: neither coordinator acts on it.

When `claim_work` returns a full batch (more eligible work than `p_max_streams`), it `RAISE NOTICE 'whizbang.has_more=true'`. This survives pgbouncer (it's a protocol message, not session state). It is a hint only: it also fires when the instance merely *holds* a full batch, so re-claiming on it would turn a re-offer into a spin, and the claim loop does not act on it.

`whizbang.inbox_acquired=N` (migration 1120) says how many inbox rows the claim's own acquisition leased, raised only
when `N` is above zero. A claim returns the streams it acquired and the streams it re-offers in one set, so only this
count says whether the claim took new rows. The EF Core coordinator sums it into `WorkBatch.InboxRowsAcquired` (null
when no such notice arrived), and the loop reads it for the [steal log](#stealing). The Dapper coordinator claims
perspective streams only and never reports it.
{verified: ClaimInboxAcquiredNoticeSqlTests.AClaimThatLeasesInboxRows_SaysHowManyAsync, ClaimInboxAcquiredNoticeSqlTests.AClaimThatOnlyReOffersHeldInboxRows_SaysNothingAsync, ClaimAcquisitionNoticesTests.TheNotice_AddsItsRows_ToWhatTheClaimCountedAsync, ClaimAcquisitionNoticesTests.AnyOtherNotice_LeavesTheCountAsItWasAsync}

The notice the loop does act on is `whizbang.outbox_acquisition_full=true`, raised only when the outbox acquisition leased its whole row bound in this call, which only new work can do. The EF Core coordinator listens for it for the length of the claim command and reports it as `WorkBatch.OutboxAcquisitionFull`; see [Outbox streams move in runs](#outbox-streams-move-in-runs).

## Distribution to channels

When `claim_work` returns work, the C# coordinator builds a `WorkBatch`: claimed stream ids for the outbox, the inbox and the perspectives, and no outbox rows. `ClaimWorker.OnBatchClaimed` fires; downstream consumers (or DI-wired channel writers in production) route to:

- `OutboxStreamIds` → `IOutboxDrainChannel` → consumed by `OutboxDrainWorker`, which fetches each stream's rows
- `InboxStreamIds` → `IInboxDrainChannel` → consumed by `InboxDrainWorker`
- `InboxWork` → `IInboxChannelWriter` → consumed by inbox dispatch path
- `PerspectiveStreamIds` → `IPerspectiveDrainChannel` → consumed by `PerspectiveWorker`

`INewWorkSignal` carries no work. It holds one wake signal: `SignalNewWorkAvailable`, which a flush raises after it stores rows and which wakes this loop.
{verified: ClaimWorkerTests.Distribute_OutboxStreamIds_RoutedToOutboxDrainChannelAsync, ClaimWorkerTests.Distribute_OutboxDrainChannel_WritesStreamIds_EvenWhenIsInFlightTrueAsync, ClaimWorkerTests.Distribute_InboxDrainChannel_WritesStreamIds_EvenWhenIsInFlightTrueAsync, ClaimWorkerTests.Distribute_PerspectiveDrainChannel_WritesStreamIds_EvenWhenIsInFlightTrueAsync}

Stream order within a partition is preserved by the SQL function; the channel itself preserves FIFO.

## What the loop decides before each claim

The sections that follow describe the inputs `ClaimWorker` computes for every `claim_work` call and the one corrective action it takes on its own leases. Together they are the claim loop's acquisition contract with the store (migration 145).

```mermaid{caption="Per-cycle decisions in ClaimWorker: the row bound for inbox acquisition, whether stealing is allowed, whether new perspective leases pause, the claim-latency feedback on the window, and, on a re-offer while the consumers sit idle, the release of unstarted leases." tests=["ClaimWorkerAcquisitionBoundsTests.Claim_CarriesARowBoundScaledFromTheStreamWindowAsync", "ClaimWorkerAcquisitionBoundsTests.Claim_StealsOnlyAfterTwoConsecutiveEmptyInboxClaimsAsync", "ClaimWorkerAcquisitionBoundsTests.Claim_PausesPerspectiveAcquisitionWhileTheDrainBacklogIsAboveItsCapAsync", "ClaimWorkerAcquisitionBoundsTests.RepeatedReoffer_WithIdleConsumers_ReleasesWhatNoDrainHasStarted_OncePerStreakAsync"]}
flowchart TD
    A[wake] --> B[MaxStreams from the adaptive claim window]
    B --> C{outstanding budget governs?}
    C -- yes --> D[MaxAcquireRows = budget headroom in inbox rows]
    C -- no --> E[MaxAcquireRows = window x rows-per-stream estimate]
    D --> F[cap at MaxOutstandingInboxRows, floor 1]
    E --> F
    F --> G{own inbox claims empty twice running?}
    G -- yes --> H[AllowSteal = true]
    G -- no --> I[AllowSteal = false]
    H --> J{perspective drain backlog above MaxPerspectiveDrainBacklog?}
    I --> J
    J -- yes --> K[MaxPerspectiveStreams = 0]
    J -- no --> L[MaxPerspectiveStreams = null]
    K --> M[claim_work]
    L --> M
    M --> N[ObserveLatency: a slow claim halves the window]
    N --> O{"legacy mode, same set re-offered, consumers idle 30 s?"}
    O -- yes --> P[release_unstarted_leases for streams not in flight]
    O -- no --> Q[distribute stream ids to the drainers]
    P --> Q
```

## Acquisition is bounded in rows, not streams
{verified: BoundedAcquisitionRewriteSqlTests.ClaimWork_BoundsAcquisitionByRowsNotByStreamsAsync, ClaimWorkerAcquisitionBoundsTests.Claim_CarriesARowBoundScaledFromTheStreamWindowAsync, ClaimWorkerAcquisitionBoundsTests.Claim_RowBound_NeverExceedsTheOutstandingCeilingAsync}

`claim_work` does two different things with pending inbox rows: it **acquires** unowned or abandoned rows for this instance (leasing them), and it **re-emits** the stream ids the instance already holds so the drainers keep moving. Until migration 145 one number, `p_max_streams`, capped both. As a cap on re-emission it is a stream count, which is what the per-stream drainer wants. As a cap on acquisition it was applied to **rows**, which turned a fat stream into one row per cycle and a backlog of singleton streams into a full batch of them.

Acquisition now has its own bound, in rows: `p_max_rows` on `claim_orphaned_inbox` and `claim_work`, carried from the worker as `ClaimWorkRequest.MaxAcquireRows`. `p_max_streams` stays the stream bound for re-emission. The worker computes the row bound every cycle:

- while the [outstanding budget](/v1.0.0/operations/workers/claim-backpressure) governs, the bound is the budget's **headroom** (the inbox rows this instance may still take on);
- otherwise it is the adaptive stream window scaled by the running rows-per-stream estimate;
- either way never above `MaxOutstandingInboxRows` and never below one.

A null `MaxAcquireRows` makes the store fall back to `MaxStreams`, so a coordinator that predates the parameter behaves as it did.

## Breadth-first head probe instead of ranking the backlog
{verified: BoundedAcquisitionRewriteSqlTests.ClaimOrphanedInbox_ManyStreams_KeepsTheBreadthFirstOrderAsync, BoundedAcquisitionRewriteSqlTests.ClaimOrphanedInbox_FewFatStreams_TakesTheSameRowsPerStreamAsync}

The old acquisition answered "the next N rows" by ranking **every** eligible pending row (`ROW_NUMBER()` over the whole pending set, a sort on the computed rank, then the `LIMIT`), and inside that scan every row ran correlated ownership probes. The cost of leasing a few dozen rows therefore grew with the size of the backlog rather than the size of the batch, and under a bulk ingest the acquisition functions became most of the database's execution time while each claim leased a handful of rows.

Migration 145 rewrites the selection so that the cost follows the batch:

- **Ownership is decided per stream, once.** Two hashed sets (the streams this instance owns and the streams any live instance owns) are built once per call from the small `wh_active_streams` table; rows are tested against those sets instead of probing ownership per row.
- **Commands first** (the command lane, below).
- **Events breadth-first with an early stop.** When pending streams outnumber the remaining batch, the probe takes the head row of each stream in arrival order and stops as soon as the batch is full; it never ranks the set. When the batch is larger than the number of streams, it takes `k = ceil(remaining / streams)` rows per stream through a `LATERAL` subquery, which does not rank the set either. Both shapes keep the breadth-first interleave the pump has always had, only cheaper.
- **Locking is unchanged.** Rows are locked under breadth-first order with `SKIP LOCKED`, so a concurrent claimer's rows are skipped rather than queued behind (PostgreSQL can still make a skip-locked lock wait in one narrow race; see [concurrent drains and a deadlock](failure-and-recovery.md#concurrent-drains-and-a-deadlock)).

The result order is exactly what it was: commands, then `(stream_seq, received_at, message_id)`. Only the plan changed; on a copy of a large backlog the rewrite read two orders of magnitude fewer buffers for the same rows in the same order.

## The outbox and perspective acquisitions are bounded the same way
{verified: ClaimWorkPlanShapeTests.ClaimWork_AcquiringFromAnUnownedBacklog_ReadsAFewBatchesNotTheBacklogAsync, ClaimWorkPlanShapeTests.ClaimWork_AfterTheTablesFill_ReadsAFewBatchesNotTheBacklogAsync}

The inbox was the first acquisition bounded by its batch; the other two were still bounded by the
backlog, and under a bulk load that is where the database's time went. Measured, one claim poll read
tens of thousands of blocks and the queue tables were scanned whole several times per poll on every
instance, so the poll alone took most of the server's cores and the backlog grew because of it.
Adding instances made it worse, because every instance paid the backlog on every poll.

- **The outbox acquisition** orders pending singles by arrival and stops at its row bound, but no
  index carried that order over the pending rows, so the planner sorted every pending row to keep a
  batch. Migration 157 adds `idx_outbox_pending_arrival`, a covering partial index in
  `(created_at, message_id)` order over pending singles, and the same statement now walks it and
  stops.
- **The perspective acquisition** chose its most urgent streams by aggregating every claimable
  event. It now takes a bounded window of the most urgent events (a small multiple of the stream
  batch, walked in `(priority, event_id)` order from `idx_perspective_event_urgency`, also added by
  157), chooses streams from that window, and captures each chosen stream in full through a join
  back to the table, so per-stream ordering is exactly what it was.
- **The plans follow the tables.** The queue tables are empty between loads, and a session that
  polled while they were empty kept generic plans made for empty tables; once the tables filled, those
  plans scanned them whole, nested, and the same poll that takes well under a second on fresh plans
  did not finish inside the command timeout. `claim_work` runs under
  `plan_cache_mode = force_custom_plan`, which applies to everything it calls, so every poll plans
  for the tables as they are.

The test reproduces both shapes: it polls empty tables enough times for the session to settle on the
plans it will keep, fills every queue table with wide rows, polls again on the same session, and reads
from `pg_stat_user_tables` how many tuples each table gave up for that one call. A bounded poll reads
a few batches; one bounded by the backlog reads all of it.

### The perspective walk follows the stream's versions {#perspective-walk-by-version}
{verified: PerspectiveClaimStreamOrderSqlTests.TheClaim_TakesAStreamsWorkInItsVersionOrder_WhateverTheIdsAsync, PerspectiveClaimStreamOrderSqlTests.OnceTheIndexesAreBuilt_TheWalkAndItsProbesReadTheStreamOrderIndexesAsync, PerspectiveClaimStreamOrderSqlTests.BeforeTheIndexesAreBuilt_TheClaimTakesTheStreamInItsOrder_AndSaysTheIndexesAreMissingAsync, PerspectiveClaimStreamOrderSqlTests.ASecondClaimOnTheSameSession_DoesNotReadTheCatalogAgainAsync, PerspectiveClaimStreamOrderSqlTests.AnIndexDroppedAfterTheSessionSawItValid_TheClaimKeepsItsOrder_AndDoesNotFail_LockInAsync, PerspectiveClaimStreamOrderSqlTests.AnIndexRebuiltUnderItsName_IsCheckedAgain_AndUsedOnceValid_LockInAsync, PerspectiveClaimStreamOrderSqlTests.AnIndexPresentButNotYetValid_KeepsTheOrder_AndIsNotRemembered_LockInAsync}

The perspective acquisition walks a chosen stream in its version order, not by event id
([claiming a stream's perspective work](../event-store/version-ordering#claiming-perspective-work), migration 923). The
walk reads a stream's pending rows through `idx_perspective_stream_order` (stream, version, id), and its ordering probe
reads one perspective's rows before a given one as a single range of `idx_perspective_stream_probe` (stream, perspective,
version, id). The window it chooses streams from reads each row's version from `idx_perspective_event_urgency_versioned`
without a heap fetch.

The three indexes are [built concurrently after the migrations](../../operations/infrastructure/migrations#indexes-built-after-the-migrations).
Whether the two stream-order indexes are valid is read from the catalog once per database session and then kept, by the
indexes' ids, so a dropped or rebuilt index is noticed and an index present but not yet valid is not remembered.

**Both branches keep the stream order** (migration 1430, #3155). With the indexes valid the claim runs its stream-order
query unchanged; without them it runs the same query, which is slower, never differently ordered. Until 1430 the claim
fell back, without them, to an older query that took a stream's work by event id alone, so a concurrent build that
failed reverted claims to id order without a word, and an event whose derived id sorts below an earlier version's was
claimed ahead of it, even while that earlier version was leased elsewhere. Without the indexes (since 1461), the claim
decides each window pair's blocker once (the earliest pending event of that stream and perspective, in the stream's
order, under a live lease or scheduled later), reads each selected stream's pending rows once and walks them in memory
against those blockers. Its cost is linear in the depth of the streams it examines, never another stream's backlog,
and about what the indexed claim costs: a test declares a ceiling of 2,000 blocks a call plus 20 for each row of depth,
and measures 854 to 1,256 blocks a call at depths 12 to 200, against 1,197 to 1,606 with the indexes. Between 1430 and
1461 the claim probed once for every row it walked, so a deep stream cost its depth times the rows walked, up to about
20,000 blocks a call at depth 200. With the indexes, a test measures the rows one claim reads under the earlier
definition and under 1461's, equal.
{verified: ClaimPollPerCallCostScenarioTests.ClaimPollPerCallCost_WithoutTheStreamOrderIndexes_FollowsDepthLinearlyAsync, ClaimPollPerCallCostScenarioTests.ClaimPollPerCallCost_DoesNotFollowStreamDepth_ReportAsync}

**A missing index is reported.** A claim that runs without the indexes raises the notice
`whizbang.perspective_claim_unindexed=true`, which both drivers' coordinators count on
`whizbang.work_coordinator.perspective_claims_unindexed` and log at Warning the first time in a process:

```text
The perspective claim runs without its stream-order indexes (idx_perspective_stream_order, idx_perspective_stream_probe missing or not valid): it still takes each stream's work in the stream's order, reading each selected stream's pending rows to do so. ...
```

A counter that keeps climbing means the `framework-index-build` maintenance step has not built them; a build that keeps
failing is logged there.
{verified: PerspectiveClaimStreamOrderSqlTests.WithoutTheProbeIndex_AnEventBehindALeasedEarlierVersion_IsNotClaimed_ThoughItsIdSortsFirstAsync, PerspectiveClaimStreamOrderSqlTests.WithoutTheIndexes_TheClaimReadsTheSelectedStreams_NeverTheOthersBacklogAsync, PerspectiveClaimStreamOrderSqlTests.WithTheIndexesBuilt_TheClaimReadsWhat1231Read_AndRaisesNoNoticeAsync, PerspectiveClaimStreamOrderSqlTests.TheQueryTheIndexedClaimRuns_Is1231sStreamOrderQuery_TokenForTokenAsync, PerspectiveClaimIndexNoticesTests.AClaimWithoutTheIndexes_IsCountedEachTime_AndWarnedOnceAsync, PerspectiveClaimIndexNoticesTests.WithTheIndexesBuilt_AClaimIsNeitherCountedNorWarnedAsync, PerspectiveClaimIndexNoticesTests.TheScope_CountsOnlyTheUnindexedNotice_AndReportsOncePerCallAsync}

### The stream walk stops at its bound at every depth {#the-stream-walk-stops-at-every-depth}
{verified: ClaimPollPerCallCostScenarioTests.ClaimPollPerCallCost_DoesNotFollowStreamDepth_ReportAsync}

Once the perspective acquisition has chosen its streams, it walks each one in event order and leases the first rows up
to the claim's row bound. Each row is checked on the way that no earlier event of its stream is still leased or
scheduled, so a stream is never claimed out of order. The bound only saves work if the walk stops there, and until
migration 557 it did so only for some depths.

The check was written as a test that a subquery finds nothing (`(SELECT 1 ... LIMIT 1) IS NULL`), and the planner
estimates such a test to pass one row in two hundred. It therefore expected the walk almost never to reach its bound
early, and for streams it judged short it read the stream's whole pending tail instead, sorted it, and ran the check on
every row of it. Each check reads every earlier event of the stream, so that plan cost the square of the depth. Streams
12 events deep stayed cheap, and for streams 200 deep the planner chose the ordered walk, so the cost showed at the
depths in between.

**From migration 557** ([#2523](https://github.com/whizbang-lib/whizbang/issues/2523)) the check is written so the
planner expects it to pass (`COALESCE((SELECT FALSE ... LIMIT 1), TRUE)`). It is true exactly when the old test was, so
the rows claimed, their order and the lock order are unchanged; only the estimate moved, and the walk in event order
that stops at the row bound is chosen at every depth.

Blocks read per claim, over 100 streams with a batch of 10, for the dearest of six fixed id layouts at each depth:

| Stream depth (pending events) | Before 557 | From 557 |
|---|---|---|
| 12 | 1,441 | 1,439 (unchanged) |
| 25 | 2,998 | 1,347 |
| 50 | 8,561 | 1,397 |
| 100 | 3,541 | 1,111 |
| 200 | 1,428 | 1,424 (unchanged) |

The scenario (`ClaimPollPerCallCostScenarioTests`) measures every depth over six id layouts, each seeded so a run
measures the same workloads every time, and gates the dearest layout of each depth at 2,000 blocks a claim. A ceiling
that held only for one draw of ids, or only at the shallow and deep ends, would not say that a claim's cost is bounded
by its batch.

## The statistics follow the tables too
{verified: ClaimWorkStaleStatisticsTests.ClaimWork_StatisticsFromBeforeTheLoad_AcquiringIsStillPricedByTheBatchAsync, ClaimWorkStaleStatisticsTests.RefreshStaleQueueStatistics_FreshStatistics_AnalyzesNothingAsync, ClaimWorkStaleStatisticsTests.RefreshStaleQueueStatistics_WhileAPeerRefreshesTheTable_WaitsAndDoesNotAnalyzeAgainAsync, ClaimWorkStaleStatisticsTests.RefreshStaleQueueStatistics_WhileAnotherSessionHoldsTheTable_GivesUpWithinTheLockTimeoutAsync}

Every bound on this page is a property of a plan, and the planner chooses a plan from the table's
statistics. Custom plans fix a plan kept from an empty table; they do not fix statistics taken from
one. Autovacuum analyzes the queue tables while they are empty between loads, and under a load its one
worker per table can wait indefinitely in a vacuum that needs a cleanup lock the claim scans keep
pinned, so the next analyze never comes. On statistics that say one page and no rows, the planner
believes every scan returns nothing: a claim captured each chosen stream by walking the whole pending
set once per stream, ran past the command timeout, was canceled, and claimed nothing, and every later
claim met the same backlog. The service stopped draining and did not recover on its own.

Before it acquires anything, `claim_work` calls `wh_refresh_stale_queue_statistics` (migration 207):

- **Stale means far past autovacuum.** A queue table is analyzed when it has changed by more than
  1,000 rows and more than four times what the planner believes it holds since its last analyze.
  Autovacuum analyzes at 50 rows plus a tenth of the table, so on a healthy database it always gets
  there first and the check is a catalog read per table.
- **One claimant per table, and no one waits for it.** A transaction-scoped advisory lock per table,
  taken with `pg_try_advisory_xact_lock`: a claimant that finds it taken leaves the table to its
  holder and claims at once (migration 661).
- **It ends a stuck autovacuum rather than waiting it out.** `ANALYZE` needs no cleanup lock, and
  Postgres cancels an autovacuum that is not preventing wraparound once another session has waited
  on it for `deadlock_timeout`. This is the one wait the refresh keeps, and only for an autovacuum:
  see [the refresh never waits](#the-statistics-refresh-never-waits).
- **It never stops a claim.** A table it cannot analyze is skipped, not waited for, and backed off.
- **It runs as the schema's owner.** Only a table's owner may analyze it, and a service can run as a
  role with data rights only, with the owner on the `-init` connection. The refresh does not borrow
  that connection, which stays schema-only: it is `SECURITY DEFINER`, created by the role that migrates
  the schema, with its `search_path` pinned. If even that role cannot analyze a stale table (the tables
  were reassigned), every poll logs a warning saying so.

The test reproduces the state a deployed table was in when it stalled: statistics taken at one page
and no rows (a table that never had a page does not reproduce it, because the planner then sizes it
from its pages), autovacuum off the table, then 180,000 pending rows. One claim ran past a 60 second
command timeout before the change; after it, the claim reads a few batches and leaves the statistics
describing the table.

### The statistics refresh never waits {#the-statistics-refresh-never-waits}
{verified: ClaimWorkStaleStatisticsTests.RefreshStaleQueueStatistics_WhileAReindexWaitsOnAnIdleTransaction_NeverWaits_AndBacksOffAsync, ClaimWorkStaleStatisticsTests.RefreshStaleQueueStatistics_OnASmallTableThatChurns_AnalyzesItAtMostOncePerIntervalAsync, ClaimWorkStaleStatisticsTests.RefreshStaleQueueStatistics_WhileAPeerRefreshesTheTable_WaitsAndDoesNotAnalyzeAgainAsync, ClaimWorkStaleStatisticsTests.RefreshStaleQueueStatistics_WhileAnotherSessionHoldsTheTable_GivesUpWithinTheLockTimeoutAsync, ClaimWorkStaleStatisticsTests.RefreshStaleQueueStatistics_WhenTheAnalyzeFails_BacksOff_AndSaysWhatFailedAsync, ClaimWorkStaleStatisticsTests.RefreshStaleQueueStatistics_WhenOnlyAutovacuumHoldsTheTable_WaitsForItBoundedByTheDeadlockTimeoutAsync, ClaimWorkStaleStatisticsTests.OnlyAutovacuumBlocksAnalyze_IsTrueOnlyWhenEveryConflictingHolderIsAnAutovacuumWorkerAsync, ClaimWorkStaleStatisticsTests.ClaimWork_WhileTheRefreshCannotAnalyze_NeverWaits_CountsTheSkip_AndWarnsOncePerBackoffAsync, DapperClaimNeverWaitsOnMaintenanceTests.AClaimWhoseRefreshCannotAnalyze_CountsTheSkip_AndWarnsOncePerBackoffAsync}

A lock timeout bounds one claimant's wait, not the fleet's. Before migration 661 the turn was a
blocking advisory lock: while one claimant sat in `ANALYZE` behind a lock, every other claimant of the
service queued behind the turn and then waited out its own five seconds. A deployed service met
exactly that. A concurrent rebuild of a queue index (the [maintenance rebuild](../../operations/infrastructure/storage-maintenance#queue-index-rebuild))
waited for hours on an application transaction left idle, holding the `ShareUpdateExclusiveLock` that
blocks `ANALYZE` the whole time; the table's statistics stayed stale, and the service's claims took
8.2 seconds each, against 20 to 40 ms everywhere else.

The refresh now pays nothing when it cannot run:

| Step | What it does |
|---|---|
| Back-off | A table the refresh analyzed, skipped or failed on in the last 60 seconds is left alone, however stale it reads. The time is a row of `wh_queue_statistics_backoff`, read by key, never locked by a reader. |
| Turn | `pg_try_advisory_xact_lock`; a claimant that finds the turn taken moves on and writes nothing. |
| Analyze | `ANALYZE (SKIP_LOCKED)`: a conflicting lock skips the table instead of waiting. A one second lock timeout stays as a backstop for any other lock. |
| Autovacuum | When the only sessions holding a conflicting lock are autovacuum workers, the turn's holder runs the plain `ANALYZE` under a lock timeout of `deadlock_timeout` plus one second, so Postgres cancels the worker. One claimant pays that wait, once per back-off at most. |
| Back off and say so | Every attempt writes the table's back-off: an analyze (`analyzed`) silently; a skip (`lock_not_available`), a lock timeout (`lock_timeout`) or an `ANALYZE` that raised (`failed`) also raises one warning, `whizbang.queue_statistics_refresh_skipped`, with the table and the reason. Only the turn's holder writes, so the warning is raised once per back-off. |

The coordinators of both drivers read that warning: they log it at Warning, naming the table, the
reason and what happened, and count it on
[`whizbang.work_coordinator.queue_statistics.refresh_skipped`](../../operations/observability/metrics#queue-statistics-refresh).
Claims meanwhile go on with the statistics they have, which is never worse than before.

An autovacuum worker reports its type only to a role allowed to read other sessions; for one that is
not, the refresh counts a session connected to the database with no user, which only an autovacuum
worker is. A client session is never waited for.

**An analyze backs off too.** A small queue table that churns hard (a few dozen live rows, thousands of
changes a minute) reads as stale again right after every analyze: the rule compares changes since the
last analyze to the rows the table holds, and a churning queue always fails it. Once the reindex was
gone, the same service's claims took 387 ms each, nearly all of it the refresh analyzing that table
about 90 times a minute. Backed off after an analyze as well, a table is analyzed at most once per
60 seconds across every claimant, the default `autovacuum_naptime`: a table analyzed within it is as
fresh as autovacuum keeps any table.

**Cost.** The healthy path is unchanged: one catalog read per table. The stale path adds a key probe of
the five-row back-off table per stale table, and `ANALYZE` runs at most once a minute per table. Each
attempt adds one upsert; a skip also a `pg_locks` read and a `pg_stat_activity` read.

## The re-offer is bounded by the batch too
{verified: ClaimWorkPlanShapeTests.ClaimWork_ReofferingWhatItHolds_IsPricedByTheBatchNotTheHoldingsAsync}

Acquisition is one half of a poll. The other half is the **re-offer**: a busy instance holds as many
leased rows as its budget allows, has already handed most of them to a drainer, and polls several
times a second to hand back the streams it holds so the drainers keep a current work list. With
acquisition bounded, that half was still priced by the holdings rather than by the batch, and on a
saturated database it was what remained of the poll's cost.

Migration 158 bounds each part of it:

- **The orphan guards** decide whether to call an acquisition at all. Each read
  `processed_at IS NULL AND (instance_id IS NULL OR lease_expiry < now)`, and a disjunction has no
  index order, so proving nothing was orphaned examined every pending row: on a busy instance, its
  whole holdings, three times a poll. Each guard now probes two index heads instead, unowned rows and
  the oldest live lease, so an instance whose leases are all live proves it at the first entry.
- **The outbox re-offer** ranked every held row with a window function the query never read, then
  sorted them all and kept a batch. It walks a covering index in holder-and-arrival order and stops.
- **The inbox and perspective re-offers** enumerate the streams the instance holds through a lane
  index, one index-only probe per stream, lane by lane in the order the batch is ordered: most urgent
  bucket first, commands before events, and for the inbox the fresh and retried classes side by side
  so the fresh-work share still holds. Each lane's walk starts at a stream id drawn per poll and
  wraps once, so a lane larger than the batch does not hand back the same streams on every poll (see
  [where each walk starts](#the-re-offer-walk-start)).
- **The inbox event-store chain**, which gives an inbox event leased at store time its event-store
  row and its perspective work, re-checked every held event against the event store on every poll.
  It now reads only rows it has not finished with and stamps the ones whose event it finds there.

**A held inbox stream is handed back as one row per lane, not as every row it holds in that lane.**
The drainers have consumed stream ids and pulled a stream's rows on demand since the per-stream
drain landed, and the batch hooks fold a stream's returned rows to its most urgent number and oldest
arrival, so the further rows inside one lane carried nothing a caller read while ranking them was the
poll's whole cost. A stream whose rows span priority buckets or the command and event lanes is still
returned once per lane, and the fold over those rows is unchanged; what changes is that
`PriorityBatchEntry.PendingRows` counts the lanes a stream appears in (normally one) rather than its
rows in the batch. The perspective re-offer's small-streams-first tier is gone with it: that tier
guarded a batch of rows against one large stream, and the drain has been per stream with an unbounded
channel since the per-stream drain landed, so a large stream no longer displaces small ones.

Measured on a container, one steady-state poll returning 300 rows out of a batch of 100 per category,
summed over the outbox, inbox, perspective-event and event-store tables and their indexes:

| Held rows per table | Blocks before | Tuples before | Blocks after | Tuples after |
|---|---|---|---|---|
| 5,000 | 5,425 | 35,012 | 700 | 305 |
| 10,000 | 10,705 | 70,012 | 912 | 305 |
| 40,000 | 42,388 | 280,012 | 925 | 304 |

Eight times the holdings cost eight times as much before and 1.3 times as much after, and the tuples
a poll examines no longer depend on the holdings at all. The test asserts both ceilings per table,
once at a full budget of holdings and again at double it: blocks catch the heap fetches, and tuples
catch an index-only pass over the whole holdings, which is cheap in blocks and still grows with the
backlog.

**Both walks test the lease as a filter, never as an index condition.**
{verified: ClaimReofferWalkCostSqlTests.PerspectiveReOffer_OnStatisticsThatSayEveryLeaseLapsed_ReadsWhatItHolds_OncePerStreamAsync, ClaimReofferWalkCostSqlTests.InboxReOffer_OnStatisticsThatSayEveryLeaseLapsed_ReadsWhatItHolds_OncePerStreamAsync}

Each step of the inbox and perspective walks checks that the held lease is still live. Written as a
plain `lease_expiry > now`, the planner was free to use that check as an index condition, and with
statistics taken while every lease had lapsed it did: each step read the lease-expiry index from the
start, so every step read every live lease. At 1,000 held streams one perspective re-offer read
1,001,001 index entries (273 ms) instead of about 2,000 (7.5 ms). Since migration 545 the check is
written `(lease_expiry > now) IS TRUE`, which no index can serve, so it stays a filter on the
held-lanes entry the walk already reads, and that entry carries the lease. Results, order and lock
order are unchanged.

### A stream in flight is passed over in one probe {#a-stream-in-flight-is-passed-over-in-one-probe}
{verified: ClaimReofferInFlightWalkCostSqlTests.PerspectiveReOffer_PassingOverDeepStreamsInFlight_ReadsOneProbePerStream_NotEveryHeldRowAsync, ClaimReofferInFlightWalkCostSqlTests.InboxReOffer_PassingOverDeepStreamsInFlight_ReadsOneProbePerStream_NotEveryHeldRowAsync, ClaimInFlightReofferSqlTests.LeasedPerspectiveStreamInFlight_IsSkippedOnReoffer_WhileIdleHeldStreamIsReturnedAsync, ClaimInFlightReofferSqlTests.LeasedInboxStreamInFlight_IsSkippedOnReoffer_WhileIdleHeldStreamIsReturnedAsync, ClaimInFlightReofferSqlTests.OmittedInFlightArrays_StillReofferAllHeldStreamsAsync}

A claim does not re-offer a stream whose drain, rewind or dispatch is
[in flight](per-stream-drain.md#in-flight-markers) on its instance (migration 1486). Migration 1486 tested the
in-flight list inside the inbox and perspective walks' per-step probe, where it is no index condition: the probe is an
ordered scan of the held-lanes index from the current stream, so a step that met a stream in flight read that stream's
held rows one by one until it reached the next stream. Under a bulk import the streams in flight are the deep ones,
since a stream's drain is running because it holds a backlog, so each claim read in proportion to that backlog, the
cost migration 158 had removed.

Since migration 1500 ([#3218](https://github.com/whizbang-lib/whizbang/issues/3218)) each walk's probe is again the one
above, one index probe per stream. A stream in flight is stepped over without costing a step of the batch, and dropped
where the walk's results are selected. The outbox re-offer is unchanged: it already reads the caller's leased rows
whole, and the in-flight list is a filter there. `claim_work` keeps 1486's signature, so a caller that passes the
in-flight lists, or leaves them out and is offered every held stream, works the same.

Measured on a claim over 100 idle streams and 25 in-flight streams:

| Rows held per in-flight stream | Held-lanes index entries read, migration 1486 | Held-lanes index entries read, migration 1500 |
|---|---|---|
| 40 | 1,101 | 126 |
| 160 | 4,101 | 126 |

The test measures both walks under a forced custom plan and a forced generic plan, at one depth and four times it,
and fails if the deeper fill reads more than one extra row per in-flight stream, or more than six rows per held stream.

### Where each walk starts {#the-re-offer-walk-start}
{verified: ClaimWalkSeedSqlTests.TheWalkStart_Unseeded_IsDrawnAtRandomOnEveryCallAsync, ClaimWalkSeedSqlTests.TheWalkStart_Seeded_IsTheSeedAsync, ClaimWalkSeedSqlTests.TheWalkStart_SeedReset_IsDrawnAtRandomAgainAsync, ClaimWalkSeedSqlTests.ClaimWork_AsInstalled_DrawsEveryWalkStartThroughTheSeedableStartAsync, ClaimWalkSeedSqlTests.ClaimWork_Seeded_ReOffersTheHeldStreamsThatFollowTheSeed_InStreamOrderAsync}

Each re-offer walk starts at a stream id drawn at random, for fairness: a lane larger than the batch is not handed
back from the same streams on every poll. Since migration 598 the inbox and perspective walks take their start from
one function, `_claim_walk_start()`, which draws with `gen_random_uuid()` unless the session has set
`whizbang.claim_walk_seed` to a stream id. With the seed set, every walk in that session starts there and takes the
held streams that follow it, in stream order.

The seed exists for measurements. Where the draw lands decides how many probes a walk makes before it wraps, so two
measurements of one workload could read different pages with nothing different but the draw; two fills of one
workload measured blocks up to 1.3% apart. A measurement sets the seed for its own session and compares the two runs
exactly. The per-call cost scenario compares the work each poll does (index scans, tuples fetched, rows leased and
updated), not blocks: on a server shared with other databases, blocks also follow those databases' activity, which no
single session can hold still:

```sql{title="Seed the re-offer walk for a measurement" description="Fixes where every claim re-offer walk starts, for this session only" category="Operations" difficulty="ADVANCED" tags=["Work-Coordinator", "Claim", "Measurement"] tests=["ClaimWalkSeedSqlTests.TheWalkStart_Seeded_IsTheSeedAsync", "ClaimPollPerCallCostScenarioTests.ClaimPollPerCallCost_TwoFillsOfOneDepth_AreOneWorkloadAtOneCostAsync"]}
SET whizbang.claim_walk_seed = '01a20000-0000-7000-8000-000000002580';
```

Nothing in the framework sets the setting. A pooled connection's reset clears it, and a setting reset in a session
reads as the empty string, which counts as no seed, so the walk is random again. The lookup is one session-setting read
per walk with no table read, and the walk's start is a parameter to its plan either way, so the plans are unchanged.
{verified: ClaimPollPerCallCostScenarioTests.ClaimPollPerCallCost_TwoFillsOfOneDepth_AreOneWorkloadAtOneCostAsync}

### The re-offer hands on only what the drain can fetch {#the-re-offer-hands-on-only-what-the-drain-can-fetch}
{verified: HeldBackEventsDoNotCrowdTheReOfferTests.OneStreamReOffer_PassesOverAHeldBackEvent_ToAFetchableCheckpointAsync, HeldBackEventsDoNotCrowdTheReOfferTests.HeldBackStream_OnceItsPredecessorIsHeldToo_IsStoredAndReOfferedAsync}

A received event keeps its producer's order (migration 230). When an event sorts after an earlier pending event of its
stream that this instance does not hold, the claim's store pass **holds it back**: the row stays leased but unstored
(`chain_emitted_at` is still null) until the earlier event is held too. The drain's fetch, `fetch_inbox_batch_stored`, never
returns an unstored event, so a held-back stream handed to the drain yields nothing.

Since migration 349 the inbox re-offer walk applies the same predicate the fetch applies: on an event lane it skips a
held event that is still unstored, so a stream whose held rows are all such events is not offered, and a stream that
also holds a stored event or a command is still walked and lands on that row. Once the earlier event is held, both are
stored in order and the stream is re-offered like any other. The walk is otherwise the one migration 158 bounded.

**A stream whose rows all wait is passed over too** (migration 1802). The fetch returns nothing at or behind a pending row
of the same kind that this instance does not hold, for example a failed row waiting for its retry
([an inbox stream is dispatched only as a prefix](per-stream-drain#an-inbox-stream-is-dispatched-only-as-a-prefix)). The
inbox re-offer asks the same question of each stream it lands on, commands and events apart. When such a row stands
before all the rows the stream has there, the stream is not offered and takes no place in the batch. A stream with a row
before the one that is waited for is still offered. The stream is offered again at the first poll that finds nothing in
front of its rows. One poll passes over at most 1,000 waiting streams in each lane and class; the walk starts at a random
stream, so a later poll reaches the others.
{verified: InboxWaitingStreamsDoNotCrowdTheReOfferTests.AWaitingUrgentStream_DoesNotKeepALeasedDispatchableStreamFromTheDrainAsync, InboxWaitingStreamsDoNotCrowdTheReOfferTests.AWaitingUrgentStream_DoesNotKeepNewWorkFromBeingClaimedAndDispatchedAsync, InboxWaitingStreamsDoNotCrowdTheReOfferTests.WaitingCommands_DoNotKeepTheEventsOfTheirOwnBandFromTheDrainAsync, InboxWaitingStreamsDoNotCrowdTheReOfferTests.AStreamWithARowBeforeTheOneThatWaits_IsStillOfferedAsync, InboxWaitingStreamsDoNotCrowdTheReOfferTests.AWaitingStream_IsOfferedAgainOnceItsHeadIsDue_AndGoesOutInOrderAsync, InboxWaitingStreamsDoNotCrowdTheReOfferTests.MoreWaitingStreamsThanAWalkPassesOver_StillLeaveThePlaceToALaterLaneAsync}

**Why the re-offer has to agree with the fetch.** The re-offer is what the drainers work from, and when the
[outstanding budget](#the-outstanding-budget-reads-inbox-rows-only-perspective-has-its-own-cap) is spent it narrows to
a few streams, under load to one. The walk takes the most urgent bucket first, a held-back interactive event
outranks background traffic such as checkpoints, and a held-back stream stays held back on every poll, so a one-stream
re-offer went to the held-back stream every time, and the drain fetched it as nothing. Every other row the claim acquired was charged an attempt and never offered. A row that is never offered
is never dispatched, and the attempt ceiling is enforced at dispatch, so those rows were not dead-lettered either:
each lease lapsed, the next claim took the row again and charged it again, and rows climbed attempts for days. The
starved rows included received [integrity checkpoints](../../resilience/stream-integrity.md), so a consumer that owns
nothing never processed one and never learned who owns the types it consumes. Filtering in the walk, rather than in the
drain, is what lets a narrowed re-offer go to work that can actually dispatch: the drain cannot give back a slot the
walk already spent.

Rows that were charged past the ceiling before this change, or by any future path that acquires a row and never hands
it on, are concluded by the maintenance cycle; see
[exhausted rows are concluded](../../operations/observability/stuck-row-sentinel.md#exhausted-rows-are-concluded).

**What it costs.** `chain_emitted_at` is not a column of `idx_inbox_state_held_lanes`, so on the event lanes the walk's
probe is an index scan that reads the row, where it was index-only, and it reads past each held-back row it skips.
Measured on a busy store, a claim that took about 52 ms takes about 3 ms more, and the extra cost grows with the number
of held-back rows the instance holds, not with its whole holdings. Migration 349 adds no index: putting the column in
the lane index would make the probe index-only again, but would widen an index that every lease and every store pass
writes, to save a cost that only held-back rows incur. The plan shape is locked: the test reads the plans the claim's own statements ran, on a store
with many held streams, held-back streams and a deep unowned backlog, under the custom plan the function declares and
under a forced generic plan, and fails if any read of `wh_inbox_state` in the walk is not an index scan, if
`idx_inbox_state_held_lanes` is not among them, or if the predicate is applied after the scan instead of on it.
{verified: ClaimReofferPlanShapeTests.TheReOfferWalk_ReadsTheWorkTableOnlyThroughItsHeldLanesIndexAsync}

### A held-back stream is claimed whole {#a-held-back-stream-is-claimed-whole}
{verified: HeldBackStreamsClaimSqlTests.Claim_AnInteractiveEventBehindBackgroundPredecessorsOutsideTheWindow_TakesThePredecessorsWithItAsync, HeldBackStreamsClaimSqlTests.Claim_AStreamWithNoEarlierPendingEvent_IsClaimedAsBeforeAsync, HeldBackStreamsClaimSqlTests.Claim_ARowHeldBackBehindAPredecessorAPeerHolds_IsNotChargedAnAttemptAsync, HeldBackStreamsClaimSqlTests.Claim_AHeldBackRowAcquiredByAnEarlierClaim_IsNotRefundedAgainAsync}

The acquisition reads each priority band through a window of its oldest rows, so its cost follows the batch. On a busy
service that let an interactive event sit behind background events of its own stream that lay outside the background
window: the interactive event was claimed on every lease and held back, its predecessors were never claimed, and each
claim charged it an attempt until it was dead-lettered. Migration 411 changes two things.

- **The claim takes a stream's earlier events with it.** Each stream the batch picked is taken from its first pending
  row, whatever that row's priority, in the stream's lane; since migration 1711 that is the claim's
  [prefix rule](#inbox-and-perspective-claims). The rows are read through the stream-order index. The batch bound is
  unchanged: the earlier rows displace the stream's later ones in that batch, which would only have waited for them.
- **Waiting is not charged as an attempt.** A row the claim acquired that the store pass then held back is refunded the
  attempt the claim counted, since a held-back row is never offered and the attempt bought nothing. Only rows the
  current claim acquired are refunded; a row held back since an earlier claim was refunded by that claim.

A row behind an event another live instance holds is not leased at all
([#3325](https://github.com/whizbang-lib/whizbang/issues/3325)): until migration 1711 the claim leased it, and the store
pass then held it back. The store pass still holds back a row this instance already leases.

### A row waiting for its stream head {#a-row-waiting-for-its-stream-head}

An inbox message waits while an earlier message of its kind (a command behind commands, an event behind events) is still
pending on its stream and cannot be taken: a peer leases it, it waits for its retry, or another session holds it. That
earlier message is the stream's **head**. Once the head is done, the messages behind it move, in order.

A row waits in one of three places:

| Where the row waits | How you see it |
|---|---|
| Unleased, because a claim leases nothing behind a head it cannot take | `wh_report_inbox_rows_awaiting_head()` |
| Leased by an instance whose stream head was then taken elsewhere | `wh_report_inbox_rows_awaiting_head()`; an event the store pass holds back also shows `failure_reason` 30 on the row |
| Leased by an instance whose stream head then failed (commands and events) | `wh_report_inbox_rows_awaiting_head()`, with the failed message as the head and the state `retry` |

### Rows the claim leaves unleased {#rows-the-claim-leaves-unleased}
{verified: AwaitingStreamHeadSqlTests.Claim_ARowHeldBackBehindAnUnstoredHead_ShowsItAwaitsTheStreamHeadAsync, AwaitingStreamHeadSqlTests.Claim_AWaitingRowWhoseLeaseLapsed_IsReclaimedStillAwaitingTheHead_NotAsALeaseExpiryAsync, AwaitingStreamHeadSqlTests.Claim_OnceTheHeadIsHeld_TheWaitingRowIsStored_AndNoLongerShowsItWaitsAsync, AwaitingStreamHeadSqlTests.Claim_AHeldBackRowCarryingAnEarlierLeaseExpiry_ShowsItAwaitsTheHeadInsteadAsync, InboxRowsAwaitingHeadReportSqlTests.AHeadInDeferredRetry_IsNamedWithItsFailureAndWhenItIsTriedAgainAsync, InboxRowsAwaitingHeadReportSqlTests.AHeadNobodyHolds_IsUnleased_AndSoIsOneWhoseLeaseLapsedAsync, InboxRowsAwaitingHeadReportSqlTests.CommandsAndEvents_WaitForTheirOwnHeadsAsync}

This is the usual case. The claim writes nothing to a row it leaves alone, so the row's own columns do not say that it
waits. A row an earlier holder let lapse can still read `LeaseExpired` ("process terminated mid-dispatch"): check the
report before you believe it. The report works the wait out from the stream when you ask:

```sql{title="Inbox rows waiting for their stream head" description="Lists the messages that wait behind the first pending message of their stream, and what holds it" category="Operations" difficulty="INTERMEDIATE" tags=["Inbox", "SQL", "Operations"]}
SELECT head_message_id, head_state, head_instance_id, head_until, head_attempts, head_error,
       count(*) AS waiting, min(row_received_at) AS oldest
FROM wh_report_inbox_rows_awaiting_head()
WHERE head_state <> 'unleased'
GROUP BY 1, 2, 3, 4, 5, 6
ORDER BY oldest;
```

| `head_state` | What holds the head | What to do |
|---|---|---|
| `leased` | `head_instance_id`, until `head_until` | Usually nothing: it is being worked. Look at that instance if the time keeps moving on. |
| `retry` | It failed, and is tried again at `head_until` | Read `head_error` and fix the cause. The stream moves when the retry succeeds or the message is dead-lettered. |
| `unleased` | Nobody; it is due | Nothing: an ordinary backlog looks like this, and the next claim takes the head. If the same head stays here, a session holds a lock on it, or no instance owns its partition. |
| `beyond_scan` | Not found within the rows read | Ask for the stream by name, with a larger scan. |

`row_received_at` is when the waiting message was received. The database does not record when the head was leased or first
failed, so this is the earliest the wait can have begun, not the moment it did.

The report only reads, and reads a bounded number of rows: the oldest 1000 unleased messages of each priority, 1000 of the
lapsed leases, and 1000 of the live leases (migration 1803), the lease that ends first read first. A message behind more
than that is not listed. Name its stream, or raise the scan.

A message under a live lease is listed only when a message its holder does not have in flight stands before it. One that
is in flight behind others of the same instance is not waiting.
{verified: InboxRowsAwaitingHeadReportSqlTests.ALeasedRowBehindAFailedOne_IsReported_WithTheFailedOneAsItsHeadAsync, InboxRowsAwaitingHeadReportSqlTests.RowsInFlightBehindOthersOfTheirOwnInstance_AreNotWaiting_AndBehindAnotherInstancesTheyAreAsync}

```sql{title="Why one stream does not move" description="Lists the waiting messages of one stream, whatever stands before them in the inbox" category="Operations" difficulty="INTERMEDIATE" tags=["Inbox", "SQL", "Operations"]}
SELECT * FROM wh_report_inbox_rows_awaiting_head(ARRAY['<stream id>']::uuid[], 5000);
```

{verified: InboxRowsAwaitingHeadReportSqlTests.NamedStreams_AreReadWhateverStandsBeforeThem_AndNoOthersAsync, InboxRowsAwaitingHeadReportSqlTests.AnEventBehindMoreCommandsThanTheScanReads_SaysItsHeadWasNotFoundAsync, InboxRowsAwaitingHeadReportSqlTests.TheReport_LocksAndWritesNothing_AndReadsByIndexNeverTheBacklogAsync, InboxRowsAwaitingHeadReportSqlTests.WhatHoldsNothingBack_IsNoHead_AndARowNotYetDue_AStreamlessRow_AndADoneRow_DoNotWaitAsync}

| Choice | Why |
|---|---|
| The wait is worked out when it is read, not written by the claim. | The claim is the hot path, and the stream's own rows already state the fact. A mark would cost a write for each waiting row and would be wrong as soon as the head moved. |
| Commands are reported too. | A claim holds back both kinds, and a failed head can hold its stream for many minutes. |

### Rows an instance already leases
{verified: AwaitingStreamHeadSqlTests.StorePass_ARowTheInstanceHoldsBehindAPeersHead_RecordsTheWait_AndClearsItOnceStoredAsync, AwaitingStreamHeadSqlTests.Claim_AHeldBackRowCarryingAnotherRecordedFailure_KeepsItAsync, MessageFailureReasonTests.MessageFailureReason_HasExpectedValuesAsync}

An event can be leased first and find its head taken elsewhere afterwards. When its instance's drain reaches it, or a claim
renews its lease, the store pass holds it back, unstored and undispatched, and says so on `wh_inbox_state`:

- **`failure_reason` is 30, `MessageFailureReason.AwaitingStreamHead`.** It is a waiting state, not a failure.
- **`error` names the stream and when the wait began**: `Waiting for the stream head since <time>: an earlier event of
  stream <stream id> is not yet stored and is not held by this instance, ...`. A row that is already waiting keeps its
  text, so the time is when the wait began, however many times its instance renews the lease.
- **The wait is not charged an attempt.** The claim refunds the attempt it counted for a row it held back (411), and an
  owner renews its own lapsed leases without one (462), so a waiting row never runs out of attempts for waiting. A row the
  claim leaves unleased is not charged either.
- **A lapse while waiting is not a lease expiry.** Before 551, a waiting row whose lease ran out was recorded by the
  next claim as `LeaseExpired` ("ended without a reported outcome ... process terminated mid-dispatch"), although
  nothing was dispatched. The waiting state's error is not null, so the claim's lapsed-lease record leaves it as it is.
  A leased row that carried that record shows the wait instead.
- **Any other recorded failure is kept.** The wait replaces only the lapsed-lease record; a failure someone recorded is
  the better diagnostic.
- **The state clears when the row is stored.** The stamp that marks a stored row resets `failure_reason` to 99 and
  `error` to null, so the row reads as any other until its dispatch records something.

The state costs nothing extra: it is written by the statement that already refunds the attempt, and cleared by the
statement that already stamps the stored row. Neither column is in an index.

Since migration 853 (#1627) a received order-critical event can also wait for its **predecessor**, the event of its
stream that its producer published before it, when the transport delivered the two out of order. Such a row shows
`failure_reason` 32, `MessageFailureReason.AwaitingPredecessor`, with an error naming the predecessor's position and
when its bounded wait ends; the rows behind it show the stream-head wait. The same rules apply: no attempt is charged,
and the state clears when the row is stored. See [ordered delivery](../messaging/sequence-integrity#ordered-delivery).

This lists only the leased events the store pass holds back. [The report above](#rows-the-claim-leaves-unleased) lists
the rows that wait for their stream head, leased or not:

```sql{title="Leased rows waiting for their stream head" description="Lists leased inbox rows held back behind an unstored stream head" category="Operations" difficulty="INTERMEDIATE" tags=["Inbox", "SQL", "Operations"]}
SELECT stream_id, count(*) AS waiting, min(received_at) AS oldest, min(error) AS since
FROM wh_inbox_state
WHERE failure_reason = 30 AND processed_at IS NULL
GROUP BY stream_id
ORDER BY oldest;
```

The report also names each row's head and what holds it.

### An owner renews the leases it let run out {#an-owner-renews-the-leases-it-let-run-out}
{verified: OwnerLeaseRenewalSqlTests.Claim_AHeldRowWhoseLeaseRanOut_OnAStreamItsRankOwns_IsRenewedAndOffered_WithoutAnAttemptAsync, OwnerLeaseRenewalSqlTests.Claim_ARenewedStream_IsLeasedInTheLedgerToTheRenewingInstanceAsync, OwnerLeaseRenewalSqlTests.Claim_EveryExpiredRowOfARenewedStream_IsRenewedAsync, OwnerLeaseRenewalSqlTests.Claim_AHeldRowWhoseLeaseIsLive_KeepsItsLeaseAsync, OwnerLeaseRenewalSqlTests.Claim_PastTheAcquisitionBound_TheRestOfItsExpiredRowsAreRenewed_NotChargedAsync, OwnerLeaseRenewalSqlTests.Claim_RenewsAtMostTheClaimWindow_OldestLeaseFirstAsync, OwnerLeaseRenewalSqlTests.Claim_WhenTheInstanceCountChanged_AndThePartitionFallsToALivePeer_LeavesTheRowToAcquisitionAsync, OwnerLeaseRenewalSqlTests.Claim_WhenThePartitionFallsToAPeer_ButTheHoldersLedgerLeaseIsLive_RenewsTheRowAsync, OwnerLeaseRenewalSqlTests.Claim_WhenALivePeerHoldsTheStream_LeavesTheRowAsync, OwnerLeaseRenewalSqlTests.Claim_WithStealingAllowed_TheRenewalStillDoesNotSteal_AcquisitionDoesAsBeforeAsync, ClaimWorkPlanShapeTests.ClaimWork_HeldRowsWhoseLeaseRanOut_AreRenewed_AndTheNextPollDoesNotPassOverThemAsync, ClaimWorkPlanShapeTests.ClaimWork_RenewingExpiredLeases_ReadsThemThroughTheLeaseOrderIndexAsync}

An instance leases inbox rows a batch at a time and hands their streams to its drain, which works through them within
its [working-set budget](per-stream-drain#working-set-budget). While the working set is full, rows wait in memory and
their leases run out. Acquisition re-leases expired rows a batch at a time, and not at all while the working set is
full, so until it reached them the re-offer walk read each one on every poll and passed over it: an expired lease is a
test against the clock, which no key of the held-lanes index can skip. On a busy store this made every poll's cost grow
with the rows the instance had let lapse (#2345).

Since migration 462 the claim renews them. Once the inbox acquisition has chosen its batch and before the stream ledger
is written, it reads this instance's pending rows whose lease ran out, oldest lease first, at most a claim window of them (eight
batches), and renews each one whose stream the instance still owns under **acquisition's rule, without stealing**:

- the stream's ledger lease is this instance's and live, **or**
- the row's partition is in this instance's share (`wh_partition_in_share`: the published map's member for the
  partition, or `partition_number % live instances = rank` when no map is presented) **and** no live peer holds the
  stream in the ledger.

With [ownership by map](partition-assignment.md#ownership-by-map) on, the rule is the ownership table alone: a row is
renewed only on a partition this instance owns (`wh_i_own`), so the holder of a lease on a partition that moved away
does not renew it.
{verified: PartitionMapClaimSqlTests.ClaimWork_HeldInboxLeases_AreRenewedOnlyOnPartitionsTheMapGivesItAsync, OwnershipByMapClaimSqlTests.Inbox_AnExpiredLeaseOnAPartitionThatMovedAway_IsNotRenewedByItsHolderAsync}

A renewed row keeps its attempt count and records no failure: it waited, it did not fail. Its stream joins the claim's
one ledger pass, so a stream whose rows the instance holds under a live lease is its stream in the ledger and no peer's
acquisition takes the stream's next row. The re-offer walk is unchanged: a renewed row has a live lease, so the walk
lands on it and offers it instead of passing over it.

**Why the owner renews, and why only under that rule.** Work is spread by a deterministic distribution, so the instance
that leased a stream is still the one the distribution gives it to while the rule holds, and re-leasing through
acquisition would only charge the row an attempt for waiting and record a lease-expired failure no handler caused.
When ownership moved, the row is left to acquisition exactly as before: the instance count changed and the partition
now falls to a peer's rank, or a live peer holds the stream. Renewal never steals; with `AllowSteal` on, acquisition
still decides whether to take a partition that falls to a peer, and charges it as it always has.

**What it reads.** The renewal reaches the leases that ran out through `idx_inbox_state_lease_order`, keyed on the
lease's expiry and built concurrently after the migrations (see
[indexes built after the migrations](../../operations/infrastructure/migrations#indexes-built-after-the-migrations)).
It replaces `idx_inbox_state_expired`, whose leading priority key made every read of expired leases (this renewal,
acquisition's two expired lanes, and the claim's expired guard) walk every held row of the band; keyed on the expiry,
each reads only the leases that ran out, in the order it takes them. The table keeps its index count. Since migration
1711 the renewed rows are locked together with the acquisition's batch, in the acquisition's one lock pass, not in a pass
after it ([one lock order per work table](failure-and-recovery.md#one-lock-order-per-work-table)).
{verified: InboxCanonicalLockOrderSqlTests.ClaimWork_TheInboxAcquisitionAndItsRenewal_LockInOneMessageIdPassAsync, InboxCanonicalLockOrderSqlTests.ClaimWork_WithNothingToAcquire_StillRenewsTheCallersLapsedLeasesAsync, InboxStreamPrefixClaimSqlTests.ClaimWork_RenewsOnlyWhatTheBatchLeavesOfTheRowBoundAsync}
The pass locks its rows `SKIP LOCKED`, so it skips, rather than queues behind, a row a drain is completing or a peer is acquiring
(PostgreSQL can still make a skip-locked lock wait in one narrow race; see
[concurrent drains and a deadlock](failure-and-recovery.md#concurrent-drains-and-a-deadlock)).

**A perspective row its claimer still holds is not charged either** (#3008, the owner's decision). The perspective
acquisition re-takes an instance's own lapsed rows, and since migration 1231 it does so without another attempt: a row
whose holder is the claimer keeps its count, while a row another holder or no holder leased is charged as before. A
set-based drain batch held its pairs' rows until its slowest pair ended, so rows that had finished or never started
outlived their lease behind it, and each re-take charged them; rows ended with attempts 5 to 9 and failures 0, none of
which had failed. A lapse never dead-letters (dead-lettering counts failures), so the charge bought only a misleading
count. The holder is read from the row the claim already writes; nothing is added to the claim.
{verified: ClaimOrphanedAttemptsIncrementSqlTests.ClaimOrphanedPerspectiveEvents_ItsOwnLapsedLease_IsRetakenWithoutAnotherAttemptAsync, ClaimOrphanedAttemptsIncrementSqlTests.ClaimOrphanedPerspectiveEvents_LeaseExpiredOnOtherInstance_BumpsAttemptsAsync, ClaimMapModeExpiredLeaseSqlTests.WhileTheSweepRuns_TheClaimersOwnLapsedLease_IsStillTaken_ChargedAndStampedAsync}

## The perspective drain's calls are priced by their batch {#perspective-calls-priced-by-the-batch}
{verified: PerspectiveWorkQueueBacklogCostSqlTests.AcquireOrphanedPerspectiveWork_ReadsWhatItLeases_NotTheBacklogAsync, PerspectiveWorkQueueBacklogCostSqlTests.LeaseClaimedStreams_ReadsWhatItsBatchHolds_NotTheLedgerAsync, PerspectiveWorkQueueBacklogCostSqlTests.GetStreamEvents_ReadsWhatItsBatchHolds_NotTheBacklogAsync, PerspectiveWorkQueueBacklogCostSqlTests.CompletePerspective_ReadsWhatItsBatchHolds_NotTheBacklogAsync, PerspectiveWorkQueueBacklogCostSqlTests.CleanupCompletedStreams_ReadsWhatItsBatchHolds_NotTheBacklogAsync, PerspectiveWorkQueueBacklogCostSqlTests.CleanupCompletedStreams_EvictsOnlyStreamsWithNoPendingWorkAsync}

A perspective stream passes through five calls on its way through the drain: the claim acquires it (re-acquiring it
when its lease has lapsed) and writes it to the stream ledger, the drain fetches its events, the completion flush
retires its work and settles its cursor, and the eviction removes its ledger row once nothing is pending. Two things
grow while a fan-out drains: the backlog still pending, and the history already applied (a cursor and an
applied-ledger row per stream). A fan-out that outlasts the lease its rows were stored under also leaves most of
them orphaned, so the claim acquires them again.

Each of these calls is given a batch of keys, and each once reached other tables through a join, an anti join, an
`EXISTS` or an `UPDATE ... FROM` that the planner was free to plan. For a batch that is a few percent of a table, a
full scan and a hash look as cheap as one probe per key, so the planner chose them, and every call read in proportion
to the backlog or the history rather than its batch. A fan-out to 100,000 new streams applied about five times
slower per stream than one to 10,000.

Migration 536 redefines the six functions behind those calls (`claim_orphaned_perspective_events`,
`wh_lease_claimed_streams`, `get_stream_events`, `notify_instance_owners_with_payload`, `_wh_settle_rewind_flags` and
`cleanup_completed_streams`) so that each reaches every other table one key at a time, through constructions the
planner cannot turn into a scan (see
[Batch statements reach other tables by key](/contributors/data-engines/writing-migrations#batch-statements-reach-other-tables-by-key)).
Results and lock order are unchanged.

Rows read for a batch of 1,000 streams with lapsed leases, over 10,000 and then 40,000 pending and applied streams:

| Call | Before, 10k | Before, 40k | After, 10k | After, 40k |
|---|---|---|---|---|
| Acquisition (`claim_orphaned_perspective_events`) | 61,011 | 212,011 | 21,001 | 22,001 |
| The claim's ledger write (`wh_lease_claimed_streams`) | 20,005 | 41,005 | 1,000 | 1,000 |
| Fetch (`get_stream_events`) | 26,022 | 87,022 | 8,000 | 8,000 |
| Completion (`complete_perspective`) | 65,016 | 89,017 | 47,012 | 10,013 |
| Eviction (`cleanup_completed_streams`) | 10,004 | 39,004 | 2,001 | 2,001 |

The acquisition's 21 rows per stream are by design: it chooses streams from a window of eight rows per stream. The
completion reads more at the smaller depth than at the larger one because two statements it runs and 536 leaves as
they were (`process_perspective_event_completions` and `update_perspective_cursors`) are given their batch as a JSON
array the planner estimates at 100 rows: on a table of 10,000 rows a scan is the cheaper plan, and from somewhere under
40,000 rows the key is. Neither grows past that crossover.

The test measures each call at both depths, on a database it alone uses, with the plan made for the call's arguments
and with the generic plan a long-lived connection may settle on, and fails when the deeper call reads more than the
shallower one plus one row per stream, or more than a fixed number of rows per stream of its batch.

### The eviction finds pending outbox work through an index {#eviction-outbox-probe}
{verified: PerspectiveWorkQueueBacklogCostSqlTests.CleanupCompletedStreams_WithAFullOutbox_ReadsWhatItsBatchHolds_NotTheOutboxAsync, PerspectiveWorkQueueBacklogCostSqlTests.CleanupCompletedStreams_AnOutboxRowAlreadyPublished_DoesNotHoldTheStreamAsync}

The eviction removes a stream's ledger row only when no work table holds pending work for it. It treats an outbox row
as pending only while the row is both unprocessed and unpublished, the rows the outbox claim can still take
(migration 558, [#2538](https://github.com/whizbang-lib/whizbang/issues/2538)). That is the predicate of the outbox's
stream-run index (`idx_outbox_stream_run`), so each candidate stream's outbox check is one descent of that index, and
the eviction's cost follows its batch, not the size of the outbox. Before, the check asked only for unprocessed rows,
which no outbox index answers, so every candidate stream with no other pending work read the whole outbox.

The framework sets `published_at` only together with `processed_at`, so the streams evicted are the same for every row
it writes. No index is added, so writing to the outbox costs what it did. Blocks read, measured with
`EXPLAIN (ANALYZE, BUFFERS)` over 12,500 pending outbox rows of other streams, with half of each batch evictable:

| Batch | Before | After |
|---|---|---|
| 100 streams | 38,109 | 510 |
| 1,000 streams, planned for the call's arguments | 381,890 | 5,891 |
| 1,000 streams, generic plan | 381,015 | 5,016 |

The test fills the outbox with 12,500 pending rows of other streams and fails when an eviction of 1,000 streams reads
more than three rows per stream of its batch, under both plans.

## The claim runs only what can find work {#the-claim-runs-only-what-can-find-work}
{verified: ClaimFixedCostSqlTests.InboxReOffer_AnInstanceHoldingOneLane_WalksOnlyThatLane_AndOffersItsStreamAsync, ClaimFixedCostSqlTests.InboxReOffer_ALaneHoldingOnlyUnfetchableRows_IsStillWalked_AndOffersNothingAsync, ClaimFixedCostSqlTests.Claim_AnInstanceHoldingNothing_RunsNoReOfferWalkAsync, ClaimFixedCostSqlTests.PerspectiveReOffer_AnInstanceHoldingOneBucket_WalksOnlyThatBucket_AndOffersItsStreamAsync, ClaimFixedCostSqlTests.PerspectiveReOffer_TheIdleBucketWhileWithheld_IsNotOffered_AndNotWalkedAsync, ClaimFixedCostSqlTests.StorePass_ARowWhoseEventIsAlreadyStored_IsStamped_WithoutRunningTheCopyAsync, ClaimFixedCostSqlTests.StorePass_AfterAPassWithNoCandidate_AReadyRowIsStoredByTheNextClaimAsync, ClaimFixedCostSqlTests.StorePass_AnOrdinaryEvent_RunsNoCollectiveRoutingAsync, ClaimFixedCostSqlTests.StorePass_ACollectiveEvent_IsStillRoutedToTheCollectiveSinkAsync}

Every bound above makes a statement cheap to execute. A claim also pays to **plan** each statement it runs, and that
cost is per statement, not per row. `claim_work` runs under `plan_cache_mode = force_custom_plan` (migration 157), and
the functions it calls inherit it, so every execution of every statement is planned for the tables as they are. On a
pooled connection the driver also resets the session between uses (`DISCARD ALL`), which drops every cached plan,
plpgsql's included. Planning was measured at about half of a typical claim, so the claim's fixed cost is the number of
statements it runs, and several groups of them ran with nothing to do: the inbox re-offer walk ran once per lane (four
buckets, commands and events, so eight walks) and returned a row on about one execution in five, about 7.5 empty walks
a claim; the perspective walk ran up to four times; and the inbox store pass and its collective routing insert ran on
every claim whether or not there was anything to store or route.

Migration 367 skips each of them when it can prove the skipped statement would find nothing:

- **One lane probe decides which walks run.** Before the walks, one statement asks every inbox lane and every
  perspective bucket whether this instance holds a pending row there: one correlated `EXISTS` per lane, each answered
  by the first entry of `idx_inbox_state_held_lanes` or `idx_perspective_held_lanes` under (instance, bucket[, kind]),
  index-only, so it costs the same whatever the instance holds. A walk runs only for a lane the probe reports held.
- **The store pass stops when its lock pass finds no candidate.** `_emit_event_store_chain_for_inbox` first locks the
  streams it will store. When that selects nothing, it runs only the stamp for rows whose event is already in the
  event store and returns, skipping the refusals, the copy and everything after it.
- **The collective routing insert runs only when a stored event is collective.** Whether any stored event carries the
  collective flag is read from the rows the copy statement itself stored, and the insert runs only when one does.

```mermaid{caption="What one claim plans after migration 367: one lane probe gates the inbox and perspective walks, an empty lock pass ends the store pass after its stamp, and the collective insert runs only for a stored collective event." tests=["ClaimFixedCostSqlTests.Claim_AnInstanceHoldingNothing_RunsNoReOfferWalkAsync", "ClaimFixedCostSqlTests.InboxReOffer_AnInstanceHoldingOneLane_WalksOnlyThatLane_AndOffersItsStreamAsync", "ClaimFixedCostSqlTests.StorePass_ARowWhoseEventIsAlreadyStored_IsStamped_WithoutRunningTheCopyAsync", "ClaimFixedCostSqlTests.StorePass_ACollectiveEvent_IsStillRoutedToTheCollectiveSinkAsync"]}
flowchart TD
  L[Store pass: lock pass] -->|no candidate| S[Stamp rows already stored, return]
  L -->|candidates| C[Refusals and copy]
  C -->|a stored event is collective| R[Collective routing insert]
  C -->|none collective| D[Rest of the pass]
  R --> D
  S --> P
  D --> P[Lane probe: 8 inbox lanes, 4 perspective buckets]
  P -->|lane held| W[Walk that lane]
  P -->|lane empty| X[Skip, no statement planned]
```

**Why a skip can never drop real work.**

- *The probe asks a wider question than the walk.* It asks only whether a pending row of this instance sits in the
  lane. Every row a walk can land on satisfies that, so a lane reported empty is one whose walk would return nothing.
  The converse does not hold and does not need to: a lane holding only rows the walk passes over (a lapsed lease, an
  unstored event held back for order) is reported held and walked exactly as before, and offers nothing.
- *The probe reads the state the walks would read.* It runs after the store pass, which is what makes rows fetchable,
  and after every acquisition, in the same transaction; nothing between it and the perspective walks writes a
  perspective event. A perspective bucket is skipped at the point its walk would run, after the idle band's trickle
  bound, so the remaining batch and the row counts derived from it are what they were.
- *The store pass's lock pass selects by the same predicate as every later read of the pass.* The refusals'
  candidates and the copy's inbox events are drawn from the rows it locks, so when it locks nothing they find nothing,
  and only the stamp has work. A row a concurrent claim commits after the lock pass is still unstamped, so the next
  claim runs the pass for it, as it would have after any pass that missed it.
- *The collective flag is read from the stored rows, not from a separate query.* A row stored by this statement
  cannot be missed by a check made before or beside it, so a race cannot drop a collective event's routing.

Since migration 1120 a claim whose drain [stores what it fetches](per-stream-drain#the-drain-stores-what-it-fetches)
(`ClaimWorkRequest.DrainStores`, `p_drain_stores = TRUE`, which `ClaimWorker` always sends) runs no store pass at all,
and an older caller keeps the pass described here.
{verified: ClaimDrainStoresSqlTests.WithTheDrainStoring_TheClaimRunsNoStorePass_AndOffersTheUnstoredStreamAsync, ClaimDrainStoresSqlTests.AnOlderCaller_TheClaimStoresAsBeforeAsync, ClaimWorkerAcquisitionBoundsTests.Claim_SaysItsDrainStoresWhatItFetches_SoTheClaimRunsNoStorePassAsync}

What a claim offers, stores, stamps and refuses is unchanged. On a copy of a busy service's inbox, a claim taking
three new events went from 9.8 ms to 7.9 ms median (planning from 5.8 ms to 3.9 ms). A claim whose instance holds a
row in every lane runs every walk, so the worst case is unchanged.

**Why `force_custom_plan` stays for the acquisitions.** A generic plan is chosen once and kept, and the queue tables
swing between empty and deep. A session that settles on plans while the tables are empty keeps plans that scan them whole once they fill,
which is the stall [the plans follow the tables](#the-outbox-and-perspective-acquisitions-are-bounded-the-same-way)
describes. Custom plans cost planning time on every execution, and that is the cost this section reduces by running
fewer statements, not by risking the plans again. The poll's probes, whose plans do not depend on how full the
tables are, now keep theirs ([planning](#planning)), and since migration 1120 the short-circuit and the guards open
only for work the claim [could take now](#claimable-candidates).

**Why plan caching was not the lever then.** On a connection the driver resets between uses, `DISCARD ALL` drops every
cached plan, so a generic plan would be rebuilt on the next call anyway: relaxing `plan_cache_mode` would save nothing
there and would bring back the empty-table plans. The reset stays because it is what releases session advisory locks
and drops temporary tables when a connection returns to the pool, and work that relied on neither leaking would be
exposed by removing it. So the lever left is the number of statements a claim executes.

### The short-circuit and the guards ask for work the claim could take now {#claimable-candidates}
{verified: ClaimDueAwarenessSqlTests.WithOnlyFutureTimersUnowned_TheClaimEndsAtItsShortCircuitAsync, ClaimDueAwarenessSqlTests.WithOnlyFutureTimersUnowned_TheOutboxAcquisitionIsNotExecutedAsync, ClaimDueAwarenessSqlTests.AnEmptyClaimOverFutureTimers_VisitsNoTimerAsync, ClaimDueAwarenessSqlTests.ATimerThatIsDue_AmongTimersNotYetDue_IsStillAcquiredAsync, ClaimDueAwarenessSqlTests.WithOnlyWithheldIdleEventsUnowned_TheClaimEndsAtItsShortCircuitAsync, ClaimDueAwarenessSqlTests.WithOnlyWithheldIdleEventsUnowned_TheInboxAcquisitionIsNotExecutedAsync, ClaimDueAwarenessSqlTests.IdleEventsPastTheTrickleBound_AreStillAcquired_ASliceOfThemAsync, ClaimDueAwarenessSqlTests.AClaimerHoldingOnlyWorkToReOffer_StillReOffersItAsync, ClaimDueAwarenessSqlTests.AClaimerWhoseOwnInboxLeaseRanOut_StillRenewsItAsync, ClaimGuardSoundnessPropertyTests.AGuardThatStaysShut_NeverHidesWorkItsAcquisitionWouldTakeAsync}

The empty-call short-circuit asked whether any queue held a pending row, and each acquisition's guard whether its queue
held an unowned row or a lease that ran out. Neither asked whether the acquisition could take the row. Measured on a
development fleet: about 1,240 saga timers written unowned and scheduled up to a week ahead opened the outbox guard on
every claim of their service, whose acquisition then walked every one of them to lease nothing (1,313 index entries a
call); 59 idle-band events withheld while their service was busy opened the inbox guard on every claim there; and the
short-circuit never fired on either service.

Migration 1120 gives the claim one row filter, `_wh_claimable_candidates(queue, instance, now, idle admitted, peer
lapsed leases, limit)`: the pending rows of one queue that

- are **due** (`scheduled_for` unset or reached);
- are outside the [idle band](../messaging/message-priority#the-idle-band) unless the caller admits it. An inbox
  idle-band command counts whatever the admission, because the command lane takes it; telling a command from the band's
  events needs each row's kind, which no unowned index carries, so the band is read at most 64 rows deep, and a band
  deeper than that answers one row of no partition (undecided, so the caller opens) rather than nothing. The
  perspective events' idle band is read the same way;
- are **unowned**, or under a lease that ran out (the caller's own, or any holder's when asked);
- and never a row under a live lease. The outbox skips coalesce-pending rows.

It is **ownership-blind** and **bounded**: it returns each row's partition and stream, at most `limit` of them, and
leaves ownership to its caller. Every read is an index range with a `LIMIT`, the same plan over an empty and a deep
table, so its plans are kept ([planning](#planning)). The claim then asks:

1. **The short-circuit.** Does the caller hold a pending row in any queue (`_wh_claim_holds_work`: what the claim
   re-offers, renews or stores)? If not, is there one candidate row in a queue the claim could acquire from on this
   call (the inbox only while `p_acquire_inbox`, the perspective events only while it asks for any stream), the idle
   band last and only once admitted? Nothing: the claim ends there.
2. **Each acquisition's guard** asks for one candidate row of its queue, and the inbox guard gains the idle admission
   the poll already decided. A guard that stays shut skips its acquisition.

Migration 1122 adds `idx_outbox_unowned_due`, the unowned pending outbox singles ordered by when they are due (an
unscheduled row first), so the outbox read starts at the earliest due entry and a timer scheduled ahead is never
visited. It is partial on unowned rows, so a row written with its writer's lease, or leased by a claim, adds no entry.
An empty claim over 1,240 future timers went from 5.5 ms to 1.2 ms, and from 1,240 outbox rows visited to none.

| Choice | Why | Verified |
|---|---|---|
| A guard that stays shut never hides work. | Every row an acquisition can lease is due, in a band it may take, and unowned or lapsed, so it satisfies its guard's filter. A property test over generated fixtures, in both ownership modes, fails if a shut guard ever skips a row its acquisition would take. | {verified: ClaimGuardSoundnessPropertyTests.AGuardThatStaysShut_NeverHidesWorkItsAcquisitionWouldTakeAsync} |
| The guards are ownership-blind. | A guard may open for a row of another instance's partition, or one handing over; the acquisition still decides ownership through `wh_i_own`. Keeping ownership out keeps a guard sound in both modes and bounded to its index's first entry. | {verified: ClaimableCandidatesSqlTests.Outbox_ADueRowBehindTimersNotYetDue_IsACandidate_WithItsPartitionAndStreamAsync} |
| A claimer that holds work never ends at the short-circuit. | The re-offer, the own-lease renewal and the store pass run whatever the acquisitions find. | {verified: ClaimDueAwarenessSqlTests.AClaimerHoldingOnlyWorkToReOffer_StillReOffersItAsync, ClaimDueAwarenessSqlTests.AClaimerWhoseOwnInboxLeaseRanOut_StillRenewsItAsync} |
| An idle band too deep to decide in 64 rows opens the guard. | A command hidden deeper in the band must still be taken; an extra acquisition costs one call, a missed command costs its caller. | {verified: ClaimableCandidatesSqlTests.Inbox_AWithheldIdleBacklogPastTheProbe_IsReportedAsUndecided_NotHiddenAsync, ClaimableCandidatesSqlTests.Inbox_AnIdleBandCommand_IsACandidateWhileTheBandIsWithheldAsync} |
| A due timer behind timers not yet due is still found. | The read is ordered by when a row is due, not by arrival. | {verified: ClaimDueAwarenessSqlTests.ATimerThatIsDue_AmongTimersNotYetDue_IsStillAcquiredAsync} |
| The new index is added, not swapped for an existing one. | Nothing else orders unowned rows by due time; the one candidate, `idx_outbox_scheduled_for`, belongs to the base schema and other statements read it. | {verified: ClaimDueAwarenessSqlTests.AnEmptyClaimOverFutureTimers_VisitsNoTimerAsync} |

Rolling deploy: `claim_work`'s signature is unchanged, so an older binary gets the precise guards too.

## Planning {#planning}
{verified: ClaimPlanCacheTests.TheProbes_KeepTheirPlans_AndEverythingElsePlansPerCallAsync, ClaimPlanCacheTests.ASteadyPoll_PlansItsProbesOnce_AndReadsNoBacklogAsync, ClaimPlanCacheTests.TheAcquisitionGuard_OpensForAnUnownedRow_AndForALeaseThatRanOut_AndOnlyThenAsync, ClaimHolderReadPlansSqlTests.BesideAPeerHoldingMostRows_EveryHolderReadOfAClaim_ReadsOnlyTheCallersEntriesAsync}

`claim_work` runs under `plan_cache_mode = force_custom_plan`, so every statement of every poll was planned again, on
every instance, several times a second. Measured on PostgreSQL 17 over 20,000 rows per queue held by a live peer (a
poll that finds nothing to take): 4.2 to 4.9 ms a poll, about 3 ms of it planning. Since
[the statistics follow the tables](#the-statistics-follow-the-tables-too) (migration 207), an analyze of a queue table
replaces every kept plan of that table, so a kept plan no longer outlives an empty table, and part of the poll can keep
its plans again. Not all of it: with every statement left to the plan cache, the acquisitions and the re-offer walks
ran 40 to 50 percent slower on their kept plans.

So migration 1016 moved only the poll's **probes** into helpers declared with `plan_cache_mode = auto`, which keep
their plans between polls. Migration 1120 replaced two of them with the [candidate filter](#claimable-candidates):

| Helper | What it answers | Plan |
|---|---|---|
| `_wh_claimable_candidates` | One candidate row the claim could take now, per queue: the short-circuit and the outbox, inbox and perspective guards (1120, in place of 1016's `_wh_claim_has_work` and `_wh_claim_acquisition_open`) | kept |
| `_wh_claim_idle_oldest` | The age of the oldest idle-band row the instance may take | kept |
| `_wh_claim_rank` | The instance's rank among the live instances eligible for work (legacy mode) | kept |
| `_wh_claim_holds_work` | Whether the caller holds a pending row in any queue (1120) | planned per call |

The expired-lease guard keeps the shape 1016 gave it: it reads the earliest lapsed lease from the lease-expiry index
under a `LIMIT`, instead of `EXISTS (... lease_expiry < now)`, whose kept plan could not know how many leases had
expired, chose a sequential scan and read every held row on every poll. Everything else (the acquisitions, the
re-offer walks, the owner's renewal of its own expired inbox leases) stays in `claim_work` and is planned per call.

| Poll | Median before | Median after | p95 before | p95 after |
|---|---|---|---|---|
| Nothing to take, 20,000 held rows per queue | 4.86 ms | 2.91 ms | 7.58 ms | 4.52 ms |
| Acquiring from an unowned backlog | 81.0 ms | 78.3 ms | 143 ms | 124 ms |

### A read keyed by its holder is planned for its holder {#holder-reads-are-planned-per-call}

Keeping more plans was the next saving proposed for the claim: move every statement that reads one row by key or the
first entry of an index into a kept-plan helper. Measured, it is no saving, and for some of those statements it is a
regression. A statement may keep its plan only when its parameters do not select a skewed population:

- **Time comparisons** keep: a lease or a schedule against now, written as the earliest entry under a `LIMIT` or
  `min(...) < now`, read from the head of the index whoever holds the rows.
- **Statistics-only predicates** keep: `instance_id IS NULL` selects the same population for every caller.
- **A statement keyed by its holder** (`instance_id = $me`) does **not**. A generic plan is built for the average
  holder, and where one instance holds most rows it reads that instance's holdings. Under `force_generic_plan`, beside
  a peer holding 20,000 rows, the outbox holder probe read about 5,000 buffers (a sequential scan) and the perspective
  one 3,637. The lane probe, the own-lease renewal guard, the store-pass guard, the outbox re-offer and
  `_wh_claim_holds_work` are such statements, and each is planned per call, for the caller's own id.
- **Key reads** plan cheaply, so keeping their plans saves nothing either: the caller's registration row and the
  watermark stamp, about 300 nested plans per 20 claims, measured 22.8 to 25.4 ms per claim kept against 23.0 to
  23.8 ms planned, within the noise.

So the planning share of a claim is addressed by running fewer statements per claim (the
[short-circuit and guards](#claimable-candidates) above), not by keeping more plans.

| Choice | Why | Verified |
|---|---|---|
| Holder reads are planned per call. | A kept plan for `instance_id = $1` reads a peer's holdings where one instance holds most rows. The test holds every holder read of a claim, beside a peer holding 20,000 rows per queue, to at most 60 buffers. | {verified: ClaimHolderReadPlansSqlTests.BesideAPeerHoldingMostRows_EveryHolderReadOfAClaim_ReadsOnlyTheCallersEntriesAsync} |
| The candidate filter keeps its plans. | Its reads are bounded index ranges over unowned or lapsed rows, the same plan over an empty and a deep table. A steady poll plans each of its probes once. | {verified: ClaimPlanCacheTests.ASteadyPoll_PlansItsProbesOnce_AndReadsNoBacklogAsync, ClaimableCandidatesSqlTests.TheFilter_KeepsItsPlans_AndWritesNothingAsync} |
| Key reads stay planned per call. | Their planning measured within the noise of a claim's; moving them would add helpers for nothing. | {verified: ClaimPlanCacheTests.TheProbes_KeepTheirPlans_AndEverythingElsePlansPerCallAsync} |

The kept plans live in each backend that runs the poll, which is part of what a backend costs
([backend memory](../../operations/infrastructure/backend-memory#what-a-backend-costs)). A pooled connection that the
driver resets with `DISCARD ALL` rebuilds them on its next use; a connection behind a transaction-mode pooler, with
[`TransactionPooler=true`](../../operations/configuration/configuration-reference#transaction-mode-poolers), is not
reset and keeps them. Nothing to configure.

## Outbox streams move in runs
{verified: OutboxStreamRunSqlTests.ClaimWork_OneLongStream_DrainsInRunsNotRowsAsync, OutboxStreamRunSqlTests.ProcessOutboxFailures_MidRun_ReleasesTheRestOfTheRunToBeRetriedInOrderAsync, ClaimWorkerAcquisitionBoundsTests.FullOutboxAcquisition_ClaimsAgainWithoutSpacingAsync, OutboxDrainWorkerStreamRunTests.ALongStream_IsContinuedFromItsCursorWithoutAClaimCycleAsync}

Measured on a deployed service, an outbox backlog of a few dozen streams of several hundred rows each drained at
about one row per stream per claim cycle, and a cycle took about two seconds: 7 to 14 minutes while
the database and the broker were idle. The drain rate tracked how many streams still had rows, never
the backlog size or the claim settings, so a backlog's drain time was its longest stream times the
cycle. The same volume spread over many short streams drained quickly, which is why a bulk import
never showed it. Three things combined:

- **The stream window was the outbox's row cap.** The window starts at `MinStreamsPerBatch` (25) and
  grows only on inbox evidence, and the outbox acquisition leased the oldest rows up to it. The oldest
  25 rows of an interleaved backlog are one row on each of 25 streams.
- **Each run waited for the next claim.** A stream moved once per claim cycle, however quickly its
  rows published.
- **A full claim spaced out like a re-offer.** The continuing streams came back with the same stream
  ids, which the loop reads as a re-offer, so it napped before claiming again.

What the claim and the drain do now:

1. **A claim leases a run of each stream.** The oldest claimable rows still choose which streams move
   (at most the stream window of them); each chosen stream then leases up to `OutboxRunLength` of its
   next consecutive rows, as an even share of `MaxOutboxRowsPerBatch` when the chosen streams cannot
   all have a full run, or as many rows as the stream has among the oldest claimable ones when that is
   more. A run is a prefix: it stops at the first row it may not take (another
   instance's live lease, a retry deferred into the future) and at a row another session holds
   locked, so a stream is never leased with a gap
   ([a stream moves from its first row](#a-stream-moves-from-its-first-row)). Ordering holds because one
   instance holds the stream's lease for the whole run and the drain publishes a stream's rows in order.
2. **The drain continues a stream from its lease.** After a drain cycle publishes a stream's rows
   without a failure, `IWorkCoordinator.ContinueOutboxStreamsAsync` leases that stream's next page
   (`OutboxDrainWorkerOptions.MaxPerStream`) under the lease it already holds and returns only the
   rows after the last one published, by emission position (`OutboxStreamCursor.LastPublishedPosition`,
   [#2551](https://github.com/whizbang-lib/whizbang/issues/2551)), so a row whose completion has not landed is never
   published twice. Up to `MaxContinuationRounds` rounds run per drain cycle; past that the claim cycle carries
   the stream on, so a few long streams cannot hold the drain while other streams wait.
3. **A failure stops its stream.** When a row fails to publish, nothing behind it on its stream is
   published in that cycle, the stream is not continued, and `process_outbox_failures` releases the
   rest of the run (rows of the same stream after the failed one, still leased to the same holder)
   with the attempt their claim charged refunded. The failed row is deferred into the future, and the
   acquisition's ordering rule (an earlier deferred row blocks the later ones) holds the rest behind
   it, so the stream is retried in order. Before this, the rest stayed leased and the next drain
   published it ahead of the retry.
4. **A full outbox acquisition claims again at once.** `MaxOutboxRowsPerBatch` is the outbox's own
   row bound. When an acquisition fills it, the loop skips the spacing nap and the poll wait and
   claims again as soon as the batch is handed off (`ClaimWorker.ImmediateReclaimCount`). A pure
   re-offer or an empty claim still spaces out exactly as before. The run of immediate claims is
   bounded by what the instance holds: once holdings are measured the bound is the headroom under
   `MaxOutstandingOutboxRows`, and at that ceiling it is zero, so the claim only re-offers. With
   nothing measuring holdings the loop keeps its cadence rather than lease without limit.

The claim still returns stream ids to the drain, now **one row per held stream** (its most urgent held
row): with runs, a batch of held rows let one stream's run fill it and hid every other held stream
from the drain.

Every new access path is priced by the batch, never the backlog. A run is one range scan per chosen
stream on `idx_outbox_stream_run` (`stream_id, created_at, message_id`, partial on pending unpublished
rows), whose key order is the run's order, so the `LIMIT` stops it inside the index; the continuation
and the failure release read the same way. That index replaced `idx_outbox_stream_unpublished` (same
predicate and leading key, so the store's emptiness probe is still one descent). Since migration 579 the run, the
continuation and the failure release walk a stream in its rows'
[emission position](../event-store/version-ordering#outbox-dispatch-order) instead, through
`idx_outbox_stream_emission` (`stream_id, emission_position`, with the same predicate), one range scan per stream as
before.

Measured on a container (`OutboxStreamRunDrainMeasurementTests`), one instance at a window of 25
draining 44 interleaved streams:

| Backlog | Claim cycles before | Claim cycles after | Statements before / after | At a 2 s cycle, before / after |
|---|---|---|---|---|
| 44 x 100 rows | 176 | 2 | 528 / 12 | ~6 min / ~4 s |
| 44 x 500 rows | 880 | 2 | 2,640 / 28 | ~29 min / ~5 s |

After the fix the first claim moves the 25 oldest streams and continuation carries each of them to
the end of its run inside the same drain cycle; the second claim does the same for the other 19.

### The claim locks its outbox rows in one sequence {#outbox-claim-lock-sequence}
{verified: OutboxStreamRunDeadlockSqlTests.ClaimWork_TakesItsOutboxHeadsAndRunsInOneCanonicalSequence_InStreamOrderAsync, OutboxStreamRunDeadlockSqlTests.ClaimOrphanedOutbox_AHeadAnotherTransactionHolds_LeavesNoneOfItsStreamsRowsLockedAsync, OutboxStreamRunDeadlockSqlTests.ConcurrentClaimsDrainsContinuationsCompletionsAndFailureReleases_NeverDeadlockAsync}

Every other writer of the outbox (the completion, the failure release, the lease renewal, a release) takes its rows
in one order, `(stream_id, created_at, message_id)`, and waits for a row it cannot have. The claim used to lock in two
passes with `SKIP LOCKED`: its heads in arrival order, then the runs behind them in whatever order its plan read them,
on the reasoning that a statement that never waits cannot be part of a deadlock. `SKIP LOCKED` can still wait in one
narrow engine race, and then the claim held a head while it waited on an earlier row a completion held, and the
completion waited on the head ([#2845](https://github.com/whizbang-lib/whizbang/issues/2845); see
[concurrent drains and a deadlock](failure-and-recovery.md#concurrent-drains-and-a-deadlock)).

Since migration 1340 the outbox acquisition (`claim_orphaned_outbox`) works in three steps:

1. **It reads its candidates.** The oldest claimable rows of its window, in arrival order, `OutboxHeadOverfetch` times
   the heads it may take. They are read, not locked.
2. **It takes their streams.** Oldest candidate first, each candidate's stream is taken by its token until the call
   has its heads ([below](#outbox-stream-tokens)). With ownership by map on, no token is taken and the oldest
   candidates are the heads.
3. **It locks in one sequence.** The streams it took are visited in `(stream_id, created_at, message_id)` order. For
   each, the first row it may lease (its gate) is locked, and only once the gate is held is the rest of what it may
   lease locked, sorted the same way. Since migration 1690 what it may lease of a stream is its run alone; a head
   chooses the stream and is never leased on its own ([below](#a-stream-moves-from-its-first-row)). A stream whose gate another session holds (a completion,
   a failure release, the drain's continuation) is skipped whole. The `UPDATE` that leases writes only rows the
   sequence locked.

A wait the engine imposes on such a statement is on a row that sorts after everything it holds, as an ordered waiting
statement's is, so it cannot close a cycle. And the gate-then-rest steps are why a skipped stream leaves nothing
behind: one sorted lock step could not hold back a stream's run once its first row was skipped, and those rows would
stay locked, never leased, until the claim committed, blocking every other session that wanted them. The drain's
continuation locks in the same sequence (see [per-stream drain](per-stream-drain.md#outbox-continuation-lock-order)).

```mermaid{caption="The outbox acquisition after migration 1340: candidates read oldest first, each stream settled by its token (none in map mode), then one lock sequence in stream order in which a stream whose first row is held elsewhere is skipped whole." tests=["OutboxStreamRunDeadlockSqlTests.ClaimWork_TakesItsOutboxHeadsAndRunsInOneCanonicalSequence_InStreamOrderAsync", "OutboxStreamRunDeadlockSqlTests.ClaimOrphanedOutbox_AStreamAnotherClaimHolds_IsReplacedByTheNextStreamWithinTheCallAsync", "OutboxStreamRunDeadlockSqlTests.ClaimOrphanedOutbox_AHeadAnotherTransactionHolds_LeavesNoneOfItsStreamsRowsLockedAsync", "OutboxStreamRunDeadlockSqlTests.ClaimOrphanedOutbox_InMapMode_TakesNoStreamTokensAsync"]}
flowchart TD
    A["Read candidates: the oldest claimable rows of the window, OutboxHeadOverfetch x heads, not locked"] --> B{"Ownership by map on?"}
    B -->|yes| H["Heads = the oldest candidates; no token"]
    B -->|no| C["Next candidate, oldest first"]
    C --> D{"Stream token won? (advisory try-lock, never waits)"}
    D -->|"no: a concurrent claim holds the stream"| C
    D -->|yes| E["Head taken"]
    E --> F{"Heads full, or candidates spent?"}
    F -->|no| C
    F -->|yes| L
    H --> L["Visit the taken streams in (stream_id, created_at, message_id) order"]
    L --> M{"Lock the stream's first row (SKIP LOCKED)"}
    M -->|"held elsewhere"| N["Skip the stream whole: none of its rows locked"]
    M -->|obtained| O["Lock the rest of its run, sorted the same way"]
    N --> P["Next stream"]
    O --> P
    P --> Q["UPDATE leases only the rows the sequence locked"]
```

### Overlapping claimers settle a stream by token {#outbox-stream-tokens}
{verified: OutboxStreamRunDeadlockSqlTests.ClaimOrphanedOutbox_AStreamAnotherClaimHolds_IsReplacedByTheNextStreamWithinTheCallAsync, OutboxStreamRunDeadlockSqlTests.ClaimOrphanedOutbox_InMapMode_TakesNoStreamTokensAsync, OutboxHeadOverfetchClaimSqlTests.ACoordinatorsClaim_PassesItsOutboxHeadOverfetchAsync}

Two claimers read the same window only with [ownership by map](#claims-in-map-mode) off, and only when their shares
overlap: an instance that sees no live peer ranks itself alone and claims every partition. A fleet meets that when
every heartbeat goes stale at once behind a pooler that hides the application name
([#1238](https://github.com/whizbang-lib/whizbang/issues/1238)). Overlapping claimers then choose the same oldest
streams, and with the lock sequence above, the one that lost a stream's first row would skip it and come back short.

So each claim settles a stream before it locks any row of it, with a **stream token**: a transaction-scoped advisory
try-lock (`pg_try_advisory_xact_lock`) on a 64-bit key hashed from `wh_outbox_claim:<schema>:<stream_id>`.

- **It never waits and writes nothing.** A lost token means a concurrent claim holds the stream, so the claim moves on
  at once to its next candidate and never touches that stream's rows. Tokens are only ever tried, so they are in no
  deadlock cycle; completions, failure releases, renewals, releases and continuations take none.
- **It is held only for a stream the claim took.** The tokens are tried oldest candidate first and stop at the last
  head taken, so a claim holds one token per stream it took and releases them all when its transaction ends.
- **It is safe under transaction pooling.** A transaction-scoped lock ends with the transaction, which keeps its
  server connection under pgbouncer's transaction pooling; a session-scoped lock would not be safe there.
- **A row with no stream needs no token.** Its own row lock settles it.
- **A key collision costs a stream, never correctness.** Two streams whose keys collide only make a claimer skip a
  stream it could have taken.

**No tokens in map mode.** With ownership by map on (the default) only a partition's owner claims its rows, so no two
claimers' windows overlap and a token would settle nothing. A claim may take a thousand heads, and each token is
an entry in the server's lock table until the claim commits, so taking them anyway would only fill it. In map mode the
claim reads its heads as before, with no extra candidates.

**How many candidates.** `OutboxHeadOverfetch` is how many candidates the claim reads for each head it may take, and so
how many streams there are to move on to. The read stays inside the window the acquisition already reads (eight times
its heads), so a value above 8 reads no more than 8.

| Key | Type | Default | Effect |
|---|---|---|---|
| `Whizbang:Workers:Claim:OutboxHeadOverfetch` (`ClaimWorkerOptions.OutboxHeadOverfetch`) | int | 3 | Candidate outbox heads a claim reads per head it may take, outside map mode. Below 1 is 1: the claim reads only its own heads, and one that loses a stream to a peer comes back short. Larger reads more candidates, within the 8x window. {verified: ClaimWorkerAcquisitionBoundsTests.Claim_CarriesTheConfiguredOutboxHeadOverfetchAsync, ClaimWorkerAcquisitionBoundsTests.Claim_OutboxHeadOverfetchBelowOne_IsOneAsync, OutboxHeadOverfetchClaimSqlTests.ACoordinatorsClaim_PassesItsOutboxHeadOverfetchAsync} |

```json{title="Outbox head overfetch" description="The candidate outbox heads a claim reads per head it may take, shown at its default of 3; it matters only with ownership by map off, where overlapping claimers settle each stream by token." category="Configuration" difficulty="ADVANCED" tags=["outbox", "claim", "stream-token", "overfetch", "configuration"] tests=["ClaimWorkerAcquisitionBoundsTests.Claim_CarriesTheConfiguredOutboxHeadOverfetchAsync", "OutboxHeadOverfetchClaimSqlTests.ACoordinatorsClaim_PassesItsOutboxHeadOverfetchAsync"]}
{
  "Whizbang": {
    "Workers": {
      "Claim": {
        "OutboxHeadOverfetch": 3
      }
    }
  }
}
```

The EF Core coordinator passes the option to `claim_work` (`p_outbox_head_overfetch`). The Dapper coordinator does not
pass it yet, so its claims read the schema's default of 3 whatever the option says.

**What it costs.** Nothing is written that was not before (tokens write nothing), and the statement count is unchanged.
Measured head to head by `OutboxClaimLockPassCostScenarioTests` (400 streams of 8 rows, claims of 25 heads with runs of
3), alternating the build before 1340 and the build with it on one shared server, whose load swings absolute numbers
two- to three-fold; medians of two sets, of five pairs and four:
{verified: OutboxClaimLockPassCostScenarioTests.OutboxClaim_LatencyAndDrainRate_ReportAsync}

| | Before 1340 (set 1 / set 2) | With 1340 (set 1 / set 2) |
|---|---|---|
| One claim, mean ms | 30.4 / 30.6 | 31.8 / 29.2 |
| One registered claimer, rows/s | 1,849 / 1,362 | 1,508 / 1,457 |
| Four claimers with no live peer, rows/s | 5,899 / 3,677 | 4,355 / 3,474 |
| Claims to drain, four claimers (set 1) | 63 to 64 | 81 to 87 |

One claim and one claimer are level within the noise. Four overlapping claimers drain at roughly 75 to 95% of the
earlier rate and need about a third more claims. A first cut of the fix with no tokens, which dropped a contended head
without replacing it, drained four overlapping claimers at about one claimer's rate; the tokens are what recovered it.
An overfetch of 8 does not close the remaining gap, so it is not a shortage of candidates: it is the round trips of
claims that come back short near the end of a drain, while the streams they would take are held by peers' tokens in
flight. In map mode none of this applies.

| Choice | Why | Verified |
|---|---|---|
| The claim takes its rows in the one order, rather than relying on `SKIP LOCKED` never to wait. | `SKIP LOCKED` can wait in an engine race; a statement in the one order can then wait only on a row that sorts after everything it holds, which closes no cycle. Accepting and retrying a rare deadlock would have weakened the claim's never-deadlock contract to "rarely". | {verified: OutboxStreamRunDeadlockSqlTests.ClaimWork_TakesItsOutboxHeadsAndRunsInOneCanonicalSequence_InStreamOrderAsync, OutboxStreamRunDeadlockSqlTests.ConcurrentClaims_WithNoInstanceEverRegistered_NeverDeadlockAsync} |
| A stream's first row is locked before the rest, not all rows in one sorted step. | One step cannot hold back a stream's run when its head is skipped, so the run would stay locked, unleased, until the claim committed. | {verified: OutboxStreamRunDeadlockSqlTests.ClaimOrphanedOutbox_AHeadAnotherTransactionHolds_LeavesNoneOfItsStreamsRowsLockedAsync} |
| Overlapping claimers settle streams by token, oldest first, rather than replacing a lost head from the rows near it. | A token keeps oldest-first with no bias by stream id and leaves the whole candidate set to move on to; it never waits and writes nothing. | {verified: OutboxStreamRunDeadlockSqlTests.ClaimOrphanedOutbox_AStreamAnotherClaimHolds_IsReplacedByTheNextStreamWithinTheCallAsync} |
| No token in map mode. | Only a partition's owner claims it, so there is nothing to settle, and a token per stream would only fill the lock table. | {verified: OutboxStreamRunDeadlockSqlTests.ClaimOrphanedOutbox_InMapMode_TakesNoStreamTokensAsync} |

## A stream moves from its first row {#a-stream-moves-from-its-first-row}
{verified: OutboxStreamPrefixClaimSqlTests.Claim_AStreamWhoseFirstRowAnotherSessionHolds_IsNotClaimedPastItAsync, OutboxStreamPrefixClaimSqlTests.Claim_AStreamWhoseFirstRowAnotherInstanceStillLeases_IsNotClaimedPastItAsync, OutboxStreamPrefixClaimSqlTests.Claim_ARowAnotherSessionHoldsBetweenTwoHeads_EndsTheStreamThereAsync, OutboxStreamPrefixClaimSqlTests.Claim_AHeldFirstRow_OnceReleased_TheStreamMovesFromIt_InOrderAsync, OutboxStreamPrefixClaimSqlTests.TwoClaimsInFlight_NeverLeaseARowTwice_AndNothingIsStrandedAsync}

A claim reads the oldest claimable outbox rows to choose which streams move. What it then leases of each stream is a
**prefix**: the stream's pending rows in [emission order](../event-store/version-ordering#outbox-dispatch-order),
starting at the first one this instance does not already have in flight and ending at the first one it cannot take. A
row is never leased because it is old; it is leased because everything before it in its stream is published, in flight
here, or leased by the same claim.

What stands in front of a row decides whether it can move:

| An earlier pending row of the stream | Does it hold the rows behind it? |
|---|---|
| Locked by another session (a completion, a failure release, another claim) | Yes, for this claim |
| Still leased by another instance, whether that instance is alive or not | Yes, until the lease lapses or is released |
| Waiting for its retry after a failure | Yes, until the retry goes out or the row is dead-lettered ([a message that can never be sent](per-stream-drain#a-message-that-can-never-be-sent-holds-its-stream)) |
| Already in flight in this instance | No: the rows behind it join its run |
| Scheduled for later and never failed | No: it is not part of its stream's order until it comes due ([scheduled messages](../event-store/version-ordering#scheduled-messages)) |
| Parked for good: an at-most-once occurrence whose publish failed | No: it will never be retried, so nothing waits for it |

Rows with no stream are independent, and each is claimed on its own.

The inbox and perspective claims lease by the same idea, with the differences [below](#inbox-and-perspective-claims).

An instance that stops beating keeps its leases until they lapse or are released. Until then, the streams whose first
pending row it holds wait. With [ownership by map](#claims-in-map-mode) off, the claim passes over them to the next
streams that can move, so they never take every place in a claim.
{verified: OutboxStreamPrefixClaimSqlTests.Claim_StreamsHeldByAVanishedInstance_DoNotKeepTheClaimFromTheStreamsBehindThemAsync, OutboxStreamPrefixClaimSqlTests.Claim_AVanishedInstancesLeaseBehindAFreeRow_HoldsBackOnlyWhatFollowsItAsync}

| Choice | Why | Verified |
|---|---|---|
| A claim leases a prefix, never an old row on its own. | Order across instances. If one instance could lease a stream's third row while another still held the second, the two would publish them in whichever order they got there ([#2995](https://github.com/whizbang-lib/whizbang/issues/2995), migration 1690). | {verified: OutboxStreamPrefixClaimSqlTests.Claim_ARunRowAnotherSessionHolds_EndsTheRunBeforeIt_AndTheRestIsTakenLaterInOrderAsync, OutboxStreamPrefixClaimSqlTests.Claim_InMapMode_AFirstRowUnderAnotherHoldersLapsedLease_GoesFirstAsync} |
| First means first emitted, not first to arrive. | Producers' clocks can disagree, so a stream's first row can carry a later arrival time than the row behind it. | {verified: OutboxStreamPrefixClaimSqlTests.Claim_AFirstRowThatArrivedLast_IsNotPassedWhileAnotherSessionHoldsItAsync} |
| A row parked for good holds back nothing. | Its retry never comes, so a stream waiting for it would wait forever. | {verified: OutboxDrainPrefixSqlTests.Claim_ARowParkedForever_HoldsBackNothingAsync} |
| Rows with no stream are each their own unit. | They have no order to keep, so one that is held blocks no other. | {verified: OutboxStreamPrefixClaimSqlTests.Claim_SingletonsAndTheEmptyStreamId_AreTakenEachOnItsOwn_AHeldOneBlocksNoOtherAsync} |

The drains keep the same rule: [a stream is published only as a prefix](per-stream-drain#a-stream-is-published-only-as-a-prefix)
from the outbox, and [dispatched only as a prefix](per-stream-drain#an-inbox-stream-is-dispatched-only-as-a-prefix) from
the inbox.

### Inbox and perspective claims {#inbox-and-perspective-claims}

**The inbox claim** follows the same table (migration 1711,
[#3325](https://github.com/whizbang-lib/whizbang/issues/3325)), for a stream's commands and for its events separately: a
command never waits for an event of its stream, nor an event for a command. A failed message that waits for its retry
holds the later messages of its kind on its stream that are not leased yet, until it succeeds or is dead-lettered. A
stream that cannot move takes no place in the batch, so streams waiting for a retry never keep a claim from the ones that
can go. Rows that are already leased when an earlier one fails are held back too, by the drain's fetch:
[an inbox stream is dispatched only as a prefix](per-stream-drain#an-inbox-stream-is-dispatched-only-as-a-prefix).
{verified: InboxStreamPrefixClaimSqlTests.TwoInstances_WhileOneHoldsAStreamsFirstRow_TheOtherIsGivenNothingBehindItAsync, InboxStreamPrefixClaimSqlTests.Claim_ARetryOnItsWay_HoldsTheRowsAfterItAsync, InboxStreamPrefixClaimSqlTests.Claim_ACommandAndAnEventOfOneStream_NeverWaitForEachOtherAsync, InboxStreamPrefixClaimSqlTests.Claim_RowsTheInstanceAlreadyHasInFlight_AreNoGap_AndTheStreamGoesOnBehindThemAsync, InboxStreamPrefixClaimSqlTests.Claim_ARowParkedForGood_AndARowMerelyScheduledForLater_HoldBackNothingAsync, InboxStreamPrefixClaimSqlTests.Claim_StreamsThatCannotMove_DoNotKeepTheClaimFromTheStreamsBehindThemAsync, InboxStreamPrefixClaimSqlTests.Claim_CommandsThatCannotMove_LeaveTheBatchToTheEventsAsync}

**The perspective claim** leases a prefix for each stream and perspective (migration 1712). It is stricter in two ways: an
earlier event under any live lease holds the events behind it, this instance's own included, and so does one merely
scheduled for later. An event parked for good holds back nothing. A stream's other perspectives are unaffected.
{verified: PerspectiveWorkCanonicalLockOrderSqlTests.TwoInstances_WhileOneHoldsAPairsFirstEvent_TheOtherIsLeasedNothingBehindItAsync, PerspectiveWorkCanonicalLockOrderSqlTests.Claim_AHeldEventOfOnePerspective_DoesNotStopTheStreamsOtherPerspectiveAsync, PerspectiveClaimStreamOrderSqlTests.AnEventBehindALeasedEarlierVersion_IsNotClaimed_ThoughItsIdSortsFirstAsync, PerspectiveClaimStreamOrderSqlTests.ARowParkedForGood_HoldsBackNothing_AndARetryOnItsWayHoldsItsStreamAsync, SequencingByEventCategoryTests.AStreamsWork_WaitsBehindItsHeadRow_WhileThatRowIsScheduledForLater_LockInAsync}

## The command lane
{verified: BoundedAcquisitionRewriteSqlTests.ClaimOrphanedInbox_PicksAPendingCommandBeforeAnyEventWhateverTheBacklogAsync, BoundedAcquisitionRewriteSqlTests.ClaimWork_ReemitsCommandsAheadOfEventsAsync}

A command (`is_event = FALSE`) is a request someone is waiting on; an event is a fact nobody is. The claim used to serve the inbox in arrival order with no distinction between the two, so an interactive command that arrived behind a bulk fan-in of events waited for the whole fan-in to drain. Commands now form a **lane** that is picked before any event, in both halves of the claim:

- **Acquisition.** `claim_orphaned_inbox` ranks pending commands first, in per-stream arrival order, backed by a covering partial index over pending command rows (`idx_inbox_pending_commands`: `processed_at IS NULL AND is_event = FALSE`), and only then lets events fill the rest of the batch. Pending commands are few, so ranking the lane alone is cheap.
- **Re-emission.** `claim_work` orders the inbox streams the instance holds with `CASE WHEN is_event THEN 1 ELSE 0 END` ahead of the existing breadth-first class ordering, so a stream holding a command is handed to the drainer before streams holding only events, every cycle.

Ordering *within* a class is unchanged and per-stream FIFO is preserved: a command still waits behind the earlier commands of its own stream ([inbox and perspective claims](#inbox-and-perspective-claims)).

## Fresh and re-taken work each get a share {#fresh-and-re-taken-work}
{verified: HeldSetFairShareClaimSqlTests.BothBusy_FreshCommandsRankingFirst_ReTakenEventsStillGetTheirMinimumAsync, HeldSetFairShareClaimSqlTests.BothBusy_OlderReTakenEventsInTheSameLane_FreshEventsStillGetTheirMinimumAsync, HeldSetFairShareClaimSqlTests.ReTakenWorkIdle_FreshWorkTakesTheWholeBoundAsync, HeldSetFairShareClaimSqlTests.FreshWorkIdle_ReTakenWorkTakesTheWholeBoundAsync, HeldSetFairShareClaimSqlTests.TheMinimumShare_IsTheCallersAsync, HeldSetFairShareClaimSqlTests.AClaimOfTheShapeAnOlderBuildSends_StillResolves_AndIsSharedByTheDefaultAsync, HeldSetStarvationVolumeSqlTests.AHeldSetThatOutrunsItsLeases_AndFreshCommandsArrivingBesideIt_NeitherStarvesTheOtherAsync}

The lanes above give the inbox acquisition an **order**: interactive streams, then commands, then standard events, then background, each in arrival order. An order is not a share. When a set of rows outran its lease (a handler slower than the lease, thousands of rows deep) the two kinds of work starved each other:

- while interactive commands kept arriving they took every row of every claim, so the rows whose lease had lapsed were taken again only when no command was waiting;
- inside one lane, a set of older re-taken events took every row ahead of fresh events, because arrival order puts them first;
- and the [renewal of the instance's own lapsed leases](#an-owner-renews-the-leases-it-let-run-out) renewed every one it found in a window eight bounds deep, so the lapsed set was leased again eight bounds a poll whatever the bound said. The [outstanding budget](/v1.0.0/operations/workers/claim-backpressure) filled with it and every later claim's bound fell to one row.

Each claim's row bound is now shared between two classes, told apart by the window the acquisition read the row through, so nothing more is read:

- **fresh work**: an unowned row;
- **re-taken work**: a row under a lease that lapsed.

While both classes have rows, each is guaranteed its minimum share of the bound, `ceil(MinimumWorkShare × bound)` rows, taken in the lane order above. The rest of the bound goes in the lane order as before. A class with no rows leaves its share to the other, so with one class present the claim takes exactly what it took before. A stream is re-taken work when any row of it the claim considers is, so a stream's rows are never split across the two classes; its earlier rows still go with it ([a held-back stream is claimed whole](#a-held-back-stream-is-claimed-whole)). The background lane keeps its floor of every batch.

```mermaid{caption="The claim's row bound shared between fresh and re-taken work: each class gets at least its share while both have rows, and a class with none leaves its share to the other." tests=["HeldSetFairShareClaimSqlTests.BothBusy_FreshCommandsRankingFirst_ReTakenEventsStillGetTheirMinimumAsync", "HeldSetFairShareClaimSqlTests.ReTakenWorkIdle_FreshWorkTakesTheWholeBoundAsync", "HeldSetFairShareClaimSqlTests.FreshWorkIdle_ReTakenWorkTakesTheWholeBoundAsync"]}
flowchart LR
  B["the claim's row bound"] --> F["fresh work: at least its share"]
  B --> R["re-taken work: at least its share"]
  B --> L["the rest: lane order"]
  F -. "no re-taken rows" .-> W["fresh work takes the whole bound"]
  R -. "no fresh rows" .-> X["re-taken work takes the whole bound"]
```

The share is `Whizbang:Workers:Claim:MinimumWorkShare` (above 0, at most 0.5, default 0.25), checked at host start. The claim carries it to the store as `p_minimum_share` (migration 1232); a store call that passes none is shared by the same default, so an older instance claiming beside a newer one during a rolling deploy is shared the same way, and both take rows under the same row locks. The same share divides the [inbox dispatch](inbox-dispatch.md#fresh-and-re-taken-work) consumers.

While the claim acquires inbox rows, the renewal of the instance's own lapsed leases renews at most what the bound has left after the acquisition, oldest lease first, still without an attempt. The acquisition already takes those rows as re-taken work within its share, so a claim leases at most its bound, whichever path took the rows; the rest wait for the next poll. While the claim does not acquire (its [working set is at its byte budget](#inbox-acquisition-pauses-while-the-working-set-is-full)) the renewal keeps the leases of rows the instance already holds and keeps its window, as before. A store call that asks for no share (`p_minimum_share` NULL or zero) claims exactly as it did before 1232.

The share writes nothing, and the renewal writes at most a bound a poll where it wrote up to eight. Nothing more is read from the table: each lane carries its rows' stream and class into the pick, while the window holds both classes the head-mode event lanes sort rows the window already holds, and the pick ranks its candidates once more. Measured against the definition it replaced (`HeldSetFairShareCostScenarioTests`, sixty thousand pending rows, median of five warm calls taken alternately) on a quiet build host, every build slot reserved, its 1-minute load 1.1 when the measurement started, 1.6 at its peak and 1.4 after:

| Window holds | Bound | Blocks before | Blocks after | Time before | Time after |
|---|---|---|---|---|---|
| both classes | 100 | 6,714 | 6,728 | 52.9 ms | 59.9 ms |
| both classes | 1,000 | 45,248 | 44,831 | 156.1 ms | 206.7 ms |
| fresh work only | 100 | 5,161 | 5,146 | 34.7 ms | 40.9 ms |
| fresh work only | 1,000 | 43,386 | 43,418 | 127.8 ms | 152.7 ms |

The cost is CPU, not reads: blocks are level in every case. Most of it is in the two-class case at a large bound, the case the share exists for. Two cheaper orderings were measured the same way and kept nothing: running each lane's stream tests only on as many heads as each class's reserve needs, and taking each class's heads with its own bounded sort. So the time is not in those tests or in that sort.

The outstanding budget counts only live leases: a row whose lease lapsed is no longer held by anyone, so it never closes the budget against the claims that would take it again ([lease-aware budget](/v1.0.0/operations/workers/claim-backpressure#lease-aware-budget)).

## Claim latency feeds the adaptive window
{verified: AdaptiveClaimWindowLatencyTests.ObserveLatency_AClaimFarSlowerThanTheLearnedNorm_HalvesTheWindowAsync, AdaptiveClaimWindowLatencyTests.ObserveLatency_NormalClaims_LeaveTheWindowAloneAsync, AdaptiveClaimWindowLatencyTests.ObserveLatency_BeforeANormExists_DoesNotReactAsync, AdaptiveClaimWindowLatencyTests.ObserveLatency_SlowButStillFast_DoesNotReactAsync, AdaptiveClaimWindowLatencyTests.ObserveLatency_NeverBelowTheFloorAsync}

The churn signal tells the adaptive claim window whether a batch was too big to **drain**. It says nothing about whether the batch was too big to **acquire**. Acquisition cost grows with the pending backlog, and a loop that keeps asking for the same width while each claim takes seconds spends its time in the claim instead of in the drain. The claim's own duration is now a second input, `AdaptiveClaimWindow.ObserveLatency(elapsed)`, judged against a norm the window learns from the claims themselves. There is no operator knob, because the right number depends on the database, the batch and the backlog, none of which an operator can see from a configuration file.

| Rule | Value |
|---|---|
| Warm-up before the norm is trusted | 3 samples (a cold first claim is not a signal) |
| Norm | exponential moving average, newest sample weighted 0.2 |
| "Slow" | at least 250 ms **and** more than 4 x the norm |
| Response to a slow claim | halve the window, never below the floor; the slow sample is clamped to 4 x the norm before it enters the average, so one outlier does not double the norm and hide the next slow claim |
| Response to a normal claim | refine the norm only |

Latency never **grows** the window. Fast claims are the normal case, and growth stays with the churn signal, which knows whether the batch drained. When the window narrows on latency, the worker logs the before and after widths and the claim's duration.

## Work stealing after two empty own-residue claims {#stealing}
{verified: BoundedAcquisitionRewriteSqlTests.ClaimOrphanedInbox_IdleRank_TakesAnotherResiduesRowsOnlyWhenStealingIsAllowedAsync, ClaimWorkerAcquisitionBoundsTests.Claim_StealsOnlyAfterTwoConsecutiveEmptyInboxClaimsAsync, ClaimWorkerAcquisitionBoundsTests.Claim_StopsStealingOnceOwnWorkReturnsAsync}

Unowned rows are assigned to instances by share: the partitions the published map gives each member, or the residue
`partition_number % active_instance_count = rank` when no map is presented. When one rank's instance is alive but not progressing, its residue of the unowned backlog has no eligible acquirer while a healthy instance sits idle beside it. `p_allow_steal` (from `ClaimWorkRequest.AllowSteal`) lets an instance whose own residue is empty take unowned rows of **any** residue.

Stealing is a last resort, never a first move. The worker sets `AllowSteal` only after its own inbox claims have come back empty **twice running** (`STEAL_AFTER_EMPTY_CLAIMS = 2`) and clears it the moment its own work returns, so under normal load the residues stay disjoint and ownership stays stable. The store enforces the rule that matters for safety: stealing applies to **unowned** rows only, and never to a stream another live instance is mid-drain on. A stream in which another instance holds a live row lease is skipped whatever the flag says, because taking its next row would interleave one stream across two instances and break per-stream order. The check is a row-level probe on the steal path only, so the normal path pays nothing for it. {verified: BoundedAcquisitionRewriteSqlTests.ClaimOrphanedInbox_Steal_SkipsAStreamAnotherInstanceIsMidDrainAsync}

With [ownership by map](partition-assignment.md#ownership-by-map) on, the inbox never steals: `AllowSteal` changes
nothing, and a claim never takes a partition this instance does not own.
{verified: OwnershipByMapClaimSqlTests.Inbox_StealingNeverTakesAPartitionThisInstanceDoesNotOwnAsync}

Permission is decided per cycle: the rows a stealer leaves behind in a stream still belong to their residue, and the stealer takes more only while its own residue keeps coming back empty. {verified: BoundedAcquisitionRewriteSqlTests.ClaimOrphanedInbox_IdleRank_TakesAnotherResiduesRowsOnlyWhenStealingIsAllowedAsync}

The worker logs `ClaimWorker took unowned work from other residues after its own came back empty: {Rows} inbox rows`
(EventId 15) only when stealing could have happened and did: stealing was allowed, the claim ran in legacy mode (it
carries no partition epochs), and its acquisition leased rows (`whizbang.inbox_acquired=N` with `N` above zero, read
as `WorkBatch.InboxRowsAcquired`). Before, it logged whenever a claim with stealing allowed returned inbox streams,
which counted streams merely re-offered: about 47,000 such lines in six hours on a development fleet whose services all
ran in map mode, where nothing is ever stolen. A store that does not report the count logs nothing.
{verified: ClaimWorkerStealLogTests.WithStealingAllowed_AClaimThatLeasedRows_LogsTheRowsItLeasedAsync, ClaimWorkerStealLogTests.WithStealingAllowed_AClaimThatOnlyReOffered_LogsNothingAsync, ClaimWorkerStealLogTests.WithStealingAllowed_AClaimThatSaysItLeasedNoRows_LogsNothingAsync, ClaimWorkerStealLogTests.InMapMode_AClaimThatLeasedRows_LogsNothingAsync, ClaimWorkerStealLogTests.WithoutStealingAllowed_AClaimThatLeasedRows_LogsNothingAsync}

A claim that skipped inbox acquisition (`AcquireInbox = false`, below) did not look in this instance's residue, so coming back empty proves nothing about it: it neither counts towards the two empty claims nor resets them. {verified: ClaimWorkerAcquisitionBoundsTests.WorkingSetFull_ClaimsLeaseNoNewInboxRows_UntilItDrainsAsync}

## Inbox acquisition pauses while the working set is full {#inbox-acquisition-pauses-while-the-working-set-is-full}

`ClaimWorkRequest.AcquireInbox` (default `true`) says whether the claim leases new inbox rows this cycle. The claim worker passes `false` while the inbox drain has turned rows away for its working-set byte budget and the working set has not yet drained to where the smallest of them fits (`IInboxChannelWriter.InboxAcquisitionDeferred`). `claim_work` then skips the inbox acquisition (`p_acquire_inbox = FALSE`, migration 390). It still re-offers inbox work the instance holds, and the outbox, perspective and receptor acquisitions are unchanged. The removal that reaches the mark raises the inbox writer's new-work signal, so the next claim acquires again at once. See [working-set budget](per-stream-drain#working-set-budget). {verified: ClaimWorkerAcquisitionBoundsTests.WorkingSetFull_ClaimsLeaseNoNewInboxRows_UntilItDrainsAsync, ClaimWorkerAcquisitionBoundsTests.WorkingSetWithRoom_ClaimsLeaseInboxRowsAsBeforeAsync, ClaimInboxWorkingSetSqlTests.ClaimWork_WithoutInboxAcquisition_LeasesNoNewInboxRow_AndStillReOffersWhatItHoldsAsync, ClaimInboxWorkingSetSqlTests.ClaimWork_WithoutInboxAcquisition_StillAcquiresPerspectiveWorkAsync}

The worker logs `Inbox acquisition paused` (EventId 22) and `Inbox acquisition resumed` (EventId 23), once each way, with the held payload bytes.

## The outstanding budget reads inbox rows only; perspective has its own cap
{verified: ClaimWorkerAcquisitionBoundsTests.Budget_ReadsInboxRowsOnly_SoAPerspectiveBacklogCannotCloseInboxHeadroomAsync, ClaimWorkerAcquisitionBoundsTests.Claim_PausesPerspectiveAcquisitionWhileTheDrainBacklogIsAboveItsCapAsync, ClaimWorkerAcquisitionBoundsTests.Claim_LeavesPerspectiveAcquisitionAloneWhileTheDrainBacklogIsUnderItsCapAsync, BoundedAcquisitionRewriteSqlTests.ClaimWork_PerspectiveBoundOfZero_LeasesNoNewPerspectiveWorkButKeepsReemittingHeldWorkAsync}

`AdaptiveOutstandingBudget` is **on by default**. It bounds the total inbox rows this instance holds across claims (the claim window bounds only each individual claim), and two changes made it safe to leave on:

- **It reads inbox rows only.** The budget samples inbox completions, so its headroom is read against `OutstandingWork.InboxRows`, never against outbox or perspective rows. Folding the three together let a perspective backlog close the inbox headroom (the inbox starved behind work it could not affect) and, in the other direction, let a large inbox holding hide behind a drained perspective set.
- **Perspective acquisition has its own cap, `MaxPerspectiveDrainBacklog`** (default 2,000 stream ids; `0` disables). The perspective drain channel is unbounded by design (a bounded channel deadlocked the drain in an earlier design), so without a cap a bulk ingest queued every perspective stream it touched in process memory ahead of a fixed-parallelism drain. While the channel holds more stream ids than the cap, the claim passes `MaxPerspectiveStreams = 0` (`p_max_perspective_streams`), which leases **no new** perspective work this cycle. Re-emission of perspective work already held is unaffected, so the drain keeps moving while acquisition waits, and the cap lifts as soon as the channel drains below it. A channel that cannot report its count behaves as if there were no cap.

Inbox rows that [wait behind a failed row](per-stream-drain#an-inbox-stream-is-dispatched-only-as-a-prefix) are leased, so
they count against the budget. When they fill it, the claim goes on at one stream and one new row a poll, and since the
re-offer passes over the waiting streams, that work reaches the drain.
{verified: InboxWaitingStreamsDoNotCrowdTheReOfferTests.WaitingRowsThatFillTheOutstandingBudget_StopNeitherLeasedNorNewWorkAsync}

The budget's headroom is also what becomes `MaxAcquireRows` while the budget governs (above), so a collapse of the budget bounds rows, not streams, and can no longer turn into one row per cycle.

## A stuck instance releases what it has not started {#releasing-unstarted-work}
{verified: ClaimWorkerAcquisitionBoundsTests.RepeatedReoffer_WithIdleConsumers_ReleasesWhatNoDrainHasStarted_OncePerStreakAsync, ClaimWorkerAcquisitionBoundsTests.RepeatedReoffer_DoesNotReleaseBeforeTheConsumersWereIdleForTheIdleTimeAsync, ClaimWorkerAcquisitionBoundsTests.ARepeatStreak_WithNoTimePassing_ReleasesNothingAsync, ClaimWorkerAcquisitionBoundsTests.RepeatedReoffer_ABusyPerspectiveConsumer_ReleasesOnlyTheInboxAsync, ClaimWorkerAcquisitionBoundsTests.RepeatedReoffer_ARowInTheInboxWorkingSet_KeepsTheInboxConsumerBusyAsync, ClaimWorkerAcquisitionBoundsTests.ABusyInboxConsumer_KeepsTheStreamsItHasNotReachedAsync, ClaimWorkerAcquisitionBoundsTests.AnIdleConsumer_PastTheIdleTime_ReleasesOnce_InLegacyModeAsync, ClaimWorkerAcquisitionBoundsTests.InMapMode_ARepeatStreakWithIdleConsumers_NeverReleasesAsync, ClaimWorkerAcquisitionBoundsTests.ProductiveClaim_ResetsTheReleaseStreak_SoALaterStuckRunReleasesAgainAsync, ClaimWorkerAcquisitionBoundsTests.RepeatedReoffer_StoreWithoutTheRelease_KeepsClaimingAsync, BoundedAcquisitionRewriteSqlTests.ReleaseUnstartedLeases_ReturnsOnlyTheNamedStreamsRefundsTheAttemptAndOpensThemToSiblingsAsync, BoundedAcquisitionRewriteSqlTests.ReleaseUnstartedLeases_NeverTouchesAnotherInstancesLeasesAsync}

Siblings cannot take work from a heartbeating instance; that is what [liveness](/v1.0.0/fundamentals/workers/instance-liveness) protects. The other side of that rule is a livelock: an instance whose consumers are stuck holds leased rows that nothing drains, and from outside it is indistinguishable from an idle service (modest CPU, no errors, no restarts) while the backlog it holds cannot move. The instance itself has to let go of what it is not working on.

`ClaimCycleReport` tracks **re-offers**: a claim that returns exactly the previous claim's work set is not progress.
To avoid re-reading streams already draining on this instance, `ClaimWorker` passes the streams currently in flight (outbox, inbox, and perspective) so `claim_work` excludes them from re-offer while still claiming idle leased work. A drain's in-flight marker lapses once the drain has neither refreshed nor cleared it for `Whizbang:Workers:Claim:InFlightDrainMaxAgeSeconds` (default 120), so a hung drain holds its stream out of the re-offer at most that long ([in-flight markers](per-stream-drain.md#in-flight-markers)), and the walk passes over a stream in flight [in one probe](#a-stream-in-flight-is-passed-over-in-one-probe). When a genuinely stalled streak repeats anyway, `ClaimCycleReport` emits EventId 94 naming sample repeating stream ids per store, oldest repeat age, and active perspectives.
{verified: ClaimWorkerInFlightReofferTests.LongRunningPerspectiveDrain_PassesInFlightPerspectiveStream_AndPreventsRepeatCyclesAsync, ClaimInFlightReofferSqlTests.LeasedPerspectiveStreamInFlight_IsSkippedOnReoffer_WhileIdleHeldStreamIsReturnedAsync, ClaimCycleReportTests.ARepeatStreakWithDetails_NamesRepeatingStreamsKindsOldestAgeAndPerspectiveAsync}
The release waits for what a livelock looks like: the claim keeps re-offering the same set **while the consumers of a
kind sit idle**, for **30 seconds** (`ReleaseUnstartedAfterIdle`). Inbox consumers are idle while no inbox stream is
draining and the inbox working set holds no row; perspective consumers while no perspective stream is draining. Then
the worker calls `IWorkCoordinator.ReleaseUnstartedLeasesAsync(instanceId, inboxStreamIds, perspectiveStreamIds)` for
the idle kinds only, naming only the streams the drain channels report as **not in flight**. Streams a consumer is
actively processing are never named, and emission is untouched, so anything that *is* draining keeps flowing. One
release per streak; any productive claim resets the streak and the idle marks, so a later stuck run releases again. The
result, `UnstartedLeaseRelease(InboxReleased, PerspectiveReleased)`, is logged with the streak length and the stream
counts (EventId 17).

| Choice | Why | Verified |
|---|---|---|
| Measured in time, never in claims. | Claims are as frequent as the loop's wakes. Counted in claims (eight re-offers, before), the release fired on ordinary drain latency, a stream waiting its turn or being applied for half a second to a dozen seconds: about 100 releases in 22 minutes on a development fleet. Thirty seconds is well past that and a tenth of the default lease. | {verified: ClaimWorkerAcquisitionBoundsTests.ARepeatStreak_WithNoTimePassing_ReleasesNothingAsync, ClaimWorkerAcquisitionBoundsTests.RepeatedReoffer_DoesNotReleaseBeforeTheConsumersWereIdleForTheIdleTimeAsync} |
| Only while the consumers are idle. | A busy consumer means the held streams are queued behind its work, not stuck. | {verified: ClaimWorkerAcquisitionBoundsTests.ABusyInboxConsumer_KeepsTheStreamsItHasNotReachedAsync, ClaimWorkerAcquisitionBoundsTests.RepeatedReoffer_ARowInTheInboxWorkingSet_KeepsTheInboxConsumerBusyAsync} |
| Per kind. | An idle inbox consumer beside a busy perspective one releases the inbox streams only. | {verified: ClaimWorkerAcquisitionBoundsTests.RepeatedReoffer_ABusyPerspectiveConsumer_ReleasesOnlyTheInboxAsync} |
| Never with ownership by map. | Only a partition's owner may take its rows, and that is the releaser: the rows would come straight back and be charged again. A map-mode claim is recognized by the partition epochs it carries. | {verified: ClaimWorkerAcquisitionBoundsTests.InMapMode_ARepeatStreakWithIdleConsumers_NeverReleasesAsync} |

The store side is `release_unstarted_leases(p_instance_id, p_inbox_stream_ids, p_perspective_stream_ids)` (migration 145). For rows leased to the calling instance in the named streams and not yet processed it refunds the optimistic attempt the claim charged (`attempts = GREATEST(attempts - 1, 0)`, since the rows never reached a receptor), clears `instance_id` and `lease_expiry`, and clears the stored owner of those streams in `wh_active_streams` (`assigned_instance_id` and `lease_expiry`, migration 559), as deregistration already does. A released stream then goes to the instance its partition is [assigned to](/v1.0.0/fundamentals/work-coordinator/partition-assignment), which may be the releaser itself. Before migration 559 the release kept the stored owner, so a released perspective stream went straight back to the instance that released it, because perspective acquisition lets the stored owner claim whatever its lease says. Nothing takes perspective work out of turn: the release never hands a stream to an instance its partition is not assigned to.
{verified: ReleasedStreamFollowsItsAssignmentSqlTests.AReleasedPerspectiveStream_IsClaimedNextByTheLiveInstanceItsPartitionIsAssignedToAsync, ReleasedStreamFollowsItsAssignmentSqlTests.AReleasedPerspectiveStreamWhosePartitionIsAssignedToTheReleaser_ComesBackToItAsync, ReleasedStreamFollowsItsAssignmentSqlTests.AReleaseLeavesAStreamItDoesNotNameWithItsOwnerAsync}

Two invariants:

- **The instance calls it on itself.** Nothing is ever taken from a heartbeating instance by anyone else; the function only touches rows whose `instance_id` is the caller's, so a sibling's leases are never affected.
- **A store without the function is not an error.** The default `IWorkCoordinator` implementation throws `NotImplementedException`; the worker logs that the rows stay leased to this instance until they lapse (the previous behavior) and keeps claiming. Both shipped drivers, EF Core and Dapper, implement it; on a halt the [run-control path](#release-on-halt) logs the failure of a store without it and the halt goes on.

## An instance with no transport {#an-instance-with-no-transport}
{verified: TransportlessClaimSqlTests.Claim_AnInstanceWithNoTransport_LeasesOnlyTheRowsWithNoDestination_AndChargesNoOtherAsync, TransportlessClaimSqlTests.Claim_AnInstanceWithNoTransport_PassesTheRowsOfAStreamThatNeedATransport_InOrderAsync, TransportlessClaimSqlTests.Claim_AnInstanceWithNoTransport_IsNotHeldBehindARetryOrAVanishedPeersLeaseThatNeedsATransportAsync, TransportlessClaimSqlTests.Claim_AnInstanceWithATransport_ClaimsExactlyAsACallerThatSaysNothingAsync, TransportlessClaimSqlTests.ClaimWork_FromAnInstanceWithNoTransport_OffersOnlyTheStreamsItCanDeliver_AndChargesNoOtherRowAsync, TransportlessClaimSqlTests.TwoInstances_OneWithNoTransport_TheRowThatNeedsOneIsClaimedOnlyByTheOther_AndTheOccurrenceByEitherAsync, TransportlessClaimSqlTests.TwoInstances_ARowThatNeedsATransport_OnAPartitionTheInstanceWithNoneOwns_IsTakenByTheOtherOnceItOwnsThePartitionAsync, ClaimWorkerAcquisitionBoundsTests.Claim_SaysWhetherTheInstanceHasATransport_FromItsPublishStrategyAsync, ClaimWorkRequestTests.HasTransport_DefaultsToTrue_SoACallerThatSaysNothingClaimsEveryRowAsync}

A service's instances are not always alike: a worker-only process, or a host that registers no transport package, runs
beside instances that publish. An instance with no transport can deliver an outbox row that has no destination, and
can never send one that has. Every claim therefore says whether its instance has a transport
(`ClaimWorkRequest.HasTransport`, `p_has_transport` in SQL), and the claim of an instance with none takes only what
that instance can deliver ([#3426](https://github.com/whizbang-lib/whizbang/issues/3426), migration 1840).

The claim worker reads the fact once, when it is built, from the host's publish strategy
(`IMessagePublishStrategy.IsConfigured`). The framework registers a strategy on every host; the one a host with no
transport gets reports itself unconfigured. The strategy is a required constructor parameter of `ClaimWorker`, so a
worker is never built without the fact: code that constructs one by hand passes the host's strategy, and a null is
refused.

| Work | Claimed by an instance with no transport? |
|---|---|
| An outbox row with no destination: a schedule occurrence, an event stored for the event store only, a locally routed message | Yes. The instance delivers it itself (see [per-stream drain](per-stream-drain.md#an-instance-with-no-transport)) |
| An outbox row that has a destination | No. It is not read into the claim's window, is no row of a stream's walk, and is no retry or vanished peer's lease to wait behind. It stays unleased, and its attempts are untouched |
| Inbox and perspective work | Yes, as on any instance. The fact is handed to the outbox acquisition only |

Three things follow:

- **Nothing is charged.** Before this, such an instance leased destination-bound rows it could not send. An instance
  that could send them could not take them while the lease lived, and every claim counted an attempt against the
  message, moving it toward its dead-letter threshold without one publish having been tried.
- **The stream goes on.** The rows behind a destination-bound row on its stream are the stream's next rows for this
  instance, so a schedule occurrence that follows one is still claimed and delivered. Order between the rows of one
  stream that this instance delivers and the rows of that stream another instance sends is therefore not kept: the
  first pass the second.
- **Ownership does not change.** A destination-bound row on a partition, or on a stream, that an instance with no
  transport owns is taken by an instance that has one once that instance comes to own it: the partition map moves, the
  stream's lease lapses, or the owner stops. Until then the row waits, unleased and uncharged.

**The accepted limit.** The claim decides who may lease a row, not who should own its partition. In a fleet where no
instance has a transport, nothing ever takes a destination-bound row: it waits in the outbox, not failed and not
dead-lettered, until an instance with a transport joins. The same is true, for as long as it lasts, of a row on a
partition that only instances with no transport own.

**Cost.** For an instance with a transport the claim is unchanged: no write, statement or round trip is added, only
one bound parameter, and the plan is the one it had. For an instance with none, each window and each walk reads the
destination of the rows it visits and passes over the ones that need a transport, so its poll is priced by how many
such rows stand ahead of what it can take.

**A custom coordinator.** `ClaimWorkRequest.HasTransport` defaults to `true`, which claims every row as every caller
did before the fact existed. A coordinator that does not read it behaves as before, and the outbox drain's own check
is then what leaves a destination-bound row alone.

**What an operator sees.** At startup the outbox drain of such an instance logs one Warning (EventId 4, category
`Whizbang.Core.Workers.OutboxDrainWorker`) saying that no transport is registered and what is still delivered. The
destination-bound rows are visible in the outbox as pending rows that nobody holds:

```sql{title="Outbox rows waiting for an instance with a transport" description="Lists pending outbox rows that have a destination and no lease, with their attempts, which an instance with no transport leaves untouched" category="Operations" difficulty="INTERMEDIATE" tags=["Outbox", "SQL", "Operations", "Transport"]}
SELECT stream_id, message_id, destination, attempts, created_at
FROM wh_outbox
WHERE processed_at IS NULL
  AND destination IS NOT NULL AND destination <> ''
  AND (instance_id IS NULL OR lease_expiry < now())
ORDER BY created_at;
```

Rows listed here on a healthy fleet are in transit to an instance that publishes. Rows that stay listed, with
`attempts` not rising, mean no instance with a transport owns their partition.

## Recovery {#recovery}
{verified: HolderReleaseSqlTests.EveryWholeHolderRelease_GoesThroughTheOneReleaseFunction_AndWritesNoLeaseOfItsOwnAsync, ClaimMapModeExpiredLeaseSqlTests.WhileTheSweepRuns_AnotherHoldersLapsedLease_IsLeftToIt_AndOpensNoGuardAsync, ClaimMapModeExpiredLeaseSqlTests.WhileTheSweepRuns_TheClaimersOwnLapsedLease_IsStillTaken_ChargedAndStampedAsync, ClaimMapModeExpiredLeaseSqlTests.WithoutAFreshSweep_AnotherHoldersLapsedLease_IsReclaimedPerPoll_AsBeforeAsync, ClaimMapModeExpiredLeaseSqlTests.InTheLegacyMode_AnotherHoldersLapsedLease_IsReclaimed_WhateverTheSweepAsync}

Work a holder can no longer finish comes back to the queue in two ways: a **release** hands a holder's leases back
(unowned), and a claim **reclaims** a lease that ran out. Every claim used to read every holder's lapsed leases, in each
acquisition and in each guard. On a development fleet that found nothing in 17 sampling rounds, while the probes walked
88 dead index entries each, about 57,800 probes in 13 minutes on one service. In map mode only a partition's owner may
take its rows, so a lapsed lease of another holder there is a release that failed or has not run yet, and it belongs to
the release path, not to every poll.

- **One release function.** Every whole-holder release (the heartbeat's reap of a dead instance, a graceful
  deregistration, a handover's acknowledgement and its deadline sweep) goes through `wh_release_holder_leases`
  (migration 1140), with one rule for attempts, the lapsed-lease stamp and the ring to the new owner: see
  [Releasing a holder's leases](partition-assignment.md#releasing-a-holders-leases).
- **A slow safety sweep** releases what a release missed ([below](#the-safety-sweep)).
- **In map mode, while the sweep runs, a claim reads only its own lapsed leases** ([below](#map-mode-reads-only-its-own-lapsed-leases)).

### The safety sweep {#the-safety-sweep}
{verified: MaintenanceWorkerLapsedLeaseSweepTests.EveryTick_TheMaintainerSweeps_WithTheIntervalAsTheGrace_EvenWhenTheSweepIsDeferredAsync, MaintenanceWorkerLapsedLeaseSweepTests.AnInstanceWithoutTheMaintainersTurn_DoesNotSweepAsync, MaintenanceWorkerLapsedLeaseSweepTests.ASweepThatReleasedRows_SaysHowManyAsync, MaintenanceWorkerLapsedLeaseSweepTests.AFailedSweep_IsLogged_AndTheCycleRunsOnAsync, HolderReleaseSqlTests.TheMaintenanceSweep_ReleasesALeaseExpiredPastTheGrace_WithTheLeaseExpiredStampAsync, HolderReleaseSqlTests.TheMaintenanceSweep_AFlipWhoseReleaseWasSkipped_IsRecoveredAsync, HolderReleaseSqlTests.TheMaintenanceSweep_LeavesALeaseThatRanOutWithinTheGrace_OneStillRunning_AndOneInItsHoldersOwnPartitionAsync, HolderReleaseSqlTests.TheMaintenanceSweep_InLegacyMode_ReleasesNothing_TheClaimsStillReadEveryLapsedLeaseAsync, HolderReleaseSqlTests.ARowReleasedByTheSweep_IsClaimedWithTheAttemptsAndStampOfTheLapsedLaneAsync, HolderReleaseSqlTests.TheFreshnessRead_IsFalseBeforeAnySweep_TrueAfterOne_AndFalseOnceTwoGracesHavePassedAsync, HolderReleaseSqlTests.TheSweep_RecordsThatItRan_EvenInLegacyModeAsync, HolderReleaseSqlTests.TheSweep_ClaimsAndAReap_RunTogetherOverTheSameRows_AndNeverDeadlockAsync, HolderReleaseCoordinatorTests.ReleaseLapsedLeases_ThroughTheCoordinator_ReleasesTheStray_AndTheOwnerHearsItAsync, DapperHolderReleaseTests.ReleaseLapsedLeases_ThroughTheCoordinator_ReleasesTheStray_AndTheOwnerHearsItAsync}

On every tick of the maintainer (the one instance whose turn it is), ahead of the maintenance idle gate, the
`MaintenanceWorker` calls `IWorkCoordinator.ReleaseLapsedLeasesAsync(grace)` with the maintenance interval as the
grace (`Whizbang:Workers:Maintenance:IntervalMinutes`, default 10). The SQL side, `wh_release_lapsed_leases(grace)`,
in map mode releases, by the one release function's rules, each lease that ran out more than the grace ago **on a partition
its holder does not own** (and work with no partition): what a skipped or failed release left behind, or a stalled
holder's rows on a partition that moved. Attempts are kept, the inbox row is stamped `LeaseExpired` as a claim's
lapsed-lease lane stamps it, and the partition's owner is rung. Both coordinators then ring what the sweep queued.

It releases table by table, every holder's lapsed leases of a table in one pass, not holder by holder
([#3108](https://github.com/whizbang-lib/whizbang/issues/3108), migration 1714), so it follows the
[one lock order per work table](failure-and-recovery.md#one-lock-order-per-work-table).
{verified: LapsedLeaseReleaseLockOrderSqlTests.TheSweep_LocksEachTableOnce_InItsOrder_WhoeverHeldTheRowsAsync, LapsedLeaseReleaseLockOrderSqlTests.TheSweep_WaitingOnTheFirstOutboxRow_HoldsNoOtherRowAsync}

Every call records that it ran, in `wh_settings` (`lapsed_lease_sweep_at` and `lapsed_lease_sweep_grace_seconds`),
whatever it found and in either mode. `wh_lapsed_lease_sweep_is_fresh()` is true while a sweep ran within two of its
graces.

| Choice | Why | Verified |
|---|---|---|
| It runs ahead of the idle gate. | A lapsed lease matters most while the service is busy, which is exactly when the gated maintenance cycle waits. | {verified: MaintenanceWorkerLapsedLeaseSweepTests.EveryTick_TheMaintainerSweeps_WithTheIntervalAsTheGrace_EvenWhenTheSweepIsDeferredAsync} |
| It never releases a holder's lapsed lease on a partition the holder owns. | Only the holder may claim that row, and its own claim renews it without an attempt (migration 462). | {verified: HolderReleaseSqlTests.TheMaintenanceSweep_LeavesALeaseThatRanOutWithinTheGrace_OneStillRunning_AndOneInItsHoldersOwnPartitionAsync} |
| Legacy mode releases nothing. | Every legacy claim still reads every lapsed lease. | {verified: HolderReleaseSqlTests.TheMaintenanceSweep_InLegacyMode_ReleasesNothing_TheClaimsStillReadEveryLapsedLeaseAsync} |
| A row the sweep releases carries what a reclaimed row carries. | Moving recovery out of the claim must lose no attempt and no forensic line. | {verified: HolderReleaseSqlTests.ARowReleasedByTheSweep_IsClaimedWithTheAttemptsAndStampOfTheLapsedLaneAsync} |
| A failed sweep is logged and retried on the next tick. | Until a sweep runs again its mark goes stale, and the claims reclaim lapsed leases themselves. | {verified: MaintenanceWorkerLapsedLeaseSweepTests.AFailedSweep_IsLogged_AndTheCycleRunsOnAsync} |

The maintenance worker logs `The safety sweep released {Released} work rows ...` at Information (EventId 83) when it
released rows, and `The safety sweep of lapsed leases (grace {Grace}) failed ...` at Warning (EventId 84). The sweep
also re-stamps the [intake owner](partition-assignment.md#the-intake-owner) of rows a store wrote around a flip, however long
ago the flip was, and finishes the [rewrite of a handover](failure-and-recovery.md#bulk-writers) that was interrupted.
{verified: BulkWriterLockOrderSqlTests.AFlipLeftUnfinished_IsFinishedByTheSafetySweep_ThroughTheCoordinatorAsync}
Cost: once per maintenance interval on one instance, one range read of each queue's lease-expiry index up to the cutoff
and one settings upsert, plus one row per owner in each owner-led intake index and `intake_check_rows` rows of each work
table. {verified: IntakeRestampSqlTests.ASweepWithNothingStranded_DoesNotReadTheBacklogAsync}

```sql{title="Is the safety sweep running?" description="Reads when the safety sweep last ran and with what grace, and whether claims may currently leave other holders' lapsed leases to it." category="Diagnostics" difficulty="ADVANCED" tags=["work-coordinator", "recovery", "safety-sweep", "leases"] tests=["HolderReleaseSqlTests.TheFreshnessRead_IsFalseBeforeAnySweep_TrueAfterOne_AndFalseOnceTwoGracesHavePassedAsync", "HolderReleaseSqlTests.TheSweep_RecordsThatItRan_EvenInLegacyModeAsync"]}
SELECT setting_key, setting_value
FROM wh_settings
WHERE setting_key IN ('lapsed_lease_sweep_at', 'lapsed_lease_sweep_grace_seconds');

SELECT wh_lapsed_lease_sweep_is_fresh();
```

### In map mode a claim reads only its own lapsed leases {#map-mode-reads-only-its-own-lapsed-leases}

In map mode, while `wh_lapsed_lease_sweep_is_fresh()` is true, each acquisition's expired-lease read (the outbox's
expired lane, the inbox's two expired lanes, the perspective window's lapsed lane) and each guard read only the
**claimer's own** lapsed leases, through its holder index (migration 1121). Those are still taken, charged an attempt
and stamped `LeaseExpired` as before: a handler that outran its lease is still charged. Another holder's lapsed lease
is left to the sweep, which releases it within two of its graces and rings the owner. The flag is a constant at plan
time, so the narrowed lane is planned on the holder index.

| Choice | Why | Verified |
|---|---|---|
| Only while the sweep is fresh. | With no sweep (an older maintainer, or one that stopped), every lapsed lease is still reclaimed per poll, as before, so recovery never depends on a sweep that is not running. | {verified: ClaimMapModeExpiredLeaseSqlTests.WithoutAFreshSweep_AnotherHoldersLapsedLease_IsReclaimedPerPoll_AsBeforeAsync, HolderReleaseSqlTests.TheFreshnessRead_IsFalseBeforeAnySweep_TrueAfterOne_AndFalseOnceTwoGracesHavePassedAsync} |
| Only in map mode. | In legacy mode any instance may take a stream whose holder is gone, so every claim still reads every lapsed lease. | {verified: ClaimMapModeExpiredLeaseSqlTests.InTheLegacyMode_AnotherHoldersLapsedLease_IsReclaimed_WhateverTheSweepAsync} |
| The claimer's own lapsed lease is still charged and stamped. | Its handler ran past its lease; that attempt counts. | {verified: ClaimMapModeExpiredLeaseSqlTests.WhileTheSweepRuns_TheClaimersOwnLapsedLease_IsStillTaken_ChargedAndStampedAsync} |

**Recovery latency.** A live but stalled holder's lapsed rows on a partition that moved come back up to one maintenance
interval past their lease, instead of on the next claim. Rows of a dead holder are unaffected: the reap and the
handover deadline sweep release them as before.

## Ranking: who counts as alive {#ranking-who-counts-as-alive}
{verified: AliveLockLivenessSqlTests.Rank_ADirectPeerOnTheSlowCadenceHoldingItsLock_IsCountedAsync, AliveLockLivenessSqlTests.Rank_ADirectPeerWhoseLockIsReleased_IsCountedOutAtOnceAsync, AliveLockLivenessSqlTests.Rank_APooledPeerPastTheCutoff_IsCountedOutWhateverLockItsSessionHoldsAsync, AliveLockLivenessSqlTests.Rank_APooledPeerWithAFreshHeartbeat_IsCountedAsync, AliveLockLivenessSqlTests.Rank_ARowWithNoRecordedMode_IsJudgedAsPooledAsync}

This section is how a claim decides with [ownership by map](partition-assignment.md#ownership-by-map) off (a service that opted out, or one whose switch is not on yet);
see [below](#claims-in-map-mode) for the other mode. Unowned work is claimed by share. Every claim tests a partition
through one predicate, `wh_partition_in_share(partition, rank, count, owners)` (migration 564): with a map, the
partition is the claimer's when the map gives it to the member at the claimer's rank; without one, when
`partition_number % active_instance_count = rank`. A claim that presents the partition assigner's current assignment
takes its rank and the map from it (see [Partition assignment](partition-assignment.md#incremental-map)); a presented
version that is stale, or an assignment that leaves the claimer out, ranks by the residue instead. Otherwise
`claim_work` ranks itself among the peers it counts as alive and eligible for work. Since migration 317 it counts them alive by asking [the liveness rule](/v1.0.0/fundamentals/workers/instance-liveness#liveness-rule) every reader shares, where it used to apply a fixed 30 s cutoff of its own:

- a peer recorded as `direct` whose alive-lock is held is alive whatever the age of its heartbeat (up to the definitive-dead cutoff), so a direct instance beating on the 60 s slow cadence is never counted out between beats;
- a direct peer without its lock is alive for one beat (30 s) past its last heartbeat;
- a peer behind a transaction pooler, or one with no mode recorded, is alive inside the window it declares from its own cadence (30 s when it records none), so one late beat no longer counts it out;
- the calling instance counts itself, since it is running the claim, provided its own row may claim; since migration 300 one whose row may not claims nothing ([below](#ineligible-caller-claims-nothing)).

When a direct instance loses its lock, the next claim of any peer judges it by one beat, so it is ranked out at once and the shares re-spread on that claim.
{verified: LivenessRuleReadersSqlTests.Rank_ADirectPeerThatLostItsLock_IsNotCountedPastOneBeatAsync, LivenessRuleReadersSqlTests.Rank_ADirectPeerWithoutItsLock_IsCountedInsideOneBeatAsync, LivenessRuleReadersSqlTests.Rank_APeerInsideItsOwnWindow_IsCountedPastTheOldThirtySecondCutoffAsync}

{verified: PartitionMapClaimSqlTests.PartitionInShare_WithAMap_IsTheMapsAnswer_AndWithoutOne_TheResidueAsync, PartitionMapClaimSqlTests.ClaimWork_WithAMapButAStaleVersion_RanksItselfByTheResidueAsync, PartitionMapClaimSqlTests.ClaimWork_WithAMapThatLeavesItOut_RanksItselfByTheResidueAsync, ClaimsReadThePartitionMapGuardTests.EveryClaimFunction_TestsItsPartitionsThroughTheMapPredicateAsync}

### With ownership by map on {#claims-in-map-mode}
{verified: OwnershipByMapClaimSqlTests.WithNoValidMap_NothingIsClaimed_AndTheClaimSaysSoAsync, OwnershipByMapClaimSqlTests.AnAssignerLapse_DoesNotStallClaims_WhileTheMapsMembersAreLiveAsync, OwnershipByMapClaimSqlTests.AClaimerOutsideTheMap_ClaimsNothing_InAnyQueueAsync, OwnershipByMapClaimSqlTests.Perspective_TheMapMovesThePartition_TheNewOwnerClaimsTheStream_AndTheStoredOwnerNothingAsync, OwnershipByMapClaimSqlTests.Outbox_TheMapMovesThePartition_TheNewOwnerClaimsTheStream_AndTheStoredOwnerNothingAsync, OwnershipByMapClaimSqlTests.Inbox_TheMapMovesThePartition_TheNewOwnerClaimsTheStream_AndTheStoredOwnerNothingAsync, ClaimPathsDecideThroughTheOwnershipTableGuardTests.EveryClaimFunction_DecidesThroughWhIOwn_AndRanksOnlyInTheLegacyBranchAsync}

With the service's [ownership-by-map switch](partition-assignment.md#ownership-switch) on (the default), nothing in
the claim ranks instances, and nothing reads a stream's stored owner:

- **No valid map, no claim.** A claimer with no valid published map (published, and its lease running or every member
  live, judged on the database's clock: [map validity](partition-assignment.md#map-validity)) claims nothing, raises
  `whizbang.partition_map_unavailable=true`, and waits for its next poll. The claimer's cached version is not consulted:
  the claim reads the map in its own statement. Two claimers can therefore never use two maps at once.
- **The ownership table decides.** Every acquisition (outbox, inbox, perspective, multi-stream), the event fetch, the
  outbox continuation and the due schedules take a partition only through `wh_i_own(partition, instance)`, or its set
  form `wh_partitions_i_own(instance)` for a window of rows. A partition handing over is claimed by nobody.
- **The stored owner has no say.** A live stored owner in `wh_active_streams` blocks nobody and wins nothing: the
  owner path is off, so a stream whose partition the map moved goes to its new owner at its next claim. The claim's
  ledger pass names the instance that claimed, which is the partition's owner.
- **The inbox never steals** (above), and renews a lapsed lease only on a partition it owns.
- **Each acquisition reads its own intake.** Its window reads the rows whose [intake owner](partition-assignment.md#the-intake-owner)
  is the claimer and the rows with no recorded owner, never another owner's, so a peer's older backlog cannot hide the
  claimer's due rows. An instance that [owns every partition](partition-assignment.md#a-sole-owner-reads-no-ownership-set)
  reads no ownership set at all.
- **Another holder's lapsed lease is left to the [safety sweep](#the-safety-sweep)** while the sweep runs.

The [ineligible-caller rule](#ineligible-caller-claims-nothing) applies first in both modes.

### Only peers eligible for work are ranked {#eligible-only-ranking}
{verified: WorkEligibilitySqlTests.Rank_APeerInMigrating_IsNotCounted_SoTheCallerCoversEveryPartitionAsync, WorkEligibilitySqlTests.Rank_APeerThatReachesAcceptingCommands_IsCountedAsync, WorkEligibilitySqlTests.Rank_ADrainingPeer_ItsShareMovesToTheCallerAtOnceAsync, WorkEligibilitySqlTests.Rank_ADirectPeerHoldingItsLockInMigrating_IsNotCountedAsync, WorkEligibilitySqlTests.Rank_AnOlderPeerThatRecordsNoPhase_IsCountedAsBeforeAsync, WorkEligibilitySqlTests.Rank_ACallerThatIsNotYetEligible_StillCountsItselfAsync}

Since migration 229 a live peer is ranked only when it is also [eligible for work](/v1.0.0/fundamentals/workers/instance-liveness#alive-versus-eligible): its recorded lifecycle phase is `AcceptingCommands` or `Running`, or it records no phase (an older build). A peer that is still starting, paused, standing by or draining is alive but is not counted, so the partitions it could not claim fall to the peers that can, on the very next claim. A direct peer holding its alive-lock while it migrates is alive by its lock and still not ranked.

- **A caller that may claim counts itself.** It is running the claim, so it is ranked whether or not its peers would
  count it. Since migration 300 a caller whose own row says it may not claim is not ranked at all: it claims nothing
  (see [An ineligible caller claims nothing](#ineligible-caller-claims-nothing)). A draining caller still claims, and
  overlaps its peers briefly rather than leaving a gap; stream leases keep the overlap from doing any work twice.
- **No extra cost.** The test is a filter on columns of the registration rows the ranking already reads, inlined into the same scan: no added table, function call or lock.
- **The multi-stream claim ranks the same way.** See [Multi-stream commands](/v1.0.0/fundamentals/dispatcher/multi-stream-commands#ownership).

**Cost.** The lock is read through `wh_direct_alive_lock_holders()` only for a direct row whose heartbeat is past one beat, and then once per claim as a hashed subplan. A claim whose peers all have fresh heartbeats, or are pooled, never reads `pg_locks`. With half of a direct fleet on the slow cadence, the measured cost is one pass over the registration table: 1 buffer at 20 instances, 6 at 400. {verified: AliveLockRankCostScenarioTests.SelfRankedClaim_WithHalfTheFleetOnTheSlowCadence_ReadsTheLocksOnce_ReportAsync}

### An ineligible caller claims nothing {#ineligible-caller-claims-nothing}
{verified: WorkEligibilitySqlTests.Rank_ACallerThatIsNotYetEligible_StillCountsItselfAsync, MultiStreamCommandStoreSqlTests.ClaimAsync_ACallerNotYetReady_ClaimsNothingAsync, CoalesceFoldCoordinatorSqlTests.FetchPendingCoalesce_ByACallerNotYetEligible_FetchesNothingAsync}

Since migration 300, `claim_work` and `wh_claim_multi_stream_work` give nothing to a caller whose own row may not
claim, and the coalesce shipper's fetch folds nothing for one. Whether an instance may claim is one function every
reader shares, `wh_instance_may_claim`: the instance is [eligible for work](/v1.0.0/fundamentals/workers/instance-liveness#alive-versus-eligible),
or it is draining.

**Why.** The host already starts the data plane only once the row records Accept commands
(see [the recorded transition](/v1.0.0/operations/startup/startup-status#data-plane-on-the-recorded-transition)); the
database refuses such a caller as well, so a claim made in the window before the row says the instance is eligible,
for example while a failed stage write is held, takes nothing. This reverses migration 229's rule that the caller
counts itself whatever its row says. 229 counted the caller so that, ranked as absent, it would not fall to a solo rank
and take every partition. Refusing it outright avoids that hazard too: it takes nothing rather than everything, and its
share is already its peers', because they rank it out and the assigner leaves it out.

Kept on purpose, each with its reason:

| Case | What the claim does | Why | Locked by |
|---|---|---|---|
| A draining caller (stage Draining or phase `Stopping`) | Still claims its share | Under a published assignment its partitions stay its own until the assigner republishes; refusing it would leave them unclaimed for that window. Claiming overlaps its peers briefly, and stream leases keep the work single. An instance on a release with the [run permit](#run-permit) has stopped claiming before it writes `Stopping`, so only older instances reach this rule during a rolling deploy; its removal is tracked in [#2053](https://github.com/whizbang-lib/whizbang/issues/2053). | {verified: WorkEligibilitySqlTests.Claim_ADrainingCaller_StillClaimsItsShareAsync} |
| A caller that records no stage and no phase (an older build) | Claims as before | During a rolling upgrade an older instance writes neither column; it is eligible whenever it is live, as 229 kept it. | {verified: WorkEligibilitySqlTests.Claim_ACallerThatRecordsNoPhase_StillClaimsItsShareAsync} |
| A caller with no row at all | Served as before | A running instance whose row was reaped, or one not registered yet, re-registers on the claim's notice and is ranked as live meanwhile; so the missing row is repaired without the instance losing its share in the meantime. | {verified: ClaimWorkRegistrationSqlTests.ClaimWork_MissingOwnRegistration_StillRanksItselfAmongTheLiveAsync} |
| A refused caller whose row is stale | Claims nothing, and is still asked to register | The re-register notice is how a stale row is repaired; refusing the claim must not also hide that the row needs writing. | {verified: WorkEligibilitySqlTests.Claim_ARefusedCallerWhoseRowIsStale_IsStillAskedToRegisterAsync} |

`WorkEligibilitySqlTests.Rank_ACallerThatIsNotYetEligible_StillCountsItselfAsync` keeps its name, because migration 229
links to it and a shipped migration is never edited; its assertion is the new rule.

**Cost.** `claim_work` already probed the caller's row by primary key for its registration check; it now reads that row
once and decides both from it, so the claim adds no lookup. The multi-stream claim and the coalesce fetch add one
primary-key lookup of the caller's row each. Nothing here takes a lock.

### The re-register notice and `p_alive_lock_held` {#re-register-notice}
{verified: LivenessRuleReadersSqlTests.Caller_LiveByTheRule_IsNotAskedToReRegisterAsync, AliveLockLivenessSqlTests.Notice_ADirectCallerHoldingItsLock_IsNotAskedToRegisterBetweenSlowBeatsAsync, AliveLockLivenessSqlTests.Notice_ADirectCallerWithoutItsLock_IsAskedToRegisterAsync, AliveLockLivenessSqlTests.Notice_APooledCallerPastTheCutoff_IsStillAskedToRegisterAsync, AliveLockLivenessSqlTests.Notice_AMissingRegistration_IsReportedWhateverTheLockAsync, ClaimWorkerAliveLockTests.AClaim_WhileTheAliveLockIsHeld_SaysSoAsync, ClaimWorkerAliveLockTests.AClaim_WithoutTheAliveLock_SaysSoAsync, ClaimWorkerAliveLockTests.AClaim_WithNoAliveLockSourceRegistered_HoldsNoLockAsync}

The claim reads its caller's registration and never writes it. When the row is missing or the rule calls the caller not live (or, for a caller that passes a phase, records another one; see [below](#lifecycle-phase)), it raises `NOTICE 'whizbang.instance_registration_stale=true'` (`WorkBatch.InstanceRegistrationStale`) and the caller registers in a statement of its own.

A direct instance holding its lock beats every 60 s, so its row is past one beat for half of every beat. To keep that from reading as stale, `ClaimWorker` resolves `IInstanceAliveLockSource` from the claim's scope and passes its answer as `ClaimWorkRequest.AliveLockHeld`. Both coordinators (EF Core and Dapper) send it as `claim_work`'s `p_alive_lock_held` parameter (default `FALSE`). A direct caller that holds its lock is not asked to re-register; a pooled caller is not asked inside its own window and still is past it; and a missing registration is reported whatever the lock says. A host without a lock source registered passes `false`, as before. {verified: AliveLockLivenessSqlTests.Coordinator_PassesTheCallersAliveLock_SoADirectCallerHoldingItIsNotReportedStaleAsync, DapperWorkCoordinatorBroadTests.ClaimWorkAsync_ADirectInstanceBetweenSlowBeats_IsReportedStaleOnlyWithoutItsLockAsync}

### A claim announces no phase {#lifecycle-phase}
{verified: ClaimWorkerLifecyclePhaseTests.AClaim_SaysNothingOfItsPhase_EvenWithALifecycleAsync, ClaimWorkerLifecyclePhaseTests.AClaim_WithNoLifecycleRegistered_SaysNothingOfItsPhaseAsync, WorkEligibilitySqlTests.ARegistration_NoLongerMovesARecordedPhase_TheStageRecordMakesTheRowCurrentAsync}

Eligibility is read from the phase the instance's row records. Since migration 278 that phase has
[one writer, the stage record](/v1.0.0/operations/startup/startup-status#one-writer-of-the-phase), and the claim loop
no longer checks it: `ClaimWorker` passes no phase (`ClaimWorkRequest.LifecyclePhase` is `null`), so a claim judges
its caller's row by liveness alone.

The claim loop's registrations still carry the phase the instance announces (`IWhizbangLifecycleState.AnnouncedPhase`,
see [run-control](/v1.0.0/resilience/managed-resource-run-control#announced-phase)), but `record_heartbeat` writes it
only as a registration: on a row it inserts, where the row records none, or for a new process under the same instance
id. A row that records a phase keeps it. A host without a lifecycle sends no phase at all.
{verified: ClaimWorkerLifecyclePhaseTests.TheRegistrationBeforeTheFirstClaim_CarriesThePhaseAsync, ClaimWorkerLifecyclePhaseTests.TheRegistrationAfterAStaleClaim_WritesThePhaseAsync, ClaimWorkerLifecyclePhaseTests.TheRegistrations_WithNoLifecycleRegistered_KeepTheRecordedPhaseAsync, HeartbeatPhaseOrderSqlTests.ABeatOnARowThatRecordsNoPhaseOrVersion_FillsThemAsync}

**Why the claim stopped announcing it.** Earlier releases sent the announced phase with every claim, and a row that
recorded another one was reported stale so the claim loop's registration could overwrite it. That repaired a phase a
lost transition write or an earlier heartbeat had left behind. With one writer neither can happen: the stage record
holds a write it could not make and writes it again on the next accepted heartbeat, and a registration never
overwrites a recorded phase. A claim that still compared the two would find a mismatch the registration could no
longer fix, and report the row stale on every claim until the next transition.

`claim_work` keeps its `p_lifecycle_phase` parameter (default `NULL`), and its comparison, for older builds during a
rolling upgrade: a caller that passes a phase whose row records another is still reported stale.
{verified: WorkEligibilitySqlTests.Notice_ACallerWhoseRowRecordsAnotherPhase_IsAskedToRegisterAsync, WorkEligibilitySqlTests.Notice_ACallerThatSaysNothingOfItsPhase_IsJudgedAsBeforeAsync}

The claim loop does not wait for the `AcceptingCommands` write to land before its first claim. Such a wait could hang a host that has no lifecycle driver, and a ready instance that claims early only overlaps its peers briefly, because a claimer always counts itself.

## Configuration

| Knob | Default | Effect |
|---|---|---|
| `PollingIntervalMilliseconds` | 250 | Base poll cadence. |
| `PollingMaxIntervalMilliseconds` | 10 000 | Adaptive backoff cap. Clamped to ≤ stale-threshold/3. |
| `MaxStreamsPerBatch` | 1000 | Cap on what one call hands back: streams for inbox and perspective work, rows for outbox and receptor work. Acquisition has its own row bound (`MaxOutstandingInboxRows`, below). |
| `MaxOutboxRowsPerBatch` | 1000 | Outbox acquisition row bound per claim, independent of the stream window. A claim that fills it is followed at once by another. `0` restores the previous bound (the stream window). |
| `OutboxRunLength` | 100 | Consecutive rows of one outbox stream a claim may lease. At any value a claim leases [only a prefix of a stream](#a-stream-moves-from-its-first-row). With `1`, a stream moves by as many rows as it has among the claim's oldest rows, usually one. |
| `OutboxHeadOverfetch` | 3 | Candidate outbox heads a claim reads per head it may take, so a claimer that finds a stream taken by an overlapping claim moves on to the next. Only with ownership by map off; below 1 is 1, and above 8 reads no more than 8. See [overlapping claimers settle a stream by token](#outbox-stream-tokens). |
| `MaxOutstandingOutboxRows` | 10 000 | Ceiling on outbox rows held; once holdings are measured the outbox bound is the headroom under it. |
| `PartitionCount` | 10 000 | The number of partitions `compute_partition` hashes a stream id into. The [partition map](partition-assignment.md#incremental-map) has a fixed 10,000 entries; a partition number past it wraps to its remainder. |
| `LeaseSeconds` | 300 | Lease duration on claimed work. |
| `AdaptiveOutstandingBudget` | true | Bound the total outstanding inbox rows across claims (per category, row-bound). `false` falls back to the churn-based claim window alone. |
| `MaxOutstandingInboxRows` | 10 000 | Ceiling on the acquisition row bound. |
| `MaxPerspectiveDrainBacklog` | 2 000 | Perspective drain channel backlog above which new perspective leases pause; `0` disables the cap. |
| `MinimumWorkShare` | 0.25 | The share of each inbox claim's row bound, and of the inbox dispatch consumers, that fresh and re-taken work are each guaranteed while both have work. Above 0, at most 0.5; checked at host start. See [fresh and re-taken work](#fresh-and-re-taken-work). |

## Observability

`ClaimWorker.OnBatchClaimed` fires per non-empty tick — wire to your metrics for batch-size histograms.

The notification listener exposes `IsHealthy` + `OnHealthChanged`; expose via `/health/notifications` for ops dashboards.

## Failure modes

| Failure | Behavior |
|---|---|
| `ClaimWorkAsync` throws | Log a warning and back off on a count of failures alone: 1, 2, 4, 8, then every 10 s, until a claim succeeds ([why](#one-second-between-claims)). |
| A doorbell is lost (its sender died before ringing, or the listening connection died unnoticed) | The next claim, [within a second](#one-second-between-claims), takes the work. |
| Pooled connection unreachable | Existing `WorkerRetryOptions` exponential backoff. |
| Queue table statistics stale (autovacuum behind or stuck) | The claim analyzes the table first (see [The statistics follow the tables too](#the-statistics-follow-the-tables-too)); if it cannot within five seconds it logs a warning and claims anyway. |
| A ready instance's row still records an earlier phase (a transition write that failed) | The stage record holds the write and makes it again on the next accepted heartbeat; the instance is ranked from the claim after that (see [A claim announces no phase](#lifecycle-phase)). |
| The safety sweep fails | Logged at Warning (EventId 84) and retried on the next maintainer tick; while its mark is stale, claims reclaim every lapsed lease themselves (see [the safety sweep](#the-safety-sweep)). |
| Notification listener unhealthy | `OnHealthChanged(false)` fires; claim worker can flip to fast polling cadence (current implementation: subscribers can wire this; the default ClaimWorker doesn't yet). |

## Related

- [Notifications and pgbouncer](notifications-and-pgbouncer.md)
- [Partition assignment](partition-assignment.md): the elected assignment a claim ranks by when it has one.
- [Configuration reference](configuration-reference.md)
- [Failure and recovery](failure-and-recovery.md)
- [Handler commit](handler-commit.md)
- [Claim backpressure](/v1.0.0/operations/workers/claim-backpressure): the outstanding budget and the adaptive claim window in depth.
- [Instance liveness](/v1.0.0/fundamentals/workers/instance-liveness): why siblings never take work from a heartbeating instance.

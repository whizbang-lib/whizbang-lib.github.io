---
title: Temporal Engine
pageType: concept
version: 1.0.0
category: Fundamentals
order: 1
description: >-
  How the temporal engine fires scheduled and recurring work: the schedule worker's drain loop, which instance
  fires a schedule, why each fire is exactly-once, and how a schedule that does not fire is reported.
tags: 'temporal, scheduling, cron, recurring, schedule-worker, wh_schedules, observability'
codeReferences:
  - src/Whizbang.Core/Temporal/ScheduleWorker.cs
  - src/Whizbang.Core/Temporal/IScheduleClaimer.cs
  - src/Whizbang.Core/Temporal/TemporalOptions.cs
  - src/Whizbang.Core/Temporal/TemporalMetrics.cs
  - src/Whizbang.Core/Temporal/ScheduleOverdueReading.cs
  - src/Whizbang.Data.Postgres/Notifications/PgScheduleClaimer.cs
  - src/Whizbang.Data.Postgres/Notifications/PgScheduleDuePollSource.cs
  - src/Whizbang.Data.Postgres/Migrations/068_ClaimDueSchedules.sql
  - src/Whizbang.Data.Postgres/Migrations/579_TheOutboxDrainsInEmissionOrder.sql
  - src/Whizbang.Data.Postgres/Migrations/598_SchedulesWithNoLiveOwnerAreClaimed.sql
  - src/Whizbang.Data.Postgres/Migrations/626_ScheduleOccurrenceIdsAreTimeOrdered.sql
  - src/Whizbang.Data.Postgres/Migrations/1307_AFiredOccurrenceCarriesAReadableEnvelope.sql
  - src/Whizbang.Core/Workers/OutboxLifecycleReach.cs
  - src/Whizbang.Core/Workers/OccurrenceRunAs.cs
  - src/Whizbang.Core/Workers/OutboxDrainWorker.cs
  - src/Whizbang.Core/Temporal/IScheduleFireHook.cs
  - src/Whizbang.Core/Temporal/ScheduleOccurrencePublishGate.cs
  - src/Whizbang.Testing/Workers/DrainingOutboxTestHost.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Temporal/ScheduleWorkerTests.cs
  - tests/Whizbang.Core.Component.Tests/Temporal/ScheduleWorkerOverdueTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TemporalScheduleClaimSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TemporalScheduleOwnerlessClaimSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OwnershipByMapClaimSqlTests.Schedules.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PgScheduleClaimerIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PgScheduleDuePollSourceIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ScheduleOccurrenceIdSqlTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxDrainWorkerCoverageTests.Occurrence.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxDrainWorkerBranchCoverageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/HostedScheduleOccurrenceTests.cs
  - tests/Whizbang.Data.Postgres.DataProtection.Integration.Tests/HostedScheduledErasureTests.cs
---

# Temporal Engine

A schedule is a row in `wh_schedules`: an event to emit, a recurrence (one-shot, interval or cron) and the next time
it is due (`next_fire_at`). Schedules are created and managed through `IScheduleManager`. The design background is
in the [Temporal Engine proposal](/proposals/temporal-engine).

## How a schedule fires {#how-a-schedule-fires}

Every instance runs a `ScheduleWorker`. Its drain loop wakes in three ways:

- a `ScheduleDueSignal` on the [signal bus](/v1.0.0/fundamentals/signal-bus/signal-bus), rung when a schedule is
  created or changed and by the due-schedule poll source;
- an in-memory timer armed to the earliest fire time this instance may claim, so a schedule fires on time rather
  than at backstop latency;
- the backstop, every `Whizbang:Temporal:BackstopIntervalMilliseconds` (5 seconds by default), which catches a missed
  notification.

Each pass calls the provider's claim (`wh_claim_due_schedules` on PostgreSQL). For every due Active schedule it may
take, the claim, in one transaction, locks the row, emits the occurrence into the outbox through the same path as any
other event, advances `next_fire_at` (applying the misfire policy and any end bound), and records a row in
`wh_schedule_runs`. The database clock decides what is due, so clock skew between instances cannot fire a schedule
early.

## How an occurrence reaches its receptor {#how-an-occurrence-reaches-its-receptor}

An occurrence is a message this service fires for itself. The engine writes it straight into the outbox, so nothing
dispatched it and no receptor has seen it. The service receives it where the outbox is drained: the outbox drain worker
hands a schedule occurrence to two sets of receptors for its type: those registered at `PreOutboxInline`, which is where
the built-in schedule receptors (scheduled erasure, scheduled prefix truncate, the scheduled integrity checks) register,
and those with the default registration, meaning a receptor with no `[FireAt]`. The default registration is
recognized by what it is: a receptor registered at both default stages, `LocalImmediateInline` and
`PostInboxDetached`, which is what a receptor with no attribute gets. So the plain
`IReceptor<MyScheduledMessage>` you write for a scheduled message runs when its schedule fires, with no attribute.

Each receptor runs once per delivery, even when it is registered at more than one of these stages.
`[FireAt(LifecycleStage.PreOutboxInline)]` still works. A receptor attributed with any other single stage is not handed
the occurrence by this delivery, including one attributed with only one of the two default stages. An occurrence whose
message type has no receptor completes normally, as any message with no receptor does. Messages that are not schedule occurrences are unaffected: the drain never runs a default-stage receptor for them.

The delivery is exempt from the owned-domain filter. That filter stops the outbox echo of a message the service
dispatched, and an occurrence was never dispatched, so a scheduled command in an owned namespace and a scheduled event
in a namespace owned elsewhere reach their receptors. The exemption applies at both pre-outbox stages, the only two
the filter acts at: `PreOutboxInline`, and `PreOutboxDetached`, where a receptor attributed with that stage is handed
such an occurrence too. `PreOutboxDetached` runs only its own receptors; the default-registration receptors run once,
with the inline stage. The filter is unchanged for every message that is not a schedule occurrence.

A receptor that throws leaves the occurrence to be retried: see [when a receptor fails](#when-a-receptor-fails).

{verified: ReceptorInvokerOccurrenceDeliveryTests.AnOccurrenceDelivery_RunsThePreOutboxInlineReceptorsFirst_ThenTheDefaultOnes_EachOnceAsync, ReceptorInvokerOccurrenceDeliveryTests.AReceptorAtOneDefaultStageOnly_OrAtAnotherStage_IsNotRunAsync, OutboxDrainWorkerCoverageTests.AnAttributeFreeReceptor_ReceivesADestinationlessOccurrence_Once_OnBothPathsAsync, OutboxDrainWorkerCoverageTests.AReceptorAtTheDefaultStagesAndAtPreOutboxInline_RunsOncePerOccurrence_GeneratedOrRuntimeAsync, OutboxDrainWorkerCoverageTests.AReceptorAttributedWithAnotherStageOnly_IsNotHandedAnOccurrenceAsync, OutboxDrainWorkerCoverageTests.AnOccurrenceWithNoReceptorAtAll_CompletesNormally_OnBothPathsAsync, OutboxDrainWorkerCoverageTests.ARowThatIsNotADestinationlessOccurrence_IsNeverHandedToADefaultStageReceptor_ByTheDrainAsync, OutboxDrainWorkerCoverageTests.ADefaultStageReceptor_RunsUnderTheOccurrencesRunAsPrincipal_AndOnlyWhenTheGateLetsItAsync, HostedScheduleOccurrenceTests.AConsumersScheduledMessage_ReachesItsReceptorThatHasNoFireAt_OnceAsync, ReceptorInvokerOccurrenceOwnedDomainTests.AnOccurrenceDelivery_ReachesItsReceptors_WhateverTheOwnedDomainFilterSaysOfItsTypeAsync, ReceptorInvokerOccurrenceOwnedDomainTests.ADeliveryThatIsNotAnOccurrences_IsFilteredByOwnedDomain_AsBeforeAsync, ReceptorInvokerOccurrenceOwnedDomainTests.AnOccurrenceAtPreOutboxDetached_IsExemptFromTheOwnedDomainFilter_AndRunsOnlyThatStagesReceptorsAsync, ReceptorInvokerInboxHandlingTests.TheDefaultRegistration_IsAReceptorAtBothDefaultStages_InItsLocalOrderAsync, OutboxDrainWorkerCoverageTests.AScheduledOwnedCommand_ReachesItsReceptors_InAServiceWithOwnedDomains_OnBothPathsAsync, OutboxDrainWorkerCoverageTests.AnOrdinaryOwnedCommand_AndAnOrdinaryNonOwnedEvent_AreStillFilteredAtTheDrainAsync}

```mermaid{caption="A fired occurrence's one delivery path: the claim writes it to the outbox, and the outbox drain asks the pre-fire hook, applies the run-as principal, and hands it to the receptor before the row is completed." tests=["HostedScheduleOccurrenceTests.AScheduledPrefixTruncate_AndAScheduledIntegrityCheck_AreDeliveredByTheHostedPipelineAsync", "HostedScheduledErasureTests.TheHostsScheduleWorker_FiresTheOccurrence_ThePipelineDeliversIt_AndTheSubjectIsErasedAsync", "HostedScheduledErasureTests.UnderShippedMessageSecurity_TheHookIsAskedFirst_ASkippedErasureNeverRuns_AndTheOtherRunsAsItsPrincipalAsync"]}
flowchart LR
  W[ScheduleWorker] -->|claim: due schedule| O[(Outbox: occurrence)]
  O --> D[Outbox drain]
  D -->|1. pre-fire hook| H{Proceed?}
  H -->|skip or cancel| X[Completed, not delivered]
  H -->|defer| L[Left for its new time]
  H -->|proceed| P[2. run-as principal applied]
  P --> R[3. receptors: PreOutboxInline and default]
  R -->|succeeds| C[Row completed]
  R -->|fails| F[Reported failed, tried again]
```

Four rules follow from that being the occurrence's **only** delivery:

| Rule | What happens | Why |
|---|---|---|
| A failing receptor leaves the occurrence undelivered | The row is reported failed and not completed, so it is tried again | For a message that is also sent, the transport delivers it, so a failing pre-outbox receptor only records the failure. An occurrence has no other delivery: completing it would lose the work it was fired for |
| Retries are bounded | Each failure charges an attempt; past `Whizbang:Workers:OutboxDrain:MaxOutboxAttempts` (10 by default) the row is moved to dead letters, like any outbox row | A receptor that can never succeed must not retry forever |
| A waiting occurrence holds its stream | An occurrence whose receptor failed, or that the pre-fire hook deferred, stops its stream for the rest of the drain cycle: the rows behind it on that stream are not published ahead of it, whether the transport publishes one row at a time or in batches. Rows of other streams go out as usual, and a skipped or canceled occurrence holds nothing | A stream's rows are delivered in order. Publishing past a row that is still waiting would complete later work before the work it follows |
| Only occurrences are treated this way | Any other row with no destination (an event stored for the event store only) is passed over, as before, and its metadata is not parsed | Its receptors already ran when it was dispatched |

{verified: OutboxDrainWorkerCoverageTests.OnlyARowWithADestination_OrADestinationlessScheduleOccurrence_ReachesTheOutboxStagesAsync, OutboxDrainWorkerCoverageTests.ADestinationlessOccurrence_IsHandedToTheReceptorsAtPreOutboxInlineAsync, OutboxDrainWorkerCoverageTests.AnOccurrenceWhoseReceptorFails_IsNotCompleted_AndIsReportedFailed_OnTheSingleRowPathAsync, OutboxDrainWorkerCoverageTests.AnOccurrenceWhoseReceptorFails_IsLeftOutOfTheBatch_WhileItsNeighborIsPublished_OnTheBulkPathAsync, OutboxDrainWorkerCoverageTests.ARowWithADestination_WhoseReceptorFails_IsStillPublishedAndCompleted_OnBothPaths_OccurrenceOrNotAsync, OutboxDrainWorkerBranchCoverageTests.AScheduleOccurrencePastTheAttemptLimit_IsDeadLettered_AndIsHandedToNoReceptorAgainAsync, OutboxDrainWorkerCoverageTests.ADeferredOccurrence_HoldsTheRowsBehindItOnItsStream_WhileAnotherStreamIsPublished_OnTheBulkPathAsync, OutboxDrainWorkerCoverageTests.AnOccurrenceWhoseReceptorFails_HoldsTheRowsBehindItOnItsStream_WhileAnotherStreamIsPublished_OnTheBulkPathAsync, OutboxDrainWorkerCoverageTests.ADroppedOccurrence_HoldsNothing_AndTheRowBehindItOnItsStreamIsPublished_OnTheBulkPathAsync, OutboxDrainWorkerCoverageTests.AStreamStoppedOnTheSingleRowPath_ByAFailedOrDeferredOccurrence_StaysStoppedForTheRestOfTheCycleAsync}

### When a receptor fails {#when-a-receptor-fails}

What happens to an occurrence whose receptor throws depends on the schedule's delivery guarantee
(`ScheduleDefinition.DeliveryGuarantee`):

| Guarantee | A failed occurrence |
|---|---|
| `AtLeastOnce` (default) | Released and rescheduled for a retry after its backoff. The retry is the same occurrence: the schedule fires no other for it. Its receptors run again, and when they succeed the occurrence completes |
| `AtMostOnce` | Parked for good and never run again. The failure is recorded in the run history, which is what makes not retrying it safe. It holds nothing back on its stream |

The occurrence has one [run history](#run-history) row throughout. For an at-least-once occurrence that fails once and
then succeeds, that row reads Failed with attempt 1 after the failure, and Succeeded with attempt 2 after the retry,
and it keeps the first attempt's failure text beside the attempts. No second row is written.

A failed attempt is never run a second time on the attempt that failed. The drain remembers the failure until its
report has landed, so a fetch that returns the same row in the meantime delivers nothing, the retry waits for its
backoff, and an at-most-once occurrence cannot be run twice. The retry belongs to the next claim that takes the row
once its time has come. Before this release the retry skipped the receptor: its stage was still counted as fired, so
the row was completed with its receptor never having succeeded.

Receptors must be idempotent under `AtLeastOnce`. The retry runs the delivery again as a whole, so when an occurrence
is handled by several receptors, one that succeeded on the failed attempt can run again beside the one that threw.

{verified: HostedScheduleDeliveryGuaranteeTests.AtLeastOnce_AFailedOccurrence_IsRecorded_AndKeptForARetryAtALaterTimeAsync, HostedScheduleDeliveryGuaranteeTests.AtLeastOnce_AFailedOccurrence_IsRetriedWhenItsTimeComes_AndSucceedsAsync, HostedScheduleDeliveryGuaranteeTests.AtMostOnce_AFailedOccurrence_IsRecorded_Parked_AndItsReceptorIsNeverCalledForItAgainAsync, HostedFailedReceptorRetryTests.AnOccurrenceWhoseReceptorThrowsOnce_IsRetried_RunsItsReceptorTwice_AndCompletesOnceAsync, HostedFailedReceptorRetryTests.AnAtMostOnceOccurrenceWhoseReceptorThrows_IsParked_AndIsNotRunAgainAsync, OutboxDrainWorkerCoverageTests.WithNoTransport_AFailedOccurrence_IsNotRunAgainOnTheAttemptThatFailed_HoldsItsStream_AndItsRetryRunsItAsync}

### A host with no transport {#a-host-with-no-transport}

A service that registers no transport package still delivers its schedules. A schedule occurrence with no destination
needs no transport: the outbox drain is its only delivery, to the service's own receptors, and the drain runs for those
occurrences on a host with no transport, with the same pre-fire hook, run-as principal, attempt limit and retry on a
failed receptor as anywhere else. The absent transport is never asked whether it is ready.

What such a host does with the rest of its outbox:

| Outbox message | On a host with no transport |
|---|---|
| A schedule occurrence with no destination | Delivered to its receptors and completed |
| Any other message with no destination (an event stored for the event store only, a locally routed message) | Completed with nothing sent and no receptor run, as a transport's publish strategy completes it, so the outbox does not grow without bound |
| A message that has a destination | Not claimed: it stays unleased, with no attempt counted, for an instance that has a transport. It is not sent, completed, failed or dead-lettered here |

A message that has a destination holds nothing back on this host. It is never sent here, so the messages behind it on
its stream, an occurrence among them, are delivered past it. An occurrence whose own receptor failed still holds its
stream until its retry, as on any host.

In a service where some instances have a transport and others do not, the instances with one take the
destination-bound messages once they own their partitions. In a service where no instance has a transport, those
messages wait in the outbox: see [an instance with no transport](../work-coordinator/claim-loop#an-instance-with-no-transport)
for what the claim takes and the limit, and
[the drain's side](../work-coordinator/per-stream-drain#an-instance-with-no-transport) for the log events.

At startup the drain logs one warning saying that no transport is registered and what is still delivered.
`OutboxDrainWorkerOptions.Enabled = false` turns the worker off entirely.

{verified: OutboxDrainWorkerCoverageTests.WithNoTransport_AnOccurrenceReachesItsReceptor_AndIsCompleted_OnTheSingleRowPathAsync, OutboxDrainWorkerCoverageTests.WithNoTransport_AnOccurrenceReachesItsReceptor_AndIsCompleted_OnTheBulkPath_AndTheStrategyIsNeverAskedAsync, OutboxDrainWorkerCoverageTests.WithNoTransport_ARowThatNeedsATransport_IsLeftExactlyAsItWas_HoweverOftenItIsOfferedAsync, OutboxDrainWorkerCoverageTests.WithNoTransport_AnOccurrencePassesTheRowsOnItsStreamThatNeedATransport_AndTheyAreLeftAsync, OutboxDrainWorkerCoverageTests.WithNoTransport_ARowWithNoDestination_IsCompletedWithNothingSentAndNoReceptorRun_ExactlyAsOnAHostWithATransportAsync, OutboxDrainWorkerCoverageTests.WithNoTransport_AReceptorThatThrows_LeavesTheOccurrenceToBeRetried_AndHoldsItsStreamAsync, OutboxDrainWorkerCoverageTests.WithNoTransport_AFailedOccurrence_IsNotRunAgainOnTheAttemptThatFailed_HoldsItsStream_AndItsRetryRunsItAsync, OutboxDrainWorkerCoverageTests.WithATransport_TheStrategyIsAskedAndHandedEveryRow_AsBeforeAsync, OutboxDrainWorkerCoverageTests.WithNoTransport_StartupSaysWhatIsStillDelivered_AndOnlyEnabledFalseSaysDisabledAsync, HostedScheduleOccurrenceTests.AHostWithNoTransport_DeliversItsScheduledMessageToItsReceptor_OnceAsync, HostedScheduleOccurrenceTests.AHostWithNoTransport_LeavesARowThatNeedsOne_Unleased_AndDeliversItsOccurrencesAsync}

:::updated
Before this release a service with no transport left its outbox drain idle, so its schedule occurrences waited in the
outbox and were never delivered, and a receptor with no `[FireAt]` was never handed an occurrence. An instance with no
transport also leased the destination-bound messages it could not send, which kept them from an instance that could
and counted an attempt against them on every claim.
:::

### The pre-fire hook {#the-pre-fire-hook}

Register an `IScheduleFireHook` to decide, immediately before an occurrence runs, whether it still should. The hook
receives the schedule, the occurrence, the principal it runs as and the claims snapshot taken when the schedule was
created, and answers:

| Decision | Effect |
|---|---|
| `FireDecision.Proceed()` | The occurrence is delivered. Passing refreshed claims writes them back to the schedule for its later fires |
| `FireDecision.Skip()` | This occurrence is dropped (logged in `wh_schedule_runs` as skipped); the schedule keeps its cadence |
| `FireDecision.Cancel()` | This occurrence is dropped and the schedule is canceled |
| `FireDecision.Defer(until)` | The same occurrence is tried again at `until` |

The hook is asked before anything of the occurrence runs: before the security context is established and before any
receptor. With no hook registered, every occurrence proceeds. A hook that throws does not drop the occurrence: it is
logged and the occurrence proceeds.

{verified: OutboxDrainWorkerCoverageTests.TheGate_IsAskedBeforeAnOccurrenceIsDelivered_AndADroppedOrDeferredOneReachesNoReceptor_OnTheSingleRowPathAsync, OutboxDrainWorkerCoverageTests.TheGate_IsAskedOnTheBulkPath_AndOnlyAboutOccurrencesAsync, HostedScheduledErasureTests.UnderShippedMessageSecurity_TheHookIsAskedFirst_ASkippedErasureNeverRuns_AndTheOtherRunsAsItsPrincipalAsync}

### The principal an occurrence runs as {#the-principal-an-occurrence-runs-as}

A fire has no interactive user, so a schedule names the principal its occurrences run as
(`ScheduleDefinition.AuthorityPrincipalId`, required when a schedule is created). When an occurrence is delivered, its
receptor, and everything the receptor dispatches, runs under a security context whose **user is that principal**, in
the **tenant of the scope the schedule was created with** (`ScheduleDefinition.ScopeJson`). It reads through
`IScopeContextAccessor` like any caller's context.

- A schedule stored with no principal (one created before the principal was required) runs as no one. The service's
  [message security](/v1.0.0/fundamentals/security/message-security) then decides, as it does for any message with no
  caller.
- The **claims snapshot** (`AuthorityClaimsJson`) is your application's own shape, so it is not turned into roles or
  permissions. It is handed to the [pre-fire hook](#the-pre-fire-hook), which is where a principal that has since been
  deactivated, or lost a role, is refused.

{verified: OutboxDrainWorkerCoverageTests.AnOccurrence_IsDeliveredUnderItsRunAsPrincipal_InTheSchedulesScope_AndOneWithNoPrincipalCarriesNoneAsync, HostedScheduledErasureTests.UnderShippedMessageSecurity_TheHookIsAskedFirst_ASkippedErasureNeverRuns_AndTheOtherRunsAsItsPrincipalAsync}

## Occurrence ids {#occurrence-ids}

{verified: ScheduleOccurrenceIdSqlTests.AScheduledFire_MintsAUuidV7_StampedWithItsScheduledFireTimeAsync, ScheduleOccurrenceIdSqlTests.TheCadenceId_IsTheSameForTheSameOccurrence_AndDiffersAcrossOccurrencesAsync, ScheduleOccurrenceIdSqlTests.TheCadenceId_ForEveryOccurrenceNumber_IsAUuidV7OfItsFireTimeAsync, ScheduleOccurrenceIdSqlTests.TheClaim_MintsTheCadenceIdThroughTheOneOccurrenceIdFunctionAsync, ScheduleOccurrenceIdSqlTests.ACoalescedMisfire_MintsAUuidV7_StampedWithTheMissedFireTimeAsync, ScheduleOccurrenceIdSqlTests.ACatchUpReplay_MintsAUuidV7PerMissedOccurrence_EachStampedWithItsOwnFireTimeAsync, ScheduleOccurrenceIdSqlTests.ACatchUpReplayPastItsLookback_MintsAUuidV7Async, ScheduleOccurrenceIdSqlTests.ASkippedMisfire_LogsItsRunUnderAUuidV7Async, ScheduleOccurrenceIdSqlTests.ATriggerNow_MintsAFreshUuidV7_StampedWithTheDatabaseClockAsync, ScheduleOccurrenceIdSqlTests.ARunLoggedUnderTheOldId_KeepsItsId_WhenTheNextOccurrenceFiresAsync, ScheduleOccurrenceIdSqlTests.AScheduledFire_IsPublishedThroughTheOutboxUnderItsOccurrenceIdAsync, ScheduleOccurrenceIdSqlTests.ATriggerNowAsync_IsPublishedThroughTheOutboxUnderItsOccurrenceIdAsync}

An occurrence's id is its outbox message id, and it is **always a UUIDv7**, as every message id the outbox accepts
must be (migration 626, [#2599](https://github.com/whizbang-lib/whizbang/issues/2599)). The same id names the
occurrence's row in `wh_schedule_runs`.

| How the occurrence fires | Its id |
|---|---|
| On its cadence (`wh_claim_due_schedules`) | Deterministic, `wh_schedule_occurrence_id(schedule, occurrence, fire_at)`: the 48-bit timestamp is the occurrence's **scheduled** fire time in unix milliseconds, then version 7 and the RFC 4122 variant, and the remaining 74 bits come from an MD5 hash of the schedule id and the occurrence number. |
| A misfire caught up, coalesced, or logged as a skip | The same rule: each missed occurrence is stamped with its own fire time. |
| `IScheduleManager.TriggerNowAsync` (`wh_trigger_schedule_now`) | A fresh UUIDv7 stamped with the database clock, with random bits. |

**Why the cadence id is deterministic.** The same inputs always give the same id, so two instances that race to claim
one occurrence agree on its id, and the outbox deduplicates the second. Every claim path takes its id from the one
statement that sets it, so no path can mint a different kind of id. The timestamp is the scheduled fire time, not the
moment of the claim, so a late claim still gives the occurrence the id its schedule implies.

**Ids stored before this release are left as stored.** Earlier releases minted a cadence id from an MD5 hash alone,
which is a valid UUIDv7 only one time in sixteen, and a manual trigger as a random version 4 id; the outbox refused
the rest. Rows already in `wh_schedule_runs`, `wh_outbox` or `wh_event_store` are history and are not rewritten, and a
schedule whose last run was logged under an old id fires its next occurrence under the new rule.

## Which instance fires a schedule {#which-instance-fires-a-schedule}

Schedules ride the same ownership as the rest of the work, and the service's
[ownership-by-map switch](/v1.0.0/fundamentals/work-coordinator/partition-assignment#ownership-by-map) decides which
rule applies.

**Ownership by map (the default once every live instance supports it).** A schedule fires on the instance that owns
its partition in the published map (the schedule's `partition_number`), whatever its stream's stored owner says, and
whether or not the stream has been written to. Another instance never fires it.

**The legacy mode (the switch off).** A schedule on a stream pinned to an instance is that instance's to fire. It is
also claimable by **any** live instance when no live instance holds its stream:

| The schedule's stream | Who fires it |
|---|---|
| Pinned to this instance | This instance |
| Pinned to another live instance | That instance only |
| Pinned to an instance the [liveness rule](/v1.0.0/fundamentals/workers/instance-liveness) calls dead | Any live instance |
| Has no active-stream row, or one with no assigned instance | Any instance |
| None (a schedule created without a stream) | Any instance |

The first occurrence a schedule emits is usually the first write to its stream, and in the legacy mode that write
pins the stream to the instance that fired it, which owns it from then on. Which instance fires matters only for
spreading the work: the row lock (`FOR UPDATE SKIP LOCKED`) and the advance in the same transaction keep every fire
exactly-once whichever instance claims it. A second instance that reaches the row while it is locked skips it, and one
that reaches it after the commit finds it no longer due.

The claim, the timer's next-fire-time query and the due-schedule poll all apply the same switch and the same rule
(`wh_i_own` in map mode, `wh_schedule_owner_admits` otherwise), so an instance is woken for every schedule it may
claim and for no other.

:::note
Before migration 601 a schedule in the legacy mode was claimable only through its stream's pin. A schedule created on a fresh stream
(the framework's own integrity schedules use a control stream nothing else writes to) was therefore seen by no
instance and never fired, and neither did one whose stream's owner had died. In map mode the claim already fired it,
but the timer and the due poll still looked for the stream's pin and never woke for it, so it fired only on the
backstop. A schedule stuck this way fires once on the first pass after the upgrade: its missed occurrences coalesce
under the default misfire policy.
:::

## A schedule that does not fire is reported {#a-schedule-that-does-not-fire-is-reported}

On every drain pass the worker reads the Active schedules whose fire time passed more than
`Whizbang:Temporal:OverdueWarningMilliseconds` ago (60 seconds by default, twelve backstop intervals), whichever
instance owns them, since the failure this catches is precisely that none takes them. Paused schedules are not
counted; a schedule due within the bound is being fired and is not counted either.

- The reading is published on the `Whizbang.Temporal` meter as `whizbang.temporal.schedules.overdue` (the count) and
  `whizbang.temporal.schedules.overdue.oldest_age_seconds` (how long ago the oldest was due). Both read `0` when
  nothing is overdue and report no value while the reading is unknown (no database connection yet, or a failed read).
  See [Metrics](/v1.0.0/operations/observability/metrics#temporal).
- A warning names the oldest overdue schedule by key and id, with the count and its age, when the overdue set appears
  or changes (another schedule falls behind, or a different one becomes the oldest). It is not repeated on every pass.
  One information line says when the set clears.
- A failed read is logged as a warning and retried on the next pass.

Every instance reads the same table, so each reports the same overdue set. Setting the option to `0` or less turns
the check off.

**What an overdue schedule usually means:** the instance that owns it (its partition's owner in map mode, its stream's pin otherwise) is live but not firing (its worker
is disabled with `Whizbang:Temporal:Enabled=false`, or its run permit is closed), or the database refuses the claim
(the warning from the drain loop names the error).

## Canceling a schedule {#canceling-a-schedule}

Canceling a schedule (`CancelAsync`, `CancelByKeyAsync`, or a pre-fire hook that answers Cancel) stops its future fires
and also cancels the occurrences it has already fired that have not been delivered yet, in the same transaction: ones
waiting to be picked up, ones a pre-fire hook deferred to a later time, and ones waiting on a retry. Each is removed from
the outbox and its run is recorded as Canceled.

| Occurrence when the cancel runs | What happens |
|---|---|
| Not leased, or its lease has lapsed | Removed, and its run says Canceled |
| Leased and in flight, or locked by a claim at that moment | Left to finish. It ends Succeeded, or Canceled with its error if it fails; it is not retried |

An occurrence that was just fired is leased to the instance that fired it for the lease duration, so it counts as in
flight until it is delivered or that lease lapses. The cancel never waits on a drain in progress: it takes the schedule,
then the outbox rows it can lock without waiting, then their run rows.

Canceling does not interrupt a receptor that is already running.

{verified: ScheduleCancelCascadeTests.Cancel_WhileAClaimHoldsTheOccurrence_DoesNotWait_AndLeavesItToItsClaimerAsync, ScheduleCancelCascadeTests.AClaim_WhileACancelHoldsTheOccurrence_NeverDeadlocks_AndTakesNothingAsync}

:::updated
Before this release canceling a schedule stopped future fires only. Occurrences it had already fired still ran,
including one a pre-fire hook had deferred to a later time.
:::

## Run history {#run-history}

Each fire of a schedule has one row in `wh_schedule_runs`. The row is written when the schedule fires, with the status
Fired, and the same row is given the outcome when delivery finishes.

| Status | Meaning |
|---|---|
| Fired | The occurrence is queued and not finished yet. This is not success |
| Succeeded | Its receptors ran and the occurrence completed |
| Failed | Its last attempt failed; the row carries the error message and stack trace. A retry that succeeds changes the same row to Succeeded, with the attempt count raised and the failure text kept. See [when a receptor fails](#when-a-receptor-fails) |
| DeadLettered | It reached its attempt limit and was moved to dead letters |
| Canceled | Its schedule was canceled before it was delivered |
| Skipped | A misfire policy or a pre-fire hook skipped it |

The outcome carries the duration, the attempt number (1 for a first-try success) and the instance that finished it. It
is written by the statements that already complete or fail the outbox row, so an occurrence costs no extra round trip,
and a batch that names no occurrence runs the same statement as before. The update changes no indexed column, and the
table leaves room on each page so it is a heap-only update.

{verified: ScheduleRunOutcomeSqlTests.TheOutcome_ChangesNoIndexedColumn_AndIsAHeapOnlyUpdateAsync, ScheduleRunOutcomeSqlTests.ACompletionThatNamesNoOccurrence_LeavesTheRunHistoryAloneAsync}

### How much history is kept {#how-much-history-is-kept}

`MaintenanceRetentionOptions.ScheduleRunHistory` chooses what is kept for a service:

| Value | Kept |
|---|---|
| `All` (default) | Every run |
| `FailuresOnly` | Runs that failed or were dead-lettered |
| `None` | Nothing once an occurrence finishes |

The setting applies to the whole service, not to one instance. With `FailuresOnly` or `None` a run's row still exists
while its occurrence is in flight, and rows recording a skipped misfire stay until the retention sweep removes them.
A schedule that fires very often is the case for `FailuresOnly`.

{verified: ScheduleRunOutcomeSqlTests.TheHistorySetting_DecidesWhichOutcomesAreKeptAsync}

:::updated
Before this release a run was recorded as successful when its occurrence was queued, before any receptor ran; a failure
added a second row with the message only, and a retry that later succeeded recorded nothing.
:::

## Configuration {#configuration}

| Key | Default | Purpose |
|---|---|---|
| `Whizbang:Temporal:Enabled` | `true` | Killswitch: the worker registers but never fires |
| `Whizbang:Temporal:BackstopIntervalMilliseconds` | `5000` | Reconcile cadence absent a doorbell |
| `Whizbang:Temporal:ClaimBatchLimit` | `100` | Schedules claimed per call; the pass drains in batches of this size |
| `Whizbang:Temporal:LeaseDurationSeconds` | `300` | Outbox lease of a spawned occurrence's first publish |
| `Whizbang:Temporal:OverdueWarningMilliseconds` | `60000` | How long past due a schedule may stay unfired before it is reported; `0` turns the check off |

`Whizbang:Temporal:Enabled` is a per-service switch. For a fleet-wide, audited hold (a disaster-recovery drill, a restored
copy whose schedules are all overdue) use the [operating mode](../../operations/operating-mode/framework-behavior#schedules):
`whizbang.schedules` is held in `Isolated` and `ReadOnly`, so restored overdue schedules do not fire until the
capability returns.

A custom provider implements `IScheduleClaimer`: `ClaimDueSchedulesAsync`, `GetNextFireTimeAsync` and
`GetOverdueSchedulesAsync`, which returns `ScheduleOverdueReading.None` when nothing is overdue and `null` when it
cannot read.

{verified: OwnershipByMapClaimSqlTests.InMapMode_AScheduleWithNoLedgerRow_FiresOnItsPartitionsOwnerOnlyAsync, OwnershipByMapClaimSqlTests.InMapMode_TheNextFireTime_IsTheOwnedPartitionsSchedule_WithNoLedgerRowAsync, OwnershipByMapClaimSqlTests.InMapMode_TheDuePoll_RingsForTheOwnedPartitionsSchedule_WithNoLedgerRowAsync, TemporalScheduleOwnerlessClaimSqlTests.DueSchedule_OnAStreamNothingHasWritten_FiresOnce_AndPinsItsStreamToTheClaimerAsync, TemporalScheduleOwnerlessClaimSqlTests.DueSchedule_WhoseStreamIsPinnedToAnotherLiveInstance_IsLeftToThatInstanceAsync, TemporalScheduleOwnerlessClaimSqlTests.OwnerlessSchedule_ClaimedConcurrently_FiresExactlyOnceAsync, PgScheduleClaimerIntegrationTests.ACronScheduleCreatedOnAFreshStream_FiresOnceAcrossTwoInstancesAsync, ScheduleWorkerOverdueTests.CheckOverdue_AScheduleOverdueBeyondTheBound_WarnsOnce_AndPublishesItAsync, ScheduleWorkerOverdueTests.CheckOverdue_AnUnknownReading_LeavesTheGaugesEmptyAsync}

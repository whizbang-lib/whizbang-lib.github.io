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
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxDrainWorkerCoverageTests.UndeliverableOccurrence.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxDrainWorkerBranchCoverageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/HostedScheduleOccurrenceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/HostedUnreadableOccurrenceTests.cs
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
hands a schedule occurrence to the receptors registered for its type at `PreOutboxInline`, which is where the built-in
schedule receptors (scheduled erasure, scheduled prefix truncate, the scheduled integrity checks) register, and where
your own receptor for an occurrence type registers too.

```mermaid{caption="A fired occurrence's one delivery path: the claim writes it to the outbox, and the outbox drain asks the pre-fire hook, applies the run-as principal, and hands it to the receptor before the row is completed." tests=["HostedScheduleOccurrenceTests.AScheduledPrefixTruncate_AndAScheduledIntegrityCheck_AreDeliveredByTheHostedPipelineAsync", "HostedScheduledErasureTests.TheHostsScheduleWorker_FiresTheOccurrence_ThePipelineDeliversIt_AndTheSubjectIsErasedAsync", "HostedScheduledErasureTests.UnderShippedMessageSecurity_TheHookIsAskedFirst_ASkippedErasureNeverRuns_AndTheOtherRunsAsItsPrincipalAsync"]}
flowchart LR
  W[ScheduleWorker] -->|claim: due schedule| O[(Outbox: occurrence)]
  O --> D[Outbox drain]
  D -->|1. pre-fire hook| H{Proceed?}
  H -->|skip or cancel| X[Completed, not delivered]
  H -->|defer| L[Left for its new time]
  H -->|proceed| P[2. run-as principal applied]
  P --> R[3. receptor at PreOutboxInline]
  R -->|succeeds| C[Row completed]
  R -->|fails| F[Reported failed, tried again]
```

Three rules follow from that being the occurrence's **only** delivery:

| Rule | What happens | Why |
|---|---|---|
| A failing receptor leaves the occurrence undelivered | The row is reported failed and not completed, so it is tried again | For a message that is also sent, the transport delivers it, so a failing pre-outbox receptor only records the failure. An occurrence has no other delivery: completing it would lose the work it was fired for |
| Retries are bounded | Each failure charges an attempt; past `Whizbang:Workers:OutboxDrain:MaxOutboxAttempts` (10 by default) the row is moved to dead letters, like any outbox row | A receptor that can never succeed must not retry forever |
| Only occurrences are treated this way | Any other row with no destination (an event stored for the event store only) is passed over, as before, and its metadata is not parsed | Its receptors already ran when it was dispatched |

{verified: OutboxDrainWorkerCoverageTests.OnlyARowWithADestination_OrADestinationlessScheduleOccurrence_ReachesTheOutboxStagesAsync, OutboxDrainWorkerCoverageTests.ADestinationlessOccurrence_IsHandedToTheReceptorsAtPreOutboxInlineAsync, OutboxDrainWorkerCoverageTests.AnOccurrenceWhoseReceptorFails_IsNotCompleted_AndIsReportedFailed_OnTheSingleRowPathAsync, OutboxDrainWorkerCoverageTests.AnOccurrenceWhoseReceptorFails_IsLeftOutOfTheBatch_WhileItsNeighborIsPublished_OnTheBulkPathAsync, OutboxDrainWorkerCoverageTests.ARowWithADestination_WhoseReceptorFails_IsStillPublishedAndCompleted_OnBothPaths_OccurrenceOrNotAsync, OutboxDrainWorkerBranchCoverageTests.AScheduleOccurrencePastTheAttemptLimit_IsDeadLettered_AndIsHandedToNoReceptorAgainAsync}

The outbox drain runs only in a service that has a transport: a transport package registers the publish strategy the
drain needs. A service with no transport logs that its outbox drain is disabled at startup, and its occurrences wait
in the outbox. In a test host, `AddDrainingInMemoryOutbox` (in `Whizbang.Testing`, internal to this repository's
tests) registers the in-memory wire and a publish strategy over it.

### An occurrence that cannot be delivered {#an-occurrence-that-cannot-be-delivered}

An occurrence can also fail before any receptor is asked. It is never completed as delivered, because completing it
deletes it with its work undone ([#3285](https://github.com/whizbang-lib/whizbang/issues/3285)):

| What is wrong | What happens | Why |
|---|---|---|
| The serializer refuses its payload: the running build has no registration for its type (`SerializerRegistrationMissing`), or the JSON is malformed (`SerializationError`) | It is dead-lettered with its body on the first attempt | A retry on the same build is refused the same way, so none is spent. An [unreadable inbox message](/v1.0.0/messaging/transports/transport-consumer#unreadable-messages) is treated the same way, under the same reasons |
| Its payload could not be read for another cause, such as a key store that did not answer | It is reported failed, retried with backoff, and dead-lettered past the attempt limit, like one whose receptor fails | The next attempt can succeed |
| The service registers no `IReceptorInvoker` | The same as above | Nothing in the service can receive it. A deployment that registers one delivers it |

The recorded reason names the occurrence's message id, its type and the cause. Without a dead-letter store, or when the
move to it fails, a refused occurrence takes the second row's path under its own reason.

- **Recovery.** An occurrence dead-lettered for a missing registration is replayed once by the first start of a later
  build, with no operator action
  ([a missing registration is replayed after a deploy](/v1.0.0/operations/dead-letter-queue/recovery#a-missing-registration-is-replayed-after-a-deploy)).
  A malformed one is held for review, and an operator can release it. A recovered occurrence is still an occurrence: it
  goes through the pre-fire hook and runs as its schedule's principal.
- **At-most-once schedules.** A refused occurrence reached no receptor, so replaying it does not deliver it twice. A
  failure that is reported parks an at-most-once occurrence instead of retrying it, as a failing receptor does.
- **Run history.** Every reported failure adds a failed row to `wh_schedule_runs`, whatever caused it. A move to dead
  letters adds none, for any occurrence: look for it in `wh_dead_letters`, whose `source_id` is the run's
  `occurrence_id`.
- **A message that is also sent** is published and completed as before, even when this service cannot read its payload:
  its transport delivers it. That includes an occurrence with a destination.
- **A type no receptor handles.** A readable occurrence with no receptor at the outbox stages is completed. Nothing in
  the service asked for it, and an occurrence of an event type is already in the event store. An unreadable one is not:
  its type cannot be resolved, so the service cannot tell that no receptor handles it.

{verified: OutboxDrainWorkerCoverageTests.AnOccurrenceWhosePayloadIsRefused_IsDeadLettered_NeverCompletedAsync, OutboxDrainWorkerCoverageTests.ARefusedOccurrence_DoesNotHoldItsStream_OnceItIsDeadLetteredAsync, OutboxDrainWorkerCoverageTests.AnOccurrenceWhosePayloadCouldNotBeReadThisTime_IsReportedFailed_AndItsStreamWaitsAsync, OutboxDrainWorkerCoverageTests.ARefusedOccurrence_ThatCannotBeDeadLettered_IsReportedFailedUnderItsReasonAsync, OutboxDrainWorkerCoverageTests.AnOccurrence_WithNoReceptorInvokerRegistered_IsReportedFailed_NotCompletedAsync, OutboxDrainWorkerCoverageTests.ASentMessage_IsPublishedWhateverBecameOfItsPayload_OnBothPathsAsync, OutboxDrainWorkerCoverageTests.AnOccurrenceNoReceptorHandles_IsCompleted_OnBothPathsAsync, HostedUnreadableOccurrenceTests.AnOccurrenceTheBuildCannotRead_IsDeadLettered_AndDeliveredByTheBuildThatCanAsync}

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

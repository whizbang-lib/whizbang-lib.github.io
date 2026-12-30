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
  - src/Whizbang.Data.Postgres/Migrations/1610_ARegisteredScheduleIsLeftAloneWhenItsDefinitionIsUnchanged.sql
  - src/Whizbang.Data.Postgres/Migrations/1611_AScheduleCanSkipAFireWhileItsLastOneIsPending.sql
  - src/Whizbang.Data.Postgres/Migrations/1612_AScheduleKeepsItsRunsForItsOwnTime.sql
  - src/Whizbang.Data.Postgres/Migrations/1613_AScheduledEventHonorsItsEphemeralMode.sql
  - src/Whizbang.Data.Postgres/Migrations/1614_AnOccurrenceFiresUnderItsTypesCurrentName.sql
  - src/Whizbang.Core/Temporal/ScheduleDefinition.cs
  - src/Whizbang.Core/Temporal/ScheduleUpdate.cs
  - src/Whizbang.Core/Temporal/ScheduleSummary.cs
  - src/Whizbang.Core/Temporal/ScheduledEventMode.cs
  - src/Whizbang.Core/Temporal/ScheduledTypeNames.cs
  - src/Whizbang.Data.Postgres/Notifications/PgScheduleManager.cs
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
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ScheduleRegistrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SchedulePartitionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ScheduleSkipWhilePendingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ScheduleRunRetentionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EphemeralScheduleTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ScheduleEventTypeIdentityTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Temporal/ScheduledEventModeTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Temporal/ScheduledTypeNamesTests.cs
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

## Registering a schedule {#registering-a-schedule}

A schedule is registered with `IScheduleManager.CreateAsync`, usually at every start of every instance, under a key that
names it. Frequent recurring work typically sets three options beside its cadence:

```csharp{title="A frequent recurring schedule" description="A poll every minute that skips a fire while the last one is pending and keeps its run history for sixty days" framework="NET10" category="Core Concepts" difficulty="INTERMEDIATE" tags=["temporal", "schedules", "recurring"] tests=["ScheduleSkipWhilePendingTests.ADueFire_WhileTheLastOccurrenceIsPending_IsSkipped_Recorded_AndNotMadeUpForAsync", "ScheduleRunRetentionTests.TheSweep_KeepsAScheduleRunsForItsOwnTime_OrTheServicesWhenItNamesNoneAsync"]}
await schedules.CreateAsync(new ScheduleDefinition {
  Key = "stock-level-poll",
  StreamId = StockPoll.ControlStreamId,                 // a stream of its own, the same at every start
  EventType = TypeNameFormatter.Format(typeof(StockPollDue)),
  Kind = RecurrenceKind.Interval,
  Interval = TimeSpan.FromMinutes(1),
  AuthorityPrincipalId = StockPoll.PrincipalId,         // the same on every instance
  SkipWhilePending = true,
  RunRetention = TimeSpan.FromDays(60),
}, cancellationToken);
```

| Option | Default | What it does |
|---|---|---|
| `SkipWhilePending` | `false` | [Skips a fire](#skipping-a-fire-while-the-last-one-is-pending) that comes due while the last occurrence is still pending |
| `RunRetention` | the service's window | [How long the schedule's runs are kept](#how-long-runs-are-kept) |
| `PartitionNumber` | the stream's partition | [Which partition's owner fires it](#a-schedules-partition) |
| `Ephemeral` | `false` | Makes the occurrences of a command type [ephemeral](#ephemeral-occurrences); an event type declares `[Ephemeral]` instead |

### Registering it again {#registering-a-schedule-again}

A registration under a key that exists is compared with the stored schedule. When a schedule fires is its **cadence**: the
kind, the interval, the cron expression, the time zone and `StartAt`.

| The stored schedule | The registration | What happens |
|---|---|---|
| Recurring | Unchanged | Nothing: the row is not written and its next fire stays |
| Recurring | Same cadence, something else changed (payload, scope, principal, bounds, options) | The change is taken; the next fire stays |
| Recurring | Another cadence | The change is taken and the next fire is computed from now |
| Paused, of any kind | Any | It stays paused; a changed definition is taken, for when it is resumed |
| Completed, recurring | Unchanged cadence and bounds | It stays completed |
| Completed, recurring | Another cadence, `UntilAt` or `MaxOccurrences` | It is active again, from now |
| Canceled | Any | It is active again, from now |
| A one-shot, fired or not | Any | It is armed at the time the registration gives |

| Choice | Why | Verified |
|---|---|---|
| An unchanged recurring schedule is left alone. | Every instance registers at every start. Computing the next fire from now each time meant that instances restarting less than one interval apart kept pushing it back, so a rollout could stall a schedule. | {verified: ScheduleRegistrationTests.AnUnchangedRecurringSchedule_KeepsItsNextFire_AndIsNotWrittenAsync, ScheduleRegistrationTests.AnUnchangedCronSchedule_WithAFixedStart_KeepsItsNextFireAsync, ScheduleRegistrationTests.ManyInstances_RegisteringANewKeyAtOnce_CreateItOnceAsync} |
| Only the cadence moves the next fire. | A principal or a payload may differ between instances or releases, and is no reason to move a fire. | {verified: ScheduleRegistrationTests.InstancesRegisteringInTurn_EachUnderItsOwnPrincipal_NeverMoveTheNextFireAsync, ScheduleRegistrationTests.AChangedPayload_TakesEffect_WithoutMovingTheNextFireAsync, ScheduleRegistrationTests.AChangedInterval_IsRecomputedFromNowAsync} |
| A pause is ended by `ResumeAsync` only. | An operator pauses a schedule for a reason a restart knows nothing about. | {verified: ScheduleRegistrationTests.APausedSchedule_StaysPaused_AndAChangedDefinitionIsStillTakenAsync, ScheduleRegistrationTests.APausedOneShot_StaysPaused_AndTakesItsNewTimeAsync} |
| A cancel is undone by a registration. | The application cancels its own schedule (a check turned off) and registers it when it is wanted again. **To hold a schedule an application registers at every start, pause it.** | {verified: ScheduleRegistrationTests.ACanceledRecurringSchedule_RegisteredAgainUnchanged_IsActive_AndStartsAfreshAsync} |
| A one-shot is always armed. | Setting a saga deadline or a scheduled erasure again means "at this time", whatever became of the last one. | {verified: ScheduleRegistrationTests.ASagaDeadline_SetAgainAfterItFiredOrWasCanceled_IsArmedAtTheNewTimeAsync} |
| A recurring schedule that reached its bounds stays completed. | Registering it again fired it once more past its bound at every restart. | {verified: ScheduleRegistrationTests.ACompletedRecurringSchedule_StaysCompletedUnchanged_AndIsReopenedByAChangedBoundAsync} |

`StartAt` is part of the cadence, so give a recurring schedule a fixed one or none: a start computed at each startup
("now plus five minutes") is a changed definition every time. The start is recorded from migration 1610 on, so a
schedule that names one, stored by an earlier release, is taken as changed the first time it is registered.

`UpdateAsync` recomputes the next fire, as before, and what it sets is what the next registration is compared with. An
option it does not name (`SkipWhilePending`, `RunRetention`) stays as it is.
{verified: ScheduleRegistrationTests.ADefinitionSetByAnUpdate_IsWhatTheNextRegistrationIsComparedWithAsync}

### Skipping a fire while the last one is pending {#skipping-a-fire-while-the-last-one-is-pending}

A receptor slower than its schedule leaves a queue of ticks behind it. With `SkipWhilePending`, a fire that comes due
while the schedule's last occurrence is still pending stores nothing: the run history records one skipped run that names
the occurrence it waited for, and the schedule moves to its first fire still to come. The skipped fire is not made up
for and does not count toward `MaxOccurrences`.

**Pending** means the occurrence is still to be handled: waiting in the outbox, being delivered, deferred by the
[pre-fire hook](#the-pre-fire-hook), or waiting for its next try after a failure.

| Choice | Why | Verified |
|---|---|---|
| An occurrence that was completed, dead-lettered or lost is not pending, and neither is a failed at-most-once one, which is never tried again. | None of them will ever complete, so waiting for one would stop the schedule for good. | {verified: ScheduleSkipWhilePendingTests.OnceTheLastOccurrenceIsCompleted_TheNextFireIsStoredAsync, ScheduleSkipWhilePendingTests.OnceTheLastOccurrenceIsDeadLettered_TheNextFireIsStoredAsync, ScheduleSkipWhilePendingTests.WhenTheLastOccurrenceIsLost_TheNextFireIsStoredAsync, ScheduleSkipWhilePendingTests.WhenAnAtMostOnceOccurrenceFailed_TheNextFireIsStoredAsync, ScheduleSkipWhilePendingTests.WhileAFailedOccurrenceWaitsForItsRetry_FiresAreSkippedAsync} |
| Every fire missed while waiting is one skip, whatever the misfire policy. | Replaying them (`CatchUp`) would build the queue the option exists to avoid. | {verified: ScheduleSkipWhilePendingTests.FiresMissedWhilePending_AreSkippedInOneStep_UnderEveryMisfirePolicyAsync, ScheduleSkipWhilePendingTests.ASkipThatReachesTheEndBound_CompletesTheScheduleAsync} |
| A one-shot ignores the option, and a manual trigger is not waited for. | A one-shot's fire is the only one it has, and `TriggerNowAsync` leaves the cadence as it was. | {verified: ScheduleSkipWhilePendingTests.AOneShot_ArmedAgainWhileItsLastOccurrenceIsPending_StillFiresAsync, ScheduleSkipWhilePendingTests.ATriggeredOccurrence_IsExtra_AndTheNextFireDoesNotWaitForItAsync} |
| It is off by default. | Work where every occurrence matters (a daily report) must not lose one. | {verified: ScheduleSkipWhilePendingTests.WithoutTheOption_EveryDueFireIsStoredAsync} |
| The last occurrence is recorded on the schedule in the update a fire already makes, and looked up in the outbox by its primary key. | The claim is a hot path: it gains no write, and a schedule without the option gains no read. | {verified: ScheduleSkipWhilePendingTests.WhetherTheLastOccurrenceIsPending_IsReadThroughTheOutboxPrimaryKeyAsync} |

### How long runs are kept {#how-long-runs-are-kept}

Every fire, skip and failure is a row in `wh_schedule_runs`. Maintenance removes rows older than the service's window
(`Whizbang:Workers:Maintenance:Retention:ScheduleRunDays`, 30 days), or than the schedule's own `RunRetention` when it
names one: a schedule that fires every minute may keep a week, and one that fires each quarter two years. A schedule's
newest run is never removed, however short the time.
{verified: ScheduleRunRetentionTests.TheSweep_KeepsAScheduleRunsForItsOwnTime_OrTheServicesWhenItNamesNoneAsync, ScheduleRunRetentionTests.TheSweep_NeverRemovesTheNewestRun_HoweverShortTheTimeAsync, ScheduleRunRetentionTests.RunsOfAScheduleThatIsNoLongerStored_AreKeptForTheServicesTimeAsync, ScheduleRunRetentionTests.ARetentionThatIsNotPositive_IsRefusedAsync}

### Ephemeral occurrences {#ephemeral-occurrences}

An occurrence is stored as the dispatcher would store it: when its event type is
[`[Ephemeral]`](../events/ephemeral-events), the occurrence is ephemeral and its body is removed once it is handled, or
after the type's time to live. Nothing is set on the schedule. An occurrence type that is a command has no ephemeral mode
of its own; set `Ephemeral` on the definition for it.

| Choice | Why | Verified |
|---|---|---|
| The mode is decided when the schedule is registered and stored with it. | The database fires schedules and has no event types to ask. A schedule an earlier release stored fires permanent occurrences until it is registered again. | {verified: EphemeralScheduleTests.AnOccurrenceOfAnEphemeralType_IsStoredEphemeral_AndItsBodyIsRemovedOnceHandledAsync, EphemeralScheduleTests.ATypeWithATimeToLive_KeepsItsBodyForThatLongAsync, EphemeralScheduleTests.AManualTrigger_StoresAnEphemeralOccurrenceTooAsync, ScheduledEventModeTests.ATypeAKeyedPerspectiveKeepsWhole_IsPermanentWhateverIsAskedAsync} |
| On a stream that already holds permanent events the occurrences stay permanent, and a warning names the schedule. | A stream holds one kind of event ([WHIZ133](../../operations/diagnostics/whiz133)), so every ephemeral occurrence there would be refused and the schedule would do nothing. Register the schedule with a new `StreamId` to make it ephemeral. | {verified: EphemeralScheduleTests.AScheduleOnAStreamThatHoldsPermanentTicks_KeepsFiringPermanentOnes_AndSaysSoAsync, EphemeralScheduleTests.AScheduleTheEarlierReleaseStored_FiresPermanentEvents_UntilItIsRegisteredOnAnotherStreamAsync} |
| The framework's integrity checks are ephemeral and moved to a new control stream. | Their old control stream holds the permanent ticks of every earlier release. | {verified: EphemeralScheduleTests.TheIntegrityChecks_FireEphemeralTicks_OnANewControlStream_ThroughARollingDeployAsync} |
| A [scheduled prefix truncate](../events/ephemeral-events#scheduling-a-prefix-truncate) stays permanent. | It runs on a stream the application chose. An ephemeral occurrence would make that stream refuse the application's own permanent events from then on. | {verified: EphemeralScheduleTests.AScheduledTruncate_OnTheApplicationsOwnStream_StaysPermanent_AndKeepsFiringAsync} |
| Scheduled erasures and saga deadlines stay permanent. | An erasure happens once per subject, so it does not build up, and an ephemeral event is not audited. A deadline fires on its saga's own stream. | {verified: EphemeralScheduleTests.AScheduledErasure_AndASagaDeadline_StayPermanentAsync} |

## An event type that is renamed {#an-event-type-that-is-renamed}

A schedule may be set months before it fires, and its event type renamed meanwhile. The schedule records the type's name
and its [pinned id](../identity/pinned-identity), and a rename leaves the pinned id as it is. When the schedule fires, the
instance that claims it stores the occurrence under the name the type has in **its** release. The names come from the
[pinned-type ledger](../identity/pinned-type-ledger)'s former names, which a rename already has to record
([WHIZ120](../../operations/diagnostics/whiz120)).

| Choice | Why | Verified |
|---|---|---|
| An occurrence fires under its type's current name. | Its receptors receive it under either name, because the payload is read through the type's former names. Its perspectives do not: they are queued by the stored name, so under a former one none of them saw the event. | {verified: ScheduleEventTypeIdentityTests.AFireOfARenamedType_ReachesThePerspectivesOfTheTypeAsync, ScheduleEventTypeIdentityTests.AFire_StoresItsOccurrenceUnderTheNameTheTypeHasNowAsync, ScheduleEventTypeIdentityTests.AManualTrigger_DoesTheSameAsync, HostedScheduleOccurrenceTests.AOneShotSetBeforeItsTypeWasRenamed_ReachesTheReceptorOfTheRenamedTypeAsync} |
| The claiming instance brings its own names. | While both releases run, each fires the name it can read itself. A name read from the database would be the new release's for both. | {verified: ScheduleEventTypeIdentityTests.AnInstanceThatDoesNotKnowTheRename_FiresUnderTheStoredNameAsync} |
| A type without a pinned id, and a schedule an earlier release stored and nothing registered since, fire under the stored name. | There is nothing to recognize the type by. Pin the type and register the schedule again before renaming it. | {verified: ScheduleEventTypeIdentityTests.AScheduleWithNoPinnedId_FiresUnderTheStoredNameAsync} |

### Finding schedules by event type {#finding-schedules-by-event-type}

`IScheduleManager.FindByEventTypeAsync(pinnedId)` answers every schedule of an event type, in every status, with its id,
its key and its `ScheduleStatus`. Use it to find schedules your application registered and no longer wants, whatever the
type was called when they were set. It throws when the database cannot be reached, so "none" always means none.
{verified: ScheduleEventTypeIdentityTests.TheSchedulesOfAnEventType_AreFoundByItsPinnedId_WithTheirIdKeyAndStatusAsync, ScheduleEventTypeIdentityTests.WithNoConnection_TheQuestionIsNotAnsweredEmptyAsync, ScheduleEventTypeIdentityTests.AScheduleTheEarlierReleaseStored_IsFoundOnceItIsRegisteredAgain_AndKeepsItsIdThroughARollingDeployAsync, ScheduleEventTypeIdentityTests.TheFrameworksOwnSchedules_CarryTheirTypesPinnedIdAsync}

While two releases of the application run, one may still want what the other no longer configures, so cancel what you
find only once every live instance runs the same release.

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

Four rules follow from that being the occurrence's **only** delivery:

| Rule | What happens | Why |
|---|---|---|
| A failing receptor leaves the occurrence undelivered | The row is reported failed and not completed, so it is tried again | For a message that is also sent, the transport delivers it, so a failing pre-outbox receptor only records the failure. An occurrence has no other delivery: completing it would lose the work it was fired for |
| Retries are bounded | Each failure charges an attempt; past `Whizbang:Workers:OutboxDrain:MaxOutboxAttempts` (10 by default) the row is moved to dead letters, like any outbox row | A receptor that can never succeed must not retry forever |
| A waiting occurrence holds its stream | An occurrence whose receptor failed, or that the pre-fire hook deferred, stops its stream for the rest of the drain cycle: the rows behind it on that stream are not published ahead of it, whether the transport publishes one row at a time or in batches. Rows of other streams go out as usual, and a skipped or canceled occurrence holds nothing | A stream's rows are delivered in order. Publishing past a row that is still waiting would complete later work before the work it follows |
| Only occurrences are treated this way | Any other row with no destination (an event stored for the event store only) is passed over, as before, and its metadata is not parsed | Its receptors already ran when it was dispatched |

{verified: OutboxDrainWorkerCoverageTests.OnlyARowWithADestination_OrADestinationlessScheduleOccurrence_ReachesTheOutboxStagesAsync, OutboxDrainWorkerCoverageTests.ADestinationlessOccurrence_IsHandedToTheReceptorsAtPreOutboxInlineAsync, OutboxDrainWorkerCoverageTests.AnOccurrenceWhoseReceptorFails_IsNotCompleted_AndIsReportedFailed_OnTheSingleRowPathAsync, OutboxDrainWorkerCoverageTests.AnOccurrenceWhoseReceptorFails_IsLeftOutOfTheBatch_WhileItsNeighborIsPublished_OnTheBulkPathAsync, OutboxDrainWorkerCoverageTests.ARowWithADestination_WhoseReceptorFails_IsStillPublishedAndCompleted_OnBothPaths_OccurrenceOrNotAsync, OutboxDrainWorkerBranchCoverageTests.AScheduleOccurrencePastTheAttemptLimit_IsDeadLettered_AndIsHandedToNoReceptorAgainAsync, OutboxDrainWorkerCoverageTests.ADeferredOccurrence_HoldsTheRowsBehindItOnItsStream_WhileAnotherStreamIsPublished_OnTheBulkPathAsync, OutboxDrainWorkerCoverageTests.AnOccurrenceWhoseReceptorFails_HoldsTheRowsBehindItOnItsStream_WhileAnotherStreamIsPublished_OnTheBulkPathAsync, OutboxDrainWorkerCoverageTests.ADroppedOccurrence_HoldsNothing_AndTheRowBehindItOnItsStreamIsPublished_OnTheBulkPathAsync, OutboxDrainWorkerCoverageTests.AStreamStoppedOnTheSingleRowPath_ByAFailedOrDeferredOccurrence_StaysStoppedForTheRestOfTheCycleAsync}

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

### A schedule's partition {#a-schedules-partition}

A schedule is stored under its stream's partition, the number the stream's own work is claimed by, unless its definition
names another (`PartitionNumber`). Schedules therefore spread over the instances as streams do, and a schedule fires on
the instance that handles its occurrences.

| Choice | Why | Verified |
|---|---|---|
| The default is the stream's partition. | It was `0`, so with ownership by map one instance fired every schedule that did not name a partition. | {verified: SchedulePartitionTests.WithNoneNamed_ItIsTheStreamsPartition_UnderTheConfiguredCountAsync, OwnershipByMapClaimSqlTests.InMapMode_SchedulesThatNameNoPartition_AreFiredByTheirStreamsOwners_NotAllByOneInstanceAsync} |
| A partition the definition names is used as it is, `0` included. | Naming one pins schedules together on purpose. | {verified: SchedulePartitionTests.APartitionTheDefinitionNames_IsUsedAsItIs_ZeroIncludedAsync} |
| The number is stored with the schedule, and a schedule stored before keeps its own until it is next registered. | An instance of an earlier release reads the stored number to arm its timer. Every number has an owner, so no schedule stops firing meanwhile. | {verified: SchedulePartitionTests.AScheduleStoredByTheEarlierRelease_StillFires_AndMovesWhenItIsNextRegistered_WithoutMovingItsFireAsync, SchedulePartitionTests.DuringARollingDeploy_TheEarlierReleasesRegistration_DoesNotMoveItBack_ButOneItNamesIsTakenAsync} |

### The legacy mode {#the-legacy-mode}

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
| Failed | Its last attempt failed; the row carries the error message and stack trace. A later attempt replaces it |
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

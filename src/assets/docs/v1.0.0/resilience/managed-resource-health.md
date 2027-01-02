---
title: Managed-Resource Health
pageType: guide
version: 1.0.0
category: Resilience
order: 2
description: State-relative health for the resources Whizbang manages — migrating and paused states are healthy by default
tags: 'health, liveness, readiness, migration, resilience, kubernetes'
codeReferences:
  - src/Whizbang.Core/Health/IWhizbangHealthSource.cs
  - src/Whizbang.Core/Health/HealthPolicy.cs
  - src/Whizbang.Core/Health/WhizbangHealthAggregator.cs
  - src/Whizbang.Hosting.AspNet/WhizbangManagedHealthCheck.cs
  - src/Whizbang.Core/Health/ComponentHealth.cs
  - src/Whizbang.Core/Health/ConnectivityHealthSource.cs
  - src/Whizbang.Core/Health/SchemaHealthSource.cs
  - src/Whizbang.Core/Health/WorkerHealthSource.cs
  - src/Whizbang.Core/Health/StoredFormHealthSource.cs
  - src/Whizbang.Core/Health/WhizbangHealthOptions.cs
  - src/Whizbang.Core/Health/WhizbangHealthServiceCollectionExtensions.cs
  - src/Whizbang.Hosting.AspNet/WhizbangManagedHealthCheckExtensions.cs
  - src/Whizbang.Core/Transports/ITransport.cs
  - src/Whizbang.Core/Offloads/IMessageBodyStore.cs
  - src/Whizbang.Core/Observability/BacklogAgeWorker.cs
  - src/Whizbang.Core/Health/BacklogAgeHealthSource.cs
  - src/Whizbang.Core/Transports/IBacklogPeek.cs
  - src/Whizbang.Transports.AzureServiceBus/AzureServiceBusTransport.cs
  - src/Whizbang.Core/Health/StartupPipelineHealthSource.cs
  - src/Whizbang.Core/Health/RoleAssignmentHealthSource.cs
  - src/Whizbang.Core/Health/InstanceAssignmentHealthSource.cs
  - src/Whizbang.Core/Health/DamagedIndexHealthSource.cs
  - src/Whizbang.Core/Configuration/ProcessWideOptionsBinding.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Health/HealthProbeMustAlwaysAnswerTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Health/WhizbangHealthAggregatorTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Health/SchemaHealthSourceTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Health/WorkerHealthSourceTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Health/StoredFormHealthSourceTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Health/ConnectivityHealthSourceTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Health/TransportHealthWiringTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Health/OffloadHealthWiringTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Health/WhizbangHealthDiTests.cs
  - tests/Whizbang.Hosting.AspNet.Tests/WhizbangManagedHealthCheckTests.cs
  - tests/Whizbang.Hosting.AspNet.Tests/AddWhizbangAspNetTurnkeyTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EventStoreHealthSourceIntegrationTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Health/RoleAssignmentHealthSourceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StartupHealthWhileMigratingTests.cs
  - tests/Whizbang.Core.Component.Tests/Health/WhizbangHealthAggregatorFaultWindowTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Health/HealthSourceCeilingTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Health/WhizbangHealthAggregatorCoverageTests.cs
  - tests/Whizbang.Hosting.AspNet.Component.Tests/SharedDependencySlowdownTests.cs
  - tests/Whizbang.Core.Tests/Configuration/ProcessWideOptionsBindingTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/DamagedIndexRepairStepTests.cs
verifiedAgainstCommit: 08f4f694a
verifiedDate: 2026-12-09
---

# Managed-Resource Health

Whizbang manages infrastructure on your behalf — the event-store database, the message transport, the
body-offload store, the worker pipeline, schema initialization. **Health for those resources is
*state-relative*:** a resource that is intentionally `Starting`, `Migrating`, or `PausedByDesign` is
operating *correctly for the state it is in* — it is **healthy**, not failing. Only the resource can
say whether it is genuinely broken; the framework decides what each state *means* for a probe.

This is why a long non-blocking startup migration no longer rolls a pod back: the readiness check
reports **ready** while migrating (by default), instead of failing and letting a deploy pipeline give
up and revert.

## Turnkey — you get this by default

When the ASP.NET hosting package is present, `AddWhizbang()` folds in
[`AddWhizbangAspNet()`](database-availability-middleware) automatically, which registers two health
checks over every managed resource:

- a **liveness** check tagged `live` (never fails for an intentional state), and
- a **readiness** check tagged `ready` (migrating ⇒ ready by default).

Map them the usual way (`/alive` → `live`, `/health` → `ready`) and a migrating host answers `/alive`
green and `/health` ready — no rollback, no extra code.

## The two layers

**1. A health source per managed resource.** Each resource reports its own state via
`IWhizbangHealthSource`, judged against the current [lifecycle phase](managed-resource-run-control)
(which it reads) — only the resource knows whether, in this phase, it is *supposed to be running*
(report real health) or *supposed to be off* (report healthy-by-design):

```csharp{title="Health source contract" description="Each managed resource reports its own state, phase-aware" category="Implementation" difficulty="BEGINNER" tags=["Resilience","Health"] tests=["WhizbangHealthAggregatorTests.LenientDefault_Migrating_IsDegradedButServingAsync","SchemaHealthSourceTests.FaultedPhase_ReportsDegradedWarningAsync","SchemaHealthSourceTests.HaltedPhase_ReportsFaultedFailureAsync"]}
public enum ComponentState {
  Operational, Starting, Connecting, Migrating,   // coming up / migrating (intentional)
  PausedByDesign, Draining,                        // intentionally off / finishing in-flight
  Degraded, Faulted                               // impaired / genuinely broken
}

public interface IWhizbangHealthSource {
  string Component { get; }                                   // "schema", "workers", "event-store", …
  ValueTask<ComponentHealth> ReportAsync(CancellationToken ct);   // reads IWhizbangLifecycleState
}
```

Whizbang ships the sources for what it owns: `SchemaHealthSource` (→ `Connecting`/`Migrating` while the
gate is closed, → `Degraded` during the fault-record window of a failed migration, → `Faulted` only once
the lifecycle settles in `Halted` — a warning-then-failure escalation), `WorkerHealthSource`
(→ `PausedByDesign` while held, `Draining` on stop), and `ConnectivityHealthSource` — the reusable phase-aware reachability probe drivers
wire for the **event-store DB, transport, and offload**. An `AlwaysRequired` resource (the DB) reports a
failed probe as `Faulted` **even during a migration** (the migration needs it, so the depended-on
dependency is never masked); the failure is an observation of a shared dependency, so readiness holds it at
`Degraded` for the [fault window](#the-fault-window) before it counts; a `RequiredWhenRunning` resource (transport, offload) is only probed while
`Running`. Register your own with `services.AddWhizbangHealthSource<T>()` — you never hand-roll a naive
`SELECT count(*)` that a migration would make fail.

The worker pipeline also registers `StoredFormHealthSource` as the `perspective-stored-forms` component:
`Degraded`, never `Faulted`, while any perspective stream holds a stored document no reader of this
release takes, with the count and the first stream's path and refusal in the detail. The rows are parked
with backoff in the database rather than lost, so the service serves; the component is what makes the
condition visible after the log line scrolled away. See
[when a row cannot be read](../operations/infrastructure/migrations#when-a-row-cannot-be-read).
{verified: StoredFormHealthSourceTests.NothingUnreadableIsOperationalAsync, StoredFormHealthSourceTests.AnUnreadableStreamIsDegradedWithDetailAsync, StoredFormHealthSourceTests.TheWorkerPipelineRegistersTheSourceAsync}

Most surfaces now have **real** probes: **event-store/DB** (`SELECT 1` in the Postgres driver),
**transport** (broker connectivity via `ITransport.CheckConnectivityAsync` — RabbitMQ `IConnection.IsOpen`,
Service Bus `!ServiceBusClient.IsClosed`), and **offload** (`IMessageBodyStore.CheckConnectivityAsync` — a
blob-service round-trip; in-memory stores are always reachable). Each is registered *smartly*: a real probe
when the driver is present, an assumed-healthy placeholder when it isn't (single-service apps with no
transport/offload). **signal-bus** stays assumed-healthy — its real dependency is the same Postgres the
event-store source already probes (`wh_signals` + `LISTEN/NOTIFY`), so a DB outage surfaces there. Surfaces
still on placeholders use `ConnectivityHealthSource.AssumedHealthy`: hard-coded healthy but phase-aware, so
they appear in the health model and never fail readiness.

**2. The framework maps state → status via policy.** `WhizbangHealthAggregator` runs every source
through its `HealthPolicy` and takes the worst status. The default policy is **Lenient**:

| State | Liveness | Readiness |
|---|---|---|
| Operational / Ready | Healthy | **Healthy** |
| Starting / Connecting / Migrating / PausedByDesign / Draining | Healthy | **Degraded** — HTTP 200, visible |
| Degraded | Healthy | Degraded |
| Faulted | Healthy | Unhealthy |

A `Faulted` that observes a shared dependency (a failed reachability probe, a source that does not answer, throws
or is canceled) reads `Degraded` until the [fault window](#the-fault-window) has passed. A `Faulted` that is this
instance's own state (a halted lifecycle, a failed blocking startup step) counts at once.

Intentional startup states report **Degraded, not Healthy and not Unhealthy** — the honest middle.
Unhealthy rolls deployments back: tooling that waits on readiness with a bounded timeout (helm's
default is three minutes) times out on any migration longer than that, punishing exactly the
deploys that carry schema changes. Plain Healthy has the mirror flaw: the migration is invisible on
every dashboard. Degraded is HTTP 200 — the rollout completes and the pod stays in rotation, with
the availability gate and [data-plane seams](../operations/workers/database-readiness#the-seam-level-barriers-reads-and-writes-hold-themselves)
refusing what genuinely cannot be served yet — while the state remains visible. The same reasoning
applies to the legacy opt-in `SchemaReadyHealthCheck`, which now reports Degraded (not hard
Unhealthy) while the schema gate is closed: one hard-Unhealthy check in an aggregate rolls
deployments back regardless of policy.

Liveness never fails for an intentional state under any policy — an intentional or dependency-fault
state must never restart the pod. A genuine `Faulted` (transport dropped while `Ready`, offload
unreachable) still fails readiness once it has lasted the fault window: the policy never masks a real fault, it only
refuses to call a brief one an outage.

`WaitingForAVersionHealthSource` is the `message-versions` component: how many messages wait for a version this service doesn't
have, and since when. It is Degraded once the oldest has waited a day. See
[what waits](../operations/dead-letter-queue/recovery#see-what-waits).

## Probes during a migration {#probes-during-a-migration}
{verified: StartupHealthWhileMigratingTests.HeldInMigrate_LivenessIsHealthy_AndReadinessSaysNotReadyWithTheStageAsync}

A migration can take longer than any probe timeout, so what Kubernetes sees while one runs is a design choice, locked
by a test that holds a real web host in Migrate (another session holds the schema lock) and probes it:

| Probe | While the instance is held in Migrate | Once it reaches Running |
|---|---|---|
| Liveness | 200, Healthy | 200, Healthy |
| Readiness, Lenient (the default) | 200, Degraded, naming the stage (`Migrate`) | 200, naming `Running` |
| Readiness, Strict | 503, Unhealthy, naming the stage (`Migrate`) | 200, naming `Running` |

- **Liveness is healthy, so a long migration is never restarted.** A migrating instance is alive; restarting it for not
  being ready would restart the migration, and the next attempt would be just as long.
- **Readiness answers at once.** The probes are answered before the host has finished starting: the ready service
  waits in `StartedAsync`, after every `StartAsync` (the web server's included) has returned, and the initializer
  migrates in the background (`NonBlockingSchemaInit`, the default). A probe never waits for the migration it reports.
- **The stage is named.** Readiness carries the [startup stage](#startup-stage), so an operator sees "Migrate" rather
  than an unexplained not-ready.

This is what lets the heartbeat [stay on the schema-ready gate](../operations/startup/startup-status#add-whizbang-worker)
rather than start before the migration: the instance tells Kubernetes it is alive and degraded from the first probe, so
nothing depends on the heartbeat to keep the pod from being restarted while the schema is migrated.

## Backlog age {#backlog-age}

The `backlog` component comes from the backlog-age duty (`BacklogAgeWorker`), which peeks each broker entity
this instance consumes from for its depth and the age of its oldest waiting message. It reports `Degraded`, never
`Faulted`, while any entity's oldest message is older than `BacklogAgeOptions.AgeThreshold` (15 minutes by
default), with the entity named in the detail: a backlog that old is a consumer that is not draining, which depth
alone cannot tell apart from a burst. An entity whose age cannot be read reports its depth with no age and does
not degrade health. See [`BacklogAgeOptions`](../operations/configuration/configuration-reference#backlogageoptions)
for the settings.
{verified: BacklogAgeDutyTests.PeekOnce_AgedBacklog_DegradesHealthNamingTheEntityAsync, BacklogAgeDutyTests.PeekOnce_FreshBacklog_StaysOperationalAsync, BacklogAgeDutyTests.PeekOnce_UnknownAge_DoesNotDegradeButIsReportedAsCapabilityGapAsync}

On Azure Service Bus the age comes from a peek at each subscription's oldest message. When that peek fails (a
missing permission, a deleted entity, a broker error), the failure is logged at Warning with the entity, the
exception type and its message, at most once every five minutes per entity, and the entity's depth is still
reported. Before, a failed peek looked the same as an empty entity.
{verified: AsbBacklogPeekFailureLoggingTests.PeekBacklogsAsync_HeadPeekThrows_LogsWarningWithEntityAndExceptionAsync, AsbBacklogPeekFailureLoggingTests.PeekBacklogsAsync_RepeatedFailures_LogOncePerIntervalAsync, AsbBacklogPeekFailureLoggingTests.PeekBacklogsAsync_FailuresOnTwoEntities_EachEntityLogsAsync, AsbBacklogPeekFailureLoggingTests.PeekBacklogsAsync_EmptyEntityHead_LogsNoWarningAsync}

## Startup stage {#startup-stage}

Once the instance has entered a [startup stage](../operations/startup/startup-status#startup-stages), the `startup`
component's detail leads with the stage's line, the same text the instance logs, followed by the startup
pipeline's own detail:

```text{title="The startup component's detail" description="The startup health component leads with the current startup stage line" category="Operations" difficulty="BEGINNER" tags=["Resilience","Health","Startup"] tests=["StartupPipelineHealthSourceTests.WithAStageEntered_TheDetailLeadsWithTheStagesLineAsync","StartupStageHostTests.AFreshDatabase_EntersEveryStageInOrder_LogsEach_AndRecordsEachTheRowCanHoldAsync"]}
Stage 7 of 7: Running - reads and writes are served; <pipeline detail>
```

The component's state is the pipeline's, unchanged; the stage only adds the line. Before any stage is entered, the
detail is the pipeline's alone.
{verified: StartupPipelineHealthSourceTests.WithAStageEntered_BeforeThePipelineStarts_TheDetailStillLeadsWithItAsync, StartupPipelineHealthSourceTests.WithAReporterButNoStageYet_TheDetailIsThePipelinesAloneAsync}

Every evaluation also carries the stage on `AggregatedHealth.Stage` (a `StartupStageSnapshot` with the stage, its
name, message, whether it was skipped and when it was entered), or `null` when no stage reporter is registered or no
stage has been entered yet. The ASP.NET liveness and readiness checks add it to their result's data:

| Data key | Value |
|---|---|
| `startup_stage` | The stage number, for example `70` |
| `startup_stage_name` | The stage name, for example `Running` |
| `startup_stage_message` | What the stage is doing, for example `reads and writes are served` |

The keys are absent while there is no stage.
{verified: WhizbangHealthAggregatorTests.Evaluate_CarriesTheStartupStage_ForEveryProbeAsync, WhizbangHealthAggregatorTests.Evaluate_WithoutAStageReporter_CarriesNoStageAsync, WhizbangManagedHealthCheckTests.Result_CarriesTheStartupStagesNumberNameAndMessageAsync, WhizbangManagedHealthCheckTests.Result_WithNoStage_CarriesNoStageKeysAsync}

## Roles {#roles}

With [role assignment](../operations/startup/capabilities-and-duties#role-assignment-the-default), the `roles`
component reports each duty: who holds it, its epoch and any owed work, or why it is vacant or lapsed. It reads the
role assignments from the instance's [Elect stage](../operations/startup/startup-status#what-runs-in-each-stage) on.
Before that the tables it reads may not exist yet, so it reads nothing and reports `Degraded` with the detail
`role assignments are read from the Elect stage on; this instance is in an earlier one`. Like any intentional startup
state, that is HTTP 200 on readiness under the default policy and never fails liveness.
{verified: RoleAssignmentHealthSourceTests.BeforeTheElectionStage_NothingIsRead_AndTheRolesAreDegradedAsync, RoleAssignmentHealthSourceTests.FromTheElectionStageOn_TheAssignmentsAreReadAsync, StartupStageWiringTests.TheRolesHealthComponent_ReadsNothingBeforeElectAsync}

**Never `Faulted`, a timeout included** ([#2960](https://github.com/whizbang-lib/whizbang/issues/2960)). A role
nobody validly holds is `Degraded`, and so is a read of the role assignments that fails: the database has its own
component, and `roles` must not turn a database problem into a second, louder failure. The source declares
`Degraded` as the worst state it can report (`IWhizbangHealthSource.WorstState`), and the aggregator holds it there
even when the read does not answer in time, so a slow database read is `roles=Degraded`, never `roles=Faulted`. The
`assignment` component declares the same. See [ceilings](#ceilings).
{verified: HealthSourceCeilingTests.TheRolesAndAssignmentSources_DeclareADegradedCeilingAsync, WhizbangHealthAggregatorFaultWindowTests.ASourceWithADegradedCeiling_IsNeverFaulted_EvenPastTheWindowAsync, SharedDependencySlowdownTests.ADatabaseThatStaysDown_TurnsEveryInstanceNotReady_AfterTheWindowAsync}

A role whose sole holder is stalled (past its lease and its progress window, kept only because no peer can take it)
reads `Degraded` with the detail `role stalled: ...`; see
[a lapse needs a successor](../operations/startup/capabilities-and-duties#a-lapse-needs-a-successor). A healthy sole
holder reads `Healthy`. Each instance's own assignment is reported by the separate
[`assignment` component](../operations/startup/startup-status#instance-assignments).
{verified: RoleAssignmentHealthSourceTests.AStalledSoleHolder_IsDegraded_StalledWithNoPeerToTakeOverAsync, RoleAssignmentHealthSourceTests.AHealthySoleHolder_IsOperationalAsync}

**One read per observe interval** ([#2935](https://github.com/whizbang-lib/whizbang/issues/2935)). The component used to
read every role's assignment from the database on every probe, so frequent liveness and readiness probes made the role
status read one of the largest statements on an idle fleet. A successful read now answers the probes of one observe
interval (`Whizbang:Database:InstanceAssignment:ObserveInterval`, default 30 seconds), measured on the host's
`TimeProvider`; a failed read is not kept, so the next probe reads again. One status read also reads the instance
tombstones once instead of once per role (migration 1051), with the same answers.
{verified: RoleAssignmentHealthProbeReadsTests.ThreeProbesInsideOneObserveInterval_ReadTheRoleStatusAtMostOnceAsync, RoleAssignmentHealthProbeReadsTests.AProbeAfterTheObserveInterval_ReadsAgain_AndReportsTheNewReadAsync, RoleAssignmentHealthProbeReadsTests.AFailedRead_IsNotKept_TheNextProbeReadsAgainAsync, RoleAssignmentHealthProbeReadsTests.TheDefaultInterval_IsTheAssignmentMonitorsObserveIntervalAsync, RoleAssignmentRegistrationTests.TheRegisteredRolesHealthComponent_KeepsARead_ForTheConfiguredObserveInterval_OnTheHostsClockAsync}

## Index integrity {#index-integrity}

The `index-integrity` component reads `Degraded` while an index that an earlier table rewrite damaged is not repaired:
a lookup by its full key can miss rows. The detail names each index, its table, and what is wrong with it. It reads the
last maintenance cycle's result, so only the holder of the maintainer duty reports it, and every other instance reads
`Operational`. An index that is only suspected is not reported.

It is never worse than `Degraded`. The service still serves, and taking the instance out of rotation would repair
nothing. What is repaired, and what needs a person, is on
[Storage maintenance: blank index entries](../operations/infrastructure/storage-maintenance.md#blank-index-entries).
{verified: DamagedIndexRepairStepTests.WhatIsLeft_IsMeasuredByIndexAndTable_UntilTheReadingIsWithdrawnAsync}

## A slow or blocked source {#slow-sources}

The probe always answers. Each source is asked on its own thread-pool thread and given
`WhizbangHealthOptions.SourceTimeout` (two seconds by default). A source that has not answered by then is never
reported as healthy and is always named in the result: it is `Degraded` while it has been failing for less than the
[fault window](#the-fault-window), and `Faulted` once the window has passed. The others are unaffected. The deadlines
run side by side, so several hanging sources cost one timeout, not one each. This holds even for a source that
blocks inside `ReportAsync` before it returns a task: it never holds the caller's thread, so liveness keeps answering
and the pod is not restarted for it.

The source is handed a token that is canceled at its deadline, so a query that observes cancellation (an Npgsql
command, a blob-client call) stops when the probe gives up on it, instead of adding load to a dependency that is
already slow. While a source's report is still running, a later probe starts no second one: it waits, within its own
deadline, for the running report, and when that does not answer either it names it (`its previous report, started 9s
ago, is still running`) together with the source's last answer and its age (`last answer: Operational 19s ago`). A
source that ignores cancellation therefore has at most one report in flight per instance, however often it is probed.

A report that stopped because an earlier probe's deadline canceled it says nothing about the dependency now. A probe
that joined it and gets back only that abandonment therefore asks the source again, within its own deadline, instead of
reporting the earlier probe's failure as its own (#3088). Without this, the first probe after a dependency recovers
could still read Degraded.

The deadline and the window are measured on the `TimeProvider` registered in the container (`TimeProvider.System`
when none is), so a test can drive both with a fake clock. A probe whose own caller gives up (the request is aborted)
is canceled, and the report it started is stopped.
{verified: HealthProbeMustAlwaysAnswerTests.SeveralHangingSourcesDoNotAddUpAsync, HealthProbeMustAlwaysAnswerTests.ASourceThatBlocksBeforeItReturnsIsTimedOutAsync, HealthProbeMustAlwaysAnswerTests.ATimedOutSourceIsNamed_DegradedInsideTheFaultWindow_AndFaultedAfterItAsync, WhizbangHealthAggregatorFaultWindowTests.TheSourceIsCanceledAtTheDeadlineAsync, WhizbangHealthAggregatorFaultWindowTests.OneReportInFlight_ALaterProbeStartsNoSecondOneAsync, WhizbangHealthAggregatorFaultWindowTests.ACanceledCaller_IsCanceled_AndTheReportItStartedStopsAsync}

## Shared dependencies and the fault window {#the-fault-window}

Every instance of a service reads the same database. When that database is slow, it is slow for every instance at
the same moment, so a readiness check that turns one unanswered probe into not-ready takes the whole fleet out of
rotation together. That moves no traffic anywhere: the load balancer has no ready instance left to send it to, and
every request fails at the edge instead of waiting a second for a database that was about to answer.

So an **observed dependency failure** reads `Degraded` (HTTP 200, visible, the instance stays in rotation) until the
dependency has had no success for `WhizbangHealthOptions.FaultAfter` (default 30 seconds,
`Whizbang:Health:FaultAfter`), and `Faulted` (not ready) after that. One success resets the window. A database that
is truly down, whether it refuses connections or never answers at all, still turns every instance not-ready once the
window has passed: the window delays an outage report, it never hides one.

With a Postgres driver, the EF Core store's `event-store` component reports what the
[database watch](../operations/operating-mode/disconnected#probing) last found, so a full connection pool does not make an
instance unready.
{verified: DatastoreUnderPressureTests.APoolWithEveryConnectionInUse_ChangesNeitherPulling_NorTheMode_NorReadinessAsync}

An observed dependency failure is any of:

- a source that does not answer within `SourceTimeout`, throws, or is canceled (the aggregator decides this for every
  source, with no code in the source);
- a `ConnectivityHealthSource` whose reachability probe fails (the event-store database, the transport, the offload
  store). The source marks that `Faulted` as an observation (`ComponentHealth.IsObservation`); a custom source can do
  the same: `new ComponentHealth(ComponentState.Faulted, "…") { IsObservation = true }`.

A `Faulted` that is this instance's own state is not windowed and counts at once: the lifecycle `Faulted` or
`Halted`, schema initialization `Halted`, a blocking startup step that failed, and any source's own `Faulted` answer
not marked as an observation. Those are not shared across the fleet, so there is nothing to absorb.

The window is measured on the clock, not by counting failed probes: liveness, readiness and any other endpoint share
one aggregator, so a count would advance at whatever rate the probes arrive. The detail says where in the window the
component is: `health source did not answer within 2s; failing for 6s of a 30s fault window`, then
`...; failing for 31s, past the 30s fault window`.

The orchestrator's own threshold adds to the window. With the default 30 seconds and a readiness probe of
`periodSeconds: 10, failureThreshold: 3`, an instance is taken out of rotation about a minute after its database
stops answering. Set `FaultAfter` to `00:00:00` to report the first failure as `Faulted` (the earlier behavior); a
negative value is rejected when the health aggregator is created.

### Ceilings {#ceilings}

A source can declare the worst state it ever reports, `IWhizbangHealthSource.WorstState` (default `Faulted`). The
aggregator never reports the component worse than that, a timeout included. `roles` and `assignment` declare
`Degraded`: a role nobody holds and an instance without its partition share are made visible, never a reason to take
the instance out of rotation, and a slow read of either must not become a second fault beside the database's own
`event-store` component. [`index-integrity`](#index-integrity) declares the same.

{verified: WhizbangHealthAggregatorFaultWindowTests.ASourceThatDoesNotAnswer_IsDegraded_InsideTheFaultWindowAsync, WhizbangHealthAggregatorFaultWindowTests.ASourceThatHasNotAnsweredForTheFaultWindow_IsFaultedAsync, WhizbangHealthAggregatorFaultWindowTests.OneAnsweredProbe_ResetsTheWindowAsync, WhizbangHealthAggregatorFaultWindowTests.TheWindowIsTime_NotProbeCount_ManyEvaluationsDoNotAdvanceItAsync, WhizbangHealthAggregatorFaultWindowTests.ATimeoutAndAThrow_ShareOneWindowAsync, WhizbangHealthAggregatorFaultWindowTests.AnObservedConnectivityFailure_IsWindowedAsync, WhizbangHealthAggregatorFaultWindowTests.ALifecycleFault_IsFaultedAtOnceAsync, WhizbangHealthAggregatorFaultWindowTests.AFaultedAnswerThatIsNotAnObservation_IsFaultedAtOnceAsync, WhizbangHealthAggregatorFaultWindowTests.ASourcesOwnAnswer_IsHeldToItsCeilingAsync, WhizbangHealthAggregatorFaultWindowTests.FaultAfterZero_FaultsAtTheFirstObservedFailureAsync, WhizbangHealthAggregatorFaultWindowTests.ANegativeFaultAfter_IsRejectedAsync, SharedDependencySlowdownTests.ABriefSlowdown_LeavesEveryInstanceReady_AndRecoveryIsHealthyAsync, SharedDependencySlowdownTests.ADatabaseThatStaysDown_TurnsEveryInstanceNotReady_AfterTheWindowAsync}

**Why this design** (and the test that fails if it flips): a window measured in time absorbs the one kind of failure
that takes every instance out together, a shared dependency that is briefly slow, while a dependency that stays down
is still reported, so readiness keeps meaning "this instance can serve".
`SharedDependencySlowdownTests.ABriefSlowdown_LeavesEveryInstanceReady_AndRecoveryIsHealthyAsync` fails if a brief
slowdown un-readies the fleet again, and
`SharedDependencySlowdownTests.ADatabaseThatStaysDown_TurnsEveryInstanceNotReady_AfterTheWindowAsync` fails if the
window ever masks an outage. Whether a shared-dependency outage should un-ready every replica at all is a separate
question ([#2988](https://github.com/whizbang-lib/whizbang/issues/2988)).

## Configuring / overriding

Switch a component (or everything) to the stricter posture — "not ready until fully up":

```csharp{title="Strict policy override" description="Hold a component out of rotation until fully ready" category="Configuration" difficulty="INTERMEDIATE" tags=["Resilience","Health"] tests=["WhizbangHealthDiTests.AddWhizbangManagedHealth_AppliesPolicyConfigurationAsync"]}
services.AddWhizbangManagedHealth(o => o.Components["schema"] = HealthPolicy.Strict);
```

Tune the deadline and the window in configuration (or the same lambda):

```json{title="Health timing" description="Per-source deadline and the fault window for shared dependencies" category="Configuration" difficulty="INTERMEDIATE" tags=["Resilience","Health"] tests=["ProcessWideOptionsBindingTests.WhizbangHealthOptions_EveryKeyBindsAsync"]}
{
  "Whizbang": {
    "Health": {
      "SourceTimeout": "00:00:02",
      "FaultAfter": "00:00:30"
    }
  }
}
```

The gate and the health check are independent: run-control decides *what is paused*; the health
source reports *whether the current state is the intended one*. See
[Managed-Resource Run-Control](managed-resource-run-control) and the
[availability gate](database-availability-middleware).

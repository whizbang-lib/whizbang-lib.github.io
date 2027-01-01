---
title: Maintenance Steps
pageType: concept
version: 1.0.0
category: Fundamentals
order: 11
description: >-
  How a package adds work to the periodic maintenance cycle, and why work that
  reads or repairs stored state belongs there rather than on a timer of its own.
tags: 'workers, maintenance, housekeeping, settledness, extension, reindex, run context, triggers'
codeReferences:
  - src/Whizbang.Core/Workers/IMaintenanceStep.cs
  - src/Whizbang.Core/Workers/MaintenanceRunContext.cs
  - src/Whizbang.Core/Workers/MaintenanceRunTrigger.cs
  - src/Whizbang.Core/Workers/MaintenanceRunAdmission.cs
  - src/Whizbang.Core/Workers/MaintenanceRunRole.cs
  - src/Whizbang.Core/Workers/MaintenanceStepServiceCollectionExtensions.cs
  - src/Whizbang.Core/Workers/MaintenanceStepExtensions.cs
  - src/Whizbang.Core/Workers/MaintenanceWorker.cs
  - src/Whizbang.Data.Postgres/Migrations/221_LedgerRetention.sql
  - src/Whizbang.Data.Postgres/Migrations/238_LogSweepClearsTheDefaultPartition.sql
  - src/Whizbang.Data.Postgres/Migrations/279_CollectiveApplyProgress.sql
  - src/Whizbang.Data.Postgres/Migrations/440_LedgerSweepsAreBoundedAndReturnDrainedDefaults.sql
  - src/Whizbang.Core/Workers/RetentionSettingsBridge.cs
  - src/Whizbang.Core/Workers/QueueIndexReindexStep.cs
  - src/Whizbang.Core/Workers/DamagedIndexRepairStep.cs
  - src/Whizbang.Data.EFCore.Postgres/FrameworkIndexBuildMaintenanceStep.cs
  - src/Whizbang.Data.Postgres/ConcurrentIndexBuild.cs
  - src/Whizbang.Data.EFCore.Postgres/StreamDigestIdLaneBackfillMaintenanceStep.cs
  - src/Whizbang.Data.Postgres/StreamDigestIdLaneBackfill.cs
  - src/Whizbang.Data.Postgres/Migrations/337_StreamDigestIdLanesBackfill.sql
  - src/Whizbang.Data.Postgres/MisattributedOriginCorrectionStep.cs
  - src/Whizbang.Data.Postgres/Migrations/346_MisattributedOriginCorrection.sql
  - src/Whizbang.Data.Postgres/UnregisteredPerspectiveCleanupStep.cs
  - src/Whizbang.Data.Postgres/Migrations/602_ARewindStartsOnlyFromAnEventThePerspectiveReads.sql
  - src/Whizbang.Core/Workers/IMaintenanceTickStep.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveStampPruneTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceWorkerStepTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceRunContextTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceStepRegistrationTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceWorkerRetentionSyncTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LedgerRetentionSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Partitioning/LogPartitionConversionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Partitioning/LedgerDefaultPartitionSweepTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperLedgerRetentionSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveApplyProgressSqlTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/QueueIndexReindexStepTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/DamagedIndexRepairStepTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/QueueIndexReindexSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/ConcurrentIndexBuildTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamDigestIdLaneBackfillSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/MisattributedOriginCorrectionSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperMisattributedOriginCorrectionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/UnregisteredPerspectiveCleanupStepTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceWorkerTickStepTests.cs
---

# Maintenance steps {#maintenance-steps}

{verified: MaintenanceWorkerStepTests.Cycle_RunsEveryRegisteredStep_InRegistrationOrderAsync, MaintenanceWorkerStepTests.Step_ReceivesTheCyclesScopedProviderAsync, MaintenanceWorkerStepTests.FailingStep_IsLogged_AndTheNextStepStillRunsAsync, MaintenanceWorkerStepTests.CanceledStep_PropagatesCancellationAsync}

The maintenance worker runs the framework's housekeeping on an interval: retention sweeps, dead-letter
recovery, integrity bookkeeping, the stuck-row sentinel. Before each cycle it has already decided three
things: the schema is ready, the service has settled (or the deferral limit forces the cycle anyway),
and it is the configured time.

A package that needs to read or repair stored state periodically wants exactly those decisions. A timer
of its own would have to make each of them again, and the usual way that goes wrong is a startup pass
that queries tables the schema pass has not created yet, or a sweep that lands in the middle of a bulk
load. So such work is written as a step, and the cycle runs it.

```csharp{
title: "A maintenance step"
description: "Periodic work that runs inside the maintenance cycle, after the schema is ready and the service has settled, and leaves its heavy work for a settled pass."
framework: "NET10"
category: "Workers"
difficulty: "INTERMEDIATE"
tags: ["maintenance", "workers", "housekeeping", "extension", "run context"]
tests: ["MaintenanceStepRegistrationTests.AfterAddWhizbang_AnAddedStep_IsRunByTheRegisteredCycle_WithNoOtherWiringAsync", "MaintenanceRunContextTests.AServiceThatNeverSettles_ForcesThePassThrough_AndTheDeferredTickIsNotAPassAsync"]
}
public sealed class NightlyReportStep : IMaintenanceStep {
  public string Name => "nightly-report";

  public async Task RunAsync(MaintenanceRunContext context) {
    if (context.Admission == MaintenanceRunAdmission.ForcedAfterDeferrals) {
      return;   // the service is busy: leave the heavy work for a settled pass
    }
    var reports = context.Services.GetRequiredService<IReportStore>();
    await reports.BuildAsync(context.StartedAt, context.CancellationToken);
  }
}

services.AddWhizbang();
services.AddMaintenanceStep<NightlyReportStep>();
```

How steps run:

- **Last in the cycle, in registration order,** after the built-in housekeeping, so what a step reads
  has been through this cycle's own cleanup first.
- **In the cycle's service scope.** A step resolves scoped services, the work coordinator among them,
  from `context.Services`, and a step registered with `AddMaintenanceStep` may take them in its constructor.
- **With the context of the pass** ([below](#the-run-context)), so a step can branch on why it is running.
- **Best-effort per step.** A step that throws is logged by name and the next one runs; one broken step
  never switches the others off. It runs again next cycle.
- **Cancellation is shutdown** and propagates; it is never logged as a step failure.

## Registering a step {#registering-a-step}

{verified: MaintenanceStepRegistrationTests.AddMaintenanceStep_RegistersTheStepScoped_AndOnceHoweverOftenItIsCalledAsync, MaintenanceStepRegistrationTests.AfterAddWhizbang_AnAddedStep_IsRunByTheRegisteredCycle_WithNoOtherWiringAsync, MaintenanceStepRegistrationTests.AddMaintenanceStep_ReturnsTheCollection_ForChainingAsync}

`services.AddMaintenanceStep<TStep>()` adds a step. It is the whole registration: `AddWhizbang()` already registers
the cycle that runs every step, so nothing else is wired.

- **Once, however often it is called.** A library and the application may both add the same step; it runs once per
  pass.
- **Scoped.** The step is resolved from the cycle's scope on each pass, so it may take scoped services, a database
  context among them, in its constructor.
- **Returns the collection,** for chaining.

The framework's own steps are registered by the packages that own them; an application adds its own with this call
rather than registering `IMaintenanceStep` by hand.

A step that has to keep moving while the service is busy is a [tick step](#tick-steps) instead, added with
`services.AddMaintenanceTickStep<TStep>()`, which registers it the same way: scoped, once however often it is called,
and returning the collection.

## Tick steps {#tick-steps}

{verified: MaintenanceWorkerTickStepTests.ATickStep_RunsOnEveryTick_WhileTheIdleGateDefers_AndAPassStepOnlyInTheAdmittedPassAsync, MaintenanceWorkerTickStepTests.ATickStep_DoesNotRunOnAnInstanceThatDoesNotHoldTheMaintainerDutyAsync, MaintenanceWorkerTickStepTests.WithNoTickStepRegistered_TheTickRunsThePassAsBeforeAsync, MaintenanceWorkerTickStepTests.ATickStepThatThrows_IsLoggedByName_AndTheNextTickStepAndThePassStillRunAsync, MaintenanceWorkerTickStepTests.ATickStepThatCannotBeConstructed_FailsTheTickStepsByName_AndThePassStillRunsAsync, MaintenanceWorkerTickStepTests.ShutdownDuringATickStep_StopsTheTickAsync, MaintenanceWorkerTickStepTests.AddMaintenanceTickStep_RegistersTheStepScoped_AndOnceHoweverOftenItIsCalledAsync}

A maintenance step runs in a pass, and the housekeeping idle gate defers the pass while the service is busy; on a
service that is never idle a pass is forced only about once per `Whizbang:Housekeeping:MaxDeferral` (an hour by
default). Work that must keep moving on such a service, but is light and bounded, is an `IMaintenanceTickStep`
([#3217](https://github.com/whizbang-lib/whizbang/issues/3217)). A tick step runs on **every tick**
(`Whizbang:Workers:Maintenance:IntervalMinutes`, 10 minutes by default), on the instance holding the
[maintainer duty](../../operations/startup/capabilities-and-duties), **ahead of the idle gate**:

```mermaid{caption="Each maintenance tick: the run requests, the work every instance does, the maintainer's ungated work including the tick steps, and only then the idle gate and the pass's steps." tests=["MaintenanceWorkerTickStepTests.ATickStep_RunsOnEveryTick_WhileTheIdleGateDefers_AndAPassStepOnlyInTheAdmittedPassAsync","MaintenanceWorkerTickStepTests.ATickStep_DoesNotRunOnAnInstanceThatDoesNotHoldTheMaintainerDutyAsync"]}
flowchart TD
  T[Maintenance tick] --> R[Maintainer: run requests that do not<br/>wait for the gate, on no lane slot]
  R --> E[Every instance: integrity gauges,<br/>sealed-epoch refold drain]
  E --> M{This instance's turn<br/>as maintainer?}
  M -- no --> Z[Tick ends]
  M -- yes --> U[Ungated maintainer work:<br/>health report, policies, lease sweep]
  U --> K[Tick steps, in registration order]
  K --> G{Idle gate admits the pass?}
  G -- no --> Z
  G -- yes --> P[Pass: every IMaintenanceStep]
```

```csharp{
title: "A tick step"
description: "Bounded work that runs on every maintenance tick, on the maintainer, ahead of the idle gate."
framework: "NET10"
category: "Workers"
difficulty: "ADVANCED"
tags: ["maintenance", "tick-step", "workers", "extension-point"]
tests: ["MaintenanceWorkerTickStepTests.ATickStep_RunsOnEveryTick_WhileTheIdleGateDefers_AndAPassStepOnlyInTheAdmittedPassAsync", "MaintenanceWorkerTickStepTests.AddMaintenanceTickStep_RegistersTheStepScoped_AndOnceHoweverOftenItIsCalledAsync"]
}
using Whizbang.Core.Workers;

namespace MyApp.Maintenance;

// IAskQueue is the application's own service; the step only bounds and sends.
public sealed class OutboundAskStep(IAskQueue queue) : IMaintenanceTickStep {
  public string Name => "outbound-asks";

  public async Task RunTickAsync(MaintenanceTickContext context) {
    // Bound the work: a tick step runs every tick, whether or not the service is busy.
    await queue.SendNextAsync(maxBatches: 10, context.CancellationToken);
  }
}

// Registration
services.AddMaintenanceTickStep<OutboundAskStep>();
```

| `MaintenanceTickContext` property | What it says |
|---|---|
| `Services` | The tick's scoped service provider |
| `StartedAt` | When the tick started, on the host's `TimeProvider` |
| `Interval` | The configured wait between ticks (`Whizbang:Workers:Maintenance:IntervalMinutes`) |
| `CancellationToken` | Set at shutdown |

- **It must bound its own work.** Nothing gates it, so it runs whatever the service's load. Ask, enqueue or send in
  bounded batches; leave anything heavy (writes over many rows, rewinds, locks on shared tables) to a pass step, which
  the idle gate paces. The framework's own tick step, the
  [position walk's asks](../../resilience/stream-integrity#the-walk-asks-on-every-tick) (`origin-position-walk`), asks
  on the tick and leaves applying the answers to the gated drain, holding itself back with a bound on outstanding asks.
- **Isolated by name.** The tick steps run in registration order. One that throws is logged under its `Name` and
  counted as a failed task, and the next tick step and the pass still run. A step that cannot be constructed fails the
  tick steps as one task, `maintenance_tick_steps`, and the pass still runs. A shutdown stops the tick.
- **It borrows no heavy slot.** A tick step and a pass step run on the tick's heavy
  [maintenance lane](../../operations/configuration/configuration-reference#the-maintenance-lane) slot. Neither may run
  work that borrows a heavy slot itself: at the default lane size it would wait for the slot the tick holds
  ([#3344](https://github.com/whizbang-lib/whizbang/issues/3344)). Give such work a
  [run-now action](../../operations/infrastructure/run-on-demand) instead.
- **No pass context.** A tick step is not part of a pass, so it has no `Trigger`, `Admission`, `Pass` or `Role`; it runs
  only where the maintainer runs.
- **With none registered** the tick runs exactly as before.

## The run context {#the-run-context}

{verified: MaintenanceRunContextTests.TheContext_CarriesTheCyclesFacts_ScopeClockTokenIntervalAndStepCountAsync, MaintenanceRunContextTests.OnTheMaintainerDutysHolder_TheRoleIsTheHolderAsync, MaintenanceRunContextTests.AThrowingStep_DoesNotStopTheStepsAfterItAsync}

Every step of a pass is given one `MaintenanceRunContext`. It carries what the cycle already decided, so a step does
not rebuild it:

| Property | What it says |
|---|---|
| `Trigger` | What started the pass ([triggers](#triggers)) |
| `Admission` | How the idle gate let it through ([admissions](#admissions)) |
| `StartedAt` | When the pass started, on the host's `TimeProvider` |
| `Pass` | The pass's number in this process, from 1; 0 for a direct run. Starts over on a restart |
| `Role` | `MaintainerDutyHolder` when role assignment manages the [maintainer duty](../../operations/startup/capabilities-and-duties) and this instance holds it, so this pass is the fleet's only one; `EveryInstance` otherwise, when every instance runs the cycle |
| `StepCount` | How many steps run in this pass, this one included |
| `Interval` | The configured wait between passes (`Whizbang:Workers:Maintenance:IntervalMinutes`); zero for a direct run |
| `Services` | The cycle's scoped service provider |
| `CancellationToken` | Set at shutdown |

The context is a record with init-only properties, so a test builds one with an object initializer.

### Triggers {#triggers}

{verified: MaintenanceRunContextTests.TheFirstPass_IsFirstAfterStart_AndEveryLaterPassIsOnTheIntervalAsync, MaintenanceRunContextTests.AServiceThatNeverSettles_ForcesThePassThrough_AndTheDeferredTickIsNotAPassAsync, MaintenanceStepRegistrationTests.ADirectRun_GetsADirectUngatedContext_OnTheHostsClockAsync}

| `Trigger` | When |
|---|---|
| `FirstAfterStart` | The first pass this process ran since the host started |
| `Interval` | Every later pass, on the configured interval |
| `Direct` | A step run directly, outside the cycle ([running a step directly](#running-a-step-directly)) |
| `OnDemand` | A pass a run request asked for ([run scheduled work on demand](../../operations/infrastructure/run-on-demand#running-maintenance-now)): it runs only the tasks and steps the requests name, and is not one of the interval's passes, so `Pass` is the count of those so far {verified: MaintenanceRunRequestTests.APassOverTheGate_GivesItsStepsTheOnDemandTriggerAndThePassedOverAdmissionAsync} |

A tick is a pass only when it runs the steps. A tick the idle gate deferred, or one that was another instance's turn
under the maintainer duty, runs nothing and is not counted, so `FirstAfterStart` is the first pass that ran its steps,
however many ticks the gate held back first. Work owed once per deploy runs there.

### The first pass after a start {#the-first-pass-after-a-start}

{verified: MaintenanceWorkerLifecycleTests.ExecuteAsync_TheFirstPass_WaitsADrawnShareOfTheInterval_BeforeItRunsAsync, MaintenanceWorkerLifecycleTests.ExecuteAsync_WithNoFirstPassJitter_TheFirstPassRunsAtOnceAsync, MaintenanceWorkerLifecycleTests.ExecuteAsync_StoppedDuringTheFirstPassWait_RunsNoPassAsync, FirstPassJitterValidationTests.TheFirstPassJitter_IsAShareOfTheIntervalAsync, FirstPassJitterValidationTests.TheDefault_WaitsUpToHalfTheIntervalAsync}

The first tick after a start waits a random share of the interval before it runs, at most
`Whizbang:Workers:Maintenance:FirstPassJitter` of `IntervalMinutes` (default 0.5: up to five minutes at the default
ten-minute interval), drawn once per start. A fleet restarted together, or every service on a shared server restarted
by the same upgrade, used to run every database's first pass at the same instant. `0` runs the first pass at once, as
before; the value must be from 0 to 1, and anything else fails host start naming the key. A host stopped during the
wait runs no pass.

Heavy steps wait longer still: they are put off a drawn number of passes after a start, and then run only under the
server-wide admission of heavy work ([heavy work after a start](../../operations/infrastructure/storage-maintenance#heavy-work-after-a-start)).

### Admissions {#admissions}

{verified: MaintenanceRunContextTests.ASettledService_AdmitsThePassAsSettledAsync, MaintenanceRunContextTests.AnUnmeasuredService_AdmitsThePassAsUnmeasuredAsync, MaintenanceRunContextTests.AServiceThatNeverSettles_ForcesThePassThrough_AndTheDeferredTickIsNotAPassAsync, MaintenanceRunContextTests.WithoutAHousekeepingCoordinator_ThePassIsUngatedAsync}

| `Admission` | When |
|---|---|
| `Settled` | The service was settled: no work queued, no peer holding leases, and quiet for the cooldown |
| `Unmeasured` | Settledness could not be measured (the backend does not report it, or the reading failed), so the pass ran as it would without the gate |
| `ForcedAfterDeferrals` | The service did not settle once across the deferral window (`Whizbang:Housekeeping:MaxDeferral`), so the pass was [forced through](../../operations/workers/housekeeping-arbitration) |
| `Ungated` | No gate was asked: the host registers no housekeeping coordinator, or the step was run directly |
| `PassedOver` | A run request passed over the idle gate (`SkipIdleGate`): the service may be busy, so a step with heavy, optional work may leave it for a settled pass, as under `ForcedAfterDeferrals` {verified: MaintenanceRunRequestTests.APassOverTheGate_GivesItsStepsTheOnDemandTriggerAndThePassedOverAdmissionAsync} |

A forced pass runs while the service is busy. A step whose work is heavy and can wait returns early on
`ForcedAfterDeferrals` and does it on a settled pass; work that must not wait forever (space that has to be reclaimed)
runs on every pass, which is why a forced pass exists.

## Running a step directly {#running-a-step-directly}

{verified: MaintenanceStepRegistrationTests.ADirectRun_GetsADirectUngatedContext_OnTheHostsClockAsync, MaintenanceStepRegistrationTests.ADirectRun_ReportsTheMaintainerDutyAsHeldOnlyWhenItIsAsync, MaintenanceStepRegistrationTests.ADirectRun_RefusesNullsAsync}

`step.RunAsync(services, cancellationToken)` runs a step once, outside the cycle: from a test, a tool or an operator's
command. Its context is `Direct` and `Ungated`, `Pass` 0, `StepCount` 1, `StartedAt` read from the `TimeProvider`
registered in `services` (or the system clock), and `Role` read from the duty loop. Nothing the cycle decides is decided
here: the idle gate is not asked and the maintainer duty is not checked.

```csharp{
title: "Running a step directly in a test"
description: "Runs a step outside the cycle on a fake clock and reads the context it was given."
framework: "NET10"
category: "Testing"
difficulty: "BEGINNER"
tags: ["maintenance", "testing", "run context"]
tests: ["MaintenanceStepRegistrationTests.ADirectRun_GetsADirectUngatedContext_OnTheHostsClockAsync"]
testFile: "tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceStepRegistrationTests.cs"
testMethod: "ADirectRun_GetsADirectUngatedContext_OnTheHostsClockAsync"
}
var clock = new FakeTimeProvider(new DateTimeOffset(2026, 12, 2, 3, 0, 0, TimeSpan.Zero));
await using var sp = new ServiceCollection().AddSingleton<TimeProvider>(clock).BuildServiceProvider();
var step = new NightlyReportStep();
using var cts = new CancellationTokenSource();

await step.RunAsync(sp, cts.Token);

var run = step.Runs.Single();
// run.Trigger is Direct, run.Admission is Ungated, run.Pass is 0, run.StartedAt is clock.GetUtcNow()
```

## Observing a pass {#observing-a-pass}

{verified: MaintenanceRunContextTests.EachPass_LogsItsTriggerAndAdmissionAsync, MaintenanceRunContextTests.EachPass_IsCounted_TaggedByTriggerAndAdmissionAsync, MaintenanceRunContextTests.AnInstanceWithoutTheTurn_RunsNoPass_AndCountsNoneAsync}

Each pass says why it runs, before its first task:

- **A log line** at Information (event id 82): `Maintenance pass {Pass} running: trigger={Trigger},
  admission={Admission}, role={Role}`.
- **A count** on [`whizbang.maintenance.passes`](../../operations/observability/metrics#maintenance), tagged `trigger`
  and `admission`. Every series exists at zero, so a forced pass shows as a rise from zero. A rising
  `ForcedAfterDeferrals` series means the service does not settle between passes.

A deferred tick, or one that was another instance's turn, logs no pass and counts none; the deferral has its own log
line ([housekeeping arbitration](../../operations/workers/housekeeping-arbitration)).

## Upgrading a step written before the context {#upgrading}

Before the context existed, a step implemented `RunAsync(IServiceProvider services, CancellationToken
cancellationToken)`. Change it to `RunAsync(MaintenanceRunContext context)` and read `context.Services` and
`context.CancellationToken`; replace a hand-written `services.AddScoped<IMaintenanceStep, TStep>()` or
`TryAddEnumerable(...)` with `services.AddMaintenanceStep<TStep>()`. A test that called `step.RunAsync(services,
token)` keeps compiling: that is now the [direct run](#running-a-step-directly). Nothing is stored or sent between
instances, so a rolling deploy mixes versions safely.

The saga package's [stranded-saga sweep](../sagas/completion-orchestration#stranded-sagas) is a step.

## Queue-index rebuild {#queue-index-rebuild}

{verified: QueueIndexReindexStepTests.Run_RebuildsOneIndexPerCycleAsync, QueueIndexReindexStepTests.Run_DropsEveryInvalidLeftoverFirst_ThenRebuildsAsync, QueueIndexReindexStepTests.AddWhizbangWorkers_RegistersTheStepOnceAsync, QueueIndexReindexSqlTests.TheStep_ShrinksABloatedQueueIndexAsync}

The framework's own `queue-index-reindex` step rebuilds a bloated index on a queue table that churns to empty
(the outbox, the inbox and its work state, perspective events, active streams, the doorbell queue) with
`REINDEX INDEX CONCURRENTLY`. It is a step because it needs exactly what the cycle already decided: a settled
service, a ready schema, and the maintainer duty. Each run drops any invalid leftover of an interrupted rebuild
first, then rebuilds at most one index, the one with the most bytes to give back among those more than
`Whizbang:Workers:Maintenance:ReindexBloatThreshold` times their expected size (default `3.0`; `0` turns it off).
A claim per window keeps it to one rebuild per window across the fleet. Each lock the rebuild and the drops wait for is
bounded by `Whizbang:Workers:Maintenance:ReindexLockTimeout` (default one minute): a rebuild stuck behind an old
transaction gives up, names it, drops its copy and is tried on a later cycle. `AddWhizbangWorkers` registers it once.

[Storage maintenance: rebuilding queue-table indexes](../../operations/infrastructure/storage-maintenance#queue-index-rebuild)
has the survey, the threshold, the leftovers and the reason for each rule.

## Damaged-index repair {#damaged-index-repair}

{verified: DamagedIndexRepairStepTests.ADamagedIndexWithOneRowPerKey_IsRebuilt_WarnsAndCountsItAsync, DamagedIndexRepairStepTests.RowsUnderOneKeyOfAPerspective_AreResolvedFromTheEvents_ThenTheIndexIsRebuiltAsync, DamagedIndexRepairStepTests.AStreamThatCannotBeReplayed_KeepsBothRowsAsync}

The framework's own `damaged-index-repair` step finds the indexes an earlier pg_squeeze rewrite left with blank entries
and rebuilds them, one lock wait bounded by `ReindexLockTimeout`. Where a perspective table holds two rows under one key,
it rebuilds the stream from its events first, at most `Whizbang:Workers:Maintenance:DamagedIndexStreamsPerCycle` streams
per cycle (default 100; `0` rebuilds none). It runs ahead of the online rewrite, so a damaged table is repaired before it
is squeezed again. `AddWhizbangWorkers` registers it once.

[Storage maintenance: blank index entries](../../operations/infrastructure/storage-maintenance#blank-index-entries) says
what is repaired, what is only reported, and why.

## Framework index build {#framework-index-build}

{verified: ConcurrentIndexBuildTests.AfterTheMigrations_TheIndexIsNotThereYet_AndTheMaintenanceStepBuildsItAsync, ConcurrentIndexBuildTests.ThePostgresDriver_RegistersTheStepAsync, ConcurrentIndexBuildTests.TheStep_RefusesWhatItCannotRunAsync}

The EF Core Postgres driver's `framework-index-build` step builds the framework indexes a migration must not build,
with `CREATE INDEX CONCURRENTLY` outside any transaction, so writes to the indexed table go on during the build. It is
a step for the same reason the queue-index rebuild is: a ready schema, a settled service and the maintainer duty are
exactly what an index build on a large table needs. Once every index is valid, each run is one catalog read per index.
[Indexes built after the migrations](../../operations/infrastructure/migrations#indexes-built-after-the-migrations)
has the indexes, the leftovers and the reason for each rule.

## Stream digest id-lane backfill {#stream-digest-id-lane-backfill}

{verified: StreamDigestIdLaneBackfillSqlTests.Run_FillsInBatches_ReportsDriftAtWarningAndOnTheMeter_AndFinishesAsync, StreamDigestIdLaneBackfillSqlTests.Run_StopsAtItsRoundLimit_AndWhenBusy_StepsAsideAsync, StreamDigestIdLaneBackfillSqlTests.Backfill_OnceDone_ReadsNothingAndChangesNothingAsync, StreamDigestIdLaneBackfillSqlTests.TheStep_RunsTheBackfill_WithTheServicesMetricsAsync, StreamDigestIdLaneBackfillSqlTests.ThePostgresDriver_RegistersTheStepAsync}

The EF Core Postgres driver's `stream-digest-id-lane-backfill` step fills the id lanes of the stream digests stored
before migration 336, which a repair needs to [name the one event a stream is missing](../../resilience/stream-integrity#one-missing-event-is-named).
Filling them reads every stream's events, which is why it is a step and not part of the migration: a migration would
hold every stream it touched until it committed, while the cycle runs it only on a settled service, on the maintainer,
a bounded piece at a time. Each run walks at most 20 batches of 500 streams, each batch its own transaction under its
streams' append locks, from a cursor kept in `wh_settings`; an instance that finds the cursor held steps aside for the
cycle. A bucket it finds drifted from its events is logged at Warning with both values and counted on
`whizbang.stream_integrity.stream_digest_drift_corrected` before it is corrected. Once nothing is left it records the
backfill as done, and each later run is one keyed read; a new database is done from its first start.
[Buckets stored before the id lanes](../../resilience/stream-integrity#id-lane-backfill) has the measured cost and the
reason for each rule.

## Misattributed-origin correction {#misattributed-origin-correction}

{verified: MisattributedOriginCorrectionSqlTests.Step_CorrectsInBoundedBatches_AndResumesFromItsCursorAsync, MisattributedOriginCorrectionSqlTests.Step_ATypeThisServiceOwns_IsLeft_AndTheWalkStillAdvancesAsync, MisattributedOriginCorrectionSqlTests.Step_WithNoKnownOwner_OrSwitchedOff_TouchesNothingAsync, MisattributedOriginCorrectionSqlTests.ThePostgresDriver_RegistersTheStepAsync, DapperMisattributedOriginCorrectionTests.AnEventUnderAnOriginThatDoesNotOwnItsType_IsReattributedByTheRegisteredStepAsync}

Both Postgres drivers register the `misattributed-origin-correction` step. It moves stored events recorded under an
origin that does not own their type (a relay that answered a redelivery with events it only received) to the owner
this service's ownership map names, with their origin sequence cleared, moving their digests through the shared fold,
refolding the wrong origin's sealed epochs and re-arming both lanes' ledger buckets. It never deletes an event. It is a
step because it walks the event store and rewrites digests: a settled service and the maintainer duty are exactly what
that needs, and a timer of its own would have to decide both again. Each run walks at most
`Whizbang:StreamIntegrity:MaxReattributionBatchesPerPass` batches of `ReattributionBatchSize` rows by commit sequence,
each batch its own transaction, from a durable cursor (migration 346); a changed ownership map restarts the walk, and a
store where no service has announced an owned domain costs one read per run. `ReattributionEnabled` turns it off.
Each correction is logged at Warning and counted on `whizbang.stream_integrity.misattributed_origins_corrected`.
It is a [heavy step](../../operations/infrastructure/storage-maintenance#server-wide-admission-of-heavy-work)
(`origin-correction`): a migration that sends its cursor back to the start makes every database re-walk its history, so
each run is admitted across the whole database server and put off a few passes after a start.
[An origin that does not own the type](../../resilience/stream-integrity#misattributed-origin-correction) has the
failure it repairs and the reason for each rule.

Each run then returns the events of this service's own lane that another service wrote: for the types the store holds
that another service owns, every local row whose first hop names a known service other than this one moves to that
service's lane, so the service records one rewrite of its history per call. An earlier release's lane return had taken
such events for this service's own ([#3047](https://github.com/whizbang-lib/whizbang/issues/3047)). The return is a
resumable walk ([#3087](https://github.com/whizbang-lib/whizbang/issues/3087), migration 1345): each call reads one page
of `ReattributionBatchSize` rows of the commit order from a key kept in `wh_settings`
(`integrity_returned_to_writers_cursor`) and evaluates the page's first hops together, and a run reads at most
`MaxReattributionBatchesPerPass` pages. At the lane's end the key parks at the high-water and later runs read only the
rows written since; the walk starts again from the lane's start only when the ownership map's fingerprint changes. Each
return is logged at Warning and counted with the corrections; the result's `ReturnedToWriters` says how many moved.
[Another service's events leave the local lane together](../../resilience/stream-integrity#another-services-events-leave-the-local-lane-together)
has the reason.
{verified: MisattributedOriginCorrectionSqlTests.Step_ReturnsAnotherServicesEventsFromTheLocalLane_AndThenOnlyThoseWrittenSinceAsync, MisattributedOriginCorrectionSqlTests.Step_WithOnlyTheDatabaseRegistered_ReturnsAnotherServicesEventsAsync, MisattributedOriginCorrectionSqlTests.ReturnWalk_ParkedAtTheLanesEnd_ReadsOnlyTheRowsWrittenSinceAsync}

## Unregistered-perspective cleanup {#unregistered-perspective-cleanup}

{verified: UnregisteredPerspectiveCleanupStepTests.Clean_RemovesTheCursorsRowsAndSnapshotsOfAPerspectiveNothingRuns_AndLeavesTheRestAsync, UnregisteredPerspectiveCleanupStepTests.Clean_TakesBatchesWithinTheCycleBudget_AndTheNextCycleTakesTheRestAsync, UnregisteredPerspectiveCleanupStepTests.Clean_IsSkipped_WhenTurnedOff_OrWithoutAPerspectiveRegistryAsync, UnregisteredPerspectiveCleanupStepTests.ThePostgresDriver_RegistersTheStepAsync}

Both Postgres drivers register the `unregistered-perspective-cleanup` step (#2601). It removes the cursors, queued rows
and snapshots of a perspective this service does not register and no service's association rows name, at most
`Whizbang:Workers:Perspective:UnregisteredPerspectiveCleanup:MaxBatchesPerCycle` batches of `BatchCursors` cursors a
run. It is a step, not a migration, because only the running service knows which perspectives it registers, and it runs
after startup, when that service has written its own association rows. `Enabled` turns it off. Each run that removed
anything is logged at Warning, naming the perspectives, and counted on
`whizbang.perspective.unregistered_cursors_removed`. [Perspectives no longer registered](../perspectives/rewind#perspectives-no-longer-registered)
has the rule and why it cannot take a perspective a newer instance runs.

## Ledger retention {#ledger-retention}

{verified: LedgerRetentionSqlTests.Log_OlderThanTheWindow_IsRemoved_YoungerIsKeptAsync, LedgerRetentionSqlTests.ScheduleRuns_OlderThanTheWindow_AreRemoved_ButTheNewestRunOfEachScheduleIsKeptAsync, LedgerRetentionSqlTests.StreamPurgeAudit_IsKeptForeverByDefault_AndBoundedWhenConfiguredAsync, LedgerRetentionSqlTests.IntegrityLedger_IsTrimmedToTheConfiguredCount_NewestKeptAsync, LedgerRetentionSqlTests.DebugMode_KeepsEveryLedgerRowAsync, DapperLedgerRetentionSqlTests.Maintenance_BoundsTheLogAndScheduleRuns_KeepingEachSchedulesNewestRunAsync}

The last task of the maintenance sweep bounds the framework ledgers that nothing else deletes from. Each task deletes in batches, so a large backlog is never one long delete, and each is skipped while `debug_mode` is on. Each looping task also stops after `ledger_sweep_max_batches` batches per call (a `wh_settings` key, default 20), so one cycle's work is bounded however large a backlog is; a task that stops there with rows past its window left adds `(capped: more past the window, next cycle)` to its status, and the next cycle goes on.

| Ledger | Task | Kept | Window setting (default) |
|---|---|---|---|
| `wh_log` | `purge_old_log_entries` | entries younger than the window | `LogDays` (14 days) |
| `wh_schedule_runs` | `purge_old_schedule_runs` | runs younger than the window, and **each schedule's newest run** whatever its age, so a dormant schedule keeps its last outcome | `ScheduleRunDays` (30 days) |
| `wh_stream_purge_audit` | `purge_old_stream_purge_audit` | everything by default, because the audit records what a purge destroyed; set a window to bound it | `StreamPurgeAuditDays` (0, keep forever) |
| `wh_integrity_ledger` | `trim_integrity_ledger` | the most recently touched entries, up to the cap | `IntegrityLedgerMaxEntries` (100000) |
| `wh_collective_apply_progress` | `purge_collective_apply_progress` | unfinished and abandoned records, every record of a collective whose work row is pending or that has an abandoned record, and finished records younger than the window (by `applied_at`) | `CollectiveApplyProgressDays` (7 days) |

Once `wh_log` is [partitioned](../../operations/infrastructure/partitioned-ledgers) and partition maintenance is
enabled, the partition manager drops whole weeks past the same `LogDays` window, and `purge_old_log_entries` deletes
only from `wh_log`'s default partition, which holds the entries no weekly partition covers and which no drop reaches
([row sweeps](../../operations/infrastructure/partitioned-ledgers#row-sweeps)). It then reports `ok (partitioned: the
default partition only; expired partitions are dropped)`, or `skipped (partitioned: no default partition)` when that
partition is missing. With partitioning switched off the row delete covers the whole table again, partitioned or not.
{verified: LogPartitionConversionTests.OnceConverted_RetentionDropsPartitions_InsteadOfDeletingRowsAsync, LogPartitionConversionTests.OnceManaged_TheRowDeleteSweepsOnlyTheDefaultPartition_AndLeavesPartitionsToTheDropAsync, LogPartitionConversionTests.OnceManaged_WithoutADefaultPartition_TheRowDeleteSkipsAsync, LogPartitionConversionTests.AConvertedLog_WithPartitioningSwitchedOff_IsStillBoundedByTheRowDeleteAsync}

**Collective apply progress** ([#1969](https://github.com/whizbang-lib/whizbang/issues/1969)). The collective sink
keeps one [progress record](../messaging/collective-events#resuming-an-apply) per collective event and handler, so a
retried apply resumes after its last committed batch. `purge_collective_apply_progress` deletes a finished record once
it is past the window, with three exceptions, each for a reason:

- **Never while the collective's work row is pending.** A collective re-delivered before its completion was written
  must still find its finished record, or it would apply again from its first row.
- **Never an abandoned record, and never a finished record of a collective that has one.** Those describe a
  [dead-lettered collective](../messaging/collective-events#dead-lettered-collectives): they let recovery resume and
  make a rewind fold the collective only into the rows it reached. They are deleted with the last dead letter of their
  collective, by a trigger on `wh_dead_letters`, not by this sweep. After that, a rewind folds that collective in full
  again.
- **Never a record a collective stamp still names, or one an open absence may still need** (migration 1360). A replay
  folds a stamp by its apply, and a record that returns catches the apply up, so both need the record. Whether a stamp
  names it is one read of the stamps' apply index on each stamps table, never the record's `stamps` count, which is an
  upper bound ([stamp retention](../messaging/collective-events#stamp-retention)).
- **Nothing under `debug_mode`,** like every task here.

A collective whose finished record was swept replays in full, which is right: it finished. The sweep adds no index: the
table holds a row per collective and handler, not per projection row.
{verified: CollectiveApplyProgressSqlTests.TheSweep_RemovesAFinishedRecordPastTheHorizon_AndKeepsAYoungerOneAsync, CollectiveApplyProgressSqlTests.TheSweep_HonorsTheConfiguredHorizonAsync, CollectiveApplyProgressSqlTests.TheSweep_KeepsAFinishedRecord_WhileItsWorkRowIsPendingAsync, CollectiveApplyProgressSqlTests.TheSweep_KeepsUnfinishedAndAbandonedRecords_AndTheFinishedRecordsOfADeadLetteredCollectiveAsync, CollectiveApplyProgressSqlTests.TheSweep_UnderDebugMode_KeepsEveryRecordAsync, CollectiveApplyProgressSqlTests.PurgingTheDeadLetter_SweepsItsAbandonedRecords_AndKeepsTheFinishedOnesAsync}

Each setting lives under `Whizbang:Workers:Maintenance:Retention` and is published to `wh_settings` before the sweep reads it (next section); the keys are listed under [Database-side settings](../../operations/configuration/configuration-reference#database-side-settings).

### Drained default partitions give their space back {#drained-default-partitions}

The traces (`wh_traces`), staged metadata (`wh_event_metadata_staging`) and `wh_log` are swept the same way once
partitioned and maintained: only their default partition, row by row. On a server where tracing ran before day
partitions existed, that default partition holds weeks of rows that all reach the window within days of one another,
which is what the per-call batch limit above bounds. Deleting the rows did not return the partition's space, though:
autovacuum makes it reusable, but nothing writes there once day partitions cover every day, and its indexes never
shrink. So once a sweep has drained a default partition, it truncates it:

- only when the statistics say the partition holds no rows and it still has pages;
- under an `ACCESS EXCLUSIVE` lock on the default partition alone, taken without waiting (`NOWAIT`): a lock not granted
  at once, for example while a reader holds the partition, leaves it to a later cycle;
- after checking again, under that lock, that it holds no row, so statistics that are stale never cost a row.

The task's status then adds `(drained default partition truncated)`. Appends routed to the day partitions never wait
on it; a write routed to the default partition waits for the maintenance transaction to commit. Under `debug_mode`
nothing is swept or truncated.
{verified: LedgerDefaultPartitionSweepTests.TheTraceSweep_IsBoundedPerCall_AndTheNextCallGoesOnAsync, LedgerDefaultPartitionSweepTests.ADrainedDefaultPartition_IsTruncated_AndAnotherIsLeftAloneAsync, LedgerDefaultPartitionSweepTests.ADefaultPartitionAnotherTransactionHolds_IsLeftForALaterCycleAsync, LedgerDefaultPartitionSweepTests.UnderDebugMode_NothingIsSwept_AndNoDefaultPartitionIsTruncatedAsync}

```mermaid{caption="A default-partition sweep deletes at most a bounded number of batches per call, and truncates the partition once it is drained and a lock is granted without waiting." tests=["LedgerDefaultPartitionSweepTests.TheTraceSweep_IsBoundedPerCall_AndTheNextCallGoesOnAsync", "LedgerDefaultPartitionSweepTests.ADrainedDefaultPartition_IsTruncated_AndAnotherIsLeftAloneAsync", "LedgerDefaultPartitionSweepTests.ADefaultPartitionAnotherTransactionHolds_IsLeftForALaterCycleAsync"]}
flowchart TD
  A["Sweep the default partition<br/>(rows past the window)"] --> B{"ledger_sweep_max_batches<br/>full batches?"}
  B -- yes --> C["Status: capped,<br/>next cycle goes on"]
  B -- no --> D{"Statistics: no rows,<br/>pages left?"}
  D -- no --> E["ok"]
  D -- yes --> F{"Lock granted<br/>without waiting?"}
  F -- no --> E
  F -- yes --> G{"Empty under<br/>the lock?"}
  G -- no --> E
  G -- yes --> H["TRUNCATE: heap and<br/>index space returned"]
```

## Collective stamp maintenance {#collective-stamp-maintenance}

{verified: CollectiveStampPruneTests.TheStep_RecordsTheStampsTotal_ThePrunableAndPruned_AndTheOldestHeldAgeAsync, CollectiveStampPruneTests.ThePrune_RefusesAboveTheFloor_AndStopsAtItsBudgetAsync, CollectiveRecaptureTests.AnInterruptedPass_IsResumedAndClosedByTheMaintenanceStep_ACycleAtATimeAsync, CollectiveLegacySettlingTests.AnInterruptedPass_IsResumedByTheMaintenanceStep_ACycleAtATimeAsync, CollectiveFingerprintTests.AChangedDefault_IsReportedOnce_WithAnExactCountUnderTheCap_ThroughTheMaintenanceStepAsync, CollectiveStampingGateTests.AnApplyCreatedBeforeTheGateOpened_StaysLegacy_AfterItOpensAsync}

A host with [collective events](../messaging/collective-events) runs four steps of its own. Each is bounded per cycle and
resumes where it stopped:

| Step | Each cycle | Bounded by |
|---|---|---|
| `collective-stamping-gate` | Opens the `collective_stamping` gate once no instance of a release before stamping is live ([the stamping gate](../../operations/infrastructure/migrations#collective-stamping)) | One statement |
| `collective-stamp-prune` | Deletes the stamps at or below their record's replay floor, and the closed, caught-up absences the floor has passed; sets the `whizbang.collective.stamps.*` gauges ([stamp retention](../messaging/collective-events#stamp-retention)) | `StampPruneBatchSize` per batch (1,000), `StampPruneMaxBatchesPerCycle` batches (50) |
| `collective-open-passes` | Carries every open [recapture](../messaging/collective-events#recapturing-recorded-decisions) and [legacy settling](../messaging/collective-events#settling-legacy-applies) pass forward by one cycle, and closes a recapture whose rewinds have run | `RecaptureBatchSize` records a page (1,000), `MaxBatchesPerCycle` pages (50) |
| `collective-drift-report` | Logs each collective handler whose code changed, and changed collective defaults, once, with the recorded applies decided under the earlier one ([when the code or the defaults change](../messaging/collective-events#when-the-code-or-the-defaults-change)) | `DriftReportCountCap` applies counted per change (10,000) |

The settings are under [`Whizbang:Collectives`](../../operations/configuration/configuration-reference#collectives).
None of them purges a collective's stream or deletes an archive: collective streams are never purged automatically
([a collective stream keeps its history](../messaging/collective-events#a-collective-stream-keeps-its-history)).

## Settings published before the sweep {#settings-published-before-the-sweep}

{verified: MaintenanceWorkerRetentionSyncTests.TheWrite_HappensBeforeTheSweepReadsItAsync, MaintenanceWorkerRetentionSyncTests.EachCycle_PublishesTheConfiguredValuesInOneWriteAsync, MaintenanceWorkerRetentionSyncTests.AFailedWrite_IsLoggedWithTheKeysAndTheCycleContinuesAsync, MaintenanceWorkerRetentionSyncTests.ACanceledWrite_PropagatesAsync}

The sweep runs in SQL and reads its retention windows from `wh_settings`, not from the host's options. So the
first thing each cycle does, before any sweep, is publish the host's database-side settings in one write:
`debug_mode` always, and every retention option that is set under `Whizbang:Workers:Maintenance:Retention` and
`Whizbang:Ephemeral`. An option left unset is not written, so a value stored in SQL stands.

- **Every cycle, not once at startup,** so a configuration change takes effect on the next cycle and a stale value
  cannot outlive the option that set it.
- **Best-effort.** A failed write is logged as a warning naming the keys it was publishing, and the cycle goes on;
  the sweep uses the values already stored.
- **Cancellation is shutdown** and propagates, as for any step.

The options, their environment-variable forms and the key each one publishes are listed under
[Database-side settings](../../operations/configuration/configuration-reference#database-side-settings).

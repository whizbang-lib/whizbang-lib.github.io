---
title: Managed-Resource Run-Control
pageType: guide
version: 1.0.0
category: Resilience
order: 3
description: The coordinated lifecycle state machine, where each resource interprets the phase and acknowledges, and the one run-control path that stand-down, pause and stop all take over the instance's one run permit
tags: 'run-control, run-permit, killswitch, stand-down, pause, stop, lifecycle, state-machine, acknowledgement, drain, migration, resilience'
codeReferences:
  - src/Whizbang.Core/RunControl/LifecyclePhase.cs
  - src/Whizbang.Core/RunControl/IWhizbangRunControl.cs
  - src/Whizbang.Core/RunControl/WhizbangLifecycleCoordinator.cs
  - src/Whizbang.Core/RunControl/WhizbangLifecycleState.cs
  - src/Whizbang.Core/RunControl/IWhizbangKillswitch.cs
  - src/Whizbang.Core/RunControl/IWhizbangLifecycleState.cs
  - src/Whizbang.Core/RunControl/IWhizbangRunController.cs
  - src/Whizbang.Core/RunControl/WhizbangRunController.cs
  - src/Whizbang.Core/RunControl/WhizbangRunPermit.cs
  - src/Whizbang.Core/RunControl/RunPermitHold.cs
  - src/Whizbang.Core/RunControl/RunState.cs
  - src/Whizbang.Core/RunControl/WhizbangLifecycleOptions.cs
  - src/Whizbang.Core/RunControl/LifecycleAckTimeoutException.cs
  - src/Whizbang.Core/RunControl/LifecyclePhaseWorker.cs
  - src/Whizbang.Core/Startup/StartupStageRunControl.cs
  - src/Whizbang.Core/RunControl/WhizbangRunControlServiceCollectionExtensions.cs
  - src/Whizbang.Core/Startup/StartupStageHostLifecycle.cs
  - src/Whizbang.Core/Startup/StandbyWatcher.cs
  - src/Whizbang.Core/Startup/StartupStandDown.cs
  - src/Whizbang.Core/Startup/MaintainerDuty.cs
  - src/Whizbang.Core/Workers/ClaimWorker.cs
  - src/Whizbang.Core/Workers/TransportConsumerWorker.cs
  - src/Whizbang.Core/Workers/ServiceBusConsumerWorker.cs
  - src/Whizbang.Data.Postgres/Notifications/PgRoleElector.cs
testReferences:
  - tests/Whizbang.Core.Tests/RunControl/LifecyclePhaseTests.cs
  - tests/Whizbang.Core.Component.Tests/RunControl/WhizbangLifecycleCoordinatorTests.cs
  - tests/Whizbang.Core.Tests/RunControl/WhizbangLifecycleStateTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/HeartbeatWorkerRequestFieldsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Startup/StartupStageRunControlTests.cs
  - tests/Whizbang.Core.Component.Tests/Startup/StartupWiringAuditTests.cs
  - tests/Whizbang.Core.Component.Tests/RunControl/WhizbangRunPermitTests.cs
  - tests/Whizbang.Core.Tests/RunControl/WhizbangKillswitchTests.cs
  - tests/Whizbang.Core.Tests/RunControl/WhizbangRunControlDiTests.cs
  - tests/Whizbang.Core.Component.Tests/RunControl/LifecyclePhaseWorkerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/WhizbangDatabaseInitializerServiceTests.cs
  - tests/Whizbang.Core.Component.Tests/RunControl/WhizbangRunControllerTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Startup/StartupStageHostLifecycleTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Startup/StartupStandDownTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Startup/MaintainerDutyTests.cs
  - tests/Whizbang.Core.Component.Tests/Startup/StandbyWatcherTests.cs
  - tests/Whizbang.Core.Component.Tests/Startup/CoordinationSourceGuardTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ClaimWorkerRunPermitTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerRunPermitTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ServiceBusConsumerWorkerRunPermitTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RunPermitAuditTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RoleAssignmentElectorE2ETests.cs
verifiedAgainstCommit: 924d20f7
verifiedDate: 2026-10-22
---

# Managed-Resource Run-Control

Run-control is the **enforcement** face of the managed-resource control plane (its partner is
[health](managed-resource-health)). Both are driven by **one thing**: a single lifecycle **state
machine** Whizbang owns and advances. Whizbang broadcasts the current phase; **each resource interprets
it for itself** (stay up, pause, drain, stop) and **acknowledges**. There is no central table deciding
what a phase means per component — only the resource knows (the DB stays up during a migration; a worker
drains on shutdown), so the resource owns the decision.

This generalizes the one-way `ISchemaReadyGate` (which gated only workers) into coordinated control over
every managed resource — workers, transport-consume, the write path, offload, temporal, the signal bus.

## The lifecycle state machine

```csharp{title="Lifecycle phases" description="The one state Whizbang owns and advances" category="Implementation" difficulty="BEGINNER" tags=["Resilience","RunControl"] tests=["LifecyclePhaseTests.TransitionalPhases_AreTransitional_NotSettledAsync","WhizbangLifecycleCoordinatorTests.Transition_BroadcastsToEveryParticipantAsync","ColdBootJourneyE2ETests.ColdBoot_DispatchWaitsForMigrateAndReadsRefuse_ThenTheLadderOpensInOrderAsync"]}
public enum LifecyclePhase {
  Starting,           // process booted (transitional)
  Connecting,         // network warmup — DB/transport/offload connecting, before the migration (transitional)
  Migrating,          // schema/data migration in progress (transitional)
  AcceptingCommands,  // the WRITE side is live, the READ side (lenses) not yet (transitional)
  Running,            // fully operational — reads AND writes serving (settled)
  Pausing, Paused,    // pause (transitional → settled)
  StandingBy,         // yielded to a newer migrator; revives or shuts down when it resolves (settled)
  Resuming,           // resume (transitional)
  Stopping, Stopped,  // graceful shutdown
  Faulted,            // bounded window to record/report before dying (transitional)
  Halted              // terminal — reachable ONLY from Faulted (settled)
}
```

A **transitional** phase is the window in which the coordinator has broadcast the change and is awaiting
every resource's ack; the **settled** phase on the other side is "all acknowledged". `Connecting` sits
before `Migrating` because the migration needs a live DB connection.

`AcceptingCommands` makes the CQRS split visible in the ladder. From the schema gate the entire
**write side** is live — commands land durably in the event store and outbox, events flow, the
transport delivers (its client connected back in `Connecting`), and the perspective startup repair is
itself perspective-writing in progress. The **read side** (lenses) keeps refusing: a lens read is a
synchronous claim about *now*, and during the repair window it could be **wrong**, not merely late.
`Running` means the read-model barrier released too — reads and writes both serve. Per dispatch mode:
an outbox-routed command is a durable promise, safe here unconditionally; a *local* command executes
its receptor immediately — its event-store writes are safe (the repair rewrites perspectives, never
events), and if the receptor reads a perspective it inherits the read barrier at the lens seam and
refuses. Each dispatch gets exactly the barrier its actual dependencies require — the point of
seam-level gating over edge gating.

Before `AcceptingCommands`, while the phase is still `Migrating`, a dispatch is not refused: it waits
for the schema gate to open, bounded by `SchemaInitializationOptions.DispatchMaxWait`, and then runs
(see [Database Readiness](../operations/workers/database-readiness#dispatch-waits-for-the-migration)).
Lenses keep refusing until the read-model barrier releases
{verified: ColdBootJourneyE2ETests.ColdBoot_DispatchWaitsForMigrateAndReadsRefuse_ThenTheLadderOpensInOrderAsync}.

`StandingBy` is the rolling-upgrade rung: an older instance yields when a newer migrator requests
standby, then either revives (rollback: `Resuming`, then `Running`, without going back through
`AcceptingCommands`, because both gates are sticky-open) or shuts down (the migration committed beneath its
binary). Standing by, pausing and stopping all take [the one run-control path](#one-run-control-path).
`Faulted → Halted` is a two-step death: `Faulted` is a bounded window to log/emit/flush, *then* the terminal
`Halted` (a graceful shutdown ends in `Stopped`, never `Halted`).

## Each resource interprets the phase

```csharp{title="Run-control participant" description="A resource interprets the phase and acknowledges" category="Implementation" difficulty="BEGINNER" tags=["Resilience","RunControl"] tests=["WhizbangLifecycleCoordinatorTests.Transition_BroadcastsToEveryParticipantAsync","WhizbangRunControlDiTests.AddWhizbangRunControl_BroadcastsToRegisteredAdaptersAsync"]}
public interface IWhizbangRunControl {
  string Component { get; }                                    // "workers", "transport", "event-store", ...
  // Interpret the phase for THIS resource, do the work, ack by completing. Mandatory: a resource
  // with nothing to do returns a completed task.
  ValueTask OnPhaseAsync(LifecyclePhase phase, CancellationToken cancellationToken);
}
```

A participant decides what a phase means for its resource: the database stays up during a migration, and the
[stage record](#announced-phase) writes the phase on the instance's row. Whether the instance **takes work** is not a
participant's interpretation. It is one fact, the instance's run permit, and one path changes it (see
[One run permit, one path](#one-run-control-path)).

:::updated{version="1.0.0" type="breaking"}
**Removed:** `RunPermitControl` and `RunPermitControl.ForWorkers` ([#2045](https://github.com/whizbang-lib/whizbang/issues/2045)).
The adapter drove a `WhizbangRunPermit` from the broadcast phase, and nothing registered it, so the phase said "paused"
while every worker kept claiming. The permit is now closed and reopened by the run-control path alone.
:::

## Coordinated transitions — every resource acknowledges

```csharp{title="The coordinator" description="Broadcast, barrier, queue, timeout" category="Implementation" difficulty="INTERMEDIATE" tags=["Resilience","RunControl"] tests=["WhizbangLifecycleCoordinatorTests.Transition_Barrier_WaitsForAllAcksBeforeReturningAsync","WhizbangLifecycleCoordinatorTests.Transition_Queue_SerializesTransitionsAsync","WhizbangLifecycleCoordinatorTests.Transition_Timeout_RaisesAckTimeoutAsync"]}
// WhizbangLifecycleCoordinator coordinates each transition:
//   • Barrier  — invoke all resources, await ALL acks before returning.
//   • Timeout  — bound each ack by WhizbangLifecycleOptions.TransitionAckTimeout;
//                a timeout raises LifecycleAckTimeoutException.
//   • Queue    — serialize transitions; concurrent calls queue.
await lifecycle.AdvanceToAsync(LifecyclePhase.Migrating, ct); // broadcasts + awaits all acks
```

A resource that throws or times out surfaces to `WhizbangLifecycleState`, which owns the **fault path**:
it drives the system to `Faulted`, holds for `WhizbangLifecycleOptions.FaultRecordWindow` so resources can
record, then reaches terminal `Halted`.

```csharp{title="Fault path" description="A failed transition faults then halts" category="Implementation" difficulty="INTERMEDIATE" tags=["Resilience","RunControl"] tests=["WhizbangLifecycleStateTests.AdvanceTo_ParticipantThrows_FaultsThenHaltsAfterRecordWindowAsync"]}
// A participant that throws on a transition => Faulted (record window) => Halted.
// AdvanceToAsync does not rethrow — the fault is handled by the machine.
```

## The announced phase {#announced-phase}
{verified: WhizbangLifecycleStateTests.AnnouncedPhase_BeforeAnyTransition_IsStartingAsync, WhizbangLifecycleStateTests.AnnouncedPhase_DuringATransition_IsThePhaseBeingEnteredAsync, WhizbangLifecycleStateTests.AnnouncedPhase_OnTheFaultPath_FollowsThePhaseAsync, WhizbangLifecycleStateTests.AnnouncedPhase_OfAStateThatDoesNotTrackIt_IsItsPhaseAsync, HeartbeatWorkerRequestFieldsTests.BuildRequest_DuringATransition_CarriesThePhaseBeingEnteredAsync}

`IWhizbangLifecycleState` exposes two phases:

| Property | Value |
|---|---|
| `Phase` | The settled phase: it changes only after every resource has acknowledged the transition. |
| `AnnouncedPhase` | The phase this instance announces: the one being entered while a transition is in flight, otherwise `Phase`. |

`AdvanceToAsync` sets `AnnouncedPhase` before it broadcasts the change, and `Phase` after the acks. On the fault path both follow `Faulted` and then `Halted`. An implementation that does not track a separate announced phase gets the default, which returns `Phase`.

The instance's registration row records its phase, and that is what decides whether the instance is [eligible for work](/v1.0.0/fundamentals/workers/instance-liveness#alive-versus-eligible). The row's phase has one writer, the [stage record](/v1.0.0/operations/startup/startup-status#one-writer-of-the-phase): `StartupStageRunControl` is the run-control participant that records each transition, during the transition and before `Phase` changes, in one write of the stage, the phase and the library version. A phase that is a stage's own (`AcceptingCommands`, `Running`, `Stopping`, `Stopped`) enters that stage; a phase off the startup ladder (`Pausing`, `Paused`, `StandingBy`, `Resuming`, `Faulted`, `Halted`) is written alone and keeps the stage. {verified: StartupStageRunControlTests.APhaseThatIsAStage_EntersItAsync, StartupStageRunControlTests.APhaseOffTheLadder_IsAPhaseOnlyWrite_ThatKeepsTheStageAsync, StartupWiringAuditTests.RunControlPlane_RecordsTheInstanceRow_ThroughTheStageParticipantAlone_WithTheLibraryVersionAsync}

The heartbeat and the claim loop's registrations still carry `AnnouncedPhase`, but only so that a row they create, or a row that records no phase, starts with the phase being entered rather than none. They never overwrite a recorded phase, and a claim no longer sends a phase at all (see [Claim loop](/v1.0.0/fundamentals/work-coordinator/claim-loop#lifecycle-phase)).

Entering `AcceptingCommands` is therefore the moment an instance becomes eligible for work, and entering `Stopping` is the moment it stops being eligible, while its heartbeat is still fresh.

## Turnkey — you get this by default

`AddWhizbang()` registers the coordinator, the shared `IWhizbangLifecycleState`, options, the instance's one
`WhizbangRunPermit`, the one run-control path (`IWhizbangRunController`) and the killswitch, plus a driver that
advances the lifecycle from the gates: `Connecting → Migrating` at startup (participants pause or stay up per their
own interpretation), `AcceptingCommands` when the schema gate opens (the write side is live), and `Running` when the
read-model barrier releases (lenses serve). A host without the read barrier registered collapses the last two moments
into one, exactly as before. If initialization never completes the gates never open, so the phase stays `Migrating`:
fail-closed.
{verified: WhizbangRunControlDiTests.AddWhizbangRunControl_RegistersCoordinatorAndStateAsync, WhizbangRunControlDiTests.AddWhizbangRunControl_RegistersOnePermitAndTheOnePathOverItAsync}

## One run permit, one path {#one-run-control-path}

An instance has **one run permit**, and **one path** closes and reopens it: `WhizbangRunController`, registered as
`IWhizbangRunController`. A stand-down, a pause and a stop are the same process and the same code: stop taking work,
finish what is in hand, give back what is held, and say where the instance stands. Only the reason differs.

```csharp{title="The run-control path" description="One path halts the instance for a reason and resumes it after a pause or a stand-down" category="Implementation" difficulty="INTERMEDIATE" tags=["Resilience","RunControl"] tests=["WhizbangRunControllerTests.Halt_ClosesThePermit_ReleasesWorkThenRoles_ThenWritesTheSettledPhaseAsync","WhizbangRunControllerTests.Resume_AfterAPauseOrAStandDown_ReopensThePermitAsync","WhizbangRunControllerTests.Resume_AfterAStop_IsRefusedAsync","WhizbangRunControllerTests.APauseThenAStandDown_TheStandDownsRevival_LeavesTheInstancePausedAsync"]}
public enum RunHaltReason {
  Pause,      // an operator paused the instance; resumable; settles in Paused
  StandDown,  // a newer version is online or needs the schema; resumable; settles in StandingBy
  Stop,       // every exit (host shutdown, the killswitch's stop, ...); final; settles in Stopped
}

public interface IWhizbangRunController {
  WhizbangRunPermit Permit { get; }                         // the one permit every claiming worker obeys
  RunHaltReason? HaltedFor { get; }                         // the strongest reason that holds; null while running
  IReadOnlyCollection<RunHaltReason> HaltedReasons { get; } // every reason that holds; empty while running
  Task HaltAsync(RunHaltReason reason, CancellationToken cancellationToken);
  Task ResumeAsync(RunHaltReason reason, CancellationToken cancellationToken); // lifts that reason; refused after a stop
}
```

`WhizbangRunPermit.ChangeAsync` is internal, so nothing outside the library can close or reopen the permit, and the
path is the only caller inside it.

### The sequence {#halt-sequence}

Every halt runs the same six steps:

| Step | What happens | Pause | Stand-down | Stop |
|---|---|---|---|---|
| 1. Close the permit | No new hold is granted, and every obeyer (a transport consumer) has acted on the close before the step completes. | `Paused` | `Paused` | `Stopped` |
| 2. Write the transitional phase | Recorded on the instance's row; the instance stops being eligible for work. | `Pausing` | `Pausing` | `Stopping` |
| 3. Wait for work in hand | Until every hold is disposed, bounded by [`HeldWorkTimeout`](#held-work-timeout). | | | |
| 4. Release unstarted work | Each `IReleasesHeldWork`: the claim worker gives back the leased streams of its last claim that no drain has started. | | | |
| 5. Release roles | Each `IReleasesHeldRoles`: the role elector releases every role it holds, so a peer takes each one over at once. | | | |
| 6. Confirm | The settled phase of the strongest reason that holds is written (see [several reasons at once](#several-reasons)). | `Paused` | `StandingBy` | `Stopped` |

A resume that lifts the last reason writes `Resuming`, reopens the permit, then writes `Running`.
{verified: WhizbangRunControllerTests.Halt_ClosesThePermit_ReleasesWorkThenRoles_ThenWritesTheSettledPhaseAsync, WhizbangRunControllerTests.Halt_WaitsForEveryHoldBeforeReleasingAsync, WhizbangRunControllerTests.Resume_AfterAPauseOrAStandDown_ReopensThePermitAsync, WhizbangRunPermitTests.Change_TellsEveryObeyerAndAwaitsItAsync}

**Why the permit closes before anything is written.** A phase that says "paused" while workers still claim is the
failure this path exists to remove. Closing first means that by the time a peer, an operator or the migrator reads
`Pausing`, `StandingBy` or `Stopping` on the row, nothing on this instance takes new work.

**Why work is released before roles.** A held stream is released only once nothing is in hand, so a stream a drain has
begun is finished here, never handed to a peer under it. Roles go last because the maintainer and the partition
assigner can keep the fleet's work moving while this instance gives its work back.

**Both phases are written even when nothing is held.** A halt with no holds and no releasers still writes the
transitional and the settled phase, so a fast halt is as visible as a slow one, and the same call twice reports twice.
{verified: WhizbangRunControllerTests.Halt_WithNothingHeldAndNoReleasers_StillWritesBothPhasesAsync, WhizbangRunControllerTests.Halt_Repeated_ReportsAgainAsync}

### The bounded wait {#held-work-timeout}

Step 3 waits at most `WhizbangLifecycleOptions.HeldWorkTimeout`, key `Whizbang:Lifecycle:HeldWorkTimeout`, default
**20 seconds** (see the [configuration reference](../operations/configuration/configuration-reference#whizbanglifecycleoptions)),
and never past the caller's token (host shutdown passes its stop token). Work still in hand when the wait ends keeps
its leases, the path logs how many holds were left, and the halt goes on.
{verified: WhizbangRunControllerTests.Halt_AHoldThatOutlastsTheBound_IsLeftAndTheHaltGoesOnAsync, WhizbangRunControllerTests.Halt_CanceledWhileWaitingForHeldWork_IsLogged_AndTheHaltStillCompletesAsync, WhizbangRunControlDiTests.AddWhizbangRunControl_TheHeldWorkBound_BindsFromConfigurationAsync}

**Why 20 seconds.** Host shutdown takes this path while every worker is still running, inside the host's default
30-second shutdown budget. Twenty seconds for the work in hand leaves the rest for the hosted services to stop and the
instance to deregister. A host that raises `HostOptions.ShutdownTimeout` can raise this bound with it.

### Every step after the close is best-effort {#best-effort-steps}

The caller's token bounds every step: acting on the close, the wait for work in hand and each release. Host shutdown
passes its stop token, so the path cannot overrun the host's shutdown budget. An obeyer that fails to act on the close,
a releaser that cannot reach the database, work that outlasts the bound, and a step the caller's token cuts short are
each logged at Warning, and the halt still finishes: the permit is closed and both phases are written on a token of
their own, so a caller whose budget is already spent still gets a confirmed halt and no exception. Whatever was not
released is taken over by a peer when its lease lapses, exactly as after a crash, which the design already bounds.
{verified: WhizbangRunControllerTests.Halt_AnObeyerThatFails_DoesNotStopTheHaltAsync, WhizbangRunControllerTests.Halt_AReleaserThatFails_IsLoggedAndTheRestStillRunAsync, WhizbangRunControllerTests.Halt_AnOperationCanceledThatIsNotTheCallers_IsAFailedStep_AndTheHaltGoesOnAsync, WhizbangRunControllerTests.Halt_CanceledWhileAnObeyerActs_IsLogged_AndTheHaltStillCompletesAsync, WhizbangRunControllerTests.Halt_CanceledWhileWaitingForHeldWork_IsLogged_AndTheHaltStillCompletesAsync, WhizbangRunControllerTests.Halt_AReleaseThatBlocksUntilCanceled_IsCutShortByTheCallersToken_AndTheHaltCompletesAsync, WhizbangRunControllerTests.Halt_WithTheCallersBudgetAlreadySpent_StillClosesThePermitAndWritesBothPhasesAsync}

**Why not fail the halt.** A halt that throws halfway leaves an instance that has stopped claiming and still reports
`Running`, which is worse than either state. The lease lapse is the fallback every coordination path already relies
on, so a failed or cut-short release costs a delay, never a duplicate.

**Why the caller's token bounds the steps but not the phases.** Releasing work and roles against an unreachable
database could otherwise wait out each command's timeout and run past the host's stop budget, ending the process
before `Stopped` is written. Cutting the releases short costs only the lease lapse; skipping the phase writes would
leave the row saying the instance still serves.

### A pause or a stand-down resumes; a stop is final {#resume-and-stop}

Halts and resumes are serialized, so a stand-down and a host stop that arrive together run one after the other.

#### Several reasons at once {#several-reasons}

The path keeps **every reason that holds the permit closed**: an operator can pause an instance that is standing by,
and a newer version can ask a paused instance to stand by. `HaltedReasons` lists them all, and `HaltedFor` is the
strongest: a stop, then a stand-down, then a pause.

- **A resume lifts only its own reason.** `ResumeAsync` takes the reason being lifted: the killswitch's resume lifts
  the pause, and the standby watcher's revival lifts the stand-down, as does its resume once nothing newer is serving
  ([resuming after a stand-down](../operations/startup/rolling-upgrades#resuming)).
- **The permit reopens only when no reason remains.** A resume that lifts the last reason writes `Resuming`, reopens the
  permit and writes `Running`. A resume that leaves another reason in place keeps the permit closed and writes the
  settled phase of the strongest reason left: a revival during an operator's pause leaves the instance `Paused`, and an
  operator's resume during a stand-down leaves it `StandingBy`.
- **A resume for a reason that does not hold changes nothing**, and a resume while running changes nothing.
- **A halt reports the strongest reason.** A pause while standing by keeps reporting `StandingBy`.

{verified: WhizbangRunControllerTests.APauseThenAStandDown_TheStandDownsRevival_LeavesTheInstancePausedAsync, WhizbangRunControllerTests.AStandDownThenAPause_AnOperatorsResume_LeavesTheInstanceStandingByAsync, WhizbangRunControllerTests.Resume_ForAReasonThatDoesNotHold_ChangesNothingAsync, WhizbangRunControllerTests.Resume_AfterAPauseOrAStandDown_ReopensThePermitAsync, WhizbangRunControllerTests.Resume_WhenRunning_ChangesNothingAsync, StandbyWatcherTests.ARevival_WhileAnOperatorsPauseHolds_LeavesTheInstancePausedAsync}

**Why every reason is kept.** Each reason belongs to someone different: the pause to an operator, the stand-down to a
newer version's migration. If one reason replaced the other, a rollback's revival would silently undo the operator's
pause, and an operator's resume would put an instance back to work under a newer schema while the migrator still
waits on it. Each owner lifts only what it imposed.

#### A stop is final {#stop-is-final}

- **A stop wins.** Once stopped, a later pause or stand-down changes nothing, and a resume of any reason throws
  `InvalidOperationException`. The permit's `Stopped` state cancels every waiter and never reopens.
- **A stop over other reasons stops.** A paused or standing-by instance that is then stopped goes on to `Stopped`.

{verified: WhizbangRunControllerTests.Resume_AfterAStop_IsRefusedAsync, WhizbangRunControllerTests.Halt_AfterAStop_IsNotAPauseAsync, WhizbangRunControllerTests.Halt_AStopAfterAPause_StopsAsync, WhizbangRunControllerTests.AStopWithAPauseAndAStandDownHeld_IsFinal_AndReportsStoppedAsync, WhizbangRunPermitTests.Stopped_NeverReopensAsync, WhizbangRunPermitTests.Enter_WhenStopped_IsCanceledAsync}

**Why a stop is final.** A stop is the halt of the [one exit path](../operations/startup/instance-exits): the process
is done, whether the host was asked to stop, an operator stopped it, or it was evicted or crashed. Workers whose waits
the stop canceled have ended their loops, so reopening the permit would bring back an instance with half its workers
gone. A stopped instance is restarted, not resumed, and the exit path ends the process so its host can restart it.

### The lifecycle guard {#lifecycle-guard}

`WhizbangLifecycleState` refuses two moves:

- **Nothing leaves a terminal phase.** `Stopped` and `Halted` are final; a later advance is ignored.
- **No startup phase while halted.** While the phase is `Pausing`, `Paused`, `StandingBy` or `Stopping`, a move onto
  the startup ladder (`Starting`, `Connecting`, `Migrating`, `AcceptingCommands`, `Running`) is ignored. Only the path
  moves a halted instance on: `Resuming`, a further halt, or the settled phase of its own halt.

{verified: WhizbangLifecycleStateTests.AdvanceTo_FromATerminalPhase_IsIgnoredAsync, WhizbangLifecycleStateTests.AdvanceTo_AStartupPhaseWhileHalted_IsIgnoredAsync, WhizbangLifecycleStateTests.AdvanceTo_TheRunControlPathFromAHalt_IsAcceptedAsync}

**Why.** The startup driver advances the phase as the gates open. A startup step that finishes late, after an operator
paused the instance or a newer version asked it to stand by, would otherwise write `Running` over the halt and say the
instance serves while its permit is closed.

### Who calls the path {#who-calls-the-path}

| Caller | Reason | When |
|---|---|---|
| The killswitch: `PauseAsync`, `ResumeAsync` | `Pause`, lifts `Pause` | An operator asks |
| `StandbyWatcher` | `StandDown`, then lifts `StandDown` on revival or resume | A newer live peer requests standby, a [newer version comes online](../operations/startup/rolling-upgrades#cluster-wide-stand-down), or the running instance finds itself obsolete; revival after a rollback or a dead migrator, and [resume](../operations/startup/rolling-upgrades#resuming) once nothing newer is serving |
| The Assess stand-down (`StartupStandDown`) | `StandDown` | The Assess verdict is `StandDown` at startup ([standing down](../operations/startup/rolling-upgrades#standing-down)) |
| The [one exit path](../operations/startup/instance-exits) (`WhizbangInstanceExit`), with the host's stop token | `Stop` | Every exit: host shutdown (`StartupStageHostLifecycle.StoppingAsync` completes the exit before any hosted service stops; [shutdown stages](../operations/startup/startup-status#shutdown-takes-the-run-control-path)), the killswitch's `StopAsync`, a committed upgrade, an eviction, a crash, a startup failure |
| `ServiceBusConsumerWorker.PauseAllSubscriptionsAsync` and `ResumeAllSubscriptionsAsync` | `Pause`, lifts `Pause` | Only when the registered path closes this consumer's permit ([the transport consumer](../messaging/transports/transport-consumer#run-permit)) |

{verified: WhizbangKillswitchTests.PauseAsync_TakesTheRunControlPath_ClosingThePermitUntilResumedAsync, WhizbangKillswitchTests.StopAsync_ClosesThePermitForGood_AndAResumeIsRefusedAsync, StandbyWatcherTests.ANewerLivePeersRequest_StandsDownThroughTheRunControlPathAsync, StandbyWatcherTests.AWithdrawnRequestAndARollback_RevivesUsAsync, StartupStandDownTests.Record_WithTheRunControlPath_StandsDownThroughItAsync, StartupStandDownTests.FromServices_TakesTheRegisteredRunControlPathAsync, StartupStageHostLifecycleTests.Stopping_CompletesTheExitPath_OnTheHostsStopTokenAsync, WhizbangInstanceExitTests.EachCause_SetsItsExitCode_WritesOneEntryAtItsLevel_HaltsAndStopsTheHostOnceAsync, WhizbangInstanceExitTests.TheKillswitchStop_ExitsAsAnOperatorStop_WithExitCodeZeroAsync, StandbyWatcherUpgradeStandDownTests.TheNewerInstanceDies_TheStoodDownInstanceResumes_BecauseAFreshStartWouldServeAsync, ServiceBusConsumerWorkerRunPermitTests.PauseAll_WithTheRunControlPathRegistered_TakesThePath_AndResumeAllReopensItAsync}

A host without the worker pipeline has no permit, no held work and no roles, so its Assess stand-down only records
`StandingBy`.
{verified: StartupStandDownTests.Record_StaysInPreflight_NamingTheReason_AndStandsByAsync}

### Who obeys the permit {#who-obeys-the-permit}

| Hosted service | How it obeys | Verified |
|---|---|---|
| `ClaimWorker`, `MultiStreamCommandWorker`, `CoalesceShipWorker`, `ScheduleWorker` | Each claim is taken inside a hold of the permit (`RunPermit.EnterAsync`), so a closed permit holds the next claim and the path waits for the one in hand. A stopped permit ends the loop without a claim. | {verified: ClaimWorkerRunPermitTests.AClosedPermit_HoldsTheFirstClaim_AndEveryClaimIsTakenInsideAHoldAsync, ClaimWorkerRunPermitTests.AStoppedPermit_EndsTheClaimLoopWithoutAClaimAsync, MultiStreamCommandWorkerTests.RunOnceAsync_WhileTheRunPermitIsClosed_ClaimsNothingUntilItReopensAsync, MultiStreamCommandWorkerTests.RunOnceAsync_WhenTheRunPermitIsStopped_EndsWithoutClaimingAsync, MultiStreamCommandWorkerLoopTests.Loop_AStoppedRunPermit_EndsTheLoopWithoutAClaimAsync, CoalesceShipWorkerTests.RunOnce_WhileTheRunPermitIsClosed_FoldsNothingUntilItReopensAsync, ScheduleWorkerTests.TickOnce_WhileTheRunPermitIsClosed_FiresNothingUntilItReopensAsync} |
| `TransportConsumerWorker`, and `ServiceBusConsumerWorker` when a host registers it | Called back by the transport rather than looping, so it acts on each change (`RunPermit.Obey`): every subscription is paused before the close completes and resumed on the reopening. A subscription established while the permit is closed is paused at once. | {verified: TransportConsumerWorkerRunPermitTests.AClose_PausesEverySubscriptionBeforeTheChangeCompletes_AndAReopeningResumesThemAsync, TransportConsumerWorkerRunPermitTests.APermitClosedBeforeSubscribing_LeavesTheSubscriptionsPausedAsync, ServiceBusConsumerWorkerRunPermitTests.AClose_PausesEverySubscriptionBeforeTheChangeCompletes_AndAReopeningResumesThemAsync, ServiceBusConsumerWorkerRunPermitTests.APermitClosedBeforeSubscribing_LeavesEverySubscriptionPausedAsync} |
| The maintenance and integrity workers (`MaintenanceWorker`, `IntegrityAuditWorker`, `IntegrityCheckpointWorker`, `IntegrityDeliveryWorker`, `RepairDrainWorker`, `OriginReattributionWorker`, `SubscriptionBackfillWorker`, `IntegrityLedgerRecheckWorker`) | Through the one maintainer question: no instance has a turn while its permit is closed. | {verified: MaintainerDutyTests.WhileTheRunPermitIsClosed_NoInstanceHasATurnAsync, MaintainerDutyTests.WithoutRoleAssignment_AClosedPermit_StillHasNoTurnAsync} |
| The duty holders (the holder loop, the partition assigner, the commit-order stamper) | Through the role elector: while the permit is closed every vote is refused as `DutyRefusal.Halted`. | {verified: RoleAssignmentElectorE2ETests.WhileTheRunPermitIsClosed_EveryVoteIsRefusedAsHalted_UntilItReopensAsync} |
| The drain, flush and lease-renewal workers | They take no work; they finish the work this instance already holds, so they keep running while the permit is closed. | {verified: RunPermitAuditTests.EveryHostedService_SaysHowItObeysTheRunPermit_AndTheObeyersHoldTheOnePermitAsync} |
| Dead-letter recovery, the transport dead-letter drain and subscription expansion | They return dead letters to the queues for every instance, or configure subscriptions; this instance takes that work back only through the claim worker and the consumer, which obey the permit. They keep running. | {verified: RunPermitAuditTests.EveryHostedService_SaysHowItObeysTheRunPermit_AndTheObeyersHoldTheOnePermitAsync} |

A worker built without a permit gets a private one that is never closed: it is under no run control, which is what a
test that constructs a worker directly wants. A worker resolved from the container gets the container's one permit.

**Why holds rather than a phase check.** A worker that checked the phase before claiming would race the path: it could
read `Running`, the path could close and find nothing held, and the claim would land after the halt was confirmed. A
hold is taken under the permit's lock, so the path either sees it and waits for it, or the worker never gets it.

### Enforcement {#run-permit-enforcement}

Two tests keep every worker on the permit, so the next hosted service cannot take work through a stand-down, a pause
or a stop by accident:

- **`RunPermitAuditTests`** composes a real host the way a consumer does, registers `ServiceBusConsumerWorker` the way a
  host does, and builds it. Every hosted service must have a stated place: it obeys the permit itself and holds the
  container's one permit, obeys through the maintainer question or the elector, finishes work it already holds, or
  takes no work. A hosted service with no place fails, naming it.
- **`CoordinationSourceGuardTests`** scans the source. It fails on a claim call that neither takes a hold nor asks the
  maintainer question, on a halting phase (`Pausing`, `Paused`, `StandingBy`, `Stopping`, `Stopped`, `Resuming`)
  written outside the path, and on a hosted worker that subscribes to a transport without obeying the permit. It also
  checks that each scan finds what it guards (both consumers among them), so it cannot pass by reading nothing. See
  [Gravity](../../contributors/gravity.md#run-permit-guard).

{verified: RunPermitAuditTests.EveryHostedService_SaysHowItObeysTheRunPermit_AndTheObeyersHoldTheOnePermitAsync, CoordinationSourceGuardTests.EveryClaim_ObeysTheRunPermitAsync, CoordinationSourceGuardTests.HaltingPhases_AreWrittenOnlyByTheRunControlPathAsync, CoordinationSourceGuardTests.EveryHostedConsumer_ObeysTheRunPermitAsync, CoordinationSourceGuardTests.TheRunControlScans_SeeWhatTheyGuardAsync}

### Kept on purpose {#run-control-kept-on-purpose}

- **The per-role drain request.** A newer release still asks an older holder to drain a role
  (`IDutyGrant.DrainRequested`): instances on an older release understand that request and not this path, and they are
  what a rolling deploy runs beside.
- **A stopping instance may still claim in SQL.** Migration 300 keeps a caller whose phase is `Stopping` claiming its
  share ([the claim's kept cases](../fundamentals/work-coordinator/claim-loop#ineligible-caller-claims-nothing)). An
  instance on this release has closed its permit before it writes `Stopping`, so only older instances reach that rule
  now. Its removal is tracked in [#2053](https://github.com/whizbang-lib/whizbang/issues/2053).

:::updated{version="1.0.0" type="breaking"}
**Changed** ([#2045](https://github.com/whizbang-lib/whizbang/issues/2045)):

- A pause stops claiming in the process. Earlier releases broadcast `Pausing` and `Paused` while workers kept polling,
  and only the claim SQL refused them.
- On host shutdown `Stopped` is written once held work and roles are released, before the hosted services stop, and the
  shutdown stage messages are `stopping, finishing in-flight work` and `stopped`.
- A stand-down writes `Pausing` before `StandingBy`, and a revival writes `Resuming` before `Running`.
- `TransportConsumerWorker.PauseAllSubscriptionsAsync` and `ResumeAllSubscriptionsAsync` are internal. Pause through the
  killswitch.

**Removed:** `RunPermitControl`, `DutyShutdownReleaseService`, and `IReleasesDutiesOnShutdown`, replaced by
`IReleasesHeldRoles`, which the path calls in step 5.
:::

## Operator killswitch

```csharp{title="Operator control" description="Pause or stop everything through the run-control path, or pin one component" category="Configuration" difficulty="INTERMEDIATE" tags=["Resilience","RunControl"] tests=["WhizbangKillswitchTests.PauseAsync_TakesTheRunControlPath_ClosingThePermitUntilResumedAsync","WhizbangKillswitchTests.StopAsync_ClosesThePermitForGood_AndAResumeIsRefusedAsync","WhizbangKillswitchTests.PauseAsync_DrivesPausingThenPausedAsync","WhizbangKillswitchTests.OverrideComponent_PinsOneResource_IndependentOfSystemPhaseAsync","WhizbangInstanceExitTests.TheKillswitchStop_ExitsAsAnOperatorStop_WithExitCodeZeroAsync"]}
// Coarse: the one run-control path, the same one a stand-down and host shutdown take.
await killswitch.PauseAsync();   // permit closes, Pausing, held work and roles released, Paused
await killswitch.ResumeAsync();  // lifts the pause: Resuming, permit reopens, Running (unless a stand-down still holds)
await killswitch.StopAsync();    // exits: permit closes for good, Stopping, held work and roles released, Stopped,
                                 // the exit is recorded, and the process ends with exit code 0

// Fine: pin ONE component independent of the system phase (e.g. drain a transport for maintenance).
await killswitch.OverrideComponentAsync("transport", LifecyclePhase.Stopping);
await killswitch.ClearComponentOverrideAsync("transport"); // back to the current system phase
```

The coarse controls are the [run-control path](#one-run-control-path): a pause stops every claiming worker and every
transport consumer in the process and hands this instance's roles to its peers. A resume lifts only the operator's
pause, so an instance that is also standing by stays standing by until its revival. A stop is final, and it **ends the
process**: `StopAsync` takes the [one exit path](../operations/startup/instance-exits) as an `OperatorStop`, which halts
through the run-control path, writes the exit's entry and row, and stops the host with exit code 0; it returns once the
exit has completed. A pinned component ignores system transitions until cleared, and every
change, coarse or fine, still goes through the ack barrier. Tune the ack timeout, the fault window and the held-work
bound via `services.AddWhizbangRunControl(o => …)` or `Whizbang:Lifecycle`.

:::updated{version="1.0.0" type="breaking"}
**Changed** ([#2126](https://github.com/whizbang-lib/whizbang/issues/2126)): the killswitch's `StopAsync` ends the
process (exit code 0) once held work and roles are released. Earlier releases left the process running in `Stopped`
until something restarted it. **Why:** a stop is final, so a stopped process could only ever be restarted; ending it
lets the host do that, and the exit is recorded like every other.
{verified: WhizbangInstanceExitTests.TheKillswitchStop_ExitsAsAnOperatorStop_WithExitCodeZeroAsync}
:::

See [Managed-Resource Health](managed-resource-health) for the observe face (the same phase decides what
each resource's health *means*) and the [availability gate](database-availability-middleware).

## Operating mode {#operating-mode}

Pause and stop are all-or-nothing: the instance takes no work. The [operating mode](../operations/operating-mode/operating-mode)
is the finer control built on the same state: a mode such as `Isolated` keeps the instance working while it holds or
suppresses individual capabilities (relay, consume, provisioning, schedules, outbound effects). The run permit is a
projection of the operating state, so pause, stand-down and stop keep their meaning and there is still one state
machine. Use the operating mode for a disaster-recovery drill, production data in another environment, a failover, or
incident containment that must not stop internal work.

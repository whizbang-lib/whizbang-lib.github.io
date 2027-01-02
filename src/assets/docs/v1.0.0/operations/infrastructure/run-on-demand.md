---
title: Run Scheduled Work on Demand
pageType: guide
version: 1.0.0
category: Infrastructure
order: 9
description: >-
  How an operator runs, on demand, the work Whizbang otherwise runs only on a schedule or when the service is idle: the
  maintenance cycle's tasks and steps, the integrity checks, and the other timed workers. The three commands, every name
  they take, the wh_run_requests table that carries each run, the idle gate, reporting back, and the options.
tags: >-
  operations, maintenance, run now, on demand, RunMaintenanceNowCommand, RunIntegrityNowCommand, RunWorkerNowCommand,
  wh_run_requests, RunRequestCompleted, idle gate, SkipIdleGate, ReportBack, duty holder, maintainer, deep audit,
  full-history compare, seal recheck, table rewrite, maintenance window, Whizbang:RunRequests
codeReferences:
  - src/Whizbang.Core/Commands/System/RunNowCommands.cs
  - src/Whizbang.Core/RunRequests/RunRequest.cs
  - src/Whizbang.Core/RunRequests/RunNowAction.cs
  - src/Whizbang.Core/RunRequests/RunNowActionNames.cs
  - src/Whizbang.Core/RunRequests/RunRequestOptions.cs
  - src/Whizbang.Core/RunRequests/RunRequestIntake.cs
  - src/Whizbang.Core/RunRequests/RunRequestExecutor.cs
  - src/Whizbang.Core/RunRequests/RunRequestServiceCollectionExtensions.cs
  - src/Whizbang.Core/Workers/MaintenanceWorker.RunRequests.cs
  - src/Whizbang.Core/Workers/IntegrityAuditWorker.cs
  - src/Whizbang.Data.Postgres/RunRequests/PostgresRunRequestStore.cs
  - src/Whizbang.Data.Postgres/RunRequests/RunRequestReceptor.cs
  - src/Whizbang.Data.Postgres/Migrations/1595_AnOperatorRunsScheduledWorkOnDemand.sql
testReferences:
  - tests/Whizbang.Core.Unit.Workers.Tests/RunRequests/RunRequestIntakeTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/RunRequests/RunRequestExecutorTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/RunRequests/MaintenanceRunRequestTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/RunRequests/RunNowActionsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/RunRequests/RunRequestRegistrationTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/RunRequests/IntegrityAuditOnRequestTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RunRequests/RunRequestStoreSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/RunRequests/DapperRunRequestTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/RunRequests/RunRequestLaneTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RunRequests/RunRequestLaneIntegrationTests.cs
---

# Run Scheduled Work on Demand

Whizbang runs much of its housekeeping on a schedule or only when the service is idle: the
[maintenance cycle](maintenance.md) every interval behind the idle gate, a deep integrity audit once a day, the
full-history compare and the seal recheck every seventh audit, and a handful of timed workers. An operator who has just
queued an integrity exclusion, restored an archive or fixed a defect should not have to wait for the next sweep, and a
busy service can defer that sweep for a long time.

Three system commands run that work now, on the instance holding the maintainer duty, and record each run in a table
whose row says what ran and how.

## The commands {#the-commands}

| Command | Runs | Names |
|---|---|---|
| `RunMaintenanceNowCommand(string[]? Tasks)` | the maintenance cycle's built-in tasks and registered steps | [task and step names](#maintenance-task-names); null or empty runs all of them |
| `RunIntegrityNowCommand(string Check, Guid? OriginServiceId)` | one integrity check or integrity worker pass | [integrity names](#integrity-names) |
| `RunWorkerNowCommand(string[] Workers)` | one pass of other timed workers | [worker names](#worker-names) |

Every command also takes:

| Property | Default | Meaning |
|---|---|---|
| `RequestId` | the command's message id | The request's id, to read its row and to match its completion event. A redelivered command carries the same id, so it is one request. |
| `ReportBack` | `false` | Publish [`RunRequestCompleted`](#reporting-back) when the run ends. |
| `Reason`, `RequestedBy` | none | Recorded on the request's row. |
| `SkipIdleGate` (maintenance only) | `false` | Run the named tasks on the next tick even while the service is busy. See [the idle gate](#the-idle-gate). |

```csharp{
title: "Run the operational retention now and wait for the outcome"
description: "Sends a maintenance request that reports back, keyed by a request id the caller chooses"
framework: "NET10"
category: "Operations"
difficulty: "INTERMEDIATE"
tags: ["Maintenance", "Run on demand", "System commands"]
}
var requestId = Guid.CreateVersion7();
await dispatcher.SendAsync(new RunMaintenanceNowCommand(["operational_retention"]) {
  RequestId = requestId,
  ReportBack = true,
  Reason = "confirm the retention change",
  RequestedBy = "operator@example.com",
});
// A RunRequestCompleted event whose RequestId is requestId arrives when the run ends.
```

The commands follow the other [system commands](../../fundamentals/dispatcher/routing.md#system-commands): they are
control-plane messages (no user security context, never dead-lettered), the command audit records them, and a command
sent rather than dispatched locally is broadcast, so each service records its own request.

The message-processing workers (the claim worker, the inbox and outbox drains, the perspective worker, lease renewal and
the flush workers) have no command: new work wakes them, so there is nothing scheduled to trigger.

## Kinds and names {#kinds-and-names}

A request has a **kind** (`maintenance`, `integrity` or `worker`) and the **names** it runs. Names are read from what the
service registers, so a step added later is triggerable with no new code, and a name nothing registers refuses the
request, by name, with the list of names that are registered. Names compare without regard to case and are stored as
registered.

### Running maintenance now {#running-maintenance-now}

`RunMaintenanceNowCommand` runs the tasks and steps it names, or all of them, on the next tick, behind the
[idle gate](#the-idle-gate) unless `SkipIdleGate` passes over it.

#### Maintenance task names {#maintenance-task-names}

The cycle's built-in tasks, in the order a pass runs them (`MaintenanceWorker.TaskNames`):

| Name | What it does |
|---|---|
| `retention_settings_sync` | Publishes the configured retention windows to `wh_settings` |
| `reap_driven_snapshots` | Snapshots the streams whose ephemeral bodies the reap is about to remove |
| `ephemeral_destruction_hooks` | Offers the bodies about to be reaped to the destruction hooks |
| `digest_epoch_closure` | Seals the next digest epochs |
| `integrity_traffic_sweep` | Drops integrity traffic for a feature that is off |
| `perform_maintenance` | The database's maintenance call (purges, reaps, dedup pruning) |
| `lifecycle_completion_cleanup` | Removes old lifecycle-completion markers |
| `operational_retention` | The [operational retention](operational-retention.md) sweep |
| `handled_ledger_sweep` | Keeps the handled ledger to the repair receptor lookback |
| `ephemeral_pointer_prune` | Prunes ancient ephemeral pointers (opt-in, monthly) |
| `offload_claim_sweep` | Removes expired offloaded message bodies |
| `perspective_row_sweeps` | Row retention: `[RowTtl]` and `[RowCap]` |
| `table_rewrite_detection` | Measures bloat and records table rewrites |
| `stuck_row_sentinel` | Reports inbox rows claimed past their attempts |
| `exhausted_inbox_conclusion` | Concludes the rows the sentinel reports |

Beside these, every registered `IMaintenanceStep` is a name: its `Name` (for example `integrity-exclusions`, the step that
applies queued [integrity exclusions](../../resilience/integrity-exclusions.md)). Tick steps (`IMaintenanceTickStep`) run on
every tick anyway and are not names.

`perform_maintenance` run without `ephemeral_destruction_hooks` reaps no ephemeral body: the reap removes only what the
hooks were offered, and that set starts empty.

### Running integrity checks now {#running-integrity-checks-now}

`RunIntegrityNowCommand` runs one check, limited to one origin service where the check allows it.

#### Integrity names {#integrity-names}

| Name | Runs | Origin service |
|---|---|---|
| `checkpoint` | One checkpoint emission | no |
| `deep-audit` | One audit cycle: the local half, then a manifest ask of each origin | yes |
| `full-history-compare` | An audit cycle that runs the full-history compare (skipped while `FullHistoryCompare:Enabled` is off) | yes |
| `seal-recheck` | The sealed-history recheck (skipped while `SealRecheck:Enabled` is off) | no |
| `ledger-recheck` | One recheck of stale repair-ledger rows (skipped while `LedgerRecheckEnabled` or `AuditEnabled` is off) | no |
| `repair-drain` | One drain of the repair queue (skipped outside `AutoRepairCapped`) | no |
| `integrity-delivery` | One drain of the recorded integrity deliveries | no |
| `origin-reattribution` | One pass of the origin re-attribution walk | no |

An audit asked for now takes no fleet-wide cycle claim, asks an origin whose window has not moved instead of skipping
it, and is not one of the counted cycles, so it neither runs nor moves the every-seventh checks. Limited to one origin
service, it asks only that origin. A check that cannot be limited refuses an origin.

A `deep-audit` that is not limited to one origin also starts a
[full coverage pass](../../resilience/stream-integrity#the-full-coverage-pass) at once. It reads the store for as long as
one audit may (`CoverageWalkBudgetPerAudit`), and the next audits go on with it, without spreading it over its period.

### Running other workers now {#running-other-workers-now}

`RunWorkerNowCommand` runs one pass of each worker it names.

#### Worker names {#worker-names}

| Name | Runs | Registered |
|---|---|---|
| `dead-letter-recovery` | One dead-letter recovery scan | always |
| `transport-dead-letter-drain` | One drain of the transport's dead-letter queues | always |
| `subscription-backfill` | One backfill pacing tick with a full bucket | always |
| `backlog-age-reading` | One refresh of this instance's backlog-age reading | always |
| `sequence-hold-reading` | One refresh of this instance's sequence-hold reading | always |
| `table-rewrite` | The recorded table rewrites, now, [inside the maintenance window](#the-maintenance-window) only | always |
| `subject-retention` | One subject retention sweep | with subject data protection |
| `durable-signal-retention` | One durable-signal retention sweep | with the Postgres notifications |
| `orphan-inbox-janitor` | One orphan-inbox purge | with `AddOrphanInboxJanitor` |

The two readings are per instance: run on the duty holder, they refresh the holder's own reading.

#### The maintenance window {#the-maintenance-window}

A recorded table rewrite otherwise runs only at startup, after a deploy, because a blocking rewrite takes locks a live
service should not meet unannounced. `table-rewrite` runs it now only inside the daily maintenance window
(`MaintenanceWindowStart` and `MaintenanceWindowDuration`, UTC). With no window configured, or outside it, the task is
refused with the reason.

## How a request runs {#how-a-request-runs}

1. **The receiving instance records the request.** The receptor checks it and writes a row to `wh_run_requests`, keyed by
   the request id. A request this service will not run is recorded **Refused** with the reason; see
   [refusals](#refusals). The row's insert rings the run-request doorbell, and the receiving instance also wakes its own
   maintenance worker.
2. **The duty holder claims it on its next tick.** Every instance's maintenance worker wakes for a request tick at once,
   without waiting for its interval; only the instance holding the maintainer duty claims. A command that reaches another
   replica is therefore handed to the holder through the table. The interval's own tick still comes on time.
3. **The holder runs what it names.** Each task is isolated: one that fails is recorded by name and the rest still run.
   The claim is a lease, renewed after each task; a holder that dies mid-run leaves a request another instance reclaims
   once the lease lapses.
4. **The outcome is recorded on the row**, with each task's outcome and duration, and published when the request asked
   for it.

The requests that do not wait for the idle gate are claimed and run first on every maintenance tick, ahead of the gate,
so they run on a busy service. A failure to read them is logged and counted as the task `run-requests`, and the tick
goes on.

### Requests and the maintenance lane {#requests-and-the-maintenance-lane}

A request holds no slot of the
[maintenance lane](../configuration/configuration-reference.md#the-maintenance-lane) while it is claimed and run. What
it runs borrows the slot it needs: an integrity check or worker pass borrows the one its worker takes on its own
schedule, and a maintenance request that passes over the idle gate borrows a heavy slot for its tasks. A maintenance
request that waits for the gate runs inside the admitted pass, on the slot the pass holds. So a request never waits for
a slot it holds itself, and with the default `Whizbang:ConnectionLanes:MaintenanceSize` of 2 a check waits only while
another heavy worker is running.

| Runs on | Names |
|---|---|
| A heavy slot | `deep-audit`, `full-history-compare`, `seal-recheck`, `ledger-recheck`, `origin-reattribution`, `subscription-backfill`, and every maintenance task |
| A light slot | `checkpoint`, `repair-drain`, `integrity-delivery` |
| The pooled path | the other worker names |

An action an application registers with `AddRunNowAction` is given a plain scope. One whose work belongs on the lane
opens it with `MaintenanceLaneScope.CreateAsync`.

### The idle gate {#the-idle-gate}

The idle gate stays the default for maintenance: "now" means the next tick, and the gate still decides whether that tick
runs, as it does for the scheduled pass. A request waits, **Pending**, until a pass the gate admits; the first admitted
pass runs only what the request names (or, when it is the interval's own pass, the whole cycle, and the request takes its
named tasks' outcomes from it). `SkipIdleGate` passes over the gate. A step's own preconditions hold either way: a heavy
step still asks the server-wide admission, and a step that waits for a settled pass sees the `PassedOver` admission and
can still wait. Integrity checks and worker passes keep their own idle admission.

### Coalescing {#coalescing}

A request for work already Pending or Running (the same kind, names, origin service and idle-gate choice) is recorded
under its own id but runs with the open request, and ends with it, with the same outcome. Each keeps its own report-back
choice, so every caller that asked hears back under its own id.

### Refusals {#refusals}

A request is recorded **Refused**, with the reason in `error`, when:

| Reason | Message contains |
|---|---|
| Run requests are disabled | `run requests are disabled in this service` |
| Processing is paused | `processing is paused on this instance` |
| The instance stands down for a newer version | `this instance stands down for a newer version` |
| The instance is stopping | `this instance is stopping` |
| A name nothing registers | `unknown <kind> name(s): <names>; registered: <names>` |
| An integrity or worker request names nothing | `a <kind> request names what to run` |
| More names than `MaxTargets` | `more than Whizbang:RunRequests:MaxTargets` |
| A kind nothing registers | `no run request kind '<kind>' is registered` |
| An origin service on a check that cannot be limited | `cannot be limited to an origin service` |
| The authorizer rejects it | `refused by the run request authorizer: <reason>` |

The error reference lists them under [run requests](../diagnostics/error-reference.md#run-request-refused).

### Authorization {#authorization}

Every receiving service asks `IRunRequestAuthorizer` before recording a request. The default allows every request: an
on-demand run is work the framework already does on a schedule, on the duty holder and behind the idle gate unless the
request passes over it, and the control-plane boundary is the trust boundary, as for every system command. Register your
own with `services.AddRunRequestAuthorizer<TAuthorizer>()`; a rejection is recorded as a refusal with its reason.

## The request table {#the-request-table}

`wh_run_requests` (migration 1595) holds one row per request:

| Column | Meaning |
|---|---|
| `request_id` | The command's request id, or its message id |
| `kind`, `target_role` | The registered kind, and the duty role whose holder runs it (`maintainer`) |
| `targets` | The names, sorted; empty for all names of the kind |
| `origin_service_id` | The origin an integrity check is limited to |
| `skip_idle_gate`, `waits_for_idle_gate`, `report_back` | The request's choices; a maintenance request that does not pass over the gate waits for it |
| `reason`, `requested_by`, `requested_at` | Who asked, why and when |
| `status` | `Pending`, `Running`, then `Done`, `Failed` or `Refused` |
| `coalesced_into` | The open request this one runs with |
| `claimed_by`, `lease_until`, `started_at`, `completed_at` | The holder's claim and the run's times |
| `results` | Each task's outcome: `[{"name", "outcome", "durationMs", "detail"}]` |
| `error` | Why it was refused, or which tasks failed |

A request ends **Done** when every task ran or was skipped by its own precondition, **Failed** when any task failed, and
**Refused** when it was refused on receipt or every task refused. Finished rows roll off under the **Queues**
[operational retention](operational-retention.md); Pending and Running rows are work and stay. The integrity exclusion
and archive restore request tables are separate and unchanged.

```sql{
title: "The latest run requests and how they ended"
description: "Read the 20 most recent rows of wh_run_requests with each run's status, per-task results and error."
category: "Operations"
difficulty: "BEGINNER"
tags: ["run-requests", "wh_run_requests", "maintenance", "on-demand", "sql"]
}
SELECT request_id, status, results, error
FROM wh_run_requests
ORDER BY requested_at DESC
LIMIT 20;
```

`kind` is a registered name and `target_role` a column, so a later kind or target needs no new table.

## Reporting back {#reporting-back}

With `ReportBack`, the run publishes `RunRequestCompleted` when it ends: the request id (also the event's stream), the
kind, the status, each task's `RunTaskResult` (name, outcome `Ran`, `Failed`, `Skipped` or `Refused`, duration in
milliseconds, and the detail), the error, and the service that ran it. A refusal on receipt reports back too. Without
`ReportBack` the run is logged and recorded as usual, and nothing more is published. The event is ephemeral.

## Configuration {#configuration}

`Whizbang:RunRequests` binds `RunRequestOptions`. Everything has a working default; `AddWhizbang` and the Postgres
drivers register the rest, so a host registers nothing.

| Key | Default | Meaning |
|---|---|---|
| `Whizbang:RunRequests:Enabled` | `true` | Whether this service takes run requests; while false every request is recorded refused |
| `Whizbang:RunRequests:Lease` | `00:15:00` | How long a claim holds before another instance may reclaim the request; renewed after each task |
| `Whizbang:RunRequests:MaxRequestsPerTick` | `10` | The most requests one tick claims |
| `Whizbang:RunRequests:MaxTargets` | `64` | The most names one request may name |
| `Whizbang:RunRequests:MaintenanceWindowStart` | none | The daily maintenance window's start, UTC (`02:00:00`); none refuses `table-rewrite` |
| `Whizbang:RunRequests:MaintenanceWindowDuration` | `02:00:00` | How long the window lasts; a window may cross midnight |

## Design choices {#design-choices}

Each choice below is locked by a test that fails if it flips.

| Choice | Why | Locked by |
|---|---|---|
| Names are read from what is registered | A step added later is triggerable with no new code, and the list cannot drift from the cycle | `MaintenanceRunRequestTests.TaskNames_AreTheCyclesTasks_InTheOrderAPassRunsThemAsync`, `RunNowActionsTests.TheWorkerPipeline_RegistersEveryIntegrityCheck_AndEveryTimedWorkerAsync` |
| An unknown name refuses the request, by name | A typo must not silently run nothing | `RunRequestIntakeTests.UnknownNames_AreRefusedByName_AndTheRefusalIsRecordedAsync` |
| A request runs exactly what it names | An operator checking one task must not trigger the rest | `RunRequestExecutorTests.ARequest_RunsExactlyWhatItNames_AndRecordsEachTasksOutcomeAsync`, `MaintenanceRunRequestTests.ARequestThatPassesOverTheGate_RunsOnlyWhatItNames_WhileTheServiceIsBusyAsync` |
| The idle gate stays the default; passing over it is explicit | The gate exists for contention with live work | `MaintenanceRunRequestTests.TheIdleGateHolds_ARequestThatDoesNotPassOverIt_UntilAPassItAdmitsAsync` |
| A step's own preconditions are never forced | Passing over the idle gate is not passing over a heavy step's admission | `MaintenanceRunRequestTests.AHeavyStepItsOwnAdmissionDefers_IsSkipped_NotForcedAsync` |
| Only the duty holder runs | Two replicas never run the same sweep or check at once | `MaintenanceRunRequestTests.OnlyTheDutyHolderRuns_ARequestTickElsewhereClaimsNothingAsync` |
| A request is keyed by its request or message id | A redelivered command is one request | `RunRequestIntakeTests.ARedeliveredCommand_MakesOneRequestAsync`, `RunRequestStoreSqlTests.Submit_RecordsAPendingRequest_AndARedeliveredOneRecordsNothingNewAsync` |
| The request survives a restart, on a table | A request and its outcome must be readable afterwards | `RunRequestStoreSqlTests.Complete_RecordsEachTasksOutcome_AndEndsTheCoalescedRequestsWithItAsync` |
| A lease lets another replica reclaim a dead holder's request | A holder that dies mid-run must not strand it | `RunRequestStoreSqlTests.Claim_ARunningRequestPastItsLease_IsReclaimed_AndOneInsideItIsNotAsync`, `RunRequestExecutorTests.AHolderThatDiesMidRun_HasItsRequestReclaimedOnceTheLeaseLapses_AndItsLateOutcomeIsDroppedAsync` |
| Duplicate requests coalesce | The same work never runs twice at once | `RunRequestStoreSqlTests.Submit_ARequestForOpenWork_CoalescesWithIt_AndEndsWithItAsync`, `RunRequestExecutorTests.CoalescedRequests_EndWithTheOneTheyJoined_AndEachReportsBackUnderItsOwnIdAsync` |
| A failing task is reported by name and the rest still run | One broken task must not cost the others | `RunRequestExecutorTests.AFailingTask_IsReportedByName_AndTheRestStillRunAsync`, `MaintenanceRunRequestTests.AFailingStep_IsReportedByName_AndTheRestStillRunAsync` |
| Reporting back is opt-in and carries every task's outcome | A caller who waits needs the whole answer; one who does not adds no traffic | `RunRequestExecutorTests.ARequestThatAsksForIt_PublishesItsCompletion_WithEveryTasksOutcomeAsync` |
| A paused or standing-down service refuses | The run-control path closes the permit; a request must say why nothing ran | `RunRequestIntakeTests.AHaltedInstance_RefusesWithWhyAsync`, `RunRequestIntakeTests.AClosedRunPermit_RefusesAsync` |
| A request tick never moves the interval's tick | On-demand runs must not postpone the scheduled cycle | `MaintenanceRunRequestTests.ARequestedTick_WakesTheWait_AndTheIntervalsTickStillComesOnTimeAsync` |
| An on-demand audit takes no cycle claim and asks every origin | The claim and the unchanged-window skip would leave a fix unconfirmed | `IntegrityAuditWorkerBranchCoverageTests.AnAuditOnRequest_TakesNoCycleClaim_AndAsksAnUnchangedOriginAsync` |
| A table rewrite runs only inside the maintenance window | A blocking rewrite takes locks a live service should not meet unannounced | `RunNowActionsTests.ATableRewrite_RunsOnlyInsideTheMaintenanceWindowAsync` |
| The default authorizer allows every request | Running scheduled work sooner loosens nothing; the control plane is the trust boundary | `RunRequestIntakeTests.TheDefaultAuthorizer_AllowsEveryRequestAsync` |

## Related

- [Maintenance cycle](maintenance.md)
- [Operational retention](operational-retention.md)
- [Integrity exclusions](../../resilience/integrity-exclusions.md)
- [Configuration reference](../configuration/configuration-reference.md#run-requests)
- [Error reference: run request refused](../diagnostics/error-reference.md#run-request-refused)

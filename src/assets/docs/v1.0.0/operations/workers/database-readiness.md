---
title: Database Readiness
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Workers
order: 3
description: >-
  Database dependency coordination - the ISchemaReadyGate signal, startup
  ordering via WhizbangDatabaseInitializerService, workers registered with
  their start point, and HTTP availability middleware
tags: >-
  database-readiness, schema-ready-gate, dependency-coordination, startup,
  migrations, health-checks
codeReferences:
  - src/Whizbang.Core/Startup/WhizbangWorkerServiceCollectionExtensions.cs
  - src/Whizbang.Core/Startup/SchemaReadyGatedService.cs
  - src/Whizbang.Core/Workers/ISchemaReadyGate.cs
  - src/Whizbang.Core/Workers/SchemaInitializationOptions.cs
  - src/Whizbang.Data.Postgres/WhizbangDatabaseInitializerService.cs
  - src/Whizbang.Data.Postgres/SchemaInitializationRegistration.cs
  - src/Whizbang.Hosting.AspNet/DatabaseAvailabilityMiddleware.cs
  - src/Whizbang.Hosting.AspNet/AvailabilityGateMode.cs
  - src/Whizbang.Core/Workers/ClaimWorker.cs
  - src/Whizbang.Core/Dispatch/SchemaReadyDispatchDeferral.cs
  - src/Whizbang.Core/Dispatcher.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Startup/WhizbangWorkerRegistrationTests.cs
  - tests/Whizbang.Core.Component.Tests/Startup/WorkerStartGateSourceGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ColdBootJourneyE2ETests.cs
  - tests/Whizbang.Hosting.AspNet.Tests/DatabaseAvailabilityMiddlewareTests.cs
  - tests/Whizbang.Hosting.AspNet.Tests/DatabaseAvailabilityMiddlewareExtensionsTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/HeartbeatWorkerTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/SchemaInitializationOptionsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/WhizbangDatabaseInitializerServiceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StartupParity/StartupParityTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/DispatcherSchemaGateTests.cs
  - tests/Whizbang.Core.Component.Tests/Dispatcher/DispatchExecutorParityComponentTests.cs
lastMaintainedCommit: '01f07906'
---

# Database Readiness

Whizbang coordinates workers with database availability through the **`ISchemaReadyGate`**, a signal-based gate the schema initializer opens exactly once, after migrations succeed. Workers do not wait on it themselves: each is [registered with its start point](../startup/startup-status#add-whizbang-worker), and the host starts it there. The heartbeat starts at Elect, right after the instance registers; a few others start when the gate opens; the data plane and the transport consumer start later, once the instance's row records Accept commands.

:::updated
Earlier designs used a polling `IDatabaseReadinessCheck` interface that each worker invoked on every cycle. That interface has been removed. The shipped mechanism is the signal-based `ISchemaReadyGate` described on this page: workers wait once at startup instead of re-checking readiness per poll, and readiness is driven by the migration runner rather than by table-existence probes.
:::

## Overview

### Why a Readiness Gate?

**Without a gate**, workers race the migration runner:

- Workers registered before the driver's initializer can fire SQL against an unmigrated database
- Startup exceptions are indistinguishable from runtime failures
- Every worker needs its own retry/backoff for the "schema not there yet" window

**With `ISchemaReadyGate`**:

- Workers hold off on all SQL until migrations have completed
- Hosted-service **registration order stops mattering**: the host starts each worker at its registered start point, whatever order the hosted services were added in
- Migration failure keeps the gate closed, so workers never run against a broken schema
- One signal, many waiters, no polling, and no per-worker readiness logic: the wait lives in the wrapper that hosts the worker, not in the worker

---

## ISchemaReadyGate Interface

```csharp{title="ISchemaReadyGate Interface" description="Signal-based gate that opens once the schema is provisioned" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "ISchemaReadyGate", "Interface"] unverified="interface definition — behavior verified by DatabaseAvailabilityMiddlewareTests and WhizbangDatabaseInitializerServiceTests"}
/// <summary>
/// Signal-based gate that opens once the schema is provisioned. The schema initializer
/// (WhizbangDatabaseInitializerService, which both Postgres drivers share) calls MarkReady
/// after migrations succeed. Workers do not await it themselves: the wrapper that hosts a
/// worker registered with AddWhizbangWorkerAtSchemaReady waits for it, and code that is not
/// a hosted worker can await WaitForReadyAsync.
/// </summary>
public interface ISchemaReadyGate {
  /// <summary>
  /// Awaits the schema-ready signal. Returns immediately when ready; otherwise blocks until
  /// MarkReady is called or the cancellation token fires.
  /// </summary>
  Task WaitForReadyAsync(CancellationToken cancellationToken);

  /// <summary>True once MarkReady has been called; pure synchronous query.</summary>
  bool IsReady { get; }

  /// <summary>
  /// Signals all waiters that the schema is provisioned. Idempotent — subsequent calls are
  /// no-ops. Called by the initializer in its StartAsync after migrations complete.
  /// </summary>
  void MarkReady();
}
```

**Contract**:

- `WaitForReadyAsync` returns immediately once ready; otherwise blocks until `MarkReady` or cancellation
- `MarkReady` is **idempotent** and **sticky** — waiters that arrive after the signal return immediately
- `IsReady` is a synchronous, allocation-free query (used by the HTTP middleware)

The default implementation, `SchemaReadyGate`, is a single `TaskCompletionSource` created with `RunContinuationsAsynchronously`; any number of waiters can await it.

---

## Who Marks the Gate Ready

Both Postgres drivers register **`WhizbangDatabaseInitializerService`** — a plain `IHostedService` (not a `BackgroundService`) — through `AddWhizbangSchemaInitialization()`. It runs every driver's `ISchemaInitializationRunner` in registration order, then opens the gate. On the Dapper driver this is new: before, the Dapper driver migrated inside `AddWhizbangPostgres` and nothing ever opened the gate, so a Dapper host with the background workers waited forever. A Dapper host that provisions its schema out of band (`initializeSchema: false`) gets an open gate at start. How its `StartAsync` behaves depends on `SchemaInitializationOptions.NonBlockingSchemaInit`:

- **Non-blocking (`NonBlockingSchemaInit = true`, the turnkey default)**: `StartAsync` returns immediately and initialization runs in the background. The host binds its port and can answer liveness probes while the gate stays closed until migrations succeed. An optional `SchemaInitializationOptions.MigrationTimeout` (default: none) treats a hung migration as failed so the pod doesn't sit alive-but-wedged forever.
- **Blocking (`NonBlockingSchemaInit = false`, opt-out)**: initialization runs inline in `StartAsync`, so the host does not finish starting (no HTTP port, no workers) until it completes.

Either way, the same initialization sequence runs:

```csharp{title="WhizbangDatabaseInitializerService initialization sequence" description="Migrations first, then best-effort partition recompute, then MarkReady" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "Initializer", "Startup"] tests=["WhizbangDatabaseInitializerServiceTests.Blocking_StartAsync_WaitsForInit_ThenMarksReadyAsync", "WhizbangDatabaseInitializerServiceTests.NonBlocking_StartAsync_ReturnsBeforeInit_ThenMarksReadyWhenDoneAsync"]}
private async Task _runInitializationAsync(CancellationToken cancellationToken) {
  // Every registered ISchemaInitializationRunner, in order (EF Core: DbContextInitializationRegistry;
  // Dapper: PostgresSchemaInitializer), with MigrationTimeout as a ceiling, if set
  await _runMigrationsAsync(cancellationToken);

  // Best-effort: recompute partition_number columns that may have drifted across a
  // PartitionCount change. NEVER blocks MarkReady — workers can run on a stale partition
  // map (next claim cycle picks them up correctly via the live PartitionCount).
  await TryRecomputePartitionsAsync(cancellationToken);

  _schemaReadyGate.MarkReady();
}
```

**Ordering guarantees**:

1. **Migrations run first** (every registered `ISchemaInitializationRunner.RunAsync`: the EF Core driver's delegates to `DbContextInitializationRegistry.InitializeAllAsync`, the Dapper driver's to `PostgresSchemaInitializer`)
2. **Partition recompute is best-effort** — a failure logs a warning but does not block readiness
3. **`MarkReady` is called last** — only after the schema is provisioned

**On migration failure**: the gate is **not** marked ready (fail-closed), in either mode. In blocking mode `StartAsync` throws, host startup aborts, and workers never enter their main loops. In the non-blocking default the host stays alive (liveness green) but never becomes ready — the pod stays out of traffic rotation and the rollout fails cleanly instead of the pod being killed mid-migration; the failure also drives the managed run-control lifecycle into its fault path (when registered) so health reporting surfaces the failure. Either way, nothing runs against a broken schema.

---

## How Workers Use the Gate

A worker holds no gate code. It is registered with its start point, and the wrapper that hosts it waits for that point
and then starts it:

```csharp{title="Workers registered with their start point" description="The wrapper waits for the start point; the worker itself holds no wait on the gate" category="Workers" difficulty="INTERMEDIATE" tags=["Operations","Workers","Startup","Gate"] tests=["WhizbangWorkerRegistrationTests.AddWhizbangWorker_StartsAtAcceptCommandsByDefault_AndHostsTheRegisteredSingletonAsync","WhizbangWorkerRegistrationTests.AddWhizbangWorkerAtSchemaReady_HostsTheWorkerBehindTheSchemaReadyGateAsync"]}
// Starts once the instance's row records Accept commands (the default).
services.AddWhizbangWorker<OrderArchiveWorker>();

// Starts when the schema-ready gate opens, at the end of Coordinate.
services.AddWhizbangWorkerAtSchemaReady<InstanceMetricsWorker>();
```

Where each framework worker starts:

- **At Elect, right after the instance registers**: `HeartbeatWorker`, whose beats are
  [startup beats](../startup/startup-status#the-startup-beat) until the gate opens, so a peer's reap judges a starting
  instance by beats it really sends. The first full beat is due at once when the gate opens.
- **When the gate opens (schema ready)**: `PgInstanceLifecycleMonitor` (death detection reads
  `wh_service_instances`; a death announced against a half-migrated fleet table would trigger takeover from garbage
  data), `StandbyWatcher`, the statistics collectors, `TypeDefinitionReconcilerHostedService`, the Dapper driver's
  message-type registry reconciliation, and `WhizbangShutdownService` (deregistration). These keep an instance alive
  and coordinated while it is not yet eligible for work.
- **At Accept commands, once the row records it**: the data plane (`ClaimWorker`, `PerspectiveWorker`, the inbox and
  outbox workers, the flush workers, `LeaseRenewalWorker`, `MaintenanceWorker`, `DeadLetterRecoveryWorker`,
  integrity, repair, schedules, multi-stream commands, `OrphanInboxJanitor`, `PgCommitOrderStamperWorker`,
  `PgDurableSignalTailWorker`, `PgDurableSignalRetentionWorker`, `BackupTickCoordinator`,
  `TransportDeadLetterDrainWorker`) and the transport consumer (`TransportConsumerWorker`). Subscribing lets the broker
  deliver, and delivery lands in inbox tables the migration creates, so nothing subscribes before then; the consumer
  receives while the read models catch up rather than waiting for Running.
- **Hosted by the application**: `ServiceBusConsumerWorker` and `PerspectiveMigrationWorker`. Register them with
  `AddWhizbangWorker`; one added with `AddHostedService` starts with the host, before the schema is migrated.

{verified: StartupHostedServiceAuditTests.EveryHostedService_HasAPlaceInTheStageTable_AndTheStagedOnesStartAtTheirStageAsync, StartupStageHostTests.TheDataPlane_StartsOnlyOnceTheRowRecordsAcceptCommandsAsync, WorkerStartGateSourceGuardTests.NoHostedService_DecidesItsOwnStartOnTheSchemaReadyGate_ButTheStartupMachineryAsync}

The full table, the reasons for each start point and the upgrade note are in
[What runs in each stage](../startup/startup-status#what-runs-in-each-stage).

Two notification services are **deliberately not gated**: `PgSharedNotifyConnection` and `PgWorkNotificationListener`
use only `LISTEN`/`NOTIFY` and the session advisory alive-lock (no schema required), and the shared connection is the
liveness substrate (`wh_live_instances` joins `pg_stat_activity` on its `application_name`), which startup stages that
run *before* migrations need; the connection starts at Elect. Purely in-memory workers (for example
`RecentlyProcessedEventCacheSweepWorker`) start with the host: there is nothing database-shaped to wait for.

**Key difference from polling designs**: readiness is checked **once**, by the wrapper, not per cycle. After a worker
starts, transient database failures during runtime surface as ordinary exceptions with retry/backoff in each worker's
loop; they are not conflated with "schema not ready yet."

---

## HTTP Availability Middleware

The ASP.NET hosting package includes **`DatabaseAvailabilityMiddleware`**, which returns `503 Service Unavailable` for gated requests until the gate signals ready — then becomes a pass-through. A configurable set of **exempt path prefixes** (default: `/alive`, `/health`, `/version` via `DatabaseAvailabilityMiddleware.DefaultExemptPaths`) always passes through, so liveness/readiness probes keep working while the schema initializes under non-blocking init:

```csharp{title="DatabaseAvailabilityMiddleware" description="503 until the schema gate is ready (probe paths exempt), pass-through afterwards" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "Middleware", "Availability"] tests=["DatabaseAvailabilityMiddlewareTests.NotReady_Returns503AndRetryAfterAsync", "DatabaseAvailabilityMiddlewareTests.Ready_DelegatesToNextAsync"]}
public class DatabaseAvailabilityMiddleware {
  // Probe endpoints are never gated
  public static readonly IReadOnlyList<string> DefaultExemptPaths = ["/alive", "/health", "/version"];

  private static readonly byte[] _responseBody = Encoding.UTF8.GetBytes(
    """{"error":"Service temporarily unavailable","reason":"schema_initializing"}""");

  public DatabaseAvailabilityMiddleware(
      RequestDelegate next, ISchemaReadyGate schemaReadyGate, IReadOnlyList<string>? exemptPaths = null,
      AvailabilityGateMode mode = AvailabilityGateMode.AllNonExempt) { /* ... */ }

  public async Task InvokeAsync(HttpContext context) {
    if (!_schemaReadyGate.IsReady && !_isExempt(context.Request.Path) && _isGated(context.Request.Method)) {
      context.Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
      context.Response.Headers.RetryAfter = "30";
      context.Response.ContentType = "application/json";
      await context.Response.Body.WriteAsync(_responseBody, context.RequestAborted);
      return;
    }

    await _next(context);
  }
}
```

Clients receive a JSON body with `"reason": "schema_initializing"` and a `Retry-After: 30` header while migrations run. `AvailabilityGateMode` selects what gets gated: `AllNonExempt` (default) 503s every non-exempt request; `MutationsOnly` 503s only unsafe methods (POST/PUT/PATCH/DELETE) so safe reads (GET/HEAD/OPTIONS) against read-model tables keep working during an event-store migration.

---

## Health Checks Integration

`ISchemaReadyGate.IsReady` composes naturally with ASP.NET Core health checks for Kubernetes readiness probes:

```csharp{title="Health Checks Integration" description="Expose schema readiness as an ASP.NET Core health check" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "Health", "Checks"] unverified="ASP.NET Core IHealthCheck adapter example reading ISchemaReadyGate.IsReady"}
public class SchemaReadyHealthCheck : IHealthCheck {
  private readonly ISchemaReadyGate _gate;

  public SchemaReadyHealthCheck(ISchemaReadyGate gate) {
    _gate = gate;
  }

  public Task<HealthCheckResult> CheckHealthAsync(
    HealthCheckContext context,
    CancellationToken ct = default
  ) {
    return Task.FromResult(_gate.IsReady
      ? HealthCheckResult.Healthy("Schema is provisioned")
      : HealthCheckResult.Unhealthy("Schema is still initializing"));
  }
}

// Program.cs
builder.Services.AddHealthChecks()
  .AddCheck<SchemaReadyHealthCheck>("schema", tags: new[] { "ready" });

app.MapHealthChecks("/health/ready", new HealthCheckOptions {
  Predicate = check => check.Tags.Contains("ready")
});
```

**Kubernetes Integration**:

```yaml{title="Health Checks Integration (2)" description="Kubernetes readiness probe against the schema gate" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "Health", "Checks"]}
apiVersion: v1
kind: Pod
metadata:
  name: whizbang-worker
spec:
  containers:
  - name: worker
    image: whizbang:latest
    readinessProbe:
      httpGet:
        path: /health/ready
        port: 8080
      initialDelaySeconds: 5
      periodSeconds: 10
```

**Benefits**:

- Container orchestrator knows when the pod is ready
- Traffic routing is delayed until migrations complete
- The `DatabaseAvailabilityMiddleware` covers direct HTTP traffic in the same window

---

## Testing

A worker under test needs no gate. To test the start point itself, host the worker in its wrapper and wait on the
wrapper's own signal (`GatedHostedService.Started`) rather than sleeping:

```csharp{title="Testing a worker's start point" description="The wrapper starts the worker only once the gate opens; the test waits on the wrapper's Started signal" category="Workers" difficulty="INTERMEDIATE" tags=["Operations","Workers","Testing","Gate"] tests=["WhizbangWorkerRegistrationTests.AtSchemaReady_TheWorkerStartsOnlyOnceTheGateOpensAsync","WhizbangWorkerRegistrationTests.AtSchemaReady_StoppedBeforeTheGateOpens_TheWorkerIsNeverStartedAsync"]}
[Test]
public async Task Worker_StartsOnlyOnceTheSchemaIsReadyAsync(CancellationToken cancellationToken) {
  var schemaReady = new SchemaReadyGate();
  var worker = new InstanceMetricsWorker();
  using var wrapper = new SchemaReadyGatedService<InstanceMetricsWorker>(worker, schemaReady);

  await wrapper.StartAsync(cancellationToken);
  schemaReady.MarkReady();
  await wrapper.Started.WaitAsync(cancellationToken);

  await wrapper.StopAsync(cancellationToken);
}
```

A wrapper stopped before its start point never starts the worker, so a test of "nothing runs before the gate opens"
stops the wrapper and asserts the worker was never started.

---

## Best Practices

### DO ✅

- ✅ **Register custom database-touching workers with `AddWhizbangWorker`** (or `AddWhizbangWorkerAtSchemaReady`), so the host starts them at their start point
- ✅ **Register the driver initializer** (done automatically by `AddWhizbang().WithDriver.Postgres`)
- ✅ **Use `DatabaseAvailabilityMiddleware`** (or an equivalent health check) so HTTP traffic waits for the schema
- ✅ **Let migration failures abort startup** — a closed gate is the safety mechanism, not a bug
- ✅ **Mark the gate ready in test fixtures** that bypass the real initializer

### DON'T ❌

- ❌ Wait on the gate inside a worker to decide when it starts: register it with its start point instead (a source guard enforces this for the library's own workers)
- ❌ Add a worker with `AddHostedService`: it starts with the host, before the schema is migrated
- ❌ Call `MarkReady` from application code — that is the initializer's job (tests excepted)
- ❌ Treat post-ready database outages as a readiness concern — after the gate opens, failures are handled by each worker's retry/backoff
- ❌ Rely on hosted-service registration order for startup sequencing — the gate exists precisely so order doesn't matter

---

## Ready Is More Than the Gate

The schema gate answers one question — is the database migrated. **`IStartupReadySignal`** answers the broader one: is this instance *fully up*. It is a composite, marked by `StartupReadyService` on the `IHostedLifecycleService.StartedAsync` seam — the hook that runs only after every hosted service's `StartAsync` has returned — once two things hold:

1. **The startup pipeline's blocking steps have drained.** The runner announces its resolved plan before the first step executes, and `IStartupPipelineState.IsReady` becomes true when every planned *blocking* step reaches a terminal outcome without failure. Non-blocking steps live in the post-ready band and never gate it. A failed blocking step keeps readiness pending forever — the same fail-closed posture as the gate itself.
2. **Every registered `IStartupReadinessContributor` has answered.** The transport consumer workers contribute their `SubscriptionsReady` signal — a fact that existed before but nothing consumed — so "ready" now includes "actually subscribed", not merely "the workers started".

Programmatic consumers wait on it the same way workers wait on the gate:

```csharp{title="Waiting on the composite" description="IStartupReadySignal completes when the instance is fully up" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "Readiness", "Startup"] tests=["StartupPipelineWiringTests.AddWhizbangWorkers_RegistersTheReadyCompositeOnTheLifecycleSeamAsync"]}
public sealed class AfterStartupWork(IStartupReadySignal ready) : BackgroundService {
  protected override async Task ExecuteAsync(CancellationToken stoppingToken) {
    await ready.WaitForReadyAsync(stoppingToken);
    // every blocking startup step drained, every transport subscribed
  }
}
```

For health, `ComponentState.Ready` sits between `Migrating` and `Operational` — distinct so a probe can tell "the schema is ready" from "the pipeline drained" — and is Healthy on readiness under **both** built-in policies, since Ready is precisely the state `HealthPolicy.Strict` holds a pod out of rotation waiting for.

## The Seam-Level Barriers: Reads and Writes Hold Themselves

The HTTP availability gate protects one edge; the data plane also holds **at its own seams**, so every surface inherits one check:

- **Writes wait for the schema.** A dispatch needs the event store and outbox, which `Migrate` provides, so a dispatch made while the schema gate is closed waits for the gate and runs when the migration completes. The wait is bounded by `SchemaInitializationOptions.DispatchMaxWait` (five minutes by default); past it the dispatch fails with `WhizbangNotReadyException`, which HTTP layers should map to 503. See [Dispatch waits for the migration](#dispatch-waits-for-the-migration).
- **Reads wait for the read models.** Lens resolution refuses while the **read-model barrier** (`IReadModelsReadyGate`) is closed. The barrier releases when `Migrate` completes *and* the perspective startup scan — registry init, orphan reconcile, rewind repair — has run: later than `Migrate`, because a lens must not read perspectives a migration may have left mid-repair; earlier than the composite `Ready`, because reads never needed the transports. A host with no perspectives releases on the schema gate alone.

Both seams are inert when no gate/barrier is registered, so test fixtures and partial hosts behave exactly as before. Both are fail-closed: a migration or startup repair that never finishes keeps the read seam refusing and the write seam failing each dispatch once its wait runs out, which is the honest answer while the data cannot be trusted.

### Dispatch waits for the migration {#dispatch-waits-for-the-migration}

:::updated
A dispatch made before the migration completes now **waits** for it instead of being refused. Before, a send, publish, local invoke or cascade that arrived while the schema gate was closed failed at once with `WhizbangNotReadyException: dispatch refused: the schema is not ready (Migrate has not completed)`, so a startup seed or a request served during the migration failed.
:::

Every dispatch entry (send, publish, local invoke, cascade, and their batch forms) checks the schema gate. While it is closed, the dispatch awaits the gate's own completion signal, with no polling, and runs as soon as the migration completes
{verified: DispatcherSchemaGateTests.Send_WithTheGateClosed_DefersUntilTheMigrationCompletesAsync, DispatcherSchemaGateTests.Publish_WithTheGateClosed_DefersUntilTheMigrationCompletesAsync, DispatcherSchemaGateTests.Send_OnceTheGateOpens_ProceedsAsync, DispatchExecutorParityComponentTests.EveryEntry_WhileTheSchemaIsNotReady_DefersUntilTheMigrationCompletesAsync}.
Once the gate is open the check costs nothing: the synchronous local-invoke entries keep their allocation-free path, and only a deferred call takes an asynchronous detour that waits and then re-enters.

The wait has three exits:

| Exit | What the caller sees |
|------|----------------------|
| The migration completes | The dispatch runs normally |
| The caller's cancellation token fires | `OperationCanceledException`; the batch entries also honor the dispatch timeout |
| `DispatchMaxWait` elapses first | `WhizbangNotReadyException`, before any receptor runs |

{verified: DispatcherSchemaGateTests.DeferredDispatch_WhenTheCallerCancels_StopsWaitingAsync, DispatcherSchemaGateTests.DeferredDispatch_ByDefault_WaitsAtMostFiveMinutesThenThrowsNotReadyAsync, DispatcherSchemaGateTests.DeferredDispatch_WithAConfiguredMaxWait_ThrowsNotReadyWhenThatWaitElapsesAsync, DispatchExecutorParityComponentTests.EveryEntry_DeferredPastTheMaxWait_ThrowsNotReadyBeforeRunningAnythingAsync}

The bound is `SchemaInitializationOptions.DispatchMaxWait`, configuration key `Whizbang:SchemaInitialization:DispatchMaxWait`, default five minutes. It exists so a dispatch made by startup work that the migration itself depends on cannot wait forever. `00:00:00` restores the old immediate refusal
{verified: DispatcherSchemaGateTests.DeferredDispatch_WithAZeroMaxWait_RefusesAtOnceAsync},
and `Timeout.InfiniteTimeSpan` waits without a limit.

```json{title="Bounding the dispatch wait" description="How long a dispatch made before the migration completes waits for it; 00:00:00 refuses at once as before" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Workers", "Dispatch", "Configuration"] tests=["DispatcherSchemaGateTests.DeferredDispatch_WithAConfiguredMaxWait_ThrowsNotReadyWhenThatWaitElapsesAsync", "DispatcherSchemaGateTests.DeferredDispatch_WithAZeroMaxWait_RefusesAtOnceAsync"]}
{
  "Whizbang": {
    "SchemaInitialization": {
      "DispatchMaxWait": "00:02:00"
    }
  }
}
```

The first deferred dispatch logs once, at Information, and later ones made before the migration completes wait without logging again
{verified: DispatcherSchemaGateTests.DeferredDispatch_LogsOnceThatDispatchIsDeferredUntilTheMigrationCompletesAsync}:

```text
Dispatch is deferred until the migration completes: a dispatch arrived before the schema was ready, so it waits (at most 00:05:00) and then runs. Later dispatches made before the migration completes wait too, without logging again.
```

Deferral is per dispatch. Holding the **whole application** until the schema is migrated stays opt-in: set `NonBlockingSchemaInit = false` and the host does not finish starting, so nothing dispatches, until the migration completes
{verified: DispatcherSchemaGateTests.HoldingTheApplicationUntilMigrated_StaysOptInAsync}.
See [Who Marks the Gate Ready](#who-marks-the-gate-ready).

**Upgrade note.** Code that caught `WhizbangNotReadyException` at startup to retry a dispatch, or to skip a seed, now waits instead: the dispatch completes once the migration does, and the exception reaches it only after `DispatchMaxWait`. Remove the retry loop, or set `DispatchMaxWait` to `00:00:00` to keep the old behavior.

The two seams project onto the lifecycle ladder as a phase of their own: `LifecyclePhase.AcceptingCommands` sits between `Migrating` and `Running`, the window where the **write side is fully live** — commands land durably, events flow, the transport delivers, and the perspective startup repair is itself perspective-writing — while lenses keep refusing. `Running` means the read-model barrier released too. A local command's receptor that reads a perspective inherits the read barrier at the lens seam, so each dispatch gets exactly the barrier its dependencies require. See [Managed-Resource Run Control](../../resilience/managed-resource-run-control) for the full ladder.

## The Startup Status Surface

The question people ask during a slow boot is *"what is it doing right now?"* — and the pipeline can answer it over the host's own API surface. [The Startup Status Surface](../startup/startup-status) is the full reference; in short, the surface is **opt-in** (publishing internal state is the host's decision, not a package reference's) and one call mounts it:

```csharp{title="Mounting the status endpoint" description="Opt-in, overridable route, host auth chains" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "Startup", "Status"] tests=["StartupStatusEndpointsTests.SelfExemption_TheAvailabilityGateNever503sTheStatusRouteAsync", "StartupStatusEndpointsTests.Started_ProjectsTheOrderedStepsWithLiveStatusAsync"]}
app.MapWhizbangStartupStatus();                              // GET /whizbang/startup
app.MapWhizbangStartupStatus("/ops/boot")                    // or wherever the host prefers
   .RequireAuthorization("ops");                             // inherits host auth — the framework adds none
```

The response has **two sections**, because the endpoint gets reached two ways. `instance` is the process that answered — current step, the ordered step list with outcome and duration, pipeline readiness and the composite `ready` — read from memory, exact and current. `fleet` is every live instance from `wh_service_instances`, each row carrying its own heartbeat age, supplied by the storage driver through `IStartupFleetStatusSource`.

The same report is available through the other two API extensions — each opt-in, each inside its package's own security model. FastEndpoints hosts declare an endpoint inheriting `WhizbangStartupStatusEndpointBase` (declaring it *is* the opt-in; `Roles()` / `Permissions()` apply as on any endpoint). HotChocolate hosts call `AddWhizbangStartupStatus()` to contribute the `whizbangStartup` query field (`[Authorize]` applies as elsewhere). All three serve the same `StartupStatusReport`, built by one shared `StartupStatusReporter` — the surfaces cannot drift apart in what they disclose. The minimal-API surface stays primary: a GraphQL schema whose build touches lens types may not be buildable during `Migrate` at all, and a diagnostic reachable only through the subsystem under diagnosis is not a diagnostic.

Three properties are load-bearing:

- **No shared failure domain.** Mapping registers the route with the availability gate's exemption set (`WhizbangAvailabilityExemptions`), so the endpoint answers *during* the migration it reports on — on whatever route the host chose. A startup endpoint that cannot answer until startup finishes is worthless precisely when it is wanted. One caution stays with the host: the authentication in front of it must not resolve roles from the database, or it blocks on the very migration the endpoint exists to report.
- **Terse by default.** The default projection is entirely framework-authored content. `reason` strings originate in exception messages — schema names, constraint names, raw driver text — and are a separate opt-in (`includeReasons: true`), not a verbosity dial.
- **Honest degradation.** Before the pipeline has begun the response says `started: false` — never an empty step list, because an empty run and a run that has not begun are different facts. The fleet section states *why* it is unavailable (no source registered, query failed) — never an empty list, because "no other instances" and "cannot see the other instances" mean opposite things during an incident.

## Troubleshooting

### Problem: Workers Never Start Processing

**Symptoms**: No worker log output beyond startup lines; no SQL activity; HTTP returns 503 with `"reason": "schema_initializing"`.

**Causes**:
1. Migrations failed or hit `MigrationTimeout` — the gate was never marked ready (host startup aborts in blocking mode; the host stays alive-but-never-ready in the non-blocking default)
2. The driver initializer is not registered (custom DI setup that bypasses `AddWhizbang().WithDriver.Postgres`)
3. The instance never records Accept commands: the data plane waits for the row, so check the [startup stage](../startup/startup-status#startup-stages) the row records (a held write is written by the next accepted heartbeat)

**Solution**:
```bash{title="Problem: Workers Never Start Processing" description="Check migration output and gate state" category="Implementation" difficulty="BEGINNER" tags=["Operations", "Workers", "Problem:", "Workers"]}
# Check startup logs for migration errors (host aborts on initializer failure)
grep -i "migrat\|initializ" logs.txt

# Verify the database is reachable
psql -h localhost -U postgres -d whizbang -c "SELECT 1;"

# Verify Whizbang tables exist after a successful start
psql -h localhost -U postgres -d whizbang -c "\dt wh_*"
```

### Problem: SQL Fired Against Unmigrated Database

**Symptoms**: "relation does not exist" errors on startup.

**Causes**:
1. A custom worker was added with `AddHostedService`, so it starts with the host, before the migration
2. Application code runs queries during `ConfigureServices`/startup before the host starts

**Solution**: register the worker with its start point:
```csharp{title="Problem: SQL Fired Against Unmigrated Database" description="Register custom workers with their start point instead of AddHostedService" category="Workers" difficulty="BEGINNER" tags=["Operations", "Workers", "Startup", "SQL"] tests=["WhizbangWorkerRegistrationTests.AddWhizbangWorker_StartsAtAcceptCommandsByDefault_AndHostsTheRegisteredSingletonAsync"]}
// Not: builder.Services.AddHostedService<OrderArchiveWorker>();
builder.Services.AddWhizbangWorker<OrderArchiveWorker>();
```

---

## Further Reading

**The Startup Pipeline**:
- [The Startup Pipeline](../startup/startup-pipeline) - The declared step sequence the gate now belongs to
- [Capabilities and Duties](../startup/capabilities-and-duties) - Who runs fleet-exclusive startup work
- [Rolling Upgrades](../startup/rolling-upgrades) - Assess, the standby handshake, eviction
- [The Startup Status Surface](../startup/startup-status) - The status endpoint in full

**Related Workers**:
- [Perspective Worker](perspective-worker.md) - Background perspective processing
- [Execution Lifecycle](execution-lifecycle.md) - Startup/shutdown coordination

**Infrastructure**:
- [Migrations](../infrastructure/migrations.md) - Schema management

**Monitoring**:
- [Health Checks](../infrastructure/health-checks.md) - Application health monitoring

---

*Version 1.0.0 - Foundation Release | Last Updated: 2026-08-05*

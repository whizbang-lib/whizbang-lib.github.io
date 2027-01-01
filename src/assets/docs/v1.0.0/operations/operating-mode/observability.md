---
title: Operating Mode Observability
pageType: reference
audience: [consumer]
status: current
version: 1.0.0
category: Operating Mode
order: 6
description: >-
  How the operating state is reported: the mode on every Whizbang span, the resource and log-scope helpers, the held,
  denied, suppressed and substituted metrics, the parked-message gauges, health states, the events every service emits, the lines logged when the state resolves, the operating-state endpoint, and the
  diagnostics with their remediation.
tags: >-
  operating-mode, observability, telemetry, opentelemetry, metrics, health, startup-report, diagnostics, logging
codeReferences:
  - src/Whizbang.Core/OperatingMode/OperatingModeTelemetry.cs
  - src/Whizbang.Core/OperatingMode/OperatingStateEngine.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeHealthSource.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeDiagnostics.cs
  - src/Whizbang.Core/OperatingMode/OperatingStateReport.cs
  - src/Whizbang.Hosting.AspNet/OperatingStateEndpoints.cs
---

# Operating Mode Observability

A sealed copy that looks like production on a dashboard is half as safe as one that says what it is. Every signal
Whizbang emits carries the mode.

## The telemetry tag {#telemetry-tag}

| Where | Attribute | Who sets it |
|---|---|---|
| Every Whizbang span | `whizbang.operating_mode`: the effective mode when the span becomes current | Whizbang, on every span from an activity source whose name starts with `Whizbang` |
| OpenTelemetry resource | `whizbang.operating_mode`, and `whizbang.environment_id` when `Whizbang:EnvironmentId` is set | The host, from `OperatingModeTelemetry.ResourceAttributes(state)` when it builds the resource |
| Log scope | `OperatingMode`, `OperatingModeReason` | The host, with `logger.BeginScope(OperatingModeTelemetry.LogScope(state))` |

The span tag follows every transition: a span started after a change carries the new mode. The resource and the log
scope are helpers the host calls, and each returns the state at the moment it is called.

**Why the resource does not follow a transition.** The OpenTelemetry SDK builds its resource once, when the tracer,
meter and logger providers start, and attaches that same resource to everything it exports for the life of the
process; nothing can change it afterwards. A resource attribute therefore says what the mode was at start, which is
the common case (a drill is isolated from its first start), and the span tag says what it is now. A host that wants the
current mode on its logs opens the scope per unit of work (a request, a message), so each scope reads the state as it
is then.

**Why on every signal.** Telemetry from a drill usually lands in the same backend as production's. A tag on every span
lets every dashboard and alert filter drills out (or in) without knowing which hosts were part of one.
{verified: OperatingModeObservabilityTests.EffectiveMode_IsOnTheResourceAndEveryLogScope_AndUpdatesOnTransitionAsync}

## Metrics {#metrics}

The meter is `Whizbang.OperatingMode` (`OperatingStateEngine.METER_NAME`):

| Instrument | Kind | Tags | Meaning |
|---|---|---|---|
| `whizbang.operating_mode.held` | ObservableUpDownCounter | `capability` | 1 for each capability held right now, 0 for the others: whether a capability is held, not how many items wait |
| `whizbang.operating_mode.denied` | Counter | `capability` | Effects refused with `CapabilityDeniedException`: new commands refused while `whizbang.commands.accept` is denied, and effects the external-effect gate refused under `Deny` |
| `whizbang.operating_mode.transitions` | Counter | `from`, `to`, `source` | Effective-mode transitions; `source` is `Configuration`, `Runtime`, `Fence`, `Fleet` or `Datastore` |
| `whizbang.operating_mode.restricted` | ObservableGauge | `mode` | 1 while the effective mode is not `Normal` |
| `whizbang.operating_mode.suppressed` | Counter | `capability` | External effects the [gate](app-hooks#external-effect-gate) suppressed, an allowlist refusal included; each also writes a [dry-run ledger](modes-and-capabilities#dry-run-ledger) entry |
| `whizbang.operating_mode.substituted` | Counter | `capability` | External effects a registered substitute ran in place of: every substitute, the gate's and a `[RequiresCapability]` receptor's |
| `whizbang.operating_mode.disconnected` | ObservableGauge | `reason` | 1 while the instance is [disconnected](disconnected) from its database |
| `whizbang.operating_mode.disconnections` | Counter | `direction`, `reason` | Times the instance disconnected and returned |
| `whizbang.operating_mode.disconnection.duration` | Histogram (`s`) | `reason` | How long each disconnection lasted |
| `whizbang.locks.waiters` | ObservableGauge | none | Messages [parked](app-hooks#parked-messages) on an operating-mode hold, waiting to return to the inbox |
| `whizbang.locks.waiters.oldest_age` | ObservableGauge (`s`) | none | How long the oldest parked message has waited, in seconds; 0 when none is parked |

{verified: OperatingModeObservabilityTests.HeldAndDenied_AreCountedPerCapabilityAsync, OperatingModeObservabilityTests.Transition_IncrementsTheTransitionsCounter_WithFromToAndSourceAsync, ExternalEffectGateTests.Gate_Suppress_ReturnsSuppressed_RecordsTheLedger_AndIncrementsTheCounterAsync, OperatingModeLocksTests.Health_ReportsParkedMessagesAsPausedByDesign_AndTheGaugesCountThemAsync, RequiresCapabilityTests.RequiresCapability_Substitute_CountsTheSubstitution_AsTheGateDoesAsync}

How much work a hold has kept is reported where the work is: the outbox's held backlog and its age appear under
[backlog age](../../resilience/managed-resource-health#backlog-age), overdue schedules stay reported as overdue, and
parked messages are counted by the two `whizbang.locks` gauges. The lock gauges are on the same meter and are
registered with a Postgres driver, which keeps the lock tables.

Alert on `restricted == 1` in production: it means production is not running as production.

## Health {#health}

A service whose effective mode is not `Normal` reports `PausedByDesign` on its `operating-mode` component through
[managed-resource health](../../resilience/managed-resource-health), with the mode, the source that imposes it and the
reason in the description (`operating mode Isolated (Fence): ...`). Under the default lenient policy that is Degraded
for readiness, so the instance stays in rotation and the state stays visible. In `Normal` the component is Operational.
The outbox's held backlog and its age appear under [backlog age](../../resilience/managed-resource-health#backlog-age).
{verified: OperatingModeObservabilityTests.Isolated_ReportsPausedByDesign_WithTheModeAndReasonAsync}

With a Postgres driver, the `locks` component reports parked messages the same way: `PausedByDesign` with how many
messages are [parked](app-hooks#parked-messages) on operating-mode locks and how long the oldest has waited, and
Operational when none is.
{verified: OperatingModeLocksTests.Health_ReportsParkedMessagesAsPausedByDesign_AndTheGaugesCountThemAsync}

`Disconnected` is the exception: `operating-mode` reports Degraded while the database is unreachable and Faulted once the
instance is disconnected, so it leaves the load balancer. Liveness stays healthy.
{verified: OperatingStateDatastoreTests.Health_IsDegradedWhileLost_AndOutOfTrafficButAliveWhileDisconnectedAsync}

**Why degraded, not unhealthy.** An isolated drill that its orchestrator restarts in a loop because readiness fails is a
drill that cannot run. The state is intended, so it is reported, not punished.

## Startup lines {#startup-report}

The state resolves during startup, once the schema is migrated and before Whizbang's workers take work (see
[where the state comes from](operating-mode#where-the-state-comes-from)). When it does, the service logs one line for
each source, in this order, then the effective state:

```text{title="Operating state lines when the state resolves" description="One line per source, then the effective state" category="Operations" difficulty="BEGINNER" tags=["OperatingMode","Startup","Logging"] tests=["OperatingModeObservabilityTests.Preflight_LogsOneLinePerSource_ThenTheEffectiveStateAsync"]}
Operating mode from configuration: Isolated
Operating mode from environment fence: Isolated (RestoredCopy)
Operating state resolved: mode Isolated (WHIZ704: Database restored or moved: the environment fence forced the instance to Isolated. Recorded binding ... Leaving it takes an audited RebindEnvironment.); environment fence verdict RestoredCopy
```

- `Operating mode from configuration: <mode>` is always logged.
- `Operating mode from environment fence: ...` is logged when a fence runs: `Isolated (RestoredCopy)` or
  `Isolated (ForeignBroker)` when it isolates, `nothing (Match)` or `nothing (Bound)` when it does not.
- `Operating mode from runtime request: <mode>` is logged when a persisted runtime request applies.
- `Operating state resolved: mode <mode> (<reason>); environment fence verdict <verdict>` closes the group. The reason
  is the one the imposing source gives; when the fence imposes, it is the fence's diagnostic, which names the recorded
  place and the current one.

## The operating-state endpoint {#endpoint}

`MapWhizbangOperatingState()` maps a read-only `GET /whizbang/operating-state` that a front end or a gateway can call to
show a banner. It returns JSON with the effective `mode`, `reason` and `since`, whether the state is `resolved`, the
`sources` (each with `source`, `mode`, `reason`, `actor` and `since`), the effective outcome of each capability under
`capabilities`, and the fence's verdict under `fence`. It is opt-in, and it is exempt from the availability gate like
the other status endpoints, so it still answers in `ReadOnly`.

```csharp{title="Map the operating-state endpoint" description="An opt-in read-only endpoint for banners and dashboards" category="Configuration" difficulty="BEGINNER" tags=["OperatingMode","AspNetCore"] tests=["OperatingStateEndpointsTests.OperatingStateEndpoint_ReturnsModeReasonSinceSourcesAndCapabilitiesAsync"]}
var app = builder.Build();
app.MapWhizbangOperatingState().RequireAuthorization("operators");
```

**Why opt-in and authorized.** The capability list says which integrations a service has. That is useful to an
operator and to an attacker; the application decides who may see it.

## Events and the fleet view {#events}

Every service also reports its state as events on Whizbang's control topic: `OperatingModeChanged` once at start and on
every transition, plus the events for each fleet request and for the fence. `IOperatingFleetState` collects them into
one view of every instance's mode and the stragglers for a request. See
[System commands and events](system-commands-and-events#events).

## Diagnostics {#diagnostics}

Each diagnostic's id leads the message it logs or throws (`WHIZ704: Database restored or moved: ...`), so a search for
the id finds every occurrence.

| Diagnostic | Level | Meaning | Remediation |
|---|---|---|---|
| WHIZ704 | Error | The fence detected a restored or moved database; the service is isolated | If this is a drill or a copy, nothing: the fence is working. If this copy is now the environment, [rebind](changing-the-mode#rebind-environment) once |
| WHIZ705 | Error | The broker's marker names another binding; all messaging is held | Point the service at its own broker namespace, or, if this environment really owns the broker, rebind |
| WHIZ706 | Error | The configured broker namespace is protected for another environment; the transport did not connect | Point the service at its own namespace. Never remove the entry to make it connect |
| WHIZ707 | Error | `Whizbang:OperatingMode` names no mode, names `Standby`, or names a custom mode that is based on no built-in mode or would drop outbox rows (`Suppress` or `Deny` on relay); the start is refused | Fix the name or the mode; the message lists the modes that exist |
| WHIZ708 | Error | Code checked a capability that was never declared | Declare it with `AddOperatingCapability`, or fix the name |
| WHIZ709 | Warning | A request tried to loosen past a source it does not own | Release the restriction through the source that imposed it |
| WHIZ710 | Warning | `RebindEnvironment` is still set after it was used | Remove the setting |
| WHIZ712 | Warning | A copy restored between two [`AutoRebindFrom`](environment-fence#auto-rebind) environments was not rebound, because it runs on its source's broker or the broker's marker cannot be read; it stays isolated | Give the copy its own broker namespace (or the right to read the marker), or rebind it with `RebindEnvironment` |
| WHIZ714 | Error | The instance cannot reach its database and is [disconnected](disconnected); it refuses new work | Read the [reason](disconnected#reasons) and restore the database. The instance returns by itself |

Two build-time diagnostics keep the application hooks from being skipped silently:
[WHIZ181](../diagnostics/whiz181) (a `[RequiresCapability]` receptor generated code cannot name) and
[WHIZ182](../diagnostics/whiz182) (an interface `AddExternalEffect` cannot decorate). Both are errors.

## Related {#related}

- [The Startup Status Surface](../startup/startup-status): the startup stages the resolution runs in
- [Metrics Reference](../observability/metrics#operating-mode)
- [Managed-Resource Health](../../resilience/managed-resource-health)

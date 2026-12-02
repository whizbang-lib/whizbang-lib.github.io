---
title: Operating Mode
pageType: concept
audience: [consumer]
status: current
version: 1.0.0
category: Operating Mode
order: 1
description: >-
  Whizbang owns the application's operating state. One setting, Whizbang:OperatingMode, names a mode; a mode is a set of
  capabilities; every Whizbang seam and every application hook checks a capability, never the mode name. The effective
  state is the most restrictive of configuration, runtime requests and the environment fence.
tags: >-
  operating-mode, operating-state, capabilities, isolated, read-only, disaster-recovery, dr-drill, restore, failover,
  environment-fence, kill-switch, egress
codeReferences:
  - src/Whizbang.Core/OperatingMode/IOperatingState.cs
  - src/Whizbang.Core/OperatingMode/OperatingModes.cs
  - src/Whizbang.Core/OperatingMode/OperatingCapabilities.cs
  - src/Whizbang.Core/OperatingMode/CapabilityOutcome.cs
  - src/Whizbang.Core/OperatingMode/OperatingStateEngine.cs
  - src/Whizbang.Core/OperatingMode/OperatingStateResolutionService.cs
  - src/Whizbang.Core/OperatingMode/EnvironmentFence.cs
---

# Operating Mode

A copy of an application that starts with production data and production settings looks, to its own code, exactly like
production. Nothing in the data says "this is a drill". Without a guard it relays the restored outbox, fires every
overdue schedule, provisions (or deletes and recreates) broker entities, sends real email, calls real partners, and, if
its settings still point at the production broker, joins production's subscriptions as a competing consumer.

**Operating mode** is Whizbang's answer: the framework owns the application's **operating state**, enforces it on its own
seams, and gives application code hooks that obey the same state. One setting turns a whole service into a sealed copy:

```bash{title="Seal a service before its first start" description="The one setting a disaster-recovery drill or a copy of production data needs; missing means Normal" category="Configuration" difficulty="BEGINNER" tags=["OperatingMode","Configuration"] tests=["OperatingModeServiceCollectionExtensionsTests.ConfigOperatingMode_Isolated_HoldsMessagingFromTheMomentTheStateExistsAsync"]}
Whizbang__OperatingMode=Isolated
```

## Modes and capabilities {#modes-and-capabilities}

A **mode** is a name an operator sets: `Normal`, `Isolated`, `ReadOnly` (and `Standby`, reserved). A **capability** is
what code checks: `whizbang.messaging.relay`, `whizbang.messaging.consume`, `whizbang.provisioning`,
`whizbang.provisioning.recreate`, `whizbang.schedules`, `whizbang.commands.accept`, `whizbang.external` (the
`OperatingCapabilities` constants), and any capability the application declares
(`billing.email`, `identity.provisioning`). A mode maps each capability to an **outcome**: `Allow`, `Suppress`, `Hold`,
`Deny`, `Substitute` or `Allowlist`.

**Why code checks capabilities, not mode names.** A check written as `if (mode == "Isolated")` breaks the day a new mode
appears (a dry run, a load test, restricted egress): every check has to be found and changed. A check written as
`state.Can("billing.email")` keeps working, because the new mode is just another row in the matrix. See
[Modes and capabilities](modes-and-capabilities).

## When to use it {#when-to-use-it}

| Situation | Mode | What it buys |
|---|---|---|
| Disaster-recovery drill: production restored into another environment and started with production settings | `Isolated` | The copy runs end to end; nothing leaves it. See the [DR drill runbook](runbooks/dr-drill) |
| Production data loaded into a lower environment for debugging or testing | `Isolated` | Real data, no real email, no partner calls, no shared broker. See [Production data in a lower environment](runbooks/prod-data-in-lower-env) |
| Real failover: the recovery region becomes production | `Isolated` until the old primary is fenced, then `Normal` and a one-time rebind. See [Failover and promotion](runbooks/failover-promotion) |
| Planned maintenance | `ReadOnly` | Reads serve; no new commands are accepted |
| Incident containment: a partner is misbehaving, or a bug is sending something it should not | a runtime or [fleet](system-commands-and-events) request to `Isolated`, or one capability set to `Suppress` | Stops the effect at once, on every instance (or every service), without a deploy |

## Where the state comes from {#where-the-state-comes-from}

Three sources propose a mode. The **effective state is the most restrictive of them**, and only the source that imposed
a restriction can lift it (see [Changing the mode](changing-the-mode)):

- **Configuration**: `Whizbang:OperatingMode`, read at start and on reload. It is the floor for the environment.
- **Runtime and fleet requests**: `IOperatingModeController`, which an application's own operator endpoint calls. A
  runtime request reaches every instance that shares the database; a [fleet request](system-commands-and-events)
  travels on Whizbang's own control topic to every service at once. Requests can tighten below the floor and release
  what a request imposed, never loosen past configuration.
- **The environment fence**: Whizbang records where its database and broker live. A database that wakes up somewhere
  else (a restore, a copy, a failover) or a broker that belongs to another environment forces at least `Isolated`. See
  [The environment fence](environment-fence).

```mermaid{caption="Sources propose a mode, the most restrictive wins, and the effective capabilities are enforced at Whizbang's own seams and offered to application hooks." tests=["OperatingStatePrecedenceTests.EffectiveState_IsTheMostRestrictiveOfConfigRuntimeAndFenceAsync"]}
graph LR
    subgraph Sources["Sources"]
        Config["Configuration<br/>Whizbang:OperatingMode<br/>(the floor)"]
        Runtime["Runtime and fleet requests<br/>(tighten, or release their own)"]
        Fence["Environment fence<br/>(restored DB, foreign broker)"]
    end

    Effective["Effective operating state<br/>most restrictive wins<br/>mode + capability outcomes"]

    subgraph Seams["Whizbang's seams"]
        Transport["Transport guard<br/>publish, subscribe, provision"]
        Outbox["Outbox relay<br/>Hold keeps rows pending"]
        Schedules["Schedule worker"]
        Dispatch["Command acceptance"]
    end

    subgraph Hooks["Application hooks"]
        State["IOperatingState"]
        Gate["IExternalEffectGate"]
        Attr["[RequiresCapability]"]
        Http["HTTP egress filter"]
    end

    Config --> Effective
    Runtime --> Effective
    Fence --> Effective
    Effective --> Transport
    Effective --> Outbox
    Effective --> Schedules
    Effective --> Dispatch
    Effective --> State
    Effective --> Gate
    Effective --> Attr
    Effective --> Http

    class Config,Runtime,Fence layer-command
    class Effective layer-core
    class Transport,Outbox,Schedules,Dispatch layer-event
    class State,Gate,Attr,Http layer-read
```

**Why "most restrictive wins".** A mistake in any one source (a stray API call, a reverted setting, a restored row that
says `Normal`) must never open what another source closed. Tightening is always safe to apply at once; loosening is the
dangerous direction, so it needs the source that imposed the restriction.
{verified: OperatingStatePrecedenceTests.EffectiveState_IsTheMostRestrictiveOfConfigRuntimeAndFenceAsync}

**Why "set it before the first start" is enough.** The configured mode holds from the moment the operating state
exists, before anything else runs. The rest of the state needs the database (the persisted runtime request and the
environment fence), so it resolves during startup, once the schema is migrated and before Whizbang's workers take work.
Until it resolves, every messaging capability (relay, consume, provisioning, recreate) and schedules are held: a
publish, send, subscribe or provisioning call made earlier waits for the state instead of reaching the broker, and the
schedule worker claims nothing. There is no window in which a sealed copy behaves like production.
{verified: OperatingModeServiceCollectionExtensionsTests.ConfigOperatingMode_Isolated_HoldsMessagingFromTheMomentTheStateExistsAsync, OperatingModeTransportGuardTests.BeforeResolution_TheGuardResolvesFirst_AndAFailedResolutionHoldsAsync, ScheduleWorkerOperatingModeTests.AnUnresolvedState_HoldsSchedulesAsync, OperatingStateResolutionServiceTests.AFailedResolution_IsRetriedOnTheDelay_UntilItResolvesAsync}

Without a database registration there is nothing to resolve: the configured mode is the whole state from the start.
{verified: OperatingStatePrecedenceTests.NothingToResolve_IsResolvedFromTheStart_AndNormalRunsAsAlwaysAsync}

What this does not promise is that no connection is opened: the transport's client may be created and may connect
during startup, and the fence itself reads the broker's marker (and writes it on a broker that has none). The guarantee
is about effects: nothing is published, sent, subscribed or provisioned before the state allows it. The one check that
refuses the connection itself, a [protected namespace](environment-fence#protected-namespaces) that belongs to another
environment, needs only configuration and runs before the client is created.

## One state machine, not two {#one-state-machine}

The [run permit](../../resilience/managed-resource-run-control#one-run-control-path) that pause, stand-down and stop
already close is a **projection** of the operating state, not a second switch beside it. `Pause`, `Resume` and `Stop`
keep their meaning; an operating mode adds finer outcomes per capability. A paused instance takes no work in any mode;
an `Isolated` instance takes work and keeps its effects inside.

**Why a projection.** Two independent switches would let them disagree (the permit says running while the mode says
nothing may leave), and every seam would have to consult both. With one state, every seam asks one question.
{verified: OperatingStateEngineTests.RunPermit_IsAProjectionOfTheOperatingStateAsync}

## In this section {#in-this-section}

- [Modes and capabilities](modes-and-capabilities): the built-in modes, capabilities, outcomes and default matrix;
  custom modes; dry-run, load-test and restricted-egress presets
- [Changing the mode](changing-the-mode): configuration, the runtime API, precedence, who can loosen, rebinding
- [The environment fence](environment-fence): how a restored database and a foreign broker are detected
- [Framework behavior](framework-behavior): exactly what Whizbang does in each mode
- [Observability](observability): telemetry tags, counters, health, startup report lines, diagnostics
- [System commands and events](system-commands-and-events): fleet-wide changes over the bus, the events every
  service emits, and the fleet-state view
- [Application hooks](app-hooks): participants, the external-effect gate, `[RequiresCapability]` and parked messages,
  the `AddExternalEffect` decorator, the HTTP egress filter, and a guard test for new integrations
- Runbooks: [DR drill](runbooks/dr-drill), [Production data in a lower environment](runbooks/prod-data-in-lower-env),
  [Failover and promotion](runbooks/failover-promotion)

## Related {#related}

- [Managed-Resource Run-Control](../../resilience/managed-resource-run-control): the run permit the operating state projects
- [The Startup Status Surface](../startup/startup-status): where the resolved mode is reported at start
- [Archive store: repointing an environment](../../fundamentals/events/archive-store#repointing-an-environment): the
  object-store half of a restore
- [Temporal Engine](../../fundamentals/temporal/temporal-engine#configuration): the schedule worker that `whizbang.schedules` holds

---
title: Changing the Mode
pageType: guide
audience: [consumer]
status: current
version: 1.0.0
category: Operating Mode
order: 3
description: >-
  How the operating mode is set and changed: the Whizbang:OperatingMode setting (missing means Normal), the runtime API,
  why environment configuration is the floor, why the most restrictive source wins, who can loosen, how a change reaches
  every instance (and, with a fleet request, every service), and the one-time audited RebindEnvironment.
tags: >-
  operating-mode, configuration, runtime, precedence, most-restrictive, loosen, tighten, rebind, history, audit, notify
codeReferences:
  - src/Whizbang.Core/OperatingMode/IOperatingState.cs
  - src/Whizbang.Core/OperatingMode/OperatingStateEngine.cs
  - src/Whizbang.Core/OperatingMode/OperatingStateSnapshot.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeOptions.cs
  - src/Whizbang.Data.Postgres/OperatingMode/PgOperatingStateStore.cs
---

# Changing the Mode

## Configuration {#configuration}

The mode comes from one key, `Whizbang:OperatingMode`, read like any other setting (environment variable, appsettings,
a configuration service):

```bash{title="The operating mode as an environment variable" description="The form a container or a deployment manifest sets" category="Configuration" difficulty="BEGINNER" tags=["OperatingMode","Configuration"] tests=["OperatingModeServiceCollectionExtensionsTests.ConfigOperatingMode_Isolated_HoldsMessagingFromTheMomentTheStateExistsAsync"]}
Whizbang__OperatingMode=Isolated
```

```json{title="The operating mode in appsettings" description="The same key in JSON configuration" category="Configuration" difficulty="BEGINNER" tags=["OperatingMode","Configuration"] tests=["OperatingModeServiceCollectionExtensionsTests.ConfigOperatingMode_Isolated_HoldsMessagingFromTheMomentTheStateExistsAsync"]}
{
  "Whizbang": {
    "OperatingMode": "Isolated"
  }
}
```

The setting is read when the operating state is created, before anything else runs, and again on every configuration
reload, so a change in a configuration service applies without a restart.
{verified: OperatingStateEngineTests.ConfigReload_TightensAtOnce_WithoutARestartAsync}

### Missing means Normal {#missing-means-normal}

An absent or empty setting is `Normal`.

**Why not refuse to start without it.** Every existing deployment would stop at its next upgrade, and the
[environment fence](environment-fence) is the backstop for the case that matters: a restored copy started without the
setting still finds itself in the wrong place and isolates. Emitting the setting explicitly in every deployment
(`Whizbang__OperatingMode=Normal` next to the environment's name) is still the recommended practice, because it makes the
mode visible where people look.
{verified: OperatingStatePrecedenceTests.MissingOperatingMode_IsNormal_AndTheFenceStillIsolatesARestoredCopyAsync}

## The runtime API {#runtime-api}

`IOperatingModeController` (implemented by `OperatingStateEngine`, the same object as `IOperatingState`) changes the
mode of every instance sharing the database, without a deploy:

```csharp{title="Request and release a runtime restriction" description="A runtime request tightens at once; only a release of that request lifts it" category="Operations" difficulty="INTERMEDIATE" tags=["OperatingMode","Runtime"] tests=["OperatingStatePrecedenceTests.RuntimeRequest_TightensEveryInstance_AndOnlyItsReleaseLiftsItAsync"]}
public sealed class ContainmentEndpoint(IOperatingModeController controller) {
  public async Task<OperatingModeRequestResult> IsolateAsync(string reason, string actor, CancellationToken ct) {
    // Tightens at once on every instance; recorded in the history with who and why.
    return await controller.RequestAsync(OperatingModes.ISOLATED, reason, actor, ct);
  }

  public async Task ReleaseAsync(Guid requestId, string reason, string actor, CancellationToken ct) {
    // Lifts only this request's restriction. Configuration and the fence still apply.
    await controller.ReleaseAsync(requestId, reason, actor, ct);
  }
}
```

A request that would loosen anything (past configuration, the fence, or an earlier runtime request) is refused, with
`Accepted` false and the reason in `Rejection`. An accepted request is persisted in `wh_operating_state`, appended to `wh_operating_state_history` (who, when, why, from,
to, source), and announced on the database's notification channel, so every instance applies it within moments and in
the same order. An instance that starts later reads the persisted request when its state resolves during startup.
{verified: OperatingStateSqlTests.RequestOperatingMode_WritesTheRowItsHistoryAndTheAnnouncement_InSequenceAsync, OperatingStateEngineTests.ASignalFromAnotherInstance_AppliesTheNewerRowAsync, OperatingStateSqlTests.RequestOperatingMode_WritesTheRowItsHistoryAndTheAnnouncement_InSequenceAsync, OperatingStateEngineTests.FenceIsolation_IsRecordedInTheHistoryAsync}

The [killswitch](../../resilience/managed-resource-run-control#operator-killswitch) keeps its `PauseAsync`,
`ResumeAsync` and `StopAsync`; they are run-permit reasons inside the same state, not a second switch.

A runtime request reaches the instances that share one database. A fleet request (`RequestFleetAsync`) reaches every
service at once over Whizbang's own control topic, and every service reports what it did with it; see
[System commands and events](system-commands-and-events). Both kinds are kept in the same persisted row, so the
request applied last on a service is the one in force there, and a service releases a fleet request with
`ReleaseAsync` and its request id like a runtime one.
{verified: OperatingModeFleetTests.ALocalRelease_KeepsTheFleetSequence_SoAnOlderFleetRequestStaysStaleAsync}

## Precedence {#precedence}

Three sources propose a mode: **configuration**, **runtime requests** (local or [fleet](system-commands-and-events))
and the **environment fence**. The effective state takes, per capability, the most restrictive outcome any source
proposes. An instance that loses its database also restricts itself, to [`Disconnected`](disconnected): that is a fourth
source, `Datastore`, which only the instance sets and lifts.

| Change | Who can make it |
|---|---|
| Tighten (for example `Normal` to `Isolated`, or one capability to `Suppress`) | Any source, at once |
| Loosen a runtime restriction | A release of that request, or an authorized [fleet request](system-commands-and-events#authorization) to `Normal` |
| Loosen a configuration restriction | A configuration change |
| Loosen past the fence | Only [`RebindEnvironment`](#rebind-environment), once, audited |
| Loosen past configuration from a runtime or fleet request | Nobody: refused |

**Why environment configuration is the floor.** A restore brings the source's runtime state back with it: the persisted
`wh_operating_state` row, and, when the configuration service is copied too, the source's settings. If either could set
a looser mode, a production copy would inherit production's `Normal` as authority. The environment's own deployment
configuration is the one thing a restore does not carry, so it sets the floor, and a runtime request can only go
tighter.
{verified: OperatingStatePrecedenceTests.RuntimeRequest_CannotLoosenPastConfig_AndIsRejectedAsync}

**Why a restored copy ignores its persisted state.** When the fence detects a restore, the persisted runtime state is
read as history, not as a source: the copy never takes production's last runtime decision as its own.
{verified: OperatingStatePrecedenceTests.RestoreDetected_IgnoresThePersistedRuntimeStateAsync}

**Why loosening needs the source that tightened.** An operator who isolates the fleet during an incident must not have
the isolation lifted by an unrelated configuration reload that happens to say `Normal`. Each source owns its own
restriction, and the effective state is recomputed when any one of them changes.
{verified: OperatingStatePrecedenceTests.ConfigReloadToNormal_DoesNotLiftARuntimeIsolationAsync}

### A worked example {#worked-example}

| Step | Configuration | Runtime | Fence | Effective |
|---|---|---|---|---|
| 1. Normal production | `Normal` | none | same environment | `Normal` |
| 2. Incident: operator isolates | `Normal` | `Isolated` | same environment | `Isolated` |
| 3. A deploy reloads configuration | `Normal` | `Isolated` | same environment | `Isolated` (the runtime request still holds) |
| 4. Operator releases the request | `Normal` | none | same environment | `Normal` |
| 5. The database is restored elsewhere and started with production settings | `Normal` | ignored (restored) | restore detected | `Isolated` |

## Transition order {#transition-order}

On a **tightening**, Whizbang closes its own gates first (holds the relay, stops subscribing, holds schedules), then
tells [participants](app-hooks#participants). On a **loosening**, participants are told first and may veto with a
reason (`OperatingModeVote.Veto`); Whizbang opens its own gates last. Each participant receives an
`OperatingStateTransition`: the state before (`From`) and after (`To`), the `Source` whose change caused it, and
`IsLoosening`. A transition that is not a loosening is a tightening.

**Why this order.** It keeps the window in which something could leak at zero in both directions: nothing new leaves
between "the operator asked" and "the application's own code noticed", and nothing reopens before the application is
ready for it.
{verified: OperatingStateEngineTests.Tightening_ClosesWhizbangGatesBeforeParticipants_Loosening_OpensThemAfterAsync}

## RebindEnvironment {#rebind-environment}

When a copy really becomes the environment (a promoted failover, or a lower environment deliberately re-seeded from
production that will own its data from now on), the fence has to be told once. `RebindEnvironment` records the current
place as this database's binding, appends an audit row, logs the rebind at Warning, and emits
[`EnvironmentRebound`](system-commands-and-events#events):

```bash{title="Rebind once, at promotion" description="Set alongside Normal for one start, then remove; the start logs the rebind and a warning while the setting remains" category="Operations" difficulty="ADVANCED" tags=["OperatingMode","EnvironmentFence","Failover"] tests=["OperatingStateEngineTests.RebindEnvironment_RebindsOnce_Audited_AndWarnsWhileTheSettingRemainsAsync"]}
Whizbang__OperatingMode=Normal
Whizbang__EnvironmentFence__RebindEnvironment=true
```

Or from code, with an actor and a reason: `await controller.RebindEnvironmentAsync(reason, actor, ct)`.

A rebind applies only when the fence currently detects a mismatch, and is a no-op otherwise. While the setting stays
`true` after it was used, every start logs a warning telling the operator to remove it.

**Why rebind is explicit and separate from the mode.** Setting `Normal` on a copy is a common mistake (a template
default, a copied manifest); it must not be enough to make a copy production. Rebinding is the one deliberate act that
says "this is the environment now", and it is audited so the moment can be found afterwards.
{verified: OperatingStatePrecedenceTests.SettingNormalOnARestoredCopy_StaysIsolated_UntilRebindAsync}

## Related {#related}

- [The environment fence](environment-fence): what the fence detects and why
- [Failover and promotion runbook](runbooks/failover-promotion): rebinding in context
- [System commands and events](system-commands-and-events): fleet-wide requests and the events every transition emits
- [Observability](observability): how every transition is reported

---
title: Application Hooks
pageType: guide
audience: [consumer]
status: current
version: 1.0.0
category: Operating Mode
order: 8
description: >-
  How application code obeys the operating state without a flag of its own: declaring application capabilities,
  reading IOperatingState (Can, Outcome, Allows, Sources, WatchAsync, Changed), participants notified of transitions in
  a fixed order with a veto on loosening, and the operating-state endpoint for banners.
tags: >-
  operating-mode, hooks, capabilities, participants, operating-state, veto, endpoint, banner
codeReferences:
  - src/Whizbang.Core/OperatingMode/IOperatingState.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeServiceCollectionExtensions.cs
  - src/Whizbang.Core/OperatingMode/OperatingStateSnapshot.cs
  - src/Whizbang.Hosting.AspNet/OperatingStateEndpoints.cs
---

# Application Hooks

Whizbang enforces the operating state on its own seams ([framework behavior](framework-behavior)). An application's
own side effects (email, identity provisioning, partner APIs, analytics) obey the same state through the hooks on this
page.

**Why the application does not keep a flag of its own.** A second flag (a `DRMODE`, an `EmailEnabled`) is a second
source of truth that has to be set in every environment, that a restore can copy, and that the fence knows nothing
about. Every hook here reads the one state, so one setting seals the whole service.

| Hook | Code you write | Use it for |
|---|---|---|
| [`AddOperatingCapability`](#declaring-capabilities) | one registration per capability | Naming an effect and its default outcome per mode |
| [`IOperatingState`](#operating-state) | reads | Deciding whether an effect may happen, showing a banner, waiting for a capability |
| [Participants](#participants) | a class | Preparing for or reacting to a transition, and vetoing a loosening |
| [`MapWhizbangOperatingState`](#endpoint) | one line | A read-only endpoint a front end or gateway calls to show the state |

Hooks that apply a capability's outcome for the application (a gate that runs or skips an effect and returns a typed
result, an attribute for receptors, a decorator for client interfaces, and a filter for outbound HTTP clients) are
planned. Until they ship, application code checks the state itself, as shown below.

## Declaring application capabilities {#declaring-capabilities}

An application names each of its effects as a capability, once, at registration, with its default outcome per mode.
Configuration can override any cell ([overriding the matrix](modes-and-capabilities#overriding-in-config)).

```csharp{title="Declare application capabilities" description="A capability and its default outcome per mode, declared once at registration" category="Configuration" difficulty="BEGINNER" tags=["OperatingMode","Capabilities","Registration"] tests=["OperatingModeMatrixTests.AddOperatingCapability_DeclaresTheDefaultPerMode_AndConfigOverridesItAsync","OperatingModeServiceCollectionExtensionsTests.AddOperatingCapability_IsSeenByTheStateAsync"]}
services.AddOperatingCapability("billing.email", capability => {
  capability.When(OperatingModes.ISOLATED, CapabilityOutcome.Suppress);
  capability.When(OperatingModes.READ_ONLY, CapabilityOutcome.Allow);
});

services.AddOperatingCapability("identity.provisioning");
```

A mode the declaration leaves out gives the capability `whizbang.external`'s outcome in that mode, so a new mode
treats it like any other external effect. Checking a capability that was never declared throws, naming it (WHIZ708).

**Why undeclared capabilities throw.** A typo (`billing.emial`) would otherwise be a capability nobody governs, allowed
in every mode, which is the failure the feature exists to prevent.
{verified: OperatingModeMatrixTests.CheckingAnUndeclaredCapability_ThrowsNamingItAsync, OperatingModeMatrixTests.Isolated_AnUndeclaredApplicationCapability_DefaultsToSuppressAsync}

## IOperatingState {#operating-state}

`IOperatingState` is the one place application code reads the state:

| Member | What it answers |
|---|---|
| `Mode`, `Reason`, `Since` | The effective mode, why it holds, and when it last changed |
| `Can(capability)` | True only when the capability's outcome is `Allow` |
| `Outcome(capability)` | The capability's effective outcome (`Allow`, `Allowlist`, `Substitute`, `Hold`, `Suppress`, `Deny`) |
| `Allows(capability, target)` | Whether an effect on one target may happen: true for `Allow`, and for `Allowlist` when every restricting source's allowlist accepts the target |
| `Sources` | Every source's restriction: which source imposes which mode, why, who and since when |
| `RunState` | The run permit's state, so a reader sees a pause beside the mode |
| `Current` | The whole state at one moment, as an immutable `OperatingStateSnapshot` |
| `Changed` | An event raised after every transition, with the new state |
| `WatchAsync(ct)` | A stream of the state after each transition a reader can see |
| `WhenAllowedAsync(capability, ct)` | Completes when the capability is allowed: for a worker that waits instead of polling |

```csharp{title="Check a capability before an effect" description="Run the effect only when the state allows it, and record the skip otherwise" category="Operations" difficulty="BEGINNER" tags=["OperatingMode","State"] tests=["OperatingStateEngineTests.OperatingState_ExposesModeOutcomeReasonSince_AndStreamsChangesAsync","OperatingModeMatrixTests.Allowlist_AcceptsListedTargetsAndDomains_InheritsFromTheBaseModeAsync"]}
public sealed class WelcomeEmail(IOperatingState state, IMailClient mail, IMemberLog log) {
  public async Task SendAsync(Member member, CancellationToken ct) {
    if (!state.Allows("billing.email", member.Email)) {
      // Not allowed now (Suppress in Isolated, or a target outside the allowlist): record the skip, keep going.
      await log.RecordSkippedAsync(member.Id, $"operating mode {state.Mode}", ct);
      return;
    }

    await mail.SendWelcomeAsync(member.Email, ct);
  }
}
```

```csharp{title="Read the operating state for a banner" description="The mode and reason now, and a stream of changes" category="Operations" difficulty="BEGINNER" tags=["OperatingMode","State"] tests=["OperatingStateEngineTests.OperatingState_ExposesModeOutcomeReasonSince_AndStreamsChangesAsync","OperatingStateEngineTests.WatchAsync_StreamsEveryVisibleTransition_AndEndsOnItsTokenAsync"]}
public sealed class BannerSource(IOperatingState state) {
  public BannerModel Current() {
    return new BannerModel(
        Show: state.Mode != OperatingModes.NORMAL,
        Text: $"{state.Mode}: {state.Reason}",
        EmailEnabled: state.Can("billing.email"));
  }

  public async IAsyncEnumerable<BannerModel> WatchAsync([EnumeratorCancellation] CancellationToken ct) {
    await foreach (var _ in state.WatchAsync(ct)) {
      yield return Current();
    }
  }
}
```

A transition that lands while a `WatchAsync` reader is busy is not lost: the next item is the state as it is then.

**Why `Can` is true only for `Allow`.** Code that asks "can I?" must not treat an allowlisted capability as open for
every target, or a held one as open at all. Anything but a plain allow needs a closer look: `Allows` for a target,
`Outcome` for the rest.

## Participants {#participants}

A participant is told about every transition, in the documented [order](changing-the-mode#transition-order). On a
**tightening**, Whizbang closes its own gates first, then tells participants. On a **loosening**, participants are told
first and may veto it; Whizbang opens its own gates last.

```csharp{title="A participant that may veto a loosening" description="Prepare on transitioning; react on transitioned; veto a loosening with a reason" category="Operations" difficulty="ADVANCED" tags=["OperatingMode","Participants"] tests=["OperatingStateEngineTests.Participant_IsCalledInTheDocumentedOrder_AndAVetoBlocksTheLooseningAsync","OperatingModeServiceCollectionExtensionsTests.AddOperatingModeParticipant_IsToldOfTransitionsAsync"]}
public sealed class ExportQueueParticipant(IExportQueue exports) : IOperatingModeParticipant {
  public async ValueTask<OperatingModeVote> OnTransitioningAsync(OperatingStateTransition transition, CancellationToken ct) {
    if (transition.IsLoosening && await exports.HasUnreviewedItemsAsync(ct)) {
      return OperatingModeVote.Veto("export queue has items queued while isolated; review before loosening");
    }

    return OperatingModeVote.Go;
  }

  public async ValueTask OnTransitionedAsync(OperatingStateTransition transition, CancellationToken ct) {
    if (!transition.IsLoosening) {
      await exports.PauseAsync(ct);
    }
  }
}

services.AddOperatingModeParticipant<ExportQueueParticipant>();
```

An `OperatingStateTransition` carries the state before (`From`) and after (`To`), the `Source` whose change caused it,
and `IsLoosening`. A veto applies only to a loosening; a tightening always proceeds and its vote is ignored. A vetoed
loosening is logged with its reason, and the state stays where it was. A participant that throws while preparing for a
loosening vetoes it. Whizbang's own workers act on a transition as gates (`IOperatingModeGate`), closed before
participants hear of a tightening and opened after they have prepared for a loosening.
{verified: OperatingStateEngineTests.Tightening_ClosesWhizbangGatesBeforeParticipants_Loosening_OpensThemAfterAsync, OperatingStateEngineTests.ATightening_IgnoresAVeto_AndAFailingParticipantVetoesALooseningAsync}

**Why only a loosening can be vetoed.** A participant that could block isolation could keep a leaking copy open. Only
the dangerous direction gets a brake.

## The operating-state endpoint {#endpoint}

`MapWhizbangOperatingState()` maps a read-only `GET /whizbang/operating-state` for a front end's banner or a gateway.
It returns the effective mode, reason and since, whether the state is resolved, each source, every capability's
outcome and the fence's verdict, and it is exempt from the availability gate. See
[the operating-state endpoint](observability#endpoint) for the response.

```csharp{title="Map the operating-state endpoint" description="An opt-in read-only endpoint for banners and dashboards" category="Configuration" difficulty="BEGINNER" tags=["OperatingMode","AspNetCore"] tests=["OperatingStateEndpointsTests.OperatingStateEndpoint_ReturnsModeReasonSinceSourcesAndCapabilitiesAsync"]}
var app = builder.Build();
app.MapWhizbangOperatingState().RequireAuthorization("operators");
```

## Related {#related}

- [Modes and capabilities](modes-and-capabilities): outcomes, the default matrix, configuration overrides
- [Changing the mode](changing-the-mode#transition-order): the transition order participants rely on
- [Observability](observability): the endpoint's response, telemetry, metrics and health

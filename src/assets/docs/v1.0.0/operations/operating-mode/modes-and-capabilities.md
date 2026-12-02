---
title: Modes and Capabilities
pageType: reference
audience: [consumer]
status: current
version: 1.0.0
category: Operating Mode
order: 2
description: >-
  The built-in operating modes, Whizbang's built-in capabilities, the six outcomes a mode can give a capability
  (Allow, Suppress, Hold, Deny, Substitute, Allowlist), the default matrix, and how to declare application capabilities
  and custom modes such as dry run, load test and restricted egress.
tags: >-
  operating-mode, capabilities, outcomes, suppress, hold, deny, substitute, allowlist, dry-run, load-test,
  restricted-egress, isolated, read-only
codeReferences:
  - src/Whizbang.Core/OperatingMode/OperatingModes.cs
  - src/Whizbang.Core/OperatingMode/OperatingCapabilities.cs
  - src/Whizbang.Core/OperatingMode/CapabilityOutcome.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeMatrix.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeOptions.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeServiceCollectionExtensions.cs
---

# Modes and Capabilities

An operating **mode** is a name for a set of **capability outcomes**. Operators set modes; code checks capabilities.

## Built-in modes {#built-in-modes}

| Mode | Purpose | In one line |
|---|---|---|
| `Normal` | Production, and any environment that owns its data | Everything allowed |
| `Isolated` | DR drill, production data in another environment, a promoted copy before its old primary is fenced | Runs fully; nothing leaves |
| `ReadOnly` | Maintenance | Reads serve; no new commands are accepted |
| `Standby` | Reserved for a warm-standby recovery region | Reserved: setting it today is refused at start |

A missing or empty `Whizbang:OperatingMode` is `Normal` (see [Changing the mode](changing-the-mode#missing-means-normal)).
An unknown mode name is refused at start, with a diagnostic naming the modes that exist.

**Why `Standby` is reserved and refused.** A warm standby needs a contract with the primary (what it may read, when it
takes over) that does not exist yet. Accepting the name and treating it as something else would let an operator believe
a guarantee that is not there.
{verified: OperatingModeMatrixTests.UnknownOrReservedMode_IsRefusedAtStart_NamingTheModesThatExistAsync}

## Built-in capabilities {#built-in-capabilities}

| Capability | `OperatingCapabilities` constant | What it governs |
|---|---|---|
| `whizbang.messaging.relay` | `MESSAGING_RELAY` | Sending outbox rows, and every other publish or send, to the broker |
| `whizbang.messaging.consume` | `MESSAGING_CONSUME` | Subscribing to the broker and receiving from it, including draining its dead-letter queues |
| `whizbang.provisioning` | `PROVISIONING` | Creating broker entities (topics, subscriptions, rules, queues, exchanges) |
| `whizbang.provisioning.recreate` | `PROVISIONING_RECREATE` | Deleting and recreating a broker entity whose settings no longer match: an Azure Service Bus subscription, a RabbitMQ queue |
| `whizbang.schedules` | `SCHEDULES` | Firing temporal schedules |
| `whizbang.commands.accept` | `COMMANDS_ACCEPT` | Accepting new commands at the dispatcher |
| `whizbang.external` | `EXTERNAL` | The umbrella for anything leaving the system that has no capability of its own; a declared capability takes its outcome in every mode its declaration leaves out |

Capability names compare without regard to case. They are written lowercase, dot-separated, and the `whizbang.` prefix is reserved for the framework. Application
capabilities use their own prefix (`billing.email`, `identity.provisioning`, `partners.payroll`).

## Outcomes {#outcomes}

| Outcome | What happens | Typical use |
|---|---|---|
| `Allow` | The effect runs | `Normal` |
| `Suppress` | The effect is skipped, and the caller carries on as if it had been told "skipped", not given an exception | Email, partner calls, identity provisioning in a drill |
| `Hold` | The effect is deferred, kept, and runs when the capability returns | Outbox relay, schedules |
| `Deny` | The effect throws `CapabilityDeniedException` | Anything whose caller must not believe it happened and has no suppressed path |
| `Substitute` | A stand-in runs in place of the real effect | Load testing with realistic latency and no real partner |
| `Allowlist` | The effect runs only for targets the mode's configured allowlist accepts; others are skipped | Restricted egress: email only to the organization's own domains |

Whizbang applies `Allow`, `Hold` and `Deny` on its own seams ([framework behavior](framework-behavior)). For an
application's own effects, every outcome is defined and readable today: code checks `IOperatingState.Outcome`, `Can`
or `Allows` and acts on the answer ([application hooks](app-hooks)). A gate that applies the outcome for the
application (running, skipping or substituting the effect and returning a typed result) is planned.
{verified: OperatingModeMatrixTests.Outcomes_AreOrderedLeastRestrictiveFirstAsync, OperatingModeMatrixTests.Allowlist_AcceptsListedTargetsAndDomains_InheritsFromTheBaseModeAsync}

**Why `Suppress` means "skip and carry on", not "fail".** Code that sends an email inside a business flow must keep
going in a drill, or the drill exercises nothing past the first email. A skip the caller records ("skipped because of
the operating mode") fits its own model, the way it already records any other skip.

**Why `Hold` exists beside `Suppress`.** A suppressed email is gone, which is right for a drill. A suppressed outbox row
would be lost data the moment the copy is promoted. Messaging and schedules default to `Hold`, so promotion releases
exactly what was waiting, once.
{verified: TransportPublishStrategyTests.OutboxRelay_Held_LeavesRowsPending_AndReleasesThemOnceOnLooseningAsync}

### What a suppressed effect leaves behind {#dry-run-ledger}

Today a suppressed effect leaves what the application's own code records when it skips it. A dry-run ledger, written by
the planned gate with one row per suppressed effect (the capability, a short target description, the tenant and the
time, never the payload), is planned. It is to answer "what would this copy have sent?" by count and kind without
copying production data anywhere new.

## The default matrix {#default-matrix}

| Capability | `Normal` | `Isolated` | `ReadOnly` |
|---|---|---|---|
| `whizbang.messaging.relay` | Allow | Allow on a fenced broker; otherwise Hold | Hold |
| `whizbang.messaging.consume` | Allow | Allow on a fenced broker; otherwise Hold | Allow |
| `whizbang.provisioning` | Allow | Allow on a fenced broker; otherwise Hold | Deny |
| `whizbang.provisioning.recreate` | Allow | Deny | Deny |
| `whizbang.schedules` | Allow | Hold | Hold |
| `whizbang.commands.accept` | Allow | Allow | Deny |
| `whizbang.external` | Allow | Suppress | Allow |
| application capabilities | the declared default, else Allow | the declared default, else `whizbang.external`'s (Suppress) | the declared default, else `whizbang.external`'s (Allow) |

Two rules sit over the matrix, and no configuration loosens them: until the state is
[resolved](operating-mode#where-the-state-comes-from) every messaging capability and schedules are held, and on a
protected namespace the service has reached as a restored copy every messaging capability is held, in every mode.

A **fenced** broker is one whose marker the [environment fence](environment-fence#decision-table) has matched to
this database in its current place, or to a restored copy's own provisional binding: it belongs to this copy alone; a **protected** namespace is one `Whizbang:EnvironmentFence:ProtectedNamespaces` assigns to another
environment ([protected namespaces](environment-fence#protected-namespaces)), which this service never connects to.

**Why messaging is allowed inside a fenced broker.** A drill that cannot relay or consume does not exercise the
system: commands land and nothing downstream happens. The industry norm is to run the whole stack inside an isolated
bubble and fence its edges. When the broker is the copy's own (fenced), relaying inside it leaves nothing; when it is not, `Hold` keeps every row for later.
{verified: OperatingStatePrecedenceTests.Isolated_OnAFencedBroker_RelaysAndConsumes_OnAnyOtherBroker_HoldsAsync}

**Why `whizbang.external` defaults to `Suppress`, and application capabilities follow it in `Isolated`.** A
capability declared without a default for a mode takes `whizbang.external`'s outcome in that mode.
The safe default for an effect Whizbang does not understand is that it does not leave. An application that wants one
integration live in a drill (its own telemetry, its own model endpoint) says so explicitly.
{verified: OperatingModeMatrixTests.Isolated_AnUndeclaredApplicationCapability_DefaultsToSuppressAsync}

## Declaring application capabilities {#declaring-capabilities}

An application declares each capability once, at registration, with its default per mode:

```csharp{title="Declare an application capability" description="A capability and its default outcome per mode, declared once at registration" category="Configuration" difficulty="BEGINNER" tags=["OperatingMode","Capabilities","Registration"] tests=["OperatingModeMatrixTests.AddOperatingCapability_DeclaresTheDefaultPerMode_AndConfigOverridesItAsync"]}
services.AddOperatingCapability("billing.email", capability => {
  capability.When(OperatingModes.ISOLATED, CapabilityOutcome.Suppress);
  capability.When(OperatingModes.READ_ONLY, CapabilityOutcome.Allow);
});

services.AddOperatingCapability("observability.export", capability => {
  // Telemetry goes to the copy's own collector, so it may stay on in a drill.
  capability.When(OperatingModes.ISOLATED, CapabilityOutcome.Allow);
});
```

Checking a capability that was never declared throws at the first check, naming it.

**Why undeclared capabilities throw.** A typo (`billing.emial`) would otherwise be a capability nobody governs, allowed
in every mode, which is the failure the feature exists to prevent.
{verified: OperatingModeMatrixTests.CheckingAnUndeclaredCapability_ThrowsNamingItAsync}

## Overriding the matrix in configuration {#overriding-in-config}

Any cell can be overridden per environment, with no code change:

```json{title="Override capability outcomes per mode" description="Configuration overrides the declared default for one capability in one mode" category="Configuration" difficulty="BEGINNER" tags=["OperatingMode","Configuration"] tests=["OperatingModeMatrixTests.AddOperatingCapability_DeclaresTheDefaultPerMode_AndConfigOverridesItAsync"]}
{
  "Whizbang": {
    "OperatingModes": {
      "Isolated": {
        "Capabilities": {
          "billing.email": "Allowlist",
          "observability.export": "Allow"
        },
        "Allowlists": {
          "billing.email": [ "example.com" ]
        }
      }
    }
  }
}
```

The environment-variable form is `Whizbang__OperatingModes__Isolated__Capabilities__billing.email=Allowlist`.

An allowlist lives at `Whizbang:OperatingModes:<mode>:Allowlists:<capability>`. An entry accepts a target that equals
it, an address in its domain (`someone@example.com`) or a host under it (`mail.example.com`). Code asks with
`IOperatingState.Allows(capability, target)`: true when the capability is `Allow`, and, under `Allowlist`, when the
allowlist of every source that imposes it accepts the target. A custom mode with no allowlist of its own for a
capability uses its base mode's.
{verified: OperatingModeMatrixTests.Allowlist_AcceptsListedTargetsAndDomains_InheritsFromTheBaseModeAsync}

**Why configuration can override a code default.** The person who knows whether this drill's copy has its own mail
relay is the operator of that environment, not the author of the service. The override cannot reach past the
[precedence rules](changing-the-mode#precedence): it changes what a mode means, not which mode is in force.

## Custom modes and presets {#custom-modes}

A custom mode is a named matrix in configuration. It names the built-in mode it starts from in `BasedOn` (`Isolated`
when it names none), then overrides cells:

```json{title="Custom modes: dry run, load test, restricted egress" description="Three presets built from Isolated and Normal by overriding capability outcomes" category="Configuration" difficulty="INTERMEDIATE" tags=["OperatingMode","Configuration","CustomModes"] tests=["OperatingModeMatrixTests.CustomMode_StartsFromItsBaseMode_AndAppliesItsOverridesAsync"]}
{
  "Whizbang": {
    "OperatingModes": {
      "DryRun": {
        "BasedOn": "Isolated",
        "Capabilities": { "whizbang.messaging.relay": "Allow", "whizbang.schedules": "Allow" }
      },
      "LoadTest": {
        "BasedOn": "Isolated",
        "Capabilities": { "billing.email": "Substitute", "partners.payroll": "Substitute" }
      },
      "RestrictedEgress": {
        "BasedOn": "Normal",
        "Capabilities": { "billing.email": "Allowlist" },
        "Allowlists": { "billing.email": [ "example.com" ] }
      }
    }
  }
}
```

- **Dry run**: everything internal runs, and every external effect is suppressed.
- **Load test**: external effects are marked `Substitute`, so code that checks the state runs a stand-in with realistic
  latency instead of reaching a partner. Registering substitutes with Whizbang is planned with the external-effect
  gate.
- **Restricted egress**: production-like, but email only reaches allowlisted domains.

When sources disagree, "most restrictive wins" is decided per capability, not from the mode names: each capability
takes the most restrictive outcome any source gives it (`Allow` < `Allowlist` < `Substitute` < `Hold` < `Suppress` <
`Deny`). Two sources in `ReadOnly` and `Isolated` therefore deny new commands *and* suppress external effects. The
mode that is reported (in logs, telemetry and the endpoint) is the most restrictive source's mode by rank: `Normal`,
then `ReadOnly`, then `Isolated`; a custom mode ranks as the built-in mode it is based on.

**Why a custom mode starts from a built-in one.** A mode that lists only the cells it changes inherits safe values for
every capability added later. A mode written out in full would silently allow a capability added in the next release.
{verified: OperatingModeMatrixTests.CustomMode_StartsFromItsBaseMode_AndAppliesItsOverridesAsync, OperatingStatePrecedenceTests.Restrictiveness_IsComputedPerCapability_NotFromTheModeNameAsync}

## Related {#related}

- [Changing the mode](changing-the-mode)
- [Framework behavior](framework-behavior): what each built-in capability's outcome does at Whizbang's seams
- [Application hooks](app-hooks): checking an application capability from code

---
title: The Environment Fence
pageType: concept
audience: [consumer]
status: current
version: 1.0.0
category: Operating Mode
order: 4
description: >-
  How Whizbang detects that its database was restored, copied or moved, or that its broker belongs to another
  environment: the binding identity recorded in the database and on the broker, the decision table, OnRestoreDetected,
  protected namespaces, rebinding, and the limits of what a fence can know.
tags: >-
  operating-mode, environment-fence, restore, disaster-recovery, binding, broker-marker, protected-namespaces, rebind,
  fencing
codeReferences:
  - src/Whizbang.Core/OperatingMode/EnvironmentFence.cs
  - src/Whizbang.Core/OperatingMode/EnvironmentFenceTypes.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeOptions.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeTransportGuard.cs
  - src/Whizbang.Core/OperatingMode/OperatingStateResolutionService.cs
  - src/Whizbang.Data.Postgres/OperatingMode/PgOperatingStateStore.cs
  - src/Whizbang.Transports.AzureServiceBus/OperatingMode/AzureServiceBusBindingMarker.cs
  - src/Whizbang.Transports.RabbitMQ/OperatingMode/RabbitMqBindingMarker.cs
---

# The Environment Fence

A restore copies the **data**, not the **place**. The fence records where the database lives and which broker it
works with, and compares that to where the service is running now. When they differ, the fence becomes a source in the
[operating state](changing-the-mode#precedence) and forces at least `Isolated`.

**Why a fence and not just a setting.** The setting depends on someone remembering it. A drill restored at 2 a.m. from
a runbook with one step missed, or a copy started from a manifest cloned from production, has the wrong setting by
construction. The fence depends only on facts the copy cannot inherit: where it is now.

## The binding identity {#binding-identity}

| Part | Where it comes from |
|---|---|
| Database host and database name | The database the service connects to now, read on the direct connection the stamper lane resolves (`<key>-direct`, then `<key>`), never through a pooler |
| Broker namespace | The transport's fully qualified namespace (Azure Service Bus) or host and virtual host (RabbitMQ) |
| Environment id | `Whizbang:EnvironmentId`: a name the deployment sets, such as the name of the environment |
| Binding id | A random id generated when the database is first bound |

The identity is stored twice:

- in the database, in `wh_environment_binding` (the Postgres driver's `PgOperatingStateStore` is the
  `IEnvironmentBindingStore`);
- on the broker, as a Whizbang-owned **marker** per service carrying the binding id (`IEnvironmentBrokerMarker`): on
  Azure Service Bus a topic, `whizbang-environment.<service>`, whose user metadata names the binding, using the Manage
  right auto-provisioning already needs; on RabbitMQ a durable queue, `whizbang.environment.<service>`, holding one
  persistent message whose body is the binding id.

The database's place is read on a direct connection on purpose. The coordination stores moved to the pooled `<key>`
([connection lanes](../configuration/configuration-reference#connection-lanes)), and a pooler's host and database alias
are not the database's place: read through it, a binding recorded before the move would look like a restored copy and
refuse the start. The stamper lane resolves the string the coordination stores used before, so a binding recorded
earlier still matches. {verified: CoordinationThroughPoolerTests.TheCoordinationStoresAndProbes_WorkThroughATransactionModePoolerAsync}

The database half compares the database host and name, and the environment id when one was recorded. The broker half is
the marker: the broker namespace is recorded with the binding, but whether a broker belongs to this database is decided
by its marker, not by its name.

Set `Whizbang:EnvironmentId` in every deployment. Without it the fence still compares database host and name, but a
restore onto a server with the same name in another environment is not detected, and the broker's marker is not read
or written: the broker counts as unverified, so it is never fenced and `Isolated` holds all messaging on it. A marker
that cannot be read (no Manage right on Azure Service Bus) is unverified the same way.

## The decision table {#decision-table}

The fence runs when the operating state resolves during startup, after the schema migration. Until then every
messaging capability and schedules are held, so nothing is published, subscribed, provisioned or fired before the
verdict is in:

| Database binding | Compared with the current place | Broker marker | Result |
|---|---|---|---|
| None | n/a | None | **Bind both.** First start of a new environment |
| None | n/a | Another binding id | **Foreign broker.** At least `Isolated`, all messaging `Hold`: the broker belongs to another database |
| Present | Matches | This binding id | **Same environment.** The fence proposes nothing |
| Present | Matches | None | Write the marker again (the broker was recreated); same environment |
| Present | Matches | Another binding id | **Foreign broker.** At least `Isolated`, all messaging `Hold` |
| Present | Differs | None | **Restored copy on a broker of its own.** At least `Isolated`, per `OnRestoreDetected`; a *provisional* binding is recorded and its marker written, so messaging inside this broker follows the `Isolated` matrix |
| Present | Differs | This copy's provisional binding id | **Restored copy restarting on its own broker.** As above |
| Present | Differs | The recorded binding id | **Restored copy on the source's broker.** At least `Isolated`, all messaging `Hold`: this is the broker the original database works with |
| Present | Differs | Another binding id | **Restored copy on a foreign broker.** At least `Isolated`, all messaging `Hold` |

A broker is **fenced** for this service (the word the [default matrix](modes-and-capabilities#default-matrix) uses) when
its marker carries this database's binding id while the place matches, or this copy's provisional binding id.

{verified: EnvironmentFenceTests.Fence_UnboundDatabase_BindsTheDatabaseAndTheBrokerAsync, EnvironmentFenceTests.Fence_DatabaseFromAnotherPlace_IsolatesAsync, EnvironmentFenceTests.Fence_BrokerOwnedByAnotherBinding_HoldsMessagingAsync, EnvironmentFenceTests.Fence_RestoredCopyOnTheSourcesBroker_HoldsMessagingAsync, EnvironmentFenceTests.Fence_RestoredCopyOnAnUnmarkedBroker_RecordsAProvisionalBindingAsync, EnvironmentFenceTests.Fence_AllMatch_ProposesNothingAsync, EnvironmentFenceTests.Fence_RecreatedBroker_RewritesTheMarkerAsync}

**Why the broker carries a marker of its own.** The most damaging drill failure is a restored database pointed at
production's broker: the copy joins production's subscriptions as a competing consumer and takes messages production
was meant to process. The database alone cannot see that, because the broker's name in the copy's settings may be
exactly right for production. The marker lets the broker say "I belong to binding X", and a database with binding Y
holds all messaging.

**Why a restored copy on the source's broker holds even though the marker matches.** The copy carries the source's
binding id, so the marker agrees with it. A matching marker proves only that this broker belongs to *the database the
copy was taken from*, which is exactly the broker the copy must not use. The place comparison decides first; the marker
is read in its light.

On a foreign broker the operating-mode [control topic](system-commands-and-events#control-topic-exemption) is closed
too, although it stays open under an ordinary messaging `Hold`: a copy on another environment's broker must not take
that environment's fleet requests, a release included. Its state comes only from its own configuration and a
[rebind](changing-the-mode#rebind-environment).
{verified: OperatingModeControlTopicTests.ControlTopic_IsConsumedWhileMessagingIsHeld_NotOnAForeignBrokerAsync, OperatingModeControlTopicTests.ControlTopic_OnARestoredCopy_IsClosedUnlessTheBrokerIsTheCopysOwnAsync}

**Why a foreign broker holds instead of refusing to start.** The copy may still be worth running (reads, internal
flows, a smoke test of the restore itself). Holding every publish and every subscribe makes it harmless without
taking that away; the operator can still choose to refuse with `OnRestoreDetected`.

## OnRestoreDetected {#on-restore-detected}

| Value | Behavior |
|---|---|
| `Isolate` (default) | Start in at least `Isolated`, log the restore diagnostic at Error, record the isolation in the operating-state history, and emit [`EnvironmentRestoreDetected`](system-commands-and-events#events) |
| `RefuseStart` | Log the restore diagnostic at Critical and fail the start: the instance exits through its startup-failure path. Nothing is published, subscribed or provisioned; the fence has only read the broker's marker. It records no provisional binding and writes no marker, so a refused start leaves nothing behind {verified: EnvironmentFenceTests.Fence_OnRestoreDetected_RefuseStart_LeavesNoProvisionalBindingAndNoBrokerMarkerAsync} |

```json{title="Fence options" description="The environment id, what to do on a detected restore, and the owner of each protected broker namespace" category="Configuration" difficulty="INTERMEDIATE" tags=["OperatingMode","EnvironmentFence","Configuration"] tests=["EnvironmentFenceTests.Fence_OnRestoreDetected_RefuseStart_FailsResolution_AndKeepsMessagingHeldAsync","OperatingModeOptionsTests.ProtectedNamespace_OwnerConnectsInAnyMode_OtherEnvironmentsAndRestoredCopiesNeverConnectAsync"]}
{
  "Whizbang": {
    "EnvironmentId": "staging",
    "EnvironmentFence": {
      "OnRestoreDetected": "Isolate",
      "ProtectedNamespaces": [
        { "Namespace": "production-bus.servicebus.windows.net", "Owner": "production" }
      ]
    }
  }
}
```

**Why `Isolate` is the default.** A refused start in a drill looks like a failed drill and invites the quickest fix,
which is often the wrong one (deleting the binding row). An isolated start that says loudly why it is isolated shows
the fence working and leaves the copy usable.
{verified: OperatingModeDiagnosticsTests.Fence_OnRestoreDetected_DefaultsToIsolate_AndLogsTheDiagnosticAsync}

## Protected namespaces {#protected-namespaces}

`Whizbang:EnvironmentFence:ProtectedNamespaces` lists broker namespaces, each with the environment id that owns it
(`Namespace`, `Owner`; an entry without an owner protects the namespace against every environment). Put the same map
in every environment's configuration, the owner's included.

- A service whose `Whizbang:EnvironmentId` is not the owner's does not connect at all: the transport registration
  refuses before it creates a client (`ProtectedNamespaceException`, WHIZ706), so nothing is provisioned and nothing is
  subscribed, in every mode.
- A service whose environment id is the owner's, but whose fence has detected a restore, connects (the fence reads the
  marker there) and holds every messaging capability, in every mode: a copy of the owner is not the owner.
- The owner itself, in its own place, connects and follows its mode as usual.

{verified: OperatingModeTransportGuardTests.EnsureMayConnect_RefusesANamespaceProtectedForAnotherEnvironmentAsync, OperatingStatePrecedenceTests.ProtectedNamespace_AnotherEnvironmentsBroker_HoldsMessagingInEveryModeAsync, OperatingStatePrecedenceTests.ProtectedNamespace_TheOwnerRunsInAnyMode_ARestoredCopyOfTheOwnerDoesNotAsync}

**Why each namespace names its owner.** A plain list of names combined with "refuse in `Isolated`" would also disconnect
the owner itself the moment an operator isolates it during an incident, and with it the control topic that lets the
fleet be moved back. Naming the owner keeps the owner connected in any mode and keeps every other environment, and
every restored copy of the owner, out.
{verified: OperatingModeOptionsTests.ProtectedNamespace_OwnerConnectsInAnyMode_OtherEnvironmentsAndRestoredCopiesNeverConnectAsync}

**Why refuse the connection, not just the publish.** Connecting is where provisioning, subscription recreation and
competing consumption begin. Refusing at the connection is the one check that covers every later step, including paths
added in future releases. It needs only configuration, so it runs before anything else; the restored-copy case needs
the fence's verdict, which is why that case holds messaging instead.
{verified: OperatingModeOptionsTests.ProtectedNamespace_OwnerConnectsInAnyMode_OtherEnvironmentsAndRestoredCopiesNeverConnectAsync}

## Leaving the fence {#leaving-the-fence}

Only a rebind loosens past the fence: [`RebindEnvironment`](changing-the-mode#rebind-environment), or
[`AutoRebindFrom`](#auto-rebind) for restores between lower environments. A rebind is one audited act that records
the current place as the binding, rewrites the broker marker, is logged and audited, and emits
[`EnvironmentRebound`](system-commands-and-events#events). Use it when the copy
really becomes the environment: a promoted failover, or a lower environment re-seeded from production that will own
its data from now on.

**Why a new binding id on rebind.** A later restore of the rebound database is detected against the new binding, not
the old one, so a rebind never carries over to a future copy.
{verified: EnvironmentFenceTests.RebindEnvironment_GeneratesANewBindingId_SoALaterRestoreIsStillDetectedAsync}

## Automatic rebind between lower environments {#auto-rebind}

Restoring one lower environment into another (development into a development slot, QA into a sandbox) is routine,
and a manual rebind after each one is toil. `Whizbang:EnvironmentFence:AutoRebindFrom` lists the environment ids whose
restored copies rebind themselves. When the fence finds a restored copy, it rebinds at that start if:

- the environment id recorded in the restored database is listed, and
- this instance's `Whizbang:EnvironmentId` is listed.

The rebind is the same one `RebindEnvironment` performs: the full current identity (database host and name, broker
namespace, environment id) under a new binding id, the broker marker rewritten, a history row and an
[`EnvironmentRebound`](system-commands-and-events#events) event whose reason names the source and target environments.
Ids compare exactly (case-sensitive, trimmed). The setting takes a comma-separated value or a list.
{verified: EnvironmentFenceAutoRebindTests.RestoredFromAListedEnvironment_IntoAListedEnvironment_RebindsOnce_AuditedAsync, EnvironmentFenceAutoRebindTests.AutoRebindFrom_BindsFromACommaSeparatedValue_OrAListAsync}

```bash{title="Automatic rebind for lower environments" description="Every lower environment lists the same ids; production lists none" category="Configuration" difficulty="INTERMEDIATE" tags=["OperatingMode","EnvironmentFence","Configuration"] tests=["EnvironmentFenceAutoRebindTests.RestoredFromAListedEnvironment_IntoAListedEnvironment_RebindsOnce_AuditedAsync","EnvironmentFenceAutoRebindTests.RestoredFromAnUnlistedEnvironment_StaysIsolatedAsync"]}
Whizbang__EnvironmentId=dev
Whizbang__EnvironmentFence__AutoRebindFrom=sand,dev,qa
```

A restored copy is **not** rebound, and starts as any restored copy does ([`OnRestoreDetected`](#on-restore-detected)), when:

| Case | Why |
|---|---|
| The source environment is not listed (a production backup) | Production data never loosens past the fence without a deliberate, manual rebind {verified: EnvironmentFenceAutoRebindTests.RestoredFromAnUnlistedEnvironment_StaysIsolatedAsync} |
| This instance's environment is not listed | Only environments that opted in rebind themselves {verified: EnvironmentFenceAutoRebindTests.RestoredIntoAnUnlistedEnvironment_StaysIsolatedAsync} |
| The restored database recorded no environment id | Its source cannot be known, so it cannot be shown to be listed {verified: EnvironmentFenceAutoRebindTests.RestoredCopyWithNoRecordedEnvironment_StaysIsolatedAsync} |
| The copy runs on its source's broker, or the broker's marker cannot be read | Rebinding claims the broker, which would cut off the source environment's messaging. Logs WHIZ712 {verified: EnvironmentFenceAutoRebindTests.CopyOnItsSourcesBroker_StaysIsolated_LeavesTheMarker_AndSaysWhyAsync, EnvironmentFenceAutoRebindTests.UnreadableMarker_StaysIsolated_AndSaysWhyAsync} |
| The database is in its own place and the broker is another environment's | That is a foreign broker, not a restore {verified: EnvironmentFenceAutoRebindTests.ForeignBrokerInTheDatabasesOwnPlace_IsNotARestore_AndIsNotReboundAsync} |

A copy on a broker of its own, unmarked or marked by an earlier binding of that environment (its database was replaced
by the restore), is rebound and reclaims the broker.
{verified: EnvironmentFenceAutoRebindTests.CopyOnItsOwnUnmarkedBroker_RebindsAndClaimsItAsync, EnvironmentFenceAutoRebindTests.CopyOnABrokerMarkedByAnEarlierBindingOfItsOwn_RebindsAndReclaimsItAsync}

**Why both ends must be listed.** The source's id says the data is safe to adopt; the target's id says this environment
agreed to adopt it. Listing only sources would let a lower environment's backup rebind itself inside production if it
were ever restored there; production lists nothing, so it never does.
{verified: EnvironmentFenceAutoRebindTests.RestoredIntoAnUnlistedEnvironment_StaysIsolatedAsync}

**Why an automatic rebind wins over `RefuseStart`.** The operator listed both environments, which says this restore is
expected. Refusing it would make the setting useless in exactly the environments that set it.
{verified: EnvironmentFenceAutoRebindTests.RefuseStart_WithAListedRestore_StartsRebound_InsteadOfRefusingAsync}

**Why not delete the binding row instead.** Deleting it makes the copy bind as a brand-new environment: no audit row, no
`EnvironmentRebound` event, and a restore pipeline that depends on Whizbang's table layout. The setting does the same
job inside the audit trail.

## What the fence cannot know {#limits}

- **A copy with byte-identical settings is production.** If the restored database is placed on production's server
  under production's name, with production's environment id, and started against production's broker, there is
  nothing to tell it apart: by every fact available, it is production. What protects that case is everything outside
  Whizbang: a drill never runs on production's server, and the [runbooks](runbooks/dr-drill#defense-in-depth) keep its
  network from reaching production's broker at all.
- **A copy whose place differs is always caught**, whatever its settings say, and a copy pointed at production's broker
  holds all messaging, because the marker there names the binding the copy was taken from.
- **Effects outside Whizbang's seams are only as fenced as the hooks make them.** The fence decides the mode; every
  `IHttpClientFactory` client is gated by default, but an email client constructed outside the
  [application hooks](app-hooks) (an `HttpClient` made with `new`, an SDK with its own connections) sends regardless.
  A [guard test](app-hooks#guard-test) finds those.
- **A deliberately falsified environment id defeats the comparison.** The fence protects against mistakes, not against
  an operator determined to bypass it.

**Why say this on the page.** A drill that relies on the fence for something it cannot see is unsafe in the way that is
hardest to notice. The [runbooks](runbooks/dr-drill#defense-in-depth) pair the fence with network, identity and broker
isolation, so no single layer has to be perfect.

## Related {#related}

- [Changing the mode](changing-the-mode)
- [Archive store: repointing an environment](../../fundamentals/events/archive-store#repointing-an-environment): the
  object store's own location check after a restore
- [Observability](observability#diagnostics): the restore diagnostic and its remediation

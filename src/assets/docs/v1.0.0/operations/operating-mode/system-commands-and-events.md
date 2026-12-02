---
title: System Commands and Events
pageType: reference
audience: [consumer]
status: current
version: 1.0.0
category: Operating Mode
order: 7
description: >-
  Fleet-wide operating-mode changes over the bus: the RequestOperatingModeChange request on Whizbang's own control
  topic, the authorizer every receiving service asks, idempotency and the fleet sequence, the control topic's exemption
  from the messaging Hold, the events every service emits on every transition, and the fleet-state view a management
  service or an admin endpoint reads.
tags: >-
  operating-mode, fleet, control-topic, system-commands, authorization, idempotency, fencing-token, events,
  fleet-state, stragglers, management-service
codeReferences:
  - src/Whizbang.Core/OperatingMode/Fleet/RequestOperatingModeChange.cs
  - src/Whizbang.Core/OperatingMode/Fleet/IOperatingModeChangeAuthorizer.cs
  - src/Whizbang.Core/OperatingMode/Fleet/OperatingModeEvents.cs
  - src/Whizbang.Core/OperatingMode/Fleet/IOperatingFleetState.cs
  - src/Whizbang.Core/OperatingMode/Fleet/OperatingModeControlTopic.cs
  - src/Whizbang.Core/OperatingMode/Fleet/OperatingModeControlTopicTransport.cs
  - src/Whizbang.Core/OperatingMode/Fleet/OperatingModeFleetResults.cs
  - src/Whizbang.Core/OperatingMode/OperatingStateEngine.cs
  - src/Whizbang.Data.Postgres/OperatingMode/PgOperatingStateStore.Fleet.cs
---

# System Commands and Events

The [runtime API](changing-the-mode#runtime-api) changes every instance that shares one database. A system is usually
several services with several databases; changing all of them at once (isolate everything during an incident, bring
everything back) goes over the broker, as a **fleet request** every Whizbang service receives, and every service
reports what it did with it as **events**.

## RequestOperatingModeChange {#request-operating-mode-change}

```csharp{title="Send a fleet-wide request" description="The request every service receives, and the controller method that sends it" category="Operations" difficulty="INTERMEDIATE" tags=["OperatingMode","Fleet","SystemCommands"] tests=["OperatingModeFleetTests.RequestFleetAsync_TightensEveryService_AndEachEmitsOperatingModeChangedAsync","OperatingModeFleetTests.Scope_NamedServices_IncludesOnlyThoseServices_AllServicesEveryOneAsync"]}
using Whizbang.Core.OperatingMode;
using Whizbang.Core.OperatingMode.Fleet;

// What travels on the control topic (Whizbang builds it; the application never constructs one).
public sealed record RequestOperatingModeChange(
    string TargetMode,
    OperatingModeScope Scope,          // OperatingModeScope.AllServices, or OperatingModeScope.Only("billing", "identity")
    string Reason,
    string Actor,
    Guid RequestId,
    long FleetSequence,                // assigned by the sender; see "Ordering"
    DateTimeOffset? ExpiresAt) : ICommand, IOperatingModeControlMessage;

// Sending it from application code:
OperatingModeFleetRequestResult result = await controller.RequestFleetAsync(
    OperatingModes.ISOLATED,
    OperatingModeScope.AllServices,
    "partner API returning corrupt data",
    currentUser.Id,
    ct);
```

`IOperatingModeController.RequestFleetAsync` is the only way to send one. It assigns the request id and the
[fleet sequence](#ordering) and publishes the request on Whizbang's **control topic**, `whizbang.operating-mode`. Every
service that registers a transport subscribes to that topic with no application wiring, one subscription per service,
so the instances of a service share it and the service's database carries the change to the other instances (each of
which reports it too). Each receiving service, the sender included, applies the request under the same
[precedence](changing-the-mode#precedence) as a local runtime request.
{verified: OperatingModeFleetRegistrationTests.EveryService_SubscribesToTheControlTopic_WithoutApplicationWiringAsync, OperatingModeControlTopicWorkerTests.AFleetRequest_SentByOneService_IsAppliedByEveryServiceOnTheTopicAsync, OperatingModeFleetTests.AnotherInstance_ReportsAFleetRequestItLearnsFromTheDatabase_EvenWhenItsModeStaysAsync}

The result carries the `RequestId` (the one [`StragglersAsync`](#fleet-state) takes), the `FleetSequence`, the
canonical `TargetMode`, and `Published`. A service with no transport registered has no control topic: the request is
applied to that service alone, `Published` is false, and `Local` says what became of it. An unknown or reserved mode
(`Standby`) throws `ArgumentException` before anything is sent.
{verified: OperatingModeFleetTests.RequestFleetAsync_WithoutATransport_AppliesToThisServiceAloneAsync, OperatingModeFleetTests.RequestFleetAsync_RefusesAnUnknownOrReservedMode_AndBadArgumentsAsync}

The request is verified end to end on a real broker: one service's request isolates every service on Azure Service Bus
and on RabbitMQ, and each reports `OperatingModeChanged`.
{verified: OperatingModeFleetIntegrationTests.RequestFleetAsync_TightensEveryService_AndEachEmitsOperatingModeChanged_OnServiceBusAsync, OperatingModeFleetIntegrationTests.RequestFleetAsync_TightensEveryService_AndEachEmitsOperatingModeChanged_OnRabbitMqAsync}

**Why a request on a Whizbang-owned topic, not an API on each service.** A fleet changes membership: services are
added, scaled, renamed. A topic every service subscribes to by construction reaches the ones the sender does not know
about, including services written next year. An API per service would need a list somebody keeps current.

**Why its own topic, not a dispatcher command.** A dispatcher command travels through the outbox and the inbox, which
are exactly what a messaging `Hold` stops. The control topic is published and consumed directly, so a held fleet can
still be moved ([the control topic stays open](#control-topic-exemption)).

### What a service does with a request {#what-a-service-does}

A receiving service checks, in this order, and stops at the first that applies:

| Check | Result |
|---|---|
| The service is not in the request's `Scope` | Nothing done and nothing reported (`NotInScope`) |
| The request is the one this service applied last, delivered again | Nothing done and nothing reported (`Duplicate`) |
| Otherwise the service emits `OperatingModeChangeRequested`, then: | |
| The fleet sequence is not higher than the last one applied | Rejected, `Stale` |
| The mode does not exist here, or is reserved | Rejected, `UnknownMode` |
| A mode other than `Normal` that is looser than configuration or the fence | Rejected, `LoosensPastASourceItDoesNotOwn` |
| The [authorizer](#authorization) refuses it | Rejected, `Unauthorized` |
| A [participant](app-hooks#participants) vetoes the loosening | Rejected, `Vetoed` |
| A request at least as new was written to the database first (another instance won the race) | Rejected, `Stale` |
| Otherwise | Applied: persisted as the fleet source, announced to the service's other instances, and reported with `OperatingModeChanged` |

A rejection emits `OperatingModeChangeRejected`, is logged at Warning, appends a row to the operating-state history,
and changes nothing.
{verified: OperatingModeFleetTests.FleetRequest_CannotSetAModeLooserThanConfiguration_OrTheFenceAsync, OperatingModeFleetTests.UnknownMode_AndAVetoedLoosening_AreRejectedAsync, OperatingModeFleetTests.ARaceLostAtTheDatabase_IsRejectedAsStaleAsync, OperatingModeFleetTests.OnARestoredCopy_AFleetRequestAsTightAsTheFence_IsAppliedAsync}

A fleet request to `Normal` releases whatever a runtime or fleet request imposed on that service, even where
configuration still holds the mode, so one request brings the fleet back as far as each service's own floor allows. A
fleet request to any other mode that is looser than the service's configuration or fence is rejected, because a fleet
request can tighten anything but releases only what a request imposed, never configuration or the fence.
{verified: OperatingModeFleetTests.AnAuthorizerThatAllowsLoosening_ReleasesWhatTheFleetImposedAsync, OperatingModeFleetTests.FleetRequest_CannotSetAModeLooserThanConfiguration_OrTheFenceAsync}

**Why a looser mode is rejected rather than applied as far as it can go.** A request for `ReadOnly` that a service
whose configuration says `Isolated` silently ran as `Isolated` would report success for something it did not do. A
rejection with its reason tells the operator exactly which service's floor stood in the way. `Normal` is different: it
means "release what requests imposed", which every service can do, whatever its floor.

`ExpiresAt`, when set, releases the request on its own at that time: each instance arms a timer, and the transition at
expiry is reported like any other. An expired request imposes nothing, even on an instance that starts after it
expired.
{verified: OperatingModeFleetTests.FleetRequest_WithExpiresAt_ReleasesItselfAtExpiryAsync, OperatingModeFleetTests.AnExpiredRequest_ImposesNothing_AndArmsNoTimerAsync}

**Why an expiry.** An incident isolation that nobody remembers to lift stays lifted only by someone noticing. A
request with an expiry ends when the incident window was expected to end, and the fleet view shows it.

A paused or stopped instance takes no fleet request: the control-topic subscription follows the instance's
[run permit](../../resilience/managed-resource-run-control#one-run-control-path) and resumes when it reopens. The
service's other instances share its subscription and its database, so a running one applies the request for the
service.
{verified: OperatingModeControlTopicWorkerTests.AClosedRunPermit_PausesTheControlTopic_AndReopeningResumesItAsync, OperatingModeControlTopicWorkerTests.APermitClosedBeforeTheSubscriptionOpens_KeepsItPausedAsync}

## Authorization {#authorization}

Each receiving service asks `IOperatingModeChangeAuthorizer` whether to apply a request. The context carries the
request, the effective state now (`Current`), the effective state if it is applied (`Proposed`), and `IsTightening`
(true when applying it loosens no capability):

```csharp{title="An authorizer that lets operators loosen" description="The application decides who may change the mode; the default allows tightening and rejects loosening" category="Security" difficulty="INTERMEDIATE" tags=["OperatingMode","Fleet","Authorization"] tests=["OperatingModeFleetTests.DefaultAuthorizer_AllowsTightening_RejectsLooseningAsync","OperatingModeFleetTests.UnauthorizedRequest_EmitsChangeRejected_AndChangesNothingAsync","OperatingModeFleetRegistrationTests.WithoutAnInstanceProvider_TheServiceIsUnnamed_AndTheAuthorizerCanBeReplacedAsync"]}
public sealed class OperatorAuthorizer(IOperatorDirectory operators) : IOperatingModeChangeAuthorizer {
  public async ValueTask<OperatingModeAuthorization> AuthorizeAsync(
      OperatingModeChangeContext context,
      CancellationToken cancellationToken) {
    if (context.IsTightening) {
      return OperatingModeAuthorization.Allow();
    }

    return await operators.IsOperatorAsync(context.Request.Actor, cancellationToken)
      ? OperatingModeAuthorization.Allow()
      : OperatingModeAuthorization.Reject("only operators may loosen the operating mode");
  }
}

services.AddOperatingModeChangeAuthorizer<OperatorAuthorizer>();
```

The default authorizer (`DefaultOperatingModeChangeAuthorizer`) allows every tightening and rejects every loosening, so
out of the box a fleet request can isolate the fleet and a fleet request to `Normal` is rejected wherever it would
loosen something. A rejected request changes nothing and emits `OperatingModeChangeRejected` with kind `Unauthorized`
and the authorizer's reason.

**Why the default allows tightening.** Isolating is always safe, and in an incident the person who notices first may
not hold an operator role. Loosening is where harm comes from, so it is the direction that needs a decision the
application makes.

**Why every receiving service authorizes, not only the sender.** A request on a broker can come from anything with
send rights. Authorizing at the receiver means a compromised or misconfigured sender cannot loosen the fleet.

## Ordering and idempotency {#ordering}

- **Idempotent by `RequestId`.** A request delivered again after it was applied is a duplicate and does nothing.
- **Ordered by `FleetSequence`.** A service applies a request only when its sequence is higher than the last one it
  applied. An equal or lower sequence is stale: it is rejected, reported and recorded in the history.

**Why a sequence and not timestamps.** Brokers redeliver, and clocks on different hosts disagree. A late redelivery of
"release" must not undo a newer "isolate". The sequence is a fencing token: a newer decision always carries a higher
number, so an older one can never win, whatever order the broker delivers them in.
{verified: OperatingModeFleetTests.StaleRequest_WithALowerFleetSequence_IsIgnoredAndRecordedAsync, OperatingModeFleetTests.DuplicateRequestId_IsAppliedOnceAsync}

### The fleet sequence {#fleet-sequence}

1. The sender assigns the sequence: one more than the highest it has seen (in its own database and its own state), and
   never below the current time in milliseconds since the Unix epoch.
2. Each receiving service compares it with the last one it applied. In the database the comparison and the write are
   one statement under the row lock, so when two instances of a service receive the same request, or a late one, only
   one applies it and the other reports `Stale`.
3. Each service emits `OperatingModeChanged` (or `OperatingModeChangeRejected`) with the request id and sequence.
4. The [fleet-state view](#fleet-state) collects the events; instances that have not answered are stragglers.

A local runtime request or release on a service keeps the last fleet sequence it applied, so an older fleet request
delivered after a local release is still stale.
{verified: OperatingModeFleetTests.RequestFleetAsync_SequenceIsPastEverySeenRequest_AndNeverBehindTheClockAsync, OperatingFleetSqlTests.FleetRequest_IsWrittenOnlyAboveTheFleetSequence_WithItsHistoryAndAnnouncementAsync, OperatingModeFleetTests.ALocalRelease_KeepsTheFleetSequence_SoAnOlderFleetRequestStaysStaleAsync, OperatingModeFleetTests.WithoutADatabase_TheInstanceDecidesTheRaceUnderTheTransitionLockAsync}

**Why the sender assigns it, and why the clock is its floor.** No database is shared by the whole fleet, so no single
counter exists. Each sender knows the newest request its own service applied; the clock floor lets a sender that has
seen none (a new service, a restored copy) still issue a number newer than the fleet's last decision, without asking
anyone. The clock only sets a floor; it never decides between two requests the way a timestamp comparison would.

**Why an equal sequence is stale, with no tie-break.** Two senders produce the same number only when both act in the
same millisecond having seen the same last request. Breaking the tie by some other field would apply one of them
silently by a rule no operator chose. Rejecting the second as stale reports it on every service, and resending it
issues a newer sequence.

## The control topic stays open {#control-topic-exemption}

The control topic is exempt from the messaging `Hold`: a service that is `Isolated` still receives fleet requests and
still publishes its events, so the fleet can be moved further or moved back without a deploy.

The exemption does **not** apply when the broker belongs to another environment: a marker naming another binding, a
[protected namespace](environment-fence#protected-namespaces), or a restored copy on a broker that is not its own (see
the [decision table](environment-fence#decision-table)). There nothing is consumed or published, the control topic
included, and only configuration or a [rebind](changing-the-mode#rebind-environment) changes the state. Before the
state is resolved the control topic waits for it, like every other messaging call.
{verified: OperatingModeControlTopicTests.ControlTopic_IsConsumedWhileMessagingIsHeld_NotOnAForeignBrokerAsync, OperatingModeControlTopicTests.ControlTopic_OnARestoredCopy_IsClosedUnlessTheBrokerIsTheCopysOwnAsync, OperatingModeControlTopicTests.ControlTopic_OnAProtectedNamespace_IsClosedAsync, OperatingModeControlTopicTests.ControlTopic_WaitsForResolution_AndIsHeldWhenResolutionFailsAsync, OperatingModeControlTopicWorkerTests.OnAForeignBroker_TheWorkerWaits_AndSubscribesOnceTheBrokerIsRebound_AndPausesWhenItClosesAsync}

**Why not on a foreign broker.** A restored copy pointed at production's broker would otherwise receive production's
fleet requests, including a release, and act on them. The copy's state must come only from its own environment.

**Why the exemption tests the message's own type.** The guard recognizes a control message by the payload's real type
(the object's own type, or, for a payload carried as JSON, the payload type its envelope names), not by an envelope or
wrapper around it, and only on the control topic. A wrapped data-plane message cannot pass as a control message, and a
control message published anywhere else is relayed like any other message.
{verified: OperatingModeControlTopicTests.ControlExemption_IsDecidedOnThePayloadsRealType_NotItsWrapperAsync, OperatingModeControlTopicTests.PayloadTypeOf_ReadsTheInnerType_AndEveryControlTypeIsRegisteredAsControlPlaneAsync}

## Events {#events}

Every service emits these on every transition, **including the resolution at start**, so a fleet that just started
reports its state without being asked. They are published on the control topic (in the order the service emitted them)
and recorded in the [fleet-state view](#fleet-state); they are not appended to an event-store stream. A sink that fails
is logged and does not stop the transition.

| Event | When | Fields (beyond `Service`, `Instance`, `OccurredAt`) |
|---|---|---|
| `OperatingModeChangeRequested` | A fleet request reached a service in its scope, before it was checked | `RequestId`, `TargetMode`, `Actor`, `Reason`, `FleetSequence`, `Services` (null for every service) |
| `OperatingModeChanged` | At start, on every transition, and on every fleet request a service applied even when its effective mode stayed the same | `From` (null for the report at start), `To`, `Source` (`Configuration`, `Runtime`, `Fence`, `Fleet`), `Reason`, `Actor`, `RequestId`, `FleetSequence` (the highest applied, 0 when none), `EffectiveCapabilities` (a list of `{ Capability, Outcome }`) |
| `OperatingModeChangeRejected` | A fleet request was refused; nothing changed | `RequestId`, `FleetSequence`, `Kind` (`Unauthorized`, `LoosensPastASourceItDoesNotOwn`, `Stale`, `UnknownMode`, `Vetoed`), `Reason` |
| `EnvironmentRestoreDetected` | The fence found a restored or moved database, or a broker another environment owns | `RecordedBindingId`, `Recorded` (where the database was bound), `Current` (where it runs now), `Outcome` (the fence's verdict) |
| `EnvironmentRebound` | [`RebindEnvironment`](changing-the-mode#rebind-environment) ran, from configuration or from code | `FromBinding`, `ToBinding`, `Actor`, `Reason` |

{verified: OperatingModeEventTests.EveryTransition_IncludingStartup_EmitsOperatingModeChangedAsync, OperatingModeEventTests.FenceDetection_EmitsEnvironmentRestoreDetectedAsync, OperatingModeEventTests.Rebind_EmitsEnvironmentReboundAsync, OperatingModeEventTests.ARebindByConfiguration_EmitsEnvironmentReboundAsync, OperatingModeEventTests.AFailingSink_DoesNotStopTheTransitionAsync, OperatingModeControlChannelTests.OnEventAsync_PublishesEveryEventInOrder_AndAFailureDoesNotStopTheNextAsync}

Each event names its service's stream (`OperatingModeEventStreams.For(service)`), which keys the broker session so one
service's events stay in order. `Service` and `Instance` come from the registered `IServiceInstanceProvider`; without
one the service is reported as `unnamed`.
{verified: OperatingModeEventTests.StreamOf_IsOneStreamPerService_WhateverTheCaseAsync, OperatingModeEventTests.WithoutSinksOrIdentity_NothingIsEmitted_AndTheServiceIsUnnamedAsync}

No event carries a message payload or personal data; `Actor` is the identifier the sender supplied.

**Why an applied request that changed nothing is still reported.** A service whose configuration already holds
`Isolated` does not change when a fleet request asks for `Isolated`, but it did apply the request. Reporting it with
`From` equal to `To` is what lets the fleet view tell "applied, nothing to do" from "has not answered".

**Why the control topic and the view, not an event-store stream.** The events describe instances, and an instance's
operating state is not domain data: it must reach every other service (the topic) and be readable in one place (the
view), even from a service whose messaging is held. An event-store stream would go through the outbox the hold stops.

## The fleet-state view {#fleet-state}

`IOperatingFleetState` is a Whizbang-maintained view built from those events: every service and instance it has heard
of, its effective mode, the source and time of its last change, the last request it reported, and which instances
have not yet answered a given request.

```csharp{title="Read the fleet's operating state" description="Every service and instance, its mode, its last change, and the stragglers for a request" category="Operations" difficulty="BEGINNER" tags=["OperatingMode","Fleet","Observability"] tests=["OperatingFleetStateTests.FleetState_ShowsEveryServiceInstance_AndStragglersForARequestAsync"]}
OperatingFleetSnapshot fleet = await fleetState.GetAsync(ct);
foreach (var instance in fleet.Instances) {
  Console.WriteLine($"{instance.Service}/{instance.InstanceId}: {instance.Mode} since {instance.Since} ({instance.Source})");
}

IReadOnlyList<OperatingFleetInstance> stragglers = await fleetState.StragglersAsync(result.RequestId, ct);
```

A straggler is an instance in the request's scope that has reported neither a change nor a rejection for it (a
rejection answers for every instance of its service, which share one database) and has not applied a newer fleet
request since. When no service has reported the request at all, every instance is a straggler. An older report never
overwrites a newer one, and the fence events change nothing in the view.
{verified: OperatingFleetStateTests.Stragglers_RespectTheScope_AndANewerRequestApplied_AndAnUnknownRequestNamesEveryoneAsync, OperatingFleetStateTests.TheStore_KeepsTheNewestReport_TheSinceOfAnUnchangedMode_AndAnswersHeardBeforeTheirRequestAsync}

With a Postgres driver the view is kept in the service's database (`wh_operating_fleet_instances`,
`wh_operating_fleet_requests` and `wh_operating_fleet_answers`, created by migration 861) and shared by every instance
of the service. Without one each instance keeps its own view in memory, holding what that instance heard: its own
events and those it received on the control topic.
{verified: OperatingFleetSqlTests.FleetView_KeepsTheNewestReport_EveryRequestAndAnswer_AndIgnoresFenceEventsAsync, PostgresOperatingModeRegistrationTests.APostgresDriver_KeepsTheFleetViewAndTheLedgerInItsDatabase_InEitherOrderAsync, OperatingModeControlTopicWorkerTests.Events_PublishedByOneService_AreRecordedInTheOthersFleetViewAsync}

**Why a view built from events, not a query to each service.** A query to each service fails exactly when the fleet is
in trouble. The view answers from what every service already reported, and a service that has not reported is itself
the answer: it is a straggler.

## A management service {#management-service}

An optional management service (planned for Whizbang 2.0) uses exactly this surface: it sends fleet requests and reads
the events and the fleet-state view, with no special API. A system without it works the same; an application's own
admin endpoint can do the same two things:

```csharp{title="An admin endpoint for the fleet" description="Request a fleet-wide change and read the fleet's state from an application's own admin API" category="Operations" difficulty="INTERMEDIATE" tags=["OperatingMode","Fleet","AspNetCore"] tests=["OperatingModeFleetTests.RequestFleetAsync_TightensEveryService_AndEachEmitsOperatingModeChangedAsync","OperatingFleetStateTests.FleetState_ShowsEveryServiceInstance_AndStragglersForARequestAsync"]}
public sealed record ModeChange(string Mode, string Reason, DateTimeOffset? ExpiresAt);

var admin = app.MapGroup("/api/admin/operating-mode").RequireAuthorization("operators");

admin.MapGet("/", async (IOperatingFleetState fleet, CancellationToken ct) => {
  return Results.Ok(await fleet.GetAsync(ct));
});

admin.MapGet("/requests/{requestId:guid}/stragglers", async (Guid requestId, IOperatingFleetState fleet, CancellationToken ct) => {
  return Results.Ok(await fleet.StragglersAsync(requestId, ct));
});

admin.MapPost("/", async (ModeChange body, IOperatingModeController controller, ClaimsPrincipal user, CancellationToken ct) => {
  var result = await controller.RequestFleetAsync(
      body.Mode, OperatingModeScope.AllServices, body.Reason, user.Identity!.Name!, body.ExpiresAt, ct);
  return Results.Accepted(value: result);
});
```

## Related {#related}

- [Changing the mode](changing-the-mode): precedence and the local runtime API
- [The environment fence](environment-fence): what makes a broker foreign
- [Framework behavior](framework-behavior#control-topic): the transport guard's exemption
- [Observability](observability): metrics, health and the startup lines

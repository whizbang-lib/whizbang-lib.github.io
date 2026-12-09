---
title: Application Hooks
pageType: guide
audience: [consumer]
status: current
version: 1.0.0
category: Operating Mode
order: 8
description: >-
  How application code obeys the operating state without a flag of its own: the default-deny HTTP egress filter,
  [RequiresCapability] on receptors and the messages it parks while a capability holds, the AddExternalEffect
  decorator, the external-effect gate and its substitutes, a guard test that keeps new integrations from skipping the
  gate, declaring application capabilities, IOperatingState, participants, and the operating-state endpoint.
tags: >-
  operating-mode, hooks, external-effect-gate, requires-capability, parked-messages, locks, decorator, http, egress,
  substitute, guard-test, gravity, capabilities, participants, operating-state, veto, endpoint, banner
codeReferences:
  - src/Whizbang.Core/OperatingMode/IExternalEffectGate.cs
  - src/Whizbang.Core/OperatingMode/ExternalEffectGate.cs
  - src/Whizbang.Core/OperatingMode/RequiresCapabilityAttribute.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeLocks.cs
  - src/Whizbang.Core/Locks/Locks.cs
  - src/Whizbang.Core/Locks/NamedLocks.Gate.cs
  - src/Whizbang.Core/OperatingMode/ExternalEffectServiceCollectionExtensions.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeHttpMessageHandlerBuilderFilter.cs
  - src/Whizbang.Testing/OperatingMode/OperatingModeGuard.cs
  - src/Whizbang.Generators/RequiresCapabilityRegistryGenerator.cs
  - src/Whizbang.Generators/ExternalEffectDecoratorGenerator.cs
  - src/Whizbang.Data.Postgres/OperatingMode/PgOperatingStateStore.Locks.cs
  - src/Whizbang.Core/OperatingMode/IOperatingState.cs
  - src/Whizbang.Core/OperatingMode/OperatingModeServiceCollectionExtensions.cs
  - src/Whizbang.Core/OperatingMode/OperatingStateSnapshot.cs
  - src/Whizbang.Hosting.AspNet/OperatingStateEndpoints.cs
---

# Application Hooks

Whizbang enforces the operating state on its own seams ([framework behavior](framework-behavior)). An application's
own side effects (email, identity provisioning, partner APIs, analytics) obey the same state through the hooks on this
page. They are ordered from least code to most: prefer the first one that fits.

**Why the application does not keep a flag of its own.** A second flag (a `DRMODE`, an `EmailEnabled`) is a second
source of truth that has to be set in every environment, that a restore can copy, and that the fence knows nothing
about. Every hook here reads the one state, so one setting seals the whole service.

| Hook | Code you write | Use it for |
|---|---|---|
| [HTTP egress filter](#http-egress-filter) | none | Every `IHttpClientFactory` client: on by default |
| [`[RequiresCapability]`](#requires-capability) | an attribute | A receptor whose whole job is an external effect |
| [`AddExternalEffect<T>`](#add-external-effect) | one registration | An SDK client behind an interface (a mail client, an identity client) |
| [`IExternalEffectGate`](#external-effect-gate) | one call around the effect | An effect inside a larger method, where the caller records the outcome |
| [Guard test](#guard-test) | one test | Failing the build when an outbound client skips all of the above |
| [`AddOperatingCapability`](#declaring-capabilities) | one registration per capability | Naming an effect and its default outcome per mode |
| [`IOperatingState`](#operating-state) | reads | Showing a banner, choosing behavior, waiting for a capability |
| [Participants](#participants) | a class | Preparing for or reacting to a transition, and vetoing a loosening |
| [`MapWhizbangOperatingState`](#endpoint) | one line | A read-only endpoint a front end or gateway calls to show the state |

The filter, the attribute, the decorator and the gate all decide through the one external-effect gate, so an effect
behaves the same whichever hook it goes through: a suppression writes a
[dry-run ledger](modes-and-capabilities#dry-run-ledger) entry and counts on `whizbang.operating_mode.suppressed`, and
every substitution counts on `whizbang.operating_mode.substituted` ([metrics](observability#metrics)).
`AddWhizbangOperatingState` (which `AddWhizbang` and every transport registration call) registers the gate, the
receptor check and the HTTP filter, so none of them depends on an application remembering it.

## The HTTP egress filter {#http-egress-filter}

Whizbang registers an `IHttpMessageHandlerBuilderFilter`, so every client created through `IHttpClientFactory` passes
the operating state before each request. A client is governed by `whizbang.external` unless it is mapped to a
capability of its own:

```csharp{title="Map named HTTP clients to capabilities" description="Every IHttpClientFactory client is gated; mapping a client gives it its own capability" category="Configuration" difficulty="BEGINNER" tags=["OperatingMode","Http","Egress"] tests=["OperatingModeHttpFilterTests.HttpFilter_UnmappedClient_IsGatedByWhizbangExternal_DefaultDenyInIsolatedAsync","OperatingModeHttpFilterTests.HttpFilter_MappedClient_UsesItsOwnCapabilityAsync"]}
services.AddOperatingCapability("partners.payroll");
services.AddOperatingCapability("observability.export", capability => {
  capability.When(OperatingModes.ISOLATED, CapabilityOutcome.Allow);
});

services.AddHttpClient("payroll", client => {
  client.BaseAddress = new Uri("https://payroll.example.com/");
}).RequiresCapability("partners.payroll");

services.AddHttpClient("telemetry-collector")
  .RequiresCapability("observability.export");
```

The filter's handler runs first, before any retry or other handler the client adds. By the capability's outcome:

| Outcome | What the caller sees |
|---|---|
| `Allow` | The request is sent |
| `Allowlist` | Sent when the allowlist accepts the request's host; otherwise treated as `Suppress` |
| `Suppress` | Not sent: a synthetic `503 Service Unavailable` whose `X-Whizbang-Operating-Mode` header carries the outcome (`Suppress`, or `Allowlist` for a refused host), and a dry-run ledger entry whose target is the host |
| `Substitute` | The registered [substitute](#substitutes) runs; the `HttpResponseMessage` it returns is the response (a `503` as above when it returns none) |
| `Hold` | Throws `CapabilityHeldException` |
| `Deny` | Throws `CapabilityDeniedException` |

{verified: OperatingModeHttpFilterTests.HttpFilter_ASubstituteResponse_IsReturned_AnythingElseIsNotSentAsync, OperatingModeHttpFilterTests.HttpFilter_Deny_Throws_AndTheHandlerRefusesBadArgumentsAsync}

**Why default-deny.** An application has more outbound HTTP clients than anyone has listed, and the next one will be
added without reading this page. Gating every client by default makes forgetting safe: a new client is sealed in
`Isolated` (where `whizbang.external` is `Suppress`) until someone decides it may leave.
{verified: OperatingModeHttpFilterTests.HttpFilter_UnmappedClient_IsGatedByWhizbangExternal_DefaultDenyInIsolatedAsync}

**Why a `503` with the outcome, not an exception.** Code that calls a partner already handles an unavailable partner;
a suppressed call takes that path and the flow carries on, which is what a drill needs. The header carries the outcome
rather than the mode, so the caller (or a log) can tell a request the operating state skipped from a real outage, and
why it was skipped. The [availability gate](framework-behavior#commands) answers inbound mutations with the same header
carrying the mode, because there the question is which mode refused the call.

**Why Whizbang.Core references `Microsoft.Extensions.Http`.** The filter has to be registered wherever the operating
state is, or a service that never thought about it would send unguarded. Taking the dependency in Core is what makes
the default-deny unconditional.

The filter cannot see an `HttpClient` constructed with `new`, or an SDK that opens its own connections. Those are what
[`AddExternalEffect`](#add-external-effect) and the [guard test](#guard-test) are for.

### Infrastructure clients {#infrastructure-clients}

A few clients are not outbound effects but what a service needs to process anything at all, such as the
[central service](../../fundamentals/security/central-service#operating-mode) client that fetches subject keys. Those are
marked as Whizbang infrastructure, and the filter adds no gate to them: no mode holds or suppresses their requests.

```csharp{title="An infrastructure client" description="Whizbang's own key client is never gated; an application's outbound calls stay gated" category="Configuration" difficulty="ADVANCED" tags=["OperatingMode","Http","Infrastructure"] tests=["OperatingModeHttpFilterTests.HttpFilter_AnInfrastructureClient_IsNotGated_InAnyModeAsync","CentralClientRegistrationTests.TheClientsHttpClient_IsInfrastructure_SoAnIsolatedServiceStillReachesItsKeysAsync"]}
services.AddHttpClient("Whizbang.Central").AsWhizbangInfrastructure();
```

Reserve it for what Whizbang itself must reach in every mode in which a service still runs. A partner, a mailer or a
webhook is an effect, and stays gated so a drill in `Isolated` cannot reach it.
{verified: OperatingModeHttpFilterTests.HttpFilter_AnInfrastructureClient_IsNotGated_InAnyModeAsync}

## [RequiresCapability] {#requires-capability}

```csharp{title="A receptor whose effect needs a capability" description="Whizbang applies the capability's outcome before the receptor runs" category="Receptors" difficulty="BEGINNER" tags=["OperatingMode","Receptors","Attributes"] tests=["RequiresCapabilityTests.RequiresCapability_Suppress_CompletesTheMessageAsSuppressed_WithoutRunningTheReceptorAsync","RequiresCapabilityTests.RequiresCapability_Hold_NamesTheHeldCapability_SoTheInboxCanParkItAsync"]}
[RequiresCapability("billing.email")]
public sealed class SendInvoiceEmail(IMailClient mail) : IReceptor<InvoiceIssued> {
  public async ValueTask HandleAsync(InvoiceIssued message, CancellationToken cancellationToken) {
    await mail.SendAsync(message.CustomerEmail, InvoiceTemplate.Render(message), cancellationToken);
  }
}
```

Whizbang applies the outcome before the receptor runs, on every invocation path (inbox delivery, local dispatch, the
Service Bus consumer), as a [receptor interceptor](../../fundamentals/security/security#denied-action):

| Outcome | What happens |
|---|---|
| `Allow` | The receptor runs |
| `Suppress` | The receptor does not run; the message completes with no retry, and a dry-run ledger entry names the receptor's type |
| `Allowlist` | Treated as `Suppress`: an attribute has no target for the allowlist to judge, so it fails closed |
| `Substitute` | The capability's registered [substitute](#substitutes) runs instead, counted on `whizbang.operating_mode.substituted` as the gate counts it, and the message completes; with none registered, `Suppress` |
| `Hold` | On inbox delivery the message is [parked](#parked-messages) until the capability returns. Where nothing can park (a local dispatch, or a host with no Postgres driver) the attempt fails with `ReceptorInvocationDeniedException` and the retry policy retries it |
| `Deny` | The attempt fails with `ReceptorInvocationDeniedException` and follows the usual failure handling |

{verified: RequiresCapabilityTests.RequiresCapability_Allow_RunsTheReceptor_AndAReceptorWithoutOneIsNotAskedAboutAsync, RequiresCapabilityTests.RequiresCapability_Allowlist_FailsClosed_SinceAnAttributeHasNoTargetAsync, RequiresCapabilityTests.RequiresCapability_Substitute_RunsTheSubstituteInstead_OrSuppressesWithoutOneAsync, RequiresCapabilityTests.RequiresCapability_Substitute_CountsTheSubstitution_AsTheGateDoesAsync, InboxDispatchWorkerReceptorDenialTests.Dispatch_HeldCapability_ParksTheMessage_WithNoFailureCompletionOrDeadLetterAsync, InboxDispatchWorkerReceptorDenialTests.Dispatch_HeldCapability_ThatCannotPark_FailsTheAttemptAsBeforeAsync}

**Why an attribute.** For a receptor that exists to cause one external effect, the attribute is the least code that is
also correct: the source generator records it at module load, so no reflection runs, and one interceptor applies it on
every path. A class the generated code cannot name (a private or protected nested class, an open generic) would never
be checked, so it fails the build with [WHIZ181](../diagnostics/whiz181).
{verified: RequiresCapabilityTests.RequiresCapability_IsRecordedByTheGenerator_NoReflectionAsync, RequiresCapabilityRegistryGeneratorTests.Generator_AnUnnameableReceptor_IsReportedNotRegisteredAsync}

**Why the check runs on every host.** The interceptor is registered with the operating state, not opted into, so a
receptor marked with the attribute is never run unchecked because a host forgot a registration. A receptor without the
attribute costs one dictionary lookup per call.

### Parked messages {#parked-messages}

A message is **parked** when its receptor's capability resolves to `Hold` on inbox delivery: it waits for the
capability instead of failing.

- **The hold is a lock.** A capability on `Hold` is an exclusive holding by the operating mode of lock
  `whizbang.capability`, keyed by the capability, in the service's database. A held message becomes a waiter on that
  key: its inbox row moves onto the waiter whole, in the same statement, so the claim's attempt is refunded, nothing is
  dead-lettered, and it never expires. The inbox claim itself is unchanged.
- **Its stream waits behind it.** A later message of the same stream parks behind it on the same key before any
  receptor is asked, so the stream keeps its order. Other streams are not affected and cost no database read: each
  instance knows which streams have a parked message.
- **It returns when the capability does.** When a transition (or a start) finds that the capability no longer resolves
  to `Hold`, the holding is released and its key handed to the waiters. Every instance hears the release, and the
  granted messages return to the inbox as they were, each stream's run in its original order and taken by one instance.
  The inbox then processes them like any other message, once each by message id.

{verified: LockSqlTests.Park_KeepsTheRowAsItWas_RefundsTheAttempt_AndRedispatchRestoresItAsync, LockSqlTests.ALaterMessageOfAParkedStream_ParksBehindIt_AndReturnsInOrderAsync, LockSqlTests.Release_HandsOffToTheKeysWaiters_InRequestOrder_AndAStaleTokenIsANoOpAsync, LockSqlTests.TwoRedispatchersAtOnce_ReturnEveryMessageOnce_EachStreamWholeAsync, InboxDispatchWorkerReceptorDenialTests.Dispatch_AMessageOfAParkedStream_ParksBehindIt_BeforeAnyReceptorIsAskedAsync, OperatingModeLocksTests.Reconcile_ReleasesWhatNoLongerHolds_KeepsWhatDoes_OpensWhatANewHoldNeeds_AndRedispatchesAsync}

**Named locks park the same way.** A command whose [named lock](../../fundamentals/locks/named-locks) resolves to
`Wait` on inbox delivery is parked on that lock's key on the same lock tables, and returned to the inbox by the same
re-dispatcher when the key is handed to it, holding its key; see
[parked commands](../../fundamentals/locks/waiting#parked-commands).

**Why park instead of retrying.** A `Hold` can last for a whole drill or a long incident. Retrying a held message
spends its attempts, ends in the dead-letter store, and loses its place in its stream; a message that is held is not
failing. Parking keeps it, in order, for exactly as long as the hold lasts.

**Why on the lock tables.** A hold has the shape of a lock: one holder (the operating mode), a queue of waiters in
order, a release that hands the key on, and a record of who held what. One mechanism keeps that logic in one place,
and any instance can return what another parked.

A capability that no code declares any longer stays held, and its parked messages stay parked (logged at Warning):
they are never handed to a receptor whose capability nobody can judge.

Parked messages are visible without asking:

- the `locks` [health](observability#health) component reports `PausedByDesign` with how many are parked and the
  oldest's age;
- the gauges `whizbang.locks.waiters` and `whizbang.locks.waiters.oldest_age` count them
  ([metrics](observability#metrics));
- `ILockAdmin.ListHoldingsAsync(lockName, ct)` lists every holding with its waiter count and oldest waiter, and
  `ILockAdmin.ForceReleaseAsync(token, actor, reason, ct)` releases a holding and hands its key to the waiters,
  recording who and why (see [force-release](#force-release) for the operating mode's own holdings).

{verified: OperatingModeLocksTests.Health_ReportsParkedMessagesAsPausedByDesign_AndTheGaugesCountThemAsync, LockSqlTests.Status_ListsEachHoldingWithItsWaiters_AndTheOldestAsync}

#### Force-release and the operating mode's holdings {#force-release}

The operating mode releases its own holdings on every transition and at start, reading them from the database each
time, so they never need releasing by hand. With a Postgres driver, `ILockAdmin` is the operating mode's locks
(`OperatingModeLocks`), and `ForceReleaseAsync` of the operating mode's own holding of a capability that still resolves
to `Hold` (or that no code declares any longer) is refused: it throws `InvalidOperationException`, naming the
capability and the mode, and telling the operator to change the operating mode instead. Any other holding, or a token
that names no holding, is passed to the store and released as usual; a release is recorded in `wh_lock_history` with
its actor and reason.
{verified: OperatingModeLocksTests.ForceRelease_OfTheOperatingModesHolding_IsRefusedWhileItsCapabilityHolds_AndAnyOtherIsPassedOnAsync}

If the holding is released some other way while the capability still holds (direct SQL, another tool), nothing
bounces. The messages already parked return to the inbox at most once each; the next park on that key, made with the
operating mode as its holder, holds the key again in the same statement (`wh_lock_park_inbox_message`), so the message
waits as before. The next reconciliation also re-opens any holding a held capability has lost.
{verified: LockSqlTests.AForcedReleaseWhileTheCapabilityHolds_ReturnsAMessageOnce_AndItsNextParkHoldsTheKeyAgainAsync, OperatingModeLocksTests.Reconcile_ReleasesWhatNoLongerHolds_KeepsWhatDoes_OpensWhatANewHoldNeeds_AndRedispatchesAsync}

**Why refuse rather than release.** While the capability resolves to `Hold`, releasing its holding would return the
parked messages only for each to be held and parked again: work for nothing, and an operator who believes the messages
were let go. The mode is what decides the hold, so the mode is what has to change; the error says so.

**Why the park re-holds the key itself.** A guard in one API cannot stop every way a row can be deleted. Making the park
hold the key when nobody does closes the loop at the one place every held message passes, whatever released it.

The tables (`wh_locks`, `wh_lock_holdings`, `wh_lock_waiters`, `wh_lock_history`) are created by migration 871 and
registered by the Postgres drivers. The operating mode is their first user; the migration's reverse returns every parked
message to the inbox before the tables go.
{verified: LockSqlTests.TheReverse_ReturnsEveryParkedMessageToTheInbox_BeforeTheLockTablesGoAsync}

## AddExternalEffect&lt;T&gt; {#add-external-effect}

For an SDK client behind an interface, one registration routes every call through the gate:

```csharp{title="Gate every call on a client interface" description="A generated decorator wraps the interface so each call goes through the external-effect gate" category="Configuration" difficulty="BEGINNER" tags=["OperatingMode","DependencyInjection","Decorator"] tests=["ExternalEffectDecoratorTests.AddExternalEffect_WrapsEveryMethod_AndSuppressedCallsReturnDefaultsAsync","ExternalEffectDecoratorTests.AddExternalEffect_InNormal_CallsTheClient_WhateverHowItWasRegisteredAsync"]}
services.AddSingleton<IMailClient, SmtpMailClient>();
services.AddExternalEffect<IMailClient>("billing.email");
```

Register the service first: the decorator wraps that registration, with its lifetime. The decorator is generated at
compile time and sends each method call through the gate, with the interface and method as the ledger target
(`IMailClient.SendAsync`). Under `Suppress` a method returning `Task` or `ValueTask` completes, and a method returning
a value returns `default`; under `Hold` it throws `CapabilityHeldException`, under `Deny` `CapabilityDeniedException`. Properties and events pass straight
through, and setting an init-only property through the decorator throws `NotSupportedException` (it is set when the
instance is created). `AddExternalEffect` throws `InvalidOperationException` when the service is not registered, or
when no decorator was generated for it (the calling project does not reference Whizbang.Generators).
{verified: ExternalEffectDecoratorTests.AddExternalEffect_RefusesAnUnregisteredService_AndAServiceWithNoGeneratedDecoratorAsync, ExternalEffectDecoratorGeneratorTests.Generator_WritesOneDecoratorPerInterface_ThatCompilesAsync}

**Why generated, not a runtime proxy.** A runtime proxy needs reflection, which Whizbang does not use, so the decorator
works under Native AOT. A type the generator cannot decorate (a class, an interface generated code cannot name, or an
interface with a method that has type parameters or a `ref`, `out` or `in` parameter or return) fails the build with
[WHIZ182](../diagnostics/whiz182) rather than being left ungated.
{verified: ExternalEffectDecoratorGeneratorTests.Generator_AnUndecoratableType_IsReportedAsync}

## IExternalEffectGate {#external-effect-gate}

When the effect is one step inside a larger method, wrap the step:

```csharp{title="Run an external effect through the gate" description="Runs, or suppresses with a ledger entry and a typed result the caller records" category="Operations" difficulty="INTERMEDIATE" tags=["OperatingMode","ExternalEffects"] tests=["ExternalEffectGateTests.Gate_Suppress_ReturnsSuppressed_RecordsTheLedger_AndIncrementsTheCounterAsync","ExternalEffectGateTests.Gate_Allow_RunsTheEffectAndReturnsItsResultAsync"]}
public sealed class WelcomeService(IExternalEffectGate gate, IMailClient mail, IWelcomeLog log) {
  public async Task WelcomeAsync(NewMember member, CancellationToken cancellationToken) {
    var outcome = await gate.RunAsync(
        "billing.email",
        target: "smtp",
        effect: token => mail.SendAsync(member.Email, WelcomeTemplate.Render(member), token),
        cancellationToken);

    if (outcome.WasSuppressed) {
      await log.RecordSkippedAsync(member.Id, SkipReason.OperatingMode, cancellationToken);
      return;
    }

    await log.RecordSentAsync(member.Id, cancellationToken);
  }
}
```

`RunAsync` returns an `ExternalEffectOutcome` with the `Result` (`Ran`, `Suppressed`, `Substituted`), the `Capability`
and its `Outcome`, and the shortcuts `Ran`, `WasSuppressed` and `WasSubstituted`. `RunAsync<T>` returns
`ExternalEffectOutcome<T>`, whose `Value` is the effect's (or the substitute's) result, `default` when it was
suppressed. `Run<T>` runs a synchronous effect; a substitute is asynchronous, so under `Substitute` a synchronous effect
is suppressed.

| Outcome | What the gate does |
|---|---|
| `Allow` | Runs the effect |
| `Allowlist` | Runs it when the allowlist accepts the target; otherwise suppresses it |
| `Substitute` | Runs the registered [substitute](#substitutes); with none, suppresses it |
| `Suppress` | Does not run it; writes a dry-run ledger entry, counts it, and returns `Suppressed` |
| `Hold` | Throws `CapabilityHeldException`: an inline effect cannot wait, so a caller in a message handler fails its attempt and the message is retried |
| `Deny` | Throws `CapabilityDeniedException` |

{verified: ExternalEffectGateTests.Gate_Allowlist_RunsForAcceptedTargets_SuppressesTheRestAsync, ExternalEffectGateTests.Gate_HoldThrowsHeld_DenyThrowsDenied_AndAnUndeclaredCapabilityThrowsAsync}

The `target` is a short description for the ledger (`"smtp"`, `"payroll-api /employees"`), never an address or a
payload; for an allowlisted capability it is what the allowlist judges (a host, a domain).

**Why the gate throws for `Hold` here but parks for `[RequiresCapability]`.** Only a whole message can wait: the inbox
can put it aside and bring it back. An effect in the middle of a method has nowhere to wait, so the honest answer is an
exception the caller's retry handles.

### Substitutes {#substitutes}

A capability on `Substitute` runs the application's stand-in in place of the effect, for a load test with realistic
latency and no real partner:

```csharp{title="Register a substitute for a capability" description="Runs in place of every gated effect of the capability under Substitute" category="Configuration" difficulty="INTERMEDIATE" tags=["OperatingMode","ExternalEffects","LoadTesting"] tests=["ExternalEffectGateTests.Gate_Substitute_RunsTheSubstitute_OrSuppressesWithoutOneAsync","ExternalEffectDecoratorTests.AddExternalEffectSubstitute_RegistersASubstituteTheGateRunsAsync"]}
services.AddExternalEffectSubstitute("partners.payroll", async (target, cancellationToken) => {
  await Task.Delay(TimeSpan.FromMilliseconds(120), cancellationToken);
  return new HttpResponseMessage(HttpStatusCode.OK);
});
```

The substitute receives the effect's target and returns the result the caller gets: an `HttpResponseMessage` for an
HTTP client, a value of the effect's type for `RunAsync<T>`, or anything (ignored) for an effect with no result; a
result of another type gives the caller `default`.

## Writing a guard test {#guard-test}

The HTTP filter covers `IHttpClientFactory`. A guard test covers the rest: it builds the service's container the way
the application does and fails, naming the type, when an outbound client is registered without a gate, a mapping or a
reviewed allowlist entry. `OperatingModeGuard` ships in Whizbang.Testing.

```csharp{title="Every outbound client is gated" description="Fails naming any registered outbound client that is neither gated, mapped nor allowlisted" category="Testing" difficulty="INTERMEDIATE" tags=["OperatingMode","Testing","Gravity"] tests=["OperatingModeGuardTests.OperatingModeGuard_FailsNamingAnUngatedClient_PassesWhenGatedOrAllowlistedAsync","OperatingModeGuardTests.OperatingModeGuard_FlagsADirectHttpClient_AndAFactoryWithoutTheFilterAsync"]}
[Test]
public async Task EveryOutboundClient_IsGatedMappedOrAllowlistedAsync() {
  var services = new ServiceCollection();
  Program.ConfigureServices(services, TestConfiguration.Isolated());

  var findings = OperatingModeGuard.FindUngatedClients(services, guard => {
    guard.OutboundTypes<IMailClient>();
    guard.OutboundTypes<IIdentityClient>();
    guard.Allow<ITelemetryExporter>("own collector inside the environment");
  });

  await Assert.That(findings).IsEmpty();
}
```

It reports each declared outbound type that is neither behind `AddExternalEffect` nor allowlisted, every `HttpClient`
or `HttpMessageHandler` registered directly instead of through `IHttpClientFactory`, and an `IHttpClientFactory`
registered without the operating state's filter. `Allow` requires a reason, so the review is on record.

**Why a test and not a code review checklist.** The next integration will be added by someone who has not read this
page. A test that fails on the build puts the rule where it cannot be skipped, the same way Whizbang's own source guards
keep every claim obeying the run permit ([gravity](../../../contributors/gravity)).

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

Prefer the hooks above for an effect: they write the ledger, count it, and apply substitutes and allowlists. Reading
the state directly suits a decision that is not itself an effect, or code that records its own skip:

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

- [Modes and capabilities](modes-and-capabilities): outcomes, the default matrix, the dry-run ledger, configuration
  overrides
- [Framework behavior](framework-behavior): what Whizbang does without any of these hooks
- [Changing the mode](changing-the-mode#transition-order): the transition order participants rely on
- [Observability](observability): the counters, the parked-message gauges, health and the endpoint's response

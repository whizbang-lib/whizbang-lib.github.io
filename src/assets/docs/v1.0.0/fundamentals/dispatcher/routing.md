---
title: "Namespace-Based Routing"
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: "Core Concepts"
order: 2
description: >-
  Namespace-based routing in Whizbang determines how commands and events flow between services.
  Commands use a shared inbox topic with namespace filtering, while events publish to namespace-specific
  topics for pub/sub distribution with automatic subscription discovery. Owned-domain routing keeps a
  service's own commands local while its events still broadcast, with transport-layer echo suppression
  storing self-delivered copies settled, never processed. Absorbed namespaces keep events nothing here
  consumes yet in the local event store, so a perspective added later can rebuild from them.
tags: 'routing, namespace-routing, message-routing, inbox, topics, pub-sub, owned-domains, echo-suppression, absorbed-namespaces, excluded-event-types, opt-out'
codeReferences:
  - src/Whizbang.Core/Routing/RoutingOptions.cs
  - src/Whizbang.Core/Routing/NamespaceRoutingStrategy.cs
  - src/Whizbang.Core/Routing/SharedTopicInboxStrategy.cs
  - src/Whizbang.Core/Routing/EventSubscriptionDiscovery.cs
  - src/Whizbang.Core/Routing/RuntimeEventSubscription.cs
  - src/Whizbang.Core/Routing/MessageKindAttribute.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/Workers/TransportConsumerWorker.cs
  - src/Whizbang.Core/Dispatch/Route.cs
  - src/Whizbang.Core/Routing/NamespaceInboxStrategy.cs
  - src/Whizbang.Core/Routing/NamespaceOutboxStrategy.cs
  - src/Whizbang.Core/Routing/CommandInboxNaming.cs
  - src/Whizbang.Core/Routing/TopologyDriftState.cs
  - src/Whizbang.Core/Health/TopologyDriftHealthSource.cs
  - src/Whizbang.Transports.AzureServiceBus/IServiceBusAdminClient.cs
  - src/Whizbang.Transports.AzureServiceBus/ServiceBusInfrastructureProvisioner.cs
  - src/Whizbang.Transports.RabbitMQ/RabbitMQInfrastructureProvisioner.cs
  - src/Whizbang.Generators/Analyzers/CommandOwnershipAnalyzer.cs
  - src/Whizbang.Core/Workers/ReceiveConsumerGate.cs
  - src/Whizbang.Core/Workers/ServiceBusConsumerWorker.cs
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
  - src/Whizbang.Core/Routing/MessageDiscardPolicy.cs
  - src/Whizbang.Core/Routing/EventSubject.cs
  - src/Whizbang.Core/Routing/ExcludedEventTypePlanner.cs
  - src/Whizbang.Core/Routing/HookedTagTypes.cs
  - src/Whizbang.Core/Routing/RoutingOptionsConfigurationBinder.cs
  - src/Whizbang.Core/Routing/TransportSubscriptionBuilder.cs
  - src/Whizbang.Core/Workers/TransportPublishStrategy.cs
testReferences:
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/DispatcherOwnedDomainTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/DispatcherCoverageSweepRoutedCascadeTests.cs
  - tests/Whizbang.Core.Integration.Tests/SendReceptorShapeIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/LifecycleStageOwnedCommandSendIntegrationTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerOwnedEventDiscardTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/RoutingOptionsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/RoutingBuilderExtensionsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/InboxRoutingStrategyTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/OutboxRoutingStrategyTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/EventSubscriptionDiscoveryTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/RuntimeEventSubscriptionTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/TransportSubscriptionBuilderTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/MessageKindDetectorTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/NamespaceInboxStrategyTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/NamespaceOutboxStrategyTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/CommandInboxNamingTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/DefaultNamespaceTopologyTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/SharedInboxRetirementTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/TopologyDriftStateTests.cs
  - tests/Whizbang.Transports.AzureServiceBus.Tests/ServiceBusInfrastructureProvisionerManifestTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Tests/RabbitMQInfrastructureProvisionerManifestTests.cs
  - tests/Whizbang.Generators.Tests/Analyzers/CommandOwnershipAnalyzerTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ReceiveConsumerGateTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/MessageDiscardPolicyTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerStoresBeforeSkippingTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ServiceBusConsumerWorkerDropGateTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDispatchWorkerCompositeCommitTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/AbsorbedEventReachesEventStoreTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/EventSubjectTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/ExcludedEventTypePlannerTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/ExcludedEventTypeTagHookTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/RoutingOptionsExcludedEventTypesTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/TransportSubscriptionBuilderExcludedEventTypesTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/TransportPublishStrategyCoverageTests.cs
  - tests/Whizbang.Transports.AzureServiceBus.Tests/ServiceBusExcludedEventTypesTests.cs
lastMaintainedCommit: '62abd3a45'
---

# Namespace-Based Routing

Whizbang uses namespace-based routing to determine where messages flow. Commands and events follow distinct routing patterns optimized for their specific use cases.

## Overview {#routing-options}

Routing in Whizbang is built on two key principles:

1. **Commands → Per-Namespace Inboxes**: By default each command is published to the inbox entity of its contract namespace, `inbox.<contract-namespace>`, and the service that handles commands from that namespace subscribes to that entity. The single shared "inbox" topic, filtered by owned namespaces, is the legacy topology and is still available (see [Per-Namespace Command Inboxes](#namespace-inbox)).
2. **Events → Namespace Topics**: Events publish to namespace-specific topics. Services subscribe directly to namespaces they care about.

This separation provides:
- **Point-to-point delivery** for commands (exactly one handler)
- **Pub/sub distribution** for events (multiple subscribers)
- **Automatic subscription discovery** via source generation

## Command Flow {#inbox-routing}

Commands follow a point-to-point pattern. With the default per-namespace inboxes, the broker
entity itself carries one namespace, so no other service sees the command:

```
BFF sends CreateTenantCommand (namespace: MyApp.Users.Commands)
    ↓
BFF Outbox → Broker "inbox.myapp.users.commands" entity
    ↓
    RoutingKey: "myapp.users.commands.createtenantcommand"
    ↓
Only User Service is subscribed (it handles commands from MyApp.Users.Commands)
    ↓
User Service processes command
```

With the legacy shared inbox (`Inbox.UseSharedTopic(...)` and `Outbox.UseSharedTopic(...)`), every
command goes to the single "inbox" topic, every service subscribes to it, and each service filters by
the namespaces it owns.

### Per-Namespace Command Inboxes {#namespace-inbox}

`new RoutingOptions()`, and therefore a service that configures routing without naming a strategy,
uses `NamespaceInboxStrategy` on the inbox side and `NamespaceOutboxStrategy` on the outbox side.
{verified: RoutingOptionsTests.Inbox_DefaultStrategy_IsPerNamespaceInboxesAsync, RoutingOptionsTests.Outbox_DefaultStrategy_IsNamespaceRoutingAsync, DefaultNamespaceTopologyTests.ConfigFreeConsumer_ResolvesNamespaceStrategies_FullyFlippedAndRetiredAsync}

**Entity names.** A command's inbox entity is `inbox.` followed by its contract namespace in
lowercase, for example `inbox.myapp.users.commands`. Publisher and subscriber derive the name through
the same helper, `CommandInboxNaming.TopicFor`, so they cannot disagree on casing.
{verified: CommandInboxNamingTests.TopicFor_PrefixesAndLowercasesTheContractNamespaceAsync, CommandInboxNamingTests.TopicFor_MatchesNamespaceInboxStrategySubscriptionNamingExactlyAsync, NamespaceOutboxStrategyTests.Command_FlippedAddress_MatchesNamespaceInboxSubscriptionExactlyAsync}

**What a service subscribes to.** `NamespaceInboxStrategy` gives a service:

- one inbox per distinct contract namespace it handles commands from, taken from its receptors,
  lowercased and deduplicated, and [filtered to the command types it handles](#command-inbox-type-filter);
- its own [control inbox](#service-control-inbox), `inbox.whizbang.service.<service>`, which only it
  subscribes to;
- the system broadcast inbox, `inbox.whizbang`, which carries system commands, control-plane
  messages and minted composites (the whole `whizbang.core` namespace subtree is reserved for it and
  never gets a per-namespace inbox);
- the legacy shared "inbox" subscription, only while the shared inbox is not retired.

{verified: NamespaceInboxStrategyTests.GetSubscriptions_HandledCommandNamespaces_OnePerDistinctNamespaceAsync, NamespaceInboxStrategyTests.GetSubscriptions_DuplicateCommandNamespace_DeduplicatesAsync, NamespaceInboxStrategyTests.GetSubscriptions_MixedCaseNamespace_LowercasesTopicAsync, NamespaceInboxStrategyTests.GetSubscriptions_AlwaysIncludesSystemBroadcastInboxAsync, NamespaceInboxStrategyTests.GetSubscriptions_FrameworkReservedCommandNamespaces_NeverGetPerNamespaceInboxesAsync, DefaultNamespaceTopologyTests.ConfigFreeConsumer_SubscriptionSet_HasNoLegacyCatchAllAsync}

**What a service publishes to.** `NamespaceOutboxStrategy` sends a command to its namespace's inbox
entity, keeping the `{namespace}.{typename}` routing key. Every command namespace is routed this way
by default; `RouteCommandNamespaceToInbox(ns)` narrows that to the namespaces you name, and
`RouteNoCommandNamespacesToInbox()` sends every command back to the legacy shared inbox. Events are
routed exactly as `DomainTopicOutboxStrategy` routes them, and system commands go to
`inbox.whizbang`.
{verified: NamespaceOutboxStrategyTests.FlipSet_Defaults_EveryNamespaceFlippedWithNoExplicitEntriesAsync, NamespaceOutboxStrategyTests.Command_FlippedNamespace_RoutesToPerNamespaceInboxAsync, NamespaceOutboxStrategyTests.Command_UnflippedNamespace_ByteIdenticalToSharedTopicStrategyAsync, NamespaceOutboxStrategyTests.Event_ByteIdenticalToDomainTopicStrategy_FlippedOrNotAsync, NamespaceOutboxStrategyTests.SystemKind_RoutesToBroadcastInboxUnconditionallyAsync}

**The shared inbox is retired by default.** A service with the default options neither subscribes to
nor publishes to the shared "inbox" entity, and the transports do not provision it. To keep it
alongside the per-namespace inboxes while other services migrate, call `KeepSharedInbox()` or set
`Whizbang:Routing:RetireSharedInbox` to `false`; `RetireSharedInbox()` turns retirement back on.
Retiring the shared inbox while some command namespace still publishes to it fails at startup, since
those commands would otherwise be lost.
{verified: SharedInboxRetirementTests.RetireSharedInbox_DefaultsOn_AndBothFluentSwitchesChainAsync, DefaultNamespaceTopologyTests.ConfigFreeConsumer_Manifest_ContainsNoLegacyInboxEntityAsync, DefaultNamespaceTopologyTests.Configuration_RetireSharedInboxFalse_KeepsTheTransitionalSubscriptionAsync, SharedInboxRetirementTests.WithRouting_RetirementWithoutFullFlip_ThrowsClearStartupErrorAsync}

**Going back to the legacy topology.** Selecting `Inbox.UseSharedTopic(...)` or
`Outbox.UseSharedTopic(...)` (or a domain-topic or custom strategy) restores the pre-migration
settings: no command namespace is routed to its own inbox, and the shared inbox is kept. Explicit
`RouteAllCommandNamespacesToInbox()` or `RetireSharedInbox()` calls still win.
`Inbox.UseNamespaceInboxes(sharedInboxTopic)` reselects the default inbox strategy, optionally naming
a non-standard shared topic for the transitional subscription.
{verified: DefaultNamespaceTopologyTests.ExplicitLegacyStrategies_AreByteIdenticalToTodaysSharedTopologyAsync, DefaultNamespaceTopologyTests.ExplicitLegacyInboxAlone_ClearsFlipAndRetirementAsync, DefaultNamespaceTopologyTests.UseDomainTopics_EitherSide_ClearsFlipAndRetirementAsync, DefaultNamespaceTopologyTests.UseCustom_EitherSide_ClearsFlipAndRetirementAsync, DefaultNamespaceTopologyTests.ExplicitFlipCalls_WinOverTheLegacyStrategyClearingAsync, NamespaceInboxStrategyTests.Inbox_UseNamespaceInboxes_SetsNamespaceStrategyAsync}

#### Each subscription receives only the commands it handles {#command-inbox-type-filter}

A command inbox entity is not exclusive: every service that handles any command of a namespace
subscribes to that namespace's inbox. A service that handles two export commands of another service's
namespace therefore has a subscription on that namespace's inbox. Each subscription is filtered to the
exact command types its service handles, matched on the wire subject the publisher stamps,
`{namespace}.{typename}` in lowercase. A nested command type matches under both spellings a publisher
can stamp, `outer+inner` and `inner`. One send reaches exactly the services that handle that command,
and nothing else sent to the entity matches.
{verified: NamespaceInboxStrategyTests.GetSubscriptions_PerNamespaceInbox_FiltersToTheHandledCommandTypesAsync, NamespaceInboxStrategyTests.GetSubscriptions_ForeignNamespace_ReceivesOnlyTheCommandsThisServiceHandlesAsync, NamespaceInboxStrategyTests.GetSubscriptions_NestedCommandType_MatchesBothWireSpellingsAsync, NamespaceInboxStrategyTests.GetSubscriptions_TypeNameOutsideItsNamespace_UsesTheSimpleNameAsync}

**Why.** The filter used to match the whole namespace. A service handling one command of another
service's namespace received every command sent there, and every directed integrity message addressed
to the owner, only to discard them. On Azure Service Bus a long type list is split across several filter
rules (see [routing filters](../../messaging/transports/azure-service-bus#routing-filters)), and on
RabbitMQ the queue's old match-all `#` binding is removed once explicit patterns are bound.
{verified: AzureServiceBusProvisioningPathTests.SubscribeAsync_RoutingPatternsBeyondOneFilterLimit_SplitAcrossRulesWithinTheLimitAsync, ServiceBusInfrastructureProvisionerManifestTests.ProvisionManifest_ExistingCommandInboxSubscription_ConvergesToTheTypeFilterAsync, RabbitMQInfrastructureProvisionerManifestTests.ProvisionManifest_ExplicitPatterns_UnbindTheLegacyMatchAllBindingAsync, RabbitMQInfrastructureProvisionerManifestTests.ProvisionManifest_MatchAllSubscription_KeepsItsMatchAllBindingAsync}

A second service subscribed to a command inbox without that filter would receive the owner's commands
and might handle them twice. See [Command Ownership and Ownership Drift](#ownership-drift).

### Each Service's Own Control Inbox {#service-control-inbox}

Every service subscribes to an entity of its own, `inbox.whizbang.service.<service>`: the service name
in lowercase, with every character other than letters, digits, `.`, `-` and `_` replaced by `-`. Only
that service subscribes to it, so the subscription has no filter; the entity is the filter. It is
provisioned with the transport's usual settings, and its subscription is marked as the service's
control inbox, not as a command inbox, so the [ownership drift check](#ownership-drift) never inspects it.
{verified: CommandInboxNamingTests.ServiceControlTopicFor_IsTheServicesOwnLowercaseControlEntityAsync, CommandInboxNamingTests.ServiceControlTopicFor_ReplacesCharactersAnEntityNameCannotCarryAsync, NamespaceInboxStrategyTests.GetSubscriptions_AlwaysIncludesThisServicesOwnControlInboxAsync}

The service name is normalized by `CommandInboxNaming.NormalizeServiceName`, the same function that builds addressed
delivery's recipient property ([service names](../../messaging/addressed-delivery#service-names)), so a stamp and a
subscription rule cannot disagree about a name.
{verified: CommandInboxNamingTests.NormalizeServiceName_IsTheFormTheControlInboxAndTheRecipientPropertyShareAsync}

Directed integrity traffic addressed to the service travels here: repair and redelivery requests,
manifests, and the bundles that answer them. The service advertises this entity as its request and
reply address (see [directed integrity traffic](../../resilience/stream-integrity#directed-integrity-traffic)).
A second service that handles a command of the addressee's namespace never receives that traffic: it is
not subscribed to the addressee's control inbox, and its command inbox filter matches only command types.
{verified: NamespaceInboxStrategyTests.SecondServiceHandlingACommandInTheAddresseesNamespace_NeverReceivesItsIntegrityTrafficAsync, IntegrityControlDestinationTests.ADirectedMessage_ToTheAddresseesAdvertisedTopic_ReachesOnlyTheAddresseeAsync}

**Why its own entity.** A command inbox is not exclusive, and its type filter would drop control
traffic sent to it. A per-service entity is exclusive by construction on every transport and needs no
target property or header filter.

**Services on an earlier version.** Senders always answer on the address the receiver advertised, so a
service that still advertises a command inbox or the shared broadcast inbox keeps receiving there. Once
it upgrades, it advertises its control inbox on its next checkpoint. Until peers see that checkpoint,
traffic they send to its old command inbox matches no subscription and is dropped; integrity messages
expire and are regenerated on the next cycle, so the cost is one cycle's delay.


### How Command Filtering Works {#own-namespace-of}

When a service starts, it declares which command namespaces it owns. Ownership drives
[owned-domain routing](#owned-domain-routing) under every topology, and under the legacy shared
inbox it also decides which commands the service receives:

```csharp{title="How Command Filtering Works" description="When a service starts, it declares which command namespaces it owns:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Command", "Filtering"] tests=["RoutingOptionsTests.OwnDomains_WithMultipleDomains_AddsAllDomainsAsync", "RoutingOptionsTests.OwnDomains_WithSingleDomain_AddsDomainAsync"]}
services.Configure<RoutingOptions>(opts => {
  opts.OwnDomains("myapp.users.commands");
  opts.OwnDomains("myapp.inventory.commands");
});
```

Under the legacy shared inbox, the `SharedTopicInboxStrategy` builds routing patterns from these namespaces:

```csharp{title="How Command Filtering Works (2)" description="The SharedTopicInboxStrategy builds routing patterns from these namespaces:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Command", "Filtering"] unverified="generated routing-pattern output (illustrative)"}
// Generated routing patterns:
// - "whizbang.core.commands.system.#"  (always included)
// - "myapp.users.commands.#"
// - "myapp.inventory.commands.#"
```

**Note**: All services automatically subscribe to system commands (`whizbang.core.commands.system.#`) for framework-level operations.

### Sending a Command the Service Owns {#owned-domain-routing}

A command in one of the service's owned namespaces is handled in-process. `SendAsync` and `SendManyAsync` invoke the local receptor directly, whatever its shape: async or sync, with or without a result. The command never goes to the outbox, so it does not take a round trip through the broker to reach its own service.

If no local receptor exists for an owned command, `SendAsync` throws `ReceptorNotFoundException`, on every overload, with or without `DispatchOptions`. The owning service is expected to handle its own commands, so a missing receptor is a wiring error and is reported to the caller rather than returned as an `Accepted` receipt for a command nobody will process.

```csharp{title="Sending an Owned Command" description="An owned command runs its local receptor in-process, and fails loudly when there is none" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Command", "Owned Domains"] tests=["DispatcherCoverageSweepRoutedCascadeTests.SendAsync_VoidReceptor_InvokesLocally_AndSendsOnUnlessOwnedAsync", "DispatcherCoverageSweepRoutedCascadeTests.SendAsync_OwnedChildNamespaceCommand_NoReceptor_ThrowsReceptorNotFoundAsync", "DispatcherOwnedDomainTests.SendAsync_OwnedCommand_NoLocalReceptor_ThrowsAndSkipsOutboxAsync", "SendReceptorShapeIntegrationTests.SendAsync_OwnedVoidReceptor_RunsOnceInProcessAsync", "LifecycleStageOwnedCommandSendIntegrationTests.ReceptorAtStage_SendsOwnedVoidCommand_HandledOnceAndNeverInTheOutboxAsync"]}
services.Configure<RoutingOptions>(opts => opts.OwnDomains("myapp.users.commands"));

// A void receptor in the owning service
public class CreateUserHandler : IReceptor<CreateUserCommand> {
  public ValueTask HandleAsync(CreateUserCommand command, CancellationToken ct = default) { /* ... */ }
}

// Invokes CreateUserHandler in-process and returns a Delivered receipt.
// Without a local receptor for CreateUserCommand, this throws ReceptorNotFoundException.
await dispatcher.SendAsync(new CreateUserCommand(...));
```

A command outside the owned namespaces goes to the outbox for the owning service to receive. When this service also has a local receptor for it, the receptor runs here first and the outbox copy is marked as handled here, so this service does not run it again (#1396). The full set of cases is the [dispatch policy decision table](dispatch-policy.md#decision-table).

`SendManyAsync` follows the same rule for each message in the batch. An owned command it handles locally is not also published, since its only subscriber is the service that just handled it. An owned command with no local receptor throws `ReceptorNotFoundException`, and the whole batch is checked before any message in it runs.

A receptor marked `[FireAt(...)]` is a lifecycle hook, not the command's handler. A send never runs it in place of the handler: a command whose only receptor in this service is a hook (for example, one that observes the command leaving through the outbox) is routed to its owner as usual, and the hook fires at its declared stage.

### Wildcard Namespaces

Support pattern matching for flexible ownership:

```csharp{title="Wildcard Namespaces" description="Support pattern matching for flexible ownership:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Wildcard", "Namespaces"] tests=["InboxRoutingStrategyTests.SharedTopicInboxStrategy_GetSubscription_WildcardNamespace_ConvertsToHashPatternAsync"]}
// Own all commands under myapp.orders
opts.OwnDomains("myapp.orders.*");
// Converts to pattern: "myapp.orders.#"
```

## Event Flow {#outbox-routing}

Events follow a pub/sub pattern with namespace-based topics:

```
User Service publishes TenantCreatedEvent (namespace: MyApp.Users.Events)
    ↓
User Service Outbox → Broker topic "myapp.users.events"
    ↓
    RoutingKey: "tenantcreatedevent"
    ↓
Services subscribed to "myapp.users.events":
    - BFF → RECEIVES
    - Workflow Service → RECEIVES
    - Notifications Service → RECEIVES
```

### Automatic Event Subscription Discovery {#event-subscription-discovery}

Event subscriptions are **automatically discovered** from your code via source generation:

1. **Perspectives**: Events your service projects
2. **Receptors**: Events your service handles

```csharp{title="Automatic Event Subscription Discovery" description="Automatic Event Subscription Discovery" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Automatic", "Event"] unverified="conceptual perspective/receptor auto-subscription illustration (user-domain types)"}
// This perspective automatically subscribes to "myapp.orders.events"
public class OrderSummaryPerspective : IPerspectiveFor<OrderSummary, OrderCreatedEvent> {
  // OrderCreatedEvent is in namespace MyApp.Orders.Events
  public OrderSummary Apply(OrderSummary currentData, OrderCreatedEvent eventData) => /* ... */;
}

// This receptor automatically subscribes to "myapp.payments.events"
public class PaymentReceptor : IReceptor<PaymentCompletedEvent> {
  // PaymentCompletedEvent is in namespace MyApp.Payments.Events
}
```

The `EventNamespaceRegistryGenerator` source generator extracts these namespaces at compile time. It emits an `IEventNamespaceSource` per assembly and registers it with the static `EventNamespaceRegistry` {#event-namespace-registry}:

```csharp{title="Automatic Event Subscription Discovery -" description="The EventNamespaceRegistryGenerator source generator extracts these namespaces at compile time." category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Automatic", "Event"] unverified="generated-code example (source generator output)"}
// Generated code (example)
internal sealed class EventNamespaceSource : IEventNamespaceSource {
  public IReadOnlySet<string> GetPerspectiveEventNamespaces() =>
    new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
      "myapp.orders.events"
    };

  public IReadOnlySet<string> GetReceptorEventNamespaces() =>
    new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
      "myapp.payments.events"
    };
}
```

### Runtime Event Subscriptions {#runtime-event-subscriptions}

{verified: RuntimeEventSubscriptionTests.DiscoverEventNamespaces_RuntimeSubscription_SubscribesToTheEventsTopicAsync, RuntimeEventSubscriptionTests.DiscoverEventNamespaces_RuntimeSubscription_UsesTheTopicThePublisherSendsToAsync, RuntimeEventSubscriptionTests.DiscoverEventNamespaces_RuntimeAndCompileTimeConsumersOfOneTopic_SubscribeOnceAsync, RuntimeEventSubscriptionTests.DiscoverEventNamespaces_RuntimeSubscriptionOnAnOwnedNamespace_IsLeftOutLikeACompileTimeOneAsync, RuntimeEventSubscriptionTests.WithRouting_ResolvedDiscovery_IncludesRuntimeSubscriptionsRegisteredInAnyOrderAsync}

Auto-discovery only sees receptors the source generator finds. A receptor registered at startup
through `IReceptorRegistry.Register` — usually one a library adds on the host's behalf, such as the
saga watchdog's [tick router](../sagas/completion-orchestration#hand-written-sagas) — is invisible to
it, so without a declaration the host listens for an event on a topic it never subscribes to. Declare
the event instead:

```csharp{title="Declaring an event consumed by a startup-registered receptor" description="Subscribes the host to an event's topic when the only receptor for it is registered at startup" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Subscriptions", "Event"] tests=["RuntimeEventSubscriptionTests.AddRuntimeEventSubscription_CalledTwiceForOneEvent_RegistersItOnceAsync", "RuntimeEventSubscriptionTests.WithRouting_ResolvedDiscovery_IncludesRuntimeSubscriptionsRegisteredInAnyOrderAsync"]}
services.AddRuntimeEventSubscription<ReminderDueEvent>();
```

`EventSubscriptionDiscovery` adds the event's topic — the one its publisher sends it to, the lowercase
namespace — to the auto-discovered set, before owned domains are subtracted. The event is therefore
subscribed exactly as it would be for a generated receptor: once per topic, however many receptors of
either kind consume it. The declaration is idempotent and independent of where `WithRouting` is
called.

### Runtime Command Subscriptions {#runtime-command-subscriptions}

{verified: RuntimeCommandSubscriptionTests.WithRuntimeCommands_AddsEachDeclaredCommandAsAHandledCommand_OnceAsync, RuntimeCommandSubscriptionTests.AddRuntimeCommandSubscription_CalledTwiceForOneCommand_RegistersItOnceAsync, RuntimeCommandSubscriptionTests.BuildInboxDestinations_RuntimeCommand_IsInTheHandledMessagesTheStrategyReadsAsync}

The command-twin of a runtime event subscription. A host's inbox subscriptions are derived from the commands its
generated receptors handle. A command handled only by a receptor registered at startup, such as the saga framework's
[cancel router](../sagas/closing-the-books#canceling-from-another-service), is invisible to that enumeration: the
command is routed to its namespace's inbox and nothing on the handling host receives it. Declare it:

```csharp{title="Declaring a command handled by a startup-registered receptor" description="Subscribes the host's inbox to a command when the only receptor for it is registered at startup" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Subscriptions", "Command"] tests=["RuntimeCommandSubscriptionTests.AddRuntimeCommandSubscription_CalledTwiceForOneCommand_RegistersItOnceAsync", "RuntimeCommandSubscriptionTests.BuildInboxDestinations_RuntimeCommand_IsInTheHandledMessagesTheStrategyReadsAsync"]}
services.AddRuntimeCommandSubscription<CancelReminder>();
```

Each declared command joins the handled-message enumeration the inbox strategy and the topology manifest read, as a
command a generated receptor handles would, so it is subscribed exactly as that command is; one a generated receptor
already handles is not added twice. The declaration is idempotent.

A command's destination is derived from its type, so one command type declared by several hosts reaches every one of
them: a handler that serves only some instances (the saga cancel router serves only the sagas its host owns) must drop
the rest without refusing them. Routing a command to one owner by a value it carries is tracked as
[#2740](https://github.com/whizbang-lib/whizbang/issues/2740).

### Manual Event Subscriptions {#subscribe-to-namespace-of}

Override or supplement auto-discovery with manual subscriptions:

```csharp{title="Manual Event Subscriptions" description="Override or supplement auto-discovery with manual subscriptions:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Manual", "Event"] tests=["RoutingOptionsTests.SubscribeTo_WithMultipleNamespaces_AddsAllNamespacesAsync", "RoutingOptionsTests.SubscribeTo_WithSingleNamespace_AddsNamespaceAsync"]}
services.Configure<RoutingOptions>(opts => {
  // Explicitly subscribe to additional event namespaces
  opts.SubscribeTo("myapp.notifications.events");
  opts.SubscribeTo("myapp.audit.events");
});
```

:::note
A manual subscription to a namespace this service also **owns** is refused at startup, because
discovery would otherwise discard it silently. See
[Owned and subscribed namespaces](#owned-and-subscribed) for the rule and the two remedies.
:::

### Excluded event types {#excluded-event-types}

An event subscription delivers every event published to its topic. That stays the default: an event the
service does not consume is discarded at the receive boundary and recorded (see
[skipped messages](../../messaging/transports/transport-consumer#skipped-messages)), so nothing is lost
silently and nothing has to be declared. When a topic carries high-volume event types a service never
wants, it can name them in an **opt-out list**, and only those types are excluded at the broker. Every
other event on the topic, including types added to the topic later, is still delivered.

```csharp{title="Opt out of event types at the broker" description="Names event types this service does not want; they are excluded on the subscription of the topic each one is published to, while every other event on the topic is still delivered." category="Architecture" difficulty="INTERMEDIATE" tags=["Dispatcher", "Routing", "Excluded Event Types", "Subscriptions"] tests=["RoutingOptionsExcludedEventTypesTests.ExcludeEventType_Generic_RecordsTheWireFormAsync", "RoutingOptionsExcludedEventTypesTests.ExcludeEventType_NestedType_RecordsTheWireFormAsync", "RoutingOptionsExcludedEventTypesTests.ExcludeEventTypes_Names_StripVersionAndSkipBlankAsync", "RoutingOptionsExcludedEventTypesTests.ExcludeEventTypes_ReturnsTheSameOptionsForChainingAsync"]}
.WithRouting(routing => {
  routing
    .ExcludeEventType<InventoryLevelSampledEvent>()             // by type
    .ExcludeEventType(typeof(PriceTickEvent))                   // by Type
    .ExcludeEventTypes("MyApp.Telemetry.Events.HeartbeatEvent"); // by name (wire or CLR form)
})
```

| API | Accepts | Verified |
|-----|---------|----------|
| `ExcludeEventType<TEvent>()` | An `IEvent` type | {verified: RoutingOptionsExcludedEventTypesTests.ExcludeEventType_Generic_RecordsTheWireFormAsync} |
| `ExcludeEventType(Type)` | A `Type`, including a nested type; `null` throws | {verified: RoutingOptionsExcludedEventTypesTests.ExcludeEventType_NestedType_RecordsTheWireFormAsync, RoutingOptionsExcludedEventTypesTests.ExcludeEventType_NullType_ThrowsAsync} |
| `ExcludeEventTypes(params string[])` | Names in the wire form (`"MyApp.Events.Noisy, MyApp"`) or the CLR form (`"MyApp.Events.Outer+Noisy"`); version details are stripped and blank entries skipped | {verified: RoutingOptionsExcludedEventTypesTests.ExcludeEventTypes_Names_StripVersionAndSkipBlankAsync, RoutingOptionsExcludedEventTypesTests.ExcludeEventTypes_NullArray_ThrowsAsync} |
| `ExcludedEventTypes` | The merged list, empty by default | {verified: RoutingOptionsExcludedEventTypesTests.ExcludedEventTypes_ByDefault_IsEmptyAsync} |

#### Configuration {#excluded-event-types-configuration}
{verified: RoutingOptionsExcludedEventTypesTests.WithRouting_ConfigurationList_IsMergedWithTheCodeListAsync, RoutingOptionsExcludedEventTypesTests.WithRouting_ConfigurationSectionWithoutTheList_LeavesTheCodeListAsync}

The same list can be set with the configuration key `Whizbang:Routing:ExcludedEventTypes`, a string array
in either name form, read when `.WithRouting(…)` is called. It is **merged** with the code list: a type
named in either is excluded. A routing section without the key leaves the code list as it is.

```json{title="Excluded event types in appsettings.json" description="The opt-out list bound from configuration; merged with the types named in code."}
{
  "Whizbang": {
    "Routing": {
      "ExcludedEventTypes": [
        "MyApp.Inventory.Events.InventoryLevelSampledEvent, MyApp.Contracts",
        "MyApp.Telemetry.Events.HeartbeatEvent"
      ]
    }
  }
}
```

As environment variables: `Whizbang__Routing__ExcludedEventTypes__0`, `Whizbang__Routing__ExcludedEventTypes__1`, and so on.
See the [configuration reference](../../operations/configuration/configuration-reference#routing).

#### The subject an event is filtered on {#excluded-event-types-subject}
{verified: EventSubjectTests.For_WireForm_IsTheLowercasedClrFormAsync, EventSubjectTests.For_VersionedForm_DropsTheAssemblyDetailsAsync, EventSubjectTests.For_ClrForm_IsLowercasedAsync, EventSubjectTests.For_Type_IsTheSubjectOfItsWireFormAsync, TransportPublishStrategyCoverageTests.ResolveEntityDestination_EventRow_IsPublishedUnderItsEventSubjectAsync}

The broker filters on the message subject (Azure Service Bus `Subject`, `sys.Label` in a SQL filter). A
publisher stamps every event with its **full CLR name, lowercased**, without the assembly:
`MyApp.Events.Outer+OrderPlaced, MyApp` is published as `myapp.events.outer+orderplaced`. One rendering,
`EventSubject.For(string)` or `EventSubject.For(Type)`, produces it for both the publish path and the
exclusion rule, so the two cannot disagree on a nested or renamed type.

#### Which subscription a type is excluded on {#excluded-event-types-per-topic}
{verified: ExcludedEventTypePlannerTests.Plan_ExcludedTypes_LandOnlyOnTheTopicTheyArePublishedTo_OrderedAndDistinctAsync, ExcludedEventTypePlannerTests.Plan_NothingExcluded_EveryTopicExcludesNothingAndNothingIsLoggedAsync, TransportSubscriptionBuilderExcludedEventTypesTests.BuildEventDestinations_ExcludedType_IsOnlyOnItsOwnTopicAsync, TransportSubscriptionBuilderExcludedEventTypesTests.BuildEventDestinations_NothingExcluded_EveryDestinationCarriesAnEmptyListAsync, TransportSubscriptionBuilderExcludedEventTypesTests.AddTransportConsumer_ExcludedType_LandsOnTheConsumerDestinationAsync}

An event is published to the topic named by its namespace, lowercased, so each excluded type lands only
on the rule of that one topic's subscription. Each event destination the
[transport subscription builder](#transport-subscription-builder) produces carries its own excluded
subjects, ordered and distinct, under the metadata key
`TransportSubscriptionBuilder.ExcludedEventSubjectsMetadataKey` (`ExcludedEventSubjects`). A destination
that excludes nothing carries an empty list, which tells the transport to deliver every event on the
topic, so a subscription converges back when a type leaves the list.

#### Startup checks {#excluded-event-types-startup-checks}

The list is checked every time event destinations are built, so a bad list fails the service before it
subscribes to anything.

| Condition | Result | Verified |
|-----------|--------|----------|
| An excluded type is one this service consumes: a compile-time receptor or perspective, a tag consumer, a receptor registered at startup, a type carrying a tag this host has a [tag hook](../messages/message-tags#configuration) for (wherever the tag was declared), or any type the receive boundary would keep | **Startup fails**, naming the type. An excluded type is never delivered, so a consumed one would silently stop arriving | {verified: ExcludedEventTypeTagHookTests.Plan_ExcludedTypeCarriesATagThisHostHooks_FailsStartupAsync, ExcludedEventTypeTagHookTests.AddTransportConsumer_HookRegisteredInCoreOptions_ExcludingTheTaggedType_FailsAsync, ExcludedEventTypeTagHookTests.Plan_ExcludedTypeCarriesATagNoHookHereActsOn_IsExcludedAsync, ExcludedEventTypePlannerTests.Plan_ExcludedTypeConsumedByACompileTimeConsumer_FailsStartupAsync, ExcludedEventTypePlannerTests.Plan_ExcludedTypeConsumedByARuntimeSubscription_FailsStartupAsync, ExcludedEventTypePlannerTests.Plan_ExcludedTypeTheReceiveBoundaryKeeps_FailsStartupAsync, TransportSubscriptionBuilderExcludedEventTypesTests.BuildDestinations_ExcludedTypeThisServiceConsumes_FailsAsync, TransportSubscriptionBuilderExcludedEventTypesTests.AddTransportConsumer_ExcludedTypeThisServiceConsumes_FailsWhenTheConsumerOptionsResolveAsync} |
| An excluded type is in an [absorbed namespace](#absorbed-namespaces) | **Allowed, with a startup Warning** naming the type and the namespace, but **not applied at the broker**: an absorbed namespace stores every event on it, so the type is still delivered and stored. The subscription receives every event and is reported with the reason `AbsorbedNamespace` on a transport that excludes at the broker (Azure Service Bus), or `TransportHasNoBrokerExclusion` on one that never does (RabbitMQ) ([broker filtering](../../messaging/transports/transport-consumer#broker-filtering-fallback)) | {verified: ExcludedEventTypePlannerTests.Plan_ExcludedTypeOnAnAbsorbedNamespace_IsAllowedWithAWarningAsync, BrokerFilteringTests.BuildEventDestinations_AbsorbedTopicOnATransportThatExcludes_IsAbsorbedNamespaceAsync, BrokerFilteringTests.BuildEventDestinations_AbsorbedTopicOnATransportWithoutBrokerExclusion_IsReportedAsSuchAsync} |
| Several types break the rules above | One failure names **every** offending type, so one fix covers them all | {verified: ExcludedEventTypePlannerTests.Plan_SeveralViolations_AreAllNamedInOneFailureAsync} |
| An excluded type is not a message type the application declares | **Warning** (check for a typo). It is still excluded, in case a peer publishes it. Skipped when no message catalog is available | {verified: ExcludedEventTypePlannerTests.Plan_ExcludedTypeUnknownToTheApplication_IsAWarningAndStillExcludedAsync, ExcludedEventTypePlannerTests.Plan_NoCatalogAvailable_DoesNotWarnUnknownAsync, ExcludedEventTypePlannerTests.Plan_NullCatalog_DoesNotWarnUnknownAsync} |
| An excluded type is published to a topic this service does not subscribe to, or its name has no namespace | **Warning**. It is never delivered here anyway, so it is excluded nowhere | {verified: ExcludedEventTypePlannerTests.Plan_ExcludedTypeOnATopicThisServiceDoesNotSubscribeTo_IsAWarningAndExcludedNowhereAsync, ExcludedEventTypePlannerTests.Plan_NameWithoutNamespace_IsAWarningAndExcludedNowhereAsync} |
| The list is valid | **Information** log per subscription naming the subjects it excludes; nothing is logged when the list is empty | {verified: ExcludedEventTypePlannerTests.Plan_ExcludedTypes_LandOnlyOnTheTopicTheyArePublishedTo_OrderedAndDistinctAsync, ExcludedEventTypePlannerTests.Plan_NothingExcluded_EveryTopicExcludesNothingAndNothingIsLoggedAsync} |

The consumed check compares subjects, the broker's own comparison, so a type that differs from a
consumed one only by assembly or version is still caught.

#### Transport support {#excluded-event-types-transports}

Whether the broker applies the list is decided per event subscription at startup by the transport's
[broker filtering mode](../../messaging/transports/transport-consumer#broker-filtering)
(`Whizbang:Transports:<transport>:BrokerFiltering:Mode`, default `Exclude`). A subscription whose
exclusion the transport cannot apply receives every event instead, and the fallback is reported by the
`whizbang_broker_filtering` health check, the `whizbang.transport.exclusion_not_applied` counter and a log
line, or fails startup when that transport's `Whizbang:Transports:<transport>:BrokerFiltering:FailStartupWhenExclusionCannotApply` is `true`. Each transport reads only its own section.

- **Azure Service Bus** excludes the types with one SQL rule per event subscription. The rule form, how
  it is reconciled across instances, the 1,024-character filter limit and its fallback, and rollout
  behavior are on the
  [Azure Service Bus page](../../messaging/transports/azure-service-bus#excluded-event-types).
- **RabbitMQ** has no broker-side exclusion. Its event queues bind `#`, so an excluded event still arrives
  and is discarded at the receive boundary like any other event the service does not consume; the health
  check lists it as Healthy. The startup checks still run. See the
  [RabbitMQ page](../../messaging/transports/rabbitmq#excluded-event-types).

#### Design choices {#excluded-event-types-design-choices}

| Choice | Reason | Verified |
|--------|--------|----------|
| Event subscriptions keep `$Default` (deliver everything); a service may only name types to **exclude**, never a list of types to receive. | Stability and guaranteed delivery. A filter generated from the consumed set would have to be complete forever: a type missing from it (a runtime receptor, a new handler, a type a generator did not see) is dropped silently at the broker, before the service can record it. With an opt-out list the failure mode is the reverse: a type left off the list is delivered and discarded, which costs a little traffic and is recorded. A subscription that excludes nothing is never touched. | {verified: ExcludedEventTypePlannerTests.Plan_ExcludedTypeConsumedByACompileTimeConsumer_FailsStartupAsync, ServiceBusExcludedEventTypesTests.Apply_NothingExcluded_NeverExcluded_TouchesNothingAsync} |
| Excluding a type the service consumes fails startup instead of being ignored. | The list is the one place a consumed type could be dropped at the broker, so the contradiction is refused where it is made, using the same consumer data as the receive boundary. | {verified: ExcludedEventTypePlannerTests.Plan_ExcludedTypeConsumedByACompileTimeConsumer_FailsStartupAsync, ExcludedEventTypePlannerTests.Plan_ExcludedTypeTheReceiveBoundaryKeeps_FailsStartupAsync} |

## System Commands {#system-commands}

All services automatically subscribe to system commands (`whizbang.core.commands.system.#`) for framework-level operations. These include commands for pausing/resuming processing, rebuilding perspectives, clearing caches, and collecting diagnostics.

A system command is any type in the `Whizbang.Core.Commands.System` namespace, and `SendAsync` always broadcasts it. Unlike an ordinary command, a local handler does not keep it in-process:

- When the sending service has a handler, generated or [runtime-registered](#runtime-registered-receptors), the send runs it in-process before it returns, then writes the command to the outbox. The outbox copy is flagged as locally dispatched (`DispatchModes.LocalDispatch`), so the sender's PreOutbox stage does not run that handler again.
- When the sending service has no handler, the command goes to the outbox unflagged, and a receptor the sender registered at PreOutbox runs there.
- Every other service handles the command at PostInbox. The sender's own copy coming back through the transport is skipped, because PostInbox ignores messages from the same service.

Each service, the sender included, handles a system command exactly once. `SendManyAsync` behaves the same, and `LocalSendManyAsync` never broadcasts.

For the full list of system commands with signatures, parameters, and usage examples, see [Lifecycle Management](../lifecycle/lifecycle.md).

### Sending System Commands

```csharp{title="Sending System Commands" description="Sending System Commands" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Sending", "System"] unverified="system-command dispatch; verified in Lifecycle docs"}
// Rebuild a specific perspective across all services
await dispatcher.SendAsync(new RebuildPerspectiveCommand(
    PerspectiveNames: ["OrderSummary"]));

// Cancel an in-progress rebuild
await dispatcher.SendAsync(new CancelPerspectiveRebuildCommand("OrderSummary"));

// Clear all caches
await dispatcher.SendAsync(new ClearCacheCommand());

// Pause processing for 5 minutes
await dispatcher.SendAsync(new PauseProcessingCommand(
    DurationSeconds: 300,
    Reason: "Scheduled maintenance"
));
```

## Runtime-Registered Receptors {#runtime-registered-receptors}

The source generator only sees the consuming assembly's own code, so the framework registers receptors for its own message types (perspective rebuilds, redelivery requests, scheduled stream closes, integrity checks, multi-stream command intake) into `IReceptorRegistry` at startup. A runtime registration at `LifecycleStage.LocalImmediateInline` is the message's local handler, exactly like a generated receptor without `[FireAt]`; one at `LifecycleStage.LocalImmediateDetached` is a hook that starts in the background after the handler. It answers `SendAsync`, `SendManyAsync`, `LocalSendManyAsync` and every `LocalInvokeAsync` overload, including the typed ones, where its return value is the result.

The dispatcher consults runtime registrations only after every generated lookup misses, so a generated receptor always wins. Framework receptors are also registered at `PreOutboxInline`, for outbox rows nothing dispatched locally, and at `PostInboxInline`, for copies arriving from other services. A runtime receptor that already ran during local dispatch is skipped at PreOutbox on the flagged outbox copy. See [When Each Stage Fires](../lifecycle/lifecycle-stages.md#when-each-stage-fires).

:::updated
Earlier releases consulted only the generated lookups on the local paths. A command whose only handler was registered at runtime was never handled in-process: `LocalInvokeAsync` threw `ReceptorNotFoundException`, an owned command's `SendAsync` threw, and an unowned one went to the outbox.
:::

## Configuration

### Fluent Configuration with WithRouting {#with-routing}

The recommended approach uses the fluent `WithRouting()` extension method:

```csharp{title="Fluent Configuration with WithRouting" description="The recommended approach uses the fluent WithRouting() extension method:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Fluent", "Configuration"] tests=["RoutingBuilderExtensionsTests.WithRouting_ConfiguresOwnDomainsCorrectlyAsync", "RoutingBuilderExtensionsTests.WithRouting_ConfiguresSubscribeToCorrectlyAsync", "RoutingBuilderExtensionsTests.WithRouting_ConfiguresSharedTopicInboxAsync"]}
services.AddWhizbang()
    .WithRouting(routing => {
        routing
            .OwnDomains("myapp.users.commands")
            .SubscribeTo("myapp.notifications.events")
            .Inbox.UseSharedTopic("inbox");
    })
    .WithEFCore<MyDbContext>()
    .WithDriver.Postgres
    .AddTransportConsumer();  // Auto-generates subscriptions!
```

This approach:
- **Chains with other Whizbang configuration** - Integrates with EF Core, drivers, and transport setup
- **Auto-generates subscriptions** - When paired with `AddTransportConsumer()`, subscriptions are created automatically
- **Type-safe** - All configuration is compile-time verified

### Complete Example

```csharp{title="Complete Example" description="Complete Example" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Complete", "Example"] tests=["RoutingBuilderExtensionsTests.WithRouting_ConfiguresOwnDomainsCorrectlyAsync", "RoutingBuilderExtensionsTests.WithRouting_ConfiguresSubscribeToCorrectlyAsync", "RoutingBuilderExtensionsTests.WithRouting_ConfiguresSharedTopicInboxAsync"]}
// User Service - handles user commands, subscribes to order events
services.AddWhizbang()
    .WithRouting(routing => {
        // Commands this service handles
        routing.OwnDomains("myapp.users.commands");

        // Events are auto-discovered from perspectives/receptors
        // Manual override (adds to auto-discovered):
        routing.SubscribeTo("myapp.notifications.events");

        // Inbox strategy
        routing.Inbox.UseSharedTopic("inbox");
    })
    .AddTransportConsumer();

// BFF Service - sends commands, receives events
services.AddWhizbang()
    .WithRouting(routing => {
        // No OwnDomains (BFF doesn't handle commands directly)
        // Events auto-discovered from its receptors/perspectives
        routing.Inbox.UseSharedTopic("inbox");
    })
    .AddTransportConsumer();
```

### Legacy Configuration

For backwards compatibility, you can still configure routing options directly:

```csharp{title="Legacy Configuration" description="For backwards compatibility, you can still configure routing options directly:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Legacy", "Configuration"] tests=["RoutingOptionsTests.OwnDomains_WithSingleDomain_AddsDomainAsync", "RoutingOptionsTests.SubscribeTo_WithSingleNamespace_AddsNamespaceAsync"]}
services.Configure<RoutingOptions>(opts => {
  opts.OwnDomains("myapp.users.commands");
  opts.SubscribeTo("myapp.notifications.events");
});
```

### Strongly-Typed Configuration

Use the generic overloads for compile-time safety and refactor-friendly configuration:

```csharp{title="Strongly-Typed Configuration" description="Use the generic overloads for compile-time safety and refactor-friendly configuration:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Strongly-Typed", "Configuration"] tests=["RoutingOptionsTests.OwnNamespaceOf_WithMultipleTypes_AddsAllNamespacesAsync", "RoutingOptionsTests.SubscribeToNamespaceOf_WithMultipleTypes_AddsAllNamespacesAsync", "RoutingOptionsTests.SubscribeToNamespaceOf_CanMixWithOwnNamespaceOfAsync"]}
services.Configure<RoutingOptions>(opts => {
  // Strongly-typed: extracts namespace from the type
  opts.OwnNamespaceOf<CreateUserCommand>()      // "myapp.users.commands"
      .OwnNamespaceOf<UpdateInventoryCommand>() // "myapp.inventory.commands"
      .SubscribeToNamespaceOf<OrderCreatedEvent>()   // "myapp.orders.events"
      .SubscribeToNamespaceOf<PaymentCompletedEvent>(); // "myapp.payments.events"

  // Can mix with string-based for wildcards
  opts.OwnDomains("myapp.legacy.*");
});
```

**Benefits:**
- **Compile-time safety** - Invalid types won't compile
- **Refactor-friendly** - Rename/move types automatically updates references
- **IDE navigation** - Ctrl+click to go to type definition
- **No magic strings** - For known namespaces

### Inbox Strategies {#inbox-subscription}

Three inbox routing strategies are available:

#### NamespaceInboxStrategy (Default)

One inbox entity per handled command namespace, plus the system broadcast inbox; see
[Per-Namespace Command Inboxes](#namespace-inbox). Selected by `new RoutingOptions()`; call
`UseNamespaceInboxes` only to reselect it after a legacy call or to name a non-standard transitional
shared topic:

```csharp{title="NamespaceInboxStrategy (Default)" description="Reselects the default per-namespace command inboxes." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "NamespaceInboxStrategy", "Default"] tests=["NamespaceInboxStrategyTests.Inbox_UseNamespaceInboxes_SetsNamespaceStrategyAsync", "RoutingOptionsTests.Inbox_DefaultStrategy_IsPerNamespaceInboxesAsync"]}
services.Configure<RoutingOptions>(opts => {
  opts.Inbox.UseNamespaceInboxes();  // Default strategy
});
```

#### SharedTopicInboxStrategy (Legacy) {#shared-topic-inbox}

All commands go to a single "inbox" topic with namespace-based filtering. Selecting it restores the
legacy topology (see [Per-Namespace Command Inboxes](#namespace-inbox)):

```csharp{title="SharedTopicInboxStrategy (Legacy)" description="All commands go to a single 'inbox' topic with namespace-based filtering:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "SharedTopicInboxStrategy", "Legacy"] tests=["RoutingOptionsTests.Inbox_UseSharedTopic_SetsSharedTopicStrategyAsync", "RoutingOptionsTests.Inbox_UseSharedTopic_DefaultTopic_IsInboxMatchingStrategyDefaultAsync"]}
services.Configure<RoutingOptions>(opts => {
  opts.Inbox.UseSharedTopic("inbox");  // No-arg default topic is also "inbox"
});
```

#### DomainTopicInboxStrategy {#domain-topic-inbox}

Each domain gets its own inbox topic:

```csharp{title="DomainTopicInboxStrategy" description="Each domain gets its own inbox topic:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "DomainTopicInboxStrategy", "Domain-topic-inbox"] tests=["RoutingOptionsTests.Inbox_UseDomainTopics_SetsDomainTopicStrategyAsync", "RoutingOptionsTests.Inbox_UseDomainTopics_WithCustomSuffix_SetsCustomSuffixAsync"]}
services.Configure<RoutingOptions>(opts => {
  opts.Inbox.UseDomainTopics(".in");
  // Creates topics: "myapp.users.in", "myapp.orders.in", etc.
});
```

## Event Namespace Registry {#event-namespace-registry}

The `IEventNamespaceRegistry` is a zero-reflection, AOT-compatible interface that provides access to event namespaces discovered from perspectives and receptors at compile time.

### How It Works

The source generator (`EventNamespaceRegistryGenerator`) scans your assembly for:
- **Perspectives**: Types implementing `IPerspectiveFor<TModel, TEvent1, ...>`
- **Receptors**: Types implementing `IReceptor<TEvent>` (and `IReceptor<TEvent, TResponse>`) where `TEvent : IEvent`

It extracts the namespaces of all event types into a per-assembly `IEventNamespaceSource`. The `IEventNamespaceRegistry` interface aggregates those sources:

```csharp{title="How It Works" description="The IEventNamespaceRegistry interface aggregating per-assembly namespace sources" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Works"] tests=["EventNamespaceRegistryTests.GetAllNamespaces_WithMultipleSources_CombinesNamespacesAsync", "EventNamespaceRegistryTests.GetPerspectiveNamespaces_ReturnsPerspectiveNamespacesOnlyAsync", "EventNamespaceRegistryTests.GetReceptorNamespaces_ReturnsReceptorNamespacesOnlyAsync"]}
public interface IEventNamespaceRegistry {
    IReadOnlySet<string> GetPerspectiveEventNamespaces();
    IReadOnlySet<string> GetReceptorEventNamespaces();
    IReadOnlySet<string> GetAllEventNamespaces();
}
```

### Usage

Discovered namespaces are used internally by `EventSubscriptionDiscovery` to determine which event namespaces your service should subscribe to. For diagnostics, read the static `EventNamespaceRegistry` (each assembly's generated source self-registers via a `[ModuleInitializer]`):

```csharp{title="Usage" description="Reading discovered event namespaces from the static EventNamespaceRegistry" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Usage"] tests=["EventNamespaceRegistryTests.GetAllNamespaces_AfterRegisteringSource_ContainsAllNamespacesAsync"]}
// Typically not needed directly — EventSubscriptionDiscovery consumes this for you
public class MyService {
    public void LogSubscriptions() {
        var namespaces = EventNamespaceRegistry.GetAllNamespaces();
        foreach (var ns in namespaces) {
            Console.WriteLine($"Subscribing to: {ns}");
        }
    }
}
```

**Benefits:**
- **Zero reflection** - All namespace discovery happens at compile time
- **AOT compatible** - Works with Native AOT compilation
- **Type safe** - Compiler catches missing or renamed event types
- **Fast startup** - No runtime reflection or assembly scanning

## Transport Subscription Builder {#transport-subscription-builder}

The `TransportSubscriptionBuilder` combines inbox (command) and event subscriptions into transport destinations for broker configuration.

### Overview

This builder integrates three key components:
1. **InboxRoutingStrategy**: Determines command subscription (topic + filter)
2. **EventSubscriptionDiscovery**: Discovers event namespaces from perspectives/receptors
3. **RoutingOptions**: Contains manual subscriptions and owned domains

### Creating the Builder

```csharp{title="Creating the Builder" description="Creating the Builder" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Creating", "Builder"] tests=["TransportSubscriptionBuilderTests.Constructor_WithNullDiscovery_ThrowsArgumentNullExceptionAsync", "TransportSubscriptionBuilderTests.Constructor_WithNullRoutingOptions_ThrowsArgumentNullExceptionAsync"]}
var builder = new TransportSubscriptionBuilder(
    routingOptions: serviceProvider.GetRequiredService<IOptions<RoutingOptions>>(),
    discovery: serviceProvider.GetRequiredService<EventSubscriptionDiscovery>(),
    serviceName: "OrderService"
);
```

### Building Destinations

```csharp{title="Building Destinations" description="Building Destinations" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Building", "Destinations"] tests=["TransportSubscriptionBuilderTests.BuildDestinations_WithInboxAndEvents_ReturnsAllDestinationsAsync", "TransportSubscriptionBuilderTests.BuildInboxDestination_WithSharedTopicStrategy_ReturnsInboxTopicAsync", "TransportSubscriptionBuilderTests.BuildEventDestinations_WithAutoDiscoveredNamespaces_ReturnsAllAsync"]}
// Build all destinations (inbox + events)
var destinations = builder.BuildDestinations();

// Or build separately
var inboxDestination = builder.BuildInboxDestination();
var eventDestinations = builder.BuildEventDestinations();
```

### Destination Structure

Each destination contains:

```csharp{title="Destination Structure" description="Each destination contains:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Destination", "Structure"] tests=["TransportDestinationTests.TransportDestination_WithAddressAndRoutingKey_SetsPropertiesAsync", "TransportDestinationTests.TransportDestination_WithMetadata_SetsMetadataAsync"]}
public record TransportDestination(
    string Address,                                          // Topic/queue name (e.g., "inbox", "myapp.orders.events")
    string? RoutingKey = null,                               // Routing key pattern (e.g., "#", "myapp.users.commands.#")
    IReadOnlyDictionary<string, JsonElement>? Metadata = null
);
```

**Metadata fields:**
- `SubscriberName`: Service name for deterministic queue naming
- `RoutingPatterns`: (RabbitMQ) Array of routing key patterns for filtering

### Example Destinations

For a User Service that handles user commands and subscribes to order events:

```csharp{title="Example Destinations" description="For a User Service that handles user commands and subscribes to order events:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Example", "Destinations"] tests=["TransportSubscriptionBuilderTests.BuildInboxDestination_IncludesRoutingKeyFilterAsync", "TransportSubscriptionBuilderTests.BuildEventDestinations_AllHaveCatchAllRoutingKeyAsync"]}
// Inbox destination (commands)
new TransportDestination(
    Address: "inbox",
    RoutingKey: "#",  // Subscribe to all messages in topic
    Metadata: new Dictionary<string, JsonElement> {
        ["SubscriberName"] = JsonElement("UserService"),
        ["RoutingPatterns"] = JsonElement(["myapp.users.commands.#"])
    }
);

// Event destination (orders)
new TransportDestination(
    Address: "myapp.orders.events",
    RoutingKey: "#",  // Subscribe to all messages in namespace
    Metadata: new Dictionary<string, JsonElement> {
        ["SubscriberName"] = JsonElement("UserService")
    }
);
```

### Automatic Configuration

When using `AddTransportConsumer()`, the builder is used automatically:

```csharp{title="Automatic Configuration" description="When using AddTransportConsumer(), the builder is used automatically:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Automatic", "Configuration"] tests=["RoutingBuilderExtensionsTests.WithRouting_ConfiguresOwnDomainsCorrectlyAsync", "RoutingBuilderExtensionsTests.WithRouting_RegistersEventSubscriptionDiscoveryAsync"]}
services.AddWhizbang()
    .WithRouting(routing => {
        routing.OwnDomains("myapp.users.commands");
    })
    .AddTransportConsumer();  // Uses TransportSubscriptionBuilder internally
```

## Shared Topic Inbox {#shared-topic-inbox}

The `SharedTopicInboxStrategy` routes all commands to a single shared "inbox" topic, with each service filtering by owned namespaces.

### How It Works

1. **All services subscribe to the same inbox topic** (e.g., "inbox")
2. **Commands are published with namespace-based routing keys** (e.g., "myapp.users.commands.createtenantcommand")
3. **Each service filters messages by owned namespaces** using broker-side routing patterns

### Configuration

```csharp{title="Configuration" description="Configuration" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Configuration"] tests=["RoutingOptionsTests.OwnDomains_WithSingleDomain_AddsDomainAsync", "RoutingOptionsTests.Inbox_UseSharedTopic_SetsSharedTopicStrategyAsync"]}
services.Configure<RoutingOptions>(opts => {
    opts.OwnDomains("myapp.users.commands");
    opts.Inbox.UseSharedTopic("inbox");  // Legacy shared inbox; no-arg default topic is also "inbox"
});
```

### Routing Patterns

The strategy generates routing patterns from owned namespaces:

```csharp{title="Routing Patterns" description="The strategy generates routing patterns from owned namespaces:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Routing", "Patterns"] tests=["InboxRoutingStrategyTests.SharedTopicInboxStrategy_GetSubscription_RoutingPatternsIncludesSystemAndOwnedAsync", "InboxRoutingStrategyTests.SharedTopicInboxStrategy_GetSubscription_IncludesSystemCommandsInFilterAsync"]}
// Owned namespaces:
opts.OwnDomains("myapp.users.commands", "myapp.inventory.commands");

// Generated routing patterns:
// - "whizbang.core.commands.system.#"  (always included for system commands)
// - "myapp.users.commands.#"
// - "myapp.inventory.commands.#"
```

### Benefits

- **Simple topology** - Only one inbox topic/exchange for all commands
- **Broker-side filtering** - No application-level filtering needed
- **Automatic system commands** - All services receive framework commands

### Broker Implementation

**RabbitMQ:**
```
Exchange: inbox (topic)
  Binding: myapp.users.commands.# → queue: user-service-inbox
  Binding: myapp.inventory.commands.# → queue: inventory-service-inbox
  Binding: whizbang.core.commands.system.# → all service queues
```

**Azure Service Bus:**
```
Topic: inbox
  Subscription: user-service (filter: RoutingKey LIKE 'myapp.users.commands.%')
  Subscription: inventory-service (filter: RoutingKey LIKE 'myapp.inventory.commands.%')
```

## Shared Topic Outbox {#shared-topic-outbox}

The `SharedTopicOutboxStrategy` publishes events to namespace-specific topics, allowing multiple services to subscribe.

### How It Works

1. **Events are published to their namespace topic** (e.g., "myapp.orders.events")
2. **Routing key is the event type name** (e.g., "ordercreatedevent")
3. **Services subscribe directly to namespace topics** they care about

### Configuration

```csharp{title="Configuration (2)" description="Configuration" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Configuration"] tests=["RoutingOptionsTests.Outbox_UseSharedTopic_SetsSharedTopicStrategyAsync", "RoutingOptionsTests.Outbox_UseSharedTopic_EventsRouteToNamespaceTopicsAsync"]}
services.Configure<RoutingOptions>(opts => {
    opts.Outbox.UseSharedTopic("inbox");  // Commands → shared inbox topic; events → namespace topics
});
```

### Publishing Flow

```csharp{title="Publishing Flow" description="Publishing Flow" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Publishing", "Flow"] tests=["OutboxRoutingStrategyTests.SharedTopicOutboxStrategy_Event_RoutesToNamespaceTopicAsync", "OutboxRoutingStrategyTests.SharedTopicOutboxStrategy_Event_SetsTypeNameRoutingKeyAsync"]}
// Event: OrderCreatedEvent (namespace: MyApp.Orders.Events)
await dispatcher.PublishAsync(new OrderCreatedEvent(...));

// Published to:
// - Topic: "myapp.orders.events"
// - RoutingKey: "ordercreatedevent"
```

### Subscription Flow

Services subscribe to event namespaces automatically based on their perspectives and receptors:

```csharp{title="Subscription Flow" description="Services subscribe to event namespaces automatically based on their perspectives and receptors:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Subscription", "Flow"] unverified="conceptual perspective auto-subscription illustration (user-domain type)"}
// This perspective automatically subscribes to "myapp.orders.events"
public class OrderSummaryPerspective : IPerspectiveFor<OrderSummary, OrderCreatedEvent> {
    // ...
}
```

### Benefits

- **Pub/sub pattern** - Multiple services can subscribe to the same events
- **Namespace isolation** - Each bounded context has its own event topic
- **Automatic discovery** - No manual subscription configuration needed

## Domain Topic Inbox {#domain-topic-inbox}

The `DomainTopicInboxStrategy` creates a separate inbox topic for each owned domain namespace.

### How It Works

Instead of a single shared inbox, each domain gets its own topic:

```csharp{title="How It Works (2)" description="Instead of a single shared inbox, each domain gets its own topic:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Works"] tests=["DomainTopicInboxStrategyTests.DefaultConstructor_UsesDotInboxSuffixAsync", "InboxRoutingStrategyTests.DomainTopicInboxStrategy_GetSubscription_ReturnsDomainSpecificTopicAsync"]}
// Owned domains
opts.OwnDomains("myapp.users", "myapp.inventory");

// Created topics with suffix ".in":
// - myapp.users.in
// - myapp.inventory.in
```

### Configuration

```csharp{title="Configuration (3)" description="Configuration" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Configuration"] tests=["RoutingOptionsTests.Inbox_UseDomainTopics_SetsDomainTopicStrategyAsync", "RoutingOptionsTests.Inbox_UseDomainTopics_WithCustomSuffix_SetsCustomSuffixAsync"]}
services.Configure<RoutingOptions>(opts => {
    opts.OwnDomains("myapp.users.commands");
    opts.Inbox.UseDomainTopics(".in");  // Suffix is customizable
});
```

### Benefits

- **Domain isolation** - Each domain has dedicated infrastructure
- **Independent scaling** - Scale domains independently
- **Clear ownership** - Topic name indicates owning service

### Trade-offs

- **More topics** - Requires more broker resources
- **Less flexibility** - Can't easily route to multiple domains

## Domain Topic Outbox {#domain-topic-outbox}

The `DomainTopicOutboxStrategy` publishes every message, commands and events alike, to its namespace-derived topic. The topic is the message type's lowercased namespace; the routing key is the lowercased type name.

### How It Works

```csharp{title="How It Works (3)" description="Messages are published to their namespace topic with the type name as routing key:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Works"] unverified="generated topic/routing-key output (illustrative)"}
// Event: OrderCreatedEvent (namespace: MyApp.Orders.Events)

// Published to:
// - Topic: "myapp.orders.events"  (full namespace)
// - RoutingKey: "ordercreatedevent"
```

### Configuration

```csharp{title="Configuration (4)" description="Configuration" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Configuration"] tests=["RoutingOptionsTests.Outbox_UseDomainTopics_SetsDomainTopicStrategyAsync", "DomainTopicOutboxStrategyTests.DefaultConstructor_UsesNamespaceRoutingStrategyAsync"]}
services.Configure<RoutingOptions>(opts => {
    opts.Outbox.UseDomainTopics();  // Namespace-derived topics for all messages, commands included
});

// Custom topic resolution via ITopicRoutingStrategy
var strategy = new DomainTopicOutboxStrategy(new NamespaceRoutingStrategy());
```

### When to Use

- **Pure pub/sub topologies** - Every message flows through namespace topics
- **Domain-based routing** - When domains should own their entire message flow
- **Infrastructure isolation** - Separate broker resources per namespace

Use `Outbox.UseSharedTopic(...)` instead when commands should funnel through a single shared inbox topic (with namespace routing keys) while events still publish to namespace topics.

## Domain Topic Provisioning {#domain-topic-provisioning}

:::new
When a service declares domain ownership via `OwnDomains()`, Whizbang automatically provisions the corresponding topics/exchanges on the message broker at worker startup. This ensures the domain owner (publisher) creates infrastructure that subscribers will use.
:::

### How It Works

At `TransportConsumerWorker` startup, before creating subscriptions:

1. The worker checks for a registered `IInfrastructureProvisioner`
2. If present, it calls `ProvisionOwnedDomainsAsync()` with the service's owned domains
3. The provisioner creates topics/exchanges for each owned domain
4. Then subscriptions are created as normal

```csharp{title="How It Works (4)" description="How It Works" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Works"] unverified="topic provisioning; verified in transport-driver tests"}
// When you configure:
services.AddWhizbang()
    .WithRouting(routing => {
        routing.OwnDomains("myapp.users", "myapp.orders");
    })
    .AddTransportConsumer();

// At startup, these topics are automatically provisioned:
// - myapp.users (topic/exchange)
// - myapp.orders (topic/exchange)
```

### Transport-Specific Behavior

| Transport | Provisioned Resource | Idempotent |
|-----------|---------------------|------------|
| RabbitMQ | Topic exchange (durable) | Yes |
| Azure Service Bus | Topic | Yes |

### RabbitMQ

For RabbitMQ, `RabbitMQInfrastructureProvisioner` declares topic exchanges:

```csharp{title="RabbitMQ" description="For RabbitMQ, RabbitMQInfrastructureProvisioner declares topic exchanges:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "RabbitMQ"] unverified="RabbitMQ topic provisioning; verified in RabbitMQ driver tests"}
// Provisioning is automatic when using AddRabbitMQTransport
services.AddRabbitMQTransport(connectionString);

// Results in ExchangeDeclareAsync for each owned domain:
// - Exchange: "myapp.users", Type: "topic", Durable: true
// - Exchange: "myapp.orders", Type: "topic", Durable: true
```

Exchange creation is idempotent - calling `ExchangeDeclareAsync` multiple times is safe.

### Azure Service Bus

For Azure Service Bus, `ServiceBusInfrastructureProvisioner` creates topics via the Administration API:

```csharp{title="Azure Service Bus" description="For Azure Service Bus, ServiceBusInfrastructureProvisioner creates topics via the Administration API:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Azure", "Service"] unverified="Azure Service Bus provisioning; verified in Service Bus driver tests"}
// Add transport and provisioner separately
// (provisioning requires Manage permissions)
services.AddAzureServiceBusTransport(connectionString);
services.AddAzureServiceBusProvisioner(adminConnectionString);

// Results in CreateTopicIfNotExistsAsync for each owned domain:
// - Topic: "myapp.users"
// - Topic: "myapp.orders"
```

**Note**: Topic provisioning requires a connection string with **Manage** permissions. In production, topics are often pre-provisioned via infrastructure-as-code, so `AddAzureServiceBusProvisioner` is optional.

### IInfrastructureProvisioner Interface

Implement `IInfrastructureProvisioner` for custom transport providers:

```csharp{title="IInfrastructureProvisioner Interface" description="Implement IInfrastructureProvisioner for custom transport providers:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "IInfrastructureProvisioner", "Interface"] unverified="provisioner interface; implementations tested in transport-driver tests"}
public interface IInfrastructureProvisioner {
    /// <summary>
    /// Provisions infrastructure for domains this service owns.
    /// Creates topics, exchanges, or other resources needed for publishing events.
    /// </summary>
    /// <param name="ownedDomains">The set of domain namespaces this service owns.</param>
    /// <param name="cancellationToken">Cancellation token to cancel the provisioning.</param>
    /// <returns>Task that completes when provisioning is finished.</returns>
    Task ProvisionOwnedDomainsAsync(
        IReadOnlySet<string> ownedDomains,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Ensures a single topic/exchange exists (on-demand provisioning during publish).
    /// Default implementation is a no-op for transports that don't need pre-creation.
    /// </summary>
    Task EnsureTopicExistsAsync(
        string topicName,
        CancellationToken cancellationToken = default) => Task.CompletedTask;
}
```

### Custom Implementation Example

```csharp{title="Custom Implementation Example" description="Custom Implementation Example" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Dispatcher", "Custom", "Implementation"] unverified="illustrative custom provisioner implementation"}
public class MyCustomProvisioner : IInfrastructureProvisioner {
    private readonly IMyBrokerClient _client;

    public MyCustomProvisioner(IMyBrokerClient client) {
        _client = client;
    }

    public async Task ProvisionOwnedDomainsAsync(
        IReadOnlySet<string> ownedDomains,
        CancellationToken cancellationToken = default) {
        foreach (var domain in ownedDomains) {
            var topicName = domain.ToLowerInvariant();
            await _client.CreateTopicIfNotExistsAsync(
                topicName,
                cancellationToken);
        }
    }
}

// Registration
services.AddSingleton<IInfrastructureProvisioner, MyCustomProvisioner>();
```

## Transport Subscription Builder {#transport-subscription-builder}

The `TransportSubscriptionBuilder` combines inbox and event subscriptions for transport configuration:

```csharp{title="Transport Subscription Builder" description="The TransportSubscriptionBuilder combines inbox and event subscriptions for transport configuration:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Transport", "Subscription"] tests=["TransportSubscriptionBuilderTests.BuildDestinations_WithInboxAndEvents_ReturnsAllDestinationsAsync", "TransportSubscriptionBuilderTests.ConfigureOptions_AddsAllDestinationsAsync"]}
// Build all destinations for transport subscription
var builder = new TransportSubscriptionBuilder(
    routingOptions,
    eventSubscriptionDiscovery,
    serviceName: "OrderService"
);

var destinations = builder.BuildDestinations();
// Returns:
// - Inbox destination with command filtering
// - Event namespace destinations (auto + manual)

// Configure transport options
builder.ConfigureOptions(transportOptions);
```

### Destination Structure

Each destination contains:

```csharp{title="Destination Structure - TransportDestination" description="Each destination contains:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Destination", "Structure"] tests=["TransportDestinationTests.TransportDestination_WithAddressAndRoutingKey_SetsPropertiesAsync", "TransportDestinationTests.TransportDestination_WithAddress_SetsAddressAsync"]}
public record TransportDestination(
    string Address,                                          // Topic/queue name
    string? RoutingKey = null,                               // Routing key pattern (e.g., "#" for all)
    IReadOnlyDictionary<string, JsonElement>? Metadata = null
);
```

## Inbox Subscription {#inbox-subscription}

The `InboxSubscription` record represents the configuration for subscribing to command messages via an inbox strategy.

### Structure

```csharp{title="Structure" description="Structure" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Structure"] tests=["InboxRoutingStrategyTests.InboxSubscription_WithTopicOnly_CreatesValidRecordAsync", "InboxRoutingStrategyTests.InboxSubscription_WithFilter_CreatesValidRecordAsync", "InboxRoutingStrategyTests.InboxSubscription_WithMetadata_CreatesValidRecordAsync"]}
public sealed record InboxSubscription(
    string Topic,                                    // Topic/exchange to subscribe to
    string? FilterExpression = null,                 // Broker-specific filter
    IReadOnlyDictionary<string, object>? Metadata = null  // Transport metadata
);
```

### Fields

**Topic**: The topic or exchange name to subscribe to (e.g., "inbox", "myapp.users.in")

**FilterExpression**: Broker-specific filtering:
- **RabbitMQ**: Routing key pattern (e.g., "#", null means topic IS the filter)
- **Azure Service Bus**: CorrelationFilter expression (e.g., SQL filter on properties)

**Metadata**: Transport-specific configuration:
- `RoutingPatterns`: Array of routing patterns for RabbitMQ filtering
- `DestinationFilter`: Custom filtering logic
- `SubscriberName`: Service name for queue naming

### Examples

**Shared inbox with filtering:**

```csharp{title="Examples" description="Shared inbox with filtering:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Examples"] tests=["InboxRoutingStrategyTests.InboxSubscription_WithMetadata_CreatesValidRecordAsync", "InboxRoutingStrategyTests.InboxSubscription_WithFilter_CreatesValidRecordAsync"]}
var subscription = new InboxSubscription(
    Topic: "inbox",
    FilterExpression: "#",  // Subscribe to all
    Metadata: new Dictionary<string, object> {
        ["RoutingPatterns"] = new[] {
            "myapp.users.commands.#",
            "whizbang.core.commands.system.#"
        }
    }
);
```

**Domain-specific inbox:**

```csharp{title="Examples (2)" description="Domain-specific inbox:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Examples"] tests=["InboxRoutingStrategyTests.InboxSubscription_WithTopicOnly_CreatesValidRecordAsync"]}
var subscription = new InboxSubscription(
    Topic: "myapp.users.in",
    FilterExpression: null,  // Topic IS the filter
    Metadata: null
);
```

### Usage

Inbox subscriptions are created by routing strategies and consumed by the `TransportSubscriptionBuilder`:

```csharp{title="Usage (2)" description="Inbox subscriptions are created by routing strategies and consumed by the TransportSubscriptionBuilder:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Usage"] tests=["InboxRoutingStrategyTests.SharedTopicInboxStrategy_GetSubscription_IncludesOwnedNamespacesInFilterAsync", "TransportSubscriptionBuilderTests.BuildInboxDestination_WithSharedTopicStrategy_ReturnsInboxTopicAsync"]}
// Routing strategy creates subscription
var strategy = new SharedTopicInboxStrategy("inbox");
var subscription = strategy.GetSubscription(
    ownedDomains: new HashSet<string> { "myapp.users.commands" },
    serviceName: "UserService",
    kind: MessageKind.Command
);

// Builder converts to TransportDestination
var builder = new TransportSubscriptionBuilder(...);
var destination = builder.BuildInboxDestination();
```

## Outbox Routing {#outbox-routing}

Outbox routing determines where messages are published after being saved to the outbox table. The default is `NamespaceOutboxStrategy` (see [Per-Namespace Command Inboxes](#namespace-inbox)):

### Strategy Selection

```csharp{title="Strategy Selection" description="Strategy Selection" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Strategy", "Selection"] tests=["NamespaceOutboxStrategyTests.Outbox_UseNamespaceRouting_SetsNamespaceStrategyAsync", "RoutingOptionsTests.Outbox_DefaultStrategy_IsNamespaceRoutingAsync", "RoutingOptionsTests.Outbox_UseDomainTopics_SetsDomainTopicStrategyAsync", "RoutingOptionsTests.Outbox_UseSharedTopic_SetsSharedTopicStrategyAsync", "RoutingOptionsTests.Outbox_UseCustomStrategy_SetsCustomStrategyAsync"]}
// Commands → per-namespace inboxes; events → namespace topics (default)
opts.Outbox.UseNamespaceRouting();

// Namespace-derived topics for all messages
opts.Outbox.UseDomainTopics();

// Commands → shared inbox topic; events → namespace topics
opts.Outbox.UseSharedTopic("inbox");

// Custom strategy
opts.Outbox.UseCustom(new MyOutboxRoutingStrategy());
```

### How Outbox Routing Works

1. **Message is saved to outbox** with destination metadata
2. **Outbox publisher reads message** from database
3. **Routing strategy resolves the destination** based on message type and kind
4. **Message is published** to the resolved topic with routing key

### Routing Strategy Interface

```csharp{title="Routing Strategy Interface" description="Routing Strategy Interface" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Routing", "Strategy"] tests=["OutboxRoutingStrategyTests.SharedTopicOutboxStrategy_Event_RoutesToNamespaceTopicAsync", "OutboxRoutingStrategyTests.DomainTopicOutboxStrategy_GetDestination_ReturnsFullNamespaceAsTopicAsync"]}
public interface IOutboxRoutingStrategy {
    /// <summary>
    /// Gets the destination for publishing a message.
    /// </summary>
    /// <param name="messageType">The message type being published.</param>
    /// <param name="ownedDomains">Domains this service owns (from OwnDomains() registration).</param>
    /// <param name="kind">Message kind (usually Event).</param>
    /// <returns>Transport destination for publishing.</returns>
    TransportDestination GetDestination(
        Type messageType,
        IReadOnlySet<string> ownedDomains,
        MessageKind kind);
}
```

### Example: SharedTopicOutboxStrategy

```csharp{title="Example: SharedTopicOutboxStrategy" description="Example: SharedTopicOutboxStrategy" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Example:", "SharedTopicOutboxStrategy"] tests=["OutboxRoutingStrategyTests.SharedTopicOutboxStrategy_Command_RoutesToInboxTopicAsync", "OutboxRoutingStrategyTests.SharedTopicOutboxStrategy_Command_SetsNamespaceBasedRoutingKeyAsync", "OutboxRoutingStrategyTests.SharedTopicOutboxStrategy_Event_RoutesToNamespaceTopicAsync", "OutboxRoutingStrategyTests.SharedTopicOutboxStrategy_Event_SetsTypeNameRoutingKeyAsync"]}
var strategy = new SharedTopicOutboxStrategy("inbox");
var ownedDomains = new HashSet<string>();

// Command resolution
var dest = strategy.GetDestination(
    typeof(CreateUserCommand),
    ownedDomains,
    MessageKind.Command
);
// Result: Address = "inbox", RoutingKey = "myapp.users.commands.createusercommand"

// Event resolution
var dest = strategy.GetDestination(
    typeof(UserCreatedEvent),
    ownedDomains,
    MessageKind.Event
);
// Result: Address = "myapp.users.events", RoutingKey = "usercreatedevent"
```

### Example: DomainTopicOutboxStrategy

```csharp{title="Example: DomainTopicOutboxStrategy" description="Example: DomainTopicOutboxStrategy" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Example:", "DomainTopicOutboxStrategy"] tests=["OutboxRoutingStrategyTests.DomainTopicOutboxStrategy_GetDestination_ReturnsFullNamespaceAsTopicAsync", "OutboxRoutingStrategyTests.DomainTopicOutboxStrategy_GetDestination_SetsRoutingKeyFromTypeNameAsync"]}
var strategy = new DomainTopicOutboxStrategy();

// Event resolution
var dest = strategy.GetDestination(
    typeof(UserCreatedEvent),
    new HashSet<string>(),
    MessageKind.Event
);
// Result: Address = "myapp.users.events", RoutingKey = "usercreatedevent"
```

## Inbox Routing {#inbox-routing}

Inbox routing determines where commands are received. The default is `NamespaceInboxStrategy` (see [Per-Namespace Command Inboxes](#namespace-inbox)):

### Strategy Selection

```csharp{title="Strategy Selection (2)" description="Strategy Selection" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Strategy", "Selection"] tests=["NamespaceInboxStrategyTests.Inbox_UseNamespaceInboxes_SetsNamespaceStrategyAsync", "RoutingOptionsTests.Inbox_DefaultStrategy_IsPerNamespaceInboxesAsync", "RoutingOptionsTests.Inbox_UseSharedTopic_SetsSharedTopicStrategyAsync", "RoutingOptionsTests.Inbox_UseDomainTopics_SetsDomainTopicStrategyAsync"]}
// One inbox per handled command namespace (default)
opts.Inbox.UseNamespaceInboxes();

// Shared inbox topic with filtering (legacy)
opts.Inbox.UseSharedTopic("inbox");

// Domain-specific inbox topics
opts.Inbox.UseDomainTopics(".in");
```

### How Inbox Routing Works

1. **Service declares owned namespaces** via `OwnDomains()`
2. **Inbox strategy creates subscription** with appropriate filters
3. **TransportConsumerWorker subscribes** to the topic/exchange
4. **Broker filters messages** based on routing patterns

### Routing Strategy Interface

```csharp{title="Routing Strategy Interface - IInboxRoutingStrategy" description="Routing Strategy Interface - IInboxRoutingStrategy" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Routing", "Strategy"] tests=["InboxRoutingStrategyTests.SharedTopicInboxStrategy_GetSubscription_ReturnsDefaultInboxTopicAsync", "InboxRoutingStrategyTests.DomainTopicInboxStrategy_GetSubscription_ReturnsDomainSpecificTopicAsync"]}
public interface IInboxRoutingStrategy {
    /// <summary>
    /// Gets the subscription configuration for receiving commands.
    /// </summary>
    /// <param name="ownedDomains">Domains this service owns.</param>
    /// <param name="serviceName">Name of this service.</param>
    /// <param name="kind">Message kind (Command or Query).</param>
    /// <returns>Subscription configuration with topic and filter.</returns>
    InboxSubscription GetSubscription(
        IReadOnlySet<string> ownedDomains,
        string serviceName,
        MessageKind kind);
}
```

### Example: SharedTopicInboxStrategy

```csharp{title="Example: SharedTopicInboxStrategy" description="Example: SharedTopicInboxStrategy" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Example:", "SharedTopicInboxStrategy"] tests=["InboxRoutingStrategyTests.SharedTopicInboxStrategy_GetSubscription_IncludesSystemCommandsInFilterAsync", "InboxRoutingStrategyTests.SharedTopicInboxStrategy_GetSubscription_IncludesOwnedNamespacesInFilterAsync", "InboxRoutingStrategyTests.SharedTopicInboxStrategy_GetSubscription_RoutingPatternsIncludesSystemAndOwnedAsync"]}
var strategy = new SharedTopicInboxStrategy("inbox");

var subscription = strategy.GetSubscription(
    ownedDomains: new HashSet<string> { "myapp.users.commands", "myapp.inventory.commands" },
    serviceName: "UserService",
    kind: MessageKind.Command
);

// Result:
// - Topic: "inbox"
// - FilterExpression: "whizbang.core.commands.system.#,myapp.users.commands.#,myapp.inventory.commands.#"
//   (comma-joined routing patterns)
// - Metadata["RoutingPatterns"]: [
//     "whizbang.core.commands.system.#",  // Always included
//     "myapp.users.commands.#",
//     "myapp.inventory.commands.#"
//   ]
```

### Example: DomainTopicInboxStrategy

```csharp{title="Example: DomainTopicInboxStrategy" description="Example: DomainTopicInboxStrategy" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Example:", "DomainTopicInboxStrategy"] tests=["InboxRoutingStrategyTests.DomainTopicInboxStrategy_GetSubscription_ReturnsDomainSpecificTopicAsync", "InboxRoutingStrategyTests.DomainTopicInboxStrategy_GetSubscription_NoFilterExpression_WhenDomainSpecificAsync", "DomainTopicInboxStrategyTests.GetSubscription_FilterExpressionIsNull_TopicIsTheFilterAsync"]}
var strategy = new DomainTopicInboxStrategy(".in");

var subscription = strategy.GetSubscription(
    ownedDomains: new HashSet<string> { "myapp.users.commands" },
    serviceName: "UserService",
    kind: MessageKind.Command
);

// Result:
// - Topic: "myapp.users.commands.in"  (first owned domain + suffix)
// - FilterExpression: null (topic is the filter)
// - Metadata: null
```

## Event Namespace Source {#event-namespace-source}

The `IEventNamespaceSource` interface provides runtime access to event namespaces discovered at compile time. It's implemented by source-generated classes.

### Interface Definition

```csharp{title="Interface Definition" description="Interface Definition" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Interface", "Definition"] tests=["EventNamespaceRegistryTests.GetPerspectiveNamespaces_ReturnsPerspectiveNamespacesOnlyAsync", "EventNamespaceRegistryTests.GetReceptorNamespaces_ReturnsReceptorNamespacesOnlyAsync", "EventNamespaceRegistryTests.GetAllNamespaces_WithMultipleSources_CombinesNamespacesAsync"]}
public interface IEventNamespaceSource {
    /// <summary>
    /// Gets all event namespaces discovered from perspectives in this assembly.
    /// </summary>
    IReadOnlySet<string> GetPerspectiveEventNamespaces();

    /// <summary>
    /// Gets all event namespaces discovered from receptors handling events in this assembly.
    /// </summary>
    IReadOnlySet<string> GetReceptorEventNamespaces();

    /// <summary>
    /// Gets all unique event namespaces from both perspectives and receptors.
    /// </summary>
    IReadOnlySet<string> GetAllEventNamespaces();
}
```

### How Source Generation Works

1. **Generator scans assembly** for perspective and receptor implementations
2. **Extracts event type namespaces** from generic type arguments
3. **Generates IEventNamespaceSource implementation** with namespace sets
4. **Registers source via ModuleInitializer** with `EventNamespaceRegistry`

### Generated Code Example

```csharp{title="Generated Code Example" description="Generated Code Example" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Generated", "Code"] unverified="generated-code example (source generator output)"}
// In MyApp.Orders.Perspectives assembly

[System.Runtime.CompilerServices.ModuleInitializer]
internal static void RegisterEventNamespaces() {
    EventNamespaceRegistry.Register(EventNamespaceSource.Instance);
}

internal sealed class EventNamespaceSource : IEventNamespaceSource {
    public static readonly EventNamespaceSource Instance = new();

    private static readonly IReadOnlySet<string> _perspectiveNamespaces =
        new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
            "myapp.orders.events",
            "myapp.payments.events"
        };

    private static readonly IReadOnlySet<string> _receptorNamespaces =
        new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
            "myapp.users.events"
        };

    public IReadOnlySet<string> GetPerspectiveEventNamespaces() =>
        _perspectiveNamespaces;

    public IReadOnlySet<string> GetReceptorEventNamespaces() =>
        _receptorNamespaces;

    public IReadOnlySet<string> GetAllEventNamespaces() {
        var all = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        all.UnionWith(_perspectiveNamespaces);
        all.UnionWith(_receptorNamespaces);
        return all;
    }
}
```

### Usage via EventNamespaceRegistry

Typically accessed through the static `EventNamespaceRegistry`:

```csharp{title="Usage via EventNamespaceRegistry" description="Typically accessed through the static EventNamespaceRegistry:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Usage", "EventNamespaceRegistry"] tests=["EventNamespaceRegistryTests.GetAllNamespaces_AfterRegisteringSource_ContainsAllNamespacesAsync"]}
// Get all namespaces from all registered sources
var allNamespaces = EventNamespaceRegistry.GetAllNamespaces();

foreach (var ns in allNamespaces) {
    Console.WriteLine($"Event namespace: {ns}");
}
```

### Benefits

- **Zero reflection** - Namespaces discovered at compile time
- **AOT compatible** - Works with Native AOT
- **Fast** - No runtime assembly scanning
- **Automatic registration** - ModuleInitializer runs before main()

## Namespace Routing {#namespace-routing}

The `NamespaceRoutingStrategy` routes messages based on their full .NET namespace, enabling namespace-based message organization.

### How It Works

The strategy extracts the full namespace from a message type and uses it as the topic:

```csharp{title="How It Works (5)" description="The strategy extracts the full namespace from a message type and uses it as the topic:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Works"] unverified="namespace-to-topic output (illustrative)"}
// Message type: MyApp.Users.Commands.CreateTenantCommand
// Namespace: MyApp.Users.Commands
// Topic: "myapp.users.commands"
```

### Configuration

```csharp{title="Configuration (5)" description="Configuration" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Configuration"] tests=["TopicRoutingStrategyTests.NamespaceRoutingStrategy_CommandNamespace_ReturnsFullNamespaceAsync", "TopicRoutingStrategyTests.NamespaceRoutingStrategy_ReturnsFullNamespaceAsync", "TopicRoutingStrategyTests.NamespaceRoutingStrategy_ReturnsLowercaseNamespaceAsync"]}
// Used internally by SharedTopicOutboxStrategy
var strategy = new NamespaceRoutingStrategy();

// Resolve topic for a message type
var topic = strategy.ResolveTopic(
    messageType: typeof(CreateUserCommand),
    baseTopic: "ignored",  // Not used by this strategy
    context: null
);
// Result: "myapp.users.commands"
```

### Custom Namespace Extraction

You can provide custom logic for extracting topics from types:

```csharp{title="Custom Namespace Extraction" description="You can provide custom logic for extracting topics from types:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Custom", "Namespace"] tests=["TopicRoutingStrategyTests.NamespaceRoutingStrategy_CustomMapping_OverridesDefaultAsync"]}
// Custom extraction - use only the last two segments
var strategy = new NamespaceRoutingStrategy(type => {
    var ns = type.Namespace ?? throw new InvalidOperationException();
    var segments = ns.Split('.');
    return string.Join('.', segments.TakeLast(2)).ToLowerInvariant();
});

// MyApp.Users.Commands.CreateUserCommand → "users.commands"
```

### Interface

```csharp{title="Interface" description="Interface" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Interface"] tests=["TopicRoutingStrategyTests.NamespaceRoutingStrategy_ReturnsFullNamespaceAsync", "TopicRoutingStrategyTests.PassthroughRoutingStrategy_ReturnsBaseTopicUnchangedAsync"]}
public interface ITopicRoutingStrategy {
    string ResolveTopic(
        Type messageType,
        string baseTopic,
        IReadOnlyDictionary<string, object>? context = null);
}
```

### Use Cases

**Commands → Shared inbox:**
```csharp{title="Use Cases" description="Commands → Shared inbox:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Cases"] unverified="routing output (illustrative)"}
// CreateUserCommand (MyApp.Users.Commands)
// Published to: "inbox" with routing key: "myapp.users.commands.createusercommand"
```

**Events → Namespace topics:**
```csharp{title="Use Cases (2)" description="Events → Namespace topics:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Cases"] unverified="routing output (illustrative)"}
// UserCreatedEvent (MyApp.Users.Events)
// Published to: "myapp.users.events" with routing key: "usercreatedevent"
```

## Message Kind {#message-kind}

The `MessageKind` enum classifies messages for routing purposes. It determines whether a message flows through inbox (commands/queries) or outbox (events) routing.

### Enum Values

```csharp{title="Enum Values" description="Enum Values" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Enum", "Values"] tests=["MessageKindDetectorTests.Detect_UnclassifiableType_ReturnsUnknownAsync", "MessageKindDetectorTests.Detect_ICommandImplementation_ReturnsCommandAsync", "MessageKindDetectorTests.Detect_IEventImplementation_ReturnsEventAsync", "MessageKindDetectorTests.Detect_IQueryImplementation_ReturnsQueryAsync"]}
public enum MessageKind {
    /// <summary>Could not determine message kind.</summary>
    Unknown = 0,

    /// <summary>Intent to change state - routes to owner's inbox.</summary>
    Command,

    /// <summary>Notification of state change - routes to owner's outbox.</summary>
    Event,

    /// <summary>Request for data - routes to owner's inbox, expects response.</summary>
    Query
}
```

### Detection Priority

Message kind is determined by (in order of precedence):

1. **Attribute**: `[MessageKind(MessageKind.Event)]`
2. **Interface**: `ICommand`, `IEvent`, `IQuery`
3. **Namespace convention**: Contains ".commands", ".events", ".queries"
4. **Type name suffix**: Ends with "Command", "Query", or an event suffix ("Event", "Created", "Updated", "Deleted")

### Examples

**Explicit attribute:**

```csharp{title="Examples - CustomNotification" description="Explicit attribute:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Examples"] tests=["MessageKindDetectorTests.Detect_TypeWithEventAttribute_ReturnsEventAsync", "MessageKindDetectorTests.Detect_AttributeOverridesInterface_ReturnsAttributeKindAsync"]}
[MessageKind(MessageKind.Event)]
public record CustomNotification(Guid Id) : IMessage;
```

**Interface-based:**

```csharp{title="Examples - CreateUserCommand" description="Interface-based:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Examples"] tests=["MessageKindDetectorTests.Detect_ICommandImplementation_ReturnsCommandAsync", "MessageKindDetectorTests.Detect_IEventImplementation_ReturnsEventAsync", "MessageKindDetectorTests.Detect_IQueryImplementation_ReturnsQueryAsync"]}
public record CreateUserCommand(string Username) : ICommand;
// Detected as: Command

public record UserCreatedEvent(Guid UserId) : IEvent;
// Detected as: Event

public record GetUserQuery(Guid UserId) : IQuery<User>;
// Detected as: Query
```

**Namespace convention:**

```csharp{title="Examples - CreateUser" description="Namespace convention:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Examples"] tests=["MessageKindDetectorTests.Detect_CommandsNamespace_ReturnsCommandAsync", "MessageKindDetectorTests.Detect_EventsNamespace_ReturnsEventAsync"]}
namespace MyApp.Users.Commands;
public record CreateUser(string Username) : IMessage;
// Detected as: Command (namespace contains ".commands")

namespace MyApp.Users.Events;
public record UserCreated(Guid Id) : IMessage;
// Detected as: Event (namespace contains ".events")
```

**Type name suffix:**

```csharp{title="Examples - CreateUserCommand" description="Type name suffix:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Examples"] tests=["MessageKindDetectorTests.Detect_CommandSuffix_ReturnsCommandAsync", "MessageKindDetectorTests.Detect_EventSuffix_ReturnsEventAsync"]}
namespace MyApp.Users;
public record CreateUserCommand(string Username) : IMessage;
// Detected as: Command (ends with "Command")

public record UserCreatedEvent(Guid Id) : IMessage;
// Detected as: Event (ends with "Event")
```

### Usage in Routing

Message kind determines the routing strategy:

```csharp{title="Usage in Routing" description="Message kind determines the routing strategy:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Usage", "Routing"] tests=["MessageKindDetectorTests.Detect_CommandSuffix_ReturnsCommandAsync", "TransportDestinationTests.TransportDestination_WithAddressAndRoutingKey_SetsPropertiesAsync"]}
// In an IOutboxRoutingStrategy implementation
var kind = MessageKindDetector.Detect(typeof(CreateUserCommand));
// Result: MessageKind.Command

if (kind == MessageKind.Command) {
    // Route to inbox
    return new TransportDestination(
        Address: "inbox",
        RoutingKey: "myapp.users.commands.createusercommand"
    );
} else if (kind == MessageKind.Event) {
    // Route to namespace topic
    return new TransportDestination(
        Address: "myapp.users.events",
        RoutingKey: "usercreatedevent"
    );
}
```

### Best Practices

1. **Use interfaces** - Most explicit and refactor-safe: `ICommand`, `IEvent`, `IQuery`
2. **Follow namespace conventions** - Organize by message type: `.Commands`, `.Events`, `.Queries`
3. **Use type name suffixes** - Clear and searchable: `CreateUserCommand`, `UserCreatedEvent`
4. **Avoid Unknown** - Ensure all messages have a determinable kind


## Owned-Domain Routing {#owned-domain-routing}

When a service declares domain ownership via `OwnDomains()` (see [Command Filtering](#own-namespace-of)),
Whizbang applies **asymmetric routing** between commands and events. The rule is *not* "owned messages
stay local" — it is:

- **Owned commands** with no local receptor stay local. They are never written to the outbox and never
  reach the transport.
- **Owned events always reach the transport.** Other services subscribe to your events, so ownership
  never suppresses event publication. Self-delivery is handled later, at the consumer, by
  [echo suppression](#transport-echo-suppression).

### The command/event asymmetry

| Scenario | Outbox | Event Store | Transport |
|----------|:------:|:-----------:|:---------:|
| Non-owned command (no local receptor) | Yes | — | Yes |
| Owned command (no local receptor) | **No** | — | **No** |
| Non-owned event | Yes | Yes | Yes |
| Owned event | Yes | Yes | **Yes** |

Owned-command suppression is applied in two places. Both test `msg is not IEvent` first, so events are
never affected.

**1. Direct dispatch.** When `SendAsync` finds no local receptor and the message's namespace is owned, it
returns an accepted receipt immediately — the owning service is expected to have a local receptor, so
there is nothing to deliver cross-service and the outbox is skipped entirely:

```csharp{title="Owned command with no local receptor skips the outbox" description="Dispatcher.SendAsync returns an accepted receipt for an owned-namespace command that has no local receptor, so it is never written to the outbox or sent to the transport." category="Architecture" difficulty="ADVANCED" tags=["Dispatcher", "Routing", "OwnedDomains", "Outbox"] unverified="verified by DispatcherOwnedDomainTests, which is outside the current coverage map"}
// Dispatcher.SendAsync — reached only when there is no local receptor (invoker == null)
if (_isOwnedNamespace(messageType.Namespace)) {
  // Owned-domain command: the owner is expected to handle it locally; skip outbox routing.
  return DeliveryReceipt.Accepted(MessageId.New(), messageType.Name);
}
// Non-owned command → route to the outbox for cross-service delivery.
return await _sendToOutboxViaScopeAsync(message, messageType, context, /* … */);
```

**2. Cascade from a receptor.** When a receptor returns an unwrapped message in `Outbox` mode, the cascade
paths (`_dispatchByModeAsync` and `CascadeMessageAsync`) downgrade an owned non-event to `Local` — local
handlers plus event store, no transport. Events are explicitly excluded, so a cascaded owned event still
broadcasts:

```csharp{title="Owned-domain downgrade applies to commands, not events" description="In the receptor cascade paths, an owned non-event dispatched in Outbox mode is downgraded to Local; events are excluded so they always reach the transport." category="Architecture" difficulty="INTERMEDIATE" tags=["Dispatcher", "Routing", "OwnedDomains", "Cascade"] unverified="verified by DispatcherOwnedDomainTests, which is outside the current coverage map"}
// Owned-domain commands cascaded from receptors stay local (event store + local handlers).
// Events ALWAYS go to transport — other services subscribe to our events.
if (mode == DispatchModes.Outbox && msg is not IEvent && _isOwnedNamespace(messageType.Namespace)) {
  mode = DispatchModes.Local; // local dispatch + event store, no transport
}
```

`_resolveEventTopic()` has **no** owned-namespace short-circuit: an owned event resolves to the same
topic a non-owned event would, so it lands in the outbox with a real destination and is published.

### Namespace matching {#owned-namespace-matching}

Ownership uses **hierarchical matching**, the same logic as `EventSubscriptionDiscovery`: a namespace is
owned if it exactly matches an owned domain, or is a **child** of one (prefix followed by a `.`
separator). Matching is case-insensitive.

```csharp{title="Hierarchical owned-namespace matching" description="A namespace is owned when it exactly matches an owned domain or is a child of one (owned prefix plus a dot separator); matching is case-insensitive." category="Architecture" difficulty="BEGINNER" tags=["Dispatcher", "Routing", "OwnedDomains", "Namespaces"] tests=["EventSubscriptionDiscoveryTests.DiscoverEventNamespaces_ExcludesOwnedDomainChildNamespacesAsync", "EventSubscriptionDiscoveryTests.DiscoverEventNamespaces_ExcludesOwnedDomainsExactMatchAsync", "EventSubscriptionDiscoveryTests.DiscoverEventNamespaces_OwnedDomainCaseInsensitiveAsync"]}
routing.OwnDomains("App.Contracts.Orders");

// "App.Contracts.Orders"         → owned (exact match)
// "App.Contracts.Orders.Common"  → owned (child namespace)
// "App.Contracts.OrdersArchive"  → NOT owned (no '.' boundary after the owned prefix)
```

If a service declares no owned domains, nothing is treated as owned and none of this special-casing
applies.

The rule lives in one place, `OwnedNamespaceMatcher`, and both event-subscription discovery and the
owned-and-subscribed refusal below call it, so the two can never disagree about what is owned.

### Owned and subscribed namespaces {#owned-and-subscribed}

Event-subscription discovery removes owned namespaces from the subscription set on purpose: a service
does not subscribe to the events it publishes. A manual `SubscribeTo` (or `SubscribeToNamespaceOf<T>`)
on a namespace that is also owned, exactly or as a child, is therefore a declaration the framework can
never honor. Previously it was discarded silently: the subscription was never created, and a broker
with no subscriber on the topic dropped the events with no dead letter and no log line. Azure Service
Bus discards a message published to a topic with no subscriptions, so the only trace was a topic that
reported zero subscriptions.

The contradiction is now **refused at startup**. The `WithRouting` options factory throws
`InvalidOperationException` at first resolution (the same seam as the shared-inbox retirement guard),
and `EventSubscriptionDiscovery.DiscoverEventNamespaces` throws again for options constructed by hand.
The message names every offending namespace, the owned domain that claims it, and both remedies:

```csharp{title="Owned and subscribed: refused at startup" description="A manual SubscribeTo on a namespace the service also owns is a contradiction discovery would silently discard; the WithRouting factory refuses it at first resolution, naming the namespace, the owning declaration, and the two remedies." category="Architecture" difficulty="INTERMEDIATE" tags=["Dispatcher", "Routing", "OwnedDomains", "Subscriptions"] tests=["RoutingBuilderExtensionsTests.WithRouting_OwnedAndSubscribedNamespace_FailsAtFirstResolutionAsync", "RoutingOptionsTests.ThrowIfSubscribedNamespaceIsOwned_ExactOverlap_ThrowsNamingBothDeclarationsAndTheRemediesAsync", "RoutingOptionsTests.ThrowIfSubscribedNamespaceIsOwned_ChildOverlap_ThrowsNamingTheOwnedDomainAsync", "EventSubscriptionDiscoveryTests.DiscoverEventNamespaces_ManualSubscriptionOnOwnedNamespace_ThrowsAsync"]}
.WithRouting(routing => {
  routing.SubscribeToNamespaceOf<OrderPlacedEvent>();      // App.Contracts.Orders: subscribe only, fine
  routing.OwnNamespaceOf<CreateIdentityCommand>();         // owns App.Contracts.Identity
  routing.SubscribeToNamespaceOf<IdentityCreatedEvent>();  // App.Contracts.Identity again: refused
})

// InvalidOperationException at first resolution of IOptions<RoutingOptions>:
//   Routing declares a namespace as both owned and subscribed:
//   'app.contracts.identity' (owned via 'app.contracts.identity'). Event-subscription discovery
//   removes owned namespaces from the subscription set by design (...), so this subscription would
//   never be created, and a broker with no subscriber on the topic drops the events silently.
//   Either remove the SubscribeTo / SubscribeToNamespaceOf declaration for it, or call
//   AbsorbNamespaces(...) for it to create the binding anyway.
```

Two ways out:

- **Drop the subscription.** Owned events already reach this service's receptors and perspectives
  through the local dispatch path and the local event store; the transport subscription was never
  doing anything for the owning service.
- **Absorb the namespace** when the binding is genuinely wanted, for example to capture events that
  *other* services publish into a namespace this service also owns. Absorbed namespaces are added
  after the owned-domain subtraction, and an absorbed namespace is exempt from the refusal.

```csharp{title="Absorbing an owned namespace creates the binding anyway" description="AbsorbNamespaces is the declared way to subscribe to a namespace the service also owns; it survives the owned-domain subtraction and is exempt from the refusal." category="Architecture" difficulty="INTERMEDIATE" tags=["Dispatcher", "Routing", "OwnedDomains", "Absorb"] tests=["RoutingBuilderExtensionsTests.WithRouting_OwnedAndAbsorbedNamespace_ResolvesAsync", "RoutingOptionsTests.ThrowIfSubscribedNamespaceIsOwned_AbsorbedOverlap_DoesNotThrowAsync", "EventSubscriptionDiscoveryTests.DiscoverEventNamespaces_AbsorbedNamespace_SurvivesOwnedDomainSubtractionAsync"]}
.WithRouting(routing => {
  routing.OwnNamespaceOf<CreateIdentityCommand>();
  routing.AbsorbNamespaces("app.contracts.identity");   // binding created; events land in the local event store
})
```

Only **manual** subscriptions are checked. An auto-discovered namespace that overlaps an owned domain
(a perspective over the service's own events) is still excluded silently, because that exclusion is
the design and nothing the consumer wrote is being ignored.

### Why this matters

Owned-command suppression keeps a service from flooding its own inbox topic with commands only it can
handle — the command is dispatched to the local receptor directly and never makes a broker round-trip.
Owned *events*, by contrast, must broadcast: other services (e.g. a BFF projecting the domain, a
notifications service reacting to it) subscribe to them. The originating service also receives its own
event back from the broker, which is where echo suppression comes in.

## Absorbed namespaces {#absorbed-namespaces}

`AbsorbNamespaces` declares event namespaces whose events this service keeps in its own event store
whether or not anything here consumes them yet. The usual reason is a feature that has not shipped: a
perspective added in a later release can rebuild from every event the service has received since the
namespace was absorbed, instead of starting from the day it was deployed.

```csharp{title="Absorb a namespace nothing here consumes yet" description="Events in an absorbed namespace are stored as live inbox rows and copied into the local event store even with no receptor or perspective for them, so a perspective added later can rebuild from them." category="Architecture" difficulty="INTERMEDIATE" tags=["Dispatcher", "Routing", "Absorb", "EventStore"] tests=["AbsorbedEventReachesEventStoreTests.AnUnconsumedEventInAnAbsorbedNamespace_IsCopiedIntoTheEventStoreAsync", "AbsorbedEventReachesEventStoreTests.AnUnconsumedEventOutsideTheAbsorbedNamespaces_IsNotCopiedAsync", "ReceiveConsumerGateTests.NoConsumer_InAnAbsorbedNamespace_KeepsTheMessageAsync"]}
.WithRouting(routing => {
  routing.SubscribeToNamespaceOf<OrderPlacedEvent>();   // consumed here today
  routing.AbsorbNamespaces("app.contracts.shipping");   // no consumer yet; kept for a later perspective
})
```

What absorption changes, from arrival to dispatch:

- **On receive, the row is stored live.** An event nothing on the service consumes is normally stored
  settled as `no_local_consumer` and never claimed (see
  [skipped messages](../../messaging/transports/transport-consumer#skipped-messages)). An event in an
  absorbed namespace is exempt: it is stored as an ordinary inbox row even when no receptor, lifecycle
  receptor or perspective here consumes it.
- **The claim copies it into the event store.** Claiming a live event row copies it into the local event
  store, exactly as for an event with a consumer. That stored copy is what a perspective added later
  rebuilds from.
- **Composite children are kept.** A child of a [composite](../messaging/composite-events) whose type
  is in an absorbed namespace is kept at expansion, so it reaches the event store too, instead of being
  dropped as unsubscribed.
- **At dispatch, the row is settled on its first claim.** With nothing to hand the event to, the
  dispatch gate completes the row the first time it is claimed: no handler runs, nothing is retried and
  nothing is dead-lettered. The skip is logged as `NoLocalConsumer` at Debug, because it is the expected
  steady state of an absorbed namespace.

Both consumer workers (the transport consumer and the Service Bus consumer) reach this decision through
one shared gate. The gate first asks the receptor registries (compile-time consumers, runtime receptors
and composites), and only when they find no consumer asks the shared message-discard policy, which owns
the absorbed-namespace match. A host without the worker pipeline, and so without a discard policy, keeps
the registry-only decision. The namespace is taken from the event's type name, not from the topic or
queue it arrived on, so it matches the same way on every transport.

**A tag hook keeps its types.** The discard policy also keeps an event that carries a tag this host registered a
[tag hook](../messages/message-tags#configuration) for (`core.Tags.UseHook<TTag, THook>()`), wherever the tag was
declared, including a shared contracts assembly this service's generator never scanned. The default registration reads
the host's tag hooks from its core options, so nothing is registered by hand, and the excluded-event-types startup
check reads the same hooks: a type the receive gate keeps for a tag hook is a type that cannot be excluded. Before
[#2854](https://github.com/whizbang-lib/whizbang/issues/2854) the default registration missed the hooks, so such an
event was skipped as `NoLocalConsumer` and its hook never ran; after upgrading, a service with a tag hook may keep
events it used to skip.
{verified: ExcludedEventTypeTagHookTests.DefaultDiscardPolicy_HookRegisteredInCoreOptions_ReceiveGateKeepsTheTaggedTypeAsync, ExcludedEventTypeTagHookTests.DefaultDiscardPolicy_AndExcludedEventTypeCheck_AgreeOnWhatATagHookKeepsAsync}
{verified: ReceiveConsumerGateTests.NoConsumer_InAnAbsorbedNamespace_KeepsTheMessageAsync, ReceiveConsumerGateTests.NoConsumer_OutsideTheAbsorbedNamespaces_IsUnconsumedAsync, ReceiveConsumerGateTests.NoConsumer_AndNoPolicy_IsUnconsumedAsync, ReceiveConsumerGateTests.CompileTimeConsumer_KeepsTheMessageAsync, ReceiveConsumerGateTests.RuntimeReceptor_KeepsTheMessageAsync, ReceiveConsumerGateTests.Composite_KeepsTheMessageAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AnUnconsumedEventInAnAbsorbedNamespace_IsStoredLive_SoTheEventStoreCapturesItAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AnUnconsumedEventOutsideTheAbsorbedNamespaces_IsStillStoredSettledAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AnAbsorbedEventWithALocalConsumer_IsStoredLiveAsBeforeAsync, ServiceBusConsumerWorkerDropGateTests.HandleMessage_UnconsumedEventInAnAbsorbedNamespace_IsStoredLive_SoTheEventStoreCapturesItAsync, ServiceBusConsumerWorkerDropGateTests.HandleMessage_UnconsumedEventOutsideTheAbsorbedNamespaces_IsStillStoredSettledAsync, ServiceBusConsumerWorkerDropGateTests.HandleMessage_AbsorbedEventWithALocalConsumer_IsStoredLiveAsBeforeAsync, InboxDispatchWorkerCompositeCommitTests.Composite_ChildInAnAbsorbedNamespace_WithNoLocalConsumer_IsKeptAtExpansionAsync, MessageDiscardPolicyTests.EvaluateInbox_UnconsumedType_OnAbsorbedNamespace_IsSkippedAsRoutine_NotAsRegistryDriftAsync}

```mermaid{caption="An unconsumed event in an absorbed namespace is stored live, copied into the event store by the claim, and settled at dispatch on its first claim; outside an absorbed namespace it is stored settled and never copied." tests=["AbsorbedEventReachesEventStoreTests.AnUnconsumedEventInAnAbsorbedNamespace_IsCopiedIntoTheEventStoreAsync", "AbsorbedEventReachesEventStoreTests.AnUnconsumedEventOutsideTheAbsorbedNamespaces_IsNotCopiedAsync"]}
flowchart TD
    R["Event received"] --> C{"A consumer<br/>on this service?"}
    C -->|"yes"| L["Stored live"]
    C -->|"no"| A{"Namespace<br/>absorbed?"}
    A -->|"yes"| L
    A -->|"no"| S["Stored settled<br/>(no_local_consumer)"]
    L --> E["Claim copies it<br/>into the event store"]
    E --> D{"Consumer at dispatch?"}
    D -->|"yes"| H["Dispatched"]
    D -->|"no"| K["Settled on first claim<br/>(NoLocalConsumer, Debug)"]

    class R,C,A layer-command
    class L,E layer-event
    class S,K layer-core
    class D,H layer-core
```

**The contract assembly must be loaded.** Absorption assumes the assembly that defines the event's
contract is referenced and loaded by this service, so the event's type is among the event types the
service knows when it starts receiving. An event of a type the service does not know is still stored
settled as `unknown_event_type` and never copied, absorbed or not; the event catalog, not the namespace
declaration, is what makes a row an event the claim can store.

Absorbed namespaces are also exempt from the owned-and-subscribed refusal (see
[Owned and subscribed namespaces](#owned-and-subscribed)), and they are added to the subscription set
after the owned-domain subtraction, so absorbing a namespace also creates its broker binding.

## Transport Echo Suppression {#transport-echo-suppression}

Because owned events are broadcast, the transport (RabbitMQ, Azure Service Bus, …) delivers a copy back
to the **originating** service. Both consumer workers, `TransportConsumerWorker` and `ServiceBusConsumerWorker` (#3295),
recognize these echoes by one shared rule (`ReceiveConsumerGate.EchoOnReceipt`) and store each one **settled**: the
inbox row records the reason (`owned_echo`, `returned_own_event` or `self_echo`) and is never claimed, copied into the
event store or dispatched (see [skipped messages](../../messaging/transports/transport-consumer#skipped-messages)). The
echo is kept as a row so the broker is settled only after something durable holds the message, not dropped unstored as
it was before. Events and commands are suppressed by **different** rules:

| Message | Owned namespace? | Echo detection | Stored settled, not processed? |
|---------|:----------------:|----------------|:----------:|
| Event   | Yes | **Unconditional**: an event in your owned namespace can only have been published by you | Always (`owned_echo`; `returned_own_event` when another service sent it) |
| Event   | No  | None: it's from another service | Never |
| Command | Yes | **Hop-based**: compare the last hop's service name to this service's name | Only on self-echo |
| Command | No  | None: routed to this service intentionally | Never |

Three guard conditions come first: if the service declares **no owned domains**, the incoming namespace is **not
owned**, or the copy is a scheduled publish whose local handling was deferred to its delivery (#1401), the message passes
through untouched.

### Events: always echo

An event whose type lives in an owned namespace is suppressed **regardless of the hop's service name**,
even if a hop claims the event came from another service. Only the namespace owner ever publishes events
in that namespace, so any owned-namespace event arriving from the transport is this service's own: a loopback of an
event it already stored and handled when it published it.

The worker decides "is this an event?" from the event types this service knows (those it consumes and those its
perspectives fold, from `IEventTypeProvider`), **not** from `payload is IEvent`: over the wire the payload is a
`JsonElement`, so a runtime type check would not work. It reads the **payload's** type out of the envelope type the
transport names (``MessageEnvelope`1[[Payload, Assembly]], ...``). Before #3295 it compared the envelope type itself, which
matched only a bare payload name and never a real delivery: a loopback whose last hop named this service was still stored
settled, but by the command rule, as `self_echo`, and an owned event whose last hop named another service was stored live.
No loopback ran its handlers twice; the reason it recorded is what changed, along with the copies that were stored live.
A service whose catalog knows no event falls through to the hop-based check commands use.
{verified: TransportConsumerWorkerStoresBeforeSkippingTests.ALoopbackOfThisServicesOwnEvent_AsTheWireNamesIt_IsStoredSettledAsAnOwnedEchoAsync, TransportConsumerWorkerStoresBeforeSkippingTests.ALoopbackFromAProducerThatNamesNoSource_IsAnOwnedEchoTooAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AScheduledOwnEvent_DeliveredBackToBeHandledHere_IsStoredLiveAsync, ServiceBusConsumerWorkerEchoTests.WithNoEventCatalog_AnOwnEventLoopback_IsJudgedByItsLastHop_AsACommandIsAsync}

### An owned event under another service's name {#returned-own-event}

An owned event **attributed to another service** (its envelope's source service is neither empty nor this service) was
sent back by a service that only received it (#3246). It is stored settled with the reason `returned_own_event`, logged at
Warning naming the event, the origin and the sending service, and counted under that reason. While this service's own id
is not known it cannot be told from a loopback, and is stored settled as `owned_echo`. A command of an owned namespace
from another service is not this case. See
[an event this service wrote comes back](../../resilience/stream-integrity#an-event-this-service-wrote-comes-back), which
covers a composite's children too.
{verified: TransportConsumerWorkerStoresBeforeSkippingTests.AnOwnEventAttributedToAnotherService_IsStoredSettled_AsReturned_AndLoggedNamingTheSenderAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AnOwnEventFromAnotherService_WhenThisServicesIdIsUnknown_IsNotRefusedAsReturnedAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AnOwnCommandFromAnotherService_IsNotRefusedAsReturnedAsync}

### The Service Bus consumer worker applies the same rules {#service-bus-consumer-worker-receive-rules}

`ServiceBusConsumerWorker` is a worker a host registers itself. Since #3295 it applies the transport consumer's receive
rules from the same gate: a message directed at another service is stored settled as `foreign_target`, and the echo rules
above decide an owned event or command, with its owned domains taken from the host's `RoutingOptions`. A scheduled own
event is handled at its delivery, and another service's command of an owned namespace is handled.
{verified: ServiceBusConsumerWorkerEchoTests.ALoopbackOfThisServicesOwnEvent_IsStoredSettledAsAnOwnedEchoAsync, ServiceBusConsumerWorkerEchoTests.ThisServicesOwnEvent_AttributedToAnotherService_IsStoredSettledAsReturnedAsync, ServiceBusConsumerWorkerEchoTests.ThisServicesOwnCommand_SentBackToIt_IsStoredSettledAsASelfEchoAsync, ServiceBusConsumerWorkerEchoTests.AMessageDirectedAtAnotherService_IsStoredSettledAsAForeignTargetAsync, ServiceBusConsumerWorkerEchoTests.AScheduledOwnEvent_DeliveredBackToBeHandledHere_IsStoredLiveAsync, ServiceBusConsumerWorkerEchoTests.AnotherServicesCommand_OfThisServicesNamespace_IsStoredLiveAsync}

### Commands: hop-based self-echo

A command in an owned namespace **may** legitimately arrive from another service (cross-service command
dispatch — e.g. a BFF sending a command into another service's domain). So commands use a last-hop
service-name check:

- Last hop's service name **equals** this service → self-echo → stored settled, not processed.
- Last hop's service name **differs** → legitimate cross-service command → process.

```mermaid{caption="Transport echo suppression: an owned-namespace event echoed back to the originating service is stored settled and never processed, unconditionally, while an owned-namespace command is suppressed only on a self-echo (last hop equals this service); genuine cross-service commands pass through." tests=["TransportConsumerWorkerStoresBeforeSkippingTests.ALoopbackOfThisServicesOwnEvent_AsTheWireNamesIt_IsStoredSettledAsAnOwnedEchoAsync", "TransportConsumerWorkerStoresBeforeSkippingTests.AnEchoOfThisServicesOwnCommand_IsStoredAsync"]}
graph TB
    E["Event published by OrderService (owns &quot;App.Contracts.Orders&quot;)"]
    EL["Local fast path: OrderService processes immediately"]
    ET["Transport broadcast"]
    ET1["arrives at OrderService inbox → STORED SETTLED (owned event echo, unconditional)"]
    ET2["arrives at BFF inbox → PROCESSED (cross-service delivery)"]

    CA["Command sent by BFF into OrderService's owned namespace"]
    CA1["arrives at OrderService inbox → PROCESSED (last hop = &quot;BFF&quot; ≠ &quot;OrderService&quot;)"]

    CB["Command emitted by OrderService into its own namespace, echoed back"]
    CB1["arrives at OrderService inbox → STORED SETTLED (last hop = &quot;OrderService&quot;, self-echo)"]

    E --> EL
    E --> ET
    ET --> ET1
    ET --> ET2
    CA --> CA1
    CB --> CB1

    style EL fill:#d4edda,stroke:#28a745
    style ET2 fill:#d4edda,stroke:#28a745
    style CA1 fill:#d4edda,stroke:#28a745
    style ET1 fill:#f8d7da,stroke:#dc3545
    style CB1 fill:#f8d7da,stroke:#dc3545
```

Both paths log at `Debug`: an owned-event echo logs *"Owned event echo stored settled without
processing: {MessageType} (owned events never arrive from external services)"*, and a command self-echo
logs *"Self-echo stored settled without processing: {MessageType} from {ServiceName}"*. Each is counted
by `whizbang.transport.inbox.messages_discarded` with `reason` = `owned_echo` or `self_echo`. A returned own event logs at
`Warning` instead and counts under `returned_own_event`.
{verified: TransportConsumerWorkerStoresBeforeSkippingTests.ALoopbackOfThisServicesOwnEvent_AsTheWireNamesIt_IsStoredSettledAsAnOwnedEchoAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AnEchoOfThisServicesOwnCommand_IsStoredAsync}

### Explicit routing wrappers

Receptors control cascade routing by returning `Route.Local(...)`, `Route.Outbox(...)`,
`Route.Both(...)`, `Route.EventStoreOnly(...)`, `Route.LocalNoPersist(...)`, or `Route.None()` from
`Whizbang.Core.Dispatch.Route`. These wrappers set the `DispatchModes` the cascade paths above consume;
an unwrapped return value uses the default cascade mode (`Outbox`). Because the owned-command downgrade
excludes events, an owned event returned unwrapped or published via `PublishAsync` already reaches the
transport — you do **not** need `Route.Outbox(...)`/`Route.Both(...)` to force it.

### Related

- [Namespace-Based Routing](#routing-options) — the command/event routing model this builds on.
- [Transport Consumer](../../messaging/transports/transport-consumer.md) — where the consumer-side echo
  check runs, plus subscription resilience and recovery.
- Source: `Dispatcher._isOwnedNamespace` / `_dispatchByModeAsync` / `CascadeMessageAsync` /
  `_resolveEventTopic` (`src/Whizbang.Core/Dispatcher.cs`); `TransportConsumerWorker._ownedEchoDiscard`
  / `_isSelfEcho` / `_isKnownEventType` (`src/Whizbang.Core/Workers/TransportConsumerWorker.cs`).
- Tests: `DispatcherOwnedDomainTests`, `TransportConsumerWorkerOwnedEventDiscardTests`,
  `TransportConsumerWorkerStoresBeforeSkippingTests`.

## Command Ownership and Ownership Drift {#ownership-drift}

A command type has one owner. Events fan out to every interested service, but a command is handled
by exactly one. With per-namespace command inboxes (`NamespaceInboxStrategy`, which is what
`new RoutingOptions()` uses and what `Inbox.UseNamespaceInboxes()` selects), every service that handles
a command of a namespace subscribes to that namespace's inbox, named `inbox.<contract-namespace>` in
lowercase, [filtered to exactly the command types it handles](#command-inbox-type-filter). A second
subscriber filtered that way is the topology working. A second subscriber that matches more than its
exact command types (the whole namespace, or everything) receives the owner's commands and may handle
them twice.
{verified: RoutingOptionsTests.Inbox_DefaultStrategy_IsPerNamespaceInboxesAsync, NamespaceInboxStrategyTests.GetSubscriptions_HandledCommandNamespaces_OnePerDistinctNamespaceAsync, NamespaceInboxStrategyTests.GetSubscriptions_PerNamespaceInbox_FiltersToTheHandledCommandTypesAsync, NamespaceInboxStrategyTests.GetSubscriptions_PerNamespaceSubscriptions_CarryOwnedCommandInboxMarkerAsync}

Whizbang checks this rule twice: at build time for receptors compiled together, and at startup for
services built separately.

### At build time: WHIZ151

Analyzer [WHIZ151](../../operations/diagnostics/whiz151) reports an **error** when two or more
different concrete classes in one compilation are inbox receptors (`IReceptor<TCommand>`, with or
without a response, or `ISyncReceptor<TCommand>`) for the same command type. It is reported on every
claiming class. Receptors for events, queries and framework system commands are not claims, nor are
abstract classes, one class implementing both the async and sync surface, and lifecycle receptors
whose `[FireAt(...)]` stages are all inbox, perspective or lifecycle-completion stages. The analyzer
cannot see another service's code, so a duplicate owner in a separately built service is left to the
startup check below.
{verified: CommandOwnershipAnalyzerTests.TwoReceptorClasses_SameCommand_ReportsWhiz151OnEachAsync, CommandOwnershipAnalyzerTests.SyncAndAsyncReceptors_DifferentClasses_SameCommand_ReportsAsync, CommandOwnershipAnalyzerTests.TwoReceptorClasses_SameEvent_IsSilentAsync, CommandOwnershipAnalyzerTests.LifecycleOnlyReceptors_SameCommand_AreSilentAsync, CommandOwnershipAnalyzerTests.OneClass_BothReceptorSurfaces_SameCommand_IsSilentAsync, CommandOwnershipAnalyzerTests.FrameworkSystemCommands_Duplicates_AreSilentAsync, CommandOwnershipAnalyzerTests.AbstractReceptorBase_PlusOneConcrete_IsSilentAsync}

### At startup: the topology drift check

When the transport provisions the inbox subscriptions for a service, it inspects each **owned
command inbox** (the per-namespace entities above) before claiming it. The shared `inbox` entity and
the system broadcast inbox `inbox.whizbang` carry every service's subscription by design and are never
checked.

**Azure Service Bus.** The provisioner lists every subscription on the command inbox topic with
`IServiceBusAdminClient.GetSubscriptionsAsync(topicName)` and reads each foreign subscription's rules. A
subscription whose every rule is a SQL filter of exact subject matches (`sys.Label LIKE '<subject>'`
clauses joined by `OR`, with no wildcard) is a service handling some of the namespace's commands, and
is not drift. Anything else is drift: the match-all `$Default` rule, a wildcard such as
`sys.Label LIKE 'myapp.orders.commands.%'`, an extra clause such as `OR 1=1`, any other kind of filter,
or no rules at all. A subscription this service created on an earlier boot is not drift.
{verified: ServiceBusInfrastructureProvisionerManifestTests.ProvisionManifest_CommandInbox_ForeignSubscriptionFilteredToExactTypes_IsNotDriftAsync, ServiceBusInfrastructureProvisionerManifestTests.ProvisionManifest_CommandInbox_ForeignSubscriptionMatchingTheNamespace_IsDriftAsync, ServiceBusInfrastructureProvisionerManifestTests.ProvisionManifest_CommandInbox_ForeignSubscriptionWithTheMatchAllDefaultRule_IsDriftAsync, ServiceBusInfrastructureProvisionerManifestTests.ProvisionManifest_CommandInbox_ForeignSubscriptionWithACorrelationRule_IsDriftAsync, ExactSubjectFilterClassificationTests.AnythingElse_IsNotExactAsync, ServiceBusInfrastructureProvisionerManifestTests.ProvisionManifest_OwnedCommandInbox_OwnSubscriptionOnly_NoDriftAsync, ServiceBusInfrastructureProvisionerManifestTests.ProvisionManifest_SharedEntities_NeverDriftCheckedAsync}

`GetSubscriptionsAsync` has a default interface implementation that returns no subscriptions, so a
custom `IServiceBusAdminClient` that does not override it compiles but turns the check off. The
built-in `ServiceBusAdminClientWrapper` overrides it with the real listing.

**RabbitMQ.** AMQP cannot list the queues bound to an exchange, or another queue's bindings. The only
observable is that the command inbox exchange already exists while this service's own queue for it does
not, and with type-filtered subscriptions that is what a second service handling some of the
namespace's commands legitimately leaves behind. It cannot be told apart from a match-all subscriber, so
it is logged at Information and never recorded as drift; RabbitMQ records no ownership drift.
{verified: RabbitMQInfrastructureProvisionerManifestTests.ProvisionManifest_CommandInboxExchangeExistsWithoutOurQueue_IsNotDriftAsync, RabbitMQInfrastructureProvisionerManifestTests.ProvisionManifest_OwnedInboxExchangeAndOurQueueExist_NoDriftAsync}

**What a finding does.** Each foreign subscription that is not filtered to exact command types is logged
at `Error` level and recorded in the singleton `TopologyDriftState` as a
`TopologyDriftFinding(Entity, ObservedSubscription, Detail)`: the topic, the foreign subscription, and a
short diagnosis. The check never blocks startup: the service still creates its own subscription and runs. If
listing the subscriptions fails, the check is skipped for that entity with a `Debug` log line and
provisioning continues.
{verified: ServiceBusInfrastructureProvisionerManifestTests.ProvisionManifest_OwnedCommandInbox_ForeignSubscription_RecordsDriftAsync, ServiceBusInfrastructureProvisionerManifestTests.ProvisionManifest_OwnershipDriftCheck_EnumerationFails_LogsAndContinuesAsync, TopologyDriftStateTests.State_Findings_SnapshotsInRecordOrderAsync}

**Health.** Both transports register `TopologyDriftHealthSource`, an `IWhizbangHealthSource` for the
component named `topology` (see [Managed-Resource Health](../../resilience/managed-resource-health)).
It reports `Operational` while no finding exists, and `Degraded`, never faulted, once any finding is
recorded, with a detail that names each command inbox and the foreign subscription on it. Findings
are kept for the life of the process, so the drift stays visible after the startup log has scrolled
away. `Degraded` maps to readiness `Degraded` (HTTP 200, the instance stays in rotation) and liveness
`Healthy` under both built-in health policies, so drift is visible on dashboards and never restarts or
removes an instance.
{verified: TopologyDriftStateTests.HealthSource_NoFindings_ReportsOperationalAsync, TopologyDriftStateTests.HealthSource_WithFinding_ReportsDegradedWithDetailAsync, TopologyDriftStateTests.HealthSource_Component_IsTopologyAsync}

To clear drift, find the foreign subscription that matches more than its service's command types. Usually
it was provisioned before the type filter by a service on an earlier version: upgrading that service, or
re-provisioning its subscription, replaces the rule. If the other service really handles the same command,
make one service the owner: remove the other service's receptor for the command (or turn it into a
lifecycle observer with `[FireAt(...)]`). The health component returns to `Operational` on
the next start once nothing foreign is found.

## Broker Integration

### RabbitMQ

- **Commands (default)**: One exchange per command namespace, `inbox.<contract-namespace>`, bound to each handling service's queue `<service>-inbox.<contract-namespace>` with one binding per command type that service handles
- **Directed integrity traffic**: One exchange per service, `inbox.whizbang.service.<service>`, bound to that service's queue
- **Commands (legacy shared inbox)**: Single "inbox" exchange with routing key pattern matching
- **Events**: One exchange per namespace with topic routing

```
Exchange: inbox.myapp.users.commands
  → queue: user-service-inbox.myapp.users.commands

Legacy shared inbox:
Exchange: inbox
  Binding: myapp.users.commands.# → queue: user-service-inbox
  Binding: myapp.inventory.commands.# → queue: inventory-service-inbox

Exchange: myapp.orders.events
  Binding: # → queue: user-service-orders
  Binding: # → queue: bff-orders
```

### Azure Service Bus

- **Commands (default)**: One topic per command namespace, `inbox.<contract-namespace>`, with a subscription per handling service, each filtered to the command types that service handles
- **Directed integrity traffic**: One topic per service, `inbox.whizbang.service.<service>`, with that service's subscription on it
- **Commands (legacy shared inbox)**: Single "inbox" topic with CorrelationFilter on routing key
- **Events**: One topic per namespace with subscriptions

```
Topic: inbox.myapp.users.commands
  Subscription: user-service-inbox.myapp.users.commands

Legacy shared inbox:
Topic: inbox
  Subscription: user-service (filter: RoutingKey LIKE 'myapp.users.commands.%')
  Subscription: inventory-service (filter: RoutingKey LIKE 'myapp.inventory.commands.%')

Topic: myapp.orders.events
  Subscription: user-service
  Subscription: bff
```

## Best Practices

### 1. Use Consistent Namespace Conventions

```csharp{title="Use Consistent Namespace Conventions" description="Use Consistent Namespace Conventions" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Consistent", "Namespace"] unverified="namespace-convention guidance (counter-example)"}
// ✅ GOOD: Clear, hierarchical namespaces
namespace MyApp.Users.Commands;
namespace MyApp.Users.Events;
namespace MyApp.Orders.Commands;
namespace MyApp.Orders.Events;

// ❌ BAD: Flat or inconsistent namespaces
namespace MyAppCommands;
namespace OrderEvents;
```

### 2. Prefer Strongly-Typed Configuration

```csharp{title="Prefer Strongly-Typed Configuration" description="Prefer Strongly-Typed Configuration" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Prefer", "Strongly-Typed"] unverified="best-practice guidance (typo counter-example)"}
// ✅ GOOD: Strongly-typed, refactor-safe
opts.OwnNamespaceOf<CreateUserCommand>()
    .SubscribeToNamespaceOf<OrderCreatedEvent>();

// ❌ BAD: Magic strings, typo-prone
opts.OwnDomains("myapp.users.comands");  // Typo won't be caught until runtime
```

### 3. Let Auto-Discovery Do the Work

```csharp{title="Let Auto-Discovery Do the Work" description="Let Auto-Discovery Do the Work" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Dispatcher", "Let", "Auto-Discovery"] unverified="best-practice guidance (counter-example)"}
// ✅ GOOD: Events discovered automatically
public class OrderSummaryPerspective : IPerspectiveFor<OrderSummary, OrderCreatedEvent> {
  // Auto-subscribes to "myapp.orders.events"
}

// ❌ BAD: Manually subscribing to everything
opts.SubscribeTo("myapp.orders.events");
opts.SubscribeTo("myapp.payments.events");
opts.SubscribeTo("myapp.users.events");
// ... 20 more manual subscriptions
```

### 4. Use Manual Subscriptions for Cross-Cutting Concerns

```csharp{title="Use Manual Subscriptions for Cross-Cutting Concerns" description="Use Manual Subscriptions for Cross-Cutting Concerns" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Manual", "Subscriptions"] tests=["RoutingOptionsTests.SubscribeTo_WithSingleNamespace_AddsNamespaceAsync"]}
// ✅ GOOD: Manual subscription for audit/logging service
services.Configure<RoutingOptions>(opts => {
  opts.SubscribeTo("myapp.*.events");  // All events for auditing
});
```

### 5. Validate Subscriptions at Startup

```csharp{title="Validate Subscriptions at Startup" description="Validate Subscriptions at Startup" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Dispatcher", "Validate", "Subscriptions"] tests=["EventSubscriptionDiscoveryTests.DiscoverEventNamespaces_WithRegistry_CombinesAutoAndManualAsync"]}
// Ensure all expected namespaces are subscribed
var discovery = services.GetRequiredService<EventSubscriptionDiscovery>();
var namespaces = discovery.DiscoverEventNamespaces();

logger.LogInformation(
    "Subscribed to {Count} event namespaces: {Namespaces}",
    namespaces.Count,
    string.Join(", ", namespaces)
);
```

## Poison messages {#poison-messages}

The receive gate accepts a message until it is stored. It never quarantines a message because of its
age: a backlog ages every message in it, so age alone is not a failure. A message first enqueued longer
ago than the age threshold (`Whizbang:Routing:PoisonMessages:AgeThreshold`; by default lock renewal ×
delivery attempts, at least 30 minutes) is stored like any other, counted on the
`whizbang.message.aged_on_receive` counter (tagged `gate`, `transport` and the topic/subscription or
queue) and logged as a warning.

Redelivery loops are bounded after storage. Every redelivery of a stored message raises its durable
observation count before any handler runs, including a Service Bus session lock-loss storm where the
broker's delivery count stays at 1. Once the count reaches `MaxDurableObservations` (default 10) and the
message has been claimed at least once, the inbox gate dead-letters it with `PoisonRedeliveryLoop`. A
message that was never claimed is not quarantined, so broadcast fan-out is not mistaken for a loop.

{verified: TransportConsumerWorkerPoisonQuarantineTests.Batch_ControlPlaneMessageObservedPastTheBound_IsNotMovedToDeadLettersAsync, TransportConsumerWorkerPoisonQuarantineTests.Batch_DomainMessageBesideAControlPlaneMessage_IsStillQuarantinedAsync, TransportConsumerWorkerPoisonQuarantineTests.Batch_RedeliveryObservationsPastBound_MovesTheInboxRowToDeadLettersAsync}

**Control-plane traffic is never quarantined by observations.** An
[integrity checkpoint](../../resilience/stream-integrity#phase-b-continuity-checkpoints-fast-drop-detection) is
published once per topic of its origin's owned types, and every copy carries the same message id, so the inbox stores
it once and handles it once. A consumer subscribed to ten of those topics still observes that id ten times, while the
first copy is being handled, so the count reaches the bound after one claim. That is fan-out, not a redelivery loop.
Quarantining it moved the checkpoint to dead letters and took its row from the handler, so the origin was reported as
not checkpointing. Control-plane messages (checkpoints, manifests, repair and redelivery requests) past the bound are
therefore left in place and logged at Debug. This matches the dead-letter boundary, which already drops control-plane
traffic rather than storing it: the next cycle re-derives it. A control-plane message that keeps failing is still
ended by the inbox attempt bound. Domain messages are quarantined as before.

Without a trustworthy first-enqueue timestamp (for example a RabbitMQ message from a foreign publisher),
aged messages are not reported, and the poison-detection health component shows the surface degraded.

A custom `IPoisonMessageDetector` can still return `MessageAgeExceeded`; the default detector no longer
does. `IPoisonMessageDetector.RecordAgedOnReceive` has a no-op default, so existing detectors compile
unchanged.

## Related Documentation

- [Transport Consumer](../../messaging/transports/transport-consumer.md) - Auto-generated transport subscriptions
- [System Events](../events/system-events.md) - System-level event auditing
- [Security](../security/security.md) - Permissions and access control
- [Scoping](../../apis/graphql/scoping.md) - Multi-tenancy and data isolation

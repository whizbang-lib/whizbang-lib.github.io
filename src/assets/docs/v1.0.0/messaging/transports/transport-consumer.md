---
title: Transport Consumer
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Core Concepts
description: >-
  Configure transport message consumption with auto-generated subscriptions,
  subscription resilience, and connection recovery support
tags: 'transport, consumer, explicit-destinations, whiz502, subscriptions, resilience, messaging, broker-filtering, excluded-event-types'
codeReferences:
  - src/Whizbang.Core/Workers/TransportConsumerBuilderExtensions.cs
  - src/Whizbang.Core/Workers/TransportConsumerWorker.cs
  - src/Whizbang.Core/Workers/TransportBatchCollector.cs
  - src/Whizbang.Core/Workers/TransportBatchGuard.cs
  - src/Whizbang.Core/Workers/TransportBatchOptions.cs
  - src/Whizbang.Core/Workers/InboxStoreIsolation.cs
  - src/Whizbang.Core/Transports/InProcessTransport.cs
  - src/Whizbang.Core/Resilience/SubscriptionResilienceOptions.cs
  - src/Whizbang.Core/Resilience/SubscriptionState.cs
  - src/Whizbang.Core/Resilience/SubscriptionStatusChangedEventArgs.cs
  - src/Whizbang.Core/Resilience/SubscriptionRetryHelper.cs
  - src/Whizbang.Core/Observability/TransportMetrics.cs
  - src/Whizbang.Core/Transports/ITransportWithRecovery.cs
  - src/Whizbang.Core/Messaging/InboxReceiveDiscard.cs
  - src/Whizbang.Core/Transports/ReceivedEnvelopeReader.cs
  - src/Whizbang.Data.Postgres/Migrations/242_SkippedArrivalsAreStoredSettled.sql
  - src/Whizbang.Data.Postgres/Migrations/368_DiscardedArrivalsKeepNoBody.sql
  - src/Whizbang.Core/Workers/ReceiveConsumerGate.cs
  - src/Whizbang.Core/Workers/ServiceBusConsumerWorker.cs
  - src/Whizbang.Core/Routing/MessageDiscardPolicy.cs
  - src/Whizbang.Core/Workers/NoTransportConfiguredNotice.cs
  - src/Whizbang.Core/Workers/TransportConsumerWorker.cs
  - src/Whizbang.Core/RunControl/WhizbangRunPermit.cs
  - src/Whizbang.Core/Transports/BrokerFilteringMode.cs
  - src/Whizbang.Core/Transports/BrokerFilteringOptions.cs
  - src/Whizbang.Core/Transports/BrokerFilteringStatus.cs
  - src/Whizbang.Core/Transports/BrokerExclusionNotAppliedReason.cs
  - src/Whizbang.Core/Transports/IBrokerExclusionSupport.cs
  - src/Whizbang.Core/HealthChecks/BrokerFilteringHealthCheck.cs
  - src/Whizbang.Core/Routing/TransportSubscriptionBuilder.cs
  - src/Whizbang.Generators/Analyzers/TransportConsumerHostingAnalyzer.cs
testReferences:
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/TransportConsumerBuilderExtensionsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/TransportConsumerBuilderExtensionsServiceNameTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerResilienceTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerSubscriptionStatusChangedTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerConnectionRecoveryTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerRecoveryStormTests.cs
  - tests/Whizbang.Core.Tests/Resilience/SubscriptionResilienceOptionsTests.cs
  - tests/Whizbang.Core.Component.Tests/Resilience/SubscriptionRetryHelperTests.cs
  - tests/Whizbang.Core.Component.Tests/Resilience/SubscriptionRetryHelperDisconnectWindowTests.cs
  - tests/Whizbang.Core.Component.Tests/Resilience/SubscriptionRetryHelperReconnectBackoffTests.cs
  - tests/Whizbang.Core.Tests/HealthChecks/SubscriptionHealthCheckTests.cs
  - tests/Whizbang.Core.Tests/Observability/ServiceInstanceProviderTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportBatchCollectorTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportBatchCollectorFailureTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxStoreIsolationTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerUnstorableMessageTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperInboxStoreRefusalTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxStoreRefusalSqlTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/TransportBatchGuardTests.cs
  - tests/Whizbang.Core.Component.Tests/Shutdown/BatcherShutdownTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerBodyOffloadTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerStoresBeforeSkippingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxDiscardedOnReceiveSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxDiscardedOnReceiveKeepsNoBodySqlTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Transports/ReceivedEnvelopeReaderTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ReceiveConsumerGateTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/MessageDiscardPolicyTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ServiceBusConsumerWorkerDropGateTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/AbsorbedEventReachesEventStoreTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/TransportConsumerWithoutATransportTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWithoutATransportStartupTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerRunPermitTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ServiceBusConsumerWorkerRunPermitTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RunPermitAuditTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/BrokerFilteringTests.cs
  - tests/Whizbang.Transports.AzureServiceBus.Tests/ServiceBusBrokerExclusionSupportTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Tests/RabbitMQBrokerExclusionSupportTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/TransportConsumerExplicitDestinationsTests.cs
  - tests/Whizbang.Generators.Tests/Analyzers/TransportConsumerHostingAnalyzerTests.cs
lastMaintainedCommit: '01f07906'
---

# Transport Consumer

The transport consumer automatically subscribes to message broker destinations and processes incoming messages. When combined with `WithRouting()`, subscriptions are auto-generated from your routing configuration.

## Overview

The `AddTransportConsumer()` extension method:

1. **Auto-generates subscriptions** from `RoutingOptions` configured via `WithRouting()`
2. **Registers `TransportConsumerOptions`** with populated destinations
3. **Starts `TransportConsumerWorker`** as a hosted service when a transport is registered (see [A host with no message broker](#no-transport))

A host that names its own destinations calls `AddTransportConsumer(destinations)` instead; see [Explicit destinations](#explicit-destinations). `AddTransportConsumer` in one of its forms is the only way to host the worker ([WHIZ502](../../operations/diagnostics/whiz502)).

## Auto-Configuration {#auto-configuration}

The recommended approach chains `WithRouting()` and `AddTransportConsumer()`:

```csharp{title="Auto-Configuration" description="The recommended approach chains WithRouting() and AddTransportConsumer():" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Auto-Configuration", "Auto-configuration"] tests=["TransportConsumerBuilderExtensionsTests.AddTransportConsumer_AutoPopulatesInboxDestination_FromOwnDomainsAsync", "TransportConsumerBuilderExtensionsTests.AddTransportConsumer_AutoPopulatesEventDestinations_FromSubscribeToAsync"]}
services.AddWhizbang()
    .WithRouting(routing => {
        routing
            .OwnDomains("myapp.orders.commands")
            .SubscribeTo("myapp.payments.events")
            .Inbox.UseSharedTopic("inbox");
    })
    .WithEFCore<OrderDbContext>()
    .WithDriver.Postgres
    .AddTransportConsumer();
```

This auto-generates subscriptions:
- **Inbox subscription** from `OwnDomains()` - Filters commands by namespace pattern
- **Event subscriptions** from `SubscribeTo()` - Subscribes to each namespace topic
- **Auto-discovered events** from perspectives and receptors

### What Gets Generated

For the configuration above, `AddTransportConsumer()` generates:

| Destination | Address | Routing Key |
|-------------|---------|-------------|
| Inbox | `inbox` | `myapp.orders.commands.#` |
| Payment Events | `myapp.payments.events` | `#` |

If your service has perspectives or receptors that handle events from other namespaces, those are automatically discovered and added.

## Additional Destinations {#additional-destinations}

Add custom destinations beyond auto-generated ones:

```csharp{title="Additional Destinations" description="Add custom destinations beyond auto-generated ones:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Additional", "Destinations"] tests=["TransportConsumerBuilderExtensionsTests.AddTransportConsumer_WithAdditionalDestinations_IncludesThemAsync", "TransportConsumerBuilderExtensionsTests.AddTransportConsumer_WithMultipleAdditionalDestinations_IncludesAllAsync"]}
services.AddWhizbang()
    .WithRouting(routing => {
        routing.OwnDomains("myapp.orders.commands");
    })
    .AddTransportConsumer(config => {
        // Add custom destination (address + routing key)
        config.AdditionalDestinations.Add(
            new TransportDestination("custom-topic", "custom.events.#"));

        // Add multiple custom destinations
        config.AdditionalDestinations.Add(
            new TransportDestination("audit-events", "#"));
    });
```

Additional destinations are appended after auto-generated ones.

## Explicit destinations {#explicit-destinations}

:::new
`AddTransportConsumer(destinations)` is new ([whizbang#3144](https://github.com/whizbang-lib/whizbang/issues/3144)). Hosting `TransportConsumerWorker` any other way is now a build error, [WHIZ502](../../operations/diagnostics/whiz502).
:::

A host whose topics and subscriptions are named by hand, rather than derived from routing, passes them to
`AddTransportConsumer`. The consumer subscribes to exactly those, in order:

```csharp{title="Explicit destinations" description="AddTransportConsumer(destinations) consumes exactly the destinations the host names, with nothing derived from routing." category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Explicit", "Destinations"] tests=["TransportConsumerExplicitDestinationsTests.ExplicitDestinations_SubscribesToExactlyThoseEvenWithRoutingConfiguredAsync", "TransportConsumerExplicitDestinationsTests.ExplicitDestinations_WithoutRouting_ResolvesAsync"]}
services.AddWhizbang()
    .AddTransportConsumer([
        new TransportDestination("orders", "sub-reporting-orders"),
        new TransportDestination("payments", "sub-reporting-payments"),
    ]);
```

The same form ends a `WithEFCore<T>().WithDriver.Postgres` chain
{verified: TransportConsumerExplicitDestinationsTests.ExplicitDestinations_PerspectiveBuilder_SubscribesToExactlyThoseAndHostsTheWorkerAsync}.

How it differs from the routed `AddTransportConsumer()`:

| | `AddTransportConsumer()` | `AddTransportConsumer(destinations)` |
|---|---|---|
| Destinations | Derived from `WithRouting`: the inbox from `OwnDomains`, event subscriptions from `SubscribeTo` and discovered perspectives and receptors | Exactly the ones named; nothing is derived, even when routing is configured |
| `WithRouting` | Required | Not required (a host that publishes still calls it for its outbox) |
| Routed topology provisioning | Provisions the entities routing derives | Provisions none, so no subscription is left on the broker collecting messages nobody reads |
| Everything else | Registered | Registered, the same |

"Everything else" is what the worker depends on: the resilience, processing and batch options bound from configuration,
the cascader and receptor invoker, the inbox channel, broker filtering and its health check, the `subscriptions` health
check, and the worker itself, hosted at its startup stage and counted in readiness. The host passes container
validation with nothing registered by hand
{verified: TransportConsumerExplicitDestinationsTests.ExplicitDestinations_WiresEverythingTheWorkerNeeds_UnderContainerValidationAsync, TransportConsumerExplicitDestinationsTests.ExplicitDestinations_DoesNotProvisionTheRoutedTopologyAsync}.

The optional `configure` action works as in the routed form: it sets resilience options, and its additional
destinations are appended after the named ones. The list is copied when registered, so changing it afterwards has no
effect, and an empty list is refused at registration, since a consumer with no destination subscribes to nothing
{verified: TransportConsumerExplicitDestinationsTests.ExplicitDestinations_AppliesTheConfiguration_AndAppendsAdditionalDestinationsAsync, TransportConsumerExplicitDestinationsTests.ExplicitDestinations_AreCopiedWhenRegisteredAsync, TransportConsumerExplicitDestinationsTests.ExplicitDestinations_NullOrEmpty_IsRefusedAtRegistrationAsync}.

**Moving from a hand-hosted consumer.** Replace `AddSingleton(new TransportConsumerOptions { ... })` plus
`AddWhizbangWorker<TransportConsumerWorker>()` (or a factory that builds the worker) with
`.AddTransportConsumer([destinations])`, and drop the hand registrations of its dependencies.

## Broker filtering {#broker-filtering}
{verified: BrokerFilteringTests.Options_ByDefault_ExcludeAndFallBackRatherThanFailAsync, BrokerFilteringTests.TransportBrokerFiltering_SectionsDiffer_EachTransportSeesItsOwnAsync, BrokerFilteringTests.TransportBrokerFiltering_NoSectionOrNoTransport_KeepsTheCodeValuesAsync, BrokerFilteringTests.AddTransportConsumer_TwoTransportSections_TheConsumerUsesItsOwnTransportsAsync}

An event subscription can drop the event types this service names in its
[excluded event types](../../fundamentals/dispatcher/routing#excluded-event-types) list at the broker,
before they are delivered. Whether it does is the transport's **broker filtering mode**, set per
transport under `Whizbang:Transports:<transport>:BrokerFiltering` and decided once, at startup, while the
transport consumer builds its event destinations. Each event destination carries the mode its
subscription converges on under the metadata key `TransportSubscriptionBuilder.BrokerFilteringModeMetadataKey`
(`BrokerFilteringMode`), next to the excluded subjects.

| Mode | What the broker delivers | Verified |
|------|--------------------------|----------|
| `Exclude` (default) | Every event on the topic except the excluded types, where the transport can apply the exclusion. A subscription that excludes nothing is not asked about | {verified: BrokerFilteringTests.BuildEventDestinations_ExclusionApplies_KeepsTheSubjectsAndCarriesExcludeAsync, BrokerFilteringTests.BuildEventDestinations_NothingExcluded_CarriesTheConfiguredModeAndAsksNothingAsync} |
| `ReceiveEverything` | Every event on the topic. No broker filtering: the destination carries no excluded subjects, so the subscription converges on its match-all rule, and the receive boundary discards what nothing here consumes. Logged at Information; not reported as a fallback, since it was asked for | {verified: BrokerFilteringTests.BuildEventDestinations_ReceiveEverything_CarriesNoSubjectsAsync} |

A third mode, `Addressed`, is planned: publishers address each event to the services that consume it, so
filtering no longer depends on a list of types (see the [Addressed delivery proposal](/proposals/addressed-delivery)).

```json{title="Broker filtering for the Azure Service Bus transport" description="Keeps the default Exclude mode and makes an exclusion the broker cannot apply fail startup instead of falling back to receiving every event." tests=["BrokerFilteringTests.TransportBrokerFiltering_SectionsDiffer_EachTransportSeesItsOwnAsync"]}
{
  "Whizbang": {
    "Transports": {
      "AzureServiceBus": {
        "BrokerFiltering": {
          "Mode": "Exclude",
          "FailStartupWhenExclusionCannotApply": true
        }
      }
    }
  }
}
```

| Key | Default | Meaning |
|-----|---------|---------|
| `Whizbang:Transports:<transport>:BrokerFiltering:Mode` | `Exclude` | `Exclude` or `ReceiveEverything` |
| `Whizbang:Transports:<transport>:BrokerFiltering:FailStartupWhenExclusionCannotApply` | `false` | Fail startup when an exclusion cannot be applied at the broker, instead of falling back |

Broker filtering is **per transport**: each transport reads only its own
`Whizbang:Transports:<transport>:BrokerFiltering` section, so a host that runs Azure Service Bus and
RabbitMQ can set them differently. The transport consumer uses the settings of the transport whose
`IBrokerExclusionSupport` is registered. Each transport binds its section over its own copy of the code
values: a `BrokerFilteringOptions` instance registered before `AddTransportConsumer`, or the defaults
above. An unconfigured key keeps the code value. See the
[configuration reference](../../operations/configuration/configuration-reference#brokerfilteringoptions).

### When an exclusion cannot be applied {#broker-filtering-fallback}
{verified: BrokerFilteringTests.BuildEventDestinations_FilterTooLong_FallsBackToReceiveEverythingAsync, BrokerFilteringTests.BuildEventDestinations_AbsorbedTopicOnATransportThatExcludes_IsAbsorbedNamespaceAsync, BrokerFilteringTests.BuildEventDestinations_AbsorbedTopicWithNoTransportKnown_FallsBackAsync, BrokerFilteringTests.AddTransportConsumer_ExclusionCannotApply_IsVisibleInTheHealthCheckAsync}

Each transport registers an `IBrokerExclusionSupport` that says, for one subscription's excluded
subjects, whether it can apply them at the broker. When a transport that does exclude at the broker
cannot apply a subscription's exclusion, or the topic is an
[absorbed namespace](../../fundamentals/dispatcher/routing#absorbed-namespaces) (every event on an
absorbed namespace is stored, so none is excluded), that subscription falls back:

- it gets `ReceiveEverything` with no excluded subjects, never a partial rule, and the receive boundary
  discards what nothing here consumes;
- it is recorded in the `whizbang_broker_filtering` [health check](#broker-filtering-health), which reports
  Degraded naming the topic, subscription and reason;
- the `whizbang.transport.exclusion_not_applied` [counter](../../operations/observability/metrics#transport-broker-filtering)
  counts it once, tagged `transport`, `topic`, `subscription` and `reason`;
- a Warning names the topic, subscription, how many types it excludes and the reason.

| Reason (`BrokerExclusionNotAppliedReason`) | `reason` tag | When | Health | Log | Verified |
|--------------------------------------------|--------------|------|--------|-----|----------|
| `FilterTooLong` | `filter_too_long` | The exclusion filter is longer than the broker accepts for one rule: on Azure Service Bus, a SQL filter over 1,024 characters ([filter length limit](azure-service-bus.md#excluded-event-types-length-limit)) | Degraded | Warning | {verified: BrokerFilteringTests.BuildEventDestinations_FilterTooLong_FallsBackToReceiveEverythingAsync, ServiceBusBrokerExclusionSupportTests.WhyExclusionCannotApply_SixtyLongSubjects_IsFilterTooLongAsync} |
| `AbsorbedNamespace` | `absorbed_namespace` | The topic is a namespace this service absorbs: every event on it is stored, so none is excluded at the broker. Reported for a transport that excludes at the broker, or when no transport registered its support; a transport with no broker exclusion reports `TransportHasNoBrokerExclusion` instead | Degraded | Warning | {verified: BrokerFilteringTests.BuildEventDestinations_AbsorbedTopicOnATransportThatExcludes_IsAbsorbedNamespaceAsync, BrokerFilteringTests.BuildEventDestinations_AbsorbedTopicWithNoTransportKnown_FallsBackAsync} |
| `TransportHasNoBrokerExclusion` | `transport_has_no_broker_exclusion` | The transport has no broker-side exclusion at all ([RabbitMQ](rabbitmq.md#excluded-event-types)), on every topic, absorbed namespace or not. This is how the transport works, not a fault | Healthy, listed in the data | Information | {verified: BrokerFilteringTests.BuildEventDestinations_TransportHasNoBrokerExclusion_IsRecordedAsInformationAsync, BrokerFilteringTests.BuildEventDestinations_AbsorbedTopicOnATransportWithoutBrokerExclusion_IsReportedAsSuchAsync, RabbitMQBrokerExclusionSupportTests.WhyExclusionCannotApply_AnyExclusion_IsTransportHasNoBrokerExclusionAsync} |

A transport that registers no `IBrokerExclusionSupport` gets the excluded subjects as they are, in
`Exclude` mode. {verified: BrokerFilteringTests.BuildEventDestinations_NoExclusionSupport_HandsTheSubjectsToTheTransportAsync}

**Failing startup instead.** With `FailStartupWhenExclusionCannotApply: true`, a `FilterTooLong` or
`AbsorbedNamespace` subscription fails startup when the consumer options resolve, with one
`InvalidOperationException` naming every such topic, subscription and reason and the key that asked for
it. The subscription is still recorded first. A transport with no broker exclusion never fails startup
for it. {verified: BrokerFilteringTests.BuildEventDestinations_FailStartup_FilterTooLong_ThrowsNamingTheTopicAndReasonAsync, BrokerFilteringTests.BuildEventDestinations_FailStartup_AbsorbedTopicWithNoTransportKnown_ThrowsAsync, BrokerFilteringTests.AddTransportConsumer_FailStartupConfigured_FailsWhenTheConsumerOptionsResolveAsync, BrokerFilteringTests.BuildEventDestinations_TransportHasNoBrokerExclusion_IsRecordedAsInformationAsync}

**Changing the mode converges again.** The Azure Service Bus provisioning cache keys on the mode, so a
subscription already provisioned in this process is reconciled again when its mode changes.
{verified: AzureServiceBusThrottleRecoveryTests.Subscribe_SameEntityWithADifferentBrokerFilteringMode_ConvergesAgainAsync}

### The `whizbang_broker_filtering` health check {#broker-filtering-health}
{verified: BrokerFilteringTests.Health_NothingRecorded_IsHealthyAsync, BrokerFilteringTests.Health_TransportWithoutBrokerExclusion_IsHealthyAndListsItAsync, BrokerFilteringTests.Health_ExclusionFellBack_IsDegradedNamingTopicSubscriptionAndReasonAsync, BrokerFilteringTests.AddTransportConsumer_RegistersTheBrokerFilteringHealthCheckOnceAsync, BrokerFilteringTests.AddTransportConsumer_TheBrokerFilteringCheck_ToleratesAnAbsentStatusAsync}

`AddTransportConsumer` registers it once, tagged `transport` and `whizbang_broker_filtering`, with no
further setup.

| State | Result |
|-------|--------|
| No subscription recorded | Healthy: excluded event types are applied at the broker where configured |
| Only subscriptions whose transport has no broker exclusion | Healthy, with each one listed in the data |
| Any subscription fell back (`FilterTooLong`, `AbsorbedNamespace`) | Degraded, the description naming each `topic/subscription (reason)` |

Each data entry is keyed `<transport>:<topic>/<subscription>`, and its value gives the reason and how
many excluded event types are delivered and discarded at the receive boundary.

## Complete Worker Setup

A typical worker service includes transport registration, routing, and consumer:

```csharp{title="Complete Worker Setup" description="A typical worker service includes transport registration, routing, and consumer:" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Complete", "Worker"] unverified="end-to-end host composition (real transport registration + host.Run()); the AddTransportConsumer auto-configuration it relies on is verified on the Auto-Configuration example"}
var builder = Host.CreateApplicationBuilder(args);

// 1. Register transport (Azure Service Bus or RabbitMQ)
var serviceBusConnection = builder.Configuration.GetConnectionString("servicebus")
    ?? throw new InvalidOperationException("Connection string not found");
builder.Services.AddAzureServiceBusTransport(serviceBusConnection);

// 2. Configure Whizbang with routing and consumer
builder.Services.AddWhizbang()
    .WithRouting(routing => {
        routing
            .OwnDomains("myapp.orders.commands")
            .SubscribeTo("myapp.payments.events", "myapp.users.events")
            .Inbox.UseSharedTopic("inbox");
    })
    .WithEFCore<OrderDbContext>()
    .WithDriver.Postgres
    .AddTransportConsumer();

// 3. Register generated services
builder.Services.AddReceptors();
builder.Services.AddWhizbangDispatcher();

var host = builder.Build();
host.Run();
```

## Transport Independence

The consumer configuration is transport-agnostic. The same `WithRouting()` and `AddTransportConsumer()` calls work with:

- **Azure Service Bus** - Creates topics and subscriptions
- **RabbitMQ** - Creates exchanges and queues
- **In-Memory** (testing) - Direct message routing

Transport-specific behavior is handled by the transport implementation registered separately.

## A host with no message broker {#no-transport}

:::updated
A host that calls `AddTransportConsumer()` and registers no `ITransport` now starts. Before, startup failed validation because `TransportConsumerWorker` needs a transport, so a broker-less application had to register `InProcessTransport`, the in-process test transport, in production. Remove that registration: it is no longer needed outside tests.
:::

The consumer worker is built only when an `ITransport` is registered. With none, no consumer is built or started, and the host passes container validation (`ValidateOnBuild`) and Whizbang's registration validation
{verified: TransportConsumerWithoutATransportTests.AddTransportConsumer_WithNoTransport_BuildsUnderContainerValidationAsync, TransportConsumerWithoutATransportTests.AddTransportConsumer_WithNoTransport_StartsNoConsumerAsync, RealCompositionValidationTests.ATransportConsumerWithoutATransport_IsNotAGapAsync}.
A stand-in, `NoTransportConfiguredNotice`, takes the worker's place in the host and in [startup readiness](../../operations/workers/database-readiness#ready-is-more-than-the-gate). It has no subscriptions, so readiness does not wait for it
{verified: TransportConsumerWithoutATransportTests.AddTransportConsumer_WithNoTransport_ReadinessDoesNotWaitForAConsumerAsync},
and at startup it logs once, at Information, that cross-service messaging is off
{verified: TransportConsumerWithoutATransportStartupTests.Startup_WithNoTransport_LogsOnceThatCrossServiceMessagingIsOffAsync}:

```text
Cross-service messaging is off: no transport is configured, so the transport consumer does not start and this service receives no messages from other services. Local dispatch is unaffected. Register a transport to turn cross-service messaging on.
```

Local dispatch is unaffected. Registering a transport, including `InProcessTransport` in a test that wants in-process delivery, starts the consumer exactly as before, as both the hosted service and the readiness contributor
{verified: TransportConsumerWithoutATransportTests.AddTransportConsumer_WithTheInProcessTransport_StartsTheConsumerAsBeforeAsync}.

**Trade-off.** The consumer worker is now registered through a `ServiceDescriptor` factory that builds it only when a transport is present, and the build-time registration check does not read that factory. Its own dependencies are therefore no longer validated at startup: a host that registers a transport but is missing another service the worker needs fails when the worker is resolved rather than with a named missing registration. Teaching the check to understand factory registrations is tracked in [whizbang-lib/whizbang#1907](https://github.com/whizbang-lib/whizbang/issues/1907). See [Registration Validation](../../operations/dependency-injection/registration-validation#which-requirements-are-checked).

## Batch Collector {#batch-collector}

Transports deliver received messages to the consumer in batches. A transport's batch subscription buffers each message it receives in a `TransportBatchCollector<T>` and hands the collected batch to the consumer's handler when the first of three triggers fires. `TransportBatchOptions` configures the triggers, and how a batch whose flush failed is retried and reported:

| Setting | Option | Default | What it does |
|---|---|---|---|
| Batch size | `BatchSize` | 200 | Flushes at once, when that many messages are buffered |
| Sliding window | `SlideMs` | 20 | Flushes a partial batch, once no message has arrived for that long |
| Hard maximum | `MaxWaitMs` | 1000 | Flushes whatever is buffered, that long after the first message of the batch, even while messages keep arriving |
| Retry delay cap | `MaxRetryDelayMs` | 30000 | The longest wait before a batch whose flush failed is retried ([failed flushes back off](#failed-flushes-back-off)) |
| Failure log interval | `FailureLogIntervalMs` | 60000 | How often the same flush failure is logged ([failed flushes back off](#failed-flushes-back-off)) |

{verified: TransportBatchCollectorTests.Enqueue_FlushesImmediatelyWhenBatchSizeReachedAsync, TransportBatchCollectorTests.Enqueue_FlushesOnSlidingWindowTimeoutAsync, TransportBatchCollectorTests.Enqueue_SlidingWindowResetsOnNewMessageAsync, TransportBatchCollectorTests.Enqueue_FlushesOnHardMaxTimeoutAsync}

`Enqueue` never blocks: the flushes run in the background, and `OnBatchFlushed` reports the size of each batch handed over. Disposing the collector stops its timers, waits for the flushes still running, and then flushes what is left, so no batch is handed to the handler after disposal returns ([#1721](https://github.com/whizbang-lib/whizbang/issues/1721)).
{verified: TransportBatchCollectorTests.DisposeAsync_FlushesRemainingMessagesAsync, BatcherShutdownTests.ATransportBatchCollectorFlush_InFlight_DisposalWaitsForItAsync}

The windows run on the transport's `TimeProvider`, and a flush starts without the ambient context of the caller that filled the batch ([Batch window clock](transports.md#batch-clock), [ambient context](../../extending/internals/outbox-batch-strategy.md#ambient-context)).

The `TransportConsumerWorker` also waits, in its `StopAsync`, for the [active body cleanups](../../fundamentals/offloads/message-body-store.md#active-cleanup) it started in the background, so they finish before the host disposes the service provider. See [Detached Work When the Host Stops](../../fundamentals/lifecycle/lifecycle-stages.md#host-stop).
{verified: TransportConsumerWorkerBodyOffloadTests.BatchHandler_ActiveCleanupInFlight_WorkerStopWaitsForItBeforeTheContainerIsDisposedAsync}

### Failed flushes back off {#failed-flushes-back-off}
{verified: TransportBatchCollectorFailureTests.RepeatedFailures_BackOffExponentially_UpToTheCapAsync, TransportBatchCollectorFailureTests.ASuccessfulFlush_ResetsTheBackoffAsync, TransportBatchCollectorFailureTests.AnArrivalDuringTheBackoff_NeitherShortensTheRetryNorFlushesOnItsOwnAsync, TransportBatchCollectorFailureTests.ArrivalsWhileTheRetryRuns_AreFlushedAfterItSucceedsAsync}

A batch whose flush fails (the handler throws) is kept, ahead of any message that arrived since, and retried. The
first retry comes after `SlideMs`; each consecutive failure doubles the previous delay, up to `MaxRetryDelayMs`
(default 30000, 30 seconds). With the defaults, a batch that keeps failing is retried after 20, 40, 80, 160 ms and so
on, then every 30 seconds. A successful flush resets the delay. Messages that arrive while a retry is scheduled wait
behind it: they neither shorten the delay nor start a flush of their own, and the retry hands them over with the kept
batch, in arrival order. Messages that arrive while the retry is running are flushed after it succeeds, on the sliding
window as usual.

Each distinct failure, identified by its root exception type, SQLSTATE and message, is logged at Warning with the size
of the batch, the delay before the retry and the count of consecutive failures. The same failure is logged the first
time it happens and then at most once per `FailureLogIntervalMs` (default 60000, one minute), and that line carries the
number of identical failures that were not logged in between. Every failure is counted on
`whizbang.transport.inbox.batch.flush_failures`, tagged `error_type`
([metrics](../../operations/observability/metrics#transport)). The root exception is the one in the chain that
carries a SQLSTATE when any does, else the innermost.
{verified: TransportBatchCollectorFailureTests.FailedFlush_LogsTheErrorTypeSqlStateMessageAndBatchSizeAsync, TransportBatchCollectorFailureTests.FailedFlush_WithoutASqlState_LogsTheInnermostFailureAsync, TransportBatchCollectorFailureTests.TheSameFailure_IsLoggedOncePerInterval_WithTheCountNotLoggedAsync, TransportBatchCollectorFailureTests.DistinctFailures_AreEachLoggedAsync, TransportBatchCollectorFailureTests.FailedFlush_IsCountedByErrorTypeAsync, TransportBatchCollectorFailureTests.ManyDistinctFailures_KeepABoundedRecordAsync}

The collector reports only through the logger and metrics it was built with. `InProcessTransport` passes its own to
every collector it builds, so construct it with a logger and `TransportMetrics` to get the report
([constructors](transports.md#batch-clock)); one built without them still backs off, but says nothing. A failure while
the collector is being disposed is not retried: it goes to the caller of `DisposeAsync`.
{verified: TransportBatchCollectorFailureTests.InProcessTransport_HandlerThatKeepsFailing_IsLoggedAndBacksOffAsync, TransportBatchCollectorFailureTests.AFailureAtDispose_GoesToTheDisposer_AndIsNotLoggedAsARetryAsync}

```csharp{title="An in-process transport that reports a failing batch" description="Constructs InProcessTransport with a logger and TransportMetrics so a batch handler that keeps failing is logged at Warning and counted, while its retry backs off." framework="NET10" category="Messaging" difficulty="INTERMEDIATE" tags=["in-process-transport", "batch-collector", "backoff", "logging", "metrics"] tests=["TransportBatchCollectorFailureTests.InProcessTransport_HandlerThatKeepsFailing_IsLoggedAndBacksOffAsync"]}
var transport = new InProcessTransport(
    TimeProvider.System,
    loggerFactory.CreateLogger<InProcessTransport>(),
    transportMetrics);
await transport.InitializeAsync();
```

## Error Handling

When `WithRouting()` is not called before `AddTransportConsumer()`:

```csharp{title="Error Handling" description="When WithRouting() is not called before AddTransportConsumer():" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Error", "Handling"] tests=["TransportConsumerBuilderExtensionsTests.AddTransportConsumer_WithoutRouting_ThrowsInvalidOperationExceptionAsync"]}
// This throws InvalidOperationException at runtime
services.AddWhizbang()
    .AddTransportConsumer();  // Error: WithRouting() must be called first
```

The error occurs when resolving `TransportConsumerOptions` from the service provider, not at registration time.

## Stored before settling {#batch-handler}

Every received message whose body is a valid envelope is stored in the inbox before the broker is told
anything. The transport hands each one to the consumer's batch handler, which stores it with
`store_inbox_messages`; only when the handler returns does Azure Service Bus complete the message or
RabbitMQ ack it. Nothing is acked and dropped on the way in.

A message the transport cannot read as its typed envelope is still a valid envelope: a type no JSON
context in this service describes, a body the typed read rejects, or a valid envelope with no
`EnvelopeType` property or header. The transport reads it as received (`ReceivedEnvelopeReader`, an
envelope of `JsonElement` under the type the producer named) and hands it on to be stored like any other.
An opt-in raw receptor for the type runs once the message is stored.

```mermaid{caption="Receive path: a valid envelope is stored before the broker is settled, a skip is stored settled with its reason, and only a body that is not an envelope goes to the broker's dead-letter queue." tests=["TransportConsumerWorkerStoresBeforeSkippingTests.AMessageNoLocalConsumerTakes_IsStoredAsync", "AsbReceiveStoresBeforeSettlingTests.Decide_ABodyThatIsNotAnEnvelope_IsDeadLetteredAsync"]}
flowchart TD
    R["Message received<br/>(Service Bus, RabbitMQ)"] --> E{"Body is a<br/>readable envelope?"}
    E -->|"no"| D["Dead-lettered at the broker<br/>(the drain gives it custody)"]
    E -->|"yes, typed or as received"| C{"Consumer processes it?"}
    C -->|"yes"| S["Stored as new work"]
    C -->|"no: skip reason"| K["Stored settled<br/>(DiscardedOnReceive)"]
    S --> A["Broker settled<br/>(complete / ack)"]
    K --> A

    class R,C layer-command
    class S,K layer-event
    class E,A layer-core
    class D layer-observability
```

### Skipped messages are stored settled {#skipped-messages}

The consumer still decides not to process some messages. It no longer drops them before the store: it
stores them already settled, with the reason in `InboxMessage.DiscardedOnReceive` (one of the
`InboxReceiveDiscard` constants). `ServiceBusConsumerWorker`, which a host registers itself, applies the same
no-consumer, directed-message and echo rules from the same gate (#3295; see
[the Service Bus consumer worker](../../fundamentals/dispatcher/routing#service-bus-consumer-worker-receive-rules)):

| Reason | When |
|---|---|
| `no_local_consumer` | No receptor, lifecycle receptor, perspective or runtime receptor on this service consumes the message's type. Offloaded bodies and composites are exempt, since their consumers are known only after rehydration or fan-out. Events in an [absorbed namespace](../../fundamentals/dispatcher/routing#absorbed-namespaces) are exempt too, since they are kept for the event store with no consumer (see [below](#absorbed-events-on-receive)). |
| `foreign_target` | The envelope is directed at another service (its target names a different service). Framework traffic directed elsewhere is [discarded with no row](#framework-traffic-discarded-on-receipt). |
| `owned_echo` | An event of a namespace this service owns, delivered back to it: its own event, already stored here (see [echo suppression](../../fundamentals/dispatcher/routing#transport-echo-suppression)). Matched on the payload's type, as the wire names it (#3295). |
| `returned_own_event` | An event of a namespace this service owns, attributed to another service: this service's own event, sent back by a service that only received it. Logged at Warning naming the sender (see [an event this service wrote comes back](../../resilience/stream-integrity#an-event-this-service-wrote-comes-back), #3246). |
| `self_echo` | A command of a namespace this service owns whose last hop is this service: its own send, delivered back. |
| `unknown_event_type` | An event whose type was not among the event types this service knew when it started receiving. |

`store_inbox_messages` stores a skipped message like every arrival (deduplication is counted and both rows
are written) but settled: processed at arrival, with status Stored and Published, and
`discarded on receive: <reason>` in `wh_inbox_state.error` (migration 242). A settled row is never
claimed, copied into the event store or dispatched, so it rings no doorbell, pins no stream and is never
returned as new work. It stays readable until maintenance purges completed inbox rows, or, in debug mode,
until an operator removes it. That purge is the only thing that removes a settled row, and it takes at most a batch
per maintenance cycle ([the completed-inbox purge is bounded](../../operations/infrastructure/maintenance#completed-inbox-purge-is-bounded)). Each skip is counted by `whizbang.transport.inbox.messages_discarded`,
tagged `reason` and `message_type` (see [metrics](../../operations/observability/metrics#transport)).

Since migration 368 the settled row keeps no body: its envelope (`event_data`) and metadata are stored as
`'{}'`. It keeps what the row is for:

- **Deduplication.** The message id, so a redelivery of the same message is still recognized as a
  duplicate and is neither stored again nor dispatched, whatever the redelivery carries.
- **Operator diagnostics.** The reason in `wh_inbox_state.error`, the message type, stream and scope, so
  an operator can see what was skipped, why, and on which stream; and the handler, flags, priority,
  source service, commit sequence and timestamps.

The body is not kept because nothing reads it. A settled row is never claimed, copied or dispatched;
deduplication goes by `wh_message_deduplication`; dead-letter recovery and the stream integrity restore
only check that the row exists; and redelivery reconciliation reads only its stream, scope and type.
Keeping the body cost storage and nothing else: on a service with heavy fan-out, which receives many
types it does not consume, those bodies can add up to gigabytes and most of the inbox's size until the
purge removes them. The body is not even extracted from the batch for a discarded message, so the store
also copies less on the hot path.

Only a first arrival that is discarded is stored without its body. A discarded redelivery of a message
already stored is a duplicate and leaves the stored row, and its body, as it was. Rows stored before
migration 368 are not rewritten; the bounded completed-inbox purge removes them in its usual course.
{verified: InboxDiscardedOnReceiveKeepsNoBodySqlTests.AMessageDiscardedOnReceive_IsStoredWithoutItsBody_AndIsStillADuplicateOnRedeliveryAsync, InboxDiscardedOnReceiveKeepsNoBodySqlTests.AMessageDiscardedOnReceive_RedeliveredForProcessing_IsStillADuplicate_AndNotDispatchedAsync, InboxDiscardedOnReceiveKeepsNoBodySqlTests.AnOrdinaryArrival_KeepsItsBodyAsync, InboxDiscardedOnReceiveKeepsNoBodySqlTests.ADiscardedRedelivery_OfAProcessedMessage_LeavesItsStoredBodyAloneAsync}

Expect more inbox rows than before: a service that receives many messages it does not consume now keeps a
small settled row for each until the next purge.

The non-durable receive of the control class is unchanged: those messages are still handled without an
inbox row.

#### Absorbed events are stored live {#absorbed-events-on-receive}

The `no_local_consumer` skip does not apply to an event in an
[absorbed namespace](../../fundamentals/dispatcher/routing#absorbed-namespaces). Such an event is stored as
an ordinary inbox row even when nothing on this service consumes it, so the claim copies it into the event
store and a perspective added later can rebuild from it. Nothing here takes it at dispatch, so the dispatch
gate settles the row on its first claim: no handler runs, nothing is retried and nothing is dead-lettered.
An unconsumed event in a namespace that is not absorbed is still stored settled as `no_local_consumer`.

The transport consumer and the Service Bus consumer make this decision through one shared gate, so the two
cannot drift apart. The gate asks the receptor registries first (compile-time consumers, runtime receptors
and composites); when they find no consumer, it asks the registered message-discard policy, which owns the
absorbed-namespace match. A host that registers no discard policy keeps the registry-only decision.

At dispatch, the inbox gate logs the skip of an absorbed event as `NoLocalConsumer` at Debug, since it is
the expected steady state of an absorbed namespace. `RegistryChanged` at Information now means only a row
outside the absorbed namespaces that reached dispatch with no consumer registered: its consumer
disappeared after it was stored, typically because a deploy removed a receptor.
{verified: ReceiveConsumerGateTests.NoConsumer_InAnAbsorbedNamespace_KeepsTheMessageAsync, ReceiveConsumerGateTests.NoConsumer_OutsideTheAbsorbedNamespaces_IsUnconsumedAsync, ReceiveConsumerGateTests.NoConsumer_AndNoPolicy_IsUnconsumedAsync, ReceiveConsumerGateTests.BodyOffloadClaim_KeepsTheMessageAsync, ReceiveConsumerGateTests.Composite_KeepsTheMessageAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AnUnconsumedEventInAnAbsorbedNamespace_IsStoredLive_SoTheEventStoreCapturesItAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AnUnconsumedEventOutsideTheAbsorbedNamespaces_IsStillStoredSettledAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AnAbsorbedEventWithALocalConsumer_IsStoredLiveAsBeforeAsync, ServiceBusConsumerWorkerDropGateTests.HandleMessage_UnconsumedEventInAnAbsorbedNamespace_IsStoredLive_SoTheEventStoreCapturesItAsync, ServiceBusConsumerWorkerDropGateTests.HandleMessage_UnconsumedEventOutsideTheAbsorbedNamespaces_IsStillStoredSettledAsync, MessageDiscardPolicyTests.EvaluateInbox_UnconsumedType_OnAbsorbedNamespace_IsSkippedAsRoutine_NotAsRegistryDriftAsync, MessageDiscardPolicyTests.EvaluateInbox_UnconsumedType_OnNonAbsorbedNamespace_IsStillRegistryDriftAsync, AbsorbedEventReachesEventStoreTests.AnUnconsumedEventInAnAbsorbedNamespace_IsCopiedIntoTheEventStoreAsync, AbsorbedEventReachesEventStoreTests.AnUnconsumedEventOutsideTheAbsorbedNamespaces_IsNotCopiedAsync}
{verified: TransportConsumerWorkerStoresBeforeSkippingTests.AMessageNoLocalConsumerTakes_IsStoredAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AMessageDirectedAtAnotherService_IsStoredAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AnEchoOfThisServicesOwnEvent_IsHeldNotDroppedAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AnEchoOfThisServicesOwnCommand_IsStoredAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AnEventTheKnownEventFilterRejects_IsStoredAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AnUnconsumedEventTheKnownEventFilterAlsoRejects_KeepsItsFirstReasonAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AMessageThisServiceProcesses_IsStoredWithNoReasonAsync, TransportConsumerWorkerStoresBeforeSkippingTests.ASkip_IsCountedUnderItsReason_NotAsADuplicateAsync, InboxDiscardedOnReceiveSqlTests.AMessageDiscardedOnReceive_IsStoredSettled_WithItsReason_AndNeverClaimedOrCopiedAsync}


### Framework traffic is discarded on receipt {#framework-traffic-discarded-on-receipt}

Framework control and minted traffic is the one exception to storing before settling. A message whose
payload type is in the framework's reserved `whizbang.core` namespace (and, when the type name names its
assembly, is defined in `Whizbang.Core`) is discarded on receipt, with no inbox row, when either:

- it is addressed to another service (its target names a different service), or
- nothing on this service consumes it.

The check runs first, before the control-class comparison, storage or composite fan-out, on whatever
entity the message arrived on. The discard is counted on `whizbang.transport.inbox.messages_discarded`
under its reason (`foreign_target` or `no_local_consumer`) and logged at `Debug`, and the broker settles
the message. Both consumer workers make the same decision.
{verified: ReceiveConsumerGateFrameworkDiscardTests.FrameworkMessage_AddressedElsewhere_IsDiscardedAsForeignTargetAsync, ReceiveConsumerGateFrameworkDiscardTests.FrameworkMessage_Unconsumed_IsDiscardedAsNoLocalConsumerAsync, TransportConsumerWorkerDirectedTargetTests.ForeignTarget_FrameworkMintedMessage_IsDiscardedWithoutARowAsync, TransportConsumerWorkerDirectedTargetTests.UnconsumedFrameworkControlMessage_IsDiscardedWithoutARowAsync, ServiceBusConsumerWorkerDropGateTests.HandleMessage_FrameworkMessageAddressedElsewhere_IsDiscardedWithoutARowAsync, StreamIntegrityRedeliveryE2ETests.DroppedDeliveries_RepairViaTargetedComposite_PreservesOriginalIdentityAsync}

What is not discarded here:

- Domain traffic keeps its settled row, with the reasons in the table above.
- A framework message addressed to this service, or broadcast, that something here consumes is stored as usual.
- A body-offload claim keeps its message: it stands in for a message of any type, restored downstream.
- A host type under a namespace that merely starts with `Whizbang.Core` but lives in another assembly is domain traffic.
- A service that cannot name itself does not judge the target, and keeps the message.

{verified: TransportConsumerWorkerDirectedTargetTests.MatchingTarget_FrameworkMintedMessage_IsStoredAsync, TransportConsumerWorkerDirectedTargetTests.UnconsumedDomainMessage_IsStillStoredSettledAsync, ReceiveConsumerGateFrameworkDiscardTests.BodyOffloadClaim_IsNotFrameworkTrafficAsync, ReceiveConsumerGateFrameworkDiscardTests.NotAFrameworkPayload_IsNotFrameworkTrafficAsync, TransportConsumerWorkerDirectedTargetTests.ForeignTarget_FrameworkMessage_WithoutServiceIdentity_IsStoredFailOpenAsync}

**Why.** Framework control traffic is regenerated by its producer on the next cycle, so a copy this
service cannot use is worth nothing stored. A settled row still cost a database write per copy, and a
redelivery bundle addressed elsewhere that reached dispatch ran real database work and could be retried
until the broker dead-lettered it. Unusable control traffic now costs neither a retry nor database time.

### The one refusal {#refused-bodies}

Only a body that is not a readable envelope is refused before storage: there is nothing to store it as.
Both transports dead-letter it at the broker, where the
[transport dead-letter drain](../../operations/dead-letter-queue/transport-recovery) gives it custody. An
envelope whose message id is not a UUIDv7 is refused the same way. On RabbitMQ this also ends a hot loop: a
body the deserializer threw on used to escape the batch flush, and the batch collector flushed that batch
again on every window without ever acking or nacking it. The body is now dead-lettered and its neighbors
are stored and acked.
{verified: ReceivedEnvelopeReaderTests.TryRead_AValidEnvelope_ReturnsItAsReceivedAsync, ReceivedEnvelopeReaderTests.TryRead_ABodyThatIsNotAnEnvelope_ReturnsNullAsync, ReceivedEnvelopeReaderTests.TryRead_AnEnvelopeWhoseIdIsNotAMessageId_ReturnsNullAsync, AsbReceiveStoresBeforeSettlingTests.Decide_AValidEnvelopeOfATypeThisServiceDoesNotKnow_IsHandedOnAsReceivedAsync, AsbReceiveStoresBeforeSettlingTests.Decide_AValidEnvelopeTheTypedReadRejects_IsHandedOnAsReceivedAsync, AsbReceiveStoresBeforeSettlingTests.Decide_AnEnvelopeNoLocalConsumerTakes_IsHandedOnToBeStoredAsync, AsbReceiveStoresBeforeSettlingTests.Decide_AnEnvelopeARawReceptorTakes_IsHandedOnToBeStored_WithTheReceptorAsync, AsbReceiveStoresBeforeSettlingTests.Decide_AValidEnvelopeWithNoEnvelopeTypeProperty_IsHandedOnAsReceivedAsync, AsbReceiveStoresBeforeSettlingTests.Decide_AnEnvelopeWhoseIdIsNotAMessageId_IsDeadLetteredAsync, AsbReceiveStoresBeforeSettlingTests.Decide_ABodyThatIsNotAnEnvelope_IsDeadLetteredAsync, RabbitMQReceiveStoresBeforeSettlingTests.Flush_ABodyTheDeserializerThrowsOn_IsDeadLettered_AndItsNeighborsAreStoredAndAckedAsync, RabbitMQReceiveStoresBeforeSettlingTests.Flush_AnEnvelopeOfATypeThisServiceDoesNotKnow_IsHandedOnToBeStoredBeforeItIsAckedAsync, RabbitMQReceiveStoresBeforeSettlingTests.Deliver_AMessageNoLocalConsumerTakes_IsHandedOnToBeStoredBeforeItIsAckedAsync, RabbitMQReceiveStoresBeforeSettlingTests.Deliver_AnEnvelopeOfATypeThisServiceDoesNotKnow_IsHandedOnToBeStoredAsync, RabbitMQReceiveStoresBeforeSettlingTests.Flush_AValidEnvelopeWithNoEnvelopeTypeHeader_IsHandedOnWithNoTypeAsync, RabbitMQReceiveStoresBeforeSettlingTests.Deliver_AValidEnvelopeWithNoEnvelopeTypeHeader_IsHandedOnWithNoTypeAsync, RabbitMQReceiveStoresBeforeSettlingTests.Flush_AnEnvelopeWhoseIdIsNotAMessageId_IsDeadLettered_AndTheFlushCompletesAsync, RabbitMQReceiveStoresBeforeSettlingTests.Deliver_ABodyTheDeserializerThrowsOn_IsDeadLetteredNotLoopedAsync}

## Messages that cannot be stored {#unstorable-messages}

Every received message becomes an inbox row before anything else happens to it. When
a message cannot become one, the consumer never skips it and lets the broker settle
it as consumed. It gives the message dead-letter custody in `wh_dead_letters` through
`IWorkCoordinator.ImportBrokerDeadLetterAsync`, the same entry the
[broker dead-letter drain](../../operations/dead-letter-queue/transport-recovery)
uses, and the rest of the batch is stored as usual:

| Cause | Reason recorded | Body kept |
|---|---|---|
| The envelope cannot be serialized for the inbox (no JSON metadata for its payload in this service's options) | `SerializationError`, with the underlying exception | The envelope re-serialized against every context registered at that moment; if even that fails, a descriptor naming the message id, envelope type and failure |
| A valid envelope that names no envelope type (no `EnvelopeType` property or header), so no row can be typed | `SerializationError`, with the underlying exception | The envelope |
| An offloaded body downloads but cannot be read as its envelope type | `SerializationError` | The downloaded original body, verbatim |
| An offloaded body cannot be obtained (unknown provider, integrity failure, unknown cipher) | The rehydrate reason, e.g. `BodyClaimProviderUnknown` | The claim envelope, which still locates the body in its store |

The record lands with `source_table = 'broker'`, the wire message id as its
idempotency key, the subscription (`topic/subscription`) as its destination, and the
reason in its error text. Dead-letter recovery re-emits it through the inbox once the
consumer is fixed. Each one is logged as the
[dead-letter record](../../operations/observability/logging-categories#dead-lettered-messages)
(EventId 1901, Error by default, carrying the exception that stopped it) and counted in
`whizbang.transport.inbox.messages_failed`.

If custody itself cannot be given (the coordinator refuses the import), the message
is logged at Critical level, naming the cause, and the batch fails after every other message in the batch
is stored (see [failed batches](#failed-batches)). A failed download of an
offloaded body is still thrown for redelivery, since the body is usually there on a
later attempt.
{verified: TransportConsumerWorkerUnstorableMessageTests.SerializationFails_MessageDeadLetteredWithBody_NeighborsStillStoredAsync, TransportConsumerWorkerUnstorableMessageTests.SerializationFails_LogsTheDeadLetterRecordAtErrorWithTypeAndCauseAsync, TransportConsumerWorkerUnstorableMessageTests.SerializationFails_PayloadNoContextKnows_DeadLetteredWithDescriptorAsync, TransportConsumerWorkerUnstorableMessageTests.OffloadedBodyUnreadable_DeadLetteredWithDownloadedBodyAsync, TransportConsumerWorkerUnstorableMessageTests.OffloadedBodyProviderUnknown_DeadLetteredWithClaimAsync, TransportConsumerWorkerUnstorableMessageTests.CustodyUnavailable_BatchFailsAfterStoringNeighborsAsync}

### A message the store refuses {#a-message-the-store-refuses}
{verified: TransportConsumerWorkerUnstorableMessageTests.StoreRefusesOneMessage_ItIsDeadLetteredAndTheRestStored_TheBatchSucceedsAsync, TransportConsumerWorkerUnstorableMessageTests.AStoredDelivery_IsStoredInOneCall_AsBeforeAsync, DapperInboxStoreRefusalTests.AMessageWhoseTypeNameIsTooLong_IsRefused_AndTheRestStoredAsync}

Whizbang moves what it can into the inbox, or into its database dead-letter table, instead of failing a delivery back
to the transport. The broker's own dead-letter queue is still tapped: the
[transport dead-letter drain](../../operations/dead-letter-queue/transport-recovery) takes custody of whatever the
broker parks there.

A delivery is stored in one call, so a message the database refuses (a type name longer than its column, for example)
used to fail every message delivered with it, and the broker redelivered all of them, every time. The delivery is
still stored in that one call, with the same statement as before. Only when that call fails because of what a message
holds is the delivery split in halves, and each half stored, until each refused message stands alone. A failure counts
as being about a message when anywhere in its exception chain there is:

- a database error whose SQLSTATE is in class 22 (data exception) or class 23 (integrity constraint violation),
- a message refused before any SQL for an empty stream id (`EmptyStreamIdException`), or
- a message that cannot be written as JSON (`JsonException`).

{verified: InboxStoreIsolationTests.ADataOrIntegrityError_IsAMessageRefusalAsync, InboxStoreIsolationTests.AnEmptyStreamIdOrAnUnserializableMessage_IsAMessageRefusalAsync, InboxStoreIsolationTests.AnythingElse_IsNotAMessageRefusalAsync, InboxStoreRefusalSqlTests.AMessageWhoseTypeNameIsTooLong_FailsTheWholeCall_WithADataExceptionInTheChainAsync}

The rest of the delivery is stored, in the delivery's order, and the delivery succeeds. Each refused message is given
dead-letter custody in `wh_dead_letters` the same way as the [messages that cannot be stored](#unstorable-messages)
above: with its body, reason `InboxStoreFailed`, and error text naming the root exception type, SQLSTATE and message.
[Dead-letter recovery](../../operations/dead-letter-queue/recovery) stores it through the inbox again once the cause is
fixed. One Warning per delivery says how many of its messages the store refused and why, and
`whizbang.transport.inbox.messages_failed` counts them tagged `reason=InboxStoreFailed`. If custody cannot be given,
the delivery fails after the rest is stored, as above.
{verified: InboxStoreIsolationTests.OneRefusedMessage_IsIsolated_AndTheRestStoredInOrderAsync, InboxStoreIsolationTests.SeveralRefusedMessages_AreEachIsolatedAsync, InboxStoreIsolationTests.ASingleMessageDeliveryThatIsRefused_IsRefusedWithoutAnotherCallAsync, InboxStoreIsolationTests.TheObservationsOfEveryStoredPart_AreReturnedAsync, TransportConsumerWorkerUnstorableMessageTests.StoreRefusesOneMessage_WithPoisonDetection_ItIsDeadLetteredAndTheRestStoredAsync, TransportConsumerWorkerUnstorableMessageTests.StoreRefusesAMessageAndCustodyIsUnavailable_TheBatchFailsAfterStoringTheRestAsync}

A failure that is not about a message (a deadlock, a lost connection, a timeout, a missing function, missing
permissions, a cancellation) is never split, since it would refuse every message. It still fails the delivery, so the
transport retries it ([failed batches](#failed-batches)). That holds while splitting too: a half stored before such a
failure is a duplicate the store absorbs when the delivery comes again.
{verified: InboxStoreIsolationTests.AStoredDelivery_IsOneCall_AndRefusesNothingAsync, InboxStoreIsolationTests.ATransientFailure_GoesBackToTheCaller_WithoutSplittingAsync, InboxStoreIsolationTests.AFailureNotCausedByAMessage_GoesBackToTheCaller_WithoutSplittingAsync, InboxStoreIsolationTests.ATransientFailureWhileSplitting_GoesBackToTheCallerAsync, InboxStoreIsolationTests.ACancellation_GoesBackToTheCallerAsync}

### Messages that cannot be read back {#unreadable-messages}

The framework reads and writes a consumer's stored messages with the host's
registered `JsonSerializerOptions`, completed by the registry: every registered
context answers first, the host's resolver and converters answer behind them,
and out-of-order metadata is allowed because `jsonb` reorders keys. A host that
registers a narrower chain, such as its generated `WhizbangJsonContext.CreateOptions()`,
still stores and reads what the transport can.
{verified: JsonContextRegistryCompleteChainTests.WithCompleteChain_HostOptions_ResolvesRegisteredTypesTheHostCannotAsync}

- An inbox row whose payload the serializer refuses or whose message type fails to resolve at dispatch is dead-lettered
  with its body and never completed or deduplicated. The reason says whose fault it is: a message type name this build
  has not registered, or JSON metadata no registered context holds, is `SerializerRegistrationMissing` (36), which the
  first start of a later build [replays once](../../operations/dead-letter-queue/recovery.md#a-missing-registration-is-replayed-after-a-deploy);
  JSON the serializer refuses as malformed is `SerializationError`, which stays held for review. Without a dead-letter
  store (or if the dead-letter move fails), the failure is recorded on the row and the attempts bound governs it so it can be reprocessed once registered.
  {verified: InboxDispatchWorkerUndeserializablePayloadTests.Dispatch_PayloadRefusedBySerializer_DeadLettersWithBody_AndNeverCompletesAsync, InboxDispatchWorkerUndeserializablePayloadTests.Dispatch_UnregisteredMessageType_DeadLettersWithBody_AndNeverCompletesAsync, InboxDispatchWorkerUndeserializablePayloadTests.Dispatch_PayloadMissingMetadata_NotSupported_DeadLettersAndNeverCompletesAsync, InboxDispatchWorkerUndeserializablePayloadTests.ClassifyPayloadRefusal_SeparatesARegistrationGapFromAMalformedPayloadAsync, InboxDispatchWorkerUndeserializablePayloadTests.LifecycleStages_PayloadRefused_NoStageRuns_AndNoCompletionIsEnqueuedAsync}

## Failed batches {#failed-batches}

A batch can fail as a whole: the inbox store times out, or a message can be neither
stored nor dead-lettered. The worker logs the failed batch at Warning with its exception
(EventId 90, or EventId 91 naming SQLSTATE 57014 when the database canceled the statement)
and reports it to the transport as a `TransportBatchFailedException`. The batch is
delivered again, so the line reports a failed attempt, not a loss: a message the broker
gives up on is logged at Error once, as the
[dead-letter record](../../operations/observability/logging-categories#dead-lettered-messages),
when the dead-letter drain takes it into custody, and a message that could be neither
stored nor dead-lettered also gets the Critical custody line. It never swallows the failure, because every transport
settles a message by whether its handler returned: a swallowed failure is completed and
lost. The signal is never a cancellation, so a statement timeout cannot be mistaken for a
shutdown, and the worker keeps running.

| Transport | What a failed batch gets |
|---|---|
| Azure Service Bus, sessions | Each message is abandoned; at `MaxDeliveryAttempts` it is dead-lettered at the broker |
| Azure Service Bus, no sessions | Each message in the batch is abandoned; at `MaxDeliveryAttempts` it is dead-lettered at the broker |
| RabbitMQ | Each message is NACKed with requeue; one that has reached `MaxDeliveryAttempts` goes to the queue's dead-letter exchange instead ([RabbitMQ](rabbitmq.md#failed-batch-delivery-limit)) |
| In-process | The batch is kept in memory and retried, with a backoff ([failed flushes back off](#failed-flushes-back-off)) |

On Azure Service Bus a message that keeps failing therefore ends in the broker's
dead-letter queue, from which the
[transport dead-letter drain](../../operations/dead-letter-queue/transport-recovery)
gives it durable custody. On RabbitMQ each message's deliveries are counted from its
`x-delivery-count` header, which only a quorum queue sets; on a classic queue the count
falls back to the redelivered flag and never passes 2, so use a quorum queue for the
limit to bind (see [RabbitMQ](rabbitmq.md#failed-batch-delivery-limit)). A real host shutdown propagates as itself and is never wrapped.
{verified: TransportBatchGuardTests.AStatementTimeoutFailsTheBatchAsATypedSignalNotACancellationAsync, TransportBatchGuardTests.AnOrdinaryFaultFailsTheBatchTooAsync, TransportBatchGuardTests.ACanceledBATCHTokenIsStillContainedWhileTheHostIsAliveAsync, TransportConsumerWorkerBatchFailureTests.InboxStoreTimesOut_TransportToldBatchFailed_WorkerStaysUpAndStoresTheRedeliveryAsync, AzureServiceBusTransportBatchPipelineTests.NonSessionBatch_HandlerReportsBatchFailed_AbandonsNeverCompletesAsync, AzureServiceBusTransportBatchPipelineTests.NonSessionBatch_HandlerFailsAtMaxDeliveryCount_DeadLettersNeverCompletesAsync, AzureServiceBusTransportBatchPipelineTests.SessionBatch_HandlerReportsBatchFailedFromACancellation_AbandonsNeverCompletesAsync, RabbitMQTransportBatchPathTests.SubscribeBatchAsync_HandlerReportsBatchFailedFromACancellation_NacksNeverAcksAsync}

## Pausing and the run permit {#run-permit}

The consumer receives nothing while the instance's
[run permit](../../resilience/managed-resource-run-control#one-run-control-path) is closed. A transport calls the
consumer back rather than the consumer looping, so it cannot take a hold around each unit of work the way a claiming
worker does; it obeys the permit by acting on each change of it instead (`RunPermit.Obey`):

- **A close pauses every subscription before the close completes**, so by the time the run-control path writes
  `Pausing` or `Stopping`, nothing is still being received.
- **A reopening resumes them.**
- **A subscription established while the permit is closed is paused at once**: the first subscription, a reconnect, a
  recovery, or one the health monitor restores. A subscription that cannot be paused is logged at Warning and the
  consumer still starts; it receives until the permit reopens or the instance stops.
- **After the consumer is disposed** a change of the permit touches no subscription.

{verified: TransportConsumerWorkerRunPermitTests.AClose_PausesEverySubscriptionBeforeTheChangeCompletes_AndAReopeningResumesThemAsync, TransportConsumerWorkerRunPermitTests.APermitClosedBeforeSubscribing_LeavesTheSubscriptionsPausedAsync, TransportConsumerWorkerRunPermitTests.AHealthyStatusWithNoSubscriptionYet_UnderAClosedPermit_PausesNothingAsync, TransportConsumerWorkerRunPermitTests.ASubscriptionThatCannotBePaused_UnderAClosedPermit_IsLogged_AndTheConsumerStillStartsAsync, TransportConsumerWorkerRunPermitTests.AfterDispose_AChangeOfThePermit_TouchesNoSubscriptionAsync}

**To pause the consumer, pause the instance** through the killswitch (`IWhizbangKillswitch.PauseAsync`, then
`ResumeAsync`). That is the [one run-control path](../../resilience/managed-resource-run-control#who-calls-the-path):
it stops the claiming workers too and hands this instance's roles to its peers. A consumer paused on its own while the
rest of the instance kept claiming would leave the inbox draining work nothing was receiving more of, and say nothing
about it on the instance's row.

:::updated{version="1.0.0" type="breaking"}
`TransportConsumerWorker.PauseAllSubscriptionsAsync` and `ResumeAllSubscriptionsAsync` are now internal
([#2045](https://github.com/whizbang-lib/whizbang/issues/2045)). Call `IWhizbangKillswitch.PauseAsync` and
`ResumeAsync` instead.
:::

### A host-registered `ServiceBusConsumerWorker` {#service-bus-consumer-worker-run-permit}

`ServiceBusConsumerWorker` is registered by the host itself rather than by the library. It obeys the run permit by
default all the same: resolved from the container, it is given the instance's one permit whenever the worker pipeline
registered it, and it pauses and resumes its subscriptions on each change exactly as above.

Its public `PauseAllSubscriptionsAsync` and `ResumeAllSubscriptionsAsync` are kept, and are not a second path: when the
registered run-control path closes this consumer's permit, they pause **the instance** through that path (no claim,
no receive, roles handed off), and the resume lifts only that pause: an instance that is also standing by or stopped
stays halted. Only a consumer under no run-control path, or one given a permit the path
does not close, pauses its own subscriptions alone.
{verified: ServiceBusConsumerWorkerRunPermitTests.AClose_PausesEverySubscriptionBeforeTheChangeCompletes_AndAReopeningResumesThemAsync, ServiceBusConsumerWorkerRunPermitTests.APermitClosedBeforeSubscribing_LeavesEverySubscriptionPausedAsync, ServiceBusConsumerWorkerRunPermitTests.ASubscriptionThatCannotBePaused_UnderAClosedPermit_IsLogged_AndTheConsumerStillStartsAsync, ServiceBusConsumerWorkerRunPermitTests.AfterStop_AChangeOfThePermit_TouchesNoSubscriptionAsync, ServiceBusConsumerWorkerRunPermitTests.PauseAll_WithTheRunControlPathRegistered_TakesThePath_AndResumeAllReopensItAsync, ServiceBusConsumerWorkerRunPermitTests.PauseAll_WithAPathOverAnotherPermit_PausesOnlyThisConsumersSubscriptionsAsync, RunPermitAuditTests.EveryHostedService_SaysHowItObeysTheRunPermit_AndTheObeyersHoldTheOnePermitAsync}

**Why the host-registered worker obeys by default.** A consumer the host registers is still a consumer on this
instance: a stand-down or a stop that left it receiving would keep filling the inbox of an instance that has said it
takes no work. The run-permit audit registers it the way a host does, and the source guard fails any hosted worker that
subscribes to a transport without obeying the permit.

**Why its pause and resume pause the instance.** They are what existing hosts call, often in test cleanup, to stop
receiving. Routing them through the path keeps one meaning of "paused" for the instance: the phase on its row, its
claims and its consumers agree.

## Subscription Resilience {#subscription-resilience}

:::new
Added in v1.0.0
:::

By default, the transport consumer includes built-in resilience for subscription failures. Subscriptions retry **forever** until success or cancellation - critical for production systems where transient broker issues should not cause permanent failures.

### Core Types

**SubscriptionResilienceOptions**:
Configuration options for subscription retry behavior. Controls exponential backoff, retry limits, and partial subscription handling.

**SubscriptionStatus**:
Enumeration tracking subscription states:
- `Pending` - Waiting to subscribe
- `Recovering` - Retrying after failure
- `Healthy` - Successfully subscribed
- `Failed` - Failed (when `RetryIndefinitely = false`)

**SubscriptionState**:
Tracks the current state of each subscription, including destination, status, error messages, and retry count.

**SubscriptionRetryHelper**:
Internal helper class that implements exponential backoff logic and retry coordination.

### Retry Behavior

The retry system uses **exponential backoff**:

| Property | Default | Description |
|----------|---------|-------------|
| `InitialRetryDelay` | 1 second | Starting delay between retries |
| `MaxRetryDelay` | 120 seconds | Cap on exponential backoff |
| `BackoffMultiplier` | 2.0 | Delay multiplier per attempt |
| `InitialRetryAttempts` | 5 | Attempts before reducing log verbosity |
| `RetryIndefinitely` | true | Never give up (recommended) |
| `HealthCheckInterval` | 1 minute | Interval for health check sweeps |
| `ReconnectBackoffResetAfter` | 30 seconds | How long a subscription must stay healthy before its next disconnect reconnects after `InitialRetryDelay` again; `TimeSpan.Zero` treats every disconnect as the first |
| `AllowPartialSubscriptions` | true | Start with partial subscriptions |
| `ConnectionRecoveryCooldown` | 30 seconds | After a connection recovery, further recovery requests are skipped for this long (one recovery runs at a time) |

**How Exponential Backoff Works**:

```
Attempt 1: 1 second delay
Attempt 2: 2 seconds delay (1 * 2.0)
Attempt 3: 4 seconds delay (2 * 2.0)
Attempt 4: 8 seconds delay (4 * 2.0)
Attempt 5: 16 seconds delay (8 * 2.0)
Attempt 6: 32 seconds delay (16 * 2.0)
Attempt 7: 64 seconds delay (32 * 2.0)
Attempt 8: 120 seconds delay (64 * 2.0, capped at MaxRetryDelay)
Attempt 9+: 120 seconds delay (continues at max)
```

#### Reconnecting after a disconnect {#reconnect-backoff}

The same backoff carries across disconnects of one destination. A subscription that disconnects before it has stayed
healthy for `ReconnectBackoffResetAfter` waits the previous reconnect's delay times `BackoffMultiplier`, up to
`MaxRetryDelay`, so a destination that fails right after every subscribe (a broker entity that stays disabled, an
identity without access) reconnects after 1, 2, 4 ... 120 seconds instead of every second. A subscription that stayed
healthy that long reconnects after `InitialRetryDelay`, so an ordinary one-off drop is as quick as before. Connection
recovery and the health-monitor sweep do not reset the streak; the next disconnect is judged by how long the new
subscription stayed healthy. The disconnect warning states the wait.

```csharp{title="Reconnect backoff across disconnects" description="Tune how quickly a repeatedly failing destination is retried and when it counts as recovered" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Resilience"] tests=["SubscriptionRetryHelperReconnectBackoffTests.SubscribeWithRetryAsync_DestinationDropsRightAfterEverySubscribe_EachReconnectWaitsLongerUpToTheCapAsync", "SubscriptionRetryHelperReconnectBackoffTests.SubscribeWithRetryAsync_SubscriptionStaysHealthyForTheResetPeriod_NextReconnectWaitsTheInitialDelayAgainAsync", "SubscriptionRetryHelperReconnectBackoffTests.SubscribeWithRetryAsync_ResetPeriodIsZero_EveryReconnectWaitsTheInitialDelayAsync"]}
services.AddWhizbang()
    .AddTransportConsumer(config => {
        // A subscription that stays up for two minutes counts as recovered.
        config.ResilienceOptions.ReconnectBackoffResetAfter = TimeSpan.FromMinutes(2);
    });
```

The retry and reconnect waits run on the worker's `TimeProvider`: `TransportConsumerWorker` takes an optional
`TimeProvider` (from DI when the host registers one, otherwise the system clock), and
`SubscriptionRetryHelper.SubscribeWithRetryAsync` has an overload that takes one, so tests can drive them with a fake
clock.

### Configuration

Customize resilience behavior through `TransportConsumerConfiguration`:

```csharp{title="Configuration" description="Customize resilience behavior through TransportConsumerConfiguration:" category="Configuration" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Configuration"] unverified="resilience options assignment; retry/backoff semantics are verified in SubscriptionRetryHelperTests (see Retry Behavior)"}
services.AddWhizbang()
    .WithRouting(routing => {
        routing.OwnDomains("myapp.orders.commands");
    })
    .AddTransportConsumer(config => {
        // Customize retry behavior
        config.ResilienceOptions.InitialRetryDelay = TimeSpan.FromSeconds(2);
        config.ResilienceOptions.MaxRetryDelay = TimeSpan.FromMinutes(5);
        config.ResilienceOptions.BackoffMultiplier = 1.5;

        // Allow partial failures (some subscriptions can fail)
        config.ResilienceOptions.AllowPartialSubscriptions = true;

        // Custom health check interval
        config.ResilienceOptions.HealthCheckInterval = TimeSpan.FromSeconds(30);
    });
```

### Health Monitoring

When resilience is enabled, a health check is automatically registered:

```csharp{title="Health Monitoring" description="When resilience is enabled, a health check is automatically registered:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Health", "Monitoring"] unverified="ASP.NET Core health-check endpoint mapping; subscription health logic is verified in SubscriptionHealthCheckTests"}
app.MapHealthChecks("/health");  // Includes subscription health
```

Health check results:
- **Healthy**: All subscriptions healthy
- **Degraded**: Mixed status (some subscriptions recovering, pending, or failed)
- **Unhealthy**: All subscriptions failed

The health check includes diagnostic data:
- `failed_destinations`: List of failed subscription addresses
- `recovering_destinations`: List of subscriptions currently retrying

`AddTransportConsumer` also registers `whizbang_broker_filtering`, which reports the event subscriptions
whose excluded event types are not applied at the broker; see
[the broker filtering health check](#broker-filtering-health).

### Connection Recovery {#connection-recovery}

For transports that support connection recovery (RabbitMQ, Azure Service Bus), the transport asks the consumer to
recover through `ITransportWithRecovery` when it loses its connection, and the consumer re-establishes its
subscriptions:

1. Every destination that holds a live subscription has it released and disposed, and goes back to `Pending`.
2. A destination whose subscribe failed for good (`Failed`) is tried again.
3. A destination that has no subscription and has not failed is already being subscribed by its own retry, so
   recovery leaves it alone and it keeps its own backoff.
4. The retry loop re-subscribes the destinations from steps 1 and 2. Recovery keeps each subscription's retry
   attempts; it does not reset them.

{verified: TransportConsumerWorkerRecoveryStormTests.ManySimultaneousConnectionErrors_RunExactlyOneRecovery_AndKeepEachSubscriptionsRetryAttemptsAsync, TransportConsumerWorkerRecoveryStormTests.RecoveryWhoseResubscribeFails_ReleasesTheSingleFlightAsync, TransportConsumerWorkerSubscriptionStatusChangedTests.SubscriptionStatusChanged_ConnectionRecovered_RaisedPendingWithTheAttemptsKeptThenHealthyAsync}

A transport reports a connection error from every processor that hits it, so a broker in trouble can ask for many
recoveries at once. Recovery runs one at a time: a request that arrives while one is running, or within
`ConnectionRecoveryCooldown` (default 30 seconds) after the last one finished, is skipped, logged at Information level
and counted, because the recovery already re-established every subscription and another would only add load to the
broker. A connection that is still lost keeps reporting errors, so the first request after the cooldown runs a
recovery. `TimeSpan.Zero` keeps recovery single-flight but skips nothing after one finishes. A recovery that throws
still ends, so the next request is not blocked.
{verified: TransportConsumerWorkerRecoveryStormTests.ConnectionErrorWithinTheCooldown_IsSuppressed_AndOneAfterTheCooldownRunsAsync, TransportConsumerWorkerRecoveryStormTests.ZeroCooldown_BackToBackRecoveries_BothRunAsync, TransportConsumerWorkerRecoveryStormTests.WorkerWithoutMetrics_RecoveryInsideTheCooldown_IsStillSkippedAsync, SubscriptionResilienceOptionsTests.ConnectionRecoveryCooldown_Default_IsThirtySecondsAsync}

Two counters on the transport metrics show it working:

| Instrument | Tags | Meaning |
|---|---|---|
| `whizbang.transport.connection_recoveries` | none | Connection recoveries run, each replacing every live subscription. |
| `whizbang.transport.connection_recoveries_suppressed` | `reason`: `in_flight` or `cooldown` | Recovery requests skipped because one was running (`in_flight`) or had finished within the cooldown (`cooldown`). A steady rate means the transport keeps reporting connection errors. |

Azure Service Bus namespace throttling (`ServiceBusy`) is not a connection error and never asks for a recovery; the
transport answers it with its [throttle pause](azure-service-bus.md#namespace-throttling).

### Subscription status changes {#subscription-status-changes}

`TransportConsumerWorker.SubscriptionStatusChanged` reports every change in a destination's subscription status, one
event per change, with the destination, the previous status and the new one:

- `Pending` to `Healthy` when a subscription is established.
- To `Recovering` on a failed attempt or a disconnect, and to `Failed` when the initial retries run out.
- Back to `Pending` when the health monitor or a connection recovery retries the subscription.

The event is raised synchronously on the thread that changed the status, after the last error, the attempt count
and the subscription are recorded, so a handler that reads `State` sees them already set. Writing the status a
destination already has raises nothing. A handler that throws is logged as a warning naming the destination and
status; neither the subscription nor the other handlers are affected. Keep handlers short, because they run on the
subscription path. With no handler attached, a change costs one null check.

```csharp{title="Alert on subscription status changes" description="Log every destination whose subscription changes status" category="Operations" difficulty="INTERMEDIATE" tags=["Messaging", "Transports", "Health", "Monitoring"] tests=["TransportConsumerWorkerSubscriptionStatusChangedTests.SubscriptionStatusChanged_EveryDestinationSubscribes_RaisedPendingToHealthyAfterTheStateIsRecordedAsync", "TransportConsumerWorkerSubscriptionStatusChangedTests.SubscriptionStatusChanged_SubscribeKeepsFailing_RaisedRecoveringThenFailedWithTheErrorRecordedAsync"]}
var worker = app.Services.GetRequiredService<TransportConsumerWorker>();
worker.SubscriptionStatusChanged += (_, e) =>
  logger.LogWarning("Subscription {Destination}: {Previous} -> {Status}",
    e.Destination.Address, e.PreviousStatus, e.Status);
```

A subscription that disconnects while it is still being established is not lost. The consumer attaches its
disconnect handler before it records `Healthy` and then reads the subscription's recorded
[disconnect](transports.md#subscription-disconnects), so a drop at any point after the transport created the
subscription is reported as `Healthy` followed at once by `Recovering`, and a reconnect follows. Only the first
disconnect of a subscription starts a reconnect, and a disconnect from a subscription that a later one has replaced
changes nothing.

The reconnect releases the subscription that disconnected before it subscribes again: it detaches the disconnect
handler, takes the subscription out of the destination's state and disposes it, so a destination that drops
repeatedly does not leave a channel or processor behind for each drop. A dispose that throws is logged as a warning
naming the destination, and the reconnect still runs. Connection recovery and shutdown take the subscription out of
the state the same way, so whichever of the three gets a subscription disposes it, and none disposes it twice.

### Initial subscription readiness {#subscriptions-ready}

`SubscriptionsReady` completes once the worker finishes its initial subscription pass against every configured destination, regardless of per-destination success or failure. `WaitForSubscriptionsReadyAsync` awaits the same signal with cancellation support, while `SubscriptionStatusChanged` reports every subsequent state transition per destination.

### Observability

Monitor subscription state through:

**Logging**:
- Initial retries (attempts 1 through `InitialRetryAttempts`): Warning level with full details
- Indefinite retries (beyond `InitialRetryAttempts`): logged only every 10th attempt to reduce noise

**Metrics** (if using health checks):
- Total subscriptions count
- Active subscriptions count
- Failed subscriptions count
- Recovering subscriptions count

**Diagnostic Data**:
Access subscription state programmatically through the health check data dictionary.

## Service Name Resolution

The consumer uses service name for subscription naming:

1. **`IServiceInstanceProvider`** - If registered, uses `ServiceName` property
2. **Entry Assembly** - Falls back to assembly name
3. **Default** - Uses "UnknownService" as ultimate fallback

Register a custom provider for explicit control:

```csharp{title="Service Name Resolution" description="Register a custom provider for explicit control:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Service", "Name"] tests=["TransportConsumerBuilderExtensionsTests.AddTransportConsumer_UsesServiceInstanceProviderServiceNameAsync"]}
builder.Services.AddSingleton<IServiceInstanceProvider>(
    new ServiceInstanceProvider(
        instanceId: TrackedGuid.New(),
        serviceName: "MyOrderService",
        hostName: Environment.MachineName,
        processId: Environment.ProcessId));
```

Alternatively, set the `Whizbang:ServiceName` (or `ServiceName`) configuration key and use the default `ServiceInstanceProvider(IConfiguration?)` constructor, which resolves the name from configuration before falling back to the entry assembly name.

```csharp{title="Service Name via Configuration" description="Resolve service name from configuration:" category="Configuration" difficulty="BEGINNER" tags=["Messaging", "Transports", "Service", "Name"] tests=["ServiceInstanceProviderTests.ServiceInstanceProvider_WithConfiguration_ResolvesServiceName_FromWhizbangKeyAsync"]}
builder.Services.AddSingleton<IServiceInstanceProvider>(sp =>
    new ServiceInstanceProvider(sp.GetRequiredService<IConfiguration>()));
```

## Prerequisites

Before calling `AddTransportConsumer()`:

1. **Transport Registration** - Call `AddAzureServiceBusTransport()` or `AddRabbitMQTransport()` to consume from other services. Without one the host still starts, with cross-service messaging off (see [A host with no message broker](#no-transport))
2. **Routing Configuration** - Call `WithRouting()` to configure routing options
3. **Receptors** (optional) - Call `AddReceptors()` for message handlers

## Related Documentation

- [Routing](../../fundamentals/dispatcher/routing.md) - Namespace-based routing configuration
- Inbox/Outbox - Message persistence and delivery guarantees
- Workers - Background processing workers
- [RabbitMQ Transport](./rabbitmq.md) - RabbitMQ transport configuration
- [Azure Service Bus Transport](./azure-service-bus.md) - Azure Service Bus transport configuration

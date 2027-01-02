---
title: Transport Names
pageType: reference
version: 1.0.0
category: Fundamentals
order: 2
description: >-
  The name of every topic, subscription, queue and exchange Whizbang uses
  comes from one function in the shared contracts: the rules, the two defects
  the single function fixed, and how names stay stable across a rolling deploy.
tags: >-
  transport names, topics, subscriptions, queues, exchanges, naming,
  TransportNames, Azure Service Bus, RabbitMQ, DefaultQueueName, rolling deploy
codeReferences:
  - src/Whizbang.Contracts/TransportNames.cs
  - src/Whizbang.Core/Routing/CommandInboxNaming.cs
  - src/Whizbang.Core/Routing/NamespaceRoutingStrategy.cs
  - src/Whizbang.Transports.AzureServiceBus/ServiceBusSubscriptionNameHelper.cs
  - src/Whizbang.Transports.AzureServiceBus/ServiceBusEntityProvisioning.cs
  - src/Whizbang.Transports.RabbitMQ/RabbitMQTransport.cs
  - src/Whizbang.Transports.RabbitMQ/RabbitMQInfrastructureProvisioner.cs
testReferences:
  - tests/Whizbang.Contracts.Tests/TransportNamesTests.cs
  - tests/Whizbang.Core.Component.Tests/SourceGuards/TransportNameSourceGuardTests.cs
  - tests/Whizbang.Transports.RabbitMQ.Tests/RabbitMQInfrastructureProvisionerManifestTests.cs
  - tests/Whizbang.Transports.AzureServiceBus.Tests/ServiceBusSubscriberCollisionTests.cs
---

# Transport Names

The name of every topic, subscription, queue and exchange comes from one function, `TransportNames` in the
[shared contracts assembly](shared-contracts). The transport, the provisioner, a test and a tool that reads a running
system all call the same function, so they cannot disagree about what an entity is called.

Every function takes names, never a `Type` or a broker type, and is pure. This page states naming version 1
(`ContractSemantics.NAMING_VERSION`): the naming the library has always used.

For a RUNNING service, read the resolved names from the service's own description when it reports them. The functions
here are for the library's own call sites and for a reader that has only the inputs.

## Event topics {#event-topics}

| Name | Function | Rule | Example |
|---|---|---|---|
| The topic of a contract namespace's events | `TransportNames.EventTopic(contractNamespace)` | The namespace in lower case | `MyApp.Orders.Events` gives `myapp.orders.events` |
| The broker entity of any address or topic | `TransportNames.TopicEntity(address)` | The address in lower case | `MyApp.Orders.Events` gives `myapp.orders.events` |

`NamespaceRoutingStrategy.DefaultTypeToTopic` reads a type's namespace and calls `EventTopic`.

## Command topics {#command-topics}

| Name | Function or constant | Rule | Example |
|---|---|---|---|
| A namespace's command inbox | `TransportNames.CommandInboxTopic(contractNamespace)` | `inbox.` and the namespace in lower case | `inbox.myapp.orders.commands` |
| The shared inbox | `TransportNames.SHARED_INBOX_TOPIC` | Fixed | `inbox` |
| The prefix of every namespace inbox | `TransportNames.COMMAND_INBOX_TOPIC_PREFIX` | Fixed | `inbox.` |

`CommandInboxNaming.TopicFor` calls `CommandInboxTopic`. See [namespace inboxes](../dispatcher/routing#namespace-inbox).

## Control and broadcast topics {#control-and-broadcast-topics}

| Name | Function or constant | Value |
|---|---|---|
| System broadcast | `TransportNames.SYSTEM_BROADCAST_TOPIC` | `inbox.whizbang` |
| Control signals a later one supersedes | `TransportNames.CONTROL_BROADCAST_TOPIC` | `inbox.whizbang.control` |
| A service's own control inbox | `TransportNames.ServiceControlTopic(serviceName)` | `inbox.whizbang.service.` and the normalized service name |
| Operating-mode control plane | `TransportNames.OPERATING_MODE_TOPIC` | `whizbang.operating-mode` |

`TransportNames.NormalizeServiceName` gives a service's name in the one form every broker-facing use of it takes:
trimmed, lower case, with every character other than a letter, a digit, `.`, `-` and `_` replaced by `-`.
`Order Service/West` gives `order-service-west`.

## Azure Service Bus subscriptions {#azure-service-bus-subscriptions}

`TransportNames.AzureServiceBusSubscription(subscriberName, topicName)`:

1. `{subscriber}-{topic}`, in lower case.
2. `#`, `*`, `/`, `\` and `,` become hyphens; runs of hyphens collapse to one; leading and trailing hyphens go.
3. A name longer than 50 characters (`TransportNames.AZURE_SERVICE_BUS_SUBSCRIPTION_MAX_LENGTH`, the broker's limit)
   is cut to 50, and a trailing hyphen left by the cut goes.

The rule is not one to one. Two subscribers on one topic get the same subscription name when their names agree over
the first 50 characters of `{subscriber}-{topic}`, or differ only in case or in a replaced character. They then share
one subscription and each receives only part of the topic's messages. Naming version 1 keeps the rule, so no existing
subscription is renamed, and the provisioner finds and reports the second subscriber: see
[Two subscribers, one subscription name](../../messaging/transports/azure-service-bus#two-subscribers-one-subscription-name).

{verified: TransportNamesTests.AzureServiceBusSubscription_IsSubscriberDashTopic_SanitizedAsync, TransportNamesTests.AzureServiceBusSubscription_AtTheLimit_IsNotCut_AndOverIt_IsCutToTheLimitAsync}

## RabbitMQ queues and exchanges {#rabbitmq-queues-and-exchanges}

| Name | Function | Rule |
|---|---|---|
| The queue a subscriber consumes an exchange through | `TransportNames.RabbitMqQueue(defaultQueueName, subscriberName, exchangeName)` | `RabbitMQOptions.DefaultQueueName` when it is set; `{subscriber}-{exchange}` otherwise, as given (not lower-cased) |
| The dead-letter queue beside a queue | `TransportNames.RabbitMqDeadLetterQueue(queueName)` | The queue's name and `.dlq` |
| The dead-letter exchange beside an exchange | `TransportNames.RabbitMqDeadLetterExchange(exchangeName)` | The exchange's name and `.dlx.direct` |
| The fanout dead-letter exchange earlier releases declared | `TransportNames.RabbitMqEarlierFanoutDeadLetterExchange(exchangeName)` | The exchange's name and `.dlx` |

An exchange is named by `TopicEntity`, like any topic.

### The provisioned queue is the consumed queue {#the-provisioned-queue-is-the-consumed-queue}

The transport has always consumed `DefaultQueueName` when the option is set. The provisioner used to declare
`{service}-{exchange}` whatever the option said, so with the option set it declared and bound a queue that nothing
consumed, and messages collected in it. The backlog sample read a third spelling. All three now call
`RabbitMqQueue` with the same option, so the queue that is declared is the queue that is consumed and sampled in every
configuration.

A deployment that sets `DefaultQueueName` and was provisioned by an earlier release has `{service}-{exchange}` queues
that were bound and never consumed. They are not deleted for you: check them for messages you want, then remove them.

{verified: RabbitMQInfrastructureProvisionerManifestTests.ProvisionManifest_WithADefaultQueueName_DeclaresTheQueueTheTransportConsumesAsync}

## One function per name {#one-function-per-name}

A source guard fails the build's tests when a transport name is put together by hand under `src`, outside the shared
contracts:

- a fixed topic or a dead-letter suffix written as a literal, anywhere;
- `{a}-{b}` put together, or a name lower-cased by hand, in a transport assembly;
- the shared inbox written as a literal, or a topic lower-cased by hand, in the routing strategies.

A line that has the shape and is not a transport name (a consumer tag, a routing key, a metric label) says so on the
line above it: `// not a transport name: <why>`.

{verified: TransportNameSourceGuardTests.NoSource_BuildsATransportNameByHandAsync}

## Across a rolling deploy {#across-a-rolling-deploy}

Naming version 1 is the only version, and it is the naming every earlier release used. An instance of an earlier
release and an instance of this one therefore name every topic, subscription, queue and exchange the same way, and a
service upgraded in place keeps reading the entities it read before. Nothing is renamed by taking this release, with
one exception that is a fix: a RabbitMQ deployment that sets `DefaultQueueName` now has that queue provisioned, which
is the queue its transport already consumed.

A later change to any name is a new naming version. The [ledger](shared-contracts#versions) records what the step
costs, and a step that renames entities ships with the way a deployment moves while both versions run.

## Design choices {#design-choices}

| Choice | Why |
|---|---|
| The rules live in the shared contracts, not in the transport assemblies | The Azure Service Bus rule sat in an assembly that references the broker SDK, and the RabbitMQ rule was written three times, in three spellings. A tool cannot reference a broker SDK to learn a name |
| Azure Service Bus names over the limit are still cut, with no hash added | Adding a hash renames the subscription of every service whose name is over the limit. During a rolling deploy the old and the new instances of one service would read two subscriptions, each receiving every message, and the old subscription would keep collecting messages after the last old instance stopped. Telling "this service's old subscription" from "another service's subscription of the same name" needs a record of who a subscription belongs to, which no subscription created before this release carries. This release starts that record and reports a collision; the rename can follow as naming version 2 once the record exists |
| A collision is reported, and never blocks start-up | A second subscriber on a subscription splits messages; it does not make this service less able to serve. It is an error log and a drift finding that degrades health, as a second owner of a command inbox is |
| `DefaultQueueName` is honored everywhere instead of removed | The transport has always honored it, so a deployment may depend on it. Making the provisioner agree changes nothing a working deployment consumes |

{verified: ServiceBusSubscriberCollisionTests.TheTwoNames_GiveOneSubscriptionName_UnderNamingVersion1Async, ServiceBusSubscriberCollisionTests.ASubscriptionAnEarlierReleaseCreated_KeepsItsName_AndIsRecordedForTheServiceAsync}

## Related

- [Shared contracts assembly](shared-contracts)
- [Azure Service Bus transport](../../messaging/transports/azure-service-bus#subscription-naming)
- [RabbitMQ transport](../../messaging/transports/rabbitmq)
- [Routing](../dispatcher/routing)

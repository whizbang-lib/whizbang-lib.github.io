---
title: Shared Transport Options
pageType: reference
version: 1.0.0
category: Messaging
order: 10
description: >-
  Reference for TransportOptions, the base class a custom transport can derive its options from, with shared
  concurrency, prefetch, retry and provisioning settings and a check against the transport's capabilities.
tags: 'messaging, transports, configuration, prefetch, retries, concurrency'
codeReferences:
  - src/Whizbang.Core/Transports/TransportOptions.cs
testReferences:
  - tests/Whizbang.Transports.Tests/TransportOptionsTests.cs
---

# Shared Transport Options

`TransportOptions` is an abstract base class for the options of a transport you write yourself. It holds the settings most
transports need, with defaults, and can warn about a setting the transport has no capability for.

The RabbitMQ and Azure Service Bus transports do not derive from it. Each has its own options class with its own names and
defaults, so set those on [RabbitMQ](rabbitmq.md) and [Azure Service Bus](azure-service-bus.md) instead.

## Shared Settings

| Property | Default | Needs capability | Purpose |
|---|---|---|---|
| `ConcurrentMessageLimit` | `10` | `PublishSubscribe` | Messages one consumer processes at the same time. |
| `MessagePrefetchCount` | `0` | `PublishSubscribe` | Messages buffered from the broker ahead of processing (`0` disables prefetch). |
| `FailedMessageRetryLimit` | `10` | `Reliable` | Delivery attempts before a message is dead-lettered. |
| `AutoProvisionDeadLetterInfrastructure` | `true` | `Reliable` | Create the dead-letter queue when it is missing. |
| `EnableOrderedDelivery` | `true` | `Ordered` | Deliver the messages of one stream in order. |
| `ConcurrentOrderedStreams` | `64` | `Ordered` | Ordered streams processed at the same time. |
| `AutoProvisionInfrastructure` | `true` | None | Create the topics, queues and subscriptions that are missing. |
| `InitialConnectionRetryAttempts` | `5` | None | Connection attempts made at startup before `RetryConnectionIndefinitely` decides whether to go on. |
| `InitialConnectionRetryDelay` | `00:00:01` | None | Wait before the first connection retry. |
| `MaxConnectionRetryDelay` | `00:02:00` | None | Longest wait between connection retries. |
| `ConnectionRetryBackoffMultiplier` | `2.0` | None | Growth of the wait after each failed attempt. |
| `RetryConnectionIndefinitely` | `true` | None | Keep retrying after the initial attempts, with the growing wait. |

{verified: TransportOptionsTests.ConcurrentMessageLimit_DefaultsTo10Async, TransportOptionsTests.MessagePrefetchCount_DefaultsTo0Async, TransportOptionsTests.FailedMessageRetryLimit_DefaultsTo10Async, TransportOptionsTests.ConcurrentOrderedStreams_DefaultsTo64Async, TransportOptionsTests.InitialConnectionRetryAttempts_DefaultsTo5Async, TransportOptionsTests.MaxConnectionRetryDelay_DefaultsTo120SecondsAsync}

## Deriving Options for a Custom Transport

The settings do nothing by themselves: your transport reads them. Call `ValidateForCapabilities` when the transport starts
to log a warning for each setting whose capability it does not declare
{verified: TransportOptionsTests.ValidateForCapabilities_WarnsOnMessagePrefetchCount_WhenNotPublishSubscribeAsync, TransportOptionsTests.ValidateForCapabilities_NoWarnings_WhenAllCapabilitiesPresentAsync}. `EnableOrderedDelivery` is on by default, so a
transport without ordered delivery turns it off to avoid that warning {verified: TransportOptionsTests.ValidateForCapabilities_WarnsOnEnableOrderedDelivery_WhenNotOrderedAsync}.

```csharp{title="Derive the options of a custom transport" description="Inherits the shared settings, adds one of its own, and checks them against the transport's capabilities." framework="NET10" category="Messaging" difficulty="INTERMEDIATE" tags=["transports", "configuration", "extending"] tests=["TransportOptionsTests.Subclass_InheritsUnchangedDefaultsAsync", "TransportOptionsTests.ValidateForCapabilities_WarnsOnEnableOrderedDelivery_WhenNotOrderedAsync"]}
using Whizbang.Core.Transports;

public sealed class MyBrokerOptions : TransportOptions {
  public required string Endpoint { get; set; }
}

var options = new MyBrokerOptions { Endpoint = "broker.internal", ConcurrentMessageLimit = 16, EnableOrderedDelivery = false };
options.ValidateForCapabilities(TransportCapabilities.PublishSubscribe | TransportCapabilities.Reliable, logger);
```

## Related

- [Transports Overview](transports.md)
- [Transport Consumer](transport-consumer.md)

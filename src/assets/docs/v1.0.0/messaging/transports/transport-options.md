---
title: Shared Transport Options
pageType: reference
version: 1.0.0
category: Messaging
order: 10
description: >-
  Reference for TransportOptions shared across RabbitMQ, Azure Service Bus, and
  in-process transports, including concurrency, prefetch, retries, and startup gates.
tags: 'messaging, transports, configuration, prefetch, retries, concurrency'
codeReferences:
  - src/Whizbang.Core/Transports/TransportOptions.cs
testReferences:
  - tests/Whizbang.Transports.Tests/TransportOptionsTests.cs
---

# Shared Transport Options

`TransportOptions` is the abstract base class inherited by transport-specific option classes (`RabbitMQOptions`, `AzureServiceBusOptions`, and test transports). Settings are validated at startup against each transport's declared `TransportCapabilities`; if a setting requires a capability the transport does not support, a warning is logged and the option is ignored.

## Shared Settings

| Property | Default | Capability Gate | Purpose |
|---|---|---|---|
| `ConcurrentMessageLimit` | `10` | `PublishSubscribe` | Maximum messages processed concurrently by one consumer. |
| `MessagePrefetchCount` | `0` | `PublishSubscribe` | Sliding-window broker buffer size (`0` disables prefetch). |
| `FailedMessageRetryLimit` | `10` | `Reliable` | Delivery attempts before dead-lettering. |
| `InitialConnectionRetryAttempts` | `5` | Connection retry | Initial broker connect retries before backoff/escalation. |

```mermaid{caption="Startup validation compares configured TransportOptions properties against the active transport's TransportCapabilities flags." tests=["TransportOptionsTests.ConcurrentMessageLimit_DefaultsTo10Async", "TransportOptionsTests.MessagePrefetchCount_DefaultsTo0Async", "TransportOptionsTests.FailedMessageRetryLimit_DefaultsTo10Async"]}
flowchart LR
    Opts["TransportOptions (Derived)"] --> Check{"Transport declares required capability?"}
    Check -->|Yes| Apply["Apply concurrency, prefetch, and retry limits"]
    Check -->|No| Warn["Log warning & ignore unsupported setting"]
```

## Example Configuration

```csharp{title="Configure shared TransportOptions defaults" description="Sets shared concurrency, prefetch, and failure retry limits through a concrete TransportOptions derivation." framework="NET10" category="Messaging" difficulty="BEGINNER" tags=["transports", "configuration", "retries"] tests=["TransportOptionsTests.ConcurrentMessageLimit_DefaultsTo10Async", "TransportOptionsTests.MessagePrefetchCount_DefaultsTo0Async", "TransportOptionsTests.FailedMessageRetryLimit_DefaultsTo10Async"]}
services.Configure<RabbitMQOptions>(options => {
  options.ConcurrentMessageLimit = 16;
  options.MessagePrefetchCount = 32;
  options.FailedMessageRetryLimit = 5;
});
```

## Related

- [Transports Overview](transports.md)
- [Transport Consumer](transport-consumer.md)

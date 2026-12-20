---
title: Raw Receptors
pageType: guide
version: 1.0.0
category: Receptors
order: 5
description: >-
  Handle inbound messages as raw JsonElement payloads via IRawReceptor when a
  consuming service does not reference the producer's contracts assembly.
tags: 'receptors, raw-receptors, json, integration, anti-corruption, aot'
codeReferences:
  - src/Whizbang.Core/Messaging/IRawReceptor.cs
  - src/Whizbang.Core/Messaging/IRawReceptorRegistry.cs
  - src/Whizbang.Core/Messaging/RawReceptorRegistry.cs
  - src/Whizbang.Generators/RawReceptorDiscoveryGenerator.cs
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RawReceptorRegistryTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/RawReceptorRegistryCoverageTests.cs
  - tests/Whizbang.Generators.Tests/RawReceptorDiscoveryGeneratorTests.cs
---

# Raw Receptors

`IRawReceptor` is an opt-in fallback receptor that receives an inbound envelope's unparsed `JsonElement` payload instead of a typed CLR message. Use it for integration adapters, generic audit handlers, or cross-service shims when a service should not reference the publisher's contracts assembly.

## Resolution Precedence

Typed receptors always take precedence over raw receptors. When a message arrives at the receive boundary and no typed CLR deserialization and `IReceptor<TMessage>` path handles it, `RawReceptorRegistry` looks up an `IRawReceptor` by normalized type name (ignoring assembly version drift) {verified: RawReceptorRegistryTests.FindByTypeName_VersionDifferent_StillResolvesAsync}:

```mermaid{caption="Inbound resolution order: typed deserialization runs first; IRawReceptorRegistry handles unmapped payloads as JsonElement when a raw receptor matches TargetMessageTypeName." tests=["RawReceptorRegistryTests.FindByTypeName_RegisteredReceptor_ReturnsItAsync", "RawReceptorRegistryTests.FindByTypeName_NotRegistered_ReturnsNullAsync"]}
flowchart TD
    Inbound["Inbound Envelope"] --> Typed{"Typed CLR context &amp; IReceptor match?"}
    Typed -->|Yes| RunTyped["Invoke typed IReceptor"]
    Typed -->|No| RawLookup["RawReceptorRegistry.FindByTypeName(messageType)"]
    RawLookup -->|Match| RunRaw["Invoke IRawReceptor.HandleAsync(JsonElement)"]
    RawLookup -->|None| Drop["No local handler"]
```

## Implementing IRawReceptor

Implement `IRawReceptor` and specify `TargetMessageTypeName` using the wire type name (`Namespace.Type, Assembly`). The source generator discovers concrete `IRawReceptor` classes automatically at compile time via a module initializer {verified: RawReceptorDiscoveryGeneratorTests.Generator_WithRawReceptors_EmitsModuleInitializerAsync}:

```csharp{title="Implement a raw receptor" description="Handles an external event without referencing the publisher's contracts assembly by reading fields from JsonElement." framework="NET10" category="Receptors" difficulty="INTERMEDIATE" tags=["raw-receptors", "json", "integration"] tests=["RawReceptorRegistryTests.FindByTypeName_RegisteredReceptor_ReturnsItAsync", "RawReceptorDiscoveryGeneratorTests.Generator_WithRawReceptors_EmitsModuleInitializerAsync"]}
using System.Text.Json;
using Whizbang.Core.Messaging;

public sealed class LegacyOrderAuditRawReceptor : IRawReceptor {
  public string TargetMessageTypeName => "LegacyOrders.OrderPlaced, LegacyOrders.Contracts";

  public Task HandleAsync(JsonElement payload, CancellationToken cancellationToken) {
    if (payload.TryGetProperty("orderId", out var orderId)) {
      // Translate, audit, or republish a local domain event
    }
    return Task.CompletedTask;
  }
}
```

## Registry Rules

- **One raw receptor per target type**: Registering two `IRawReceptor` implementations with the same normalized `TargetMessageTypeName` throws `InvalidOperationException` {verified: RawReceptorRegistryTests.Constructor_DuplicateTargetTypeName_ThrowsAsync}.
- **Safe misses**: Unregistered, null, or empty type names return `null` from `FindByTypeName` without throwing {verified: RawReceptorRegistryTests.FindByTypeName_NotRegistered_ReturnsNullAsync, RawReceptorRegistryCoverageTests.FindByTypeName_NullTypeName_ReturnsNullAsync, RawReceptorRegistryCoverageTests.FindByTypeName_EmptyTypeName_ReturnsNullAsync}.
- **Abstract classes skipped**: Abstract base classes implementing `IRawReceptor` are ignored by source generation {verified: RawReceptorDiscoveryGeneratorTests.Generator_AbstractRawReceptor_SkippedAsync}.

## See Also

- [Receptors Overview](./receptors.md)
- [Message Envelopes](../../messaging/message-envelopes.md)
- [Transport Consumer](../../messaging/transports/transport-consumer.md)

---
title: Publishing Events and Re-Emission Diagnostics
pageType: concept
version: 1.0.0
category: Messaging
order: 12
description: >-
  How ReEmissionDiagnostic detects when a service publishes an event type that its
  own receptors or perspectives also consume to flag potential amplification loops.
tags: 'messaging, events, publishing, diagnostics, metrics, re-emission, cascades'
codeReferences:
  - src/Whizbang.Core/Observability/ReEmissionDiagnostic.cs
testReferences:
  - tests/Whizbang.Core.Tests/Observability/ReEmissionDiagnosticTests.cs
  - tests/Whizbang.Core.Tests/Observability/ReEmissionDiagnosticBranchCoverageTests.cs
---

# Publishing Events and Re-Emission Diagnostics

When a service both publishes and consumes the same event type, a handler cascade can re-raise events across hops and amplify write load. `ReEmissionDiagnostic` observes outbound emissions at the publish seam without blocking legitimate enrichment pipelines.

## Diagnostic Behavior

At construction, `ReEmissionDiagnostic` normalizes every handled message type reported by `IReceptorRegistryQuery`. On each publish, `RecordEmission(wireTypeName)`:

1. Ignores types not consumed locally so normal cross-service events incur only a hash-set lookup {verified: ReEmissionDiagnosticTests.Emit_OfUnconsumedType_IsSilentAsync}.
2. Increments the `whizbang.dispatcher.re_emissions` counter (tagged with `type`) for matching consumed types {verified: ReEmissionDiagnosticTests.Dispatcher_Publish_OfConsumedType_FiresTheDiagnosticAsync}.
3. Emits a structured warning log once per type name to surface feedback loops without flooding logs under load {verified: ReEmissionDiagnosticTests.Emit_OfConsumedType_CountsAndWarnsOnceAsync}.

```mermaid{caption="ReEmissionDiagnostic compares published wire type names against locally handled types and records metrics plus a one-time warning." tests=["ReEmissionDiagnosticTests.Emit_OfConsumedType_CountsAndWarnsOnceAsync", "ReEmissionDiagnosticTests.Emit_OfUnconsumedType_IsSilentAsync"]}
flowchart LR
    Publish["Dispatcher Publish"] --> Normalize["Normalize wire type name"]
    Normalize --> Check{"In local consumed set?"}
    Check -->|No| Silent["Silent pass-through"]
    Check -->|Yes| Metric["Increment whizbang.dispatcher.re_emissions"]
    Metric --> First{"First sighting for type?"}
    First -->|Yes| Warn["Log Warning once"]
    First -->|No| Done["Skip repeat log"]
```

## Observing Re-Emissions

```csharp{title="Observe re-emission diagnostics on a Dispatcher publish" description="Demonstrates publishing an event consumed in the same service where ReEmissionDiagnostic records metrics without failing dispatch." framework="NET10" category="Messaging" difficulty="INTERMEDIATE" tags=["messaging", "diagnostics", "metrics"] tests=["ReEmissionDiagnosticTests.Dispatcher_Publish_OfConsumedType_FiresTheDiagnosticAsync"]}
await dispatcher.PublishAsync(new OrderEnrichedEvent(orderId), cancellationToken);
// If this service also hosts a receptor for OrderEnrichedEvent,
// whizbang.dispatcher.re_emissions increments and logs one Warning.
```

## Related

- [Message Cascade](../dispatcher/message-cascade.md)
- [Metrics Reference](../../operations/observability/metrics.md)

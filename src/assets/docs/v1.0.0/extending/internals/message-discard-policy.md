---
title: Message Discard Policy and Reasons
pageType: concept
version: 1.0.0
category: Extending
order: 8
description: >-
  How Whizbang evaluates inbound, inbox, and outbox messages at discard gates using
  compile-time catalogs, runtime receptor registrations, and retired event rules.
tags: 'internals, routing, discard-policy, retired-types, telemetry, inbox'
codeReferences:
  - src/Whizbang.Core/Routing/MessageDiscardReason.cs
  - src/Whizbang.Core/Messaging/IReceptorRegistry.cs
testReferences:
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/MessageDiscardPolicyTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Routing/MessageDiscardPolicyCoverageTests.cs
---

# Message Discard Policy and Reasons

At transport receive, inbox dispatch, and outbox publish boundaries, Whizbang decides whether to process, keep, or skip a message using `MessageDiscardReason` as both the structured log reason and OpenTelemetry metric tag.

## Discard Reasons

| Reason | Meaning | Default Action |
|---|---|---|
| `None` | Message has a valid local/runtime consumer or policy requires keeping it. | Process normally |
| `NoLocalConsumer` | Service declares neither a compiled receptor/perspective nor a runtime consumer. | Skip cleanly (absorbed domains keep composables) |
| `NoKnownConsumer` | Event catalog reports zero subscribers anywhere in the system. | Skip publish |
| `RegistryChanged` | In-flight inbox row binds to a handler absent after a rolling upgrade. | Skip and log once per type |
| `DomainNotOwned` | Subscription delivered a topic outside owned namespaces. | Warning log and discard |
| `RetiredType` | Event type is marked retired and not declared locally. | Discard without storing |

```mermaid{caption="Discard gates consult retired-type config, compile-time receptors, runtime HasRuntimeConsumerFor registrations, and composite/offload exceptions." tests=["MessageDiscardPolicyTests.EvaluateReceive_TypeWithNoConsumer_ReturnsShouldDiscard_NoLocalConsumerAsync", "MessageDiscardPolicyTests.EvaluateReceive_ARetiredType_IsDiscardedAsRetired_EvenWhenConsumedOrAbsorbedAsync", "MessageDiscardPolicyTests.EvaluateReceive_BodyOffloadClaimEnvelope_NeverDiscardsAsync"]}
flowchart LR
    Msg["Message Envelope"] --> Gate{"Check Offload / Composite / Retired"}
    Gate -->|Offload Claim| Keep["Keep (None)"]
    Gate -->|"Retired (not declared locally)"| Retired["Discard (RetiredType)"]
    Gate -->|Active| Consumer{"Compile-time or HasRuntimeConsumerFor?"}
    Consumer -->|Yes| Keep
    Consumer -->|No| Skip["Discard (NoLocalConsumer / RegistryChanged)"]
```

## Protecting Control-Plane Receptors

Control-plane handlers registered dynamically at runtime implement `IReceptorRegistry.HasRuntimeConsumerFor(clrTypeName)` so receive and inbox discard gates preserve their messages rather than dropping them as unconsumed {verified: MessageDiscardPolicyTests.EvaluateReceive_BodyOffloadClaimEnvelope_NeverDiscardsAsync, MessageDiscardPolicyTests.EvaluateReceive_TypeWithLocalConsumer_ReturnsShouldNotDiscardAsync}.

```csharp{title="Discard gate evaluation invariants" description="Summarizes key routing policy rules verified across receive, inbox, and outbox boundaries." framework="NET10" category="Extending" difficulty="ADVANCED" tags=["internals", "routing", "discard-policy"] tests=["MessageDiscardPolicyTests.EvaluateReceive_TypeWithNoConsumer_ReturnsShouldDiscard_NoLocalConsumerAsync", "MessageDiscardPolicyTests.EvaluateInbox_TypeNoLongerInRegistry_ReturnsShouldDiscard_RegistryChangedAsync", "MessageDiscardPolicyTests.RecordDiscard_LogsAtWarningLevel_ForDomainNotOwnedAsync"]}
// Transport receive: unconsumed events skip with NoLocalConsumer
// Rolling upgrade: stale inbox rows skip with RegistryChanged and log once per type
// Misrouted topic: DomainNotOwned logs at Warning and increments discard metrics
```

## Related

- [Retired Event Types](../../fundamentals/events/retired-event-types.md)
- [Message Routing](../../fundamentals/dispatcher/routing.md)

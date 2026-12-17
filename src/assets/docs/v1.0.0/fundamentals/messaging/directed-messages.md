---
title: Directed Messages
pageType: concept
order: 11
description: >-
  A message is broadcast unless its envelope names the one service it is for. A directed message reaches every
  subscriber of its topic, and every service it does not name stores it settled without processing it. Events only
  their publisher acts on, such as a saga's watchdog tick, are directed at the publisher automatically.
tags: 'directed-messages, target, broadcast, self-addressed, ISelfAddressedEvent, foreign_target, saga-triggers, inbox'
codeReferences:
  - src/Whizbang.Core/Observability/IMessageEnvelope.cs
  - src/Whizbang.Core/Observability/MessageEnvelope.cs
  - src/Whizbang.Core/Workers/TransportConsumerWorker.cs
  - src/Whizbang.Core/Workers/ReceiveConsumerGate.cs
  - src/Whizbang.Core/Messaging/InboxReceiveDiscard.cs
  - src/Whizbang.Core/Messaging/ISelfAddressedEvent.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/Messaging/RedeliveryPump.cs
  - src/Whizbang.Sagas/SagaCompletionWatchdogTickEvent.cs
  - src/Whizbang.Sagas/SagaAbandonDeadlineEvent.cs
  - src/Whizbang.Sagas/SagaReclaimDueEvent.cs
  - src/Whizbang.Sagas/SagaServiceCollectionExtensions.cs
  - src/Whizbang.Sagas/Services/DispatcherSagaEventEmitter.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerDirectedTargetTests.cs
  - tests/Whizbang.Core.Component.Tests/Dispatcher/SelfAddressedEventComponentTests.cs
  - tests/Whizbang.Core.Component.Tests/Dispatcher/SelfAddressedEventComponentTestTypes.cs
  - tests/Whizbang.Sagas.Component.Tests/Services/SagaFrameworkEventRoutingTests.cs
  - tests/Whizbang.Sagas.Component.Tests/Services/SagaWatchdogTickRoutingTests.cs
  - tests/Whizbang.Sagas.Tests/SagaBackgroundTriggerSecurityTests.cs
---

# Directed Messages

Most messages are **broadcast**: every service subscribed to the topic a message travels on receives it, and each
decides for itself whether anything there consumes it. A **directed** message names the one service it is for. It
still travels on a topic, so every subscriber of that topic still receives a copy, but only the service it names
processes it. Every other service stores its copy settled and does nothing more with it.

Direction is for traffic that has exactly one rightful receiver: a repair answer to the service that asked, a
control-plane reply, or an event only its publisher acts on. Domain facts should broadcast. A fact is something any
service may subscribe to, and naming one receiver would hide it from the rest.

## The target {#the-target}

{verified: TransportConsumerWorkerDirectedTargetTests.EnvelopeTarget_RoundTripsAsTgtAndOmitsWhenNullAsync}

The envelope carries the direction: `IMessageEnvelope.Target` holds the logical service name the message is directed
at, or `null` for a broadcast, which is the default. On the wire it is the compact key `tgt`, and it is left out of
the JSON when the message is a broadcast, so a broadcast costs nothing extra. The name is the service name each
instance reports through `IServiceInstanceProvider`, the same name the
[addressed delivery](../../messaging/addressed-delivery#service-names) handshake uses.

## What a receiver does with it {#what-a-receiver-does}

{verified: TransportConsumerWorkerDirectedTargetTests.ForeignTarget_IsDiscardedBeforeInboxAsync, TransportConsumerWorkerDirectedTargetTests.MatchingTarget_IsAcceptedAsync, TransportConsumerWorkerDirectedTargetTests.AbsentTarget_IsAcceptedAsync, TransportConsumerWorkerDirectedTargetTests.ForeignTarget_WithoutServiceIdentity_IsAcceptedFailOpenAsync, TransportConsumerWorkerDirectedTargetTests.ForeignTarget_FrameworkMintedMessage_IsDiscardedWithoutARowAsync, TransportConsumerWorkerDirectedTargetTests.MatchingTarget_FrameworkMintedMessage_IsStoredAsync}

The transport consumer reads the target at the receive seam, before it deserializes the payload, stores it in the
inbox for processing, or fans a composite out:

```mermaid{caption="The receive seam reads the envelope's target first: no target or this service's name is processed as usual, another service's name is stored settled (or discarded with no row for framework traffic), and a service that cannot name itself accepts the message." tests=["TransportConsumerWorkerDirectedTargetTests.ForeignTarget_IsDiscardedBeforeInboxAsync","TransportConsumerWorkerDirectedTargetTests.MatchingTarget_IsAcceptedAsync","TransportConsumerWorkerDirectedTargetTests.AbsentTarget_IsAcceptedAsync","TransportConsumerWorkerDirectedTargetTests.ForeignTarget_WithoutServiceIdentity_IsAcceptedFailOpenAsync","TransportConsumerWorkerDirectedTargetTests.ForeignTarget_FrameworkMintedMessage_IsDiscardedWithoutARowAsync"]}
flowchart TD
  R[Message received] --> T{Target on the envelope?}
  T -->|none: broadcast| P[Processed as usual]
  T -->|this service| P
  T -->|another service| K{Does this service know its own name?}
  K -->|no| P
  K -->|yes| F{Framework control or minted traffic?}
  F -->|yes| D[Discarded: no inbox row]
  F -->|no| S[Stored settled: foreign_target, no body, never claimed]
```

| The target names | What the receiver does |
|---|---|
| Nobody (`null`, a broadcast) | Processes it as any received message. |
| This service | Processes it as any received message. |
| Another service | Stores it **settled**, with the reason `foreign_target` in `InboxMessage.DiscardedOnReceive`: no body is kept, it is never claimed, never copied into the event store and never dispatched. It is counted on `whizbang.transport.inbox.messages_discarded` under `reason=foreign_target` and logged at `Debug`. See [skipped messages are stored settled](../../messaging/transports/transport-consumer#skipped-messages). |
| Another service, and the message is framework control or minted traffic | Discards it with no inbox row at all ([framework traffic is discarded on receipt](../../messaging/transports/transport-consumer#framework-traffic-discarded-on-receipt)). |
| Anyone, but this service cannot name itself (no `IServiceInstanceProvider` wired) | Accepts it and processes it as usual. |

**Why a settled row and not a drop.** A directed message another service receives is noise for that service, but a
row says it arrived and why it was not processed, so the receipt stays inspectable and the deduplication of a later
copy still works. The row holds no body and is removed by the
[completed-inbox purge](../../operations/infrastructure/maintenance#completed-inbox-purge-is-bounded).

**Why a service that cannot name itself accepts.** Accepting is safe: the event-id conflict skip downstream makes a
duplicate acceptance harmless. Discarding is not: a service that wrongly decided a message was not its own could
starve the service it was really for. So the gate fails open.

## Where direction is used {#where-direction-is-used}

The framework directs its own point-to-point traffic:

- **Integrity repair and backfill answers.** A redelivery bundle or a backfill window's answer is directed at the
  service that asked for it, and usually also sent to that service's own control inbox
  ([directed integrity traffic](../../resilience/stream-integrity#directed-integrity-traffic)).
- **Events only their publisher acts on.** A saga's watchdog tick, abandon deadline and reclaim trigger are
  [self-addressed](#self-addressed-events).

Direction is a different thing from [addressed delivery](../../messaging/addressed-delivery). Addressed delivery
stamps a message with **every** service that consumes its type, so that a subscription can keep only what is
addressed to it, and leaves the message a broadcast to those consumers. A directed message names **one** service, and
the receive seam of every other service settles it, whatever its subscriptions.

## Self-addressed events {#self-addressed-events}

{verified: SelfAddressedEventComponentTests.ASelfAddressedEvent_IsWrittenAddressedToThePublishingServiceAsync, SelfAddressedEventComponentTests.AnOrdinaryEvent_StaysABroadcastAsync, SelfAddressedEventComponentTests.ASelfAddressedEvent_OfAServiceThatDoesNotKnowItsName_StaysABroadcastAsync, SagaFrameworkEventRoutingTests.AnotherServicesReclaimTrigger_IsNeitherStoredNorDeliveredAsync}

Some events are published to a shared topic but acted on only by the service that published them. A saga's completion
watchdog tick, its abandon deadline and its reclaim trigger are the framework's own: they are armed by the service
that runs the saga, scheduled through its outbox, and come back to it through the transport, where its saga service
handles them. They travel on the shared saga topic (`whizbang.sagas`), which every service that runs any saga
subscribes to.

An event that implements `ISelfAddressedEvent` (an `IEvent`) is written to the outbox **directed at the service that
publishes it**. The dispatcher sets the envelope's target to this service's name when it writes the outbox copy, so
another service that receives it from the shared topic stores it settled as a message directed at someone else: no
body kept, no event-store append, no dispatch. The publishing service receives its own copy and processes it as usual.

```csharp{title="Declaring a self-addressed event" description="An event only the publishing service acts on implements ISelfAddressedEvent, so the dispatcher writes it directed at the publisher and every other service stores its copy settled." framework="NET10" category="Messaging" difficulty="INTERMEDIATE" tags=["directed-messages", "ISelfAddressedEvent", "outbox", "target"] tests=["SelfAddressedEventComponentTests.ASelfAddressedEvent_IsWrittenAddressedToThePublishingServiceAsync", "SelfAddressedEventComponentTests.AnOrdinaryEvent_StaysABroadcastAsync"]}
// Only the service that publishes it acts on it, like a saga's reclaim trigger.
public record SaTriggerEvent([property: StreamId] Guid Id) : ISelfAddressedEvent;

// An ordinary event, broadcast to every subscriber.
public record SaBroadcastEvent([property: StreamId] Guid Id) : IEvent;

// Published by "service-a": the outbox copy's Target is "service-a".
await dispatcher.AsSystem().ForAllTenants().PublishAsync(new SaTriggerEvent(Guid.CreateVersion7()));
// The outbox copy's Target is null: a broadcast.
await dispatcher.AsSystem().ForAllTenants().PublishAsync(new SaBroadcastEvent(Guid.CreateVersion7()));
```

Two cases keep the event a broadcast:

- **The envelope already names a target.** The dispatcher never overrides a direction someone set.
- **This service cannot name itself.** With no service name (an unwired `IServiceInstanceProvider`, or the "unknown"
  placeholder), the dispatcher leaves the target empty. A target it cannot name would make every receiver, the
  publisher included, store the event settled, and nothing would ever act on it.

### A saga trigger always carries a context {#saga-triggers-carry-a-context}

{verified: SagaBackgroundTriggerSecurityTests.EverySelfAddressedSagaEvent_PublishedEveryWayWithNoContext_IsAcceptedByAStrictReceiverAsync, SagaBackgroundTriggerSecurityTests.ReDriveStalledSaga_FromABackgroundJob_ArmsATickAStrictReceiverAcceptsAsync, SagaBackgroundTriggerSecurityTests.Sweep_ClosedRunWithNoTenant_ItsTriggerIsAcceptedByAStrictReceiver_AndTheRunIsReclaimedAsync}

A self-addressed event is often published from a background path with no request behind it: the stranded-saga sweep on
a maintenance worker, or a re-drive from a scheduled job. Only the publishing service acts on it, and one stored with no
security scope is refused by that service's own receiver when its
[message security](../security/message-security) refuses anonymous messages: it is retried to the attempt limit and
dead-lettered, and the saga it was meant to move never moves (#3162).

So the saga event emitter (`DispatcherSagaEventEmitter`) publishes every self-addressed event that has no ambient
context as the system for all tenants, however it is published: immediately, scheduled, once, or once with a holder.
An event published inside a caller's context keeps that context, and any other event is published in the caller's
context as before. A guard test publishes every self-addressed saga event every way the emitter offers, with no
context, through the real dispatcher and the real security provider, and fails when a new event type or a new publish
path is added without this guarantee.

### Why the saga triggers are self-addressed {#why-saga-triggers-are-self-addressed}

Before #3078, every service that called `AddWhizbangSagas` subscribed to the shared saga topic, whether it ran a saga
or not, and stored every other service's ticks, deadlines and reclaim triggers in its own event store and inbox.
Shared infrastructure registration often calls `AddWhizbangSagas` in every service, so the cost was paid everywhere: rows
and streams for sagas the service would never run, and copies that could dead-letter in a service that had no reason
to hold them. Two changes close it:

| Choice | Reason | Verified |
|---|---|---|
| The three saga triggers implement `ISelfAddressedEvent`, so each is written directed at the service that armed it. | Only the service that runs the saga acts on its trigger; every other subscriber of the shared topic now stores its copy settled, with no body and no event-store append. | {verified: SagaFrameworkEventRoutingTests.AnotherServicesReclaimTrigger_IsNeitherStoredNorDeliveredAsync, SelfAddressedEventComponentTests.ASelfAddressedEvent_IsWrittenAddressedToThePublishingServiceAsync} |
| `AddWhizbangSagas` subscribes to no saga framework event; `AddSagaService` and a `[Saga]`'s generated receivers do. | A service that runs no saga has nothing to receive a trigger with, so it no longer subscribes to the saga topic at all. See [hand-written sagas](../sagas/completion-orchestration#hand-written-sagas). | {verified: SagaFrameworkEventRoutingTests.AServiceWithNoSaga_SubscribesToNoSagaFrameworkEventAsync, SagaWatchdogTickRoutingTests.AddSagaService_DeclaresTheTickAsConsumed_OnceHoweverOftenItIsCalledAsync} |

Saga streams of other services that a service already stored before this change stay where they are. Removing events
a service neither consumes nor authored is the job of a planned opt-in integrity cleanup (#2060), not of this change.

## Related {#related}

- [Skipped messages are stored settled](../../messaging/transports/transport-consumer#skipped-messages)
- [Addressed delivery](../../messaging/addressed-delivery)
- [Directed integrity traffic](../../resilience/stream-integrity#directed-integrity-traffic)
- [Hand-written sagas](../sagas/completion-orchestration#hand-written-sagas)

---
title: Composite Events
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
order: 6
description: >-
  Bundle many inner events into one transport hop — one outbox row, one
  publish, one receive — that fans out into N per-inner-event inbox rows at the
  dispatch seam, inside the durable inbox/retry/DLQ envelope. Composites are
  never event-stored; only the expanded inner events persist.
tags: 'composite-events, fan-out, bulk, inner-events, no-rebroadcast, dispatch-seam'
codeReferences:
  - src/Whizbang.Core/Minting/ICompositeEvent.cs
  - src/Whizbang.Core/Minting/CompositeEventBase.cs
  - src/Whizbang.Core/Minting/ICompositeFactory.cs
  - src/Whizbang.Core/Minting/CompositeFactory.cs
  - src/Whizbang.Core/Minting/CompositeMintRequest.cs
  - src/Whizbang.Core/Minting/CompositeBatches.cs
  - src/Whizbang.Core/Minting/CompositeBatchDefaults.cs
  - src/Whizbang.Core/Minting/IEventMint.cs
  - src/Whizbang.Core/Minting/EventMint.cs
  - src/Whizbang.Generators/Analyzers/MintedCompositeConstructionAnalyzer.cs
  - src/Whizbang.Core/Messaging/CompositeInboxFanout.cs
  - src/Whizbang.Core/Messaging/CompositeChildIdentity.cs
  - src/Whizbang.Core/TypeNameFormatter.cs
  - src/Whizbang.Core/Minting/RedeliveryComposite.cs
  - src/Whizbang.Core/Observability/CompositeMetrics.cs
  - src/Whizbang.Core/Minting/FanoutControl.cs
  - src/Whizbang.Core/Messaging/DispatchOutboxCollector.cs
  - src/Whizbang.Core/Messaging/NoRebroadcastGuard.cs
  - src/Whizbang.Core/Messaging/EventFlags.cs
  - src/Whizbang.Core/Messaging/MessageFailureReason.cs
  - src/Whizbang.Core/Messaging/WorkCoordinatorEnums.cs
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
  - src/Whizbang.Core/Workers/TransportConsumerWorker.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Generators/ReceptorRegistryQueryGenerator.cs
  - src/Whizbang.Generators/MessageJsonContextGenerator.cs
  - src/Whizbang.Core/Messaging/UnresolvedMessage.cs
  - src/Whizbang.Core/Serialization/JsonContextRegistry.cs
  - src/Whizbang.Core/Routing/MessageDiscardPolicy.cs
  - src/Whizbang.Core/Messaging/ICompositeChildPositions.cs
  - src/Whizbang.Data.Postgres/PostgresCompositeChildPositions.cs
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CompositeEventContractTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CompositeEventBaseTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CompositeInboxFanoutTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CompositeInboxFanoutIdentityAndSubscriptionTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CompositeChildIdentityTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CompositeChildIdentityCanonicalTests.cs
  - tests/Whizbang.Core.Component.Tests/Messaging/CompositeChildIdentityBanListTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDispatchWorkerCompositeCommitTests.cs
  - tests/Whizbang.Core.Tests/Observability/CompositeMetricsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/DispatchOutboxCollectorTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/DispatchFanoutControlTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/NoRebroadcastGuardTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/EventFlagsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/EventFlagsTransportTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDispatchWorkerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerCompositeNoExpandTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/DispatcherCompositePublishFanoutTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/DispatcherNoRebroadcastGuardTests.cs
  - tests/Whizbang.Generators.Tests/ReceptorRegistryQueryGeneratorTests.cs
  - tests/Whizbang.Generators.Tests/MessageJsonContextReferencedCompositeTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CompositeUnresolvedInnerMessageTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/TransportConsumerWorkerUnstorableMessageTests.cs
  - tests/Whizbang.Core.Tests/Minting/CompositeFactoryTests.cs
  - tests/Whizbang.Core.Tests/Minting/EventMintTests.cs
  - tests/Whizbang.Generators.Tests/Analyzers/MintedCompositeConstructionAnalyzerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDispatchWorkerBranchCoverageTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxDrainWorkerCoverageTests.CompositeChildPositions.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CompositeInboxFanoutInnerPositionsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CompositeChildPositionsSqlTests.cs
  - tests/Whizbang.Core.Tests/Observability/EnvelopeInnerSourcePositionsWireTests.cs
lastMaintainedCommit: '62abd3a45'
---

# Composite events

A **composite event** bundles many inner events into one transport hop. A bulk
operation that produces N domain events (e.g. "orders imported" emitting
hundreds of field events) sends **one** wire message instead of N — one outbox
row, one publish, one receive — then **fans out** into the N inner events at the
receiver. The composite itself is **never written to the event store**; only the
expanded inner events are persisted, so replay reads the inner events back as if
no composite ever existed.

A composite travels over transport **exactly like an ordinary `IEvent`** (one
outbox row, one publish) — the single difference is that it is **not**
event-stored. It **fans out at every destination service**, and the children,
wherever they fan out, are **local-published** (event store + receptors +
perspectives) and **never rebroadcast**.

## When to reach for it

```mermaid{caption="Decision guide — reach for ICompositeEvent when the producer hand-crafts a specific batch of inner events (rather than a scope-wide uniform mutation, which is ICollectiveEvent) and per-message transport overhead is the cost to amortize."}
flowchart TD
    Start["Producer wants to emit many events in one operation"]
    Q1{"Is the mutation uniform across a whole scope<br/>(no explicit id list)?"}
    Collective["ICollectiveEvent<br/>(scope is the descriptor; one SQL UPDATE)"]
    Batch["The producer hand-crafts a specific batch of inner events<br/>(each stored on its own stream)"]
    Q2{"Is per-message overhead (network hop, broker dispatch,<br/>outbox/inbox row, serialization framing)<br/>the cost you want to amortize?"}
    Composite["ICompositeEvent ← THIS<br/>one wire hop, N inner events"]

    Start --> Q1
    Q1 -->|YES| Collective
    Q1 -->|NO| Batch
    Batch --> Q2
    Q2 -->|YES| Composite

    style Composite fill:#d4edda,stroke:#28a745,stroke-width:2px
```

Composites pay off when the per-message overhead dominates the actual
processing cost. Canonical cases:

- A bulk import producing N `OrderCreatedEvent` instances.
- A migration tool that emits one event per affected record as a single unit.
- Any batch operation that yields many domain events from one action.

Composites sit **next to** [collective events](/v1.0.0/fundamentals/messaging/collective-events) —
a composite is a hand-crafted batch of inner events (each stored on the
stream its producer stored it on); a collective event is a scope-wide uniform mutation
applied as one SQL UPDATE. They share no inheritance and run on separate code
paths; both can appear in the same workflow (a bulk import emits a composite; a
tenant cleanup emits a collective event).

For high inner-event counts, pair composites with the
[message-body offload](/v1.0.0/fundamentals/offloads/message-body-store): a
5,000-inner-event composite easily exceeds the Azure Service Bus Standard 256 KB
ceiling, so the offload path moves the body to blob storage transparently and
substitutes a small claim envelope on the wire.

## Two fan-out points

A composite fans out at **every** destination that receives it — and the
publishing service is itself a destination:

- **The publishing service, at publish** — when a service publishes a composite
  in its **own** domain, it expands and local-publishes each inner event right
  there, materializing its own children immediately. The composite *also* goes
  over transport; its own transported copy loops back and is **echo-discarded**
  (it already fanned out), so there is no double fan-out. See
  [Publish-time local fan-out](#publish-time-local-fan-out).
- **Every other subscribing service, on receive** — the composite arrives over
  transport and fans out at the **dispatch seam** (`InboxDispatchWorker`), the
  same way. See [Dispatch lifecycle](#dispatch-lifecycle).

Both paths reuse the ordinary local-publish / receive machinery — there is no
bespoke fan-out transport.

The load-bearing principle:

> A composite is an **ordinary message** everywhere except **one seam — the
> fan-out** — and that seam sits **inside the durable inbox / dispatch / retry /
> DLQ envelope**, not outside it at the transport edge.

That is what makes a composite recoverable: if fan-out fails, the composite is
just *an inbox row that failed* → normal retry → dead-letter via the existing
`IDeadLetterStore.MoveAsync(wh_inbox, …)`. There is no separate
composite-failure path.

> **Historical note.** In an earlier design the receiver expanded a composite at
> the **transport edge** (`TransportConsumerWorker`) before it became an inbox
> row. That was removed: expanding there orphaned the composite from
> durability/retry. Today `TransportConsumerWorker` stores a composite as an
> ordinary inbox row (`IsEvent == false`) and does **not** expand it — the
> dispatch seam does. This is locked by
> `TransportConsumerWorkerCompositeNoExpandTests`.

## The three message roles

1. **Composite** — dispatchable but **never event-stored**. Lives transiently as
   an inbox row: received → (pre-fanout receptors) → fan out → deleted.
2. **Children (inner events)** — ordinary received events, produced by fan-out as
   inbox rows, processed normally (event store + perspectives + receptors). They
   **never outbox** (see the [no-rebroadcast invariant](#the-no-rebroadcast-invariant)).
3. Everything downstream of fan-out sees only children — no composite awareness.

## The contract

```csharp{
title: "The ICompositeEvent contract"
description: "The composite-event marker interface that yields inner events, caps the count, and declares fan-out trigger and per-child failure policy."
framework: "NET10"
category: "Messaging"
difficulty: "INTERMEDIATE"
tags: ["composite-events", "fan-out", "bulk", "inner-events", "contract"]
tests: ["CompositeEventBaseTests.StampsStreamId_AndYieldsInnerInProducerOrderAsync", "CompositeEventBaseTests.MaxInnerEventsAllowed_DefaultsTo10K_AndIsOverridableAsync"]
}
public interface ICompositeEvent : IMessage {
  // Inner events this composite expands into, in producer-yielded order.
  // Enumerated once at receive time.
  IEnumerable<IMessage> InnerEvents { get; }

  // Defensive cap. A producer that yields, say, 100,000 inner events from a bug
  // is caught here rather than corrupting the receiver. Default 10,000.
  int MaxInnerEventsAllowed => 10_000;

  // How fan-out is triggered (Auto by default; Manual defers to a pre-fanout receptor).
  FanoutMode FanoutMode => FanoutMode.Auto;

  // Per-child failure policy (Independent by default; Atomic = all-or-nothing).
  FanoutAtomicity Atomicity => FanoutAtomicity.Independent;
}
```

`ICompositeEvent` extends `IMessage`, so composites flow through the existing
dispatcher / outbox / transport surface — no parallel pipeline. The dispatcher
stamps `EventFlags.Composite` on the outgoing envelope; the receiver stores the
composite as an inbox row and the **dispatch worker** recognizes the typed
`ICompositeEvent` payload and fans it out.

### Resolved design decisions

| Question | Decision |
|---|---|
| Inner-event `StreamId` | Each inner event is stored on the stream its producer stored it on: the one the bundle recorded for it, else the one its own `[StreamId]` names, else the composite's. The composite is transport packaging, never a stream rewrite ([Stream identity](stream-identity.md)). |
| Ordering | Producer-yielded order (the order `InnerEvents` enumerates). Matches single-row outbox storage semantics. |
| Event-store replay | Composite is wire-only; only expanded inner events persist. Producers can stop emitting a composite type at any time without affecting historical replay. |
| Lifecycle hooks | Fire per-inner-event. Downstream never sees the composite. |
| Failure atomicity | Configurable per composite via `Atomicity` — `Independent` (default) or `Atomic`. A cap breach always dead-letters the whole composite regardless. |

## Authoring

Derive from `CompositeEventBase` (one line for the common case), and build
instances through the event mint, `IEventMint.Composites`, so the composite
factory splits the inner events into composites that respect the count cap:

```csharp{
title: "Author a composite and mint it through the composite factory"
description: "Declares a composite on CompositeEventBase, then lets IEventMint.Composites split the inner events into composites of at most 10,000 and builds each one in BuildComposite before publishing."
framework: "NET10"
category: "Messaging"
difficulty: "INTERMEDIATE"
tags: ["composite-events", "composite-event-base", "authoring", "minting", "publish"]
unverified: "illustrative producer; the base-class behavior and the factory's splitting are verified by the CompositeEventBaseTests and CompositeFactoryTests markers on this page, and construction inside BuildComposite by MintedCompositeConstructionAnalyzerTests"
}
public sealed class OrderBulkImportComposite : CompositeEventBase;

// producer (mint is an injected IEventMint):
var plans = mint.Composites.Create(new CompositeMintRequest<IMessage> {
  Constituents = orderFieldEvents,                             // in producer-yielded order
  GroupKey = CompositeGroupKey.FromKey<IMessage>(_ => "order-import"), // all go to one destination
  MaxConstituentsPerComposite = 10_000,                        // the receiver's default cap
  BuildComposite = batch => new OrderBulkImportComposite {
    StreamId = orderStreamId,                  // the stream of every inner event that names none of its own
    Inner = [.. batch.Constituents],           // List<IMessage>, in producer-yielded order
  },
});

foreach (var plan in plans) {
  await dispatcher.PublishAsync((OrderBulkImportComposite)plan.Composite, ct);
}
```

The base carries the shared `[StreamId]`, the `List<IMessage> Inner` (typed
concretely so each element serializes with its polymorphic `$type`
discriminator; an interface-typed collection loses that on the source-gen
path), an `init` `MaxInnerEventsAllowed` (default 10,000), and
`EnsureWithinCap()` (throws `InvalidOperationException` when the inner count
exceeds the cap). `InnerEvents` is a `[JsonIgnore]` computed view over `Inner`;
an inner event that names no stream of its own takes the composite's.
{verified: CompositeEventBaseTests.StampsStreamId_AndYieldsInnerInProducerOrderAsync, CompositeEventBaseTests.MaxInnerEventsAllowed_DefaultsTo10K_AndIsOverridableAsync, CompositeEventBaseTests.EnsureWithinCap_ThrowsWhenInnerCountExceedsCapAsync, CompositeEventBaseTests.EnsureWithinCap_PassesWhenWithinCapAsync}

The factory's count cap keeps every planned composite within the receiver's
cap, and the factory splits a larger batch into several composites in order.
Creating the composite inside `BuildComposite` is what keeps analyzer
[WHIZ150](../../operations/diagnostics/whiz150) quiet; constructing a
`CompositeEventBase` subclass with `new` anywhere else in application code is
reported as a warning. See [Minting composites](#minting) for the full request.
{verified: CompositeFactoryTests.Create_GroupLargerThanCountCap_SplitsIntoChunksPreservingOrderAsync, MintedCompositeConstructionAnalyzerTests.Construction_InsideMintRequestBuilder_IsSilentAsync, MintedCompositeConstructionAnalyzerTests.ConsumerCompositeSubclass_ConstructedDirectly_ReportsWhiz150Async}

### Consumers that handle only the inner events {#consumers-of-inner-events}

A composite usually lives in a shared contracts assembly, and most of the services
that receive it never name it: they handle one or more of its inner events. They
still have to store it, because the composite arrives as one inbox row and fans
out at dispatch. So the JSON context the generator emits for a service carries,
with no code in the service:

- every concrete, public composite declared in a referenced assembly that builds on
  Whizbang (the framework's own composites stay in the framework's context), and
- every command or event from a referenced assembly that one of the service's
  receptors handles (`IReceptor<T>`, `IReceptor<T, TResponse>`, `ISyncReceptor<T>`,
  `ISyncReceptor<T, TResponse>`), alongside the perspective events it already
  carried, each registered as an `IMessage` derived type.

The service's own context is the one registered before its JSON options are built,
so this does not depend on when the contract assembly's own module initializer
happens to run.
{verified: MessageJsonContextReferencedCompositeTests.Generator_ConsumerHandlesOnlyInnerEvent_EmitsMetadataForReferencedCompositeAsync, MessageJsonContextReferencedCompositeTests.Generator_ReceptorForReferencedEvent_RegistersInnerEventAsMessageAsync, MessageJsonContextReferencedCompositeTests.Generator_FrameworkComposites_NotDuplicatedIntoConsumerAsync, TransportConsumerWorkerUnstorableMessageTests.Composite_ConsumerHandlesOnlyInnerEvent_StoredAndInnerEventFansOutAsync}

### Inner events this service cannot resolve {#unresolved-inner-events}

A composite may carry inner events whose types a given consumer does not reference
at all. When the consumer reads the composite (from the wire, from an offloaded
body, or from its own inbox row), an inner element whose `$type` discriminator it
cannot resolve reads as an internal placeholder instead of failing the whole
composite. Fan-out skips placeholders as unsubscribed children, under `Atomic` as
well as `Independent`, counts them in `FanoutResult.UnsubscribedChildren`, and logs
the count once per composite at Information level. A type a service cannot name is
a type no consumer there can handle; if the service does handle one of them, the log
line says its JSON metadata is missing.

The tolerance applies only to an element nested inside a message the consumer does
resolve. An envelope whose top-level payload discriminator is unknown still fails.
{verified: CompositeUnresolvedInnerMessageTests.Deserialize_InnerDiscriminatorUnresolvable_KeepsResolvableInnerEventsAsync, CompositeUnresolvedInnerMessageTests.TryExpand_AtomicCompositeWithUnresolvedInner_ExpandsResolvableChildrenAsync, CompositeUnresolvedInnerMessageTests.Deserialize_TopLevelMessageWithUnknownDiscriminator_StillRefusedAsync, TransportConsumerWorkerUnstorableMessageTests.OffloadedComposite_ConsumerHandlesOnlyInnerEvent_RehydratedStoredAndFansOutAsync}

## Minting composites {#minting}

A composite is published to exactly one destination, so every inner event in it
must belong on that destination. It also has to stay small enough for the
sender to serialize and for the broker to accept. The **composite factory**
(`ICompositeFactory`, default `CompositeFactory`) is the one place that splits a
set of constituents into composites that respect those rules. The framework's own
producers use it: the redelivery pump and the coalesce ship worker both hand their
constituents to the factory rather than splitting them by hand.

The factory is reached through the event mint, `IEventMint.Composites`, or can be
injected directly. Both are registered by `AddWhizbang()` with no extra wiring,
and both resolve to the same instance.
{verified: EventMintTests.AddWhizbang_RegistersTheMintTurnkeyAsync, EventMintTests.EventMint_ExposesTheConstructedFamilies_UnchangedAsync}

### The request

`ICompositeFactory.Create` takes a `CompositeMintRequest<TConstituent>`. The
constituent type is yours (outbox rows, stored events, typed events); the factory
only looks at it through the selectors you supply.

| Member | Required | Meaning |
|---|---|---|
| `Constituents` | Yes | The items to bundle, in the order the composites must preserve. |
| `GroupKey` | Yes | Which constituents may share a composite. Built with `CompositeGroupKey.FromStrategy` or `CompositeGroupKey.FromKey` (below). |
| `BuildComposite` | Yes | Builds one composite from one chunk. Called once per planned composite with a `CompositeConstituentBatch<TConstituent>` (the chunk's group key and its constituents). |
| `MaxConstituentsPerComposite` | No | Count cap per composite. `null` means no cap. Must be positive when set. |
| `MaxBytesPerComposite` | No | Byte budget per composite. `null` means no byte accounting. Must be positive when set, and requires `ConstituentSizeBytes`. |
| `ConstituentSizeBytes` | With a byte budget | Measures one constituent for the byte budget. |

The two group-key sources:

- `CompositeGroupKey.FromStrategy(strategy, ownedDomains, kind, constituentType)`
  keys each constituent by the outbox routing strategy's composite group key for
  its message type, so constituents whose types route to the same destination
  share a composite and different destinations split.
  {verified: CompositeFactoryTests.Create_FromStrategy_GroupKeyIsTheStrategysCompositeGroupKeyAsync}
- `CompositeGroupKey.FromKey(selector)` takes your own key, for constituents whose
  destination is already known (an outbox row carries its `Destination`) or that
  need a finer split on top of routing. The key must still be a projection of the
  destination: two constituents with the same key end up in the same composite.

```csharp{title="Minting composites through the factory" description="Bundle outgoing events into composites, one destination per composite, at most 500 per composite and about 256 KB of body each." framework="NET10" category="Messaging" difficulty="ADVANCED" tags=["composite-events", "minting", "composite-factory", "byte-budget"] unverified="illustrative request shape; the grouping, count-cap and byte-budget rules it relies on are verified by the CompositeFactoryTests markers in this section"}
public sealed class OrderBulkImportComposite : CompositeEventBase;

var plans = mint.Composites.Create(new CompositeMintRequest<PendingEvent> {
  Constituents = pending,
  GroupKey = CompositeGroupKey.FromKey<PendingEvent>(e => e.Destination),
  MaxConstituentsPerComposite = 500,
  MaxBytesPerComposite = 256 * 1024,
  ConstituentSizeBytes = e => e.Body.Length,
  BuildComposite = batch => new OrderBulkImportComposite {
    Inner = [.. batch.Constituents.Select(e => e.Message)],
  },
});

foreach (var plan in plans) {
  // plan.GroupKey, plan.Constituents, plan.Composite: publish plan.Composite to the
  // destination its constituents share.
}
```

### How the factory splits

- **One composite per group key.** Constituents are grouped by key; groups come
  out in the order their first constituent appears, and constituents keep their
  input order inside each group.
  {verified: CompositeFactoryTests.Create_MixedGroupKeys_OneCompositePerGroupKeyAsync}
- **Count cap.** A group larger than `MaxConstituentsPerComposite` is cut into
  chunks in order: five constituents at a cap of two become 2 + 2 + 1.
  {verified: CompositeFactoryTests.Create_GroupLargerThanCountCap_SplitsIntoChunksPreservingOrderAsync}
- **Byte budget.** A chunk closes as soon as its accumulated size reaches the
  budget, even below the count cap. A chunk can therefore exceed the budget by the
  one constituent that crossed it, and a single constituent larger than the whole
  budget still gets a composite of its own; nothing is dropped.
  {verified: CompositeFactoryTests.Create_ByteBudgetCrossed_FlushesBelowTheCountCapAsync, CompositeFactoryTests.Create_SingleConstituentLargerThanBudget_StillPlansAloneAsync}
- **The builder sees each chunk.** `BuildComposite` receives the chunk's group key
  and constituents; each returned `CompositeEnvelopePlan<TConstituent>` pairs the
  chunk with the composite built from it. What happens next (publish, or complete
  a transactional fold) is up to the caller.
  {verified: CompositeFactoryTests.Create_BuilderReceivesTheChunkAndItsKey_PlanCarriesTheBuiltCompositeAsync}
- **Producer mistakes fail loudly.** A byte budget without `ConstituentSizeBytes`
  throws `InvalidOperationException` (the budget would otherwise never flush), as
  does a builder that returns `null`. A non-positive count cap throws
  `ArgumentOutOfRangeException`. An empty constituent list returns no plans.
  {verified: CompositeFactoryTests.Create_ByteBudgetWithoutSizeSelector_ThrowsAsync, CompositeFactoryTests.Create_NullBuiltComposite_ThrowsAsync, CompositeFactoryTests.Create_NonPositiveCountCap_ThrowsAsync, CompositeFactoryTests.Create_EmptyConstituents_ReturnsEmptyAsync}

These bounds protect the **sender** (serialization memory, the broker's message
size limit). The receiver's own guard, `MaxInnerEventsAllowed`, is separate and
still applies when the composite arrives.

### Where composites may be constructed (WHIZ150)

`BuildComposite` is the sanctioned place to create a composite. Analyzer
[WHIZ150](../../operations/diagnostics/whiz150) reports a **warning** for any
`new` of a `CompositeEventBase` subclass (the built-in `RedeliveryComposite`,
`CoalescedEventsComposite` and `AuditEventsComposite`, or your own) unless it is
inside a lambda assigned to `CompositeMintRequest<T>.BuildComposite`, inside a
lambda assigned to a coalesce binding's `CoalescePolicyOptions.CompositeFactory`,
inside the lambda passed as the `factory` of `ToCompositeBatches` or
`PublishCompositeBatchesAsync` ([below](#streaming-events-into-composites)),
in the `Whizbang.Core.Minting` namespace, or in the `Whizbang.Core` assembly. A
composite built anywhere else skips the grouping, count cap and byte budget, so it
can mix destinations or exceed the broker's size limit. Test projects that build
composites directly on purpose can suppress the id.
{verified: MintedCompositeConstructionAnalyzerTests.ConsumerCompositeSubclass_ConstructedDirectly_ReportsWhiz150Async, MintedCompositeConstructionAnalyzerTests.BuiltInComposite_ConstructedDirectly_ReportsWhiz150Async, MintedCompositeConstructionAnalyzerTests.Construction_InsideMintRequestBuilder_IsSilentAsync, MintedCompositeConstructionAnalyzerTests.Construction_InsideCoalesceBindingFactory_IsSilentAsync, MintedCompositeConstructionAnalyzerTests.Construction_InsideMintingNamespace_IsSilentAsync}

## Streaming events into composites {#streaming-events-into-composites}

Publishing a large set of events (an import of many rows) one message per event sends one outbox row, one broker
message and one inbox row per event. Grouping them into composites of a few hundred each cuts that to one per group,
and the receiving service still sees each inner event on its own stream. The composite batch helpers do the grouping as
the events are produced, so nothing has to hold the whole set in memory, and they get the limits right
([#2285](https://github.com/whizbang-lib/whizbang/issues/2285)):

- `source.ToCompositeBatches(factory, options)` turns an `IAsyncEnumerable<TEvent>` into an
  `IAsyncEnumerable<TComposite>`, for code that wants the batches.
- `dispatcher.PublishCompositeBatchesAsync(source, factory, options, cancellationToken)` publishes each composite and
  awaits it before building the next, so the bounded outbox buffer ([batch buffer](../../messaging/outbox-pattern.md#bounded-buffer))
  holds the producer back when the store falls behind.

The composite type is yours: `factory` builds one composite over one batch of events.

### Where a batch is cut

A batch is sent at whichever of these comes first:

| Limit | Setting | Default |
|-------|---------|---------|
| Messages | `MaxBufferedMessages` | the composite's `MaxInnerEventsAllowed`; a larger value is lowered to it, so the helper never builds a composite the dispatcher refuses |
| Bytes | `MaxBufferedBytes` | three quarters of the body-offload threshold (`Whizbang:BodyOffload:SizeThresholdBytes`, 64 KiB by default), so a composite is not offloaded for its size; the threshold is set below the transport's largest message, so it is not refused either; 0 or less means no byte limit |
| Time | `DebounceInterval`, `MaxWait` | 100 ms, 1 s: the batch is sent once no new event has arrived for `DebounceInterval`, and never later than `MaxWait` after its **first** event, however busy the source |

- An event's size is its serialized JSON, measured with the framework's own source-generated serializer, so it works
  under native AOT.
- An event larger than the byte limit is sent alone.
- Batches keep the source's order, and each inner event keeps its own stream id.
- The end of the source sends what remains.
- **Nothing read is dropped.** When the source throws, or the enumeration is canceled, the events already read are
  sent as one last batch, and then the exception surfaces. `PublishCompositeBatchesAsync` publishes a composite it has
  built even after its token is canceled.
- The composite's cap is read from a composite the factory builds over no events, so the factory is called once with
  an empty list before the first batch.
- Time is read from the injected `TimeProvider`.

The service-wide defaults are bound from `Whizbang:CompositeBatches`, registered by `AddWhizbang()`; inject
`IOptions<CompositeBatchOptions>` to use them. The derived byte limit appears in the
[startup settings report](../../operations/configuration/startup-settings-report.md) with its inputs.

```csharp{title="A bulk import published as composites" description="Rows are read as they arrive and published a few hundred at a time; the batch buffer slows the import to the store's pace." framework="NET10" category="Messaging" difficulty="INTERMEDIATE" tags=["composite-events", "bulk-import", "batching"] tests=["CompositeBatchesTests.ABatch_IsCutAtTheMessageCount_InSourceOrder_KeepingEachStreamAsync", "CompositeBatchesTests.Publishing_AwaitsEachComposite_BeforeBuildingTheNext_AndCountsThemAsync"]}
public sealed class RowsImported : CompositeEventBase;

public sealed class ImportRowsHandler(IDispatcher dispatcher, IOptions<CompositeBatchOptions> batches) {
  public async Task<int> HandleAsync(IAsyncEnumerable<RowImported> rows, CancellationToken cancellationToken) {
    return await dispatcher.PublishCompositeBatchesAsync(
      rows,
      batch => new RowsImported { Inner = [.. batch] },
      batches.Value,
      cancellationToken);
  }
}
```

{verified: CompositeBatchesTests.TheMessageCount_DefaultsToTheCompositesCap_AndIsNeverAboveItAsync, CompositeBatchesTests.ABatch_IsCutAtTheByteSize_AndAnEventLargerThanTheLimitGoesAloneAsync, CompositeBatchesTests.AnEventWithinTheDebounce_JoinsTheBatch_AndRestartsTheWindowAsync, CompositeBatchesTests.ABusySource_SendsTheBatch_NoLaterThanTheMaxWaitAfterItsFirstEventAsync, CompositeBatchesTests.AnEventArrivingAsTheWindowCloses_IsNeverLostAsync, CompositeBatchesTests.WhenTheSourceThrows_WhatWasReadIsSent_ThenTheExceptionSurfacesAsync, CompositeBatchesTests.WhenCanceled_WhatWasReadIsSent_ThenTheCancellationSurfacesAsync, CompositeBatchDefaultsTests.TheDerivation_IsThreeQuartersOfTheThreshold_WithItsInputAsync}

## Dispatch lifecycle

On the receive side, fan-out happens at the dispatch seam
(`InboxDispatchWorker.ProcessOneInnerAsync`), inside the durable retry/DLQ
envelope:

```
claim composite inbox row (InboxDispatchWorker.ProcessOneInnerAsync)
  → deserialize payload → typed ICompositeEvent
  → PRE-FANOUT: fire inline receptors under an ambient DispatchOutboxCollector
  → FANOUT:     CompositeInboxFanout.TryExpand → N child inbox messages
  → COMMIT:     one HandlerCommitRequest {
                  NewInboxMessages  = children,
                  NewOutboxMessages = pre-fanout emissions,
                  InboxCompletion.Status = EventStored }
                committed SYNCHRONOUSLY through IWorkCoordinator.CommitHandlerResultAsync
                → commit_handler_result stores children + pre-fanout events
                  AND DELETEs the composite (one transaction), before the
                  dispatcher returns; never queued on the batched commit channel
  → children dispatch normally
```

### Transactional expansion

The expansion and its commit are one step. The dispatcher used to hand the
commit request to the batched handler commit channel and return; until that
batch flushed, the composite row was still leased and unprocessed, the claim loop
re-offered it on every poll (it re-emits every leased unprocessed row by design),
and the dispatcher expanded it again. Measured on a bulk import: fifteen copies
of every inner event, and the queued expansion results were most of the
consumer's memory. The dispatcher now resolves the coordinator from the dispatch
scope and awaits `CommitHandlerResultAsync` for the composite before it returns,
so a composite is never in the "expanded but not committed" state the claim loop
can see, and no child ever waits in memory between dispatch and commit.
{verified: InboxDispatchWorkerCompositeCommitTests.Composite_IsExpandedAndCommittedInOneStep_ThroughTheCoordinator_NeverTheCommitChannelAsync}

A commit that fails is an attempt like any other failed dispatch. It is counted
(`whizbang.composites.commit_failures`), logged at Warning
(`InboxDispatchWorker` EventId 73, with the commit's exception), and recorded
against the row through the failure channel, so the row's retry is backed off,
its next claim counts the attempt, and the dispatch worker's attempt gate
dead-letters it once its attempts pass `MaxInboxAttempts`, with the one
[dead-letter record](../../operations/observability/logging-categories#dead-lettered-messages).
Its in-flight entry is released so the retry is not filtered out, and the retry
expands to the same [child ids](#deterministic-child-ids), so a repeat lands on
the children the store already holds.
{verified: InboxDispatchWorkerCompositeCommitTests.Composite_WhoseCommitFails_IsFailedForBackoffAndTheAttemptBound_AndLoggedAtWarningAsync, InboxDispatchWorkerCompositeCommitTests.Composite_WhoseCommitFails_ReleasesTheRowForRetry_AndCountsTheFailureAsync, InboxDispatchWorkerBranchCoverageTests.CompositeCommitFails_WithoutCompositeMetrics_StillReleasesRowForRetryAsync}

Before, a failed commit left the row leased and unprocessed for the claim loop
to re-offer on the next poll, with no backoff and no attempt counted, and logged
it at Error each time, so a commit that kept failing was retried without a bound.
An alert keyed on EventId 73 at Error stops firing; alert on EventId 1901.

- **Recognition** — the source generator (`ReceptorRegistryQueryGenerator`)
  discovers every **concrete** `ICompositeEvent` type and lists it in
  `AnyConsumerTypes`, so the receive-boundary skip gate processes a composite
  instead of storing it settled, and it reaches the dispatch seam (a composite has no receptor /
  perspective / tag of its own). The abstract `CompositeEventBase` is skipped —
  it is never dispatched.
- **Fan-out is AOT-clean** — `CompositeInboxFanout` builds each child as a
  `MessageEnvelope<IMessage>` and serializes it through
  `IEnvelopeSerializer.SerializeEnvelope`, which derives the wire type from the
  inner event's **runtime** type. No runtime reflection (it sidesteps the
  `Activator.CreateInstance` + `MakeGenericMethod` hops the removed
  transport-edge expander used).
- **Atomicity** — the children and the composite-row deletion commit in one
  transaction (`process_inbox_completions`). The `EventStored` status bit (value
  `2`, i.e. `1 << 1`) drives the DELETE of the composite row.
- **Failure** — a cap breach (`MaxInnerEventsAllowed`) or a child-serialization
  error under `Atomic` returns **no** partial fan-out; the composite row is
  dead-lettered with `MessageFailureReason.CompositeInnerEventLimitExceeded` (15)
  or `MessageFailureReason.CompositeExpansionFailure` (16) via
  `IDeadLetterStore.MoveAsync`. When no `IDeadLetterStore` is wired, it falls
  back to a terminal mark-`Published` completion so the row never re-claims.

### What each child inherits

`CompositeInboxFanout._buildChildInbox` builds one child inbox message per inner
event:

| Field | Behavior |
|---|---|
| `Version`, `DispatchContext`, `SourceServiceId`, `SourceCommitSequence`, `CausedByServiceId`, `CausedByCommitSequence`, `StateOnly` | Copied from the composite envelope, except that a bundle carrying per-child commit sequences gives each child its own (see [Coalesced children carry their own origin sequence](#coalesced-child-origin-sequence)), and re-delivery bundles may override the source service id and commit sequence with the original origin identity. |
| `Hops` | A composite-lineage chain: a fresh creation hop whose `CausationId` is the composite's `MessageId` and `CausationType` is the composite type name, followed by the composite's own hops. Built once and shared by reference across the whole batch, so "these events came from composite X" is queryable. |
| `MessageId` | Derived from the composite's id, the child's ordinal in the composite, and the child's version-free type name (`CompositeChildIdentity.ForChild`), UUIDv7-shaped with the composite's time prefix, so a repeated expansion of the same composite produces the same rows and the inbox primary key absorbs it. Identity-preserving re-delivery composites keep each child's original id so consumer convergence rides the event-id conflict skip. |
| `StreamId` | The stream the child's producer stored it on: the one the bundle recorded for it (`InnerStreamIds`), else the one its payload's `[StreamId]` names, else the composite's own (its first hop's stream, then its own `[StreamId]`), and only then the composite envelope's id ([Stream identity](stream-identity.md)). |
| `Flags` | Stamped `EventFlags.NoRebroadcast` on both the persisted inbox row and the in-memory envelope. |

### Coalesced children carry their own origin sequence {#coalesced-child-origin-sequence}

A composite is never stored as an event, so it drains from its producer's outbox with a `SourceCommitSequence` of
zero. A child that copied it carried no usable origin position: [origin-order replay](../perspectives/rewind.md#replay-ordering)
uses origin order only when every event of a stream has one, so any stream holding such a child fell back to its
stored order, and integrity accounting, which counts by origin service and origin commit sequence, never counted it.

A bundle that carries per-child commit sequences (`IIdentityPreservingComposite.InnerCommitSequences`, parallel to
its inner events) gives each child its own:

- **Coalesced composites.** The coalesce fold reads each single's position in the producer's commit lane, the same
  sequence a direct delivery of that single carries, and `CoalescedEventsComposite` carries it per child (#1628).
  Each child keeps the producer's service id and its single's sequence, so it lands in the producer's lane exactly
  where its direct delivery would have.
- **Re-delivery bundles.** Each child carries its original origin sequence, under the origin the bundle names.

A child whose entry is null carries the composite's sequence, as before: a single that was not stored as an event,
one the commit stamper had not reached when the fold ran, or one forwarded from another service (its direct delivery
carries that service's identity, which one composite cannot carry per child). So does every child of a bundle that
carries no list at all, such as a composite from a producer that predates the field or an audit-record composite
(audit records are not stored as events on the producer). The list is additive on the wire: a receiver that predates
it skips the member and expands the bundle as before.

{verified: CoalescedChildOriginSequenceTests.TryExpand_CoalescedComposite_EachChildCarriesItsOwnSinglesSequenceAsync, CoalescedChildOriginSequenceTests.OlderProducersComposite_ReadsWithNoSequences_AndChildrenCarryTheCompositesAsync, CoalescedChildOriginSequenceTests.OlderReceiver_SkipsAMemberItsCompositeTypeDoesNotHaveAsync, CoalescedChildOriginSequenceTests.AuditComposite_CarriesNoSequencesAsync}

### Each child carries its origin position {#each-child-carries-its-origin-position}
{verified: OutboxDrainWorkerCoverageTests.AnOrdinaryComposite_GoesOutWithEachStoredChildsPosition_ByOrdinalAsync, OutboxDrainWorkerCoverageTests.AnOrdinaryCompositeWithNoStoredChild_GoesOutUnchangedAsync, OutboxDrainWorkerCoverageTests.ALookupThatFails_IsLogged_AndTheCompositeGoesOutWithoutPositionsAsync, CompositeChildPositionsSqlTests.PositionsOf_AnswersEachEventThisServiceWrote_AndNothingElseAsync, CompositeInboxFanoutInnerPositionsTests.TypedExpansion_StoresEachChildAtThePositionTheCompositeCarriesForItsOrdinalAsync, CompositeInboxFanoutInnerPositionsTests.AnIdentityPreservingBundle_KeepsItsOwnPositions_AndIgnoresTheEnvelopesListsAsync, CompositeInboxFanoutInnerPositionsTests.AnOlderProducersComposite_CarriesNone_AndItsChildrenAreExpandedAsBeforeAsync, CompositeInboxFanoutInnerPositionsTests.AShortList_PositionsTheChildrenItCovers_AndLeavesTheRestUnpositionedAsync, EnvelopeInnerSourcePositionsWireTests.AComposite_CarriesItsChildrensPositions_ThroughEveryShapeAsync, EnvelopeInnerSourcePositionsWireTests.AReaderThatDoesNotKnowAMember_SkipsIt_InEveryShapeAsync}

An **ordinary** composite, one that carries neither ids nor positions for its children, has no row in its producer's
event store, so it used to go out with no origin position, and a receiver stored its children without one. They could
then be placed only by their derived ids, which sort at random against the stream's creating event
([composite children](../event-store/origin-version-order#composite-children)). Since
[#3216](https://github.com/whizbang-lib/whizbang/issues/3216) (migration 1510) the producer sends each child's own
position, extending the [#1628 decision](#coalesced-child-origin-sequence) from identity-preserving bundles to ordinary
composites:

1. **The producer holds each child.** The publishing service's own fan-out stores every child of a composite it owns,
   under the id every receiver derives ([deterministic child ids](#deterministic-child-ids)), with a stream version
   from its append and a commit sequence from the stamper.
2. **The drain reads them back.** Before it sends an ordinary composite, the outbox drain asks the store for those ids
   (`ICompositeChildPositions`, `wh_composite_child_positions`, one primary-key probe per child) and stamps two lists on
   the composite's envelope, by ordinal: each child's commit sequence at the origin and the version it was appended at
   in its stream. Zero stands for none: a null inner, a child the stamper has not reached yet, or one the producer does
   not hold. The stream version is known from the append, so it places a child the origin had not stamped yet.
3. **The receiver stores each child at its origin's position.** The expansion gives the child at each ordinal the
   commit sequence and stream version the composite carries for it, exactly as it stores a directly delivered event. A
   replay, a rewind and a rebuild then place it by position, whatever its id. A list shorter than the composite's
   children positions the children it covers and leaves the rest without one.

| Envelope member | Wire name | Holds |
| --- | --- | --- |
| `InnerSourceCommitSequences` | `iseq` | Each child's commit sequence at the origin, by ordinal; 0 for none |
| `InnerSourceStreamVersions` | `iver` | Each child's stream version at the origin, by ordinal; 0 for none |

```mermaid{caption="The producer's fan-out stores each child under the id every receiver derives; the drain reads their positions back and sends them on the composite; the receiver stores each child at its origin's position." tests=["OutboxDrainWorkerCoverageTests.AnOrdinaryComposite_GoesOutWithEachStoredChildsPosition_ByOrdinalAsync","CompositeInboxFanoutInnerPositionsTests.TypedExpansion_StoresEachChildAtThePositionTheCompositeCarriesForItsOrdinalAsync"]}
sequenceDiagram
  participant F as Producer's fan-out
  participant S as Producer's event store
  participant D as Producer's outbox drain
  participant R as Receiver's expansion
  F->>S: store each child under its derived id (version, then commit sequence)
  D->>S: wh_composite_child_positions(derived ids)
  S-->>D: commit sequence and stream version per child it holds
  D->>R: composite envelope with iseq and iver, by ordinal
  R->>R: store each child at its origin's position
```

**What stays the same.**

- **The lists are never a condition of sending.** No child held, no lookup registered, or a message that is not an
  ordinary composite: the composite goes out as before, with no lists. A lookup that fails is logged (a Warning, event
  62 of the outbox drain) and the composite goes out without positions; each receiver then places the children itself.
- **They are small and optional on the wire.** At most two numbers per child, omitted when null, so an envelope without
  them serializes exactly as before. A receiver of an earlier release skips the members it does not know, and a
  composite from a producer of an earlier release reaches a receiver of this release with no lists and is placed as
  before ([composite children](../event-store/origin-version-order#composite-children)).
- **An identity-preserving composite keeps its own.** A coalesced or re-delivery bundle carries its children's ids and
  `InnerCommitSequences` itself ([above](#coalesced-child-origin-sequence)), so the drain never looks it up and the
  expansion ignores the envelope's lists for it.

A child that still arrives without a position (from a producer of an earlier release, or stored before this release)
takes [the top of its composite's place](../event-store/origin-version-order#composite-children-the-rule).

### Deterministic child ids {#deterministic-child-ids}

Every child's id is a function of the composite it came from
(`CompositeChildIdentity.ForChild(compositeMessageId, ordinal, childType)`),
the same construction as emission identity: bytes 0 to 5 inherit the composite's
UUIDv7 time prefix, the rest is SHA-256 over
`whizbang.composite-child.v2\n{composite}\n{ordinal}\n{type}` with the version
and variant bits set. The ordinal is the child's position as the producer packed
the composite, never its position in the set a given consumer keeps, so two
consumers of one composite derive the same id for the same child and the audit
trail matches them across services. This is the last line of defense behind the
transactional commit: a second instance that takes the row after a lease lapsed
and expands it again produces rows the primary key already holds. The
publishing service stores its own copy of each child under this same id; see
[The publisher's copy carries the receivers' ids](#publisher-child-ids).
{verified: CompositeChildIdentityTests.Derive_SameInputs_ProduceTheSameIdAsync, CompositeInboxFanoutIdentityAndSubscriptionTests.TryExpand_TypedComposite_ExpandedTwice_YieldsTheSameChildIdsAsync, CompositeInboxFanoutIdentityAndSubscriptionTests.TryExpand_DroppedChildren_DoNotConsumeTheOrdinalsOfTheKeptOnesAsync}

#### One type name, whichever build each service runs {#child-id-type-name}

The type name that enters the hash is version-free: `Namespace.Type, Assembly`, with nested types joined by `+` and
every type argument of a generic likewise stripped of its `Version`, `Culture` and `PublicKeyToken`. That is
`TypeNameFormatter.Format(type)`, and a name read off the wire goes through the one string normalizer
(`EventTypeMatchingHelper.NormalizeTypeName`), which turns any rendering of a type's name into that same form.

Every path derives through `ForChild`, and it has two overloads for what each path holds:

| Path | Holds | Overload |
|---|---|---|
| Typed expansion at the receiver | The child's local CLR type | `ForChild(Guid, int, Type)` |
| The publisher's local fan-out | The child's local CLR type | `ForChild(Guid, int, Type)` |
| Raw expansion at the receiver | The type name the bundle carries on the wire | `ForChild(Guid, int, string)` |

The version is the one part of a type name no path can reproduce from what another path holds. The raw path reads
the publisher's versioned assembly-qualified name; the typed paths have only their own build's type. Before this rule,
a receiver whose contract assembly carried another version rendered a third name and derived a third id for the same
child, so its stream digests disagreed with the origin's while nothing was missing, and repair could not settle them.
Leaving the version out gives every path one id. `CompositeChildIdentity.Derive` is banned for library code
(`BannedSymbols.txt`), so a second derivation route does not compile; see
[Type names in library code](../../../contributors/type-naming.md).
{verified: CompositeChildIdentityCanonicalTests.ForChild_TheTypeAndEveryRenderingOfItsName_DeriveOneIdAsync, CompositeChildIdentityCanonicalTests.ForChild_GenericAndNestedTypes_DeriveOneIdFromTheTypeAndFromAnotherBuildsWireNameAsync, CompositeChildIdentityCanonicalTests.TryExpand_TheTypedAndTheRawPath_DeriveTheSameIds_WhenThePublisherRanAnotherBuildAsync, CompositeChildIdentityCanonicalTests.HashedTypeName_IsOneDefinition_ForTheTypeAndForEveryRenderingOfItsNameAsync, CompositeChildIdentityCanonicalTests.ForChild_DifferentTypes_StillDeriveDifferentIdsAsync, CompositeChildIdentityBanListTests.TheBanList_ForbidsTheRawDerivation_AndTheVersionedTypeNamesAsync}

**Upgrading.** A child whose type was named on the wire with a version, the common case, derives a new id once this
release runs. Two effects follow:

- A composite expanded before the upgrade and expanded again after it stores its children a second time, under the
  new ids, because the inbox primary key no longer recognizes them as the same rows.
- Until every service runs this release, a publisher and a receiver on opposite sides of it derive different ids for
  the same child.

Roll the release out to publishers and receivers together where composites are in flight. A name the publisher
already wrote without a version (the framework's stored form) derives the id it always did.

### Unsubscribed children are dropped at expansion

A consumer expands only the children it has a subscription for. The dispatcher
passes its discard policy to `TryExpand` as `hasConsumer`; a child whose type the
consumer has no handler, receptor, perspective or tag for is not built, and the
drop is counted (`FanoutResult.UnsubscribedChildren`,
`whizbang.composites.children_unsubscribed`). Before this, such a child was
stored, leased, fetched and then discarded at dispatch; worse, because its type
was missing from the consumer's event catalog, it was stored with
`is_event = false` and served first by the command lane, ahead of real commands.
Classification is now positive: a typed child that implements `IEvent` is an
event whatever the catalog says, and a raw child (a re-delivery bundle) is an
event because it came from an event store. A catalog miss never demotes a child
to a command.
{verified: CompositeInboxFanoutIdentityAndSubscriptionTests.TryExpand_WithAConsumerPredicate_DropsChildrenNobodySubscribesTo_AndCountsThemAsync, CompositeInboxFanoutIdentityAndSubscriptionTests.TryExpand_TypedChildMissingFromTheCatalog_IsStillAnEvent_WhenItIsOneAsync, CompositeInboxFanoutIdentityAndSubscriptionTests.TryExpand_RawChildMissingFromTheCatalog_IsAnEventAsync}

Whether a child is kept is the same question the consumer asks of a message on
receive, so the expansion asks the discard policy's receive decision. A child in an
[absorbed namespace](../dispatcher/routing#absorbed-namespaces) is therefore kept even
when nothing on this service consumes it: it is stored, the claim copies it into the
event store for a perspective added later to rebuild from, and the dispatch gate then
settles its row on the first claim without dispatching, retrying or dead-lettering it.
{verified: InboxDispatchWorkerCompositeCommitTests.Composite_ChildInAnAbsorbedNamespace_WithNoLocalConsumer_IsKeptAtExpansionAsync}

### Reading a stored composite at dispatch {#reading-a-stored-composite}

A consumer stores a composite as an ordinary inbox row and reads it back at
dispatch. Two things decide whether that read succeeds.

**The chain it is read with.** The dispatch deserializer, the envelope
serializer that writes the row and the body-offload rehydrator all use the
host's registered `JsonSerializerOptions`, completed by the registry: every
registered context answers first, the host's own resolver and converters answer
behind them, and out-of-order metadata is allowed. A host that registered its
generated `WhizbangJsonContext.CreateOptions()` (four fixed contexts) therefore
reads a stored composite exactly the way the transport read it inline.
{verified: JsonContextRegistryCompleteChainTests.WithCompleteChain_HostOptions_ResolvesRegisteredTypesTheHostCannotAsync}

**Where `$type` ends up.** The inbox column is `jsonb`, which orders an object's
keys by length. An inner event with any key of four characters or fewer (`Id`,
`Note`, `Seq`) comes back with `$type` after that key. Options that do not allow
out-of-order metadata refuse the whole composite ("The metadata property is
either not supported by the type or is not the first property"). Every generated
message type binds through its constructor, so this happens whether `Inner` is
constructor-bound or init-only.
{verified: CompositeCrossContextDispatchTests.Deserialize_CtorBoundInner_StoredByHostOptions_KeepsResolvableAndPlaceholdersTheRestAsync, CompositeCrossContextDispatchTests.Deserialize_SettableInner_StoredByHostOptions_KeepsResolvableAndPlaceholdersTheRestAsync}

With both handled, a consumer that knows only some inner event types gets its
own types dispatched as children. The ones it cannot name read as placeholders
and are skipped as unsubscribed.
{verified: CompositeCrossContextDispatchTests.Dispatch_CtorBoundCrossContextComposite_FansOutResolvableInnerEventsOnlyAsync, CompositeCrossContextDispatchTests.Dispatch_SettableCrossContextComposite_FansOutResolvableInnerEventsOnlyAsync}

If the serializer still refuses the stored payload, the row is dead-lettered
with its body and never completed. See the failure modes table below.

### Meters

`Whizbang.Composites` (see the [metrics reference](../../operations/observability/metrics#composites-and-collectives))
counts composites received, expansions, children created, children dropped as
unsubscribed, children refused by the expansion budget, composites dead-lettered,
and commit failures. Expansions above received is a composite being expanded more
than once; children per composite and the unsubscribed share read the
amplification directly.
{verified: InboxDispatchWorkerCompositeCommitTests.Composite_Meters_CountReceivedExpansionsChildrenAndUnsubscribedDropsAsync, CompositeMetricsTests.Counters_ReportWhatWasAddedWhenPolledAsync}

## Pre-fanout hook

A composite's **inline** receptors fire **before** fan-out, inside the dispatch
step, so a receptor can validate the batch, stamp per-batch metadata, or emit a
durable `BatchReceivedEvent`. Their inline emissions are captured by an ambient
`DispatchOutboxCollector` (which diverts the would-be outbox write into an
in-memory buffer) and folded into the **same** `HandlerCommitRequest` as the
fan-out children — so pre-fanout side-effects and children commit
**all-or-nothing**. A pre-fanout receptor that throws fails the composite inbox
row → normal retry → DLQ, exactly like any other dispatch failure.

The step runs the composite's `PreInboxInline` receptors, then its `PostInboxInline` receptors, then its
receptors with no `[FireAt]`, all before the split, and only their emissions fold into the atomic commit. A receptor
with no `[FireAt]` handles a received composite here, as it handles any
[received message](../../messaging/inbox-pattern#when-a-receptor-throws): what it writes commits with the children,
and a `FanoutDirective` it sets is honored. After fan-out, `ProcessOneInnerAsync` returns early, so the composite's own
**detached** (`[FireAt(...Detached)]`) receptors and `ImmediateDetached` never fire: a composite has no lifecycle of
its own past fan-out. The children then dispatch normally post-fan-out, running their full per-inner-event lifecycle.
There is no composite awareness downstream.

**A failed attempt commits nothing, and the retry runs the step again.** A receptor that throws, or a commit that
fails, ends the attempt before any child exists. The row is offered again after its backoff and dead-lettered once it
is past `MaxInboxAttempts`. What the step's stages wrote and decided was held for a commit that did not happen, so the
claims of both stages are released and the retry runs them again from the start, including a `PreInboxInline` or
`PostInboxInline` receptor that had already succeeded. The retry then fans out again, and stores the children once:
they are stored by the one commit that also deletes the composite's row, under ids derived from the composite's.
A composite's pre-fanout receptors must therefore be idempotent.

{verified: InboxDispatchWorkerCompositeDefaultReceptorTests.WhenADefaultReceptorOfACompositeFails_TheEarlierInlineStage_RunsAgainOnTheRetry_SoItsWriteAndDirectiveAreNotLostAsync, InboxDispatchWorkerCompositeDefaultReceptorTests.WhenTheSplitsCommitFails_TheRetryRunsTheStepAgain_AndStoresTheChildrenAndTheWriteOnceAsync}

:::updated
Before this release a receptor with no `[FireAt]` never ran for a received composite, and a `PreInboxInline` or
`PostInboxInline` receptor that had succeeded was skipped on the retry of an attempt that committed nothing, so what it
wrote was never committed and its directive was not applied.
:::

`DispatchOutboxCollector` is `AsyncLocal`-backed so it flows across the fresh DI
scope the dispatcher's outbox seam opens. When no collector is open, outbox
writes go through normally — zero behavior change off the collecting path.


A write made by work a pre-fanout receptor started, after the hook returned, is not part of the atomic expansion commit: it goes through the outbox ([work that outlives the receptor](../receptors/command-refusal#work-that-outlives-the-receptor)).

## Fan-out control

Fan-out is zero-config by default, with a declarative knob on the composite and
an imperative override from a pre-fanout receptor.

**Declarative** (on the composite type / `CompositeEventBase`):

- `FanoutMode` — `Auto` (default, fans out `InnerEvents`) | `Manual` (a
  pre-fanout receptor drives it; nothing fans out without an explicit directive).
- `Atomicity` — `Independent` (default; a child that fails to serialize is
  dropped and the rest fan out — "one bad child doesn't sink the batch") |
  `Atomic` (any child failure dead-letters the whole composite — use when the
  inner events are one logical unit). A cap breach always dead-letters the whole
  composite regardless of atomicity.

```csharp{
title: "Make a composite's inner events one atomic unit"
description: "Set Atomicity = Atomic on the composite so any child-serialization failure dead-letters the whole batch instead of dropping one child."
framework: "NET10"
category: "Messaging"
difficulty: "INTERMEDIATE"
tags: ["composite-events", "fanout-atomicity", "atomic", "authoring"]
tests: ["CompositeInboxFanoutTests.TryExpand_NullInner_Atomic_ReturnsFailedAsync", "CompositeInboxFanoutTests.TryExpand_NullInner_Independent_DropsBadChildAndKeepsRestAsync"]
}
public sealed class OrderBulkImportComposite : CompositeEventBase {
  public OrderBulkImportComposite() {
    Atomicity = FanoutAtomicity.Atomic;   // an order's field events are one unit
  }
}
```

**Imperative** — a pre-fanout receptor calls `DispatchFanoutControl.Set(...)`
(ambient, like the collector) to impose a `FanoutDirective`, which takes
precedence over `FanoutMode`:

- `Proceed` (default) — fan out the composite's own `InnerEvents`.
- `Skip` — suppress fan-out; the receptor handled the composite. The composite
  row is still deleted and any emitted events still commit.
- `ReplaceWith(children)` — fan out a receptor-supplied set instead (filter /
  transform / re-key before the children are created).

`DispatchFanoutControl` is `AsyncLocal`-backed. The dispatch worker opens a
control before invoking the composite's receptor and reads the directive after;
when no control is open, `Set` is a no-op, so a misfired call outside the
pre-fanout window cannot corrupt unrelated dispatch.

## The no-rebroadcast invariant

> One composite on the wire; children are received-events confined to the
> inbox → event-store → local-processing path. Children never outbox.

Correct by construction — fan-out writes children to the **inbox/received**
path, never `PublishAsync`; the composite was already delivered to every
subscriber of its topic. Defended in depth:

1. **Hop-based echo suppression (primary).** Children carry the composite's hop
   lineage, so the owned-echo suppressor treats them as received-from-upstream
   and won't re-publish them. This covers the persisted-and-re-claimed child too.
2. **`EventFlags.NoRebroadcast` guard (explicit).** Fan-out stamps every child —
   both its persisted `InboxMessage.Flags` and its in-memory envelope `Flags` —
   with `NoRebroadcast`. The outbox-enqueue boundary
   (`Dispatcher.PublishToOutboxAsync` / `PublishToOutboxDynamicAsync`, via
   `NoRebroadcastGuard.ShouldSuppress`) hard-drops any publish whose source
   envelope carries the flag. Even a receptor that explicitly re-publishes a
   fan-out child it is processing is stopped at the gate.

## Publish-time local fan-out

A composite fans out at **every** destination that receives it — and the
publishing service is itself a destination. Rather than make the publishing
service wait to receive its own transported copy back, it fans the composite out
**locally, at publish** (`Dispatcher._fanOutCompositeLocallyAtPublishAsync`):

```mermaid{caption="Publish-time local fan-out — the publishing service expands the composite into its own event store at publish (step 1.1) and also sends one wire copy over the outbox (step 1.2); its own transported copy loops back and is echo-discarded, so there is no double fan-out." tests=["DispatcherCompositePublishFanoutTests.OwnedComposite_LocalPublishesEachInnerEventAtPublishAsync", "DispatcherCompositePublishFanoutTests.NonOwnedComposite_DoesNotFanOutAtPublishAsync"]}
flowchart TD
    Publish["OrderService: PublishAsync(OrderBulkImportComposite)<br/>(owned domain)"]
    Step11["1.1 expand → local-publish each inner event<br/>(DispatchModes.Local = local receptors + event store, NO transport)"]
    Children["Children land in the event store<br/>+ fire receptors/perspectives"]
    Step12["1.2 PublishToOutboxAsync(composite) → transport<br/>(ONE wire row; composite is NOT event-stored)"]
    Others["Other subscribing services receive it<br/>and fan out on the dispatch seam"]
    Loopback["OrderService's own transported copy loops back<br/>→ echo-discarded (already fanned out at 1.1)"]

    Publish --> Step11
    Step11 --> Children
    Publish --> Step12
    Step12 --> Others
    Others --> Loopback
```

- **1.1** is gated on the composite being in an **owned** namespace
  (`_isOwnedNamespace`) — a service only fans out locally for composites in a
  domain it owns. Inner events are local-published through the ordinary
  `CascadeMessageAsync(DispatchModes.Local)` path, so they reuse the exact
  event-store + receptor + perspective machinery a normal `PublishAsync` uses,
  minus the per-event outbox row. `Atomicity` governs child failure at publish:
  `Atomic` propagates (the whole publish fails); `Independent` logs and
  continues. An over-cap composite throws `InvalidOperationException` at publish
  (producer-side fail-fast). A non-owned composite does **not** fan out at
  publish — it fans out on receive at the owning services.
- **1.2** is the ordinary outbox publish — the composite travels like any owned
  event.
- **No double fan-out** — because the publishing service already fanned out at
  1.1, its own loopback copy is echo-discarded by the normal owned-echo
  suppression (no special case: a composite in its own namespace is a self-echo
  just like an owned event).

Net effect: the inner events land in the event store and trigger their receptor
cascades **exactly as if they had been published individually**, at every
service that consumes the domain — the composite is purely a transport/packaging
optimization, not a change in downstream semantics.

### The publisher's copy carries the receivers' ids {#publisher-child-ids}

{verified: DispatcherCompositePublishFanoutTests.OwnedComposite_StoredConstituentIds_AreTheIdsEveryReceiverStoresAsync, DispatcherCompositePublishFanoutTests.OwnedComposite_NullInner_KeepsTheProducersOrdinalsAlignedWithTheReceiversAsync, DispatcherCompositePublishFanoutTests.OwnedIdentityPreservingComposite_StoresEachConstituentUnderItsCarriedIdAsync, DispatcherCompositePublishFanoutTests.OwnedIdentityPreservingComposite_IdCountMismatch_ThrowsAtPublishAsync}

When a service publishes a composite in its own domain, the copy of each inner
event it stores at step 1.1 carries exactly the id every receiver stores for that
event at its own fan-out. One event has one id from publish to every store:

- **An identity-preserving composite** (one that implements
  `IIdentityPreservingComposite`, such as a re-delivery bundle) stores each inner
  event under the id it carries in `InnerEventIds`, the same id each receiver
  keeps.
- **Any other composite** stores each inner event under
  `CompositeChildIdentity.ForChild(compositeId, ordinal, type)`: the composite's
  wire id, the inner event's position in the composite, and its version-free
  type name, the same name every receiver hashes whichever build of the
  contract it runs. See
  [Deterministic child ids](#deterministic-child-ids).
- **A null inner event still occupies its ordinal.** It is skipped, as it is at
  the receiver, but the events after it keep their positions, so their ids stay
  aligned with the receivers'.
- **A carried-id count that does not match the inner-event count is refused at
  publish.** The publish throws `InvalidOperationException` before anything is
  stored, because every receiver already refuses such a bundle.

Why it matters: [stream digests](../../resilience/stream-integrity.md#one-digest-fold)
fold event ids with XOR. If the producer stored an event under one id and a
receiver stored it under another, the two digests for that stream would differ
while the event counts agree. That reads as divergence with no missing event, so
there is nothing for repair to redeliver and the stream can never settle. Any
other correlation by event id (dedupe, audit, tracing) would also see two events
where there is one. Events published individually on the same stream were never
affected; only composite constituents were minted twice.

Rows already stored under a mismatched id before this change are not rewritten
by it; correcting them is a separate repair.

### Every entry, and where the wire copy goes {#composite-routing}

The local fan-out runs on **every** entry that writes an owned composite: a single `PublishAsync`, a
`PublishManyAsync`, and a composite a receptor returns, which cascades like any returned event. A composite
counts as an event to every dispatch policy, even though it implements `IMessage` and not `IEvent`, so a
returned composite is never refused as an owned command nothing handles.

The wire copy goes to the **topic its inner events share**, where the services subscribed to those events
listen, wherever the composite type itself is declared. When its inner events would go to different topics,
the composite's own type decides. Release 0.2623.0 routed a composite to its owner's command destination
instead, so only the publishing service received it and discarded it as its own echo; 0.2623.1 fixes that.

```csharp{title="A composite travels where its events do" description="Every way an owned composite is written expands it here and sends one copy to its events' topic" category="Architecture" difficulty="INTERMEDIATE" tags=["Messaging", "Composite events", "Routing"] tests=["OwnedCompositePublishComponentTests.PublishingAnOwnedComposite_StoresAndHandlesEveryInnerEvent_AndSendsTheCompositeAsync", "OwnedCompositePublishComponentTests.EveryWayAnOwnedCompositeIsWritten_SendsItToTheEventTopicAsync", "OwnedCompositePublishComponentTests.EveryWayAnOwnedCompositeIsWritten_StoresAndHandlesItsInnerEventsHereOnceAsync", "OwnedCompositePublishComponentTests.ACompositeDeclaredInAnotherNamespace_GoesToItsEventsTopicAsync"]}
await dispatcher.PublishAsync(composite);                       // expands here, one copy to the events' topic
await dispatcher.PublishManyAsync<OrderBurst>([composite]);     // the same, per composite

public class StartOrder : IReceptor<StartOrderCommand, OrderBurst> {
  public ValueTask<OrderBurst> HandleAsync(StartOrderCommand cmd, CancellationToken ct = default) =>
    ValueTask.FromResult(new OrderBurst { StreamId = cmd.OrderId, Inner = [/* events */] });   // the same, by cascade
}
```

**Scheduled.** A composite published with a future `ScheduledFor` is not expanded at publish. Its copy is
marked as deferred to its delivery, and when it arrives back the publishing service expands it then; the
transport consumer lets a deferred copy through rather than discarding it as an echo.

**Store-only.** A composite is never stored itself, only its inner events. A composite, or any other message that
is not an event, routed to the event store only (`Route.EventStoreOnly(...)`) is refused with
`DispatchRejectedException` (`NotAnEventCannotBeStoreOnly`); before 0.2623.1 its row went nowhere without a word.
Routed `Local`, it keeps its local run, which stores its inner events.

```csharp{title="Scheduled and store-only composites" description="A scheduled composite expands at delivery; a store-only composite is refused" category="Architecture" difficulty="INTERMEDIATE" tags=["Messaging", "Composite events", "Scheduling"] tests=["OwnedCompositePublishComponentTests.AScheduledOwnedComposite_IsNotExpandedBeforeItsTimeAsync", "OwnedCompositePublishComponentTests.ANonEventRoutedToTheEventStoreOnly_IsRefusedNotDroppedAsync", "TransportConsumerWorkerOwnedEventDiscardTests.OwnedEvent_ThisServiceDeferredToItsDelivery_IsNotDiscardedAsync"]}
await dispatcher.PublishAsync(composite, new DispatchOptions { ScheduledFor = tomorrow }); // expands tomorrow
await dispatcher.PublishAsync(Route.EventStoreOnly(composite));                          // DispatchRejectedException
```

## Treatment flags (extending `EventFlags`)

The no-rebroadcast guard generalizes into a small convention. `EventFlags` (the
per-event bitmask on the envelope / inbox / outbox / event-store rows) holds two
kinds of bit:

- **Category** — what the event *is*: `Composite` (`1 << 1`), `Collective`
  (`1 << 0`).
- **Treatment** — tell the framework to *bypass or alter* some functionality for
  this event: `NoRebroadcast` (`1 << 2`), and `AtMostOnce` (`1 << 5`), set on an
  at-most-once schedule occurrence so the [integrity checks](../../resilience/stream-integrity.md#at-most-once-exclusion)
  and re-delivery leave it out; future candidates like `SuppressNotifications` or
  `SkipPerspectives`.

Treatment flags are **not composite-specific** — *any* event can carry one. An
event opts in by a **marker interface** (the builders already derive
`Composite`/`Collective` via `payload is IXxxEvent`, so a new treatment slots
into the same `|`-chain) for a type-level treatment, or by setting the
**per-instance** `IMessageEnvelope.Flags` carrier at publish. Composites are just
one producer: fan-out **propagates** the composite's treatment flags to every
child (today the child stamp carries `NoRebroadcast`).

The rule that keeps this honest: **a treatment flag ships with the gate that
reads it** — a bit nothing branches on is dead code. The mechanism (the bitmask,
the marker-interface derivation, the per-instance carrier, composite→child
propagation) is in place; each new bit is a small, localized addition shipped
with its consumer.

## Failure modes

| Failure mode | Reason code | Behavior |
|---|---|---|
| Composite yields more than `MaxInnerEventsAllowed` inner events | `CompositeInnerEventLimitExceeded` (15) | Dead-letter the whole composite regardless of atomicity — a runaway producer/enumerator. |
| Inner event is null / child serialization fails under `Atomic` | `CompositeExpansionFailure` (16) | All-or-nothing — no partial inner events recorded; whole composite dead-letters. |
| Inner event is null / child serialization fails under `Independent` | — | Drop the bad child (logged), fan out the rest. |
| Producer builds an over-cap composite | — | `EnsureWithinCap()` throws `InvalidOperationException`; at publish, `_fanOutCompositeLocallyAtPublishAsync` throws the same synchronously. |
| Producer publishes an owned identity-preserving composite whose `InnerEventIds` count does not match its inner-event count | None | The publish throws `InvalidOperationException` before any inner event is stored; every receiver would refuse the bundle. See [The publisher's copy carries the receivers' ids](#publisher-child-ids). {verified: DispatcherCompositePublishFanoutTests.OwnedIdentityPreservingComposite_IdCountMismatch_ThrowsAtPublishAsync} |
| The stored composite cannot be deserialized at dispatch (the serializer throws `JsonException` or `NotSupportedException`) | `SerializationError` | The row is dead-lettered with its body through the inbox dead-letter move. It is never completed. With no dead-letter store, or if the move fails, the failure is routed through the failure channel, so the row keeps its body and the attempts bound governs it. {verified: InboxDispatchWorkerUndeserializablePayloadTests.Dispatch_PayloadRefusedBySerializer_DeadLettersWithBody_AndNeverCompletesAsync, InboxDispatchWorkerUndeserializablePayloadTests.Dispatch_PayloadRefused_NoDeadLetterStore_RoutesFailure_AndNeverCompletesAsync} |
| The synchronous commit of an expansion fails | `MaxAttemptsExceeded` once the attempts run out | Counted and logged at Warning (EventId 73); the row is failed through the failure channel, so its retry is backed off and counted, and it is dead-lettered past `MaxInboxAttempts`. The in-flight entry is released so the retry is not filtered, and the retry expands to the same child ids. See [Transactional expansion](#transactional-expansion). {verified: InboxDispatchWorkerCompositeCommitTests.Composite_WhoseCommitFails_IsFailedForBackoffAndTheAttemptBound_AndLoggedAtWarningAsync} |
| An inner event's type cannot be resolved by this consumer | — | Skipped as an unsubscribed child (both atomicities) and logged once per composite; see [Inner events this service cannot resolve](#unresolved-inner-events). |
| The composite cannot be stored as an inbox row at all (serialization or offloaded-body rehydrate fails) | `SerializationError` and the rehydrate reasons | Dead-lettered at the transport edge with its body; see [transport consumer failure handling](../../messaging/transports/transport-consumer#unstorable-messages). |

## Code ↔ tests

| Concern | Code | Tests |
|---|---|---|
| Composite marker / authoring | `ICompositeEvent`, `CompositeEventBase` | `Messaging/CompositeEventBaseTests.cs` |
| Minting (grouping, count cap, byte budget) | `ICompositeFactory`, `CompositeFactory`, `CompositeMintRequest<T>`, `IEventMint` | `Minting/CompositeFactoryTests.cs`, `Minting/EventMintTests.cs` |
| Construction outside the mint (WHIZ150) | `MintedCompositeConstructionAnalyzer` | `Generators.Tests/Analyzers/MintedCompositeConstructionAnalyzerTests.cs` |
| Dispatch recognition (drop-gate) | `ReceptorRegistryQueryGenerator` (`_extractCompositeEntry` → `AnyConsumerTypes`) | `Generators.Tests/ReceptorRegistryQueryGeneratorTests.cs` (`Generator_WithCompositeEvent_HasAnyConsumerReturnsTrueAsync`) |
| Dispatch-time fan-out | `CompositeInboxFanout`, `InboxDispatchWorker` | `Messaging/CompositeInboxFanoutTests.cs`, `Workers/InboxDispatchWorkerTests.cs` (`CompositeMessage_FansOut*`, `CompositeOverCap_DeadLetters*`) |
| Transactional expansion, commit failure retry and its bound | `InboxDispatchWorker._fanoutCompositeAsync`, `InboxDispatchWorker._commitCompositeAsync`, `IWorkCoordinator.CommitHandlerResultAsync` | `Workers/InboxDispatchWorkerCompositeCommitTests.cs`, `Workers/InboxDispatchWorkerBranchCoverageTests.cs` (`CompositeCommitFails_*`) |
| Deterministic child ids | `CompositeChildIdentity`, `CompositeInboxFanout` | `Messaging/CompositeChildIdentityTests.cs`, `Messaging/CompositeInboxFanoutIdentityAndSubscriptionTests.cs` |
| Unsubscribed children dropped, positive classification | `CompositeInboxFanout.TryExpand(hasConsumer)`, `InboxDispatchWorker` | `Messaging/CompositeInboxFanoutIdentityAndSubscriptionTests.cs`, `Workers/InboxDispatchWorkerCompositeCommitTests.cs` |
| Composite meters | `CompositeMetrics` | `Observability/CompositeMetricsTests.cs` |
| Publish-time local fan-out (1.1) | `Dispatcher._fanOutCompositeLocallyAtPublishAsync`, `Dispatcher.PublishAsync` | `Dispatcher/DispatcherCompositePublishFanoutTests.cs` |
| Publisher's child ids match the receivers' | `Dispatcher.FanOutCompositeLocallyAtPublishAsync`, `CompositeChildIdentity`, `IIdentityPreservingComposite` | `Dispatcher/DispatcherCompositePublishFanoutTests.cs` (`OwnedComposite_StoredConstituentIds_*`, `OwnedComposite_NullInner_*`, `OwnedIdentityPreservingComposite_*`) |
| Pre-fanout hook (atomic emit) | `DispatchOutboxCollector`, `InboxDispatchWorker._invokePreFanoutHookAsync` | `Messaging/DispatchOutboxCollectorTests.cs`, `Workers/InboxDispatchWorkerTests.cs` (`CompositeWithPreFanoutReceptor_*`) |
| Fan-out control | `FanoutMode`/`FanoutAtomicity`/`FanoutDirective`, `DispatchFanoutControl` | `Messaging/DispatchFanoutControlTests.cs`, `Messaging/CompositeInboxFanoutTests.cs`, `Workers/InboxDispatchWorkerTests.cs` (`CompositeDirective_*`, `CompositeFanoutMode_Manual_*`) |
| No-rebroadcast guard | `EventFlags.NoRebroadcast`, `NoRebroadcastGuard`, `CompositeInboxFanout` stamp | `Messaging/NoRebroadcastGuardTests.cs`, `Messaging/CompositeInboxFanoutTests.cs` (`TryExpand_ChildrenCarryNoRebroadcastFlag`), `Dispatcher/DispatcherNoRebroadcastGuardTests.cs` |
| Treatment-flag convention (`EventFlags`) | `EventFlags` (category vs treatment) | `Messaging/EventFlagsTests.cs` (bit-position locks), `Messaging/EventFlagsTransportTests.cs` |
| No transport-edge expansion | `TransportConsumerWorker` | `Workers/TransportConsumerWorkerCompositeNoExpandTests.cs` |
| Consumers of inner events get composite metadata | `MessageJsonContextGenerator` (`_discoverReferencedComposites`, `_addReferencedReceptorMessageTypes`) | `Generators.Tests/MessageJsonContextReferencedCompositeTests.cs` |
| Unresolvable inner events skipped | `JsonContextRegistry` (nested `IMessage` fallback), `UnresolvedMessage`, `CompositeInboxFanout` | `Messaging/CompositeUnresolvedInnerMessageTests.cs` |
| Unstorable composite dead-lettered, not dropped | `TransportConsumerWorker`, `BodyClaimRehydrator` | `Workers/TransportConsumerWorkerUnstorableMessageTests.cs` |

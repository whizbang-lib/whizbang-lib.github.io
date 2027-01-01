---
title: Lifecycle Stages
pageType: reference
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Core Concepts
order: 9
description: >-
  Complete reference for all lifecycle stages in Whizbang message processing
  pipeline - timing, guarantees, and use cases
tags: 'lifecycle, stages, hooks, message-processing, timing, coordinator'
codeReferences:
  - src/Whizbang.Core/Messaging/LifecycleStage.cs
  - src/Whizbang.Core/Messaging/FireAtAttribute.cs
  - src/Whizbang.Core/Messaging/IReceptorInvoker.cs
  - src/Whizbang.Core/Messaging/IReceptorFailureSink.cs
  - src/Whizbang.Core/Messaging/LifecycleInvocationHelper.cs
  - src/Whizbang.Core/Messaging/IReceptorRegistry.cs
  - src/Whizbang.Core/Lifecycle/ILifecycleCoordinator.cs
  - src/Whizbang.Core/Lifecycle/ILifecycleTracking.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/Workers/OutboxDrainWorker.cs
  - src/Whizbang.Core/Messaging/WorkCoordinatorFlushHelper.cs
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
  - src/Whizbang.Core/Workers/TransportConsumerWorker.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRunnerBase.cs
  - src/Whizbang.Core/Workers/PerspectiveWorker.cs
  - src/Whizbang.Core/Workers/MaintenanceWorker.cs
  - src/Whizbang.Core/Lifecycle/DestructionStageReceptors.cs
  - src/Whizbang.Core/Lifecycle/StreamPrefixTruncator.cs
  - src/Whizbang.Core/Messaging/DetachedLifecycleWork.cs
  - src/Whizbang.Core/Workers/BatchStrategyShutdownFlush.cs
  - src/Whizbang.Core/WhizbangDefaultsServiceCollectionExtensions.cs
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LifecycleStageTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LifecycleStageExtensionsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LocalImmediateLifecycleStageTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/ReceptorInvokerTests.cs
  - tests/Whizbang.Core.Component.Tests/Lifecycle/LifecycleCoordinatorTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/PerspectiveWorkerPostLifecycleTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/TransportConsumerWorkerPostLifecycleTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceWorkerDestructionHookTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/DestructionStageReceptorComponentTests.cs
  - tests/Whizbang.Core.Component.Tests/Lifecycle/StreamPrefixTruncatorDestructionStageComponentTests.cs
  - tests/Whizbang.Core.Component.Tests/Dispatcher/PostLifecycleOncePerHandlingServiceComponentTests.cs
  - tests/Whizbang.Generators.Tests/ReceptorDiscoveryGeneratorTests.cs
  - tests/Whizbang.Core.Component.Tests/Messaging/DistributeStageOwnedCommandSendComponentTests.cs
  - tests/Whizbang.Core.Component.Tests/Messaging/LifecycleInvocationHelperTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LifecycleStageFailureIsolationTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/ReceptorInvokerFailureIsolationTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/WorkerPipelineExtensionsCoverageTests.cs
  - tests/Whizbang.Core.Component.Tests/Messaging/DetachedLifecycleWorkTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/BatchStrategyShutdownFlushTests.cs
  - tests/Whizbang.Core.Component.Tests/Shutdown/DetachedStagesShutdownTests.cs
  - tests/Whizbang.Core.Component.Tests/Shutdown/EndedApplyDetachedStageHostStopTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/RunnerBase/RunnerBaseDetachedStageTests.cs
  - tests/Whizbang.Core.Component.Tests/Shutdown/DispatchWorkerShutdownTests.cs
  - tests/Whizbang.Core.Component.Tests/Shutdown/StrategyFlushShutdownTests.cs
lastMaintainedCommit: '01f07906'
---

# Lifecycle Stages

Whizbang provides lifecycle stages where custom logic can execute during message processing. Lifecycle stages enable observability, metrics collection, test synchronization, and custom side effects without modifying core framework code.

:::updated
The [Lifecycle Coordinator](lifecycle-coordinator.md) now manages all stage transitions, guaranteeing each stage fires **exactly once per event**. Tags fire at every stage as lifecycle observers.
:::

## Core Concept

Messages flow through **two paths**, and one dispatch can take both: local stages fire whenever this service handles the message in-process, and the distributed stages fire for its outbox copy. The [dispatch policy](../dispatcher/dispatch-policy.md) decides which a call takes:

### Local Path (Mediator Pattern)

```mermaid{caption="Local (mediator) path — LocalInvokeAsync processes the message immediately at the LocalImmediate stage, with no persistence and no transport."}
graph LR
    A[LocalInvokeAsync] --> B[LocalImmediate]
    B --> C[Done]

    style A fill:#e1f5ff
    style B fill:#d4edda
    style C fill:#f0f0f0
```

**Local dispatch** (`LocalInvokeAsync`) acts as an in-memory mediator - no persistence, no transport. Messages are processed immediately.

### Distributed Path (Outbox/Inbox)

```mermaid{caption="Distributed (outbox/inbox) path — a dispatched message is persisted to the outbox, published via transport, received into the inbox, then processed by perspectives on the receiver side."}
graph LR
    A[Dispatch] --> B[Distribute]
    B --> C[Outbox]
    C --> D[Transport]
    D --> E[Inbox]
    E --> F[Perspective]

    style A fill:#e1f5ff
    style B fill:#fff4e1
    style C fill:#ffe1e1
    style D fill:#f0f0f0
    style E fill:#e1ffe1
    style F fill:#f5e1ff
```

**Distributed dispatch** persists to outbox, publishes via transport (RabbitMQ, Service Bus), and processes in inbox on receiver side.

## Stage Semantics {#stage-semantics}

Every stage name answers two questions: what triggers the stage, and whether anything waits for it. A receptor only ever describes what happens in the service that declares it. Another service handles the same message with its own receptors.

**Immediate** stages are tied to handling the message, not to a step in the pipeline:
- They fire in the process that handles the message, at the moment it is handled.
- There is no durable hop in between: no outbox, transport or inbox between the trigger and the receptor.
- If the process dies, an immediate stage that had not run is lost. Nothing retries it.

**Non-immediate** stages are tied to a step in the durable pipeline as the message passes through this service: written to the outbox, published, received, projected, lifecycle complete.
- They fire when the message reaches that step in this service.
- They are tied to a stored record, so they are retried if the process fails.

**Inline**:
- Whoever fires the stage waits for it: the caller on local dispatch, or the worker on a pipeline stage.
- It runs in the same scope and unit of work.
- An exception fails that unit: the caller sees it, or the message is retried.
- It finishes before the next stage starts.

**Detached**:
- Nobody waits for it, and it runs in its own scope.
- An exception is logged or reported and never fails the message.
- It is not ordered against the next stage, and the caller may get control back first.

| Stage | What to expect |
|-------|----------------|
| `LocalImmediateInline` | The handler runs in the caller's process. The caller waits and gets the result or the exception. |
| `LocalImmediateDetached` | Runs in the caller's process in its own scope. The caller does not wait, and errors never reach the caller. |
| `ImmediateDetached` | Runs once in each service that handles the message, right after the handler, whether it was handled locally or on receipt. Nobody waits for it, and its errors never affect the message. For timing, metrics and activity tracking. |
| Pipeline stages (`PreOutbox*`, `PostInbox*`, `*Perspective*`, `PostLifecycle*`, and the rest) | Fire when the message reaches that step in this service, with the Inline or Detached behavior above. An **Inline** pipeline stage runs inside the worker's durable unit of work: where its failure fails that unit, the message is retried and the stage runs again. A **Detached** pipeline stage is in-memory and fire-and-forget on the instance that started it: nothing stores it, it is not retried when it fails, and it is not run again after a crash. |


---

## Local and Distributed Paths

:::updated
A dispatch is not either/or. Local stages fire whenever this service handles a message in-process, whether or not the message also goes to the outbox; the distributed stages fire for the outbox copy. The [dispatch policy](../dispatcher/dispatch-policy.md#decision-table) decides, per call, whether a message runs here, goes out, or both.
:::

| Path | When | Default Stages | Persistence |
|------|------|---------------|-------------|
| **Local** | this service handles the message in-process (`LocalInvokeAsync`, or a `SendAsync`/`PublishAsync`/cascade it has a handler for) | `LocalImmediateInline` | ❌ None (in-process) |
| **Distributed** | the message is written to the outbox and delivered through the transport | Registered at `PostInboxDetached` (receiver); run inline with `PostInboxInline`, before the inbox row is completed | ✅ Outbox/Inbox |

Receptors **without** `[FireAt]` are registered at `LocalImmediateInline` + `PostInboxDetached` (locked by generator tests). A receptor at both is the default registration: for a received message it runs with the inline PostInbox stage, after the `PostInboxInline` receptors and before the row's completion, so a failure retries the message ([when a receptor throws](../../messaging/inbox-pattern#when-a-receptor-throws)), and it is handed a [schedule occurrence](../temporal/temporal-engine#how-an-occurrence-reaches-its-receptor) this service fired. A receptor declared `[FireAt(LocalImmediateInline)]` is a local handler, like a default one. A receptor declared `[FireAt(LocalImmediateDetached)]` is a hook that starts in the background after the handler whenever this service handles the message in-process. There is no default sender-side outbox stage.

**Key Points**:
- A message this service handles **and** sends out takes both paths; its outbox copy is marked as handled here, so this service does not run it again when its own copy comes back
- Default receptors (no `[FireAt]`) fire once per service that handles the message
- `[FireAt]` attributes opt into specific stages and OUT of default behavior

## When Each Stage Fires {#when-each-stage-fires}

Which stages a message reaches depends on its direction relative to the service you are looking at:

- **Internal**: this service dispatches the message and handles it in-process (`LocalInvokeAsync`, or a `SendAsync`/`PublishAsync` with a local receptor).
- **Egress**: this service writes the message to its outbox for other services.
- **Ingress**: the message arrives from another service through the transport and inbox.

| Stage | Internal | Egress (sender) | Ingress (receiver) |
|-------|----------|-----------------|--------------------|
| `LocalImmediateInline` | ✅ the local handler | — | — |
| `LocalImmediateDetached` | ✅ hooks, after the local handler, not waited for | — | — |
| `ImmediateDetached` | ✅ once, after the local receptor | — | ✅ once, after PostInbox |
| `PreDistribute*` / `DistributeDetached` / `PostDistribute*` | — | ✅ | — |
| `PreOutbox*` / `PostOutbox*` | — | ✅ (see the skips below) | — |
| `PreInbox*` / `PostInbox*` | — | — | ✅ |
| `PrePerspective*` / `PostPerspective*` / `PostAllPerspectives*` | events with perspectives, on the service that stores them | — | events with perspectives |
| `PostLifecycle*` | ✅ every local run, once per handling service | — | ✅ |

**Where a receptor is registered**:

| Receptor | Registered at |
|----------|---------------|
| Generated, no `[FireAt]` | `LocalImmediateInline` and `PostInboxDetached`. Never at an outbox stage, so a plain receptor does not run on the sender when a message only passes through its outbox. |
| Generated, `[FireAt(X)]` | stage `X` only |
| Runtime (`IReceptorRegistry.Register`) | the stage it names. A runtime registration at `LocalImmediateInline` is the message's local handler for `SendAsync`, `SendManyAsync` and every `LocalInvokeAsync` overload when no generated receptor exists; a generated receptor always wins. One at `LocalImmediateDetached` is a hook started after the handler. |

**When the outbox stages are skipped**. `PreOutbox*` and `PostOutbox*` run only for a message that is in the outbox, and the invoker skips some of those:

| Message | Outbox stages |
|---------|---------------|
| An unowned command `SendAsync` handles locally | ✅ written as a copy marked as handled here (`DispatchModes.Both`) |
| An owned command (`RoutingOptions.OwnDomains`) | never written; with no local handler `SendAsync` throws `ReceptorNotFoundException` |
| An event-store-only message (no destination) | none |
| An event `PublishAsync` sends, owned or not | ✅ |
| A [system command](../dispatcher/routing.md#system-commands) | ✅ always, even when handled locally |
| A copy marked as handled here (`DispatchModes.LocalDispatch`): any send, publish, batch or cascade this service also handled | PreOutbox skips only a receptor that already ran locally: a runtime registration also registered at a local stage, or a generated receptor whose double-fire guard already recorded it. A receptor registered only at PreOutbox, which observes the outbox, still runs |
| With owned domains configured: an owned command, or an event another service owns | PreOutbox skips it |

On ingress, `PostInbox*` skips a message this same service published: its handler already ran when it was dispatched. A scheduled copy whose local handling was deferred (`LocalDeferred`) is the exception: this service handles it when it comes back.

On ingress, an event no perspective in this service folds runs through `PostAllPerspectives*` and `PostLifecycle*` on receipt. A [collective event](../messaging/collective-events.md#post-perspective-stages-once) received by a service that runs the collective sink is the exception: the sink fires those stages once per event, after its apply commits, and the receive path leaves them to it.

At each stage, **lifecycle receptors** can execute to:
- Track metrics and telemetry
- Log diagnostic information
- Synchronize integration tests
- Trigger custom business logic
- Implement cross-cutting concerns

---

## All 28 Lifecycle Stages

:::updated
The `LifecycleStage` enum contains 29 values total: 28 true lifecycle stages plus one special value (`AfterReceptorCompletion = -1`). `AfterReceptorCompletion` is **not** a true lifecycle stage — it is a hook that fires synchronously after a receptor completes in the Dispatcher, before any lifecycle stages are invoked. It exists as the default for backward compatibility with tag hooks.
:::

### Immediate Stage

#### `ImmediateDetached`

**Timing**: Once per message on each service that handles it, right after its handler: after the business receptor on local dispatch, after the PostInbox stage on a service receiving the message from the transport.

**Use Cases**:
- Log command execution timing
- Track user activity
- Record metrics without blocking dispatch

**Guarantees**:
- Fires exactly once per message per handling service, for every `SendAsync` and `LocalInvokeAsync` overload, with or without the [Lifecycle Coordinator](lifecycle-coordinator.md)
- Never re-fired after a later stage, and never fired on a service that only forwards the message (the outbox stages) or projects it (the perspective stages)
- Detached: nobody waits for it, and its errors never fail the message (see [Stage Semantics](#stage-semantics))

:::updated
Before 1.0 the dispatcher awaited `ImmediateDetached` before local dispatch returned, so a receptor's exception reached the caller, and a receiving service with no `PostInboxDetached` receptor ran it inline in the inbox unit of work ([#1393](https://github.com/whizbang-lib/whizbang/issues/1393)). A test that counts its invocations waits for a signal from the receptor, not for the dispatch to return.
:::

:::updated
In earlier releases `ImmediateDetached` also re-fired after each lifecycle stage: after each PostLifecycle stage on local dispatch, after every stage the coordinator advanced, and after each worker stage. A receptor declared `[ReceptorIdempotent]`, which bypasses the double-fire guard, ran up to three times for one `LocalInvokeAsync`.
:::

**Example**:
```csharp{title="`ImmediateDetached`" description="ImmediateDetached" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lifecycle", "ImmediateDetached"] tests=["ReceptorDiscoveryGeneratorTests.Generator_ReceptorWithFireAt_RegisteredOnlyAtSpecifiedStageAsync", "LifecycleCoordinatorTests.AdvanceTo_DoesNotFireImmediateDetached_AfterTheStageAsync", "ImmediateDetachedOncePerDispatchComponentTests.OneLocalDispatch_FiresImmediateDetachedExactlyOnceAsync", "ImmediateDetachedOncePerDispatchComponentTests.ALocalDispatch_ReturnsWithoutWaitingForImmediateDetachedAsync", "ImmediateDetachedOncePerDispatchComponentTests.AnImmediateDetachedFailure_NeverReachesTheCallerAsync", "InboxDispatchWorkerBranchCoverageTests.ImmediateDetached_WithOnlyAnInlineHandler_RunsOutsideTheUnitOfWorkAndNeverFailsTheMessageAsync", "LifecycleStageTests.LifecycleStage_ImmediateDetached_IsDefinedAsync"]}
[FireAt(LifecycleStage.ImmediateDetached)]
public class CommandMetricsReceptor : IReceptor<ICommand> {
    private readonly IMetricsCollector _metrics;

    public ValueTask HandleAsync(ICommand cmd, CancellationToken ct = default) {
        _metrics.RecordCommand(cmd.GetType().Name);
        return ValueTask.CompletedTask;
    }
}
```

##### When the host stops {#immediate-async}

The dispatch returns without waiting for `ImmediateDetached`, and so do the `LocalImmediateDetached` hooks it starts with it, but a stopping host does wait for them. The dispatcher records each one it starts with the host, and the host does not dispose the service provider until they have finished or the shutdown timeout has passed. A receptor still running at shutdown therefore finishes against live services instead of failing with `ObjectDisposedException`. See [Detached Work When the Host Stops](#host-stop).
{verified: DetachedStagesShutdownTests.ADispatch_ImmediateDetachedInFlight_HostStopWaitsForItAsync}

---

### LocalImmediate Stages (2 stages) ⭐ NEW

:::new
LocalImmediate stages are new in v1.0.0 and enable in-memory mediator-style message handling.
:::

#### `LocalImmediateDetached`

**Timing**: After the local handler, whenever this service handles the message in-process (a send, publish, local invoke, batch or cascade it has a handler for), whether or not the message also goes to the outbox.

**Use Cases**:
- Fire-and-forget side effects of handling a message here: metrics, notifications, cache warming
- Work the caller should not wait for

**Guarantees**:
- **Detached**: runs in its own scope after the handler, and the caller does not wait for it (see [Stage Semantics](#stage-semantics))
- **A hook, not a handler**: a message whose only local receptor is declared here has no local handler, so the hook does not run for it
- Errors are logged and never reach the caller

:::updated
Before 1.0 a receptor without `[FireAt]` was registered here and the caller waited for it, which is the Inline behavior, so an explicit `[FireAt(LocalImmediateDetached)]` receptor was awaited as a second handler ([#1392](https://github.com/whizbang-lib/whizbang/issues/1392)). Default receptors are now registered at `LocalImmediateInline`, and a receptor that used `LocalImmediateDetached` as its message's only handler should drop the attribute or declare `LocalImmediateInline`.
:::

**Example**:
```csharp{title="`LocalImmediateDetached`" description="A hook that runs in the background after the local handler" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Lifecycle", "LocalImmediateDetached"] tests=["LocalImmediateDetachedHookComponentTests.ALocalDispatch_ReturnsWithoutWaitingForALocalImmediateDetachedHookAsync", "LocalImmediateDetachedHookComponentTests.ALocalImmediateDetachedHookFailure_NeverReachesTheCallerAsync", "ReceptorDiscoveryGeneratorTests.Generator_LocalImmediateDetachedReceptor_IsRegisteredAtItsStage_AndNeverAwaitedAsAHandlerAsync", "LifecycleStageTests.LifecycleStage_LocalImmediateDetached_IsDefinedAsync"]}
// The handler: no [FireAt], so LocalImmediateInline. The caller waits for it.
public class CreateTenantCommandHandler : IReceptor<CreateTenantCommand, TenantCreatedEvent> {
    public async ValueTask<TenantCreatedEvent> HandleAsync(CreateTenantCommand cmd, CancellationToken ct = default) {
        var tenant = new Tenant(cmd.Name);
        await _dbContext.Tenants.AddAsync(tenant, ct);
        return new TenantCreatedEvent(tenant.Id);
    }
}

// A hook: starts after the handler, in its own scope. Nobody waits for it.
[FireAt(LifecycleStage.LocalImmediateDetached)]
public class WarmTenantCache : IReceptor<CreateTenantCommand> {
    public async ValueTask HandleAsync(CreateTenantCommand cmd, CancellationToken ct = default) {
        await _cache.WarmAsync(cmd.Name, ct);
    }
}
```

#### `LocalImmediateInline` ⭐ **Default Stage for Local Path**

**Timing**: Whenever this service handles the message in-process. The caller waits for it.

**Use Cases**:
- **Default receptors** (receptors WITHOUT `[FireAt]` are registered here for locally-dispatched messages)
- In-memory mediator workflows: the handler's result is returned to `LocalInvokeAsync`
- Validation that must complete before dispatch returns

**Guarantees**:
- **Blocking**: the dispatch waits for completion
- **NO persistence** of its own: the stage does not write to the outbox or inbox
- Errors propagate to the caller

**Example**:
```csharp{title="`LocalImmediateInline`" description="LocalImmediateInline" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lifecycle", "LocalImmediateInline"] tests=["ReceptorDiscoveryGeneratorTests.Generator_ReceptorWithoutFireAt_RegisteredAtDefaultStagesAsync", "LocalImmediateDetachedHookComponentTests.ALocalInvokeForAResult_ReturnsTheHandlersResult_NotTheHooksAsync"]}
// Receptor WITHOUT [FireAt] is registered at LocalImmediateInline: the caller waits and gets its result
public class GetTenantHandler : IReceptor<GetTenant, TenantView> {
    public ValueTask<TenantView> HandleAsync(GetTenant query, CancellationToken ct = default) =>
        ValueTask.FromResult(_views.Find(query.TenantId));
}

var view = await dispatcher.LocalInvokeAsync<GetTenant, TenantView>(new GetTenant(tenantId));
```

---

### Distribute Stages (5 stages)

The five Distribute stages fire on every work-coordinator flush, around the flush's store calls: `PreDistributeDetached` and `PreDistributeInline` before the outbox and inbox rows are stored, `DistributeDetached` alongside the store, and `PostDistributeDetached` and `PostDistributeInline` after it. They fire for both the outbox (publishing) and inbox (consuming) messages in the flush; use `MessageSource` to tell them apart. A flush that skips lifecycle (the framework's own internal flushes) fires none of them.

#### One payload per flush {#one-payload-per-flush}
{verified: DistributeFlushParseOnceTests.OneFlush_FiveDistributeStages_ParseEachPayloadOnceAsync, DistributeFlushParseOnceTests.OneFlush_EveryStageGetsTheSamePayload_InItsOwnEnvelopeAsync, DistributeFlushParseOnceTests.TwoFlushes_OfTheSameMessage_EachParseItAsync, DistributeFlushParseOnceTests.OneFlush_TwoEnvelopesWithTheSameMessageId_AreEachParsedAsync, DistributeFlushParseOnceTests.OneFlush_APayloadThatFailedToParse_IsReadAgainByTheNextStageAsync}

The five stages of one flush read each message's payload once and share it. Each stage used to parse the stored payload again: five parses of the same bytes for every message in every flush, whether or not a receptor was registered for the stage. Each stage still receives an envelope of its own, so the hops and stamps one stage adds are never seen by another.

- A payload is shared per envelope, not per message id: two envelopes carrying the same id are each parsed.
- Nothing is kept after the flush; the next flush of the same message parses it again.
- A payload that fails to parse is not kept, so the next stage tries again.

**Treat payloads as immutable.** The stages of a flush receive the same payload object, so a Distribute-stage receptor that changes the payload in place changes what the later stages of that flush see. Use records or init-only properties, and make a copy when a receptor needs a changed one.

#### `PreDistributeDetached`

**Timing**: Before the flush's store calls (fire-and-forget, own scope).

**Use Cases**:
- Non-critical logging before batch distribution
- Async metrics collection
- Pre-distribution notifications

**Guarantees**:
- Detached - fire-and-forget, runs in its own scope
- Errors are logged but don't affect distribution
- May still be running when distribution occurs

#### `PreDistributeInline`

**Timing**: Before the flush's store calls.

**Use Cases**:
- Pre-processing before batch distribution
- Validation before work coordination

**Guarantees**:
- Blocking - blocks the unit of work (not the entire queue) until completion
- Runs before any work is sent to coordinator
- A receptor that throws affects only its own message; see [When a Distribute receptor fails](#distribute-failures)

#### `DistributeDetached`

**Timing**: In parallel with the flush's store calls (fire-and-forget).

**Use Cases**:
- Side effects that don't need to block (notifications, caching)
- Fire-and-forget operations
- Background metrics collection

**Guarantees**:
- Detached - fire-and-forget, runs in its own scope
- Errors are logged but don't affect distribution
- May complete after distribution finishes

#### `PostDistributeDetached`

**Timing**: After the flush's store calls return (fire-and-forget, own scope).

**Use Cases**:
- Post-distribution metrics
- Cleanup operations
- Async notifications

**Guarantees**:
- Detached - fire-and-forget, runs in its own scope
- Errors are logged but don't affect next steps
- Work has been queued to coordinator

#### `PostDistributeInline`

**Timing**: After the flush's store calls return (blocking).

**Use Cases**:
- Synchronization points in tests
- Critical post-distribution validation

**Guarantees**:
- Blocking - next step waits for completion
- Work has been queued to coordinator
- A receptor that throws affects only its own message; see [When a Distribute receptor fails](#distribute-failures)

#### When a Distribute receptor fails {#distribute-failures}

One receptor that throws at a Distribute stage costs only that receptor's own work. Every other receptor of the same
message still runs, and so does every other message in the same flush. The failure is logged with the receptor, the
message type and the message id, so you can find the message it belongs to.

**Why it works this way.** Since the default outbox batch strategy began coalescing writes from many streams into one
flush, a single flush holds messages from unrelated streams and, through the interval and batch strategies, from
different callers. Before this, one throwing receptor stopped the stage for every message after it in the flush and
was logged as one error that named none of them. A receptor on one stream could silently keep an unrelated stream's
`PostDistributeInline` receptor from ever seeing its event.

```mermaid{caption="Failure isolation in one flush: each message runs through the stage on its own, each receptor of a message runs on its own, and a failure is logged against its own receptor and message while the rest of the flush continues." tests=["LifecycleStageFailureIsolationTests.InlineStage_RunEveryReceptorAndLog_AFailingOutboxMessage_StillRunsTheRestOfTheBatchAsync", "ReceptorInvokerFailureIsolationTests.InvokeEveryReceptorAsync_FirstReceptorThrows_TheSecondStillRunsAndTheFailureIsReportedAsync"]}
flowchart TD
    F[Flush: messages A, B, C from different streams] --> MA[Message A]
    F --> MB[Message B]
    F --> MC[Message C]
    MB --> R1[Receptor 1 throws]
    MB --> R2[Receptor 2 runs]
    R1 --> L[Error logged: receptor 1, message type, message B's id]
    MA --> OK1[Receptors run]
    MC --> OK2[Receptors run]
    L --> NEXT[Flush continues]
    R2 --> NEXT
    OK1 --> NEXT
    OK2 --> NEXT
```

**What still happens to the failing message.** Isolation stops the blast radius; it does not change what a failure means
for the message that failed:

| Where the flush runs | Stage | What a throwing receptor does to its own message |
|---|---|---|
| Outbox batch flush (the default stream-affinity path) | `PreDistributeInline`, `PostDistributeInline` | Nothing more: the message is stored and published as usual. Nothing in this path can refuse the write, and skipping the store would lose the message. |
| Strategy flush (immediate, scoped) | `PreDistributeInline` | Unchanged: the first failure stops the stage, nothing in the flush is stored, and the exception reaches the flush's caller. Before the store a receptor can still refuse the write, so receptors after it do not act on messages that will not be stored. These flushes carry only their caller's own messages. |
| Strategy flush (interval, batch) | `PreDistributeInline` | Refuses only that message: it is not stored or distributed, and its failure is logged against it. Every other message in the flush is stored and distributed, and nothing is thrown, since the flush belongs to no one caller. See [a refusal on a shared flush](#pre-store-refusal-on-a-shared-flush). |
| Strategy flush (immediate, scoped, interval, batch) | `PostDistributeInline` | Every message's receptors run, each failure is logged, and then the first failure is thrown to the flush's caller, as it always was. The messages are already stored. |
| Any flush | `PreDistributeDetached`, `DistributeDetached`, `PostDistributeDetached` | Logged; nothing waits on a detached stage. |

A cancellation is not a receptor failure: when the host stops, the flush ends instead of logging and moving on. A
receptor that throws `OperationCanceledException` on its own, while the flush is not being canceled, is treated as that
receptor's failure.

When any receptor of a message fails, the message's [tags](../messages/message-tags.md) are not processed at that stage, the same as
when the first failure was thrown.

**The log entries.** Both are logged at `Error`, under the category of the flush that ran the stage
(`Whizbang.Core.Workers.OutboxBatchFlush` for the outbox batch flush):

```text
Lifecycle receptor {ReceptorId} failed at {Stage} for {MessageType} message {MessageId}; every other receptor and message in the flush still ran
Lifecycle stage {Stage} failed for {MessageType} message {MessageId}; every other message in the flush still ran
```

The first names the receptor that threw. The second is logged when the failure happened outside any receptor, such as a
payload that could not be read, or when the registered `IReceptorInvoker` does not isolate its receptors. Each entry
carries the exception, and each failure is counted in the `whizbang.lifecycle.receptor.errors` metric. See
[Lifecycle receptor failed at a Distribute stage](../../operations/diagnostics/error-reference.md#distribute-receptor-failed)
in the error reference.

**Only the Distribute stages isolate receptors.** At every other stage the first receptor that throws is the message's
outcome (a retry, a dead letter, or the caller's exception), and the receptors after it do not run against a message
that failed.

##### A refusal on a shared flush costs only its own message {#pre-store-refusal-on-a-shared-flush}
{verified: LifecycleStageFailureIsolationTests.SharedFlush_PreDistributeInlineFailure_RefusesOnlyThatMessage_StoresTheRest_AndThrowsNothingAsync, LifecycleStageFailureIsolationTests.IntervalStrategy_PreDistributeInlineFailure_StoresEveryOtherCallersMessage_AndThrowsToNoCallerAsync, LifecycleStageFailureIsolationTests.BatchStrategy_PreDistributeInlineFailure_StoresEveryOtherCallersMessage_AndThrowsToNoCallerAsync, LifecycleStageFailureIsolationTests.StrategyFlush_PreDistributeInlineFailure_StopsAndStoresNothingAsync}

The interval and batch strategies flush the queued messages of many callers, and they clear the queue before the flush runs. Stopping
such a flush at the first `PreDistributeInline` failure lost every message in it, the other callers' included, and
threw to a flush no caller was waiting on. So these two flushes run `PreDistributeInline` for every message, record
each message a receptor (or the reading of its payload) failed for, and then store and distribute every message but
those. Each failure is logged against its receptor and message, as above, and the flush adds one `Warning` naming the
refused messages:

```text
{Count} message(s) refused by a PreDistributeInline receptor were not stored by the {Strategy} flush; every other message in it was: {MessageIds}
```

The immediate and scoped strategies are unchanged: their flush carries only the caller's own messages, so the first
failure still stops it before the store and is thrown to that caller.

Source: [`LifecycleInvocationHelper`](https://github.com/whizbang-lib/whizbang/blob/develop/src/Whizbang.Core/Messaging/LifecycleInvocationHelper.cs),
[`IReceptorInvoker.InvokeEveryReceptorAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/src/Whizbang.Core/Messaging/IReceptorInvoker.cs),
[`IReceptorFailureSink`](https://github.com/whizbang-lib/whizbang/blob/develop/src/Whizbang.Core/Messaging/IReceptorFailureSink.cs).

---

### Outbox Stages (4 stages)

#### `PreOutboxDetached`

**Timing**: Before publishing message to transport (fire-and-forget, own scope).

**Use Cases**:
- Async logging of outbound messages
- Non-critical metrics

**Guarantees**:
- Detached - fire-and-forget, does not block the outbox worker
- Message may already be sent when receptor completes

#### `PreOutboxInline`

**Timing**: Before publishing message to transport (Service Bus, RabbitMQ, etc.).

**Use Cases**:
- Pre-publish validation and authorization checks
- Message enrichment
- Transport-specific preparation

**Guarantees**:
- **Blocking** - publish waits for completion
- Message not yet sent to transport

#### `PostOutboxDetached`

**Timing**: After message published to transport (fire-and-forget, own scope).

**Use Cases**:
- Delivery confirmation logging
- Success metrics

**Guarantees**:
- Detached - fire-and-forget, does not block the outbox worker
- Message successfully published to transport

#### `PostOutboxInline`

**Timing**: After message published to transport (blocking).

**Use Cases**:
- Test synchronization for message publishing
- Critical post-publish operations

**Guarantees**:
- Blocking
- Message successfully published to transport

---

### Inbox Stages (4 stages)

#### `PreInboxDetached`

**Timing**: Before the received message is processed by local receptors (fire-and-forget, own scope).

**Use Cases**:
- Async logging of inbound messages
- Non-critical metrics

**Guarantees**:
- Detached - fire-and-forget, does not block the inbox worker
- Receptor may complete before this stage finishes

#### `PreInboxInline`

**Timing**: Before invoking local receptor for received message.

**Use Cases**:
- Pre-processing received messages
- Validation before handler invocation
- Message deduplication checks

**Guarantees**:
- Blocking - receptor invocation waits
- Message received from transport but not yet processed

#### `PostInboxDetached`

**Timing**: After the received message is processed and stored (fire-and-forget, own scope).

**Use Cases**:
- A receptor attributed `[FireAt(LifecycleStage.PostInboxDetached)]` that must not delay or fail its message
- Post-processing metrics
- Success logging, cleanup, notifications

**Guarantees**:
- Detached - fire-and-forget, does not block the inbox worker
- Fires after event storage
- Not retried: a failure is logged, and the stage is not run again after a crash
- A receptor WITHOUT `[FireAt]` is **registered** here and at `LocalImmediateInline`, and that pair is how the framework recognizes a default receptor. It does not **run** here for a received message: it runs with `PostInboxInline`, below, before the inbox row is completed. Source-service filtering skips the stage for messages this service dispatched itself

#### `PostInboxInline`

**Timing**: After message received from transport and stored (blocking).

**Use Cases**:
- Test synchronization for message reception
- Critical post-processing, saga completion

**Guarantees**:
- **Blocking** - completion waits for all handlers
- Message stored and deduplicated
- **Where default receptors run for a received message**: after this stage's own receptors, the receptors WITHOUT `[FireAt]` run with it, each once
- **Retried**: the inbox row is completed only after these receptors return and none failed. A failure leaves the row to be offered again after its backoff and dead-lettered past `MaxInboxAttempts`, so these receptors are delivered at least once and must be safe to run again
- The row stays leased while they run; a receptor that needs longer than the default renewal cap declares it with [`[LongRunning]`](../receptors/long-running-receptors)

---

### Perspective Stages (4 stages)

:::new
Perspective lifecycle stages are new in v1.0.0 and enable deterministic test synchronization.
:::

#### `PrePerspectiveDetached`

**Timing**: Before the perspective processes the batch (fire-and-forget, own scope).

**Use Cases**:
- Async logging
- Non-critical metrics

**Guarantees**:
- Detached - fire-and-forget, does not block the perspective worker
- Fires once for each event of the batch whose type has a receptor, once per perspective; one dedicated thread announces the batch's events in its order
- Not fired again when a refused write re-runs the batch
- Perspective may complete before this stage finishes

**Hook Location**: Shared perspective runner logic (`PerspectiveRunnerBase` in Whizbang.Core) before event processing loop begins

#### `PrePerspectiveInline`

**Timing**: Before the perspective processes the batch, blocking.

**Use Cases**:
- Pre-processing before perspective updates
- Checkpoint validation
- Event enrichment

**Guarantees**:
- Blocking - perspective processing waits
- Fires once for each event of the batch whose type has a receptor, once per perspective, in the batch's order
- Not fired again when a refused write re-runs the batch
- No events processed yet

**Hook Location**: Shared perspective runner logic (`PerspectiveRunnerBase` in Whizbang.Core) before event processing loop begins

#### `PostPerspectiveDetached`

**Timing**: After perspective data is flushed, before the checkpoint is committed (fire-and-forget, own scope).

**Use Cases**:
- Early non-blocking notification (data committed but checkpoint not yet saved)
- Post-processing metrics
- Event logging, custom indexing

**Guarantees**:
- Detached - fire-and-forget, does not block the perspective worker
- Perspective data writes are flushed
- Checkpoint not yet committed

**Hook Location**: Shared perspective runner logic (`PerspectiveRunnerBase` in Whizbang.Core) after perspective data is flushed, before checkpoint save

**Example**:
```csharp{title="`PostPerspectiveDetached`" description="PostPerspectiveDetached" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lifecycle", "PostPerspectiveDetached"] tests=["ReceptorDiscoveryGeneratorTests.Generator_ReceptorWithFireAt_RegisteredOnlyAtSpecifiedStageAsync", "LifecycleCoordinatorTests.AdvanceTo_SetsCorrectContextProperties_OnReceptorInvocationAsync", "LifecycleStageTests.LifecycleStage_PostPerspectiveDetached_IsDefinedAsync"]}
[FireAt(LifecycleStage.PostPerspectiveDetached)]
public class PerspectiveMetricsReceptor : IReceptor<IEvent> {
    private readonly IMetricsCollector _metrics;

    public ValueTask HandleAsync(IEvent evt, CancellationToken ct = default) {
        _metrics.RecordPerspectiveUpdate(evt.GetType().Name);
        return ValueTask.CompletedTask;
    }
}
```

#### `PostPerspectiveInline` ⭐ **Critical for Testing**

**Timing**: After perspective data AND checkpoint are committed (blocking).

**Use Cases**:
- **Test synchronization** - wait for perspective data to be saved
- Critical derived updates, cross-perspective consistency

**Guarantees**:
- **Blocking** - perspective processing for this unit waits for completion
- Perspective has processed all events in the unit
- **Database writes are committed** - safe to query perspective data
- **Checkpoint is committed** - both data and checkpoint are durable

**Hook Location**: `PerspectiveWorker.cs` - fires after the checkpoint commits (the generated runner tracks processed envelopes so the worker can fire this per processed event)

**Example** (Test Synchronization):
```csharp{title="`PostPerspectiveInline` ⭐ **Critical for Testing**" description="Example (Test Synchronization):" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Lifecycle", "PostPerspectiveInline", "**Critical"] tests=["ReceptorDiscoveryGeneratorTests.Generator_ReceptorWithFireAt_RegisteredOnlyAtSpecifiedStageAsync", "LifecycleStageTests.LifecycleStage_PostPerspectiveInline_IsDefinedAsync"]}
[FireAt(LifecycleStage.PostPerspectiveInline)]
public class PerspectiveCompletionReceptor<TEvent> : IReceptor<TEvent>
    where TEvent : IEvent {

    private readonly TaskCompletionSource<bool> _completion;

    public ValueTask HandleAsync(TEvent evt, CancellationToken ct = default) {
        _completion.SetResult(true);  // Signal test to proceed
        return ValueTask.CompletedTask;
    }
}
```

See [Lifecycle Synchronization](../../operations/testing/lifecycle-synchronization.md) for complete test patterns.

---

### PostAllPerspectives Stages (2 stages)

:::new
PostAllPerspectives stages are new in v1.0.0 and fire **once per event** after **all** perspectives have finished processing it. They sit between PostPerspective (per-perspective) and PostLifecycle (end-of-lifecycle) in the pipeline.
:::

#### `PostAllPerspectivesDetached`

**Timing**: After ALL perspectives have completed processing this event (WhenAll pattern), before PostLifecycle stages. Fire-and-forget, own scope.

**Use Cases**:
- Cross-perspective aggregation that needs all perspective data committed
- Notifications that require all perspectives to be up-to-date
- Derived computations spanning multiple perspectives

**Guarantees**:
- **Fires exactly once per event** — managed by [Lifecycle Coordinator](lifecycle-coordinator.md) via WhenAll
- Detached — does not delay PostLifecycle
- All perspective checkpoints have been saved
- Fires **before** PostLifecycle stages

**Example**:
```csharp{title="`PostAllPerspectivesDetached`" description="Cross-perspective aggregation after all perspectives complete" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Lifecycle", "PostAllPerspectivesDetached"] tests=["ReceptorDiscoveryGeneratorTests.Generator_PublishToReceptors_OmitsFireAtReceptorsAsync", "LifecycleCoordinatorTests.ExpectPerspectiveCompletions_AllSignal_ReturnsTrueAsync", "LifecycleCoordinatorTests.SignalPerspectiveComplete_ExtraUnrelatedSignal_DoesNotPreventCompletionAsync", "LifecycleStageTests.LifecycleStage_PostAllPerspectivesDetached_IsDefinedAsync"]}
[FireAt(LifecycleStage.PostAllPerspectivesDetached)]
public class CrossPerspectiveAggregator : IReceptor<OrderPlacedEvent> {
  private readonly IOrderSummaryService _summaryService;

  public async ValueTask HandleAsync(OrderPlacedEvent evt, CancellationToken ct = default) {
    // Safe to read all perspectives — every perspective has processed this event
    await _summaryService.RebuildSummaryAsync(evt.OrderId, ct);
  }
}
```

#### `PostAllPerspectivesInline`

**Timing**: Same as `PostAllPerspectivesDetached` but **blocking** — the worker waits for completion before proceeding to PostLifecycle.

**Use Cases**:
- Critical cross-perspective consistency checks
- Aggregation that must complete before PostLifecycle fires
- Test synchronization after all perspectives finish

**Guarantees**:
- **Fires exactly once per event** — managed by Lifecycle Coordinator via WhenAll
- **Blocking** — PostLifecycle stages wait for completion
- All perspective checkpoints have been saved

---

### PostLifecycle Stages (2 stages) {#post-lifecycle}

:::new
PostLifecycle stages are the **final stages** in an event's lifecycle, managed by the [Lifecycle Coordinator](lifecycle-coordinator.md).
:::

#### `PostLifecycleDetached`

**Timing**: After ALL processing completes for this event — all perspectives have processed it, or inbox processing is done (for events without perspectives), or local dispatch is complete. Fire-and-forget, own scope.

**Use Cases**:
- Final notifications (SignalR, email, push) — guaranteed to fire exactly once per event
- Cross-perspective aggregation
- Analytics and reporting
- Cleanup operations

**Guarantees**:
- **Fires exactly once per event in each service that handles it**, managed by [Lifecycle Coordinator](lifecycle-coordinator.md)
- **Fires on every local run, whichever call handled it**: `SendAsync`, `SendManyAsync`, `PublishAsync`, `PublishManyAsync`, `LocalInvokeAsync`, `LocalSendManyAsync` and a cascade's local run. Before 1.0 only `LocalInvokeAsync` fired it.
- Detached — does not delay the next batch
- For `Route.Both()` events, fires only after ALL paths complete ([WhenAll pattern](lifecycle-coordinator.md#whenall-pattern))
- Fired by whichever worker is the **last to act** on the event:

| Scenario | Who fires PostLifecycle |
|----------|----------------------|
| Local dispatch | Dispatcher |
| Local dispatch of a stored event a perspective on this service applies | PerspectiveWorker, after the apply (the local run leaves it to the worker, so it fires once) |
| Distributed, no perspectives | TransportConsumer |
| Distributed, with perspectives | PerspectiveWorker |
| `Route.Both()` | Last path to complete (WhenAll) |

**Example**:
```csharp{title="`PostLifecycleDetached`" description="Final notification after all processing completes" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Lifecycle", "PostLifecycleDetached"] tests=["LifecycleCoordinatorTests.WhenAll_BothComplete_FiresPostLifecycleOnceAsync", "LifecycleCoordinatorTests.SignalSegmentComplete_NoWhenAll_FiresPostLifecycleImmediatelyAsync", "LifecycleCoordinatorTests.WhenAll_LocalAlone_DoesNotFirePostLifecycleDetachedAsync", "LifecycleStageTests.LifecycleStage_PostLifecycleDetached_IsDefinedAsync", "PostLifecycleOncePerHandlingServiceComponentTests.EveryLocalRun_FiresPostLifecycleExactlyOnceAsync", "PostLifecycleOncePerHandlingServiceComponentTests.AnEventAPerspectiveHereApplies_LeavesPostLifecycleToThePerspectiveWorkerOnlyWhenStoredAsync"]}
[FireAt(LifecycleStage.PostLifecycleDetached)]
public class OrderNotificationReceptor : IReceptor<OrderPlacedEvent> {
  private readonly INotificationService _notifications;

  public async ValueTask HandleAsync(OrderPlacedEvent evt, CancellationToken ct = default) {
    // Safe to send notification — all perspectives have processed the event
    // This fires exactly once, regardless of how many perspectives exist
    await _notifications.SendAsync($"Order {evt.OrderId} confirmed", ct);
  }
}
```

#### `PostLifecycleInline`

**Timing**: Same as `PostLifecycleDetached` but **blocking** — the worker waits for completion.

**Use Cases**:
- Critical final processing that must complete before the batch ends
- Guaranteed-delivery notifications
- Test synchronization for end-of-lifecycle events

**Guarantees**:
- **Fires exactly once per event** — managed by Lifecycle Coordinator
- **Blocking** — worker waits for all handlers to complete
- Same "last worker to act" semantics as `PostLifecycleDetached`

---

### Destruction Stages (4 stages) {#destruction}

:::updated
Destruction stages hook the destruction of stored events. Two operations destroy events, and both fire the stages around their delete:

- **The ephemeral reap.** The `MaintenanceWorker` reaper fires them around the physical delete of consumed, aged-past-grace ephemeral event bodies, once per maintenance cycle for the whole about-to-reap batch.
- **A period close.** `IStreamPrefixTruncator.TruncateAsync` fires them around the truncate of a stream's detail through the close version, for the events in that range (see [Truncating a Stream's Prefix](../events/event-streams#truncating-a-stream-prefix)).

They reach two kinds of handler:

- **`[FireAt]` receptors** declared at a destruction stage, typed by the event they handle, like any other lifecycle receptor.
- **A registered `IDestructionHook`**, called once with the whole batch (the reap) or the whole stream (a close), which can also Cancel or Defer it.

With neither, the stages are inert and nothing extra is read.
:::

Both operations delete the stored events, so the events that have a destruction-stage receptor are **loaded before the delete**. The Pre stages get them before the delete; the Post stages get the same envelopes after it, when the stored data is already gone. Only events whose type has a destruction-stage receptor are loaded, and with no destruction-stage receptor registered at all, a close does not even list the events in its range.
{verified: DestructionStageReceptorComponentTests.TheReap_RunsThePreStagesBeforeTheDeleteAndThePostStagesAfterItAsync, StreamPrefixTruncatorDestructionStageComponentTests.Truncate_RunsThePreStagesBeforeTheTruncateAndThePostStagesAfterItAsync, StreamPrefixTruncatorDestructionStageComponentTests.AnEventWithNoDestructionReceptor_IsNotLoadedOrHandedToAnyStageAsync, StreamPrefixTruncatorDestructionStageComponentTests.WithNoDestructionReceptorAnywhere_TheRangeIsNeverListedAsync}

The two operations differ only in what a failure does, because they destroy different kinds of data:

| | The ephemeral reap | A period close |
|---|---|---|
| Events offered | The bodies this cycle reaps | Every event of the stream at or below the close version |
| A throwing Pre Inline receptor | Holds the batch for retry, then the `OnDestroyFailure` policy decides | Aborts the close: the exception reaches the caller and nothing is truncated, as with a throwing hook |
| The hook cancels or defers | The batch is held; no stage runs | The close returns `canceled` or `deferred`; no stage runs |
| Post stages run when | The batch was deleted | The truncate returned `truncated`; a `blocked`, `held` or other outcome runs no Post stage |
| A throwing Post Inline receptor | Logged; the reap stands | Logged; the close stands |

{verified: StreamPrefixTruncatorDestructionStageComponentTests.AThrowingPreInlineReceptor_VetoesTheCloseAsync, StreamPrefixTruncatorDestructionStageComponentTests.AHookThatCancels_RunsNoDestructionStageAsync, StreamPrefixTruncatorDestructionStageComponentTests.ACloseThatTruncatesNothing_RunsNoPostStageAsync, StreamPrefixTruncatorDestructionStageComponentTests.AThrowingPostInlineReceptor_IsLoggedAndTheCloseStandsAsync}

```csharp{title="Archiving an ephemeral event before it is reaped" description="A PreDestructionInline receptor runs before the reap deletes the event; a PostDestructionDetached receptor runs after" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Lifecycle", "Destruction", "Ephemeral"] tests=["DestructionStageReceptorComponentTests.TheReap_RunsThePreStagesBeforeTheDeleteAndThePostStagesAfterItAsync", "DestructionStageReceptorComponentTests.AFailingPreInlineReceptor_HoldsTheBatchAndNoPostStageRunsAsync", "DestructionStageReceptorComponentTests.AnEventWithNoDestructionReceptor_IsNotLoadedOrHandedToAnyStageAsync"]}
[FireAt(LifecycleStage.PreDestructionInline)]
public class ArchiveTelemetry : IReceptor<TelemetryRecorded> {
  public async ValueTask HandleAsync(TelemetryRecorded evt, CancellationToken ct = default) {
    // Awaited before the delete: commit the archive copy now, or throw to hold the batch
    await _archive.WriteAsync(evt, ct);
  }
}

[FireAt(LifecycleStage.PostDestructionDetached)]
public class CountReapedTelemetry : IReceptor<TelemetryRecorded> {
  public ValueTask HandleAsync(TelemetryRecorded evt, CancellationToken ct = default) {
    // The stored event is gone; the envelope was loaded before the delete
    _metrics.Reaped.Add(1);
    return ValueTask.CompletedTask;
  }
}
```

#### `PreDestructionDetached`

**Timing**: Just before the batch is deleted or the stream is truncated. Runs in the background, in its own scope.

**Guarantees**: Detached: does not block the reaper or the close. Best for destruction notifications / metrics that need not gate the delete.

#### `PreDestructionInline`

**Timing**: Just before the delete, **awaited on the reaper's or the closer's critical path**, so side effects must durably commit BEFORE the physical delete.

**Use Cases**: Compact / snapshot / archive / crypto-shred. An `IDestructionHook` may return **Cancel** or **Defer** (or a chosen disposition): the whole batch is then held (Cancel = far-future, Defer = until the given instant) and nothing is reaped this cycle, and PostDestruction does not fire.

**Guarantees**: Blocking for this batch or close. A throwing receptor or hook does NOT fail open. In the reap the batch is held with backoff and re-offered up to `MaxDestructionRetries`, after which the `OnDestroyFailure` policy decides (forced delete or keep); no Post stage runs for a held batch. In a period close the close is aborted and the exception reaches the caller; nothing is truncated.

#### `PostDestructionDetached`

**Timing**: After the physical delete or the truncate has committed. Runs in the background, in its own scope.

**Use Cases**: Notify / metrics / cascade.

#### `PostDestructionInline`

**Timing**: After the physical delete, awaited by the reaper or the closer. Rare: most post-destruction work is Detached. A throwing receptor is logged; the delete already committed and stands.

---

### Pipeline Overview

Each worker processes a specific **segment** of the lifecycle. `PostLifecycle` fires at the end of whichever worker is the last to act on the event:

```mermaid{caption="Pipeline overview — each worker (Dispatcher, OutboxDrainWorker, TransportConsumer, PerspectiveWorker) processes one lifecycle segment; PostLifecycle fires at the end of the dispatcher's, the transport consumer's or the perspective worker's segment, whichever is last to act, gated by WhenAll for multi-path events. The outbox drain worker fires only its PreOutbox and PostOutbox stages." tests=["LifecycleCoordinatorTests.WhenAll_BothComplete_FiresPostLifecycleOnceAsync", "LifecycleCoordinatorTests.SignalSegmentComplete_NoWhenAll_FiresPostLifecycleImmediatelyAsync"]}
graph LR
    subgraph DIS["Dispatcher"]
        direction TB
        DIS0["ENTRY: dispatch"]
        DIS1["LocalImmediateInline"]
        DIS2["LocalImmediateDetached (not waited for)"]
        DIS3["PostLifecycleDetached †"]
        DIS4["PostLifecycleInline †"]
        DIS5["EXIT: done / WhenAll"]
        DIS0 --> DIS1 --> DIS2 --> DIS3 --> DIS4 --> DIS5
    end

    subgraph OBW["OutboxDrainWorker"]
        direction TB
        OBW0["ENTRY: load from DB"]
        OBW1["PreOutboxDetached"]
        OBW2["PreOutboxInline"]
        OBW3["PostOutboxDetached"]
        OBW4["PostOutboxInline"]
        OBW5["EXIT: transport"]
        OBW0 --> OBW1 --> OBW2 --> OBW3 --> OBW4 --> OBW5
    end

    subgraph TC["TransportConsumer"]
        direction TB
        TC0["ENTRY: receive"]
        TC1["PreInboxDetached"]
        TC2["PreInboxInline"]
        TC3["PostInboxDetached"]
        TC4["PostInboxInline"]
        TC5["PostLifecycleDetached *"]
        TC6["PostLifecycleInline *"]
        TC7["EXIT: done / WhenAll"]
        TC0 --> TC1 --> TC2 --> TC3 --> TC4 --> TC5 --> TC6 --> TC7
    end

    subgraph PW["PerspectiveWorker"]
        direction TB
        PW0["ENTRY: load from DB"]
        PW1["PrePerspectiveDetached"]
        PW2["PrePerspectiveInline"]
        PW3["PostPerspectiveDetached"]
        PW4["PostPerspectiveInline"]
        PW5["PostAllPerspectivesDetached"]
        PW6["PostAllPerspectivesInline"]
        PW7["PostLifecycleDetached **"]
        PW8["PostLifecycleInline **"]
        PW9["EXIT: done / WhenAll"]
        PW0 --> PW1 --> PW2 --> PW3 --> PW4 --> PW5 --> PW6 --> PW7 --> PW8 --> PW9
    end

    DIS ~~~ OBW
    OBW ~~~ TC
    TC ~~~ PW
```

- `†` fires if this is the only processing path (Route.Local), OR via WhenAll
- `*` fires for events WITHOUT perspectives, OR via WhenAll
- `**` fires AFTER ALL perspectives complete (PostAllPerspectives → PostLifecycle), OR via WhenAll

See [Lifecycle Coordinator](lifecycle-coordinator.md) for details on entry/exit points, WhenAll, and tracking.

---

## Lifecycle Stage Timing Diagram

```mermaid{caption="Lifecycle stage timing — the ordered sequence of Inline stages a message passes through across the Dispatch, Distribute, Outbox, Inbox, Perspective, PostAllPerspectives, and PostLifecycle phases."}
sequenceDiagram
    participant Caller
    participant Receptor
    participant UOW as Unit of Work
    participant Coordinator as Work Coordinator
    participant Worker
    participant Perspective

    Note over Caller,Perspective: Dispatch Phase
    Caller->>Receptor: SendAsync(command)
    Receptor-->>Receptor: HandleAsync()
    Note right of Receptor: ImmediateDetached fires here
    Receptor->>UOW: SaveChangesAsync()

    Note over UOW,Coordinator: Distribute Phase
    Note right of UOW: PreDistributeInline
    UOW->>Coordinator: StoreOutboxMessagesAsync() / StoreInboxMessagesAsync()
    Note right of UOW: PostDistributeInline

    Note over Worker,Perspective: Outbox Phase
    Note right of Worker: PreOutboxInline
    Worker->>Transport: Publish()
    Note right of Worker: PostOutboxInline

    Note over Worker,Perspective: Inbox Phase
    Transport->>Worker: Receive()
    Note right of Worker: PreInboxInline
    Worker->>Receptor: HandleAsync()
    Note right of Worker: PostInboxInline

    Note over Worker,Perspective: Perspective Phase
    Note right of Worker: PrePerspectiveInline
    Worker->>Perspective: RunAsync()
    Perspective-->>Perspective: Apply events
    Note right of Worker: PostPerspectiveInline ⭐

    Note over Worker,Perspective: PostAllPerspectives Phase
    Note right of Worker: PostAllPerspectivesDetached (after ALL perspectives complete)
    Note right of Worker: PostAllPerspectivesInline

    Note over Worker,Perspective: PostLifecycle Phase
    Note right of Worker: PostLifecycleDetached (final stage)
    Note right of Worker: PostLifecycleInline
    Worker->>Coordinator: ReportCompletionAsync()
```

---

## Detached vs Inline Stages

Most lifecycle stages come in pairs:

| Stage Type | Who waits | Scope | An exception | Ordered before the next stage |
|------------|-----------|-------|--------------|-------------------------------|
| `*Inline` | The caller or worker that fires it | Same scope and unit of work | Fails that unit | ✅ Yes |
| `*Detached` | Nobody | Its own | Is logged or reported, never fails the message | ❌ No |

The full definitions are in [Stage Semantics](#stage-semantics).

**Guidelines**:
- **Use Inline** for: Test synchronization, validation, critical operations
- **Use Detached** for: Logging, metrics, observability

---

## What a Detached Stage Runs On {#detached-stages-run-until-the-host-stops}

A detached stage outlives the dispatch that starts it, so it never runs on that dispatch's cancellation token. The
token a detached receptor is handed is canceled only when the host's stop has run out the
[grace period](#detached-stages-at-host-stop), and with no host it is `CancellationToken.None`: the stage never stops. That holds on every path that starts one: a local dispatch, the inbox and outbox workers, the perspective
worker with or without a lifecycle coordinator, and a transport consumer.

| What ends with the dispatch | Ends a detached stage it started? |
|---|---|
| The lease a worker holds on a row, canceled when the dispatch returns | No |
| The token a caller passed to `LocalInvokeAsync` or `SendAsync` (`DispatchOptions.CancellationToken`), canceled when its request ends | No |
| The token of the batch or the message handling that started the stage | No |
| The host stopping | Yes, once the [grace period](#detached-stages-at-host-stop) has run out |

A detached stage the host's stop ends did not finish, and it is logged at Information level, never routed as a
failure of the message: `Detached lifecycle stage {Stage} for message {MessageId} did not finish: the host is stopping`.

### Detached stages at host stop {#detached-stages-at-host-stop}

A stopping host does not cut a detached stage short as the stop begins. The stop starts a grace period,
`Whizbang:DetachedStages:ShutdownGracePeriod` (10 seconds by default, [configuration](../../operations/configuration/configuration-reference#detached-stages)),
and the owners of detached work wait for the stages still running while it lasts. A stage that finishes inside it
finishes normally; one still running when it ends has its token canceled, and the cancellation is logged with the
stage and the message. With nothing in flight the stop does not wait at all.

| Owner | Its detached work | Waited for by |
|---|---|---|
| Lifecycle tracking (local dispatch, the perspective worker, transport receipt) | Every `*Detached` stage it advances to | The host's `DetachedLifecycleWork`, drained by the stop-time flush |
| Inbox dispatch, outbox drain, perspective, Service Bus and transport consumer workers | The detached stages each starts directly | The worker's own `StopAsync` |
| Destruction stages | `PreDestructionDetached`, `PostDestructionDetached` | The host's `DetachedLifecycleWork` |
| The perspective runner | The `PrePerspectiveDetached` and `PostPerspectiveDetached` stages an apply starts | The apply, at its end, and the host's `DetachedLifecycleWork` |
| Tag handling | Tag handlers, which outlive the stage that starts them | The host's `DetachedLifecycleWork` |

Every one of them is registered by `TryAddWhizbangDefaults`, which `AddWhizbang` and every standalone registration
call, so no host has anything to opt into. The grace period runs inside the host's own shutdown timeout
(`HostOptions.ShutdownTimeout`), which still bounds the whole stop: keep the grace period below it.

{verified: TrackedDetachedStageHostStopTests.AStageInFlightAtStop_ThatEndsInsideTheGrace_IsWaitedForAndFinishesAsync, TrackedDetachedStageHostStopTests.AStageThatOutlastsTheGrace_IsCanceledAndLoggedAsync, TrackedDetachedStageHostStopTests.NothingInFlight_TheStopReturnsWithoutWaitingOnTheGraceAsync, TrackedDetachedStageHostStopTests.WithNoGraceConfigured_TheDefaultIsTenSecondsAsync, DetachedStageTokenTests.Inbox_ADetachedStageInFlightAtStop_RunsOutTheGraceThenIsCanceledAndLoggedAsync, DetachedStageTokenTests.OutboxDrain_ADetachedStageInFlightAtStop_RunsOutTheGraceThenIsCanceledAndLoggedAsync, PerspectiveWorkerDeepPathChannelTests.Worker_WithoutACoordinator_ADetachedPrePerspectiveStageInFlightAtStop_RunsOutTheGraceThenIsLoggedAsync, ServiceBusConsumerWorkerCommandRefusalTests.Stages_ADetachedStageInFlightAtStop_RunsOutTheGraceThenIsLoggedAsync, DetachedStageCanceledByItsReceptorTests.PerspectiveWorker_AStaticDetachedStageInFlightAtStop_RunsOutTheGraceThenIsLoggedAsync, DetachedStageCanceledByItsReceptorTests.TransportConsumer_AStaticDetachedStageInFlightAtStop_RunsOutTheGraceThenIsLoggedAsync, DetachedStageCanceledByItsReceptorTests.ServiceBusConsumer_AStaticDetachedStageInFlightAtStop_RunsOutTheGraceThenIsLoggedAsync, DetachedStageCanceledByItsReceptorTests.DestructionStage_ADetachedStageInFlightAtStop_RunsOutTheGraceThenIsLoggedAsync, DetachedStageCanceledByItsReceptorTests.TagHandling_ATagHandlerInFlightAtStop_RunsOutTheGraceThenIsLoggedAsync}

:::updated
The stages lifecycle tracking starts were not waited for at all, and every detached stage ended the moment the stop
began, so a `PostLifecycle` or `PostAllPerspectives` detached receptor could stop partway through on every rolling
deploy ([#2683](https://github.com/whizbang-lib/whizbang/issues/2683)).
:::

**The stages a perspective apply starts.** An apply starts its `PrePerspectiveDetached` and `PostPerspectiveDetached`
stages in the background and waits for them before it completes. An apply that fails or is canceled can end before its
stage does. A stopping host still waits for that stage, within the same grace period.

- The stages run on the host's detached-stage token, not on the apply's lease. A lease that ends stops the apply's wait,
  not the stage.
- A stage that fails is logged at Error with its stage, perspective and stream. If its apply is still waiting for it,
  the apply fails too.
- A stage the host's stop ends is logged at Information, and one its own receptor cancels at Warning.

{verified: EndedApplyDetachedStageHostStopTests.AnApplyThatFails_LeavesItsDetachedStage_ToTheHostsStopAsync, EndedApplyDetachedStageHostStopTests.AnApplyTheStopCancels_LeavesItsDetachedStage_ToTheHostsStopAsync, RunnerBaseDetachedStageTests.AStage_NeverRunsOnItsApplysTokenAsync, RunnerBaseDetachedStageTests.AStageThatFails_AfterItsApplyFailed_IsLogged_AndTheApplysExceptionStandsAsync, RunnerBaseDetachedStageTests.AStageThatFails_WhileItsApplyWaitsForIt_StillFailsTheApplyAsync, RunnerBaseDetachedStageTests.AStageTheHostsStopEnds_IsLoggedAsNotFinished_NotAsAFailureAsync, RunnerBaseDetachedStageTests.AStageItsReceptorCancels_IsLoggedAtWarning_WithItsExceptionAsync}

**The terminal stages of a perspective batch.** `PostAllPerspectives` and `PostLifecycle` run in the background after a
batch is applied, so the next batch is applied without waiting for their receptors. A stopping host waits for those of
every batch, and of the [write-behind](../perspectives/write-modes#write-behind) flush the stop itself makes, for as long
as its shutdown timeout (`HostOptions.ShutdownTimeout`) allows. The stop also cancels the token a batch's inline stages run
on, so a receptor that watches it ends early.
{verified: PerspectiveWorkerDrainModeLifecycleTests.Stop_WaitsForTheTerminalStagesOfEveryBatch_NotOnlyTheLastStartedAsync, PerspectiveWorkerDrainModeLifecycleTests.Stop_WaitsForTerminalStagesStartedOutsideTheConsumerLoopsAsync, PerspectiveWorkerDrainModeLifecycleTests.Stop_WithATerminalStageThatOutlastsTheShutdownLimit_EndsAtTheLimitAsync}

**What becomes of an event whose stages were cut short.** Its completion marker is written only after
`PostLifecycleInline`, so it has none, and the next start of an instance that hosts the perspectives replays its
`PostAllPerspectives` and `PostLifecycle` stages from the first one: a receptor that had already run runs again. The
replay looks back 30 minutes from the start, by when the event was stored, and replays at most 2,000 events per start,
oldest first. An event stored earlier than that is not replayed, and its cut stages are lost. A detached stage or a tag
handler cut short after its grace period is not replayed either once the event's inline stages finished: the marker does
not wait for it. The log names the stage and the message.
{verified: PerspectiveWorkerStartupAndMaintenanceTests.Startup_OrphanedLifecycles_ReplaysTerminalStagesAndRecordsCompletionAsync, EFCoreWorkCoordinatorLifecycleAndJanitorTests.GetOrphanedLifecycleEventsAsync_AllPerspectivesCaughtUpNoCompletionMarker_ReturnsEventAsync, EFCoreWorkCoordinatorLifecycleAndJanitorTests.GetOrphanedLifecycleEventsAsync_CompletionMarkerExists_ReturnsEmptyAsync}

A detached receptor that throws `OperationCanceledException` itself (its own timeout, say) did not finish either. That is
logged at Warning with the stage and the message id (`... was canceled by its receptor before it finished`), and a tag
handler that is canceled after its stage returned is logged at Information with the message type and the stage.
{verified: DetachedStageCanceledByItsReceptorTests.PerspectiveWorker_ADetachedStageItsReceptorCanceled_IsLoggedAsync, DetachedStageCanceledByItsReceptorTests.TransportConsumer_ADetachedStageItsReceptorCanceled_IsLoggedAsync, DetachedStageCanceledByItsReceptorTests.ServiceBusConsumer_ADetachedStageItsReceptorCanceled_IsLoggedAsync, DetachedStageCanceledByItsReceptorTests.DestructionStage_ADetachedStageItsReceptorCanceled_IsLoggedAsync, DetachedStageCanceledByItsReceptorTests.TagHandling_ATagHandlerCanceledAfterTheStageReturned_IsLoggedAsync}

{verified: DetachedStageTokenTests.Tracking_ADetachedStageWhoseCallersTokenIsCanceledAfterItStarted_RunsUncanceledAsync, DetachedStageTokenTests.Tracking_ADetachedStageStartedWithAnAlreadyCanceledCallersToken_StillRunsAsync, DetachedStageTokenTests.Tracking_UnderAHost_ADetachedStageRunsUntilTheHostStopsAsync, DetachedStageTokenTests.Tracking_ADetachedStageTheHostsStopEnds_IsLoggedAsync, DetachedStageTokenTests.Inbox_ADispatchWithoutAStoppingToken_RunsADetachedStageThatStartsAfterTheDispatchReturnedAsync, DetachedStageTokenTests.Inbox_ADetachedStageGivenNoDetachedToken_NeverRunsOnTheDispatchsTokenAsync, DetachedStageTokenTests.Inbox_ADetachedStageTheWorkersStopEnds_IsLoggedAndIsNoFailureAsync, DetachedStageTokenTests.OutboxDrain_ADetachedStageWhoseCallersTokenIsCanceledAfterItStarted_RunsUncanceledAsync, LocalDetachedStageTokenComponentTests.LocalInvoke_ACallersTokenCanceledAfterTheCallReturned_LeavesTheDetachedStageRunningAsync, PerspectiveWorkerDrainModeLifecycleTests.FirePostLifecycle_ABatchTokenCanceledAfterTheDetachedStageStarted_LeavesTheStageRunningAsync, PerspectiveWorkerDeepPathChannelTests.Worker_WithoutACoordinator_ADetachedPrePerspectiveStageNeverRunsOnTheBatchsTokenAsync, ServiceBusConsumerWorkerCommandRefusalTests.Stages_AHandlingTokenCanceledAfterTheDetachedStageStarted_LeavesTheStageRunningAsync}

:::updated
A detached stage used to run on the token of whatever started it. The inbox worker read a default stopping token as
"none given" and used the dispatch's lease instead, and the lifecycle coordinator's detached stages ran on the
caller's token, including the outbox publish lease and a local caller's request token. A stage that went on after that
token was canceled was ended as if the host were stopping: the receptor never ran, and nothing was recorded or logged.
A receptor's own cancellation of a detached stage was taken for a shutdown and swallowed the same way
([#2661](https://github.com/whizbang-lib/whizbang/issues/2661)).
:::

---

## Detached Work When the Host Stops {#host-stop}

Nothing in the message pipeline waits for a detached stage, but the host does. A detached receptor resolves its services from a scope of the host's service provider, so one still running when the host disposes that provider would fail with `ObjectDisposedException`, or lose the work or failure record it was writing. A stopping host therefore waits for every detached invocation the framework started before it disposes the provider.

### What the host waits for

The framework records its background work in `DetachedLifecycleWork`, one instance per container, registered by `TryAddWhizbangDefaults()`. `AddWhizbang()` calls it, and so does every extension that can be composed on its own, so a host without the worker pipeline waits too. The same call registers the stop-time flush, `BatchStrategyShutdownFlush`, as an `IHostedService`.

| Started by | Background work | Recorded in |
|---|---|---|
| A work coordinator strategy's flush (Immediate, Scoped, Interval and Batch) | `PreDistributeDetached`, `DistributeDetached`, `PostDistributeDetached` | The host's `DetachedLifecycleWork` |
| The dispatcher, after a local handler | `LocalImmediateDetached`, `ImmediateDetached` | The host's `DetachedLifecycleWork` |
| The receptor invoker | Message tag handlers started at a stage | The host's `DetachedLifecycleWork` |
| The ephemeral reap and a period close | `PreDestructionDetached`, `PostDestructionDetached` | The host's `DetachedLifecycleWork` |
| The Interval and Batch strategies | Their timer, batch-size and debounce flushes, and what is still queued | Registered as producers on the host's `DetachedLifecycleWork` |
| The inbox dispatch, outbox drain, perspective, Service Bus consumer and transport consumer workers | The detached stages each starts (the transport consumer: its active body cleanups) | The worker's own record, waited for by its `StopAsync` |
| The sliding-window batchers, the per-stream serializer and the transport batch collector | Idle sweeps and in-flight flushes | The component's own record, waited for by its stop or disposal |

{verified: DetachedStagesShutdownTests.AStrategyFlush_DetachedStageInFlight_HostStopWaitsForItAsync, DetachedStagesShutdownTests.ADispatch_ImmediateDetachedInFlight_HostStopWaitsForItAsync, DetachedStagesShutdownTests.ATagHandler_InFlight_HostStopWaitsForItAsync, DetachedStagesShutdownTests.ADestructionStage_DetachedInFlight_HostStopWaitsForItAsync, DispatchWorkerShutdownTests.AnInboxDetachedStage_InFlight_HostStopWaitsForItAsync, DispatchWorkerShutdownTests.AnInboxImmediateDetachedStage_InFlight_HostStopWaitsForItAsync, DispatchWorkerShutdownTests.AnOutboxDetachedStage_InFlight_HostStopWaitsForItAsync, BatcherShutdownTests.AnOutboxIdleSweep_EvictingAStreamMidFlush_HostStopWaitsForTheFlushAsync, BatcherShutdownTests.ATransportBatchCollectorFlush_InFlight_DisposalWaitsForItAsync}

A container that never ran `TryAddWhizbangDefaults()` has no host record. The dispatcher and the destruction stages still start their detached stages there; nothing waits for them.
{verified: DetachedStagesShutdownTests.ADestructionStage_WithoutTheHostsRecord_StillRunsAsync}

### The order of a stop

```mermaid{caption="Host stop: each worker waits for its own detached stages in its StopAsync; once every hosted service has stopped, the stop-time flush flushes the batchers, stops the Interval and Batch strategies, and waits for the remaining detached work before the host disposes the service provider." tests=["DispatchWorkerShutdownTests.AnInboxDetachedStage_InFlight_HostStopWaitsForItAsync", "BatchStrategyShutdownFlushTests.OnceTheHostHasStopped_BothBatchersAreFlushed_InboxFirstAsync", "StrategyFlushShutdownTests.AnIntervalTimerFlush_InFlight_HostStopWaitsAndStoresWhatWasQueuedAfterItAsync", "BatchStrategyShutdownFlushTests.DetachedLifecycleWorkStillRunning_IsWaitedFor_BeforeTheHostFinishesStoppingAsync"]}
sequenceDiagram
    participant Host
    participant Workers as Hosted workers
    participant Flush as BatchStrategyShutdownFlush
    participant Work as DetachedLifecycleWork
    Host->>Workers: StopAsync (reverse registration order)
    Workers->>Workers: stop the loop, then wait for their own detached stages
    Host->>Flush: StoppedAsync
    Flush->>Flush: flush the inbox batcher, then the outbox batcher
    Flush->>Work: StopProducersAsync
    Work->>Work: Interval and Batch strategies stop their timers, wait for running flushes, flush what is queued
    Flush->>Work: DrainAsync
    Work-->>Flush: every recorded invocation has finished
    Host->>Host: dispose the service provider
```

1. **Each worker stops itself.** The host stops hosted services in the reverse of their registration order. A worker stops its loop and then waits for the detached stages it started, so they finish, and report a failure, before the failure flush registered ahead of it stops.
2. **The batchers flush.** Once every hosted service has stopped, `BatchStrategyShutdownFlush` flushes the inbox batcher and then the outbox batcher. A failed flush is logged and does not keep the other from flushing.
3. **The strategies stop.** The Interval and Batch strategies stop their timers, wait for the timer, batch-size or debounce flush still running, and flush everything queued, including what was queued after a running flush took its snapshot. This last flush stores the messages durably and, like the flush at disposal, does not run the Distribute stages: they would start after the wait below began.
4. **The detached work drains.** The stop-time flush waits for every invocation recorded so far, including any started while it waits, and logs `Waiting for {Count} detached lifecycle invocation(s) to finish before the service provider is disposed` at Information level when there are any.
5. **The host disposes the service provider.**

{verified: BatchStrategyShutdownFlushTests.OnceTheHostHasStopped_BothBatchersAreFlushed_InboxFirstAsync, BatchStrategyShutdownFlushTests.AFailedInboxFlush_IsLogged_AndTheOutboxIsStillFlushedAsync, StrategyFlushShutdownTests.ABatchSizeFlush_InFlight_HostStopWaitsAndStoresWhatWasQueuedAfterItAsync, StrategyFlushShutdownTests.ADebounceFlush_InFlight_HostStopWaitsAndStoresWhatWasQueuedAfterItAsync, BatchStrategyShutdownFlushTests.DetachedLifecycleWorkStillRunning_IsWaitedFor_BeforeTheHostFinishesStoppingAsync}

### How long a stop can take

A stop now lasts as long as the slowest detached receptor or tag handler still running, within the host's shutdown timeout (`HostOptions.ShutdownTimeout`). Every wait above runs under that deadline. When it passes, the host stops waiting and disposes the provider, and an invocation still running then can still fail against it. Keep detached receptors short. If one legitimately takes longer, raise the shutdown timeout, and keep your orchestrator's grace period (Kubernetes `terminationGracePeriodSeconds`, for example) longer than it.
{verified: DetachedLifecycleWorkTests.ACanceledDrain_StopsWaiting_AndLeavesTheWorkTrackedAsync, BatchStrategyShutdownFlushTests.ACanceledFlush_IsNotSwallowedAsync}

:::updated
Before this change only the outbox batcher's detached stages were waited for, and only a host running the worker pipeline registered that wait. The strategies' Distribute stages, the dispatcher's `ImmediateDetached`, tag handlers, the destruction stages and the workers' own detached stages all ran on after the provider was disposed. The Interval and Batch strategies' timer flushes were not awaited either, and their disposal returned at once while a flush was running, dropping what had been queued after its snapshot ([#1721](https://github.com/whizbang-lib/whizbang/issues/1721)).
:::

### `DetachedLifecycleWork` {#detached-lifecycle-work}

A component that starts background work the host must outlive can record it in the host's instance, resolved from the container.

| Member | What it does |
|---|---|
| `Track(Task)` | Records a background invocation until it finishes |
| `InFlightCount` | The number of recorded invocations not yet finished |
| `DrainAsync(CancellationToken)` | Completes once every recorded invocation has finished, including any recorded while it waits. An invocation's own failure or cancellation is not raised here. Canceling stops the wait and leaves the work running and recorded. |
| `Waiting` | Raised once per drain, with the number still running, when the drain starts waiting |
| `RegisterProducer(Func<CancellationToken, Task>)` | Registers something that starts more background work on its own, such as a timer, to be stopped before the drain. The callback must stop the producer and flush what it holds. Disposing the returned registration removes it. |
| `StopProducersAsync(CancellationToken)` | Stops every registered producer, one after the other. Each is stopped even when an earlier one fails; the failures are raised together as an `AggregateException` once all have been stopped. A cancellation ends the stop at once. |

{verified: DetachedLifecycleWorkTests.Drain_WaitsForEveryTrackedInvocation_AndForgetsThemOnceFinishedAsync, DetachedLifecycleWorkTests.WorkTrackedWhileDraining_IsWaitedFor_TooAsync, DetachedLifecycleWorkTests.AnInvocationThatFailedOrWasCanceled_DoesNotFailTheDrainAsync, DetachedLifecycleWorkTests.ADrain_AnnouncesOnceThatItIsWaiting_WithHowManyAreInFlightAsync, DetachedLifecycleWorkTests.StopProducers_StopsEachRegisteredProducer_WithTheHostsTokenAsync, DetachedLifecycleWorkTests.AProducerThatUnregistered_IsNotStoppedAsync, DetachedLifecycleWorkTests.AProducerThatFailsToStop_DoesNotKeepTheOthersFromStopping_AndIsRaisedAsync, DetachedLifecycleWorkTests.AProducerCanceledByTheDeadline_EndsTheStop_WithTheCancellationAsync, DetachedLifecycleWorkTests.RegisterProducer_WithoutAStop_IsRefusedAsync}

```csharp{title="Recording a component's background work with the host" description="A timer-driven exporter records each export it starts and registers its own stop, so a stopping host stops the timer, flushes, and waits for the exports before disposing the service provider." category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Lifecycle", "Shutdown", "DetachedLifecycleWork"] tests=["DetachedLifecycleWorkTests.StopProducers_StopsEachRegisteredProducer_WithTheHostsTokenAsync", "DetachedLifecycleWorkTests.AProducerThatUnregistered_IsNotStoppedAsync", "DetachedLifecycleWorkTests.Drain_WaitsForEveryTrackedInvocation_AndForgetsThemOnceFinishedAsync"]}
public sealed class MetricsExporter : IAsyncDisposable {
  private readonly DetachedLifecycleWork _work;
  private readonly IDisposable _registration;
  private readonly Timer _timer;

  public MetricsExporter(DetachedLifecycleWork work) {
    _work = work;
    _timer = new Timer(_ => _work.Track(ExportAsync()), null, 1000, 1000);
    // The host calls this while it stops, before it waits for the tracked exports
    _registration = work.RegisterProducer(StopAndFlushAsync);
  }

  private async Task StopAndFlushAsync(CancellationToken ct) {
    await _timer.DisposeAsync();
    await ExportAsync();
  }

  public async ValueTask DisposeAsync() {
    // Disposed on its own: the host must not stop it again
    _registration.Dispose();
    await StopAndFlushAsync(CancellationToken.None);
  }

  private Task ExportAsync() => Task.CompletedTask; // export what has been collected
}
```

A component that owns its own stop, such as a hosted worker, can instead hold a private `DetachedLifecycleWork`, track its own work there, and drain it from its `StopAsync`, which is what the framework's workers do.

---

## Registering Lifecycle Receptors

### Compile-Time (Production)

Use `[FireAt]` attribute for compile-time registration:

```csharp{title="Compile-Time (Production)" description="Use [FireAt] attribute for compile-time registration:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Lifecycle", "Compile-Time", "Production"] tests=["ReceptorDiscoveryGeneratorTests.Generator_ReceptorWithFireAt_RegisteredOnlyAtSpecifiedStageAsync", "ReceptorDiscoveryGeneratorTests.Generator_WithReceptor_GeneratesReceptorRegistryAsync", "ReceptorDiscoveryGeneratorTests.Generator_GeneratesDispatcherRegistrationsAsync", "LifecycleStageTests.LifecycleStage_PostPerspectiveDetached_IsDefinedAsync"]}
[FireAt(LifecycleStage.PostPerspectiveDetached)]
public class MyMetricsReceptor : IReceptor<ProductCreatedEvent> {
    public ValueTask HandleAsync(ProductCreatedEvent evt, CancellationToken ct = default) {
        // Track metrics
        return ValueTask.CompletedTask;
    }
}
```

Source generators discover and wire these automatically.

### Runtime (Testing)

Use `IReceptorRegistry` for dynamic registration:

```csharp{title="Runtime (Testing)" description="Use IReceptorRegistry for dynamic registration:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Lifecycle", "Runtime", "Testing"] unverified="runtime IReceptorRegistry.Register/Unregister test-registration pattern — not exercised by any test class in this page's coverage map"}
var registry = host.Services.GetRequiredService<IReceptorRegistry>();
var receptor = new PerspectiveCompletionReceptor<ProductCreatedEvent>(completionSource);

registry.Register<ProductCreatedEvent>(receptor, LifecycleStage.PostPerspectiveInline);
try {
    // Dispatch command
    await dispatcher.SendAsync(command);

    // Wait for completion
    await completionSource.Task;
} finally {
    registry.Unregister<ProductCreatedEvent>(receptor, LifecycleStage.PostPerspectiveInline);
}
```

See [Lifecycle Receptors](../receptors/lifecycle-receptors.md) for API details.

---

## Performance Considerations

**Lifecycle receptors execute synchronously in the message processing path**. Keep them fast:

✅ **Good Practices**:
- Quick in-memory operations
- Async logging (non-blocking)
- Metrics collection
- Test signaling

❌ **Avoid**:
- Database queries
- HTTP calls
- Heavy computation
- Blocking operations (in Detached stages)

**Exception Handling**:
- Lifecycle receptor errors are logged but don't fail message processing
- Checkpoint progress continues even if lifecycle receptors fail
- Critical operations should use Inline stages to detect failures

---

## Hook Locations in Source Code

| Stage | File | Method/Location |
|-------|------|-----------------|
| `ImmediateDetached` | `Dispatcher.cs` | After business receptor completes |
| `PreDistribute*` / `DistributeDetached` / `PostDistribute*` | `WorkCoordinatorFlushHelper.cs` | Around the flush's outbox and inbox store calls |
| `PreOutbox*` / `PostOutbox*` | `OutboxDrainWorker.cs` | Around transport publish |
| `PreInbox*` / `PostInbox*` | `InboxDispatchWorker.cs` | Around receptor dispatch (`PostInbox` fires after event storage) |
| `PrePerspective*` | `PerspectiveRunnerBase.cs` (Whizbang.Core) | Before event processing loop (once for each event of the batch) |
| `PostPerspectiveDetached` | `PerspectiveRunnerBase.cs` (Whizbang.Core) | After perspective data flush, before checkpoint save |
| `PostPerspectiveInline` | `PerspectiveWorker.cs` | After checkpoint commit (data + checkpoint durable) |
| `PostAllPerspectives*` | `PerspectiveWorker.cs` | After ALL perspectives complete (WhenAll) — managed by [Lifecycle Coordinator](lifecycle-coordinator.md) |
| `PostLifecycle*` | `PerspectiveWorker.cs`, `TransportConsumerWorker.cs`, `Dispatcher.cs` | After all processing completes — managed by [Lifecycle Coordinator](lifecycle-coordinator.md) |
| `PreDestruction*` / `PostDestruction*` | `MaintenanceWorker.cs`, `StreamPrefixTruncator.cs` | Around the ephemeral reap (batched once per cycle) and around a period close's truncate, for `[FireAt]` receptors and a registered `IDestructionHook` |

---

## Related Topics

- [Lifecycle Coordinator](lifecycle-coordinator.md) - Centralized stage management, WhenAll pattern, tracking
- [Lifecycle Receptors API](../receptors/lifecycle-receptors.md) - Using `[FireAt]` and `ILifecycleContext`
- [Testing: Lifecycle Synchronization](../../operations/testing/lifecycle-synchronization.md) - Test patterns with lifecycle hooks
- [PerspectiveWorker](../../operations/workers/perspective-worker.md) - Perspective processing worker
- [Work Coordination](../../messaging/work-coordination.md) - Distributed work coordination

---

## Summary

- **28 lifecycle stages** across 9 phases (Immediate, LocalImmediate, Distribute, Outbox, Inbox, Perspective, PostAllPerspectives, PostLifecycle, Destruction) plus 1 special value (`AfterReceptorCompletion`)
- **Two paths, one dispatch can take both**: local (this service handles it in-process) and distributed (its outbox copy); the [dispatch policy](../dispatcher/dispatch-policy.md) decides
- **Default stages** for receptors without `[FireAt]`:
  - **Local path**: `LocalImmediateInline`
  - **Distributed path**: registered at `PostInboxDetached` (receiver) and run inline with `PostInboxInline`, before the inbox row is completed; source-service filtering prevents double-fire
- **PostLifecycle** fires exactly once per event at the end of whichever worker is last to act
- **Lifecycle Coordinator** guarantees each stage fires once per event — no duplicate firings
- **Tags fire at ALL stages** as lifecycle observers
- **Inline stages** block next step - use for critical operations
- **Detached stages** are fire-and-forget in their own scope - use for metrics and logging; a stopping host still [waits for them](#host-stop) before it disposes the service provider
- **`PostPerspectiveInline`** is critical for test synchronization
- **Compile-time registration** via `[FireAt]` attribute
- **Runtime registration** via `IReceptorRegistry.Register<TMessage>()` for tests
- **Zero reflection** - fully AOT-compatible via `IReceptorInvoker` and `IReceptorRegistry`
- **Performance** - keep lifecycle receptors fast and lightweight

### For Contributors

Looking to understand the internal message flow? See:
- [Message Lifecycle & Architecture](../../extending/internals/message-lifecycle.md) — Complete internal view of how messages flow through Dispatcher, Outbox, Inbox, and Perspectives

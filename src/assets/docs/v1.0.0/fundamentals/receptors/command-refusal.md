---
title: Command Refusal
pageType: concept
verifiedAgainstCommit: 67f81f2560ae52ec8c17cdf3b0eb40a2b55a495b
verifiedDate: 2026-11-29
version: 1.0.0
category: Core Concepts
order: 12
description: >-
  A receptor refuses a command by throwing CommandRefusedException. The command
  completes without a retry or a dead letter, what the receptor queued is
  dropped, and a refusal event tells the sender.
tags: >-
  receptors, refusal, CommandRefusedException, CommandRefused, IRefusal,
  validation, business rule, retry, dead letter, inbox, optimistic UI
codeReferences:
  - src/Whizbang.Core/CommandRefusedException.cs
  - src/Whizbang.Core/CommandRefused.cs
  - src/Whizbang.Core/IRefusal.cs
  - src/Whizbang.Core/Messaging/CommandRefusal.cs
  - src/Whizbang.Core/Messaging/ReceptorInvoker.cs
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/Workers/ServiceBusConsumerWorker.cs
  - src/Whizbang.Core/Perspectives/Sync/PerspectiveSyncAwaiter.cs
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CommandRefusalTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/ReceptorInvokerRefusalTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDispatchWorkerCommandRefusalTests.cs
  - tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/DispatcherCommandRefusalTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ServiceBusConsumerWorkerCommandRefusalTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/Sync/PerspectiveSyncAwaiterHeldWritesTests.cs
---

# Command Refusal

A receptor sometimes has to say no: the item is out of stock, the seat is taken, the order is already shipped. That
is not a failure. Retrying it changes nothing, and a dead letter would fill the review queue with valid business
outcomes while the sender never hears why.

A receptor refuses by throwing `CommandRefusedException`:

```csharp{title="Refusing a command" description="Throw CommandRefusedException with a code and a reason" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Receptors", "Refusal"] testFile="tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/ReceptorInvokerRefusalTests.cs" testMethod="InvokeAsync_ReceptorRefuses_DoesNotThrowAndSendsTheDefaultRefusalAsync"}
public class ReserveStockReceptor(IInventory inventory) : IReceptor<ReserveStock, StockReserved> {
  public async ValueTask<StockReserved> HandleAsync(ReserveStock command, CancellationToken ct = default) {
    if (!await inventory.HasAsync(command.Sku, command.Quantity, ct)) {
      throw new CommandRefusedException("out-of-stock", $"Only {await inventory.CountAsync(command.Sku, ct)} left");
    }
    return new StockReserved(command.OrderId, command.Sku, command.Quantity);
  }
}
```

The exception may come from anywhere the receptor calls, however deep. The framework still recognizes it when it is
wrapped as an inner exception or inside an `AggregateException`.

## What happens on a refusal

```mermaid{caption="A refused command completes without a retry or a dead letter, drops what its receptor queued, and the sender gets a refusal event." tests=["InboxDispatchWorkerCommandRefusalTests.Dispatch_PreInboxReceptorRefuses_RefusalRidesTheCompletionAndThePostInboxHandlerNeverRunsAsync", "InboxDispatchWorkerCommandRefusalTests.Dispatch_DefaultDetachedReceptorRefuses_RowCompletesAndIsNeverFailedAsync"]}
sequenceDiagram
  participant Sender
  participant Inbox as Inbox dispatch
  participant Receptor
  Sender->>Inbox: ReserveStock
  Inbox->>Receptor: HandleAsync
  Receptor--xInbox: throw CommandRefusedException("out-of-stock", ...)
  Note over Inbox: drop what the receptor queued<br/>no failure, no retry, no dead letter
  Inbox->>Inbox: complete the row
  Inbox-->>Sender: CommandRefused (or the app's refusal event)
```

1. **The command completes.** It is not retried and it is not dead-lettered.
2. **What the receptor queued before refusing is dropped.** A receptor's outbox writes are held until its body
   returns; a refusal discards them. Any other exception keeps today's behavior and sends what was queued.
3. **No later stage handles the command.** A command refused by a `PreInbox` validator never reaches its `PostInbox`
   handler, and the receptors after the refusing one at the same stage do not run. Tag hooks for the message do not
   run either.
4. **A refusal event tells the sender**, sent the same way a returned event is: with the command as its source (its
   correlation, causation and scope) and the receptor's `[DefaultRouting]`.
5. **A local caller gets the exception.** When `SendAsync` or `LocalInvokeAsync` is handled in process, the caller receives the
   `CommandRefusedException`; no refusal event is sent for it, because the caller already has the answer.

## The default refusal event

With only a code and a reason, the framework sends its own `CommandRefused`:

| Property | Meaning |
|---|---|
| `Code` | The code the receptor gave, for the sender to branch on |
| `Reason` | The human-readable reason |
| `CommandType` | The refused command's type, in its wire form (`Namespace.Type, Assembly`) |
| `CommandId` | The refused command's message id, which the sender matches the refusal to |

`CommandRefused` is ephemeral: it is not kept as part of any stream's history. Nothing needs registering for it; it
ships in the framework's own JSON context.

A sender reacts to it like any other event: a receptor, a tag hook or a notification can tell the user and roll back
an optimistic change.

## Your own refusal event

For a typed refusal, declare an event implementing `IRefusal` and throw it:

```csharp{title="A typed refusal" description="An app's own refusal event replaces the default" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Receptors", "Refusal"] testFile="tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CommandRefusalTests.cs" testMethod="EventFor_AppRefusal_IsSentInsteadOfTheDefaultAsync"}
[PinnedId("0f6a4c1e-3b2d-4e8f-9a71-5c2d8e1b4a90")]
public sealed record StockRefused(
    [property: StreamId] Guid OrderId, string Sku, int Available) : IRefusal, IEphemeralEvent {
  public string Code => "out-of-stock";
  public string Reason => $"Only {Available} of {Sku} left";
}

throw new CommandRefusedException(new StockRefused(command.OrderId, command.Sku, available));
```

Your event is sent instead of `CommandRefused`. Leave out `IEphemeralEvent` to store it on its stream like any other
event.

## One classifier {#one-classifier}

Every dispatch path decides "is this a refusal?" in one place, so a refusal ends the same way wherever it is raised:

- **Every worker path** runs receptors through the receptor invoker, which ends the refusal itself: the inbox dispatch
  worker at every inbox stage (inline and detached), the transport and Service Bus consumers, and the perspective and
  outbox lifecycle stages. Every path hands all of a message's stages the same
  envelope, which is how a later stage knows the message was refused (point 3 above).
- **The inbox dispatch worker** also classifies what reaches it, so a custom `IReceptorInvoker` that lets a refusal out
  still cannot make the worker retry it.
- **Every local call** (`SendAsync` and every `LocalInvokeAsync` shape, whether the receptor is generated in this
  assembly, contributed by another, registered at runtime, or one of several run in priority order) gets its handler
  from one place in the dispatcher, which holds the handler's writes and passes the refusal to the caller.

At the inline `PreInbox` stage the refusal event is written with the row's own completion, so it costs no write of
its own. At the default stage, `PostInboxDetached`, the row's completion is already queued when the receptor runs; the
refusal adds nothing to the failure channel, so the completion is the only outcome.

## What the receptor queued is dropped {#what-the-receptor-queued-is-dropped}

A receptor's outbox writes (an event it published, a command it sent on) are held until its body returns. On success,
and on any exception that is not a refusal, they go exactly where they would have gone: into the unit of work an outer
step opened, or to the outbox. On a refusal they are dropped. With no outbox configured nothing is held.

Because the writes are held, a receptor cannot wait, inside its own body, for an event it just published to be
applied: the event is not written until the body returns. Such a wait fails at once with an
`InvalidOperationException` that says so, rather than running out its timeout. Wait in a later stage or in the
caller instead. (A wait from an inline stage already fails at once for a different reason: it would deadlock the
inline stage.)

A sync receptor (`ISyncReceptor`) is not wrapped: it has no awaitable dispatch call to queue a write through.

Two things are not undone, because they are not the receptor's queued writes:

- A local handler that already ran in process (for example a `LocalImmediateInline` receptor of an event the body
  published) has already run.
- On a send that is both handled locally and written to the outbox, the send's own outbox copy is written whatever the
  local outcome, as it is for any local failure.

## A local caller {#a-local-caller}

```csharp{title="Handling a refusal locally" description="A local SendAsync caller receives the exception" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Receptors", "Refusal"] testFile="tests/Whizbang.Core.Unit.Dispatcher.Tests/Dispatcher/DispatcherCommandRefusalTests.cs" testMethod="LocalPath_HandlerRefusesAfterQueuing_CallerGetsTheRefusalAndNothingQueuedIsSentAsync"}
try {
  await dispatcher.SendAsync(new ReserveSeat("A1"));
} catch (CommandRefusedException refused) {
  return Results.Conflict(new { refused.Code, refused.Reason });
}
```

## Long work holds its writes {#long-work-holds-its-writes}

A receptor handling is one unit of work: everything its body sends, publishes or invokes locally is held until the
body returns, then written together (or, on a refusal, dropped together). That is what lets a refusal take back what
the receptor already queued. It also means a receptor that does long work, such as thirty seconds of calls to an
external service, holds every write for the whole run: nothing it sent is visible to anyone until it returns, and
progress it reports as it goes arrives all at once at the end.

Whizbang reports this shape instead of leaving it a mystery. When a handling releases its writes, it records how long
it held them (`whizbang.dispatcher.held_writes.duration`), and a hold longer than
`Whizbang:Guardrails:HeldWritesWarningThreshold` (5 seconds unless configured; zero turns the warning off) logs one
warning naming the receptor, the handled message type and id, how long it held and how many writes it held, and
counts it on `whizbang.dispatcher.held_writes.long_holds`. Nothing else changes
([#2782](https://github.com/whizbang-lib/whizbang/issues/2782)).

Do long work as one handling per item, chained by events:

1. The request receptor publishes one event per item and returns, so anything it creates (a stream, a seeded value)
   commits right away.
2. A per-item receptor handles each event: it does the external call and publishes the item's result. Each item's
   writes commit as soon as that receptor returns, so progress arrives item by item.
3. A step that needs a value an earlier step wrote runs at `PostAllPerspectivesInline`, where the value is already
   readable, instead of polling for it.

There is no release point or opt-out: splitting one handling into several commits would let a failure partway through
leave some items sent and retry them again ([#2781](https://github.com/whizbang-lib/whizbang/issues/2781)).

## Reading what the receptor wrote {#reading-what-the-receptor-wrote}

Because a handling's writes are held until it returns, a row the receptor creates does not exist inside the receptor:
reads report what is committed.

- **A lens read by id** (`GetByIdAsync`, on any scope and on multi-model lenses) of a row whose creating write the
  handling still holds returns `null`, exactly as for a row that does not exist. That is what an existence check needs:
  a receptor that initializes a read model on the first event for its stream ("does it exist yet? if not, create it")
  works inside a handling. A read that finds its row reads the committed state.
- **A perspective sync wait** (`WaitForStreamAsync`, `WaitAsync`, `[AwaitPerspectiveSync]`) for an event the receptor is
  still holding throws `InvalidOperationException` at once: the wait can never succeed before the receptor returns.

To read back what the receptor itself wrote, read it after the receptor returns (at `PostAllPerspectivesInline`, or in
the caller), or use the state the receptor computed. An earlier alpha made the lens read throw as well
([#2783](https://github.com/whizbang-lib/whizbang/issues/2783)); that broke existence checks and is reverted
([#2963](https://github.com/whizbang-lib/whizbang/issues/2963)).

## Work that outlives the receptor {#work-that-outlives-the-receptor}

The hold is the receptor's unit of work, and it ends when the body returns. Work the body starts and that keeps running
after it returns, such as a `Task.Run`, a timer, a `CancellationToken.Register` callback, or a singleton whose
constructor starts one of these the first time a receptor resolves it, is not part of that unit of work. It carries the
receptor's execution context, but once the receptor's held writes are released, nothing it sends or publishes is held
for the receptor any more. Each such write is written through:

- into the unit of work still open around the receptor, when there is one (for example, the inbox step that invoked it
  has not committed yet), or
- through the outbox, exactly as a send or publish made outside any receptor.

Nothing is dropped, and a refusal the receptor raises cannot drop those writes either: they were never part of its
handling. A wait for one of them to be applied is an ordinary wait, and a stream model read in that work does not see
the receptor's released writes as pending. Before [#2944](https://github.com/whizbang-lib/whizbang/issues/2944), such a
write was accepted into the released hold and silently lost.

Each such write is counted on `whizbang.dispatcher.writes_after_release`, tagged by `holder` (the receptor and the
message it handled), and the first from each handling is logged at Debug. A steady count names a receptor whose
background work should be reshaped as one handling per item, chained by events (see
[Long work holds its writes](#long-work-holds-its-writes)): each item then commits with its own unit of work, retries
on its own, and resumes where it stopped.

The framework's own detached lifecycle stages (`*Detached`) follow the same rule: they flow the security context and
admission of the step that starts them, but start outside its unit of work, so their writes are held and released by
their own handling.

## Design choices {#design-choices}

Each choice below is locked by a test that fails if it flips.

| Choice | Why | Locked by |
|---|---|---|
| A refusal completes the command: no retry, no dead letter, at every inbox stage | A retry cannot change a business decision, and dead letters are for messages an operator must look at | `InboxDispatchWorkerCommandRefusalTests.Dispatch_DefaultDetachedReceptorRefuses_RowCompletesAndIsNeverFailedAsync`, `ReceptorInvokerRefusalTests.InvokeAsync_ReceptorRefuses_DoesNotThrowAndSendsTheDefaultRefusalAsync` |
| One classifier, on every path | The right outcome cannot depend on which path a message took, or on an author remembering a helper | `CommandRefusalTests.Find_WrappedAsAnInnerException_ReturnsTheRefusalAsync`, `InboxDispatchWorkerCommandRefusalTests.Stage_AnInvokerThatLetsARefusalOut_IsStillNeverFailedAsync` |
| The framework provides a default refusal event | `throw new CommandRefusedException(code, reason)` works with nothing else declared | `CommandRefusalTests.EventFor_CodeAndReason_IsTheDefaultRefusalNamingTheCommandAsync` |
| An app may send its own typed refusal instead | Senders that branch on a typed payload need not parse a code | `CommandRefusalTests.EventFor_AppRefusal_IsSentInsteadOfTheDefaultAsync`, `ReceptorInvokerRefusalTests.InvokeAsync_ReceptorRefusesWithItsOwnEvent_SendsThatEventWithTheReceptorsRoutingAsync` |
| The refusal is sent the way a returned event is | The sender is reached by the routing it already has; no new hook or lifecycle stage | `ReceptorInvokerRefusalTests.InvokeAsync_ReceptorRefusesWithItsOwnEvent_SendsThatEventWithTheReceptorsRoutingAsync` |
| At `PreInbox` the refusal rides the row's completion | No extra write on the inbox commit | `InboxDispatchWorkerCommandRefusalTests.Dispatch_PreInboxReceptorRefuses_RefusalRidesTheCompletionAndThePostInboxHandlerNeverRunsAsync` |
| The default refusal is ephemeral | A refusal is a notification, not history | `CommandRefusalTests.DefaultRefusal_IsEphemeralAsync` |
| A local caller gets the exception | The caller is the sender and is waiting for the answer | `DispatcherCommandRefusalTests.LocalPath_HandlerRefusesAfterQueuing_CallerGetsTheRefusalAndNothingQueuedIsSentAsync` |
| What the receptor queued before refusing is dropped | A refused command must have no effects | `ReceptorInvokerRefusalTests.InvokeAsync_ReceptorRefusesAfterQueuingAMessage_TheQueuedMessageIsDroppedAsync`, `DispatcherCommandRefusalTests.LocalPath_HandlerRefusesAfterQueuing_CallerGetsTheRefusalAndNothingQueuedIsSentAsync` |
| Any other failure still sends what was queued | Only a refusal changes behavior | `ReceptorInvokerRefusalTests.InvokeAsync_ReceptorFailsAfterQueuing_TheQueuedMessageIsStillSentAsync`, `DispatcherCommandRefusalTests.SendAsync_HandlerFailsAfterQueuing_TheQueuedSendIsStillSentAsync` |
| No later stage handles a refused command, on every path | A validator's refusal must stop the handler | `ReceptorInvokerRefusalTests.InvokeAsync_LaterStageOfARefusedMessage_RunsNothingAsync`, `ServiceBusConsumerWorkerCommandRefusalTests.Stages_PreInboxReceptorRefuses_CompletesAndNoPostInboxReceptorRunsAsync` |
| Every local call holds writes the same way | The rule lives where the dispatcher gets a handler, so a new local path cannot skip it | `DispatcherCommandRefusalTests.LocalPath_HandlerRefusesAfterQueuing_CallerGetsTheRefusalAndNothingQueuedIsSentAsync` (every shape) |
| Waiting inside the body for a held event fails fast, including a write held by the receptor that invoked this one | A wait that can never finish must say why, not time out | `PerspectiveSyncAwaiterHeldWritesTests.Receptor_PublishesThenAwaitsItInsideItsBody_TheStageFailsFastWithTheReasonAsync` |

Recording refusals in the command audit is planned as its own change.

## Related

- [Receptors](receptors.md#error-handling) for errors that are failures
- [Error reference: Command refused](../../operations/diagnostics/error-reference.md#command-refused)
- [Exactly-once receptor firing](exactly-once-firing.md)

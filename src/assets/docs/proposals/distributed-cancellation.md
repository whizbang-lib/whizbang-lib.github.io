---
title: Distributed Cancellation
description: >-
  Planned cancellation scopes that travel on the message envelope, so canceling a schedule, a saga run or a
  caller-opened scope stops the work it covers in every service: in an outbox, in an inbox, and in a running receptor
  through the CancellationToken it was handed.
category: Architecture & Design
order: 41
tags: cancellation, cancellation-scope, cancellation-token, outbox, inbox, receptors, schedules, sagas, deadlines, signal-bus, multi-instance
---

# Distributed Cancellation

**A cancellation scope is a `CancellationToken` that crosses process and broker boundaries.** Work dispatched inside
a scope carries the scope on its envelope. Canceling the scope stops that work wherever it is: waiting in an outbox,
waiting in an inbox, or running in a receptor, in any service the scope traveled to.

:::planned
**Planned (decided 2026-12-29); not started.** Tracked in
[whizbang#3411](https://github.com/whizbang-lib/whizbang/issues/3411). Every statement under
[Decisions](#decisions) was made by the maintainer on that issue and is final. Built after
[whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) (canceling a schedule cancels its undelivered
occurrences) and [whizbang#3412](https://github.com/whizbang-lib/whizbang/issues/3412) (sagas arm their deadlines
through the saga deadline scheduler). The questions earlier drafts of this page raised were decided on the issue the
same day (D9 to D36) and are stated below as design. What is still undetermined is listed under
[Open questions](#open-questions) and is not decided on this page.
:::

Statements about current behavior were read from the library at `develop` commit `e91bac92639c`. Names introduced by
this proposal (types, tables, columns, options, metrics, test names) are proposed names.

## The problem

Today a `CancellationToken` stops at the process boundary, and at the outbox even inside one process.

- **Canceling a schedule stops future fires only.** `IScheduleManager.CancelAsync` moves the `wh_schedules` row to
  Canceled through `wh_transition_schedule` and touches nothing else. An occurrence already written to the outbox
  still runs. [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) cancels the undelivered ones in
  the database; one whose receptor is already running, or that already left for another service, is out of its reach.
- **Canceling a saga stops new work only.** `CancelSagaCommand` leads to `BaseSagaService.CancelSagaAsync`, which
  publishes `SagaCanceledEvent`, releases locks and refuses new work. Receptors already running on the saga's behalf
  and outbox rows already queued for it carry on.
- **A dispatch timeout is local.** `Dispatcher._withTimeout` links the caller's token with a timer and its comment
  names the seam: "The token lives in this one place, so a future distributed cancellation links here." Nothing
  carries that token past the outbox write.
- **Most local receptors do not receive a token at all.** `IReceptor<TMessage>.HandleAsync` takes a
  `CancellationToken`, but the generated local invokers call `receptor.HandleAsync(typedMsg)` without one
  (`DispatcherSnippets.cs`), and the `ReceptorInvoker<TResult>` delegates have no token parameter. Receptors run from
  the inbox receive the lease token built in `InboxDispatchWorker` (the host's stopping token linked with the lease
  deadline).

## The model: a cancellation token {#token-model}

The design is held to one model, .NET's own (D34): **a token; things that hold it and check it; a cancel that stops
every one of them at its next check.** A linked token is canceled when its parent is. Callbacks registered on the
token run when it is canceled. Code that never checks is not stopped. A cancel does not undo anything. *Distributed*
means only that the token and the cancel cross process and broker boundaries and survive a restart.

Anything on this page that does more than that (a rule about what else a cancel affects, a special case for one
feature) has to justify itself against the model or it does not belong. The page says "scope" for the thing a
`CancellationTokenSource` is in .NET, because those are the decided names; a
[proposed renaming](#proposed-api-revision) follows the .NET vocabulary.

| .NET | Here | Where |
|---|---|---|
| `CancellationTokenSource` | A **scope**: the thing that can be canceled. Owned by whoever opened it: a caller, or a framework owner (a schedule, an occurrence, a saga run, a saga deadline, a lock-holding operation). | [What opens a scope](#what-opens-a-scope) |
| `CancellationToken` | Two forms of one token. On a message, the **stamp** in its envelope's chain. In running code, the ordinary `CancellationToken` a receptor is handed, which the framework links to that chain. | [How the scope travels](#how-the-scope-travels) |
| Passing the token to a callee | Dispatching a message while handling one, or inside an opened scope: the message inherits the chain. `CancellationToken.None` is `WithoutCancellationScope()`. | [How the scope travels](#how-the-scope-travels) |
| `token.IsCancellationRequested` | The lookup: an instance's memory for a standard scope, the database for a long-running one. | [One design, two lookups](#shared-design) |
| `token.ThrowIfCancellationRequested()` | An **enforcement point**: every place the framework is about to do work on a message's behalf checks, and does not do the work. | [Enforcement points](#enforcement) |
| `cts.Cancel()` | `CancelAsync`: the durable record, the in-service notification, the cross-service notice. | [Canceling](#canceling) |
| `CancellationTokenSource.CreateLinkedTokenSource(parent)` | Opening a scope inside another: the message carries both stamps, and canceling the outer cancels everything that also holds the inner. Canceling the inner cancels only what holds the inner. | [Nested scopes](#nested-scopes) |
| `token.Register(callback)` | In running code, `Register` on the ordinary token works as always. For a message, a receptor at the **cancellation stage** is the callback: it runs once when that message is found canceled. | [The cancellation stage](#cancellation-stage) |
| `cts.CancelAfter(delay)` | A timed cancel: a one-shot schedule that cancels the scope, the way a saga deadline does. It is not the lifetime (see below). | [Proposed revision](#proposed-api-revision) |
| `OperationCanceledException` | What a receptor's own awaits throw from its token. The framework's awaits throw `DistributedOperationCanceledException`, a subclass that names the scope. | [Canceling a scope](#canceling-a-scope) |
| A method that ignores its token | A receptor that ignores its token: it is not stopped and its run stands. What it passes its token to (the work it dispatches) is still canceled. | [A running receptor](#a-running-receptor) |
| `cts.Dispose()` | Disposing an opened scope: stops stamping new work. It does not cancel. | [Opening a scope](#opening-a-scope) |
| A resource released in a `finally` when the operation is canceled | A resource is released because the thing that owned it was canceled: a lock-holding operation's lock ends when the operation's own scope, or one enclosing it, is canceled. No separate rule releases it. | [Named locks](#named-locks) |

**Where the distributed token must differ, and why.**

| Difference | .NET | Here | Why |
|---|---|---|---|
| **Durability** | A cancel is a flag in memory, gone with the process. | A cancel is a record in every service's database. | The holders are rows in outboxes, messages on a broker and receptors in other processes. A cancel has to reach work that is not in memory anywhere, and survive a restart of the canceler. |
| **Staleness** | Every holder sees the cancel at once. | A holder sees it at its next check after its instance learns: at most `PollInterval` within a service, the broker's delivery time across services. | There is no shared memory. The model already allows this: a holder is stopped at its next check, not sooner. |
| **Authority** | Whoever holds the source can cancel. | The owner tenant or the system, asked of a per-service authorizer. | A reference crosses trust boundaries. Holding it is not proof of the right to use it. |
| **Remembering a cancel** | A canceled source stays canceled for as long as anything references it. | A cancel is remembered for a bounded time, then forgotten. | Each remembered cancel occupies memory on every instance, or a database row. See [what a lifetime means](#lifetime). |
| **What "work" is** | A call stack. | A message, which can also be a fact. | An event in a canceled scope is still an event that happened: it is stored and published, and only the work it would trigger is stopped. The audit of each such departure is with the decisions it came from. |

## Decisions {#decisions}

Recorded on [whizbang#3411](https://github.com/whizbang-lib/whizbang/issues/3411) on 2026-12-29.

| # | Decision |
|---|---|
| D1 | **Explicit scopes only.** A schedule, a saga run, or a scope a caller opens in code. Everything dispatched while handling a message in a scope inherits it. Correlation ids are not scopes. |
| D2 | **A canceled message completes with a "canceled" outcome** through the normal completion path, visible to ledgers, run history, metrics and lifecycle stages. Condition: every path that can process or rebuild from such a message is visited, made correct and tested. |
| D3 | **A receptor that ignores its token counts**, as with an ordinary `CancellationToken`. Its run stands. The framework's own code always responds. |
| D3a | **Work a receptor dispatches inherits its scope** and is canceled at the next enforcement point when that scope is canceled. Output that must survive is dispatched outside the scope explicitly. |
| D4 | **Reach: everywhere the scope traveled**, any service and any tenant, subject to the canceler having authority over the scope (same tenant, or the system). |
| D5 | **Hot path: a cached set of canceled scope ids per instance.** No SQL added to the claim, nothing paid by a message with no scope. Every instance of a multi-instance service must learn of a cancel: the instance that receives the broker notice (or issued the cancel) writes the durable record in the service's own database, the database notification fans it out, and a periodic poll of the record is the backstop. |
| D6 | **A scope has a required lifetime.** Its creator gives a time span. Past its lifetime a scope can no longer be canceled, its cancellation record is removed, and nothing checks for it. Framework-created scopes take theirs from configurable defaults. *Restated by D36 for framework-owned scopes.* |
| D7 | **A second, opt-in kind: the long-running scope**, for work that runs for days. Its cancellation is stored and checked in the database when a message carrying it is processed, and is not held in instance memory. A message with no scope or a standard scope pays nothing for it. |
| D8 | **The two kinds share as much code as possible.** One scope model, envelope representation, cancel API, durable record, set of enforcement points and outcomes, security check and lifetime rule. The only difference is how an enforcement point answers "is this scope canceled?", behind a single lookup abstraction, and the same tests run against both kinds. |
| D9 | **An event in a canceled scope is published as a fact.** Other services record it and run no work on it. |
| D10 | **No stage receptors run for an event in a canceled scope. A new terminal lifecycle stage for cancellation fires instead**, so cancellation is observable at exactly one place. |
| D11 | **Nested scopes travel as a chain of scope ids on the envelope**; canceling an outer scope cancels the inner ones. |
| D12 | **Opening a scope writes no row.** A scope is canceled with a small reference carrying expiry, kind and owner. |
| D13 | **A system-issued cancel from another service is recognized by a per-service authorizer**, the pattern operating-mode changes use. |
| D14 | **A long-running stamp is a nullable column** on the outbox and inbox rows. |
| D15 | **A receptor running under a long-running scope is canceled through the existing lease-renewal statement.** |
| D16 | **The cancel notice uses the existing framework inbox topic.** |
| D17 | **A standard scope has a configurable lifetime threshold that warns**, not a cap that throws. |
| D18 | **A waiting caller receives a subclass of `OperationCanceledException` that carries the scope**, named `DistributedOperationCanceledException` (name provisional). |
| D19 | **Named locks:** a lock whose releasing event is never produced because its operation was canceled is released. *D31 moves the release from the cancellation stage to the cancel itself.* |
| D20 | **Tag hooks:** built-in hooks handle cancellation explicitly; any other hook fires at the cancellation stage only if it names that stage. |
| D21 | **Sagas:** a saga whose item or deadline is canceled by an enclosing scope is told the item was canceled, outside the scope, and decides for itself, through a cancellation hook on the saga API (compensate, continue, abandon). |
| D22 | **Perspective worker and long-running scopes:** a keyed read, only for events that carry a long-running stamp. |
| D23 | **Accepted as proposed:** cancellation-stage receptors run outside the canceled scope; one owner fires the stage; the once-only claim reuses the lifecycle completions table; a published event carries a canceled mark on the wire; the default authorizer. |
| D24 | **Nesting depth** is configurable as a global default and per scope when it is opened. |
| D25 | **Schedules:** an in-flight occurrence whose schedule was canceled must end up canceled; this design delivers that ([whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) leaves the case here). |
| D26 | **Which saga item was canceled:** a saga dispatch method records the item, so dispatching an item the saga way is all an author does. |
| D27 | **How a continued, canceled item is counted:** the saga declares it, as part of its cancellation response. It counts as `Canceled` by default (a settled state that is not a failure), so a saga that declares nothing about counting commits when no other item failed. A saga can declare that it counts as failed instead. |
| D28 | **`Abandon`** signals what the abandon deadline signals. |
| D29 | *Superseded by D32 and D35.* A lock when only part of its operation is canceled is released only when no live work still carries the grant. |
| D30 | **The dead letter of a canceled message** has the canceled disposition everywhere, including the schedule cancel of [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) once this is built. |
| D31 | **Canceling cancels the live work too, and releases the lock.** An operation that holds a named lock is a cancellation scope. Canceling it cancels all work in flight under it, wherever that work is, and releases the lock at the cancel, without waiting for that work to drain: everything left in the scope is canceled and cannot run, so nothing in it holds the lock any longer. Stored events of a canceled operation do not carry its grant. |
| D32 | **For a canceled scope, nothing counts as live work.** This replaces the question of what counts as live work for a canceled operation. |
| D33 | *Superseded by D35.* When only an inner scope of a lock-holding operation is canceled and the operation goes on, the lock stays held while its uncanceled work continues, the canceled pieces stop counting as carriers, and a stored event counts only while it still has perspective work or an outbox row outstanding. |
| D34 | **Design principle: it is a cancellation token.** "I want it to cancel whatever is using it and checking it." A token, things that hold and check it, and a cancel that stops every one of them. Anything the design does beyond that has to justify itself against the model or go. |
| D35 | **By the principle: canceling an inner token cancels the work using that token and nothing else.** It changes nothing about a lock held by the enclosing operation. A resource is released because the thing that owned it was canceled, not through a separate rule. |
| D36 | **By the principle: a token stays cancelable for as long as what it belongs to is alive.** A framework-owned token has no fixed lifetime after which a live owner can no longer be canceled. The required lifetime (D6) is how long a cancellation is remembered and enforced, and the bound on a caller-opened token, which has no owner to outlive. |

## The model

### What a scope is

A **cancellation scope** is a named span of work with four properties, fixed when it is opened:

| Property | Meaning |
|---|---|
| `Id` | A time-ordered id (`TrackedGuid`). For framework scopes it is an id the framework already has (see below). |
| `ExpiresAt` | For a caller-opened scope, the instant its lifetime ends: opened at + the required lifetime. For a framework-owned scope, none: it is cancelable for as long as its owner is alive (D36). |
| `Kind` | `Standard` (default) or `LongRunning`. A property of the scope, not a second API (D8). |
| `OwnerTenantId` | The tenant of the security scope that opened it, or none for a scope the system opened. |

Opening a scope cancels nothing and writes nothing (D12): a scope that is never canceled costs only its stamp on the
messages inside it.

### What opens a scope {#what-opens-a-scope}

| Scope | Opened by | Scope id | Cancelable while | A cancel is remembered for |
|---|---|---|---|---|
| Schedule | the schedule, for every occurrence it fires | the schedule id | the schedule is active or paused | `ScheduleCancelRetention` |
| Schedule occurrence | the fire | the occurrence id (already the outbox message id of the occurrence) | the occurrence has not finished | `ScheduleCancelRetention` |
| Saga run | saga initiation; put on item work by the [saga dispatch method](#saga-dispatch) | the saga id (already the run's stream id) | the run is not final | `SagaRunCancelRetention` |
| Saga deadline | arming a deadline through `ISagaDeadlineScheduler` | `DeadlineScheduleId(sagaStreamId, deadlineName)` | the deadline is armed or its occurrence has not finished | `SagaDeadlineCancelRetention` |
| Lock-holding operation | acquiring a named lock (`[TakesLock<T>]`, or the explicit API) | the operation id (already on the grant as `o`) | the operation holds the lock | `LockOperationCancelRetention` |
| Caller-opened | `ICancellationScopes.Open(lifetime)` | new `TrackedGuid` | its lifetime has not ended | the rest of its lifetime |

A schedule occurrence is inside its schedule's scope and a saga deadline is inside its saga run's scope: canceling
the outer scope cancels work in the inner one (see [Nested scopes](#nested-scopes)).

### What a lifetime means {#lifetime}

In .NET a token has no lifetime: a source can be canceled for as long as it exists, and stays canceled. Two things
here cannot be unbounded, and the lifetime (D6) is exactly those two things and nothing more (D36):

1. **How long a cancellation is remembered.** A remembered cancel is an entry in every instance's memory or a row
   in every service's database. It cannot be kept forever.
2. **How long a scope with no owner can be canceled.** A caller-opened scope belongs to nothing the framework can
   ask "is it still alive?". Without a bound it would be cancelable, and its stamps checked, forever.

It is **not** a deadline after which a live owner can no longer be canceled. The two kinds of scope differ only in
where the bound comes from:

| | Framework-owned scope | Caller-opened scope |
|---|---|---|
| Cancelable | For as long as its owner is alive: a recurring schedule that has run for a year, a saga run in its third day and an operation that has held its lock for an hour are all cancelable. | Until `ExpiresAt`: opened at + the lifetime the caller gave. |
| The stamp carries | No expiry. A message that carries the stamp is checked for as long as it exists. | `ExpiresAt`. Past it an enforcement point does not ask. |
| A cancel after that | The owning API answers from its own row: a schedule already completed or a run already final has nothing left to cancel as an owner. Its scope can still be canceled by reference, which stops leftover work that still carries the stamp. | `CancelAsync` returns `CancelScopeResult.Expired` and writes nothing. |
| The record is kept | For the kind's retention, measured from the cancel. | Until `ExpiresAt`. |
| The record is removed | By maintenance once its `expires_at` plus `RecordRetentionMargin` has passed on the database clock. | The same. |

- **A caller-opened scope cannot be opened without a positive lifetime.** `Open` has no overload without one; zero
  or a negative span throws `ArgumentOutOfRangeException`.
- **What bounds the canceled set for owned scopes** is the retention: the set holds the owned scopes canceled within
  their retention, and a canceled owner produces no new stamped work (a canceled schedule fires nothing, a canceled
  run dispatches nothing, a canceled operation's holding is gone and a fresh grant is refused).
- **`RecordRetentionMargin`** covers clock skew between instances and the database, so a record never disappears
  while a message that would still check for it can exist.

**Why the stamp of an owned scope carries no expiry.** An earlier draft stamped every scope with an expiry computed
when it was opened, and an enforcement point skipped the lookup past it. For an owned scope that put a deadline on
the owner: a saga run older than its stamps could no longer be canceled, because its messages had stopped checking.
Removing the expiry from the stamp removes the conflict. What it costs is that a message of an owned scope is
looked up for as long as it exists, which is one in-memory lookup for a standard scope and is the same probe
already folded into the fetch for a long-running one; and what keeps that lookup small is the retention, which
empties the canceled set, not the stamp.

A consequence to state plainly: **the retention must cover the longest delay leftover work can suffer after the
cancel**, and a caller-opened scope's lifetime the longest delay its work can suffer at all. A message that reaches
its first enforcement point after the record was removed (a long broker outage, a dead letter redriven days later)
is processed, because nothing remembers the cancel.

### How the scope travels {#how-the-scope-travels}

A scope travels as a **stamp** on the envelope:

```csharp{title="The stamp a scoped message carries" description="One envelope representation for both kinds of scope: id, owner, expiry and kind." category="Design" difficulty="ADVANCED" tags=["Cancellation","Envelope"] framework="NET10"}
public enum CancellationScopeKind {
  Standard = 0,     // canceled ids are held in each instance's memory
  LongRunning = 1,  // canceled ids are looked up in the database
}

// One per enclosing scope. The envelope metadata carries the chain, innermost first;
// the chain is null (absent) for a message in no scope.
public readonly record struct CancellationScopeStamp(
  Guid Id,
  string? OwnerTenantId,
  DateTimeOffset? ExpiresAt,   // null for a framework-owned scope: checked for as long as the message exists
  CancellationScopeKind Kind) {

  // The value every lookup compares: a deterministic id derived from (Id, OwnerTenantId).
  // A cancel issued for the wrong owner derives a different key and matches nothing.
  public Guid MatchKey { get; }
}
```

- **Carrier.** The chain of stamps is a member of `EnvelopeMetadata`, next to the facts it already carries for the same reason
  (`EphemeralTtlSeconds` as `ett`, `SupersedingKey` as `sk`): those members are written to the `metadata` column of
  `wh_outbox` and `wh_inbox`, cross the transport, and are readable in SQL. Hop metadata is not used, because
  `EnvelopeMetadata.ToSlim()` drops it.
- **Inheritance.** While a receptor runs for a message that carries a chain, the chain is the **ambient** scope of
  that invocation (an `AsyncLocal`, the mechanism `ScopeContextAccessor.CurrentInitiatingContext` uses for
  correlation and causation ids, and `LockGrantCarrier` and `PriorityContext` use for lock grants and priority). The
  dispatcher stamps every envelope it creates from the ambient scope, at the point it already snapshots the source
  envelope (`Dispatcher._captureAmbientSourceEnvelope`). This covers `SendAsync`, `PublishAsync`, local invokes,
  cascaded results and scheduled dispatches (`DispatchOptions.WithScheduledFor`).
- **Inheritance is by causation, not by correlation.** Two messages with the same correlation id are in the same
  scope only if one was dispatched while handling the other, or both inside the same opened scope (D1).
- **Fan-out.** A composite's children inherit the composite's stamp: `CompositeInboxFanout`, which already copies
  the source's first-hop metadata to each child, copies the stamp too. A coalesced composite carries the stamp only when every member carries
  the same one; members with different stamps are not coalesced together.
- **Leaving the scope.** `DispatchOptions.WithoutCancellationScope()` dispatches one message with no chain: it leaves
  every enclosing scope, not only the innermost. It is the only way out, and it is explicit at the call site (D3a).

### Nested scopes {#nested-scopes}

Scopes nest (D11). Opening a scope while another is ambient appends a stamp, and every message dispatched inside
carries the whole chain:

- **A message is canceled when any scope in its chain is canceled** and that stamp has not expired. Each stamp is
  checked on its own: by its own kind's lookup, against its own expiry. A chain may mix kinds.
- **Canceling an outer scope cancels the inner ones' work** with no extra record: the outer stamp is on every message
  the inner scopes produced. Canceling an inner scope leaves the outer scope's other work alone.
- **An inner scope may outlive the outer one.** Its stamp is still checked after the outer stamp expired.
- **Framework chains:** a schedule occurrence carries `[occurrence, schedule]`; a fired saga deadline carries
  `[deadline, saga run]`, preceded by whatever scope the saga itself was started in.

The chain is bounded (D24). The bound has a global default, `CancellationOptions.MaxScopeDepth` (default 8), and
can be given per scope when it is opened:

```csharp{title="Nesting depth: the global default and the per-scope value" description="The depth an Open call may produce is the value given to that call, else the global default." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","Configuration"] framework="NET10"}
// Global default, for every Open that does not say otherwise.
services.Configure<CancellationOptions>(options => options.MaxScopeDepth = 8);

// Per scope: this call may produce a chain of up to 12 stamps.
using var scope = scopes.Open(TimeSpan.FromHours(1), maxDepth: 12);
```

- **Which wins.** The value given to an `Open` call wins over the global default for that call, whether it is
  higher or lower. With no value the global default applies. The value governs the one check that call makes: "may
  this scope be opened at this depth?". It is not stored on the stamp and is not inherited, so a scope opened inside
  this one is checked against its own argument or the global default of the service opening it.
- **Framework-opened scopes** (schedule, occurrence, saga run, deadline) use the global default.
- **At the limit, opening fails.** `Open` throws `InvalidOperationException`, naming the limit in force, where it
  came from (the call or the option) and the current depth, and a framework-opened scope fails the operation that
  needed it (starting the saga, arming the deadline) the same way. A scope is never dropped from a chain, silently or otherwise: dropping the outermost would lose a
  cancel, and dropping the innermost would make a returned ref cancel nothing.
- **The limit applies where a scope is opened, never on receipt.** A service configured with a smaller limit still
  honors every stamp of a longer chain it receives.
- **Envelope size.** A stamp serializes to roughly 120 bytes plus the owner tenant id, so a full default chain adds
  about 1 KB to the envelope. The chain counts toward `DispatchOptions.MaxPayloadBytes` like the rest of the
  metadata.

## Public API

```csharp{title="Opening, canceling and observing a scope" description="The proposed public surface: one API for both kinds, the kind is an argument with a default." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","API"] framework="NET10"}
// What a canceler needs. Small, serializable (ToString / TryParse), safe to hand to another service.
public readonly record struct CancellationScopeRef(
  Guid Id,
  string? OwnerTenantId,
  DateTimeOffset? ExpiresAt,   // null for a framework-owned scope
  CancellationScopeKind Kind);

public enum CancelScopeResult {
  Canceled = 0,         // the record was written and the notice queued
  AlreadyCanceled = 1,  // idempotent: the record existed
  Expired = 2,          // a caller-opened scope past its lifetime; nothing written
  NotAuthorized = 3,    // the caller is neither the owner tenant nor the system
}

public interface ICancellationScopes {
  // Opens a scope around the code that follows. The lifetime is required.
  // maxDepth: the deepest chain this call may produce; null uses CancellationOptions.MaxScopeDepth.
  ICancellationScope Open(
    TimeSpan lifetime, CancellationScopeKind kind = CancellationScopeKind.Standard, int? maxDepth = null);

  // The scope the current code runs in, or null.
  CancellationScopeRef? Current { get; }

  // Cancels the scope in this service and every service it traveled to.
  ValueTask<CancelScopeResult> CancelAsync(
    CancellationScopeRef scope, string? reason = null, CancellationToken cancellationToken = default);

  // True when this service has a cancellation record for the scope.
  ValueTask<bool> IsCanceledAsync(CancellationScopeRef scope, CancellationToken cancellationToken = default);
}

public interface ICancellationScope : IDisposable {
  CancellationScopeRef Ref { get; }

  // Canceled when the scope is canceled, from any service.
  CancellationToken Token { get; }
}
```

### Opening a scope {#opening-a-scope}

```csharp{title="A caller-opened scope" description="Everything dispatched inside the using block carries the scope; the lifetime is a required argument." category="Design" difficulty="BEGINNER" tags=["Cancellation","Dispatcher"] framework="NET10"}
public sealed class ImportController(IDispatcher dispatcher, ICancellationScopes scopes) {
  public async Task<CancellationScopeRef> StartAsync(ImportRequest request, CancellationToken ct) {
    using var scope = scopes.Open(TimeSpan.FromHours(2));

    foreach (var file in request.Files) {
      await dispatcher.SendAsync(new ImportFile(file), new DispatchOptions().WithCancellationToken(ct));
    }

    return scope.Ref; // hand this to whoever may cancel the import
  }
}
```

Disposing the scope ends the ambient stamping. It does not cancel the scope and does not end it: messages already
stamped stay in the scope until it expires.

### Canceling a scope {#canceling-a-scope}

```csharp{title="Canceling a scope, locally or from another service" description="The same call from the service that opened the scope or from any other service that holds the ref." category="Design" difficulty="BEGINNER" tags=["Cancellation","API"] framework="NET10"}
public sealed class CancelImportReceptor(ICancellationScopes scopes) : IReceptor<CancelImport> {
  public async ValueTask HandleAsync(CancelImport message, CancellationToken cancellationToken = default) {
    var result = await scopes.CancelAsync(message.Scope, "canceled by the operator", cancellationToken);
    if (result == CancelScopeResult.NotAuthorized) {
      throw new UnauthorizedAccessException("This caller does not own the scope.");
    }
  }
}
```

`CancelAsync` behaves the same wherever it is called, because every service that receives the cancel, including the
one that issued it, runs the same steps (see [Canceling](#canceling)). Framework scopes are canceled through the API
that owns them: `IScheduleManager.CancelAsync` and `CancelByKeyAsync`, `CancelSagaCommand`, and
`ISagaDeadlineScheduler.CancelDeadlineAsync` build the ref from their own row and call the same path. There is no
cancel by bare id (D12): nothing records an open scope, so the ref is the only place its expiry, kind and owner are
known. `CancellationScopeRef` has a compact string form (`ToString` and `TryParse`) for carrying it in a message, a
URL or a stored record.

A caller that is waiting on work when its scope is canceled (a local invoke awaiting a response, a request/response
wait, a perspective wait) receives **`DistributedOperationCanceledException`** (D18, name provisional):

```csharp{title="What a waiting caller receives" description="A subclass of OperationCanceledException that carries the canceled scope, so existing catch blocks keep working and new ones can tell a scope cancel from the caller's own token." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","API"] framework="NET10"}
public sealed class DistributedOperationCanceledException : OperationCanceledException {
  // The scope whose cancel ended the wait: the canceled stamp nearest the message.
  public CancellationScopeRef Scope { get; }

  // The reason the canceler gave, when this service has the record.
  public string? Reason { get; }
}
```

It is thrown only by the framework's own awaits. A receptor's own awaits on its `CancellationToken` throw whatever
the awaited API throws, as with any token. `SendAsync` and `PublishAsync` do not throw it for a message dispatched
inside a canceled scope: they have nothing to wait for, the message is stored with its chain, and it is canceled at
the next enforcement point (D3a), so a receptor that ignores its token can still finish.

### Observing cancellation in a receptor

A receptor observes a scope cancel through the parameter it already has:

```csharp{title="A receptor observing cancellation" description="The CancellationToken a receptor receives is canceled when the scope of its message is canceled, from any service." category="Design" difficulty="BEGINNER" tags=["Cancellation","Receptors"] framework="NET10"}
public sealed class ImportFileReceptor(IFileStore files, IDispatcher dispatcher) : IReceptor<ImportFile> {
  public async ValueTask HandleAsync(ImportFile message, CancellationToken cancellationToken = default) {
    await foreach (var row in files.ReadRowsAsync(message.Path, cancellationToken)) {
      // Inherits the scope. Canceled with it.
      await dispatcher.SendAsync(new ImportRow(row), new DispatchOptions().WithCancellationToken(cancellationToken));
    }

    // Must survive a cancel: leaves the scope explicitly.
    await dispatcher.PublishAsync(
      new ImportFileClosed(message.Path),
      new DispatchOptions().WithoutCancellationScope());
  }
}
```

The least-resistance path is the correct one: a receptor that passes its token on, as it would in any .NET code,
stops when the scope is canceled; a receptor that dispatches normally keeps its output inside the scope. Nothing is
registered, no attribute is added, and no helper has to be remembered. The token is linked at the same seam for every
invocation path (the seam `_withTimeout` names), so the framework's own awaits (the outbox write, the flush, the
perspective wait) respond too (D3).

This requires a prerequisite fix: **every receptor invocation path passes the token.** The generated local invokers
that call `HandleAsync(typedMsg)` today must pass it.

### Choosing the kind {#choosing-the-kind}

| | `Standard` (default) | `LongRunning` |
|---|---|---|
| Use for | work that finishes in minutes or hours | work that lives for days: a long saga, a multi-day migration or import |
| "Is it canceled?" is answered from | the instance's memory | the service's database |
| Cost per scoped message | one in-memory lookup per enforcement point | a lookup folded into the statement that already reads the row; a point read where no row is fetched |
| Cost on every instance | one small entry per canceled scope, until the scope expires | none |
| A running receptor learns of a cancel by | the notification, then the poll | the notification, then the lease renewal (D15) |
| Choose it when | by default | the lifetime is long enough that holding canceled ids in every instance for that long is the wrong trade |

`LongRunning` is chosen deliberately and sparingly: it trades a database check per scoped message for not occupying
memory on every instance for days. Both kinds require a lifetime.

A standard scope has no maximum lifetime (D17). Opening one with a lifetime above `StandardLifetimeWarningThreshold`
(default 24 hours) succeeds, logs a warning that names the lifetime, the threshold and `LongRunning`, and increments
`whizbang.cancellation.standard_lifetime_warnings`.

```csharp{title="Opening a long-running scope" description="The kind is an argument of the same call; nothing else about the code changes." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","Long-Running"] framework="NET10"}
using var scope = scopes.Open(TimeSpan.FromDays(5), CancellationScopeKind.LongRunning);
await dispatcher.SendAsync(new MigrateArchive(archiveId));
```

### Options

```csharp{title="CancellationOptions" description="Turnkey defaults; every timing is configurable. Section Whizbang:Cancellation." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","Configuration"] framework="NET10"}
public sealed class CancellationOptions {
  public const string SECTION = "Whizbang:Cancellation";

  // Off: stamps still travel and are inherited, nothing is enforced, CancelAsync still records and notifies.
  public bool Enabled { get; set; } = true;

  // The poll backstop for the cancellation record. Bounds how stale an instance can be.
  public TimeSpan PollInterval { get; set; } = TimeSpan.FromSeconds(5);

  // How long past expires_at a cancellation record is kept (clock skew).
  public TimeSpan RecordRetentionMargin { get; set; } = TimeSpan.FromMinutes(5);

  // Opening a Standard scope with a longer lifetime warns; it never throws.
  public TimeSpan StandardLifetimeWarningThreshold { get; set; } = TimeSpan.FromHours(24);

  // The most scopes a message may be nested in, unless an Open call gives its own limit.
  // Opening past the limit in force throws.
  public int MaxScopeDepth { get; set; } = 8;

  // How long a cancel of a framework-owned scope is remembered and enforced, measured from the cancel.
  // The scope itself is cancelable for as long as its owner is alive.
  public TimeSpan ScheduleCancelRetention { get; set; } = TimeSpan.FromHours(1);
  public TimeSpan SagaRunCancelRetention { get; set; } = TimeSpan.FromHours(24);
  public TimeSpan SagaDeadlineCancelRetention { get; set; } = TimeSpan.FromHours(1);
  public TimeSpan LockOperationCancelRetention { get; set; } = TimeSpan.FromHours(1);

  // Kinds of framework-created scopes.
  public CancellationScopeKind ScheduleScopeKind { get; set; } = CancellationScopeKind.Standard;
  public CancellationScopeKind SagaRunScopeKind { get; set; } = CancellationScopeKind.Standard;
  public CancellationScopeKind LockOperationScopeKind { get; set; } = CancellationScopeKind.Standard;
}
```

The class follows the existing convention (a sealed options class with a `SECTION` constant, bound through
`GetSection(...).Bind(options)` so the binder source generator handles it for AOT). A non-positive interval or
lifetime is rejected at startup, naming the key. Nothing in the API uses reflection: the stamp and the ref are plain
values with source-generated JSON, and the lookup is resolved by kind from two registered singletons.

### Proposed revision of the API names {#proposed-api-revision}

:::planned
**Proposed, pending owner.** The names above are the decided ones and stay until the maintainer rules. This section
proposes the shape a .NET developer would recognize at once, held to [the token model](#token-model). Nothing
about behavior changes: it is the same record, notice, enforcement and outcomes under names that say what they are.
:::

**Why.** "Scope", "open" and "ref" describe the mechanism. The model is a token and its source, and .NET developers
already know that pair, what `Cancel` does to it, what a linked source is and what a method that ignores its token
gets. The decided names make them learn a second vocabulary for the same thing.

| | Today (decided) | Proposed |
|---|---|---|
| The service | `ICancellationScopes` | `IDistributedCancellation` |
| Creating something cancelable | `Open(lifetime, kind, maxDepth)` returning `ICancellationScope` | `CreateSource(lifetime, kind, maxDepth)` returning `DistributedCancellationTokenSource` |
| Nesting | opening inside an ambient scope, implicitly | the same, and stated: a source created while handling a message or inside another source is **linked** to it. `CreateLinkedSource(parent, lifetime)` links to a token that is not ambient. |
| The thing a canceler holds and messages carry | `CancellationScopeRef` (and the envelope's `CancellationScopeStamp`) | `DistributedCancellationToken`: a small serializable value with `ToString` and `TryParse`. `DistributedCancellationToken.None` is the token of work in no source. |
| Canceling | `ICancellationScopes.CancelAsync(ref, reason)` | `source.CancelAsync(reason)` where the source is in hand; `IDistributedCancellation.CancelAsync(token, reason)` anywhere else |
| A timed cancel | none | `source.CancelAfterAsync(delay)`: a durable one-shot schedule that cancels the source |
| Asking | `IsCanceledAsync(ref)` | `IsCancellationRequestedAsync(token)` |
| The token of the current work | `Current` (a ref, or null) | `Current` (a `DistributedCancellationToken`, `None` outside any source) |
| The ordinary token of the current work | the receptor's parameter only | the receptor's parameter, and `CurrentCancellationToken` for code that was not handed one |
| Leaving | `DispatchOptions.WithoutCancellationScope()` | `DispatchOptions.WithDistributedCancellation(DistributedCancellationToken.None)` |
| The kind | `CancellationScopeKind` | `DistributedCancellationKind` |
| The result of a cancel | `CancelScopeResult` | `DistributedCancelResult` |
| What a waiter receives | `DistributedOperationCanceledException` | unchanged; it already follows the model |

```csharp{title="The proposed surface" description="A token source and token pair in .NET's vocabulary. Proposed, pending owner; behavior is unchanged." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","API","Proposed"] framework="NET10"}
public readonly record struct DistributedCancellationToken(
  Guid Id, string? OwnerTenantId, DateTimeOffset? ExpiresAt, DistributedCancellationKind Kind) {
  public static DistributedCancellationToken None => default;
  public bool CanBeCanceled => Id != Guid.Empty;
}

public interface IDistributedCancellation {
  // A new source, linked to the token of the current work when there is one.
  DistributedCancellationTokenSource CreateSource(
    TimeSpan lifetime, DistributedCancellationKind kind = DistributedCancellationKind.Standard, int? maxDepth = null);

  // A new source linked to a token that is not the current work's.
  DistributedCancellationTokenSource CreateLinkedSource(
    DistributedCancellationToken parent, TimeSpan lifetime,
    DistributedCancellationKind kind = DistributedCancellationKind.Standard);

  // The token of the current work; None outside any source.
  DistributedCancellationToken Current { get; }

  // The ordinary token of the current work, for code that was not handed one.
  CancellationToken CurrentCancellationToken { get; }

  ValueTask<DistributedCancelResult> CancelAsync(
    DistributedCancellationToken token, string? reason = null, CancellationToken cancellationToken = default);

  ValueTask<bool> IsCancellationRequestedAsync(
    DistributedCancellationToken token, CancellationToken cancellationToken = default);
}

public sealed class DistributedCancellationTokenSource : IDisposable {
  // What a canceler holds and what messages dispatched under this source carry.
  public DistributedCancellationToken Token { get; }

  // The ordinary token, canceled in this process when the source is canceled from anywhere.
  public CancellationToken CancellationToken { get; }

  public ValueTask<DistributedCancelResult> CancelAsync(string? reason = null, CancellationToken cancellationToken = default);

  // A durable timed cancel. Not the lifetime: the lifetime ends with the token forgotten, this ends with it canceled.
  public ValueTask CancelAfterAsync(TimeSpan delay, CancellationToken cancellationToken = default);

  // Stops linking new work to this source. Does not cancel.
  public void Dispose();
}
```

```csharp{title="Before and after at a call site" description="The same code under the decided names and the proposed ones." category="Design" difficulty="BEGINNER" tags=["Cancellation","API","Proposed"] framework="NET10"}
// Today (decided)
using var scope = scopes.Open(TimeSpan.FromHours(2));
await dispatcher.SendAsync(new ImportFile(file));
await scopes.CancelAsync(scope.Ref, "canceled by the operator");

// Proposed
using var source = cancellation.CreateSource(TimeSpan.FromHours(2));
await dispatcher.SendAsync(new ImportFile(file));
await source.CancelAsync("canceled by the operator");
```

What stays the same, on purpose:

- **A receptor still does nothing.** It uses the `CancellationToken` it is handed. That remains the whole
  receptor-side API and the least-resistance path.
- **Linking is still by causation and still automatic.** Work dispatched while handling a message, or inside a
  source, carries the token without the author passing anything.
- **It stays free of reflection.** The token is a plain value with source-generated JSON; the source is an ordinary
  class resolved from the service.
- **Framework owners keep their own cancel methods** (`IScheduleManager.CancelAsync`, `CancelSagaCommand`,
  `ISagaDeadlineScheduler.CancelDeadlineAsync`, `ILocks.CancelOperationAsync`).

What the maintainer would be deciding: the renaming as a whole; whether `CancelAfterAsync` is wanted (it is new
behavior, a schedule that cancels); and whether `CurrentCancellationToken` is wanted, since it gives non-receptor
code a way to observe a cancel that today only a receptor's parameter gives.

## One design, two lookups {#shared-design}

D8 is a design constraint on everything on this page: **the kind of a scope changes one component.**

| Component | Standard | Long-running |
|---|---|---|
| Scope model, `CancellationScopeRef`, lifetime rule | shared | shared |
| Envelope stamp, ambient inheritance, `WithoutCancellationScope` | shared | shared |
| `ICancellationScopes` (open, cancel, query) | shared | shared |
| Durable record (`wh_cancellations`) and its maintenance | shared | shared |
| Cross-service notice and its authority check | shared | shared |
| In-service notification and poll of the record | shared | shared |
| Enforcement points and the "canceled" outcome | shared | shared |
| Lock release, tag hooks and the saga cancellation hook | shared | shared |
| The cancellation stage and its once-per-service claim | shared | shared |
| Registry of running invocations and their tokens | shared | shared |
| **`ICanceledScopeLookup`** | **`MemoryCanceledScopeLookup`** | **`DatabaseCanceledScopeLookup`** |

```csharp{title="The one component that varies" description="Every enforcement point asks the same question through one abstraction; the implementation is chosen by the stamp's kind." category="Design" difficulty="ADVANCED" tags=["Cancellation","Internals"] framework="NET10"}
// What a fetch statement already answered for the row, when it did.
public readonly record struct FetchedCancellationAnswer(bool Known, bool Canceled);

public interface ICanceledScopeLookup {
  CancellationScopeKind Kind { get; }

  // Standard: reads the instance's set; never touches the database.
  // LongRunning: returns the answer the fetch attached to the row; where no row was fetched
  // (a local dispatch), reads the record by key.
  ValueTask<bool> IsCanceledAsync(
    CancellationScopeStamp stamp, FetchedCancellationAnswer fetched, CancellationToken cancellationToken);
}
```

Every enforcement point calls one internal `CancellationEnforcer`, which does, in order: no stamp, return "not
canceled" (the cost for an unscoped message is this null check); a caller-opened stamp past its `ExpiresAt`, return "not canceled";
otherwise ask the lookup registered for `stamp.Kind`. No enforcement point contains a branch on the kind.

## Canceling {#canceling}

`CancelAsync` and the receipt of a cancel from another service run the same three steps, in one database
transaction of the service doing it:

```mermaid{caption="A cancel issued in service A reaches every instance of every service: the broker notice is consumed by one instance per service, which writes the durable record; the database notification and the poll carry it to the others."}
sequenceDiagram
  participant A1 as Service A, instance 1
  participant ADB as Service A database
  participant A2 as Service A, instance 2
  participant BR as Broker
  participant B1 as Service B, instance 1
  participant BDB as Service B database
  participant B2 as Service B, instance 2
  A1->>ADB: record, signal and notice in the outbox (one transaction)
  ADB-->>A1: NOTIFY (scope canceled)
  ADB-->>A2: NOTIFY (scope canceled)
  A2->>ADB: poll backstop (every PollInterval)
  ADB->>BR: outbox drain publishes the notice
  BR->>B1: notice (one instance of B consumes it)
  B1->>BDB: authority check, then record and signal
  BDB-->>B1: NOTIFY (scope canceled)
  BDB-->>B2: NOTIFY (scope canceled)
  B2->>BDB: poll backstop (every PollInterval)
```

### 1. The durable record

One table per service database, the same for both kinds:

```sql{title="The cancellation record" description="One row per canceled scope and owner, in every service the cancel reached. Rows exist only for canceled scopes." category="Design" difficulty="ADVANCED" tags=["Cancellation","Schema"]}
CREATE TABLE wh_cancellations (
  match_key       UUID        PRIMARY KEY,   -- derived from (scope_id, owner_tenant_id)
  scope_id        UUID        NOT NULL,
  owner_tenant_id TEXT        NULL,
  kind            SMALLINT    NOT NULL,      -- 0 standard, 1 long-running
  canceled_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at      TIMESTAMPTZ NOT NULL,
  canceled_by     TEXT        NULL,          -- the canceler's user id, for the audit trail
  by_system       BOOLEAN     NOT NULL,
  reason          TEXT        NULL,
  seq             BIGINT      GENERATED ALWAYS AS IDENTITY   -- the poll's watermark
);
CREATE INDEX ix_wh_cancellations_seq ON wh_cancellations (seq);
CREATE INDEX ix_wh_cancellations_expires_at ON wh_cancellations (expires_at);
```

The write is an insert that does nothing on conflict, so a cancel is idempotent and a redelivered notice is harmless.
The key is `match_key`, not `scope_id`, so a cancel issued under the wrong owner cannot occupy the row of the real
scope (see [Security](#security)). The table ships in a new migration; no existing migration is edited.

### 2. The in-service notification

In the same transaction the service publishes a **`ScopeCanceledSignal`** on the
[signal bus](../v1.0.0/fundamentals/signal-bus/signal-bus.md): `Broadcast` targeting, `Durable` delivery class, sent
with `wh_publish_signal`, so it commits or rolls back with the record. It follows the bus's rule that a signal is a
doorbell and the database is the truth: on receipt an instance reads the records past its watermark
(`WHERE seq > @watermark`), which is the same statement the poll runs.

### 3. The cross-service notice {#cross-service-notice}

In the same transaction the service that **issued** the cancel writes a `CancelScopeNotice` to its outbox. It is a
system message carried on the system broadcast inbox that every service already subscribes to (`inbox.whizbang`), the
path system commands such as `RebuildPerspectiveCommand` use (D16). No broker entity is added. It is dispatched
outside every scope, is a control-plane message, and is delivered at least once through the outbox, so the cancel
survives a restart of the issuer and reaches a service that was down when it comes back.

A service that receives the notice checks the canceler's authority, then runs steps 1 and 2 in its own database. It
does not publish the notice again. It writes the record whether or not it has ever seen the scope, because work in
the scope may still be on its way.

### How every instance learns of it

A broker notice is consumed by one instance of each service. The other instances learn from the database (D5):

| Step | Mechanism | Reaches |
|---|---|---|
| 1 | The consuming instance (or the issuer) writes `wh_cancellations` | the service's database |
| 2 | `ScopeCanceledSignal` over `LISTEN`/`NOTIFY` on the broadcast channel | every instance connected at that moment |
| 3 | The durable signal tail (`wh_signals`, per-instance cursor) | an instance whose notify connection was down |
| 4 | The cancellation poll: `WHERE seq > @watermark`, every `PollInterval` | every instance, whatever it missed |
| 5 | The startup load: every unexpired record, before the instance accepts work | an instance that started later |

Each instance feeds what steps 2 to 5 return into two shared places: the **running registry** (which cancels the
token of every running invocation whose stamp matches, for both kinds) and, for records of kind `Standard` only, the
**memory lookup's set**. A `LongRunning` record is never added to the set.

### The staleness window

- **Within a service: at most `PollInterval`** (default 5 seconds) plus the duration of one poll query, measured from
  the commit of the record. The poll does not depend on the notification, so this bound holds with `NOTIFY` down.
  With `NOTIFY` healthy the delay is the notification latency. A poll that fails is logged with what failed and
  retried on the next interval; the bound is then that many intervals.
- **An instance that starts later** has no window: it loads the unexpired records before its workers start.
- **Across services: the broker's delivery time**, which no timer bounds. The notice is durable in the issuer's
  outbox and is delivered when the broker and the receiving service are available.
- **A `LongRunning` scope at a fetch** has no window in the service's own database: the statement reads the record.
- **A receptor running under a `LongRunning` scope** is canceled within one lease renewal period at the latest
  (see [While a receptor is running](#while-running)).

Work that slips through a window is not lost to cancellation: a message processed in the window dispatches work that
carries the scope, and that work meets the next enforcement point (D3a).

## Enforcement points and outcomes {#enforcement}

There are five enforcement points. Each calls the same `CancellationEnforcer`.

| Point | Where | When a scope in the message's chain is canceled |
|---|---|---|
| **Outbox drain** | `OutboxDrainWorker` and `OutboxPublishWorker`, at the existing pre-publish gate (where `IOccurrencePublishGate` is asked today), before any lifecycle stage of the row | A command or other non-event row is not published and completes as **canceled**. An event row is **published as a fact** (D9), marked canceled on the wire; no outbox stage receptor runs for it. |
| **Inbox dispatch** | `InboxDispatchWorker`, with its existing early-return gates (disabled subsystem, control-plane drop, no consumer), before any lifecycle stage of the row | No receptor runs. The row completes as **canceled**. |
| **Local dispatch** | `Dispatcher`, before a local receptor is invoked for a stamped message (the seam `_withTimeout` names) | No receptor runs. A caller awaiting a result receives `DistributedOperationCanceledException`. |
| **Stage receptor invocation** | every place a lifecycle stage's receptors are started: `ReceptorInvoker`, including the perspective worker's `PrePerspective`, `PostPerspective`, `PostAllPerspectives` and `PostLifecycle` | No stage receptor is started (D10). The perspective's fold itself still runs. |
| **Running receptor** | the running registry, for every invocation path | The receptor's `CancellationToken` is canceled. |

`ReceptorInvoker` already has the shape this needs: for a refused command `_messageToHandle` returns null, so every
later stage, tag hook and lock ending is skipped (`CommandRefusal`). That mark is in memory and keyed by the envelope
instance; a cancel must also hold across a restart and in the perspective worker's own copy of the envelope, which is
why the canceled outcome is recorded durably (below).

### An event is published as a fact {#published-as-a-fact}

An event in a canceled scope is still an event that happened (D9). At the outbox drain it is published. The drain
sets a **canceled mark** on the wire envelope (a flag next to `StateOnly` and `Repaired`, which already tell a
consumer to build state and run no trigger receptors). A receiving service that sees the mark treats the message as
canceled without a lookup, so "other services record it and run no work on it" does not depend on the cancel notice
having reached that service yet, or on the scope not having expired there. The receiver stores the event, folds it
in its perspectives, completes its inbox row as canceled and fires its own cancellation stage.

Because the event is published, stored and folded everywhere, the integrity audit sees no gap and needs no exclusion.

### The "canceled" outcome

A new flag, `MessageProcessingStatus.Canceled` (bit 3, the first of the bits the enum reserves for future stages),
reported through the completion path that exists:

- **Inbox:** the completion carries `Stored | Canceled`. `process_inbox_completions` sets `processed_at`, records the
  message in `wh_receptor_handled` as canceled, and leaves the row for the maintenance purge, as a row settled at the
  receive boundary is left today. It does not set `EventStored` on behalf of the cancel, because that bit on a
  completion also settles a recovered dead letter as Recovered.
- **Outbox:** `CompleteOutboxPublishedAsync` carries ids only, so the canceled completion is a new status-carrying
  call on the same flusher (`OutboxCompletionFlushWorker`), not a new worker and not a new round trip. A canceled
  event row that was published completes as published and is recorded as canceled in `wh_receptor_handled`.
- **Not a failure.** A canceled message is never reported through `ReportFailuresAsync`: no attempt is counted, no
  retry is scheduled, no dead letter is written, and no `MessageFailureReason` is added.
- **Terminal and durable.** "Canceled" is a fact about the message in that service, recorded where "handled" is
  recorded. Later paths (the perspective worker, repair, redrive, rebuild, startup reconciliation) read the message's
  own outcome and never ask about the scope again, so the outcome outlives the scope's cancellation record.

### A running receptor {#a-running-receptor}

When a record arrives (by notification, tail, poll, lease renewal or startup load) the running registry cancels the
linked token of every invocation whose chain matches. Then:

| The receptor | Outcome |
|---|---|
| Throws `OperationCanceledException` from the scope's token | The message completes as **canceled**, not failed. Its uncommitted unit of work is discarded as for any thrown receptor; anything it had already committed stays. The cancellation stage fires. |
| Ignores the token and returns normally | **Its run stands** (D3): the row completes as processed, its events are stored, its response is returned. The framework still responds: no later stage receptor is started for the message, and the cancellation stage fires in their place. |
| Either way, work it dispatched | Carries the chain. It is canceled at the next enforcement point (D3a), unless it was dispatched with `WithoutCancellationScope()`. |

The worker distinguishes a scope cancel from its own stop or a lease deadline by asking the enforcer, not by the
exception type: `OperationCanceledException` with the host stopping or the lease expired keeps today's behavior (the
row is released and retried).

## The cancellation stage {#cancellation-stage}

D10: no stage receptor runs for a message in a canceled scope, and one new terminal stage fires instead, so
cancellation is observable in exactly one place.

### Definition

| | |
|---|---|
| **Names** | `LifecycleStage.PostCancellationDetached` and `LifecycleStage.PostCancellationInline`. Every stage in the enum is a `Pre`/`Post` + noun + `Detached`/`Inline` pair; there is no `Pre` member because nothing runs before a cancel is found. |
| **Position in the enum** | Appended after `PostDestructionInline`. The members are implicitly numbered and the stage number is persisted (`ReceptorInvocationRecord.Stage` on the envelope), so a member is never inserted. |
| **Position in the pipeline** | The slot of the terminal stages. It fires where `PostAllPerspectives` and `PostLifecycle` would have fired for the message, in place of them and of every stage that had not yet run. `Detached` and `Inline` have their usual meaning: detached runs in its own scope and does not block; inline blocks the unit that settles the message. |
| **Fires for** | Messages and events alike: a command canceled at an outbox or inbox, an event published as a fact, an event received with the canceled mark, a message whose receptor was canceled while running, a message whose receptor ignored its token. |
| **Fires** | Exactly once per canceled message per service. Not once per perspective, not once per path, not once per instance. A message canceled in three services fires it three times, once in each. |
| **Who can register** | Any receptor for the message type, with `[FireAt(LifecycleStage.PostCancellationInline)]` or `[FireAt(LifecycleStage.PostCancellationDetached)]`, application or framework. It is never a default stage: a receptor with no `[FireAt]` does not run at it, and a receptor registered only at it is not an inbox handler (`CompileTimeMessageClassification.IsInboxHandler`). |

### What a receptor at the stage receives

- **The message and its envelope**, as at any stage.
- **`ILifecycleContext`**, through `ILifecycleContextAccessor` or `IAcceptsLifecycleContext` as today, with
  `CurrentStage` set to the stage and one new member, added with a default as `IsRepair` was:

```csharp{title="The cancellation a stage receptor can read" description="ILifecycleContext gains one member, null at every stage but the cancellation stage." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","Lifecycle"] framework="NET10"}
public enum CancellationPoint {
  OutboxDrain = 0,
  InboxDispatch = 1,
  LocalDispatch = 2,
  StageReceptor = 3,     // found canceled when a later stage was about to start
  RunningReceptor = 4,   // the receptor was running when the cancel arrived
  ReceivedCanceled = 5,  // arrived already marked canceled by the sender
}

public sealed record LifecycleCancellation(
  CancellationScopeRef Scope,     // the canceled scope nearest the message
  CancellationPoint Point,        // where this service found the message canceled
  bool HandlerRan,                // true when a receptor ran to completion before the cancel was found
  string? Reason,                 // the canceler's reason, when this service has the record
  DateTimeOffset? CanceledAt);

public interface ILifecycleContext {
  // ...existing members...

  // Set only at PostCancellationDetached / PostCancellationInline.
  LifecycleCancellation? Cancellation => null;
}
```

- **A `CancellationToken` that is not the scope's.** It is the token a terminal stage gets today (the worker pass or
  lease for inline, `DetachedStageCancellation.HostStopping` for detached). The scope is already canceled; handing an
  observer a canceled token would stop it observing.
- **No ambient scope.** The stage runs outside the message's chain, so what a cancellation-stage receptor dispatches
  (a notification, a cleanup command) carries no stamp and is not canceled with the work it reports on.

```csharp{title="Observing a cancel" description="One receptor at the cancellation stage sees every cancel of its message type in this service, wherever the cancel was found." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","Lifecycle","Receptors"] framework="NET10"}
[FireAt(LifecycleStage.PostCancellationInline)]
public sealed class ImportFileCanceledReceptor(ILifecycleContextAccessor lifecycle, IDispatcher dispatcher)
  : IReceptor<ImportFile> {
  public async ValueTask HandleAsync(ImportFile message, CancellationToken cancellationToken = default) {
    var cancellation = lifecycle.Current!.Cancellation!;
    await dispatcher.PublishAsync(
      new ImportFileCanceled(message.Path, cancellation.Scope.Id, cancellation.Reason),
      new DispatchOptions().WithCancellationToken(cancellationToken));
  }
}
```

### Exactly once per message per service

Today's guards are per process or per envelope: the tracking entry's fired-stage set, `LifecycleStageTracker`, and
the envelope's receptor invocation list. A message can also reach a terminal stage on more than one path in one
service (`Dispatcher` for a local-only dispatch, `OutboxPublishWorker` after publishing, the inbox, the perspective
worker), possibly on different instances. Two rules make the cancellation stage fire once:

1. **One owner.** The path that owns `PostLifecycle` for the message today owns the cancellation stage: the
   dispatcher for a local-only dispatch; the outbox path for a row it settles and nothing else in the service
   processes; the inbox for a message no local perspective applies; the perspective worker, after the last fold,
   when a local perspective applies the type (the decision `ReceivedEventPostPerspectiveStages.FiredOnReceipt` makes
   for a received event). Every other path that finds the message canceled skips its own stage receptors, records
   the canceled outcome, ends its tracking with `AbandonTracking`, and fires nothing.
2. **One durable claim.** `wh_lifecycle_completions` gains an `outcome` column (0 completed, 1 canceled) in a new
   migration, and the write returns whether it inserted. The owner fires the stage and writes the row with outcome
   canceled in the unit that settles the message. A second owner on another instance finds the row and does not
   fire.

Across a crash the guarantee is the one the terminal stages have today: a process that dies after the stage ran and
before the row committed is covered by startup reconciliation, which fires the stage again (at least once).

### What depended on the terminal stages {#terminal-stage-dependents}

The library's rule is that `PostAllPerspectives` and `PostLifecycle` always fire, and code relies on it. Under D10
they do not fire for a canceled message. Each mechanism that relied on them, read from the source, and how it is
ended instead:

| Mechanism | What it relies on today | For a canceled message |
|---|---|---|
| **Lifecycle tracking** (`LifecycleCoordinator`, `LifecycleTrackingState`) | An in-memory entry per path and event, marked complete only by `PostLifecycleInline`; a leaked entry holds the envelope until the 5-minute stale sweep. | `PostCancellationInline` marks the entry complete exactly as `PostLifecycleInline` does. A non-owner path ends its entry with `AbandonTracking`, which fires no stage. No entry is left for the sweep. |
| **The all-perspectives gate** (`SignalPerspectiveComplete`, `AreAllPerspectivesComplete`) | Each fold signals its perspective; the gate opens when all have. | Unchanged, and required: the fold still runs and still signals, so the gate opens and the owner has its trigger for the cancellation stage. |
| **Completion marker** (`wh_lifecycle_completions`) | Written by the perspective worker after the four terminal stages. A row means "the terminal stages fired". | Written after the cancellation stage with outcome canceled. A row now means "the message reached its terminal stage", and `outcome` says which. |
| **Startup reconciliation** (`PerspectiveWorker`, `OrphanedLifecycleEventsSql`) | Fires all four terminal stages for an event of the last 30 minutes with no marker whose perspectives have all caught up. | The canceled marker suppresses it. For an event with no marker (the crash gap) reconciliation reads the durable canceled outcome (`wh_receptor_handled`), and the scope's record while it is unexpired, and fires the cancellation stage instead of the four. It never fires the skipped stages for a canceled message. |
| **Perspective waits** (`PerspectiveSyncAwaiter`, `AppendAndWaitEventStoreDecorator`, `DispatchOptions.WaitForPerspectives`) | Complete on the apply (`MarkApplied`, the applied-event ledger), not on a stage. | Unchanged: the fold runs, so the wait completes as today. If the waiting caller's own scope is the canceled one, its wait is linked to the scope's token and ends first with `DistributedOperationCanceledException`. |
| **Request/response waits** (`IRequestResponseStore.WaitForResponseAsync`, `InProcessTransport.SendAsync`) | Complete only when a response is saved; `InProcessTransport` waits on the caller's token with no timeout of its own. Not a stage dependency, but a canceled handler never replies. | The caller is inside every scope its request carries, so the wait is linked to the chain at the dispatch seam and ends with `DistributedOperationCanceledException` when the caller's instance learns of the cancel. It does not wait for a reply that will not come. |
| **Lock endings** (`[ReleasesLock<T>]`, `ReceptorInvoker._endLocksAsync`) | Hard-wired to `PostLifecycleInline`. It is not a receptor; it runs before receptor lookup. | The ending also runs at `PostCancellationInline`, for an ending event in a canceled inner scope of an operation that goes on: the event is a published fact that the operation ended, and `EndAsync` is idempotent. A canceled operation's lock is not released here but at the cancel itself (D31): see [Named locks](#named-locks). |
| **Tag hooks** (`IMessageTagProcessor`, `MessageTagRegistry`) | A separate mechanism from receptors, invoked by `ReceptorInvoker` at each stage; a hook with no `FireAt` fires at every stage. The collective path relies on terminal-stage tags for a completion notification. | No hook fires at a skipped stage. At the cancellation stage the built-in hooks report the cancel and any other hook fires only if it names the stage (D20): see [Tag hooks](#tag-hooks). |
| **Saga item recovery** (`SagaItemCompletedRecoveryHandler`, `SagaItemFailedRecoveryHandler`) | Generated receptors at `PostAllPerspectivesInline`. | Not run. When the saga's own run was canceled nothing is waiting on them. When an enclosing scope was canceled and the saga was not, the saga is told the item was canceled and its author decides (D21): see [The saga cancellation hook](#saga-cancellation-hook). |
| **Saga control messages** (watchdog tick, reclaim, cancel handlers at `PreInboxInline`) | Stage receptors: a canceled tick would run nothing. | The closing tick, `SagaCanceledEvent`, the rollback and `CancelSagaCommand` are dispatched outside every scope, so they are never canceled. Deadlines armed through the saga deadline scheduler are inside the run's scope by design. |
| **Coalescing and superseding** (`CoalesceShipWorker`, the superseding reaper) | No lifecycle dependency found: the reaper gates on perspective work, cursors, snapshots and holds. | Nothing to release. |
| **Application receptors at terminal stages** | Run on every message. | Do not run. Code that must observe a cancel registers at the cancellation stage. This is the documented behavior change of D10. |
| **Test stage awaiters** (`Whizbang.Testing` `LifecycleStageAwaiter`, `MultiHostPerspectiveAwaiter`) | Register a receptor at a stage and time out when it does not fire. | Gain the cancellation stage; a test of a canceled message awaits it. |
| **Dispatcher fast path** | Skips `PostLifecycle` work when no receptor or tag is registered for it. | The same check, for the cancellation stage: a message type with nothing registered at it pays nothing. |

### Named locks {#named-locks}

D31: an operation that holds a named lock **is** a cancellation scope. Canceling it cancels all work in flight under
it, wherever that work is, and releases the lock at the cancel.

**How the grant and the scope relate: one operation id, two carriers that travel together.** A holding's grant
already rides every message the operation causes, in the hop metadata under `whizbang.locks`, as
`[{"t": token, "l": lock, "o": operation}]`, and it travels with the cascade, which is the inheritance rule of the
cancellation chain. The operation's scope is an ordinary stamp in that chain whose `Id` is the grant's `o`:

- **Opened where the lock is taken.** The lock gate acquires after the receptor interceptors admit the receptor and
  before the receptor runs, in the receptor's own scope. At that point it appends the operation's stamp to the
  ambient chain, beside the grant it adds to `LockGrantCarrier`. A redelivery that re-enters its holding re-enters
  the same scope. The stamp carries no expiry (the operation is cancelable for as long as it holds the lock), so
  every message of the operation carries the same stamp whichever delivery produced it.
- **No second representation.** The grant is not turned into a stamp and no stamp field is added to the grant. The
  stamp is the one envelope representation of a scope (D8), so the operation is enforced by the shared enforcement
  points, lookups, authorizer and lifetime rule, with no lock-specific path. The grant keeps its one job: carrying
  the fencing token.
- **Tied by the id.** From a holding, the scope's reference is built from its own row (the operation id, the owner
  tenant, `acquired_at`). From a canceled scope, its holdings are the ones recorded with its match key (below).
- **Canceled through the API that owns it,** like the other framework scopes: `ILocks.CancelOperationAsync(
  operationId, reason, cancellationToken)` in the service that owns the holding builds the reference and calls the
  shared cancel. Any service holding the reference can call `ICancellationScopes.CancelAsync`.
- **A saga's holdings** (`[HoldsLock<T>]`) belong to the saga run's scope; canceling the run already releases them
  in `BaseSagaService`, and now also cancels the work under them.

An operation nested in a wider scope is canceled when the wider scope is (D11), so each holding records the match
keys of its whole chain at the grant, not only its own.

#### How a cancel ends a holding, with the standing rule unchanged {#standing-rule}

Whether a holding still holds is decided by one rule, `_wh_lock_standing(token)`, which the fence
(`wh_lock_assert`, `wh_lock_is_held`), the renewals, the takeover and the reaper all ask; a guard test
(`CoordinationSourceGuardTests.ANamedLockHolding_IsJudgedByTheOneStandingRuleAsync`) fails when any other function
asks whether a holding is carried or compares a lease. The rule is asked on hot paths (every fenced step, every
renewal), and for a holding within its lease it reads the holding by its primary key and stops. **A cancel adds no
read to the rule.** A canceled operation's holding is not judged; it is ended, the way a release or a force ends
one, and the rule's existing first answer covers everything asked afterward: a token with no holding does not hold
and is carried by nothing.

Two things make that complete: the cancel ends the holdings that exist, and the grant refuses to create one for a
scope that is already canceled.

1. **The holding records its scope.** `wh_lock_holdings` gains `scope_match_keys UUID[] NULL`, indexed, written by
   `_wh_lock_hold` in the insert it already makes (it already writes the four positions there). It holds the match
   keys of the operation's scope and of every scope enclosing it. It is null for a session holding and the
   operating mode's, which are not operations.
2. **The cancel ends the holdings it finds.** The transaction that writes the cancellation record (the issuer's,
   and each receiving service's) ends every holding recorded with that match key, with the reason `canceled`,
   through the statement a release uses, so the key goes to its waiters in the same statement. In a service that
   owns no such holding it finds nothing. This is an end with a stated cause, as `released`, `forced` and
   `compensated` are. It does not ask whether the holding is carried and does not read a lease, so it is not a
   second judgment and the guard test holds as written, with nothing added to what the rule may read.
3. **A fresh grant refuses a canceled scope.** `_wh_lock_hold`, when it is about to insert a new holding with
   scope keys, checks `wh_cancellations` for those keys in the same statement and grants nothing if one is
   canceled. The gate reports the refusal as a cancel: the message completes as canceled, no receptor runs, and the
   instance adds the scope to its memory lookup at once.
4. **The two are serialized on the scope key.** The grant and the cancel each take a transaction-level advisory
   lock on the match key (the grant for each key of its chain, in key order). Without it a grant and a cancel
   committing at the same moment could each miss the other. It is an in-memory lock with no I/O, taken only by a
   fresh grant of an operation's or a saga's holding and by a cancel.

**Does any case need a read when the rule is asked?** Each was worked through; none does.

| Case | What happens | Read on the rule's path |
|---|---|---|
| **A holding that exists when the record is written** (the issuer's transaction) | Ended in that transaction (step 2). Anything that asks the rule afterward finds no holding. | None |
| **A record that arrives later, by the notice,** in the lock's database | The receiving transaction writes the record and runs the same end. Until the notice arrives the holding holds: the record is not in that database, so no read there could have found it. That window is the cross-service staleness the page already states. | None |
| **A holding granted after the record exists.** A message of the canceled operation normally never reaches the lock gate, because its enforcement point cancels it first. It can reach the gate in one window: a standard scope whose record is in the database but not yet in this instance's memory (at most `PollInterval`). The old holding is already gone, so the gate would make a fresh grant. | Refused at the grant (step 3). | None. One check in the grant's own statement |
| **A redelivery that re-enters its holding** | A holding that still exists was not canceled in this database, or it would have been ended. Re-entry makes no check. If a cancel commits just after, it ends the holding and the receptor is a running receptor whose token is canceled. | None |
| **A grant and a cancel at the same instant** | Serialized on the scope key (step 4): either the grant sees the record and refuses, or the cancel sees the holding and ends it. | None |
| **The in-memory store** | It has no database to read. The lock store contract gains the same two operations: end the holdings recorded with a key, and refuse a fresh grant for a key it was told is canceled (it keeps those keys until they expire). `LockStoreContractTests` runs both stores against the same tests. | None |
| **A saga's holding** (`[HoldsLock<T>]`, renewed by the watchdog) | Granted through the same `_wh_lock_hold`, so it records keys, is ended by the cancel and is refused when canceled. A renewal after the cancel finds no holding, as after a release. | None |
| **A session or operating-mode holding** | Null keys. Never ended by a cancel, never checked at its grant. | None |
| **After the record is removed** (the cancel's retention has passed) | Nothing remembers the cancel: a fresh grant for that operation is made. | None |
| **A holding granted by an instance of an earlier release** during a rolling deploy | It passes no keys, so its holding has a null column: a cancel does not end it, and it ends as it does today (its ending event, or its lease). | None |

So the rule keeps its four standings and its cost, and no standing is added:

- **Stored events, pending rows and work in other services of a canceled operation do not carry its grant** (D31)
  by the rule's first answer: the holding is gone, and a token with no holding is carried by nothing. For a canceled
  scope nothing counts as live work (D32) because there is no holding to carry.
- **The fence, a renewal, a takeover and the reaper agree in whichever order they run,** as they do after a
  release: the holding is gone for all of them.

**Cost, per path.**

| Path | Added by a cancel |
|---|---|
| The rule asked about a holding within its lease (a fenced step, `wh_lock_assert`, `wh_lock_is_held`, a renewal) | Nothing. It reads the holding by its primary key and stops at the lease, as today. |
| The rule asked about a holding past its lease (the reaper, a takeover, a late renewal) | Nothing. The carried probe is unchanged. |
| A fresh grant of an operation's or a saga's holding | One primary-key probe of `wh_cancellations` per scope in its chain, inside the statement that already inserts the holding; one advisory lock per key; one more column and its index entries in that insert. |
| A re-entry, a release, a force | Nothing. A release or a force removes the holding's index entries with the row. |
| Writing a cancellation record | One index lookup of `wh_lock_holdings` by the key, and the end of what it finds (usually nothing); one advisory lock. |
| A session or operating-mode holding, at any point | Nothing. |
| The claim, fetch, emit and completion paths | Nothing. |

#### Why it is safe to release before the leftover work is discarded {#release-before-drain}

The lock is released at the cancel while rows of the canceled operation may still sit in outboxes, on the broker and
in inboxes. That is safe for work that has not started, and for fenced work, for three reasons:

1. **Leftover work cannot run.** Every message of the operation carries its stamp. Whenever it reaches an
   enforcement point (an outbox drain, an inbox dispatch, a local dispatch, a stage) it completes as canceled and no
   receptor is started. It does not need the lock, because it does nothing.
2. **A fenced step fails its fence.** A `[RequiresLock<T>]` step asks the rule before its receptor runs, finds no
   holding, and is
   refused with `lock-lost`. It would have been canceled first in any case.
3. **A fenced write fails its fence.** `wh_lock_assert(token)` raises `WHL01` in the write's own transaction, and
   `ILocks.IsHeldAsync(token)` answers false, from the moment the record exists in the lock's database.

**An unfenced receptor already running under the old grant** is the one thing that can still act:

- Its `CancellationToken` is canceled as soon as its instance learns of the cancel. A receptor that honors the token
  stops.
- A receptor that ignores the token runs to its end (D3). The lock may already belong to the next holder, so its
  unfenced writes can land beside that holder's for the rest of its run. What it dispatches is canceled.
- The same is true of a message of the operation that reaches a receptor in another service during that service's
  staleness window, before its cancellation record arrives.

This needs nothing new. It is the exposure an unfenced receptor already has when its holding is forced or its lease
runs out, and the library's answer is the one it gives there: a write that must not land after its holding was lost
carries the token and checks it with `wh_lock_assert`. The cancel does not wait for such a receptor, by D31. The
released lock page must say so beside the fencing section: a cancel guarantees exclusion for fenced writes and
fenced steps, and for unfenced code only as far as that code honors its token.

#### When only an inner scope is canceled {#inner-scope-canceled}

D35, by the principle: **canceling an inner token cancels the work using that token and nothing else.** A scope
opened inside a lock-holding operation can be canceled while the operation goes on. The operation's own scope is
not canceled, so:

- **Its holding is not ended**, and nothing about the lock changes. The lock's standing and its passive renewal are
  exactly today's: `_wh_lock_standing` and the carried probe are not touched.
- **The canceled pieces are simply finished rows.** A row completed as canceled is treated by the probe exactly as
  any other completed row is today. No rule is added for canceled work, and none for stored events.
- **An ending event in the canceled inner scope** is still published as a fact and still releases the lock, at
  `PostCancellationInline`, because the operation said it ended.
- **The lock is released by a cancel only when the operation's own scope, or one enclosing it, is canceled**
  (above): the resource goes because its owner was canceled, not through a separate rule.

An earlier revision of this page changed what the carried probe counts after an inner cancel (D29, D33). D35
removes that: it was a rule about what else a cancel affects, and the model has no such rule.

### Tag hooks {#tag-hooks}

Tag hooks are not receptors, and a hook registered with no `FireAt` fires "at all stages"
(`TagHookRegistration.DefaultFireAt` is null). For the cancellation stage that default does not apply (D20):

- **No hook fires at a skipped stage**, as none fires for a refused command today.
- **A hook fires at the cancellation stage only if its registration names it**
  (`FireAt = LifecycleStage.PostCancellationInline` or `PostCancellationDetached`). "All stages" means every stage
  but the cancellation pair, so an existing hook never reports a cancel as a completion by accident.
- **The built-in hooks handle a cancel explicitly.** `OpenTelemetrySpanHook` and `OpenTelemetryMetricHook` are
  registered at the cancellation stage by the framework: the span ends with a canceled status and the scope id as an
  attribute, and the metric is recorded with a `canceled` outcome dimension.
- **`TagContext` gains `Cancellation`** (the same `LifecycleCancellation`, null at every other stage), so a hook
  that names the stage can report what was canceled and why.

An application hook that notifies a client on a terminal stage (the collective path's completion notification is
one) sends nothing for a canceled message until it also registers at the cancellation stage. That is the intended
reading of D20, and the upgrade note for it belongs in the released page.

Adding the pair touches every place that lists stages: `LifecycleStageExtensions.IsDetached` and `IsInline` (a
missed detached member runs inline), `CompileTimeMessageClassification.IsInboxHandler`, the completion check in
`LifecycleTrackingState`, the dispatcher's fast-path checks, `OwnStreamLensReadAnalyzer`'s list of stages that run
after the fold, and the stage count the tests and the
[Lifecycle Stages](../v1.0.0/fundamentals/lifecycle/lifecycle-stages.md) page assert. The stage is left out of
`InboxDispatchWorker`'s gated stages, or it would be skipped by the gates it reports on. The Destruction stages
record the trap to avoid: they "could be declared and registered but nothing ran them". A test per owner path
proves a receptor registered at the stage runs.

## The saga cancellation hook {#saga-cancellation-hook}

D21: when a saga's item or deadline is canceled by an **enclosing** scope (a scope the saga was started inside, not
the saga run's own), the run itself was not canceled. The saga is told, outside the scope, and its author decides:
compensate, continue or abandon.

Without this the run cannot end by itself. The source shows why: an item counts as settled only when it is
`Completed` or `Failed` (`Completed + Failed >= Total` in `BaseSagaService`, `BaseSagaModel.TryComplete` and
`SagaItemCompletionReconciler`), a canceled item command emits no terminal event, and the recovery handlers at
`PostAllPerspectivesInline` do not run for a canceled message. The run would sit `Running`, then `Stalled`, until
its `AbandonAfter` elapsed.

When the saga's own run scope is canceled the hook is not involved: that is `CancelSagaAsync`, which already ends
the run.

### Declaring the response

The saga API declares behavior with attributes on the `[Saga]` partial class, each with `On...` properties whose
value is an enum (`[SignalsOutcome(OnCompletedWithFailures = SagaOutcome.Commit)]`,
`[HoldsLock<T>(OnLost = SagaLockLoss.Rollback)]`), registered by a generated module initializer into a static
registry keyed by the saga's name. The cancellation response follows that convention:

```csharp{title="Declaring what a saga does when its work is canceled from outside" description="An attribute on the saga, in the style of SignalsOutcome and HoldsLock: a response for a canceled item, a response for a canceled deadline, and how a continued canceled item is counted." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","Sagas"] framework="NET10"}
public enum SagaCancellationResponse {
  Compensate = 0,  // end the run now and signal its rollback (the default)
  Continue = 1,    // settle the canceled item or drop the canceled deadline, and carry on
  Abandon = 2,     // end the run now as abandoned
}

public enum SagaCanceledItemCount {
  Canceled = 0,  // the item is settled and is not a failure (the default)
  Failed = 1,    // the item counts as a failed item
}

[Saga("BulkImport", AbandonAfter = "1.00:00:00")]
[SignalsOutcome]
[RespondsToCancellation(
  OnItemCanceled = SagaCancellationResponse.Continue,
  CountCanceledItemAs = SagaCanceledItemCount.Failed,
  OnDeadlineCanceled = SagaCancellationResponse.Compensate)]
public partial class BulkImportSaga;
```

| Response | What the framework does | Grounded in |
|---|---|---|
| **`Compensate`** | Ends the run through `CancelSagaAsync(ctx, reason)`: `SagaCanceledEvent` under the run's finality claim, locks released, `Canceled` continuations requested, and `SagaRolledBackEvent` signaled for every saga, opted in or not. The author's receptors on `SagaRolledBackEvent` do the compensating. | "The framework signals; it does not compensate." This is the path `SagaLockLoss.Rollback` already takes. |
| **`Continue`** | For an item: settles the item so the run can still reach its end, counted as the saga declares ([below](#counting-a-continued-item)). For a deadline: drops that deadline; the run goes on without it. | `SagaLockLoss.Continue`. |
| **`Abandon`** | Ends the run through the path the abandon deadline takes (`AbandonAtDeadlineAsync`) and signals exactly what it signals (D28): `SagaAbandonedEvent` under the finality claim, `Abandoned` continuations requested, `SagaRolledBackEvent` for every saga, opted in or not, and the closing tick armed. It differs from `Compensate` in the run's final status (`Abandoned`, not `Canceled`) and in which continuations start. | The run's own abandon timeframe, reached early. |

- **The default, when the author declares nothing, is `Compensate` for both.** It is member 0, as `Rollback` is for
  both existing saga policies: a run whose work was stopped from outside should not be left half done.
- **Registration.** The generator writes `SagaCancellationRegistry.Register(sagaName, policy)` into the saga's
  module initializer, so it works with `GenerateService = false` and needs no DI call; the first registration
  stands. A service written without `[Saga]` calls the registry itself.
- **Configuration overrides the declaration**, per saga, with the precedence `AbandonAfter` has:
  the planned keys `OnItemCanceled`, `CountCanceledItemAs` and `OnDeadlineCanceled` beside the saga's `AbandonAfter`
  in the per-saga section of the saga options, resolved in one `SagaOptions` method.
- **An invalid declaration is a build error** (a diagnostic id taken from the registry when it is implemented).

### Counting a continued item {#counting-a-continued-item}

A run reaches its end when its items are settled, and today that means `Completed + Failed >= Total`
(`BaseSagaService`, `BaseSagaModel.TryComplete`, `SagaItemCompletionReconciler`). `SagaItemState.Skipped` is
documented as terminal but no completion test counts it, so it is not a way to settle an item. The saga declares
which of two ways a continued, canceled item is counted (D27):

| `CountCanceledItemAs` | The item | The run, when every item is settled | Under `[SignalsOutcome]` |
|---|---|---|---|
| **`Canceled`** (default) | Takes a new state, `SagaItemState.Canceled`, which is settled and is not a failure. Its terminal event is `SagaItemCanceledEvent`. | `Completed` when no item failed; `CompletedWithFailures` when another item did | Commits when no item failed |
| **`Failed`** | Is failed through the saga's own `FailItemAsync`, with the cancel as its error message. It has the saga's `ItemFailedEvent` and the state `Failed`. | `CompletedWithFailures` | Rolls back, unless the saga declares `OnCompletedWithFailures = SagaOutcome.Commit` |

**The default is `Canceled`, and it is member 0.** This default is deliberately different from the other saga
policies. `SagaOutcomePolicy` rolls back a partly failed run unless the saga says otherwise, `SagaLockLoss` defaults
to `Rollback`, and the cancellation response itself defaults to `Compensate`: each of those picks the cautious
member when the author says nothing. The maintainer chose the other way here, for one reason: **a saga that chose
to continue should commit unless something actually failed.** `CountCanceledItemAs` is read only after the saga, or
its decider, has already answered `Continue`. Counting the item as failed by default would send that run to
`CompletedWithFailures` and, under `[SignalsOutcome]`, to a rollback, which undoes the decision the author just
made. The cautious default is still there, one step earlier: a saga that declares nothing about cancellation gets
`Compensate`, and never reaches the count.

A saga that wants a continued cancel to count against the run says so with `CountCanceledItemAs = Failed`, and then
`OnCompletedWithFailures` decides the outcome as it does for any failed item.

**The shape: a second property, not a second `Continue`.** The alternative was two responses, `Continue` and
`ContinueAsFailed`. A property reads better beside `[SignalsOutcome]` for three reasons:

1. **The two attributes then answer one question each, in the same grammar.** `OnItemCanceled = Continue` says the
   run goes on; `CountCanceledItemAs = Failed` says what that item is; `OnCompletedWithFailures = Commit` says what
   a partly failed run does. Each is an `On...` or `...As` property with an enum value, and the outcome can be read
   off the three without knowing a compound name.
2. **`SagaCancellationResponse` is shared with `OnDeadlineCanceled`,** and a deadline is not counted. A
   `ContinueAsFailed` member would be a value that is meaningless for one of the two properties that take the enum.
3. **Counting is a property of the saga, not of one decision.** A decider returns `Continue()` per item; if it
   could also choose the count per item, one run could hold canceled items counted both ways and its final status
   could not be read from its declaration. D27 says the saga declares it, so the decision struct carries no count.

`SagaItemState.Canceled` is set only by the framework, never through `UpdateItemAsync`. Because it is the default,
every saga gains it: adding it touches each place that counts settled items (the three completion tests above,
`SagaItemAggregate`, `SagaItemTerminalOutcome`, `SagaItemModel.IsTerminal`) and `ISagaItemTerminalReader`, which must
read `SagaItemCanceledEvent` as terminal. A saga projection written before the state exists never sees it unless the
saga dispatches items the saga way and answers `Continue`.

### Dispatching an item {#saga-dispatch}

The saga can only be told which item was canceled if the canceled message says which item it is. Today it does not:
the author sends item commands with `IDispatcher`, with the author's own types, and reports progress afterward with
`ItemsDispatchedAsync(ctx, totalItems, successfullyDispatched, failedToDispatch, ...)` and
`UpdateItemAsync(ctx, itemIdentifier, ...)`. The saga service has no dispatch method and the envelope carries no
item. D26 adds one, on `BaseSagaService` next to those methods, so it is on every generated `Service` and every
hand-written one:

```csharp{title="Dispatching saga items" description="Two public methods on BaseSagaService: one item, or the whole batch with its ItemsDispatched bookkeeping." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","Sagas","Dispatcher"] framework="NET10"}
public readonly record struct SagaItemDispatch<TCommand>(string ItemIdentifier, TCommand Command)
  where TCommand : notnull;

public sealed record SagaItemsDispatchResult(
  int TotalItems,
  int SuccessfullyDispatched,
  int FailedToDispatch,
  IReadOnlyList<string> FailedItemIdentifiers);

// On BaseSagaService<...>:

// Sends one item's command as that item's work.
public Task<IDeliveryReceipt> DispatchItemAsync<TCommand>(
  SagaContext ctx, string itemIdentifier, TCommand command,
  DispatchOptions? options = null, CancellationToken cancellationToken = default)
  where TCommand : notnull;

// Sends every item's command, then publishes ItemsDispatched with the counts.
public Task<SagaItemsDispatchResult> DispatchItemsAsync<TCommand>(
  SagaContext ctx, IReadOnlyList<SagaItemDispatch<TCommand>> items,
  DispatchOptions? options = null, CancellationToken cancellationToken = default)
  where TCommand : notnull;
```

```csharp{title="Starting a saga and dispatching its items" description="The saga way: one call sends the commands, records each item on its envelope, puts them in the run's scope and publishes ItemsDispatched." category="Design" difficulty="BEGINNER" tags=["Cancellation","Sagas"] framework="NET10"}
public sealed class CatalogImportOperations(ImportCatalogSaga.Service saga) {
  public async Task<SagaContext> StartAsync(Guid catalogId, IReadOnlyList<string> productIds, CancellationToken ct) {
    var run = new SagaContext(TrackedGuid.New(), catalogId);
    await saga.InitiateSagaAsync(run, productIds, hookNames: null, ct);

    var items = productIds.Select(id => new SagaItemDispatch<ImportProduct>(id, new ImportProduct(catalogId, id))).ToList();
    await saga.DispatchItemsAsync(run, items, cancellationToken: ct);
    return run;
  }
}
```

What the method does that a bare dispatch does not:

- **Records the item.** The envelope metadata gains a saga item reference (saga name, saga id, entity id, item
  identifier) beside the cancellation chain. It is what the cancellation stage reads to publish
  `SagaItemCanceledEvent`. It marks the dispatched command only: it is not inherited by what that command's
  receptor dispatches, because only the command itself is the item's work.
- **Puts the work in the run's scope.** The command is stamped with the saga run's scope, on top of the chain the
  saga was started in. This is how the run's scope reaches item work at all, so it is what makes canceling the saga
  cancel its in-flight items.
- **Does the bookkeeping.** `DispatchItemsAsync` counts what was sent and what failed to send and publishes the
  saga's `ItemsDispatched` event itself, replacing the hand-counted `ItemsDispatchedAsync` call. An item whose
  command could not be sent is failed with `FailItemAsync` and named in the result.
- **Refuses a closed run** with `SagaRunClosedException`, and rejects an identifier the run was not initiated
  with, as the other item methods do.

It sends through `ISagaEventEmitter`, which gains a send method; `DispatcherSagaEventEmitter` implements it over the
dispatcher, so a hand-written saga with its own emitter keeps working.

**It is the least-resistance path.** It is one call where there were two or more (the dispatches, then the counts),
it is on the service the author already holds, and the released saga pages teach it first. Nothing else has to be
remembered for cancellation to work: no attribute on the command, no interface to implement, no scope to open.

**An item command dispatched the old way** (with `IDispatcher`, then `ItemsDispatchedAsync`) keeps working exactly
as it does today. It is simply not reported as an item:

- it carries no saga item reference, so if it is canceled the cancellation stage fires for it as for any message
  and the saga is not told;
- it is not in the run's scope unless the author put it there, so canceling the saga does not cancel it in flight;
- its run behaves as a run does today when an item never answers: it stalls, and ends at `AbandonAfter`.

### Deciding in code

A fixed response is not always enough: the right answer can depend on which item was canceled, or how far the run
got. The author decides in code through a decider type, named by the generic form of the attribute. A `[Saga]`
author cannot override a method for this, because the generated `Service` is sealed, so the extension point is a
type the generator registers:

```csharp{title="Deciding per item in code" description="A decider named by the generic attribute form; it returns a decision value and can fall back to the declared response." category="Design" difficulty="ADVANCED" tags=["Cancellation","Sagas"] framework="NET10"}
public readonly record struct SagaCancellationDecision {
  public SagaCancellationResponse Response { get; private init; }
  public string? Reason { get; private init; }

  public static SagaCancellationDecision Compensate(string? reason = null) => new() { Response = SagaCancellationResponse.Compensate, Reason = reason };
  public static SagaCancellationDecision Continue() => new() { Response = SagaCancellationResponse.Continue };
  public static SagaCancellationDecision Abandon(string? reason = null) => new() { Response = SagaCancellationResponse.Abandon, Reason = reason };

  // The declared response, as a decision: what a decider returns to defer to the declaration.
  public static SagaCancellationDecision Declared(SagaCancellationResponse declaredDefault) => new() { Response = declaredDefault };
}

public sealed record SagaItemCanceledContext(
  SagaContext Saga,
  string SagaName,
  string ItemIdentifier,
  CancellationScopeRef CanceledScope,       // the enclosing scope that was canceled
  string? Reason,
  BaseSagaModel? Projection,                // the run so far: completed, failed, total
  SagaCancellationResponse DeclaredDefault);

public sealed record SagaDeadlineCanceledContext(
  SagaContext Saga,
  string SagaName,
  string DeadlineName,
  DateTimeOffset DueAt,
  CancellationScopeRef CanceledScope,
  string? Reason,
  SagaCancellationResponse DeclaredDefault);

public interface ISagaCancellationDecider {
  // Both default to the declared response, so a decider overrides only what it decides.
  ValueTask<SagaCancellationDecision> OnItemCanceledAsync(
      SagaItemCanceledContext context, CancellationToken cancellationToken = default) =>
    ValueTask.FromResult(SagaCancellationDecision.Declared(context.DeclaredDefault));

  ValueTask<SagaCancellationDecision> OnDeadlineCanceledAsync(
      SagaDeadlineCanceledContext context, CancellationToken cancellationToken = default) =>
    ValueTask.FromResult(SagaCancellationDecision.Declared(context.DeclaredDefault));
}

[Saga("BulkImport", AbandonAfter = "1.00:00:00")]
[RespondsToCancellation<BulkImportCancellationDecider>(OnDeadlineCanceled = SagaCancellationResponse.Compensate)]
public partial class BulkImportSaga;

public sealed class BulkImportCancellationDecider : ISagaCancellationDecider {
  public ValueTask<SagaCancellationDecision> OnItemCanceledAsync(
      SagaItemCanceledContext context, CancellationToken cancellationToken = default) {
    // Losing an optional file is fine; losing the manifest is not.
    return ValueTask.FromResult(context.ItemIdentifier == "manifest"
      ? SagaCancellationDecision.Compensate("the manifest import was canceled")
      : SagaCancellationDecision.Continue());
  }

  // OnDeadlineCanceledAsync is not overridden: a canceled deadline takes the declared response.
}
```

- **The shape follows the decision hooks the library has**: an `On...Async(context, cancellationToken)` method
  returning a `readonly record struct` with an action enum and static factories (`IScheduleFireHook` and
  `FireDecision`), with the declared default on the context so the code can defer to it (`IDestructionHook` and
  `DestructionContext.DeclaredDefault`).
- **No reflection.** The generic attribute names the type at compile time; the generator registers it as scoped in
  the generated `Add{Saga}()` and the generated service resolves it by type.
- **Hand-written services** get the same two methods as `protected virtual` members of `BaseSagaService`, whose
  default asks the registered decider and otherwise returns the declared response.
- **A decider that throws** is logged with the saga, the item or deadline and the exception, and the declared
  response is applied. The failure is never swallowed and never leaves the run undecided.
- **The name avoids "hook"**: in the saga API a hook is a named unit of work bracketed by `HookStarted` and
  `HookCompleted` events (`TryRunHookAsync`).

### How the saga is told

```mermaid{caption="An item command canceled by an enclosing scope: the service that found the cancel reports it outside the scope, the saga's service decides, and the decision takes an existing saga path."}
sequenceDiagram
  participant W as Service that found the cancel
  participant S as Saga service
  participant D as Decider or declared response
  W->>W: item command completes as canceled
  W->>W: PostCancellationInline (outside the scope)
  W->>S: SagaItemCanceledEvent (published once, no chain)
  S->>S: received at PreInboxInline
  S->>D: OnItemCanceledAsync(context)
  D-->>S: Compensate, Continue or Abandon
  S->>S: CancelSagaAsync, settle the item, or abandon
```

1. **Where it starts.** At `PostCancellationInline` of the canceled item command, in whichever service found the
   cancel, a framework receptor checks two things: the message carries a saga item reference (it was sent with
   the [saga dispatch method](#saga-dispatch)), and the canceled scope is not the saga run's own (the run's stamp
   is in the chain and is not the canceled one).
2. **What is published.** A framework event, `SagaItemCanceledEvent` (concrete, deriving from `SagaEventBase`, with
   a pinned id, its contract `ISagaItemCanceledEvent : ISagaItemEvent` adding `CanceledScopeId` and `Reason`). For a
   deadline, `SagaDeadlineCanceledEvent`, a run event registered with the other framework run events
   (`SagaFrameworkEventStreamIds`, `SagaRunStreams`). Cancellation-stage receptors run outside the canceled scope
   (D23), so the event carries no chain and cannot itself be canceled.
3. **Once.** It is published through `ISagaEventEmitter.PublishOnceAsync` under a claim keyed by the saga id, the
   item identifier (or deadline name) and the canceled scope id, as the system in the saga's tenant, the way the
   framework publishes its other self-addressed saga events.
4. **Where it is received.** By the saga's service at `PreInboxInline`, the stage the tick, abandon-deadline,
   reclaim and cancel handlers use so a self-published message still reaches them: a generated
   `SagaItemCanceledHandler` and `SagaDeadlineCanceledHandler` for a `[Saga]`, and a router for a hand-written
   service (`AddSagaService`), with a default-bodied method on `ISagaWatchdogParticipant`. A service that does not
   own the saga drops it, as it drops another saga's `CancelSagaCommand`.
5. **What the saga does with it.** If the run is already final or closed, nothing: there is nothing left to decide,
   and it is not a refusal to retry. Otherwise it asks the decider (or takes the declared response) and applies it
   through the existing path in the table above. `CancelSagaAsync` and the abandon path are idempotent under the
   run's finality claim, so when an enclosing cancel stops twenty items at once the first `Compensate` ends the run
   and the other nineteen find it final.

### Deadlines

After [whizbang#3412](https://github.com/whizbang-lib/whizbang/issues/3412) a saga has two kinds of deadline, and
they are stamped differently on purpose:

| Deadline | Chain it carries | Canceled by an enclosing scope? |
|---|---|---|
| **The run's own backstops** (the completion watchdog tick, the abandon deadline) | `[deadline, saga run]` only | No. They are armed outside the chain the saga was started in, so an enclosing cancel can never remove the thing that ends a stuck run. Only the saga's own cancel reaches them. |
| **A deadline the author names** (`ISagaDeadlineScheduler.SetDeadlineAsync` with the author's event type) | `[deadline, saga run]` plus the chain the saga was started in | Yes. If it has already fired and is in flight when the enclosing scope is canceled, its occurrence ends canceled and the saga is told through `OnDeadlineCanceled`. |

A deadline that has not fired when the enclosing scope is canceled is not touched by that cancel: nothing is in
flight, and it fires on time. It is canceled only by `CancelDeadlineAsync` or by the saga's own cancel.

## Every path a canceled message can reach {#every-path}

**How the list was derived.** From the library source at the commit above, by four searches, then checked against
the list in D2:

1. every background worker registered in `WorkerPipelineExtensions` (`AddWhizbangWorker`), read for whether it reads
   a stored message;
2. every SQL function in the migrations that reads `wh_outbox`, `wh_inbox`, `wh_event_store`,
   `wh_perspective_events`, `wh_dead_letters` or `wh_schedules`;
3. every call that completes a row (`CompleteOutboxPublishedAsync`, `CommitHandlerBatchAsync`, `ReportFailuresAsync`)
   and every place a row is completed **without** being processed today, which are the comparable cases in the
   "today" column;
4. the `LifecycleStage` enum, the ledger tables and the metric counters.

The searches found paths D2 does not name: the local dispatch path, the two receive workers, startup lifecycle
reconciliation, coalescing, subscription backfill, request/response and perspective waits, multi-stream commands,
parked messages, the audit ledger rebuild and the orphan inbox janitor. **This list is not assumed complete.** Phase 0
adds a guard test that fails when a worker registration or a completion call site is not classified in a cancellation
path catalog, so a path added later cannot be missed silently.

Two facts from the source shape the table:

- **An event is stored before any enforcement point sees it.** On the sending side `store_outbox_messages` writes the
  event store row and the perspective work (`_emit_event_store_chain`) when the message is stored. On the receiving
  side `_wh_emit_received_events` does it at claim and fetch time, before `InboxDispatchWorker` runs.
  `fetch_pending_perspective_events` reads the event store and does not read inbox status. So canceling a row at an
  enforcement point stops receptors and publishing; it does not stop the event being a stored fact that perspectives
  fold, which is what D9 decides. The envelope already has a mode with this meaning: `StateOnly` ("builds state but
  never fires trigger receptors").
- **Terminal stages are fired from more than one place.** `PostAllPerspectives` and `PostLifecycle` are fired by the
  dispatcher, the outbox path, the receive path and the perspective worker, and again by startup reconciliation.
  Under D10 none of them runs a receptor for a canceled message; [the cancellation stage](#cancellation-stage) fires
  instead, and [each mechanism that relied on them](#terminal-stage-dependents) is ended as stated there.
- **A completion without the `EventStored` bit has side effects today** that were written for other cases: a redriven
  dead letter is put on hold for review, and the repair gate reads the event as never handled.

Unless a row says otherwise, the required behavior is identical for both kinds of scope and each test runs once per
kind ([Test plan](#test-plan)).

| # | Path | Today, for a comparable message completed without processing | Required for a message in a canceled scope | Locking test |
|---|---|---|---|---|
| 1 | **Outbox drain** (`OutboxDrainWorker`, `OutboxPublishWorker`) | A schedule occurrence the pre-fire hook skips or cancels completes like a published row; no outbox stage fires. The bulk loop of `OutboxPublishWorker` has no gate call. `OutboxPublishWorker` fires `PostLifecycle` after publishing. | Checked on every publish loop, including the bulk loop. A command or other non-event row is not published and completes as canceled. An event row is published as a fact, marked canceled, and completes as published with the canceled outcome recorded. No `PreOutbox`, `PostOutbox` or `PostLifecycle` receptor runs for either; the cancellation stage fires when the outbox path owns the terminal stage. Long-running: the answer comes from the fetch. | `OutboxDrain_CommandInCanceledScope_IsNotPublished_CompletesCanceledAsync`, `OutboxDrain_EventInCanceledScope_IsPublishedAsAFact_MarkedCanceledAsync`, `OutboxPublishBulkLoop_ScopeCanceled_IsGatedAsync`, `OutboxPath_CanceledRow_FiresPostCancellationOnce_AndNoOutboxStageAsync` |
| 2 | **Receive boundary** (`TransportConsumerWorker`, `ServiceBusConsumerWorker`, `store_inbox_messages`) | A message nobody consumes is stored already settled (`Stored \| Published`, `error = 'discarded on receive: ...'`, empty body) and is never event-stored. `ServiceBusConsumerWorker` begins lifecycle tracking. | Not an enforcement point: the message is stored normally and canceled at inbox dispatch, so an event is still stored as a fact and the receive transaction gains no lookup. The canceled mark on a received event is preserved on the stored row. Tracking begun here ends with the cancellation stage or `AbandonTracking`. | `Receive_ScopeCanceled_StoresTheMessage_AndInboxDispatchCancelsItAsync`, `Receive_EventMarkedCanceled_KeepsTheMarkAsync` |
| 3 | **Inbox dispatch** (`InboxDrainWorker` fetch, `InboxDispatchWorker`) | The no-consumer, disabled-subsystem and control-plane gates complete the row with `Status \| Published` and fire no inbox stage. For an event no perspective applies, the inbox fires the terminal stages. | No receptor runs; the row completes `Stored \| Canceled`. A message that arrived marked canceled is canceled without a lookup. The inbox fires the cancellation stage when it owns the terminal stage (no local perspective applies the type); otherwise it records the outcome and leaves the stage to the perspective worker. Long-running: the answer comes from the fetch. | `InboxDispatch_ScopeCanceled_RunsNoReceptor_CompletesCanceledAsync`, `InboxDispatch_EventMarkedCanceledBySender_IsCanceledWithNoRecordAsync`, `InboxDispatch_CanceledMessageWithNoPerspective_FiresPostCancellationOnceAsync` |
| 4 | **Local dispatch** (`Dispatcher`) | The policy can let a dispatch through without running anything (`_nothingToDoReceipt`). `PostLifecycle` fires after the handler when a receptor or tag is registered for it, unless a local perspective will. | No local receptor runs for a stamped message whose scope is canceled. `SendAsync` and `PublishAsync` still store the message with its chain; a caller awaiting a result receives `DistributedOperationCanceledException`. For a local-only dispatch the dispatcher fires the cancellation stage in place of `PostLifecycle`. Long-running: one read of the record by key. | `LocalDispatch_ScopeCanceled_RunsNoReceptorAsync`, `LocalInvoke_ScopeCanceled_ThrowsDistributedOperationCanceledAsync`, `LocalOnlyDispatch_Canceled_FiresPostCancellationOnce_NotPostLifecycleAsync` |
| 5 | **Running receptor**, every invocation path | A receptor's token is canceled only by host stop or the lease deadline; local generated invokers pass no token. | The token is canceled; outcomes as in [A running receptor](#a-running-receptor). After it returns or throws, no later stage receptor starts and the cancellation stage fires, with `HandlerRan` telling the two cases apart. | `RunningReceptor_ScopeCanceled_TokenIsCanceledAsync` (per invocation path), `RunningReceptor_IgnoresToken_RunStands_AndItsDispatchesAreCanceledAsync`, `RunningReceptor_IgnoresToken_LaterStagesDoNotRun_PostCancellationFiresAsync` |
| 6 | **Perspectives** (`PerspectiveWorker`, `fetch_pending_perspective_events`) | Fold every stored event, whatever happened to the inbox or outbox row; fire `PrePerspective` and `PostPerspective` around each fold, then `PostAllPerspectives` and `PostLifecycle` once all have folded, then write the completion marker. | A stored event is folded: no perspective is skipped because of a cancel, and each fold still signals its completion. No `PrePerspective`, `PostPerspective`, `PostAllPerspectives` or `PostLifecycle` receptor runs. After the last fold the worker fires the cancellation stage once and writes the marker with outcome canceled. It learns the event is canceled from the durable outcome or the canceled mark, and for a cancel no other point has recorded yet from the enforcer. For a long-running stamp that is one read of `wh_cancellations` by key, made only for an event that carries such a stamp and has no recorded outcome (D22). | `Perspective_EventInCanceledScope_IsAppliedAsync`, `Perspective_EventInCanceledScope_RunsNoStageReceptorAsync`, `Perspective_AfterTheLastFold_FiresPostCancellationOnce_AndWritesTheCanceledMarkerAsync`, `Perspective_LongRunningStamp_ReadsTheRecordByKey_AndOnlyForSuchEventsAsync` |
| 7 | **Rewind and rebuild** (`RewindAndRunAsync`, `PerspectiveRebuilder`) | Read the event store only; never read inbox or outbox rows. Receptors fire for "new" events, and only `FireDuringReplay` ones otherwise. | A rebuild or rewind yields exactly the rows the live run yielded, before and after the cancellation record expires. No receptor runs during replay for an event recorded as canceled, `FireDuringReplay` or not, and the cancellation stage does not fire again. | `Rebuild_AfterCancel_EqualsLiveModelAsync`, `Rebuild_AfterTheRecordExpired_EqualsLiveModelAsync`, `Replay_OfACanceledEvent_RunsNoReceptor_AndDoesNotFirePostCancellationAgainAsync` |
| 8 | **Startup reconciliation** (`PerspectiveWorker`, `OrphanedLifecycleEventsSql`) | Fires `PostAllPerspectives` and `PostLifecycle` for events of the last 30 minutes with no completion marker whose perspectives have all caught up. | A canceled message's marker (outcome canceled) suppresses it. With no marker (a crash between the fold and the marker) it reads the durable canceled outcome and fires the cancellation stage, never the skipped stages. | `StartupReconciliation_CanceledMarker_FiresNothingAsync`, `StartupReconciliation_CanceledEventWithNoMarker_FiresPostCancellation_NotTheTerminalStagesAsync` |
| 9 | **Retries** (failure backoff, `scheduled_for`) | A failed row is rescheduled at `now + 30 s * 2^attempts`, capped at 5 minutes, up to the maximum attempts. | A row waiting on a retry is checked when it is next fetched and completes as canceled with no further attempt. A cancel is never counted as an attempt. | `Retry_ScopeCanceledWhileWaiting_CompletesCanceled_NoFurtherAttemptAsync` |
| 10 | **Lease expiry and reclaim** (`claim_orphaned_outbox`, `claim_orphaned_inbox`) | A row whose holder died is reclaimed while `processed_at IS NULL`. | A canceled row has `processed_at` set and is never reclaimed. A row reclaimed after its holder died is checked by the next fetch. | `Reclaim_CanceledRow_IsNeverReclaimedAsync` |
| 11 | **Dead letters** (`move_to_dead_letters`, `wh_dead_letters`) | A row past its attempts is moved to `wh_dead_letters`. | A canceled row is never dead-lettered. A message already in `wh_dead_letters` is not touched by a cancel. | `Cancel_DoesNotDeadLetterAsync`, `Cancel_LeavesExistingDeadLettersUntouchedAsync` |
| 12 | **Dead-letter recovery** (`DeadLetterRecoveryWorker`, `wh_recover_dead_letter`, canary, cohort and generation replays) | A redriven message re-enters through the normal store functions. A redriven inbox message completed without the `EventStored` bit and not in the event store becomes `HoldForReview` ("completed without being processed"). [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410), as built, returns the dead letter of an occurrence its schedule cancel canceled to hold for review. | A redriven message in a scope whose cancel is still remembered completes as canceled and its dead letter is settled with a distinct **canceled** disposition (as `mark_dead_letter_discarded` settles a discard), never `HoldForReview` and never `Recovered`. The disposition is the same everywhere (D30): once this is built, the schedule cancel of #3410 also settles the dead letter of an occurrence it canceled as canceled. That changes what #3410 does today. Once the cancel is no longer remembered (its retention, or the caller-opened scope's lifetime, has passed) a redriven message is processed (D6). | `Redrive_ScopeCanceled_SettlesTheDeadLetterAsCanceledAsync`, `ScheduleCancel_OccurrenceRecoveredFromDeadLetters_SettlesItsDeadLetterAsCanceled_NotHoldForReviewAsync`, `Redrive_AfterTheCancelIsForgotten_ProcessesAsync` |
| 13 | **Broker dead-letter import** (`TransportDeadLetterDrainWorker`, `wh_import_dead_letter`) | Imports the broker's dead letters into `wh_dead_letters`. | Unchanged: import does not process. The stamp is preserved so recovery (row 12) can enforce it. | `BrokerDeadLetterImport_PreservesTheStampAsync` |
| 14 | **Integrity check** (`IntegrityCheckpointWorker`, `IntegrityAuditWorker`, `IntegrityLedgerRecheckWorker`) | Compare per-stream and per-type digests between the origin and each consumer; a missing event is a gap. | A cancel never produces a gap: an event in a canceled scope is published, stored and folded like any other (D9), so the digests agree and nothing is excluded. A canceled command is not an event and is not in a digest. | `Integrity_AfterCancel_ReportsNoGapAsync` |
| 15 | **Repair** (`RepairDrainWorker`, `RequestRedeliveryCommand`, `RedeliveryPump`, `RepairReceptorGate`) | The origin's `RedeliveryPump` publishes a bundle straight to the transport, with no outbox row. `RepairReceptorGate` runs `[RunOnRepair]` receptors when `wh_receptor_handled` lacks the event. | A repaired or redelivered copy of a canceled message never runs a receptor: `wh_receptor_handled` records the canceled outcome, so the gate reads it as handled. This holds after the cancellation record expired. | `Repair_OfACanceledEvent_RunsNoReceptorAsync`, `Repair_AfterTheRecordExpired_RunsNoReceptorAsync` |
| 16 | **Retention and cleanup** (`wh_perform_maintenance`, `MaintenanceWorker`) | Purges outbox and inbox rows on `processed_at IS NOT NULL`, whatever the status; debug mode keeps them. Dedup rows are kept for their own retention. | A canceled row is purged on the same schedule and kept in debug mode, with its canceled status readable. Its dedup row is kept, so a redelivery of the same message is deduplicated and not processed. `wh_cancellations` rows are deleted past `expires_at + RecordRetentionMargin`. | `Maintenance_PurgesCanceledRowsOnSchedule_KeepsThemInDebugModeAsync`, `Maintenance_RemovesExpiredCancellationRecordsAsync`, `Redelivery_OfACanceledMessage_IsDeduplicatedAsync` |
| 17 | **Orphan inbox janitor** (`purge_orphan_inbox`) | Deletes unleased, unprocessed rows of unhandled types. | Unchanged for rows it owns; a canceled row is processed and is not its concern. | `OrphanInboxJanitor_IgnoresCanceledRowsAsync` |
| 18 | **Sagas** (`BaseSagaService`, `SagaCancelRouter`, watchdog and abandon ticks, `SagaItemCompletionReconciler`, `PostgresClosedRunReclaimer`, the generated recovery handlers) | `CancelSagaAsync` publishes `SagaCanceledEvent`, releases locks, publishes the rollback and arms a closing tick; in-flight work carries on. An item is settled only when `Completed` or `Failed`; a canceled item command emits no terminal event, so the run stalls until `AbandonAfter`. The recovery handlers run at `PostAllPerspectivesInline`; the tick and cancel handlers at `PreInboxInline`. | **The run's own scope canceled:** canceling a saga run also cancels its scope. `SagaCanceledEvent`, the rollback, the closing tick and `CancelSagaCommand` are dispatched outside every scope, so the cancel cannot cancel its own cleanup. **An enclosing scope canceled:** the saga is told once per canceled item through `SagaItemCanceledEvent`, outside the scope, and applies the declared or decided response ([the saga cancellation hook](#saga-cancellation-hook)): `Compensate` (the default) ends the run and signals its rollback; `Continue` settles the item, counted as the saga declares (the new `Canceled` state by default, or `Failed`); `Abandon` ends the run as abandoned and signals what the abandon deadline signals. Item work is known as an item because it was sent with `DispatchItemAsync` or `DispatchItemsAsync`, which also put it in the run's scope; an item command sent with `IDispatcher` is not reported and behaves as today. A run whose items were dispatched the saga way never waits for `AbandonAfter` because of a cancel. | `SagaCancel_CancelsInFlightWorkInEveryServiceAsync`, `SagaCancel_ItsOwnCleanupIsOutsideTheScopeAsync`, `EnclosingCancel_ItemCanceled_SagaIsToldOnce_OutsideTheScopeAsync`, `EnclosingCancel_NothingDeclared_CompensatesAsync`, `DispatchItems_RecordsEachItem_StampsTheRunScope_AndPublishesItemsDispatchedAsync`, `DispatchItem_OnAClosedRun_IsRefusedAsync`, `ItemDispatchedWithIDispatcher_Canceled_SagaIsNotToldAsync`, `SagaCancel_CancelsItemsDispatchedTheSagaWayAsync`, `EnclosingCancel_Continue_CountedAsCanceledByDefault_RunEndsCompleted_AndCommitsAsync`, `EnclosingCancel_Continue_CountedAsCanceled_AnotherItemFailed_RunEndsCompletedWithFailuresAsync`, `EnclosingCancel_Continue_DeclaredCountAsFailed_RunEndsCompletedWithFailures_AndRollsBackAsync`, `SagaCanceledItemCount_DefaultIsCanceledAsync`, `EnclosingCancel_DeclaredAbandon_SignalsTheRollbackAndAbandonedContinuationsAsync`, `EnclosingCancel_DeclaredAbandon_RunEndsAbandonedAsync`, `EnclosingCancel_Decider_DecidesPerItem_AndCanDeferToTheDeclaredResponseAsync`, `EnclosingCancel_DeciderThrows_LogsAndAppliesTheDeclaredResponseAsync`, `EnclosingCancel_ManyItemsAtOnce_RunEndsOnceAsync`, `EnclosingCancel_RunAlreadyFinal_DoesNothingAsync`, `OwnRunCancel_DoesNotInvokeTheHookAsync` |
| 19 | **Saga deadlines** (`ISagaDeadlineScheduler`, after [whizbang#3412](https://github.com/whizbang-lib/whizbang/issues/3412)) | Deadlines are delayed outbox rows today and cannot be moved or canceled. `ISagaDeadlineScheduler` is registered and nothing in the saga framework calls it. | Canceling a deadline, or its saga run, cancels a deadline occurrence that already fired and is in flight. The run's own backstops (watchdog tick, abandon deadline) carry `[deadline, saga run]` only and are never canceled by an enclosing scope. An author-named deadline in flight when an enclosing scope is canceled ends canceled and the saga is told through `OnDeadlineCanceled`. A deadline that has not fired is untouched by an enclosing cancel. | `SagaDeadline_CanceledAfterFiring_DoesNotRunItsReceptorAsync`, `EnclosingCancel_DoesNotCancelTheWatchdogOrAbandonDeadlineAsync`, `EnclosingCancel_AuthorDeadlineInFlight_SagaIsTold_AndAppliesItsResponseAsync`, `EnclosingCancel_DeadlineNotYetFired_StillFiresAsync` |
| 20 | **Composites** (`ICompositeEvent`, `InboxDispatchWorker._fanoutCompositeAsync`, `CompositeInboxFanout`) | A composite is wire-only and is expanded into child inbox rows; `FanoutDirective.Skip` completes one with no children. | A composite in a canceled scope is still expanded, so child events are stored as facts (see row 2); each child carries the stamp and is canceled at its own dispatch. | `Composite_ScopeCanceled_ChildrenInheritTheStamp_AndAreCanceledAsync` |
| 21 | **Coalescing and superseding** (`CoalesceShipWorker`, the superseding reaper) | Folds pending outbox singles into a composite; a coalesced single gets `processed_at` with no status bit. Neither depends on a lifecycle stage: the reaper gates on perspective work, cursors, snapshots and holds. | Members with different chains are never coalesced together. A canceled command single is completed as canceled before coalescing, not folded; a canceled event single is shipped as a fact. Nothing to release at the cancellation stage. | `Coalesce_DoesNotMixScopesAsync`, `Coalesce_SkipsCanceledCommandSinglesAsync` |
| 22 | **Collectives** (`ICollectiveEvent`, `ICollectiveDispatcher`) | Stored as one event with a `__collective__` perspective row; its completion notification rides terminal-stage tag hooks. | As row 6: the stored event is folded, no stage receptor runs, and the cancellation stage fires once. Its notification hook fires only if it names the cancellation stage (row 35). | `Collective_EventInCanceledScope_IsApplied_AndFiresPostCancellationOnceAsync` |
| 23 | **Schedules** (`ScheduleWorker`, `wh_claim_due_schedules`, `_wh_spawn_occurrence`, `ScheduleOccurrencePublishGate`) | An occurrence is spawned into the outbox as an event with no hops; the pre-fire hook runs at drain time and fails open. Canceling the schedule leaves an occurrence a drain has taken up to finish, and it can still retry on failure. | Every occurrence is stamped at spawn with `[occurrence, schedule]`. Canceling the schedule cancels its scope. An occurrence that is in flight (taken up by a drain, on the broker, in an inbox, running, or waiting on a retry) **ends up canceled and is not retried** (D25). A canceled occurrence is completed before the pre-fire hook is asked, so the hook cannot revive it. An occurrence held only by its spawn lease is not this mechanism's: the schedule cancel itself cancels it ([whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410)). | `Occurrence_IsStampedAtSpawnAsync`, `Occurrence_ScopeCanceled_PreFireHookIsNotAskedAsync`, `ScheduleCancel_InFlightOccurrence_EndsCanceledAsync` (per point: drain, broker, inbox, running), `ScheduleCancel_OccurrenceThatFailedAndAwaitsRetry_IsCanceled_NotRetriedAsync`, `ScheduleCancel_OccurrenceHeldOnlyBySpawnLease_IsCanceledByTheScheduleCancelAsync` |
| 24 | **Schedule run history** (`wh_schedule_runs`) | Status is 0 Success, 1 Failed, 2 Skipped, 3 TriggeredEarly. A hook cancel is logged as 2 with a note. | A canceled occurrence is recorded with the canceled run status [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) introduces, whether it was canceled in the database, at the drain, at an inbox or while running. One run row per occurrence. | `RunHistory_RecordsCanceled_ForEachPointOfCancelAsync` |
| 25 | **Lifecycle stages** (`LifecycleStage`, `LifecycleCoordinator`, `ReceptorInvoker`) | A discarded row fires no inbox or outbox stage; `PostAllPerspectives` and `PostLifecycle` "must always fire". | No stage receptor runs once the message is found canceled: not the stages of the canceled step, not the perspective stages, not the terminal stages. `PostCancellationDetached` and `PostCancellationInline` fire exactly once per message per service, with the cancellation on the lifecycle context. Stages that ran before the cancel was found are not undone. Tracking ends on every path. | `Lifecycle_CanceledMessage_RunsNoStageReceptorAfterTheCancelAsync`, `Lifecycle_CanceledMessage_FiresPostCancellationExactlyOncePerServiceAsync` (two instances, every owner path), `Lifecycle_CanceledMessage_TrackingEndsOnEveryPathAsync`, `PostCancellation_ARegisteredReceptorRuns_OnEveryOwnerPathAsync`, `PostCancellation_ContextCarriesScopePointAndHandlerRanAsync` |
| 26 | **Waiters** (`PerspectiveSyncAwaiter`, `AppendAndWaitEventStoreDecorator`, `DispatchOptions.WaitForPerspectives`, `IRequestResponseStore.WaitForResponseAsync`, `InProcessTransport.SendAsync`) | A perspective wait completes on the apply, not on a stage. A request/response wait completes only when a response is saved; `InProcessTransport` has no timeout of its own. | A perspective wait completes as today, because the fold runs. A wait whose caller is inside the canceled scope is linked to the scope's token and ends with `DistributedOperationCanceledException` carrying the scope; a request/response wait never waits out its timeout for a canceled handler. | `PerspectiveWait_OnAnEventInACanceledScope_CompletesWhenFoldedAsync`, `RequestResponse_HandlerCanceled_CallerGetsDistributedOperationCanceledAsync`, `Waiter_InACanceledScope_IsReleasedWithinTheStalenessWindowAsync` |
| 27 | **Parked messages** (operating-mode and named-lock parking) | A parked message is held without completing and returned to the inbox later. | Unchanged while parked. Checked when it is fetched again. | `Parked_ScopeCanceled_IsCanceledWhenReturnedAsync` |
| 28 | **Multi-stream commands** (`MultiStreamCommandWorker`) | Claims and runs per-stream command work from its own tables. | Each per-stream unit carries the command's stamp and is checked before it runs; a canceled unit is settled as canceled. | `MultiStreamCommand_ScopeCanceled_RemainingStreamsAreCanceledAsync` |
| 29 | **Subscription backfill** (`SubscriptionBackfillWorker`) | Requests history windows, delivered as `StateOnly` composites: state is built, receptors do not fire. | Unchanged: history is state. A stamp on a historical event causes no check, because no receptor runs. | `Backfill_OfEventsInACanceledScope_BuildsStateAsync` |
| 30 | **Audit ledger and audit rebuild** (`EventAudited`, `AuditLedgerRebuild`) | Audit records are emitted from stored events and can be rebuilt from them. | Audit records are dispatched outside every scope, so a cancel cannot remove the audit trail of the work it stopped. A cancel itself is audited (who, when, which scope, reason). | `Audit_RecordsAreOutsideTheScopeAsync`, `Cancel_IsAuditedAsync` |
| 31 | **Metrics** (`whizbang.transport.inbox.messages_*`, `whizbang.transport.outbox.messages_*`) | Counters for processed, discarded, failed, published. | New counters `whizbang.transport.inbox.messages_canceled`, `whizbang.transport.outbox.messages_canceled`, `whizbang.cancellation.scopes_canceled`, `whizbang.cancellation.receptors_canceled`, `whizbang.cancellation.standard_lifetime_warnings`, and a gauge `whizbang.cancellation.cached_scopes`. A canceled message is not counted as failed; a canceled event that was published is counted as published and as canceled. | `Metrics_CanceledIsCountedOnce_AndNotAsFailedAsync` |
| 32 | **Ledgers** (`wh_receptor_handled`, `wh_lifecycle_completions`, `wh_perspective_applied`, `wh_message_deduplication`) | Record handled, completed, applied and seen. `wh_lifecycle_completions` has no outcome column and is written only by the perspective worker. | `wh_receptor_handled` records the canceled outcome; `wh_lifecycle_completions` records outcome canceled and is the durable once-per-service claim, written by whichever path owns the stage; `wh_perspective_applied` records applies as usual; the dedup row is kept. | `Ledgers_RecordTheCanceledOutcomeAsync`, `LifecycleCompletions_TheSecondOwnerDoesNotFireAsync` |
| 33 | **Archival, body offload, data protection, purge** (`BodyClaimRehydrator`, envelope rewriters, `PostgresStreamPurger`, `PostgresBookCloser`) | Rewrite, move or remove stored messages; none dispatches. | Unchanged. The stamp is preserved by every rewriter, so it is still enforceable after a restore. | `Rewriters_PreserveTheStampAsync` |
| 34 | **Named locks** (`[TakesLock<T>]`, `[ReleasesLock<T>]`, `[RequiresLock<T>]`, `NamedLocks`, `LockGrantCarrier`, `_wh_lock_standing`, `_wh_lock_carried`, `wh_lock_assert`) | A holding is judged by one rule: `held` within its lease; past it, `carried` while a pending inbox or outbox row, or any event stored since the grant, carries the grant; otherwise `expired`. Canceling does not exist for an operation. | **The operation canceled (or a scope enclosing it):** the operation is a scope; its work in flight is canceled everywhere, and the transaction that writes the cancellation record ends its holdings (reason `canceled`) and hands the key to its waiters, without waiting for the work to drain. The standing rule is unchanged and gains no read: afterward there is no holding, so it does not hold and nothing carries it. A fresh grant for an already-canceled scope is refused in the grant's own statement. A fenced step is refused `lock-lost` and a fenced write raises `WHL01`. An unfenced receptor already running has its token canceled and, if it ignores it, can finish beside the next holder. **Only an inner scope canceled:** nothing about the lock changes (D35). The work using the inner scope is canceled; the holding, its standing and its passive renewal are exactly today's, and a row completed as canceled is treated as any completed row. | `LockOperation_IsStampedAsAScope_WhereTheLockIsTaken_AndOnReentryAsync`, `CancelOperation_CancelsItsWorkInEveryService_AndReleasesTheLockAtTheCancelAsync`, `CancelOperation_ReleasesBeforeLeftoverRowsAreSettledAsync`, `CancelOfAnEnclosingScope_ReleasesTheNestedOperationsLockAsync`, `CancelOperation_EndsAHoldingWithinItsLeaseAsync`, `AfterACancel_TheFenceTheRenewalTheTakeoverAndTheReaper_FindNoHolding_InEitherOrderAsync`, `Grant_ForAnAlreadyCanceledScope_IsRefused_AndTheMessageCompletesCanceledAsync`, `Grant_ForACanceledScope_WithAStaleMemoryLookup_IsStillRefusedAsync`, `Reentry_OfAnExistingHolding_MakesNoCancellationCheckAsync`, `AGrantAndACancel_CommittingTogether_NeverLeaveAHoldingAsync`, `CancelNoticeArrivingLater_EndsTheHoldingInTheReceivingTransactionAsync`, `Grant_AfterTheCancelsRetention_IsMadeAsync`, `AnOperationHoldingItsLockForLongerThanAnyRetention_IsStillCancelableAsync`, `TheStandingRule_WithinItsLease_ReadsOnlyTheHolding_WithCancellationPresentAsync` (read-count test), `LockStoreContractTests` cases for both stores (ended by a cancel; fresh grant refused), `CancelOperation_FencedStepIsRefused_FencedWriteRaisesWhl01Async`, `CancelOperation_WaitersAreHandedTheKeyInTheSameStatementAsync`, `CancelOperation_UnfencedRunningReceptor_TokenIsCanceledAsync`, `InnerScopeCanceled_TheOperationsLockIsUntouchedAsync`, `InnerScopeCanceled_TheCarriedProbeReadsWhatItReadBeforeAsync` (the probe's SQL is byte-identical before and after), `ReleasesLock_EndingEventInACanceledInnerScope_ReleasesTheLockAsync`, `CoordinationSourceGuardTests.ANamedLockHolding_IsJudgedByTheOneStandingRuleAsync` (unchanged, and still passing), `ACancel_NeitherEndsNorChecks_ASessionOrOperatingModeHoldingAsync` |
| 35 | **Tag hooks** (`IMessageTagProcessor`, `MessageTagRegistry`, `OpenTelemetrySpanHook`, `OpenTelemetryMetricHook`) | Invoked at each stage after its receptors; a hook with no `FireAt` fires at every stage. | No tag hook fires at a skipped stage. At the cancellation stage only hooks that name it fire; the built-in hooks are registered there and report the cancel. | `TagHooks_DoNotFireAtSkippedStagesAsync`, `TagHook_WithNoFireAt_DoesNotFireAtPostCancellationAsync`, `TagHook_NamingPostCancellation_FiresOnce_WithTheCancellationAsync`, `OpenTelemetryHooks_ReportACancelAsCanceledAsync` |
| 36 | **Test awaiters** (`Whizbang.Testing` `LifecycleStageAwaiter`, `MultiHostPerspectiveAwaiter`) | Wait for a stage's receptor and time out when the stage does not fire. | Support the cancellation stage, so a test of a canceled message waits on the exact signal and not on a timeout. | `LifecycleStageAwaiter_AwaitsPostCancellationAsync` |

## Where the long-running check runs {#long-running-check}

D7 requires that only messages carrying a long-running scope pay for the database check, that it is folded into a
statement that already reads the row, and that nothing is added to the claim.

### The marker column (D14) {#marker-column}

A row that carries at least one `LongRunning` stamp has the match keys of those stamps in a nullable column,
written when the row is stored:

| Table | Column | Why this table |
|---|---|---|
| `wh_outbox` | `long_running_scope_keys UUID[] NULL` | read by the outbox fetch and updated by the lease renewal |
| `wh_inbox_state` | `long_running_scope_keys UUID[] NULL` | read by the inbox fetch (which joins it to `wh_inbox`) and updated by the lease renewal |

It is `NULL` for a row with no chain and for a row whose chain holds only standard stamps, so those rows are told
apart by a null test on a value already in the row. The column and the store functions that write it ship in a new
migration.

### At the fetch

The source makes the fold possible because **claiming and fetching are already separate statements**. `claim_work`
returns stream ids only. The rows are read afterward by two functions:

| Side | Statement that already reads the row | Called by |
|---|---|---|
| Outbox | `fetch_outbox_batch_in_stream_order(p_stream_ids, p_instance_id, p_max_per_stream, p_max_bytes)` | `OutboxDrainWorker`, through `IWorkCoordinator.FetchOutboxBatchAsync` |
| Inbox | `fetch_inbox_batch_with_derivation_scheme` | `InboxDrainWorker`, which feeds `InboxDispatchWorker` |

The check is one more returned column on each, computed only for rows that carry a long-running stamp:

```sql{title="The long-running check, folded into the fetch" description="A sketch of the added column: rows with no long-running stamp take the first CASE arm and touch nothing." category="Design" difficulty="ADVANCED" tags=["Cancellation","Long-Running","SQL"]}
-- Added to the final SELECT of fetch_outbox_batch_in_stream_order and of the inbox fetch.
CASE
  WHEN b.long_running_scope_keys IS NULL THEN FALSE          -- unscoped and standard rows: no lookup
  ELSE EXISTS (
    SELECT 1
    FROM wh_cancellations c
    WHERE c.match_key = ANY(b.long_running_scope_keys)
      AND c.expires_at > NOW())
END AS scope_canceled
```

- **Unscoped and standard-scoped rows** take the first arm. They pay one null test and no index probe.
- **Nothing is added to `claim_work`**, `claim_orphaned_outbox` or `claim_orphaned_inbox`, and no write is added
  anywhere on the path.
- **No extra round trip:** the answer returns with the row and reaches the lookup as `FetchedCancellationAnswer`.
- The local dispatch path fetches no row. There a message with a long-running stamp costs one read of
  `wh_cancellations` by primary key. A message with no long-running stamp does not make that read.
- The perspective worker reads neither table. It makes one read of `wh_cancellations` by primary key, only for an
  event that carries a long-running stamp and whose canceled outcome is not already recorded (D22). An event with
  no long-running stamp, which is every event of every other kind, does not make that read.

### While a receptor is running (D15) {#while-running}

A receptor already running under a long-running scope is canceled through the statement that already keeps its row
leased: `wh_renew_held_leases(p_category, p_instance_id, p_ids, p_lease_seconds)`, which `LeaseRenewalWorker` calls
for the rows this instance holds. Today it returns the ids it renewed. It gains a second result: the ids, among
those renewed, whose `long_running_scope_keys` match an unexpired `wh_cancellations` row, computed with the same
`CASE` so a row with a null column is not probed. `LeaseRenewalWorker` hands those ids to the running registry,
which cancels their tokens.

- **No new statement, no new round trip, no new timer.** The check rides a write the instance already makes for
  that row.
- **The bound** is one renewal period: the lease length less its grace (`LeaseSeconds` 300 less `LeaseGraceSeconds`
  30 by default, both configurable). A receptor that finishes inside one period is never renewed and is not
  interrupted; the work it dispatched is canceled at the next fetch.
- **The registry is shared.** It holds the chains of invocations in progress, bounded by the instance's concurrency
  and not by any scope's lifetime, so nothing about a long-running scope is "held in memory for days". The
  in-service notification and the poll offer every new record to the registry whatever its kind, so a running
  receptor is usually canceled well inside the renewal period; the renewal is what guarantees it.
- **Work with no lease** (a receptor invoked by a local dispatch) has no row to renew. It is checked by the read
  at its start and after that relies on the notification and the poll reaching the registry.

## Security {#security}

D4: a scope may be canceled by **the tenant that owns it, or by the system**. The check is the same for both kinds.
It is made by one per-service component (D13), asked in two places:

```csharp{title="The per-service cancel authorizer" description="Asked by the service that issues a cancel and by every service that receives one, following the operating-mode change authorizer." category="Design" difficulty="ADVANCED" tags=["Cancellation","Security"] framework="NET10"}
public sealed record CancelScopeContext(
  CancellationScopeRef Scope,
  IScopeContext? Sender,        // the security context of the caller, or of the received notice
  bool ClaimsSystem,            // the cancel says the system issued it
  bool ReceivedFromAnotherService,
  string? Reason);

public readonly record struct CancelScopeAuthorization(bool Allowed, string? Reason) {
  public static CancelScopeAuthorization Allow() => new(true, null);
  public static CancelScopeAuthorization Reject(string reason) => new(false, reason);
}

public interface ICancelScopeAuthorizer {
  ValueTask<CancelScopeAuthorization> AuthorizeAsync(CancelScopeContext context, CancellationToken cancellationToken);
}
```

This is the shape of `IOperatingModeChangeAuthorizer`, which every receiving service asks "so a compromised or
misconfigured sender cannot loosen the fleet". A service replaces the registered default to apply its own rule.

**At the call.** `CancelAsync` asks the authorizer with the caller's security context. Rejected: it returns
`NotAuthorized` and writes nothing.

**On receipt of a cross-service notice.** The receiving service does not trust that the sender checked. It
establishes the security context of the notice as it does for any message (`MessageHopSecurityExtractor` over the
hop scope) and asks its own authorizer. Rejected: no record is written, the notice is settled without a retry, and
the rejection is logged and counted with the scope id, both tenants and the authorizer's reason.

**The default authorizer** (D23) allows a cancel when the sender's tenant equals the scope's `OwnerTenantId`. It allows a
cancel that claims the system when the cancel was issued in this service under `AsSystem()`, or when it arrived as
a control-plane notice from another service. The second case is where the authorizer is needed: a hop carries the
scope and allow-listed claims but not the security context type, so a receiver cannot verify "system" from the hop
alone, and what counts as a system sender (every control-plane notice, a named set of services, a signed claim) is a
rule each service states in its authorizer. It rejects everything else.

**By construction, at every lookup.** Every lookup compares `MatchKey`, which is derived from the scope id **and**
the owner tenant, on both the record and the stamp. So a canceler who knows a scope id but is in another tenant can
only ever write a record keyed for its own tenant, which matches no message of the real scope, and cannot block the
real owner's cancel because the rows differ. A stamp's owner is set when the scope is opened and is not changed by a
receptor that later dispatches as the system or for another tenant, so the scope's reach across tenants (D4) does not
change who owns it.

A cancel is audited in every service that records it: who, when, the scope, the reason and whether the system
issued it.

## Cost

| Message | Cost added |
|---|---|
| **No scope** | One null check per enforcement point. No allocation, no lookup, no SQL, no extra bytes on the envelope. |
| **Standard scope** | The chain on the envelope: an id, a tenant id, an instant and a kind per enclosing scope, at most the nesting limit of them (about 1 KB at the default of 8). One in-memory lookup per stamp per enforcement point. No SQL. Pays nothing for the long-running kind. |
| **Long-running scope** | The chain, and its keys in the row's nullable column. One index probe inside the fetch that already reads the row, and one inside the lease renewal that already writes it. One primary-key read on a local dispatch, and one in the perspective worker for an event with no recorded outcome. |

- **The claim is untouched.** No SQL is added to `claim_work` or the orphan claims for any message, and no write is
  added to the claim, fetch or completion path of a message that is not canceled. The canceled outcome rides the
  completion flushers that exist; a canceled message adds one `wh_lifecycle_completions` row.
- **Named locks.** A cancel adds no read to the one standing rule: a fenced step, a fenced write and a renewal of a
  holding within its lease cost what they cost today. The cost is at the two places a write already happens: a
  fresh grant of an operation's holding probes `wh_cancellations` once per scope in its chain, and writing a
  cancellation record looks up the holdings recorded with its key ([per path](#standing-rule)).
- **The cancellation stage** costs nothing for a message type with no receptor registered at it, by the same
  fast-path check the dispatcher makes for `PostLifecycle`.
- **Opening a scope** is an in-memory operation. A scope that is never canceled writes nothing.
- **A cancel** costs one insert, one signal and one outbox row in the issuing service, and one insert and one signal
  in each receiving service.
- **The cached set** holds one entry per **canceled, unexpired, standard** scope: scopes that are open and not
  canceled take no memory. Its size is bounded by how long a cancel is remembered: at most (standard scopes
  canceled per hour) x (their retention, or remaining lifetime, in hours) entries, each a key and an expiry. An
  entry is dropped when its record expires. The
  `whizbang.cancellation.cached_scopes` gauge reports it per instance.
- **The poll** is one query per `PollInterval` per instance, by `seq` past a watermark; it returns no rows when
  nothing was canceled.
- **With `Enabled = false`** no enforcement point runs a lookup and no poll runs.

## What cancellation is not

- **Not compensation.** Canceling a scope runs no compensating action. A saga's rollback is the saga's own decision,
  made in `CancelSagaAsync`, and it is dispatched outside the scope.
- **Not an undo.** Events already stored stay stored and perspectives keep them. Writes a receptor already committed
  stay committed. A message already published to the broker is not recalled; it is canceled when it is dispatched.
- **Not preemption.** A receptor is asked to stop through its token. It is never aborted. One that does not respond
  finishes, and its run stands.
- **Not instantaneous.** Within a service the delay is bounded by `PollInterval`; across services by broker
  delivery. Work that runs in the window is real work.
- **Not remembered forever.** A cancel is enforced for the scope's retention (or, for a caller-opened scope, the
  rest of its lifetime). After that nothing remembers it.
- **Not a delete.** A canceled message is recorded as canceled. It stays visible to ledgers, run history and
  metrics, and it is observable at the cancellation stage.
- **Not a rollback of facts.** An event in a canceled scope is still published, stored and folded by every service
  that consumes it. Only the work it would have triggered is stopped.
- **Not a filter on correlation.** Messages that share a correlation id but not a scope are untouched.

## First consumers {#first-consumers}

| Consumer | Today | With this |
|---|---|---|
| **Schedule cancel** | Stops future fires. [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) adds: undelivered occurrences are canceled in the database, in the same transaction, and recorded in the run history as canceled. That includes an occurrence that was just fired and is held only by the lease its spawn gave it: it is not in flight, and the schedule cancel cancels it and releases the lease. An occurrence a drain has taken up is left to finish, and can still retry on failure. A canceled occurrence that was recovered from dead letters has its dead letter returned to hold for review. | `IScheduleManager.CancelAsync` and `CancelByKeyAsync` also cancel the schedule's scope. **Requirement (D25): an in-flight occurrence whose schedule was canceled ends up canceled and is not retried.** In flight means a drain has taken it up: on the broker, waiting in another service's inbox, running in a receptor, or failed and waiting on a retry. The work it dispatched is canceled with it. **A canceled occurrence's dead letter is settled as canceled (D30)**, which replaces #3410's hold for review once this is built. |
| **Saga cancel** | `CancelSagaCommand` stops new work and publishes the rollback. | Also cancels the saga run's scope, so work in flight on the saga's behalf stops in every service. |
| **A saga inside a caller's scope** | A canceled item command emits no terminal event; the run stalls until `AbandonAfter`. | The saga is told the item or deadline was canceled and applies its declared or decided response ([the saga cancellation hook](#saga-cancellation-hook)). |
| **Saga deadlines** ([whizbang#3412](https://github.com/whizbang-lib/whizbang/issues/3412)) | After #3412 a deadline is a keyed one-shot schedule that can be moved or canceled before it fires. | `CancelDeadlineAsync`, and canceling the saga run, also cancel a deadline occurrence that already fired. |

## Implementation plan {#implementation-plan}

Each phase is red/green test first and ships green on its own. No phase changes behavior for a message with no
stamp.

| Phase | Delivers | Tests it needs |
|---|---|---|
| **0. Prerequisites** | [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) and [whizbang#3412](https://github.com/whizbang-lib/whizbang/issues/3412) merged. Every receptor invocation path passes a token. The cancellation path catalog and its guard. | A test per invocation path that the receptor receives a cancelable token. The guard: a worker registration or a completion call site missing from the catalog fails the build. |
| **1. Model, stamp and chain** | `CancellationScopeRef` and its string form, the chain on `EnvelopeMetadata`, ambient inheritance, nesting, `ICancellationScopes.Open`, `WithoutCancellationScope`, `CancellationOptions`. No enforcement. | Chain round trip through outbox, transport and inbox on every transport. Inheritance for send, publish, local invoke, cascade, scheduled dispatch, composite children. Nesting: the inner chain holds the outer stamps, innermost first. `Open` rejects a missing or non-positive lifetime. `Open` at `MaxScopeDepth` throws and names the option; a longer received chain is honored whole. `Open` of a standard scope above the threshold warns, counts and succeeds. `WithoutCancellationScope` removes the whole chain for that dispatch only. Options validation. |
| **2. The canceled outcome and the cancellation stage** | `MessageProcessingStatus.Canceled`; the inbox and outbox completion SQL and the `outcome` column of `wh_lifecycle_completions` (new migration); `PostCancellationDetached` and `PostCancellationInline` with every stage list updated; the owner rule and the durable claim; `ILifecycleContext.Cancellation`; tracking ends; reconciliation; lock endings at the cancellation stage; the lock-holding operation as a scope (the stamp at the lock gate, `scope_match_keys` on the holding and its index, the end of a canceled scope's holdings in the cancel's transaction, the refusal of a fresh grant for a canceled scope, their serialization on the scope key, the same two operations on the lock store contract, `ILocks.CancelOperationAsync`), with `_wh_lock_standing` and the carried probe unchanged; tag hooks (none at a skipped stage, only named hooks at the cancellation stage, the built-in OpenTelemetry hooks, `TagContext.Cancellation`); ledgers, metrics, run history. Driven by a test-only lookup. | Rows 6 to 12, 16, 24, 25, 31, 32, 34 to 36 of [the table](#every-path), with the lookup faked. For each owner path (dispatcher, outbox, inbox, perspective worker): a receptor registered at the stage runs once, no other stage receptor runs after the cancel is found, and tracking ends. Two instances racing for one message fire the stage once. A guard test that every place enumerating stages knows the new pair. |
| **3. Record, fan-out and the memory lookup** | `wh_cancellations`, `CancelAsync` in one service, `ScopeCanceledSignal`, the poll, the startup load, `MemoryCanceledScopeLookup`, the running registry, the five enforcement points, `DistributedOperationCanceledException`. | The shared behavioral suite, kind `Standard`, single service, two instances: an instance that did not issue the cancel learns of it by notification; with the notification transport disabled, by the poll within `PollInterval` on a fake clock; an instance started after the cancel never processes a canceled message. Nesting: canceling the outer cancels inner work, canceling the inner leaves outer work. Lifetime (D36): a caller-opened stamp past its expiry is not checked and a cancel after it returns `Expired`; an owned scope is cancelable however long its owner has lived (a schedule, a saga run and a lock-holding operation older than any retention); a cancel is forgotten after its retention plus the margin, and work arriving after that runs. Waiters get the exception carrying the scope. Lookup-specific: the set drops an entry at expiry; the set never contains a long-running record. |
| **4. Cross-service and security** | `CancelScopeNotice` on the framework inbox topic, receipt, `ICancelScopeAuthorizer` and its default, the canceled mark on a published event. | Two services, two instances each: a cancel in A cancels work in B's outbox, B's inbox and a receptor running in B. An event in a canceled scope is published, stored and folded in B, runs no receptor there, and fires B's cancellation stage once, with B's record absent and with B's record expired. Notice redelivery is idempotent. A service that was down when the cancel was issued enforces it on return. Same tenant allowed; other tenant rejected at the call and on receipt; system allowed by the default; a replaced authorizer is asked on receipt and its rejection writes no record; a record keyed for the wrong owner cancels nothing and does not block the owner's cancel. Integrity reports no gap. |
| **5. The long-running lookup** | `DatabaseCanceledScopeLookup`, `long_running_scope_keys` on `wh_outbox` and `wh_inbox_state`, the fetch column on both fetch functions, the second result of `wh_renew_held_leases` (new migration), the read on local dispatch. | The **same** behavioral suite as phases 2 to 4, now also run with kind `LongRunning`, and with chains that mix kinds. Lookup-specific: an `EXPLAIN` test that the fetch and the renewal plan no probe of `wh_cancellations` for rows with a null column; the claim functions are byte-identical before and after; a query-count test that a fetch and a renewal of long-running rows make no extra round trip; a running receptor is canceled by the renewal with the notification and poll disabled; a memory test that a long-running cancel adds nothing to the set. |
| **6. Every path** | The remaining rows of [the table](#every-path): rebuild and rewind, repair, redrive, composites, coalescing, collectives, parking, multi-stream commands, backfill, audit, rewriters. | One locking test per row, each parameterized by kind, on both Postgres drivers. |
| **7. Schedules** | Schedules and occurrences open and cancel their scopes. The schedule cancel of #3410 settles a canceled occurrence's dead letter as canceled. | Rows 23 and 24: an in-flight occurrence of a canceled schedule ends canceled at each point (drain, broker, inbox, running) and is not retried after a failure; an occurrence held only by its spawn lease is canceled by the schedule cancel; the dead letter of a canceled occurrence is settled as canceled, not held for review (row 12). An end-to-end test across two services. |
| **8. Sagas and the saga cancellation hook** | `DispatchItemAsync` and `DispatchItemsAsync` on `BaseSagaService` (the saga item reference on the envelope, the run's scope, the `ItemsDispatched` bookkeeping, the emitter's send method); `SagaItemState.Canceled` and every place that counts settled items; `CountCanceledItemAs`. Saga runs and deadlines open and cancel their scopes; the run's backstops stamped outside the enclosing chain. `[RespondsToCancellation]`, `SagaCancellationRegistry`, the configuration keys, `ISagaCancellationDecider`, `SagaItemCanceledEvent` and `SagaDeadlineCanceledEvent`, the generated handlers and the router, the three responses. | Rows 18 and 19. Generator tests: the declaration reaches the registry at load, with and without `GenerateService`; the generic form registers the decider; an invalid declaration is a build error. Configuration overrides the declaration. Drift guard for the generated receptor shapes. An end-to-end test across two services with a saga started inside a caller's scope. |

### Test plan for the two kinds {#test-plan}

D8 applies to the tests. There is **one behavioral suite**, written against the public API and the observable
outcomes (what was published, which receptors ran, which stages fired, which tokens were canceled, what each ledger
recorded). Every test in it takes the kind as a parameter and runs once with `Standard` and once with `LongRunning`:

```csharp{title="One behavioral test, both kinds" description="The shared suite is parameterized by kind; a test cannot be written for one kind only." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","Testing"] framework="NET10"}
[Test]
[Arguments(CancellationScopeKind.Standard)]
[Arguments(CancellationScopeKind.LongRunning)]
public async Task InboxDispatch_ScopeCanceled_RunsNoReceptor_CompletesCanceledAsync(CancellationScopeKind kind) {
  using var scope = _scopes.Open(TimeSpan.FromMinutes(10), kind);
  await _dispatcher.SendAsync(new ImportFile("a.csv"));

  await _scopes.CancelAsync(scope.Ref);
  await _harness.WaitForStageAsync(LifecycleStage.PostCancellationInline);

  await Assert.That(_receptor.Invocations).IsEqualTo(0);
  await Assert.That(_harness.InboxOutcome).IsEqualTo(MessageProcessingStatus.Stored | MessageProcessingStatus.Canceled);
  await Assert.That(_harness.StagesFired).IsEquivalentTo([
    LifecycleStage.PostCancellationDetached, LifecycleStage.PostCancellationInline]);
}
```

Only `ICanceledScopeLookup` has kind-specific tests, listed in phases 3 and 5. A guard test asserts that every test
in the behavioral suite carries both arguments, so a behavior cannot be locked for one kind alone. Tests wait on the
exact completion signal (for a canceled message, the cancellation stage) and drive time through `TimeProvider`; none
sleeps.

## Open questions {#open-questions}

### Decided since the first draft

Every question earlier drafts of this page raised was decided on
[whizbang#3411](https://github.com/whizbang-lib/whizbang/issues/3411) on 2026-12-29 and is design above.

| Question | Decision | Where |
|---|---|---|
| An event row in a canceled scope at the outbox drain | D9: published as a fact | [An event is published as a fact](#published-as-a-fact) |
| Stage receptors for an event in a canceled scope | D10: none run; a new terminal stage fires | [The cancellation stage](#cancellation-stage) |
| Nested scopes | D11, D24: a chain on the envelope, bounded globally and per scope | [Nested scopes](#nested-scopes) |
| Does opening write a row; cancel by bare id | D12: no row; cancel by reference | [Canceling a scope](#canceling-a-scope) |
| Recognizing the system on receipt | D13, D23: a per-service authorizer and its default | [Security](#security) |
| The SQL marker for a long-running stamp | D14: a nullable column | [The marker column](#marker-column) |
| A receptor running under a long-running scope | D15: the lease renewal | [While a receptor is running](#while-running) |
| The broker path of the notice | D16: the existing framework inbox topic | [The cross-service notice](#cross-service-notice) |
| A maximum lifetime for a standard scope | D17: a threshold that warns | [Choosing the kind](#choosing-the-kind) |
| What a waiting caller receives | D18: `DistributedOperationCanceledException` | [Canceling a scope](#canceling-a-scope) |
| A named lock whose ending event is never produced | D19, D31: released at the cancel | [Named locks](#named-locks) |
| Tag hooks at the cancellation stage | D20: built-in hooks explicitly; others only if they name it | [Tag hooks](#tag-hooks) |
| A saga whose work is canceled by an enclosing scope | D21: told outside the scope; decides through a cancellation hook | [The saga cancellation hook](#saga-cancellation-hook) |
| The long-running answer in the perspective worker | D22: a keyed read for events with a long-running stamp | [At the fetch](#long-running-check) |
| Stage receptors outside the scope; one owner; the completions table as the claim; the canceled mark | D23: accepted | [The cancellation stage](#cancellation-stage) |
| An in-flight occurrence of a canceled schedule | D25: ends canceled, not retried | [First consumers](#first-consumers) |
| How a canceled message is known to be a saga item's work | D26: a saga dispatch method records the item | [Dispatching an item](#saga-dispatch) |
| How a continued, canceled item is counted | D27: the saga declares it; `Canceled` by default | [Counting a continued item](#counting-a-continued-item) |
| What `Abandon` signals | D28: what the abandon deadline signals | [Declaring the response](#saga-cancellation-hook) |
| Canceling a lock-holding operation | D31, D32: the operation is a scope; its work is canceled and its lock released at the cancel; nothing counts as live work | [Named locks](#named-locks) |
| Only an inner scope of a lock-holding operation is canceled | D35 (replacing D29 and D33): it cancels the work using it and nothing else; the lock is untouched | [When only an inner scope is canceled](#inner-scope-canceled) |
| How long a scope can be canceled | D36 (restating D6): an owned scope for as long as its owner is alive; a caller-opened scope for its lifetime; a cancel is remembered for a bounded time | [What a lifetime means](#lifetime) |
| The dead letter of a canceled message | D30: the canceled disposition everywhere, including #3410's schedule cancel | [Row 12](#every-path) |

### Still open

No design question is open. D35 removed the last one: it asked what the lock's carried probe should count after an
inner scope was canceled, and by the principle an inner cancel does not touch the lock at all.

One thing awaits the maintainer and is marked where it appears: the
[proposed revision of the API names](#proposed-api-revision).

## Related

- [whizbang#3411](https://github.com/whizbang-lib/whizbang/issues/3411): the request and the decisions
- [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410): canceling a schedule cancels its undelivered occurrences
- [whizbang#3412](https://github.com/whizbang-lib/whizbang/issues/3412): sagas arm their deadlines through the saga deadline scheduler
- [Temporal Engine](../v1.0.0/fundamentals/temporal/temporal-engine.md): schedules, occurrences and run history
- [Sagas](../v1.0.0/fundamentals/sagas/whizbang-sagas.md): saga runs and cancel
- [Signal Bus](../v1.0.0/fundamentals/signal-bus/signal-bus.md): the in-service notification and its durable log
- [Lifecycle Stages](../v1.0.0/fundamentals/lifecycle/lifecycle-stages.md): the stages a canceled message does and does not fire
- [Inbox Dispatch](../v1.0.0/fundamentals/work-coordinator/inbox-dispatch.md) and [Per-Stream Drain](../v1.0.0/fundamentals/work-coordinator/per-stream-drain.md): the claim, fetch and dispatch split the checks rely on
- [Stream Integrity](../v1.0.0/resilience/stream-integrity.md): the audit and repair a cancel must not disturb
- [Dead Letter Recovery](../v1.0.0/operations/dead-letter-queue/recovery.md): redrive of a message in a canceled scope
- [Scope Propagation](../v1.0.0/fundamentals/security/scope-propagation.md): how the security scope a cancel is checked against travels
- [Named Locks](../v1.0.0/fundamentals/locks/named-locks.md#one-standing-rule): the one standing rule a cancel is taught to, fencing and passive renewal
- [Gravity](../contributors/gravity.md): why the token a receptor already has is the whole receptor-side API

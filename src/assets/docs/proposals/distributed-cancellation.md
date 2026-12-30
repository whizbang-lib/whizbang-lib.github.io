---
title: Distributed Cancellation
description: >-
  Planned distributed cancellation tokens that travel on the message envelope, so canceling a schedule, a saga run or a
  caller-created token stops the work it covers in every service: in an outbox, in an inbox, and in a running receptor
  through the CancellationToken it was handed.
category: Architecture & Design
order: 41
tags: cancellation, cancellation-token, cancellation-token, outbox, inbox, receptors, schedules, sagas, deadlines, signal-bus, multi-instance
---

# Distributed Cancellation

**A distributed cancellation token is a `CancellationToken` that crosses process and broker boundaries.** Work dispatched inside
a token carries the token on its envelope. Canceling the token stops that work wherever it is: waiting in an outbox,
waiting in an inbox, or running in a receptor, in any service the token traveled to.

:::planned
**Planned (decided 2026-12-29); not started.** Tracked in
[whizbang#3411](https://github.com/whizbang-lib/whizbang/issues/3411). Every statement under
[Decisions](#decisions) was made by the maintainer on that issue and is final. Built after
[whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) (canceling a schedule cancels its undelivered
occurrences) and [whizbang#3412](https://github.com/whizbang-lib/whizbang/issues/3412) (sagas arm their deadlines
through the saga deadline scheduler). The questions earlier drafts of this page raised were decided on the issue the
same day and the next (D9 to D50) and are stated below as design. What is still undetermined is listed under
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
feature) has to justify itself against the model or it does not belong.

**Vocabulary.** This page uses .NET's words throughout. A **source** is what can be canceled
(`DistributedCancellationTokenSource`); a **token** is what its work carries and checks
(`DistributedCancellationToken`); a token created under another is **linked** to it. Earlier revisions said "scope"
for both; the decisions below are restated in these words. "Scope" on this page now only ever means the security
scope or a dependency-injection scope.

| .NET | Here | Where |
|---|---|---|
| `CancellationTokenSource` | A **source**: the thing that can be canceled. Owned by whoever created it: a caller, or a framework owner (a schedule, an occurrence, a saga run, a saga deadline, a lock-holding operation). | [What creates a source](#what-creates-a-token) |
| `CancellationToken` | Two forms of one token. On a message, the **stamp** in its envelope's chain. In running code, the ordinary `CancellationToken` a receptor is handed, which the framework links to that chain. | [How the token travels](#how-the-token-travels) |
| Passing the token to a callee | Dispatching a message while handling one, or under a created source: the message inherits the chain. `CancellationToken.None` is `WithDistributedCancellation(DistributedCancellationToken.None)`. | [How the token travels](#how-the-token-travels) |
| `token.IsCancellationRequested` | The lookup: an instance's memory for a standard token, the database for a long-running one. | [One design, two lookups](#shared-design) |
| `token.ThrowIfCancellationRequested()` | An **enforcement point**: every place the framework is about to do work on a message's behalf checks, and does not do the work. | [Enforcement points](#enforcement) |
| `cts.Cancel()` | `CancelAsync`: the durable record, the in-service notification, the cross-service notice. | [Canceling](#canceling) |
| `CancellationTokenSource.CreateLinkedTokenSource(parent)` | Creating a source inside another: the message carries both stamps, and canceling the outer cancels everything that also holds the inner. Canceling the inner cancels only what holds the inner. | [linked tokens](#nested-tokens) |
| `token.Register(callback)` | In running code, `Register` on the ordinary token works as always. For a message, a receptor at the **cancellation stage** is the callback: it runs once when that message is found canceled. | [The cancellation stage](#cancellation-stage) |
| `cts.CancelAfter(delay)` | A timed cancel: a one-shot schedule that cancels the token, the way a saga deadline does. It is not the lifetime (see below). | [Public API](#public-api) |
| `OperationCanceledException` | What a receptor's own awaits throw from its token. The framework's awaits throw `DistributedOperationCanceledException`, a subclass that names the token. | [Canceling a token](#canceling-a-token) |
| A method that ignores its token | A receptor that ignores its token: it is not stopped and its run stands. What it passes its token to (the work it dispatches) is still canceled. | [A running receptor](#a-running-receptor) |
| `cts.Dispose()` | Disposing a source: stops stamping new work. It does not cancel. | [Creating a source](#creating-a-source) |
| `finally` and `using`: cleanup runs when the work is canceled | Cleanup still runs for canceled work. A canceled lock-release event still releases its lock (D47), and a lock-holding operation's lock ends when the operation's own token, or one above it, is canceled. The framework's own cleanup (ending tracking, settling rows and their leases, completing waiters) runs on every outcome. | [Releases, not outcomes](#release-or-outcome) |

**Where the distributed token must differ, and why.**

| Difference | .NET | Here | Why |
|---|---|---|---|
| **Durability** | A cancel is a flag in memory, gone with the process. | A cancel is a record in every service's database. | The holders are rows in outboxes, messages on a broker and receptors in other processes. A cancel has to reach work that is not in memory anywhere, and survive a restart of the canceler. |
| **Staleness** | Every holder sees the cancel at once. | A holder sees it at its next check after its instance learns: at most `PollInterval` within a service, the broker's delivery time across services. | There is no shared memory. The model already allows this: a holder is stopped at its next check, not sooner. |
| **Authority** | Whoever holds the source can cancel. | The owner tenant or the system, asked of a per-service authorizer. | A reference crosses trust boundaries. Holding it is not proof of the right to use it. |
| **Remembering a cancel** | A canceled source stays canceled for as long as anything references it. | A cancel is remembered for a bounded time, then forgotten. | Each remembered cancel occupies memory on every instance, or a database row. See [what a lifetime means](#lifetime). |
| **What "work" is** | A call stack. | A message, which can also be a fact. | An event under a canceled token is still an event that was raised: every service records it in its history, already canceled, and nothing is done with it. See [a canceled event](#canceled-event). |

## Decisions {#decisions}

Recorded on [whizbang#3411](https://github.com/whizbang-lib/whizbang/issues/3411) on 2026-12-29.

| # | Decision |
|---|---|
| D1 | **Explicit tokens only.** A schedule, a saga run, or a source a caller creates in code. Everything dispatched while handling a message under a token inherits it. Correlation ids are not tokens. |
| D2 | **A canceled message completes with a "canceled" outcome** through the normal completion path, visible to ledgers, run history, metrics and lifecycle stages. Condition: every path that can process or rebuild from such a message is visited, made correct and tested. |
| D3 | **A receptor that ignores its token counts**, as with an ordinary `CancellationToken`. Its run stands. The framework's own code always responds. |
| D3a | **Work a receptor dispatches inherits its token** and is canceled at the next enforcement point when that token is canceled. Output that must survive is dispatched outside the token explicitly. |
| D4 | **Reach: everywhere the token traveled**, any service and any tenant, subject to the canceler having authority over the token (same tenant, or the system). |
| D5 | **Hot path: a cached set of canceled token ids per instance.** No SQL added to the claim, nothing paid by a message with no token. Every instance of a multi-instance service must learn of a cancel: the instance that receives the broker notice (or issued the cancel) writes the durable record in the service's own database, the database notification fans it out, and a periodic poll of the record is the backstop. |
| D6 | **A token has a required lifetime.** Its creator gives a time span. Past its lifetime a token can no longer be canceled, its cancellation record is removed, and nothing checks for it. Framework-created tokens take theirs from configurable defaults. *Restated by D36 for framework-owned tokens.* |
| D7 | **A second, opt-in kind: the long-running token**, for work that runs for days. Its cancellation is stored and checked in the database when a message carrying it is processed, and is not held in instance memory. A message with no token or a standard token pays nothing for it. |
| D8 | **The two kinds share as much code as possible.** One token model, envelope representation, cancel API, durable record, set of enforcement points and outcomes, security check and lifetime rule. The only difference is how an enforcement point answers "is this token canceled?", behind a single lookup abstraction, and the same tests run against both kinds. |
| D9 | **An event under a canceled token is published as a fact.** Other services record it and run no work on it. *Completed by D39: it is not applied.* |
| D10 | **No stage receptors run for an event under a canceled token. A new terminal lifecycle stage for cancellation fires instead**, so cancellation is observable at exactly one place. |
| D11 | **linked tokens travel as a chain of token ids on the envelope**; canceling an outer token cancels the inner ones. |
| D12 | **Creating a source writes no row.** A token is canceled with a small reference carrying expiry, kind and owner. |
| D13 | **A system-issued cancel from another service is recognized by a per-service authorizer**, the pattern operating-mode changes use. |
| D14 | **A long-running stamp is a nullable column** on the outbox and inbox rows. |
| D15 | **A receptor running under a long-running token is canceled through the existing lease-renewal statement.** |
| D16 | **The cancel notice uses the existing framework inbox topic.** |
| D17 | **A standard token has a configurable lifetime threshold that warns**, not a cap that throws. |
| D18 | **A waiting caller receives a subclass of `OperationCanceledException` that carries the token**, named `DistributedOperationCanceledException` (name provisional). |
| D19 | **Named locks:** a lock whose releasing event is never produced because its operation was canceled is released. *D31 moves the release from the cancellation stage to the cancel itself.* |
| D20 | **Tag hooks:** built-in hooks handle cancellation explicitly; any other hook fires at the cancellation stage only if it names that stage. |
| D21 | **Sagas:** a saga whose item or deadline is canceled by a parent token is told the item was canceled, outside the token, and decides for itself, through a cancellation hook on the saga API (compensate, continue, abandon). |
| D22 | **Perspective worker and long-running tokens:** a keyed read, only for events that carry a long-running stamp. |
| D23 | **Accepted as proposed:** cancellation-stage receptors run outside the canceled token; one owner fires the stage; the once-only claim reuses the lifecycle completions table; a published event carries a canceled mark on the wire; the default authorizer. |
| D24 | **Nesting depth** is configurable as a global default and per source when it is created. |
| D25 | **Schedules:** an in-flight occurrence whose schedule was canceled must end up canceled; this design delivers that ([whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) leaves the case here). |
| D26 | **Which saga item was canceled:** a saga dispatch method records the item, so dispatching an item the saga way is all an author does. |
| D27 | **How a continued, canceled item is counted:** the saga declares it, as part of its cancellation response. It counts as `Canceled` by default (a settled state that is not a failure), so a saga that declares nothing about counting commits when no other item failed. A saga can declare that it counts as failed instead. |
| D28 | **`Abandon`** signals what the abandon deadline signals. |
| D29 | *Superseded by D32 and D35.* A lock when only part of its operation is canceled is released only when no live work still carries the grant. |
| D30 | **The dead letter of a canceled message** has the canceled disposition everywhere, including the schedule cancel of [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) once this is built. |
| D31 | **Canceling cancels the live work too, and releases the lock.** An operation that holds a named lock is a distributed cancellation token. Canceling it cancels all work in flight under it, wherever that work is, and releases the lock at the cancel, without waiting for that work to drain: everything left under the token is canceled and cannot run, so nothing in it holds the lock any longer. Stored events of a canceled operation do not carry its grant. |
| D32 | **For a canceled token, nothing counts as live work.** This replaces the question of what counts as live work for a canceled operation. |
| D33 | *Superseded by D35.* When only an inner token of a lock-holding operation is canceled and the operation goes on, the lock stays held while its uncanceled work continues, the canceled pieces stop counting as carriers, and a stored event counts only while it still has perspective work or an outbox row outstanding. |
| D34 | **Design principle: it is a cancellation token.** "I want it to cancel whatever is using it and checking it." A token, things that hold and check it, and a cancel that stops every one of them. Anything the design does beyond that has to justify itself against the model or go. |
| D35 | **By the principle: canceling an inner token cancels the work using that token and nothing else.** It changes nothing about a lock held by the enclosing operation. A resource is released because the thing that owned it was canceled, not through a separate rule. |
| D36 | **By the principle: a token stays cancelable for as long as what it belongs to is alive.** A framework-owned token has no fixed lifetime after which a live owner can no longer be canceled. The required lifetime (D6) is how long a cancellation is remembered and enforced, and the bound on a caller-created token, which has no owner to outlive. |
| D37 | **The API is a token source and token pair:** `IDistributedCancellation`, `DistributedCancellationTokenSource` from `CreateSource`, `CreateLinkedSource`, `DistributedCancellationToken` (with `None`), `source.CancelAsync()`, `CancelAfterAsync`, `IsCancellationRequestedAsync`, the current work's ordinary `CancellationToken`, and `WithDistributedCancellation(DistributedCancellationToken.None)`. |
| D38 | **A receptor that ignored its token and finished:** the remaining stages are skipped and the cancellation stage fires. In addition, the receptor plumbing checks for cancellation before every receptor call, not once per stage, so a cancel that arrives between two receptors of one stage stops the second. |
| D39 | **An event under a canceled token is still published and captured as a fact, already canceled.** Each service runs as its own standalone application, so it still records the event in its history, where it can be validated and its integrity verified; but it arrives canceled, so every piece of functionality is skipped and the event is not applied: no receptor runs and no perspective applies it, now or on any later rebuild, rewind or replay. |
| D40 | **Cancellation does not undo, and it stops anything that has not been completed yet,** per piece of work, not per event, as long as it is documented and consistent. An event a service had already applied before the cancel reached it stays applied; perspectives that have not applied it yet do not, receptors that have not run do not, and nothing further is dispatched for it. |
| D41 | **All other departures from the plain token model are kept.** |
| D42 | **Which consumers applied an event before it was canceled** is recorded in a column on the event row. |
| D43 | **A perspective mid-apply when the cancel lands** counts as applied and finishes. |
| D44 | **Store-time side effects:** a canceled event triggers none of them (it does not seal its stream, and it does not cause an older applied copy to be removed). |
| D45 | **Audit ledger:** a canceled event is audited, marked canceled. |
| D46 | **Mixed releases:** cross-service cancel is turned on only once every service understands the canceled mark. |
| D47 | **A canceled lock-release event still releases its lock:** releasing is cleanup, and cleanup runs when work is canceled. |
| D48 | **A service the fleet gate has never heard from:** an operator switch sits on top of the gate. Cross-service cancel is off until it is turned on, and the announced levels can only keep it closed. |
| D49 | **One rule decides what a canceled event still does.** A **release** gives back something held (a lock, a lease, a waiter, a tracking entry) and runs on cancel, as a `finally` block does. An **outcome** claims that something finished (a stream sealed, a saga run closed, a saga item settled) and does not run on cancel. Every effect declares which it is, and a guard test fails when one is added unclassified. Under it the lock release is the only event-driven effect that runs for a canceled event. The principle underneath: every held resource has an owner, and canceling the owner releases it. |
| D50 | **A saga run's own safety nets** (its watchdog tick and its abandon deadline) are never canceled by an enclosing token, so a stuck run can always end. Deadlines the saga's author names are canceled and reported to the saga. |

## The model

### What a token is

A **distributed cancellation token** is a named span of work with four properties, fixed when its source is created:

| Property | Meaning |
|---|---|
| `Id` | A time-ordered id (`TrackedGuid`). For framework tokens it is an id the framework already has (see below). |
| `ExpiresAt` | For a caller-created token, the instant its lifetime ends: created at + the required lifetime. For a framework-owned token, none: it is cancelable for as long as its owner is alive (D36). |
| `Kind` | `Standard` (default) or `LongRunning`. A property of the token, not a second API (D8). |
| `OwnerTenantId` | The tenant of the security scope that created it, or none for a token the system created. |

Creating a source cancels nothing and writes nothing (D12): a token that is never canceled costs only its stamp on the
messages inside it.

### What creates a source {#what-creates-a-token}

| Token | Created by | Token id | Cancelable while | A cancel is remembered for |
|---|---|---|---|---|
| Schedule | the schedule, for every occurrence it fires | the schedule id | the schedule is active or paused | `ScheduleCancelRetention` |
| Schedule occurrence | the fire | the occurrence id (already the outbox message id of the occurrence) | the occurrence has not finished | `ScheduleCancelRetention` |
| Saga run | saga initiation; put on item work by the [saga dispatch method](#saga-dispatch) | the saga id (already the run's stream id) | the run is not final | `SagaRunCancelRetention` |
| Saga deadline | arming a deadline through `ISagaDeadlineScheduler` | `DeadlineScheduleId(sagaStreamId, deadlineName)` | the deadline is armed or its occurrence has not finished | `SagaDeadlineCancelRetention` |
| Lock-holding operation | acquiring a named lock (`[TakesLock<T>]`, or the explicit API) | the operation id (already on the grant as `o`) | the operation holds the lock | `LockOperationCancelRetention` |
| Caller-created | `IDistributedCancellation.CreateSource(lifetime)` | new `TrackedGuid` | its lifetime has not ended | the rest of its lifetime |

A schedule occurrence's token is linked to its schedule's, and a saga deadline's to its saga run's: canceling
the outer token cancels work under the inner one (see [linked tokens](#nested-tokens)).

### What a lifetime means {#lifetime}

In .NET a token has no lifetime: a source can be canceled for as long as it exists, and stays canceled. Two things
here cannot be unbounded, and the lifetime (D6) is exactly those two things and nothing more (D36):

1. **How long a cancellation is remembered.** A remembered cancel is an entry in every instance's memory or a row
   in every service's database. It cannot be kept forever.
2. **How long a token with no owner can be canceled.** A caller-created token belongs to nothing the framework can
   ask "is it still alive?". Without a bound it would be cancelable, and its stamps checked, forever.

It is **not** a deadline after which a live owner can no longer be canceled. The two kinds of token differ only in
where the bound comes from:

| | Framework-owned token | Caller-created token |
|---|---|---|
| Cancelable | For as long as its owner is alive: a recurring schedule that has run for a year, a saga run in its third day and an operation that has held its lock for an hour are all cancelable. | Until `ExpiresAt`: opened at + the lifetime the caller gave. |
| The stamp carries | No expiry. A message that carries the stamp is checked for as long as it exists. | `ExpiresAt`. Past it an enforcement point does not ask. |
| A cancel after that | The owning API answers from its own row: a schedule already completed or a run already final has nothing left to cancel as an owner. Its token can still be canceled by reference, which stops leftover work that still carries the stamp. | `CancelAsync` returns `DistributedCancelResult.Expired` and writes nothing. |
| The record is kept | For the kind's retention, measured from the cancel. | Until `ExpiresAt`. |
| The record is removed | By maintenance once its `expires_at` plus `RecordRetentionMargin` has passed on the database clock. | The same. |

- **A caller-created token cannot be created without a positive lifetime.** `CreateSource` has no overload without one; zero
  or a negative span throws `ArgumentOutOfRangeException`.
- **What bounds the canceled set for owned tokens** is the retention: the set holds the owned tokens canceled within
  their retention, and a canceled owner produces no new stamped work (a canceled schedule fires nothing, a canceled
  run dispatches nothing, a canceled operation's holding is gone and a fresh grant is refused).
- **`RecordRetentionMargin`** covers clock skew between instances and the database, so a record never disappears
  while a message that would still check for it can exist.

**Why the stamp of an owned token carries no expiry.** An earlier draft stamped every token with an expiry computed
when it was created, and an enforcement point skipped the lookup past it. For an owned token that put a deadline on
the owner: a saga run older than its stamps could no longer be canceled, because its messages had stopped checking.
Removing the expiry from the stamp removes the conflict. What it costs is that a message of an owned token is
looked up for as long as it exists, which is one in-memory lookup for a standard token and is the same probe
already folded into the fetch for a long-running one; and what keeps that lookup small is the retention, which
empties the canceled set, not the stamp.

A consequence to state plainly: **the retention must cover the longest delay leftover work can suffer after the
cancel**, and a caller-created token's lifetime the longest delay its work can suffer at all. A message that reaches
its first enforcement point after the record was removed (a long broker outage, a dead letter redriven days later)
is processed, because nothing remembers the cancel.

### How the token travels {#how-the-token-travels}

A token travels as a **stamp** on the envelope:

```csharp{title="The token a message carries" description="One envelope representation for both kinds: the chain of tokens the message is under, innermost first." category="Design" difficulty="ADVANCED" tags=["Cancellation","Envelope"] framework="NET10"}
public enum DistributedCancellationKind {
  Standard = 0,     // canceled tokens are held in each instance's memory
  LongRunning = 1,  // canceled tokens are looked up in the database
}

// On EnvelopeMetadata: the tokens this message is under, innermost first.
// Null (absent) for a message under no token.
public IReadOnlyList<DistributedCancellationToken>? CancellationTokens { get; init; }

// On DistributedCancellationToken (the public type, defined under Public API):
// the value every lookup compares, a deterministic id derived from (Id, OwnerTenantId).
// A cancel issued for the wrong owner derives a different key and matches nothing.
public Guid MatchKey { get; }
```

- **Carrier.** The chain of stamps is a member of `EnvelopeMetadata`, next to the facts it already carries for the same reason
  (`EphemeralTtlSeconds` as `ett`, `SupersedingKey` as `sk`): those members are written to the `metadata` column of
  `wh_outbox` and `wh_inbox`, cross the transport, and are readable in SQL. Hop metadata is not used, because
  `EnvelopeMetadata.ToSlim()` drops it.
- **Inheritance.** While a receptor runs for a message that carries a chain, the chain is the **ambient** token of
  that invocation (an `AsyncLocal`, the mechanism `ScopeContextAccessor.CurrentInitiatingContext` uses for
  correlation and causation ids, and `LockGrantCarrier` and `PriorityContext` use for lock grants and priority). The
  dispatcher stamps every envelope it creates from the ambient token, at the point it already snapshots the source
  envelope (`Dispatcher._captureAmbientSourceEnvelope`). This covers `SendAsync`, `PublishAsync`, local invokes,
  cascaded results and scheduled dispatches (`DispatchOptions.WithScheduledFor`).
- **Inheritance is by causation, not by correlation.** Two messages with the same correlation id are in the same
  token only if one was dispatched while handling the other, or both inside the same created source (D1).
- **Fan-out.** A composite's children inherit the composite's stamp: `CompositeInboxFanout`, which already copies
  the source's first-hop metadata to each child, copies the stamp too. A coalesced composite carries the stamp only when every member carries
  the same one; members with different stamps are not coalesced together.
- **Leaving the token.** `DispatchOptions.WithDistributedCancellation(DistributedCancellationToken.None)` dispatches one message with no chain: it leaves
  every parent token, not only the innermost. It is the only way out, and it is explicit at the call site (D3a).

### linked tokens {#nested-tokens}

Tokens nest (D11). Creating a source while another is ambient appends a stamp, and every message dispatched inside
carries the whole chain:

- **A message is canceled when any token in its chain is canceled** and that stamp has not expired. Each stamp is
  checked on its own: by its own kind's lookup, against its own expiry. A chain may mix kinds.
- **Canceling an outer token cancels the inner ones' work** with no extra record: the outer stamp is on every message
  the inner tokens produced. Canceling an inner token leaves the outer token's other work alone.
- **An inner token may outlive the outer one.** Its stamp is still checked after the outer stamp expired.
- **Framework chains:** a schedule occurrence carries `[occurrence, schedule]`; a fired saga deadline carries
  `[deadline, saga run]`, preceded by whatever token the saga itself was started in.

The chain is bounded (D24). The bound has a global default, `CancellationOptions.MaxLinkDepth` (default 8), and
can be given per source when it is created:

```csharp{title="Nesting depth: the global default and the per-token value" description="The depth a CreateSource call may produce is the value given to that call, else the global default." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","Configuration"] framework="NET10"}
// Global default, for every CreateSource that does not say otherwise.
services.Configure<CancellationOptions>(options => options.MaxLinkDepth = 8);

// Per token: this call may produce a chain of up to 12 stamps.
using var source = cancellation.CreateSource(TimeSpan.FromHours(1), maxDepth: 12);
```

- **Which wins.** The value given to an `CreateSource` call wins over the global default for that call, whether it is
  higher or lower. With no value the global default applies. The value governs the one check that call makes: "may
  this source be created at this depth?". It is not stored on the stamp and is not inherited, so a source created under
  this one is checked against its own argument or the global default of the service creating it.
- **Framework-created tokens** (schedule, occurrence, saga run, deadline) use the global default.
- **At the limit, creating fails.** `CreateSource` throws `InvalidOperationException`, naming the limit in force, where it
  came from (the call or the option) and the current depth, and a framework-created token fails the operation that
  needed it (starting the saga, arming the deadline) the same way. A token is never dropped from a chain, silently or otherwise: dropping the outermost would lose a
  cancel, and dropping the innermost would make a returned token cancel nothing.
- **The limit applies where a source is created, never on receipt.** A service configured with a smaller limit still
  honors every stamp of a longer chain it receives.
- **Envelope size.** A stamp serializes to roughly 120 bytes plus the owner tenant id, so a full default chain adds
  about 1 KB to the envelope. The chain counts toward `DispatchOptions.MaxPayloadBytes` like the rest of the
  metadata.

## Public API {#public-api}

The API is .NET's token source and token pair (D37), so it reads the way `CancellationTokenSource` and
`CancellationToken` do.

```csharp{title="The public surface" description="A distributed token source and token pair. One API for both kinds; the kind is an argument with a default." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","API"] framework="NET10"}
// The token: what messages carry and what a canceler holds. A small serializable value
// (ToString / TryParse), safe to hand to another service.
public readonly record struct DistributedCancellationToken(
  Guid Id,
  string? OwnerTenantId,
  DateTimeOffset? ExpiresAt,   // null for a framework-owned token
  DistributedCancellationKind Kind) {

  // The token of work under no source.
  public static DistributedCancellationToken None => default;
  public bool CanBeCanceled => Id != Guid.Empty;
}

public enum DistributedCancelResult {
  Canceled = 0,         // the record was written and the notice queued
  AlreadyCanceled = 1,  // idempotent: the record existed
  Expired = 2,          // a caller-created token past its lifetime; nothing written
  NotAuthorized = 3,    // the caller is neither the owner tenant nor the system
  CanceledLocally = 4,  // enforced in this service only: not every service understands a cancel yet
  NotAvailable = 5,     // not every instance of this service understands a cancel yet; nothing written
}

public interface IDistributedCancellation {
  // A new source, linked to the token of the current work when there is one. The lifetime is required.
  // maxDepth: the longest chain this call may produce; null uses CancellationOptions.MaxLinkDepth.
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

  // Cancels the token in this service and every service it traveled to.
  ValueTask<DistributedCancelResult> CancelAsync(
    DistributedCancellationToken token, string? reason = null, CancellationToken cancellationToken = default);

  // True when this service has a cancellation record for the token.
  ValueTask<bool> IsCancellationRequestedAsync(
    DistributedCancellationToken token, CancellationToken cancellationToken = default);
}

public sealed class DistributedCancellationTokenSource : IDisposable {
  // What a canceler holds and what messages dispatched under this source carry.
  public DistributedCancellationToken Token { get; }

  // The ordinary token, canceled in this process when the source is canceled from anywhere.
  public CancellationToken CancellationToken { get; }

  public ValueTask<DistributedCancelResult> CancelAsync(
    string? reason = null, CancellationToken cancellationToken = default);

  // A durable timed cancel: a one-shot schedule that cancels this source after the delay.
  // Not the lifetime: the lifetime ends with the token forgotten, this ends with it canceled.
  public ValueTask CancelAfterAsync(TimeSpan delay, CancellationToken cancellationToken = default);

  // Stops linking new work to this source. Does not cancel.
  public void Dispose();
}
```

`CancelAfterAsync` arms a keyed one-shot schedule in the temporal engine whose occurrence cancels the token; calling
it again moves the schedule, and canceling the source first makes the schedule a no-op. `CurrentCancellationToken`
is the token the framework would hand a receptor for the current work, for code deeper in the call that was not
passed it; outside any source it is `CancellationToken.None`.

### Creating a source {#creating-a-source}

```csharp{title="A caller-created token" description="Everything dispatched in the using block carries the token; the lifetime is a required argument." category="Design" difficulty="BEGINNER" tags=["Cancellation","Dispatcher"] framework="NET10"}
public sealed class ImportController(IDispatcher dispatcher, IDistributedCancellation cancellation) {
  public async Task<DistributedCancellationToken> StartAsync(ImportRequest request, CancellationToken ct) {
    using var source = cancellation.CreateSource(TimeSpan.FromHours(2));

    foreach (var file in request.Files) {
      await dispatcher.SendAsync(new ImportFile(file), new DispatchOptions().WithCancellationToken(ct));
    }

    return source.Token; // hand this to whoever may cancel the import
  }
}
```

Disposing the source stops linking new work to it. It does not cancel the token and does not end it: messages
that already carry the token keep it. Where the source is in hand, `await source.CancelAsync("reason")` cancels it;
anywhere else, the token is enough.

### Canceling a token {#canceling-a-token}

```csharp{title="Canceling a token, locally or from another service" description="The same call from the service that created the source or from any other service that holds the token." category="Design" difficulty="BEGINNER" tags=["Cancellation","API"] framework="NET10"}
public sealed class CancelImportReceptor(IDistributedCancellation cancellation) : IReceptor<CancelImport> {
  public async ValueTask HandleAsync(CancelImport message, CancellationToken cancellationToken = default) {
    var result = await cancellation.CancelAsync(message.Token, "canceled by the operator", cancellationToken);
    if (result == DistributedCancelResult.NotAuthorized) {
      throw new UnauthorizedAccessException("This caller does not own the token.");
    }
  }
}
```

`CancelAsync` behaves the same wherever it is called, because every service that receives the cancel, including the
one that issued it, runs the same steps (see [Canceling](#canceling)). Framework tokens are canceled through the API
that owns them: `IScheduleManager.CancelAsync` and `CancelByKeyAsync`, `CancelSagaCommand`, and
`ISagaDeadlineScheduler.CancelDeadlineAsync` build the token from their own row and call the same path. There is no
cancel by bare id (D12): nothing records a live source, so the token is the only place its expiry, kind and owner are
known. `DistributedCancellationToken` has a compact string form (`ToString` and `TryParse`) for carrying it in a message, a
URL or a stored record.

A caller that is waiting on work when its token is canceled (a local invoke awaiting a response, a request/response
wait, a perspective wait) receives **`DistributedOperationCanceledException`** (D18, name provisional):

```csharp{title="What a waiting caller receives" description="A subclass of OperationCanceledException that carries the canceled token, so existing catch blocks keep working and new ones can tell a token cancel from the caller's own token." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","API"] framework="NET10"}
public sealed class DistributedOperationCanceledException : OperationCanceledException {
  // The token whose cancel ended the wait: the canceled stamp nearest the message.
  public DistributedCancellationToken Token { get; }

  // The reason the canceler gave, when this service has the record.
  public string? Reason { get; }
}
```

It is thrown only by the framework's own awaits. A receptor's own awaits on its `CancellationToken` throw whatever
the awaited API throws, as with any token. `SendAsync` and `PublishAsync` do not throw it for a message dispatched
under a canceled token: they have nothing to wait for, the message is stored with its chain, and it is canceled at
the next enforcement point (D3a), so a receptor that ignores its token can still finish.

### Observing cancellation in a receptor

A receptor observes a token cancel through the parameter it already has:

```csharp{title="A receptor observing cancellation" description="The CancellationToken a receptor receives is canceled when the token of its message is canceled, from any service." category="Design" difficulty="BEGINNER" tags=["Cancellation","Receptors"] framework="NET10"}
public sealed class ImportFileReceptor(IFileStore files, IDispatcher dispatcher) : IReceptor<ImportFile> {
  public async ValueTask HandleAsync(ImportFile message, CancellationToken cancellationToken = default) {
    await foreach (var row in files.ReadRowsAsync(message.Path, cancellationToken)) {
      // Inherits the token. Canceled with it.
      await dispatcher.SendAsync(new ImportRow(row), new DispatchOptions().WithCancellationToken(cancellationToken));
    }

    // Must survive a cancel: leaves the token explicitly.
    await dispatcher.PublishAsync(
      new ImportFileClosed(message.Path),
      new DispatchOptions().WithDistributedCancellation(DistributedCancellationToken.None));
  }
}
```

The least-resistance path is the correct one: a receptor that passes its token on, as it would in any .NET code,
stops when the token is canceled; a receptor that dispatches normally keeps its output under the token. Nothing is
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
| Cost per message that carries a token | one in-memory lookup per enforcement point | a lookup folded into the statement that already reads the row; a point read where no row is fetched |
| Cost on every instance | one small entry per canceled token, until the token expires | none |
| A running receptor learns of a cancel by | the notification, then the poll | the notification, then the lease renewal (D15) |
| Choose it when | by default | the lifetime is long enough that holding canceled ids in every instance for that long is the wrong trade |

`LongRunning` is chosen deliberately and sparingly: it trades a database check per message that carries one for not occupying
memory on every instance for days. Both kinds require a lifetime.

A standard token has no maximum lifetime (D17). Creating one with a lifetime above `StandardLifetimeWarningThreshold`
(default 24 hours) succeeds, logs a warning that names the lifetime, the threshold and `LongRunning`, and increments
`whizbang.cancellation.standard_lifetime_warnings`.

```csharp{title="Creating a long-running source" description="The kind is an argument of the same call; nothing else about the code changes." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","Long-Running"] framework="NET10"}
using var source = cancellation.CreateSource(TimeSpan.FromDays(5), DistributedCancellationKind.LongRunning);
await dispatcher.SendAsync(new MigrateArchive(archiveId));
```

### Options

```csharp{title="CancellationOptions" description="Turnkey defaults; every timing is configurable. Section Whizbang:Cancellation." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","Configuration"] framework="NET10"}
public sealed class CancellationOptions {
  public const string SECTION = "Whizbang:Cancellation";

  // Off: stamps still travel and are inherited, nothing is enforced, CancelAsync still records and notifies.
  public bool Enabled { get; set; } = true;

  // The operator switch. Off: a cancel is enforced in this service only. On: other services are told,
  // once every service in the directory has announced that it understands a cancel.
  public bool CrossService { get; set; }

  // The poll backstop for the cancellation record. Bounds how stale an instance can be.
  public TimeSpan PollInterval { get; set; } = TimeSpan.FromSeconds(5);

  // How long past expires_at a cancellation record is kept (clock skew).
  public TimeSpan RecordRetentionMargin { get; set; } = TimeSpan.FromMinutes(5);

  // Creating a Standard source with a longer lifetime warns; it never throws.
  public TimeSpan StandardLifetimeWarningThreshold { get; set; } = TimeSpan.FromHours(24);

  // The longest chain of linked tokens a message may carry, unless a CreateSource call gives its own limit.
  // Creating past the limit in force throws.
  public int MaxLinkDepth { get; set; } = 8;

  // How long a cancel of a framework-owned token is remembered and enforced, measured from the cancel.
  // The token itself is cancelable for as long as its owner is alive.
  public TimeSpan ScheduleCancelRetention { get; set; } = TimeSpan.FromHours(1);
  public TimeSpan SagaRunCancelRetention { get; set; } = TimeSpan.FromHours(24);
  public TimeSpan SagaDeadlineCancelRetention { get; set; } = TimeSpan.FromHours(1);
  public TimeSpan LockOperationCancelRetention { get; set; } = TimeSpan.FromHours(1);

  // Kinds of framework-created tokens.
  public DistributedCancellationKind ScheduleTokenKind { get; set; } = DistributedCancellationKind.Standard;
  public DistributedCancellationKind SagaRunTokenKind { get; set; } = DistributedCancellationKind.Standard;
  public DistributedCancellationKind LockOperationTokenKind { get; set; } = DistributedCancellationKind.Standard;
}
```

The class follows the existing convention (a sealed options class with a `SECTION` constant, bound through
`GetSection(...).Bind(options)` so the binder source generator handles it for AOT). A non-positive interval or
lifetime is rejected at startup, naming the key. Nothing in the API uses reflection: the token is a plain
value with source-generated JSON, and the lookup is resolved by kind from two registered singletons.

## One design, two lookups {#shared-design}

D8 is a design constraint on everything on this page: **the kind of a token changes one component.**

| Component | Standard | Long-running |
|---|---|---|
| Token model, `DistributedCancellationToken`, lifetime rule | shared | shared |
| Envelope stamp, ambient inheritance, `WithDistributedCancellation(None)` | shared | shared |
| `IDistributedCancellation` (create, cancel, query) | shared | shared |
| Durable record (`wh_cancellations`) and its maintenance | shared | shared |
| Cross-service notice and its authority check | shared | shared |
| In-service notification and poll of the record | shared | shared |
| Enforcement points and the "canceled" outcome | shared | shared |
| Lock release, tag hooks and the saga cancellation hook | shared | shared |
| The cancellation stage and its once-per-service claim | shared | shared |
| Registry of running invocations and their tokens | shared | shared |
| **`ICanceledTokenLookup`** | **`MemoryCanceledTokenLookup`** | **`DatabaseCanceledTokenLookup`** |

```csharp{title="The one component that varies" description="Every enforcement point asks the same question through one abstraction; the implementation is chosen by the stamp's kind." category="Design" difficulty="ADVANCED" tags=["Cancellation","Internals"] framework="NET10"}
// What a fetch statement already answered for the row, when it did.
public readonly record struct FetchedCancellationAnswer(bool Known, bool Canceled);

public interface ICanceledTokenLookup {
  DistributedCancellationKind Kind { get; }

  // Standard: reads the instance's set; never touches the database.
  // LongRunning: returns the answer the fetch attached to the row; where no row was fetched
  // (a local dispatch), reads the record by key.
  ValueTask<bool> IsCancellationRequestedAsync(
    DistributedCancellationToken stamp, FetchedCancellationAnswer fetched, CancellationToken cancellationToken);
}
```

Every enforcement point calls one internal `CancellationEnforcer`, which does, in order: no stamp, return "not
canceled" (the cost for a message under no token is this null check); a caller-created token past its `ExpiresAt`, return "not canceled";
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
  ADB-->>A1: NOTIFY (token canceled)
  ADB-->>A2: NOTIFY (token canceled)
  A2->>ADB: poll backstop (every PollInterval)
  ADB->>BR: outbox drain publishes the notice
  BR->>B1: notice (one instance of B consumes it)
  B1->>BDB: authority check, then record and signal
  BDB-->>B1: NOTIFY (token canceled)
  BDB-->>B2: NOTIFY (token canceled)
  B2->>BDB: poll backstop (every PollInterval)
```

### 1. The durable record

One table per service database, the same for both kinds:

```sql{title="The cancellation record" description="One row per canceled token and owner, in every service the cancel reached. Rows exist only for canceled tokens." category="Design" difficulty="ADVANCED" tags=["Cancellation","Schema"]}
CREATE TABLE wh_cancellations (
  match_key       UUID        PRIMARY KEY,   -- derived from (token_id, owner_tenant_id)
  token_id        UUID        NOT NULL,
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
The key is `match_key`, not `token_id`, so a cancel issued under the wrong owner cannot occupy the row of the real
token (see [Security](#security)). The table ships in a new migration; no existing migration is edited.

### 2. The in-service notification

In the same transaction the service publishes a **`TokenCanceledSignal`** on the
[signal bus](../v1.0.0/fundamentals/signal-bus/signal-bus.md): `Broadcast` targeting, `Durable` delivery class, sent
with `wh_publish_signal`, so it commits or rolls back with the record. It follows the bus's rule that a signal is a
doorbell and the database is the truth: on receipt an instance reads the records past its watermark
(`WHERE seq > @watermark`), which is the same statement the poll runs.

### 3. The cross-service notice {#cross-service-notice}

In the same transaction the service that **issued** the cancel writes a `DistributedCancelNotice` to its outbox. It is a
system message carried on the system broadcast inbox that every service already subscribes to (`inbox.whizbang`), the
path system commands such as `RebuildPerspectiveCommand` use (D16). No broker entity is added. It is dispatched
under no token, is a control-plane message, and is delivered at least once through the outbox, so the cancel
survives a restart of the issuer and reaches a service that was down when it comes back.

A service that receives the notice checks the canceler's authority, then runs steps 1 and 2 in its own database. It
does not publish the notice again. It writes the record whether or not it has ever seen the token, because work in
the token may still be on its way.

### How every instance learns of it

A broker notice is consumed by one instance of each service. The other instances learn from the database (D5):

| Step | Mechanism | Reaches |
|---|---|---|
| 1 | The consuming instance (or the issuer) writes `wh_cancellations` | the service's database |
| 2 | `TokenCanceledSignal` over `LISTEN`/`NOTIFY` on the broadcast channel | every instance connected at that moment |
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
- **A `LongRunning` token at a fetch** has no window in the service's own database: the statement reads the record.
- **A receptor running under a `LongRunning` token** is canceled within one lease renewal period at the latest
  (see [While a receptor is running](#while-running)).

Work that slips through a window is not lost to cancellation: a message processed in the window dispatches work that
carries the token, and that work meets the next enforcement point (D3a).

## Enforcement points and outcomes {#enforcement}

There are six enforcement points. Each calls the same `CancellationEnforcer`.

| Point | Where | When a token in the message's chain is canceled |
|---|---|---|
| **Outbox drain** | `OutboxDrainWorker` and `OutboxPublishWorker`, at the existing pre-publish gate (where `IOccurrencePublishGate` is asked today), before any lifecycle stage of the row | A command or other non-event row is not published and completes as **canceled**. An event row is **published as a fact, marked canceled** (D39); no outbox stage receptor runs for it. |
| **Inbox dispatch** | `InboxDispatchWorker`, with its existing early-return gates (disabled subsystem, control-plane drop, no consumer), before any lifecycle stage of the row | No receptor runs. The row completes as **canceled**. |
| **Local dispatch** | `Dispatcher`, before a local receptor is invoked for a stamped message (the seam `_withTimeout` names) | No receptor runs. A caller awaiting a result receives `DistributedOperationCanceledException`. |
| **Receptor invocation** | before **every** receptor call, on every path: the shared admit step in `ReceptorInvoker` and in the dispatcher's own invokers ([below](#per-receptor-check)) | The receptor is not called, and neither is any later one. |
| **Perspective apply** | the perspective runner's fold points, live and on rebuild, rewind and replay | The perspective does not apply the event, unless it had already applied it before the cancel ([a canceled event](#canceled-event)). |
| **Running receptor** | the running registry, for every invocation path | The receptor's `CancellationToken` is canceled. |

`ReceptorInvoker` already has the shape this needs: for a refused command `_messageToHandle` returns null, so every
later stage, tag hook and lock ending is skipped (`CommandRefusal`). That mark is in memory and keyed by the envelope
instance; a cancel must also hold across a restart and in the perspective worker's own copy of the envelope, which is
why the canceled outcome is recorded durably (below).

### An event is published as a fact {#published-as-a-fact}

An event under a canceled token is still an event that was raised (D9, D39). At the outbox drain it is published,
with a **canceled mark** on the wire envelope (`cnc`, beside `StateOnly` and `Repaired`). A receiving service that
sees the mark treats the event as canceled without a lookup, so the outcome does not depend on the cancel notice
having reached that service yet, or on the cancel still being remembered there. The receiver stores the event with
its canceled status, applies it to nothing, runs no receptor, completes its inbox row as canceled and fires its own
cancellation stage. The whole of this is [a canceled event: recorded, not applied](#canceled-event).

Because the event is published and stored everywhere, the integrity audit sees no gap and needs no exclusion.

### Before every receptor {#per-receptor-check}

D38: the check is made before **every** receptor call, not once per stage. A cancel that arrives between two
receptors of one stage stops the second and every later one.

**Where it lives.** `ReceptorInvoker._invokeCoreAsync` today decides once per stage whether a message is handled at
all (`_messageToHandle`, where a refused command is dropped), then loops over the stage's receptors and admits each
one (`_admitAsync`). The cancellation check joins the per-receptor admit step, at the top of that loop. The
dispatcher's own invokers do not go through `ReceptorInvoker` (the generated receptor invokers and publishers, the
cascade publisher, the foreign-assembly lookups and runtime receptors); they share an admit step,
`AdmitReceptorAsync`, and the check is made there too. So there is one check, in the one step that already runs
before a receptor is called, on every path. A guard test fails when a generated or hand-written invoker calls a
receptor without it.

**What it reads, and what it costs.** Each invocation already has an ordinary `CancellationToken` linked to the
message's chain, which the running registry cancels when the instance learns of a cancel. The check between
receptors reads that token:

| | Cost per receptor call |
|---|---|
| A message under no token | Nothing: there is no linked token to read. |
| Standard kind | One read of the linked token's flag. The memory lookup that sets it was already made when the instance learned of the cancel. |
| Long-running kind | The same one read. **No database read per receptor.** The linked token is canceled by the notification and the poll, and by the lease renewal at the latest, exactly as for a receptor that is running ([while a receptor is running](#while-running)). The fetch answered the database question once, before the first receptor. |

So the staleness between two receptors is the staleness a running receptor already has, and no kind pays a lookup
per receptor.

**What a partly run stage gets.**

- The receptors that ran stand, and their invocations are recorded on the envelope as they are today (a receptor is
  recorded when it succeeds).
- The receptors that had not run do not run. The stage's tag hooks do not run, as they do not today when a stage
  does not finish.
- No later stage starts. The cancellation stage fires once, with `HandlerRan` true and the point
  `StageReceptor`.
- The message is not failed and not retried: its row completes as processed, with the canceled outcome recorded, as
  for a receptor that ignored its token. If the message is delivered again, the receptors already recorded are not
  run a second time and the rest still do not run.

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
  own outcome and never ask about the token again, so the outcome outlives the token's cancellation record.

### A running receptor {#a-running-receptor}

When a record arrives (by notification, tail, poll, lease renewal or startup load) the running registry cancels the
linked token of every invocation whose chain matches. Then:

| The receptor | Outcome |
|---|---|
| Throws `OperationCanceledException` from the token's token | The message completes as **canceled**, not failed. Its uncommitted unit of work is discarded as for any thrown receptor; anything it had already committed stays. The cancellation stage fires. |
| Ignores the token and returns normally | **Its run stands** (D3): the row completes as processed, its events are stored, its response is returned. The framework still responds: no later stage receptor is started for the message, and the cancellation stage fires in their place. |
| Either way, work it dispatched | Carries the chain. It is canceled at the next enforcement point (D3a), unless it was dispatched with `WithDistributedCancellation(DistributedCancellationToken.None)`. |

The worker distinguishes a token cancel from its own stop or a lease deadline by asking the enforcer, not by the
exception type: `OperationCanceledException` with the host stopping or the lease expired keeps today's behavior (the
row is released and retried).

## A canceled event: recorded, not applied {#canceled-event}

D39 and D40. An event under a canceled token is still an event that was raised, and each service runs as its own
standalone application with its own history. So the event is **published and captured as a fact, already canceled**:
every service stores it, where it can be validated and its integrity verified. And it is **not applied**: no
receptor runs for it and no perspective applies it, at first processing and on every later rebuild, rewind and
replay.

A cancel does not undo, and it stops anything that has not been completed yet. That is decided **per piece of
work, not per event**. For one event in one service the pieces of work are each perspective's apply, each
receptor's run and each further dispatch. When the cancel reaches the service, the pieces already completed stand
and the rest do not happen.

### Where the canceled status lives {#canceled-status}

The status has to be durable **with the event**, because the cancellation record is forgotten after its retention
and a rebuild years later must give the same answer.

| Place | What carries it | Set when |
|---|---|---|
| **The sender's history** | A new flag, `EventFlags.Canceled` (`1 << 10`, the first free bit), in `wh_event_store.flags` | At the insert, when the event is stored under a token that is already canceled: the dispatcher decides that before it starts either the local receptors or the outbox write. Or later, by one `UPDATE` of that row, when an enforcement point first finds the event canceled after it was stored. |
| **The wire** | A canceled mark on the envelope, `cnc`, beside `StateOnly` (`sto`) and `Repaired` (`rep`) | By the sender's outbox drain when it publishes an event whose row carries the flag. It is copied everywhere `sto` is copied today (the envelope serializer, the drain's envelope copy, retyping, both fan-out sites). |
| **Each receiver's history** | The same flag in that service's `wh_event_store.flags` | At the insert: `ReceivedInboxMessageBuilder` adds the flag to the inbox message's flags when the envelope carries the mark, and `_wh_emit_received_events` stores the row with it. A receiver that finds the token canceled by its own record, for an event that arrived unmarked, sets it by the same `UPDATE` as a sender. |
| **A redelivered or backfilled copy** | A per-child canceled list on `RedeliveryComposite`, which carries no per-child flags today | By the origin's `RedeliveryPump`, from the stored flag, so a service that recovers the event later stores it canceled too. |

- **The flag is set, never cleared.** Flags are already updated after insert by other features (reclassification,
  integrity exclusion, superseding history), so this is not a new kind of write. It is made only for a canceled
  event.
- **It is not part of the integrity digests.** The digests are computed over event ids, and the rule that decides
  which events count tests only the ephemeral, at-most-once and excluded flags. The canceled flag is left out of
  that rule on purpose, so a canceled event is present and verified in every service, and "not applied" is never a
  gap or a drift.
- **No event reader returns `flags` today.** The live drain (`get_stream_events_with_origin_order`), the event
  store's reads (`EFCoreEventStore.EventRow`, `EventStoreRecord`), the archive read-through (`StreamEventData`) and
  the Dapper stores each gain it, with the applied record below, in the read they already make. The SQL functions
  get new names, because a function's result never changes under its name.

### Stop what is not completed, per piece of work {#per-work-rule}

| Piece of work for the event, in one service | Already completed when the cancel reaches the service | Not yet completed |
|---|---|---|
| A perspective's apply | Stays applied. Nothing is rewound. | Does not apply it. Its cursor and checkpoint still advance past the event. |
| A receptor's run | Its run stands. | Does not run. |
| A dispatch the event would cause | What was dispatched carries the token and is canceled at its own next check. | Is not dispatched. |
| A stage's receptors | The ones that ran stand. | Do not run ([before every receptor](#per-receptor-check)). |

**How a perspective that applied the event is told from one that has not, with no extra write.** Perspective work
for an event is a `wh_perspective_events` row per perspective, created when the event is stored and retired when
that perspective has applied it. So at any moment, a perspective that consumes the event's type and has **no
pending work row** for it has applied it, and one that still has a pending row has not. Nothing is recorded on the
normal path to know this.

**An event that arrives already canceled** (stored with the flag) gets no perspective work at all: the two places
that create it (the outbox chain and the inbox chain, and the collective sink inserts beside them) skip an event
whose flag is set. Nothing has applied it and nothing will.

### Making rebuild give the same answer {#rebuild-determinism}

Rebuild, rewind and replay read the event store, not the work rows, which are long gone. A rebuild that read only
"this event is canceled" would skip it for every perspective, and so would **un-apply** it for a perspective that
had applied it before the cancel arrived. That would be an undo, and it would make the rebuilt model differ from
the live one. So the per-consumer result has to be recorded, once, when the event is marked:

**The record.** `wh_event_store` gains one nullable column, `applied_before_cancel TEXT[]`: the names of the
perspectives that had completed their apply of this event when it was marked canceled.

```sql{title="Marking a stored event canceled" description="One statement, made only when an event is found canceled after it was stored: it sets the flag and records which perspectives had already applied the event." category="Design" difficulty="ADVANCED" tags=["Cancellation","Event Store","SQL"]}
-- A sketch: the association and work-row column names are illustrative.
UPDATE wh_event_store es
SET flags = es.flags | 1024,                      -- EventFlags.Canceled
    applied_before_cancel = (
      SELECT array_agg(ma.target_name)            -- every perspective that consumes this type...
      FROM wh_message_associations ma
      WHERE ma.normalized_message_type = es.event_type
        AND ma.association_type = 'perspective'
        AND NOT EXISTS (                          -- ...and has no work still outstanding for the event
          SELECT 1 FROM wh_perspective_events pe
          WHERE pe.event_id = es.event_id
            AND pe.perspective_name = ma.target_name
            AND pe.processed_at IS NULL
            AND pe.instance_id IS NULL))          -- a unit in progress (leased) counts as applied (D43)
WHERE es.event_id = @event_id
  AND es.flags & 1024 = 0;                        -- the first marker wins; the record is written once
```

| | |
|---|---|
| **Written** | Only for an event that is marked canceled after it was stored. Never on the normal path, and never for an event stored already canceled (its column is null: nothing applied it). |
| **Null means** | No perspective had applied it. That is the common case: an event is usually canceled before anything consumed it. |
| **Read** | With the event row, by every reader, in the read it already makes. No join, no second query, no round trip. |
| **The rule every consumer uses** | Apply the event if its flag is not set. If it is set, apply it only if this perspective is named in `applied_before_cancel`. |
| **Live processing and rebuild agree** | Both evaluate that same rule on the same row, so a perspective gets the same answer for the same event every time. |

The record is a column on the event row (D42), so it travels with the event everywhere the event goes (archive,
restore, purge, erasure) and a rebuild needs no join. A separate exceptions table keyed by event and perspective
was considered and rejected: every one of those paths would have had to learn a second table.

**A perspective that is in the middle of applying the event when it is marked counts as applied, and finishes**
(D43). Its work row is leased at that moment, so the mark names it in `applied_before_cancel`, and its unit is let
complete, including across a retry after a crash. The reason is in the source: nothing shows a perspective's model
write and the settle of its work row committing as one transaction, so "not yet settled" does not prove "not yet
written", and a rule that tried to stop such a unit could record "not applied" for a model that has the event.
Counting it as applied is the one answer that is the same however the race falls. It is the same allowance a
receptor already running gets: it is asked to stop, not cut off.

### What can differ, and what cannot {#what-can-differ}

This is the documented half of the rule. For one event:

**Between consumers in one service.** Perspectives that had applied the event before the cancel reached the service
have it; perspectives that had not, do not. Receptors that had run, ran; the rest did not. The split is recorded
and is permanent.

**Between services.** Each service learns of the cancel at its own time, so each has its own split. A service the
event reached already canceled applies nothing. A service that had finished everything before its cancellation
record arrived applied everything. The integrity digests agree in every case, because they verify that each
service has the event, not what it did with it.

**What cannot differ.** Every service has the event in its history. Within one service, one consumer gets the same
answer for the same event forever: live, on rebuild, on rewind, on replay, after an archive and a restore.

**A worked example.** Service A raises `OrderPriced` under token T. Three of A's perspectives consume it
(`Orders`, `Revenue`, `Search`) and service B consumes it with one perspective (`Fulfillment`) and one receptor.

1. A stores `OrderPriced` and its perspective work. `Orders` applies it.
2. T is canceled. A writes its cancellation record.
3. A's perspective worker reaches `Revenue`, finds T canceled, and marks the event: the flag is set and
   `applied_before_cancel` becomes `{Orders}`. `Revenue` and `Search` do not apply it; their cursors move past it.
4. A's outbox drain publishes `OrderPriced` with the canceled mark.
5. B receives it, stores it with the flag set and creates no perspective work. `Fulfillment` does not apply it and
   B's receptor does not run. B's cancellation stage fires once.

| | `Orders` (A) | `Revenue` (A) | `Search` (A) | `Fulfillment` (B) | B's receptor |
|---|---|---|---|---|---|
| Live | applied | not applied | not applied | not applied | did not run |
| After a rebuild, at any later time | applied | not applied | not applied | not applied | does not run |
| The event is in the service's history | yes | yes | yes | yes | |

If T had been canceled one step earlier, before `Orders` applied the event, the first column would read "not
applied" in both rows. If B's cancellation record had arrived late and the event had not carried the mark, B would
have applied it and run its receptor, and that would stand.

### What happens when a canceled event is stored {#store-time-effects}

D44: a canceled event triggers **no store-time side effect**. Storing an event does more than insert a row, and
some of what it does acts on other things: it can end a stream, cause another event to be deleted, queue work. An
event stored already canceled does none of that. It is put in the history, in order, verifiably, and it changes
nothing else.

The list below is every effect found in the store functions (`store_outbox_messages`, `_emit_event_store_chain`,
`_wh_emit_received_events`, `store_inbox_messages`, `wh_append_event`), in `stamp_pending_commit_sequences`, in the
triggers on `wh_event_store`, and in the code that decides flags and audit before the store. Each is one of two
kinds. A **consequence** acts on something other than the event's own record and is suppressed by a test of the
canceled flag at the place named. A **fact** is part of recording the event so that it is in the history and can
be verified, and is kept.

**Suppressed for a canceled event:**

| Effect | Where it happens today | How the flag suppresses it | Test |
|---|---|---|---|
| **Sealing the stream.** A terminal event marks its stream sealed and later appends are refused. | The three store chains, where the terminal flag is tested | The seal is skipped when the canceled flag is set. The lifecycle row is still updated for the stream's last version and size. | `ACanceledTerminalEvent_DoesNotSealItsStreamAsync` |
| **Refusing the rest of the batch.** Events after a terminal one in the same batch are refused before the ledger is read. | `_wh_sealed_stream_refusals`, and the pre-tests in the emit and receive chains | A canceled terminal event is not an "ending" for this test, or the batch's later events would be dead-lettered for a seal that never happens. | `EventsAfterACanceledTerminalEvent_InTheSameBatch_AreStoredAsync` |
| **Superseding: queuing older copies.** A newer copy with the same key queues the older ones for deletion. | `_wh_queue_superseded_events`, called by each chain | A canceled copy queues nothing. | `ACanceledCopy_QueuesNoOlderCopyForDeletionAsync` |
| **Superseding: dropping an inbound event** because a newer copy is already stored. | `store_inbox_messages` | A stored copy that is canceled is not "newer" for this test, so it does not cause an applied copy to be dropped. | `AnInboundEvent_IsNotDroppedBecauseOfACanceledNewerCopyAsync` |
| **Superseding: the reap and the backfill.** The reaper decides the deletion again at reap time; a backfill stamps and queues old rows. | `wh_reap_superseded_events`, `wh_superseding_history_apply` | Both ignore a canceled copy, so an older applied copy is never removed because of one. | `TheReaper_NeverRemovesAnAppliedCopy_BecauseOfACanceledOneAsync`, `TheSupersedingBackfill_SkipsCanceledEventsAsync` |
| **Perspective work.** | The emit and receive chains, joined to the type's associations | No `wh_perspective_events` row is created. | `Receive_EventMarkedCanceled_IsStoredWithTheFlag_AndGetsNoPerspectiveWorkAsync` |
| **The collective sink row.** | Beside the perspective work | No sink row is created. | `Receive_CanceledCollective_QueuesNoSinkRowAsync` |
| **Flagging a cursor for rewind** because a late event arrived. | The receive chain, driven from the new perspective work | Follows from no perspective work: a canceled late event forces no rewind. | `ACanceledLateEvent_ForcesNoRewindAsync` |
| **The collective ordering head.** A collective links to its predecessor and later collectives wait on it. | `wh_link_collective_predecessor`, from `store_outbox_messages` | A canceled collective is not linked, so nothing waits on it. | `ACanceledCollective_IsNotAnOrderingPredecessorAsync` |
| **Reopening an archived stream.** An event to an archived stream can start a new generation and restore rows. | `_wh_start_new_generations` | A canceled event does not start a generation. Whether it can then be stored against the archived stream is decided by the existing archived-version refusal, as for any event that policy does not let reopen the stream. | `ACanceledEvent_DoesNotReopenAnArchivedStreamAsync` |
| **The perspective doorbell.** | `store_outbox_messages` and the stamper | Follows from no perspective work. | covered by the perspective work test |
| **Ending a saga run** in the maintenance view of unclosed runs. | `wh_unclosed_run_candidates`, which treats a stored ending event as the end | A canceled ending event is not an end. | `ACanceledEndingEvent_DoesNotEndItsSagaRunAsync` |
| **Tracking the event for a perspective wait.** | The dispatcher, when it emits (`TrackEmittedEvent`, `TrackEvent`) | An event stored canceled is not tracked. | `PerspectiveWait_OnAnEventStoredCanceled_IsNotTrackedAsync` |

**"First in stream."** It is not written at store time; it is computed when events are read, as "version 1, with
no version 0". With a canceled first event that would leave the stream with no first event at all, and a
perspective's row start depends on it. So for a perspective, **the first event is the first one it applies**: a
canceled event it does not apply is not "first" and does not use up "first". It is computed in the same read, and
only when the lowest versions are canceled.
`FirstInStream_IsTheFirstEventThePerspectiveApplies_WhenEarlierOnesAreCanceledAsync`.

**Kept, because they are the record itself:**

| Effect | Why it is part of the fact |
|---|---|
| Version assignment and its lock; the expected-version check | The event's place in its stream. |
| The stream lifecycle row's last version and size | Later appends and archived-version refusal are computed from it. |
| The stream digest fold, the held fold and the sealed-epoch touch | Every service must fold the same set of events, or integrity would report a difference. |
| The superseding key on the row | The digest folds a keyed event by its key slot. The key stays; only what the key causes is suppressed. If it were dropped for a canceled event, a sender that stored the event before the cancel and a receiver that stored it after would fold it differently. |
| Commit sequence, predecessor and publish stamping, and the doorbell that wakes the stamper | A gap in the sequence would stall receivers of order-critical events. |
| Origin service, origin sequence and origin stream version | Where the event came from. |
| The event body, and the staging row of the linked write form | The event itself. |
| Subject ids | Erasure must still find the event. |
| The deduplication row; the derived-id collision check | Arrival identity. |
| The outbox row's transport columns (schedule time, sequence hold, priority, coalesce group, emission position) and its doorbell | The event is still published. |
| The active-stream pin | Routing of the row that carries the event. |
| A schedule occurrence's run-history row | A fact about the schedule. |
| An ephemeral event's expiry and reaping | The event's own storage lifetime. It acts on nothing else. |
| The audit record | D45: a canceled event is audited, marked canceled. It is the one thing emitted for it. |
| The named-lock carrier index entry of a row that carries a grant | D35: the carried probe is not changed. |

**Admission is unchanged.** A canceled event appended to a stream that is already sealed, or whose expected
version does not match, is refused as any event is. Refusing to store is not an effect of the event.

**An event that was stored uncanceled, triggered an effect, and is canceled later.** No undo: the effect stands. A
stream that event sealed stays sealed. Perspective work it created that has completed stays applied, and work that
has not is stopped ([per piece of work](#per-work-rule)). An older copy it caused to be reaped stays reaped. An
older copy it only queued is not reaped: the queue entry is there, but the reaper decides again when it runs and a
canceled copy no longer counts, so the deletion is a piece of work that had not completed and is stopped.
`AnEventCanceledAfterItSealedItsStream_TheStreamStaysSealedAsync`,
`AnEventCanceledAfterQueuingAnOlderCopy_TheOlderCopyIsNotReapedAsync`,
`AnEventCanceledAfterAnOlderCopyWasReaped_TheReapStandsAsync`.

Two more places must know the flag or it is silently lost: the function that turns flag names into bits
(`_wh_event_flags_from_names`) raises on a name it does not know, and the direct-append path masks flags to a fixed
set (`DirectAppendKind`).


### Consequences {#canceled-event-consequences}

Each consequence of "recorded, not applied", checked against the source:

| Mechanism | Today | For a canceled event |
|---|---|---|
| **Perspective cursors and checkpoints** | `complete_perspective_cursor_work` moves a cursor forward by version. The runner already skips an event and advances the checkpoint for a purged or soft-deleted stream ("the checkpoint still advances past a skipped event"). | The runner skips the apply the same way and the checkpoint advances. An event stored already canceled has no work row; the next applied event moves the cursor past it, since cursors only move forward. |
| **The applied ledger** (`wh_perspective_applied`) | Every retired work row is recorded as applied. It has no outcome column. | A unit retired without applying is not recorded as applied. `wh_perspective_applied_status` then answers `NotApplicable`, which it already treats as settled. |
| **Perspective waits** | The database waiter treats `NotApplicable` as done. The in-process tracker is released only by the worker (`MarkProcessedByPerspective`). | The runner's skip calls `MarkProcessedByPerspective`, which releases waiters without claiming the read model has the event, and never `MarkApplied`. A dispatcher that stores an event already canceled does not track it for a wait. |
| **The all-perspectives gate** | `SignalPerspectiveComplete` is called for every event in a completed batch. | Still called for a skipped unit, so the gate opens and the stage owner fires the cancellation stage. An event with no work rows expects nothing and the inbox owns its stage. |
| **Stage receptors** | Fired around each apply and after the last. | None run. The cancellation stage fires once. |
| **Snapshots** | A snapshot assumes everything at or before its anchor is folded in and final. Nothing invalidates one when an earlier event's flags change. | Stay valid with no invalidation. A snapshot is per stream and perspective and holds what that perspective applied: a perspective that had applied the event has it in the snapshot and in the record; one that had not could not have a snapshot past the event. |
| **Rebuild, rewind, replay** | Read the event store; no reader returns flags. | Each read returns the flag and the record, and each fold point (`_foldEvent`, `_foldReplayEvent`, `_foldOnRead`) applies the one rule before it takes anything from the event, including its scope. The helpers that look for an unconditional purge ignore a canceled purge event, so it cannot discard the events before it. |
| **Archive** | A chunk stores flags; the read-through builds `StreamEventData`, which drops them. | The chunk also stores the record and the read-through carries both, so a canceled archived event is still not applied after a restore. |
| **Stream integrity and its audits** | Digests over event ids; counts by tenant and type; only presence is compared between services. | The event counts as present and verified. The flag is outside the eligibility rule. Setting it must not make a verified placement be forgotten, which the placement trigger does today for the exclusion flag. |
| **Perspective coverage gaps** | A settled event some perspective folds, with no pending work and no cursor on the stream, is a gap, and the audit dispatches a capped rebuild. | A canceled event this perspective did not apply is not a gap: one predicate in `PerspectiveCoverageGapSql`. Without it a stream whose only relevant events are canceled would be reported and rebuilt in a loop. |
| **The handled ledger** (`wh_receptor_handled`) | Records inbox-completed event ids, for the repair gate. | Records the event as canceled, so a repaired copy never runs a `[RunOnRepair]` receptor. |
| **Repair and backfill** | `RedeliveryComposite` carries no per-child flags; a `StateOnly` bundle builds state. | The bundle carries the canceled list and the receiver stores those events canceled and applies nothing, `StateOnly` or not. |
| **Composites** | Children are stored from the bundle with flags derived from their types. | A canceled composite's children inherit the mark. |
| **Collectives** | The sink row is queued with a flag test; `CollectiveReplayApplier` reads other streams' collectives without filtering by flags. | Both apply the one rule, so a canceled event on one stream does not reach rows on another, live or on replay. |
| **Sagas** | `SagaItemCompletionReconciler` counts an item done when a terminal event is on its stream, read through an application adapter of `IEventStoreQuery`, which has no flags. | `EventStoreRecord` exposes the canceled status, and the reconciler does not count a canceled terminal event: the saga learns of a canceled item through [its cancellation hook](#saga-cancellation-hook). |
| **Named locks** | A `[ReleasesLock<T>]` event ends its operation's holding at `PostLifecycleInline`. | A canceled ending event is not applied to anything else, but its lock release still runs, at the cancellation stage: releasing is cleanup (D47). See [cleanup runs on cancel](#cleanup-on-cancel). |
| **Lenses and raw history** (`IEventStoreQuery`) | Return every stored event. | Still return it, with its canceled status visible. The history is complete; what a reader does with a canceled event is the reader's decision. |
| **Events stored before the cancel, under the same token** | Applied as they arrived. | Untouched. They are not marked. Only an event with work still outstanding when the cancel is found is marked, and only that outstanding work is stopped. |
| **An event applied in one service before the cancel, canceled in another** | | Left applied where it was applied (no undo), not applied where it was not. See [what can differ](#what-can-differ). |
| **Book closing, compaction, archive cuts** | Make what was applied permanent. | Consistent with no undo. They carry the flag and the record with the event. |
| **Mixed releases** | | An instance or a service of an earlier release does not know the flag or the mark: it would apply the event and store a marked event unmarked. So nothing is marked until every instance of the service, and every service of the fleet, announces that it understands ([the fleet gate](#fleet-gate)). |

Two further consequences have their own sections: [what happens when a canceled event is
stored](#store-time-effects) and [services of different releases](#fleet-gate).


## What a canceled event still does: releases, not outcomes {#release-or-outcome}

D49. One rule decides what still happens for a canceled event, and everything on this page about it follows from
that rule:

- A **release** gives back something that is held: a lock, a lease, a waiter, a tracking entry. A release **runs
  on cancel**, as a `finally` block does.
- An **outcome** claims that something finished: a stream sealed, a saga run closed, a saga item settled, an older
  copy superseded, an event applied. An outcome **does not run on cancel**, because canceled work did not finish.

**The principle underneath: every held resource has an owner, and canceling the owner releases it.** A row's lease
is owned by the handling of that row; canceling the handling settles the row and the lease is gone. A waiter is
owned by the caller's wait; canceling the wait ends it. A tracking entry is owned by the message's lifecycle;
canceling the message ends the entry. A named lock is owned by its operation; canceling the operation ends the
lock.

**Why the named lock is the one release an event carries.** Every other held resource is released directly when
its owner is canceled, with no event involved. The named lock is too, when its owner is canceled: the operation's
lock ends at the operation's cancel. But in normal running a named lock is not released by its owner finishing; it
is released by an **ending event** (`[ReleasesLock<T>]`). So there is one case where the release hangs on an event
and not on the owner: only an inner token is canceled, the operation goes on and is not canceled, and the event
that would have released its lock is among the canceled work. If a canceled event skipped everything, that
release would be swallowed and the lock would hang on an owner that is never canceled and an event that never
applies. The release is a `finally`, so it runs. No other resource has its release wired to an event, which is why
the lock release is the only event-driven effect that runs for a canceled event.

### Every effect, classified {#effects-classified}

Every effect this page lists, from the store-time effects, the cleanup list and the paths that end things:

| Effect | Category | For a canceled event or message |
|---|---|---|
| A named lock released by a `[ReleasesLock<T>]` event | **Release** | Runs, at the cancellation stage. The only release an event carries. |
| A lock-holding operation's lock, when the operation's token or one above it is canceled | **Release** | Runs, at the cancel. |
| The holdings a receptor's invocation acquired, when the receptor throws | **Release** | Runs (`compensated`), as today. |
| A saga's locks, when the saga run is canceled | **Release** | Runs, in `CancelSagaAsync`, as today. |
| The lease on an outbox, inbox or perspective work row | **Release** | Runs: the row is settled as canceled and nothing stays leased. |
| A waiter: a perspective wait, a request/response wait, a local invoke awaiting a result | **Release** | Runs: the wait ends, with `DistributedOperationCanceledException` where the caller is under the token. |
| A lifecycle tracking entry | **Release** | Runs: the cancellation stage completes it, or the path abandons it. |
| The running registry's entry for an invocation | **Release** | Runs when the invocation ends. |
| The all-perspectives gate's signal for a unit | **Release** | Runs for a skipped unit, so nothing waits on it. |
| A receptor's run | **Outcome** | Does not run. |
| A stage's receptors, including the perspective and terminal stages | **Outcome** | Do not run. |
| Tag hooks at the skipped stages | **Outcome** | Do not run. |
| A perspective's apply | **Outcome** | Does not run, except for a perspective that had completed it before the cancel. |
| Dispatching further work | **Outcome** | Does not happen. |
| Creating perspective work, and the collective sink row | **Outcome** | Not created for an event stored canceled. |
| Sealing a stream by a terminal event, and refusing the rest of its batch | **Outcome** | Does not run. A canceled terminal event seals nothing. |
| Closing a saga run by a stored ending event | **Outcome** | Does not run. A canceled ending event closes nothing; the run ends by its own cancel, its abandon deadline or its watchdog. |
| Settling a saga item by an item-ending event | **Outcome** | Does not run. The saga learns of a canceled item through its cancellation hook and settles it by its declared response. |
| The saga item recovery handlers | **Outcome** | Do not run. |
| Superseding: queuing older copies, dropping an inbound copy, the reap, the backfill | **Outcome** | Does not run. An applied copy is never removed because of a canceled one. |
| Flagging a cursor for rewind for a late event | **Outcome** | Does not run. |
| Linking a collective as an ordering predecessor | **Outcome** | Does not run. |
| Reopening an archived stream | **Outcome** | Does not run. |
| The perspective doorbell | **Outcome** | Not rung; there is no work to wake for. |
| Tracking an emitted event for a perspective wait | **Outcome** | Not tracked: it would be a claim that work is coming. |
| Counting as "first in stream" | **Outcome** | A canceled event a perspective does not apply is not its first. |

What is neither is the **record itself**: the event's row, version, digest folds, commit sequence, body, subject
ids, deduplication row, audit record and the canceled outcome in the ledgers. Those are not effects of the event on
anything; they are the event being in the history, and they are always written
([kept for a canceled event](#store-time-effects)).

The three effects confirmed to stay suppressed are outcomes: closing a saga run by a canceled ending event, sealing
a stream by a canceled terminal event, and settling a saga item by a canceled item-ending event.

### The guard

The category is declared in code, not remembered. Each effect of a stored event, in C# and in the store
functions, is entered in one catalog with its category: `Release`, `Outcome`, or `Record` for the writes that are
the record itself. This is the store-time effects catalog the page already specifies, extended from "suppressed or
kept" to the category that decides it, and from the store functions to the effects that run later (the stage
receptors, the lock ending, the saga handlers).

`CanceledEventEffects_EveryEffectDeclaresReleaseOutcomeOrRecord_AndBehavesAsItsCategorySaysAsync` fails when:

- an effect exists in the source that is not in the catalog (a new flag test, a new call from a store chain, a new
  handler at a stage);
- an effect is in the catalog with no category;
- an effect's behavior for a canceled event does not match its category: an `Outcome` that runs, or a `Release`
  that does not.

So a new effect cannot be added without someone deciding, where the effect is written, whether it gives back
something held or claims that something finished.

## The cancellation stage {#cancellation-stage}

D10: no stage receptor runs for a message under a canceled token, and one new terminal stage fires instead, so
cancellation is observable in exactly one place.

### Definition

| | |
|---|---|
| **Names** | `LifecycleStage.PostCancellationDetached` and `LifecycleStage.PostCancellationInline`. Every stage in the enum is a `Pre`/`Post` + noun + `Detached`/`Inline` pair; there is no `Pre` member because nothing runs before a cancel is found. |
| **Position in the enum** | Appended after `PostDestructionInline`. The members are implicitly numbered and the stage number is persisted (`ReceptorInvocationRecord.Stage` on the envelope), so a member is never inserted. |
| **Position in the pipeline** | The slot of the terminal stages. It fires where `PostAllPerspectives` and `PostLifecycle` would have fired for the message, in place of them and of every stage that had not yet run. `Detached` and `Inline` have their usual meaning: detached runs in its own scope and does not block; inline blocks the unit that settles the message. |
| **Fires for** | Messages and events alike: a command canceled at an outbox or inbox, an event stored or received canceled, an event marked canceled with work still outstanding, a message whose receptor was canceled while running, a message whose receptor ignored its token, a stage stopped between two receptors. |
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
  DistributedCancellationToken Token,     // the canceled token nearest the message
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

- **A `CancellationToken` that is not the token's.** It is the token a terminal stage gets today (the worker pass or
  lease for inline, `DetachedStageCancellation.HostStopping` for detached). The token is already canceled; handing an
  observer a canceled token would stop it observing.
- **No ambient token.** The stage runs outside the message's chain, so what a cancellation-stage receptor dispatches
  (a notification, a cleanup command) carries no stamp and is not canceled with the work it reports on.

```csharp{title="Observing a cancel" description="One receptor at the cancellation stage sees every cancel of its message type in this service, wherever the cancel was found." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","Lifecycle","Receptors"] framework="NET10"}
[FireAt(LifecycleStage.PostCancellationInline)]
public sealed class ImportFileCanceledReceptor(ILifecycleContextAccessor lifecycle, IDispatcher dispatcher)
  : IReceptor<ImportFile> {
  public async ValueTask HandleAsync(ImportFile message, CancellationToken cancellationToken = default) {
    var cancellation = lifecycle.Current!.Cancellation!;
    await dispatcher.PublishAsync(
      new ImportFileCanceled(message.Path, cancellation.Token.Id, cancellation.Reason),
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
   processes; the inbox for a message no local perspective applies; the perspective worker, after the last perspective's unit is settled (applied or skipped),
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
| **The all-perspectives gate** (`SignalPerspectiveComplete`, `AreAllPerspectivesComplete`) | Each completed unit signals its perspective; the gate opens when all have. | Unchanged, and required: a unit that is skipped, not applied, still signals, so the gate opens and the owner has its trigger for the cancellation stage. An event stored already canceled has no perspective work and expects no signals. |
| **Completion marker** (`wh_lifecycle_completions`) | Written by the perspective worker after the four terminal stages. A row means "the terminal stages fired". | Written after the cancellation stage with outcome canceled. A row now means "the message reached its terminal stage", and `outcome` says which. |
| **Startup reconciliation** (`PerspectiveWorker`, `OrphanedLifecycleEventsSql`) | Fires all four terminal stages for an event of the last 30 minutes with no marker whose perspectives have all caught up. | The canceled marker suppresses it. For an event with no marker (the crash gap) it reads the event's own canceled flag, which is durable with the event, and fires the cancellation stage instead of the four. It never fires the skipped stages for a canceled event, and it does not depend on the cancellation record still existing. |
| **Perspective waits** (`PerspectiveSyncAwaiter`, `AppendAndWaitEventStoreDecorator`, `DispatchOptions.WaitForPerspectives`) | The database waiter completes on the applied ledger and treats `NotApplicable` as settled. The in-process tracker is released only when the worker marks the event processed. | A skipped unit is marked processed without being marked applied, which releases in-process waiters; the database waiter sees `NotApplicable`. No wait hangs on an event that will never be applied. If the waiting caller's own token is the canceled one, its wait ends first with `DistributedOperationCanceledException`. |
| **Request/response waits** (`IRequestResponseStore.WaitForResponseAsync`, `InProcessTransport.SendAsync`) | Complete only when a response is saved; `InProcessTransport` waits on the caller's token with no timeout of its own. Not a stage dependency, but a canceled handler never replies. | The caller is inside every token its request carries, so the wait is linked to the chain at the dispatch seam and ends with `DistributedOperationCanceledException` when the caller's instance learns of the cancel. It does not wait for a reply that will not come. |
| **Lock endings** (`[ReleasesLock<T>]`, `ReceptorInvoker._endLocksAsync`) | Hard-wired to `PostLifecycleInline`. It is not a receptor; it runs before receptor lookup. | The ending also runs at `PostCancellationInline` (D47): a canceled lock-release event still releases its lock, because releasing is cleanup. `EndAsync` is idempotent. A canceled operation's lock has already ended at the cancel itself (D31). See [cleanup runs on cancel](#cleanup-on-cancel). |
| **Tag hooks** (`IMessageTagProcessor`, `MessageTagRegistry`) | A separate mechanism from receptors, invoked by `ReceptorInvoker` at each stage; a hook with no `FireAt` fires at every stage. The collective path relies on terminal-stage tags for a completion notification. | No hook fires at a skipped stage. At the cancellation stage the built-in hooks report the cancel and any other hook fires only if it names the stage (D20): see [Tag hooks](#tag-hooks). |
| **Saga item recovery** (`SagaItemCompletedRecoveryHandler`, `SagaItemFailedRecoveryHandler`) | Generated receptors at `PostAllPerspectivesInline`. | Not run. When the saga's own run was canceled nothing is waiting on them. When a parent token was canceled and the saga was not, the saga is told the item was canceled and its author decides (D21): see [The saga cancellation hook](#saga-cancellation-hook). |
| **Saga control messages** (watchdog tick, reclaim, cancel handlers at `PreInboxInline`) | Stage receptors: a canceled tick would run nothing. | The closing tick, `SagaCanceledEvent`, the rollback and `CancelSagaCommand` are dispatched under no token, so they are never canceled. Deadlines armed through the saga deadline scheduler are inside the run's token by design. |
| **Coalescing and superseding** (`CoalesceShipWorker`, the superseding reaper) | No lifecycle dependency found: the reaper gates on perspective work, cursors, snapshots and holds. | Nothing to release. |
| **Application receptors at terminal stages** | Run on every message. | Do not run. Code that must observe a cancel registers at the cancellation stage. This is the documented behavior change of D10. |
| **Test stage awaiters** (`Whizbang.Testing` `LifecycleStageAwaiter`, `MultiHostPerspectiveAwaiter`) | Register a receptor at a stage and time out when it does not fire. | Gain the cancellation stage; a test of a canceled message awaits it. |
| **Dispatcher fast path** | Skips `PostLifecycle` work when no receptor or tag is registered for it. | The same check, for the cancellation stage: a message type with nothing registered at it pays nothing. |

### Named locks {#named-locks}

D31: an operation that holds a named lock **is** a distributed cancellation token. Canceling it cancels all work in flight under
it, wherever that work is, and releases the lock at the cancel.

**How the grant and the token relate: one operation id, two carriers that travel together.** A holding's grant
already rides every message the operation causes, in the hop metadata under `whizbang.locks`, as
`[{"t": token, "l": lock, "o": operation}]`, and it travels with the cascade, which is the inheritance rule of the
cancellation chain. The operation's token is an ordinary stamp in that chain whose `Id` is the grant's `o`:

- **Created where the lock is taken.** The lock gate acquires after the receptor interceptors admit the receptor and
  before the receptor runs, in the receptor's own scope. At that point it appends the operation's stamp to the
  ambient chain, beside the grant it adds to `LockGrantCarrier`. A redelivery that re-enters its holding re-enters
  the same token. The stamp carries no expiry (the operation is cancelable for as long as it holds the lock), so
  every message of the operation carries the same stamp whichever delivery produced it.
- **No second representation.** The grant is not turned into a stamp and no stamp field is added to the grant. The
  stamp is the one envelope representation of a token (D8), so the operation is enforced by the shared enforcement
  points, lookups, authorizer and lifetime rule, with no lock-specific path. The grant keeps its one job: carrying
  the fencing token.
- **Tied by the id.** From a holding, the token's reference is built from its own row (the operation id, the owner
  tenant, `acquired_at`). From a canceled token, its holdings are the ones recorded with its match key (below).
- **Canceled through the API that owns it,** like the other framework tokens: `ILocks.CancelOperationAsync(
  operationId, reason, cancellationToken)` in the service that owns the holding builds the reference and calls the
  shared cancel. Any service holding the reference can call `IDistributedCancellation.CancelAsync`.
- **A saga's holdings** (`[HoldsLock<T>]`) belong to the saga run's token; canceling the run already releases them
  in `BaseSagaService`, and now also cancels the work under them.

An operation nested in a wider token is canceled when the wider token is (D11), so each holding records the match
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
token that is already canceled.

1. **The holding records its token.** `wh_lock_holdings` gains `token_match_keys UUID[] NULL`, indexed, written by
   `_wh_lock_hold` in the insert it already makes (it already writes the four positions there). It holds the match
   keys of the operation's token and of every token enclosing it. It is null for a session holding and the
   operating mode's, which are not operations.
2. **The cancel ends the holdings it finds.** The transaction that writes the cancellation record (the issuer's,
   and each receiving service's) ends every holding recorded with that match key, with the reason `canceled`,
   through the statement a release uses, so the key goes to its waiters in the same statement. In a service that
   owns no such holding it finds nothing. This is an end with a stated cause, as `released`, `forced` and
   `compensated` are. It does not ask whether the holding is carried and does not read a lease, so it is not a
   second judgment and the guard test holds as written, with nothing added to what the rule may read.
3. **A fresh grant refuses a canceled token.** `_wh_lock_hold`, when it is about to insert a new holding with
   token keys, checks `wh_cancellations` for those keys in the same statement and grants nothing if one is
   canceled. The gate reports the refusal as a cancel: the message completes as canceled, no receptor runs, and the
   instance adds the token to its memory lookup at once.
4. **The two are serialized on the token key.** The grant and the cancel each take a transaction-level advisory
   lock on the match key (the grant for each key of its chain, in key order). Without it a grant and a cancel
   committing at the same moment could each miss the other. It is an in-memory lock with no I/O, taken only by a
   fresh grant of an operation's or a saga's holding and by a cancel.

**Does any case need a read when the rule is asked?** Each was worked through; none does.

| Case | What happens | Read on the rule's path |
|---|---|---|
| **A holding that exists when the record is written** (the issuer's transaction) | Ended in that transaction (step 2). Anything that asks the rule afterward finds no holding. | None |
| **A record that arrives later, by the notice,** in the lock's database | The receiving transaction writes the record and runs the same end. Until the notice arrives the holding holds: the record is not in that database, so no read there could have found it. That window is the cross-service staleness the page already states. | None |
| **A holding granted after the record exists.** A message of the canceled operation normally never reaches the lock gate, because its enforcement point cancels it first. It can reach the gate in one window: a standard token whose record is in the database but not yet in this instance's memory (at most `PollInterval`). The old holding is already gone, so the gate would make a fresh grant. | Refused at the grant (step 3). | None. One check in the grant's own statement |
| **A redelivery that re-enters its holding** | A holding that still exists was not canceled in this database, or it would have been ended. Re-entry makes no check. If a cancel commits just after, it ends the holding and the receptor is a running receptor whose token is canceled. | None |
| **A grant and a cancel at the same instant** | Serialized on the token key (step 4): either the grant sees the record and refuses, or the cancel sees the holding and ends it. | None |
| **The in-memory store** | It has no database to read. The lock store contract gains the same two operations: end the holdings recorded with a key, and refuse a fresh grant for a key it was told is canceled (it keeps those keys until they expire). `LockStoreContractTests` runs both stores against the same tests. | None |
| **A saga's holding** (`[HoldsLock<T>]`, renewed by the watchdog) | Granted through the same `_wh_lock_hold`, so it records keys, is ended by the cancel and is refused when canceled. A renewal after the cancel finds no holding, as after a release. | None |
| **A session or operating-mode holding** | Null keys. Never ended by a cancel, never checked at its grant. | None |
| **After the record is removed** (the cancel's retention has passed) | Nothing remembers the cancel: a fresh grant for that operation is made. | None |
| **A holding granted by an instance of an earlier release** during a rolling deploy | It passes no keys, so its holding has a null column: a cancel does not end it, and it ends as it does today (its ending event, or its lease). | None |

So the rule keeps its four standings and its cost, and no standing is added:

- **Stored events, pending rows and work in other services of a canceled operation do not carry its grant** (D31)
  by the rule's first answer: the holding is gone, and a token with no holding is carried by nothing. For a canceled
  token nothing counts as live work (D32) because there is no holding to carry.
- **The fence, a renewal, a takeover and the reaper agree in whichever order they run,** as they do after a
  release: the holding is gone for all of them.

**Cost, per path.**

| Path | Added by a cancel |
|---|---|
| The rule asked about a holding within its lease (a fenced step, `wh_lock_assert`, `wh_lock_is_held`, a renewal) | Nothing. It reads the holding by its primary key and stops at the lease, as today. |
| The rule asked about a holding past its lease (the reaper, a takeover, a late renewal) | Nothing. The carried probe is unchanged. |
| A fresh grant of an operation's or a saga's holding | One primary-key probe of `wh_cancellations` per token in its chain, inside the statement that already inserts the holding; one advisory lock per key; one more column and its index entries in that insert. |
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

#### Cleanup runs on cancel: a canceled ending event still releases its lock {#cleanup-on-cancel}

D47. In the token model, canceled work still runs its `finally` blocks and disposes its `using` resources. Cancel
stops the work; it does not skip the cleanup. Releasing a lock is cleanup, so **a canceled `[ReleasesLock<T>]`
event still releases its lock.**

The event is otherwise exactly [a canceled event](#canceled-event): it is recorded in the history, no receptor
runs for it, no perspective applies it, and it triggers no store-time effect. Its lock release still runs because
it is a release, not an outcome ([releases, not outcomes](#release-or-outcome)).

| | |
|---|---|
| **When** | At `PostCancellationInline`, the stage that fires for the event in place of `PostLifecycleInline`, where the release runs today. `ReceptorInvoker._endLocksAsync`, which is not a receptor and runs before receptor lookup, runs at both stages. |
| **Where** | In the service that owns the holding, as today. |
| **Which locks** | The same ones it would have released at `PostLifecycle`: the holding of `T` for the operation the event's `OperationId` property names, or, when it names none, for every operation whose grant the event's cascade carries. Nothing more. |
| **Idempotent** | `EndAsync` releases nothing when there is nothing to release, so a repeat, a redelivery or a late arrival is harmless. |
| **Once** | The cancellation stage fires once per message per service and does not fire on replay, so the release is not repeated by a rebuild. |
| **Waiters** | Handed the key in the same statement, as for any release. |

What that means for each way the ending event can come to be canceled:

| What was canceled | The ending event | The lock |
|---|---|---|
| The operation's own token, or one above it | Canceled with everything else under the operation. | Already ended at the cancel (D31). The ending event's release finds nothing to do. |
| Only an inner token, under which the ending event was raised | Canceled. Its release still runs. | Released at the event's cancellation stage, as it would have been at `PostLifecycle`. The operation said it ended, and saying so is cleanup. |

**The framework's other releases already run on cancel.** Checked against this page's path table and its list of
store-time effects, these are the things that are cleanup in the same sense, and each already happens for canceled
work:

| Cleanup | On cancel |
|---|---|
| A lock-holding operation's lock, when the operation's own token or one above it is canceled | Ended at the cancel (D31). |
| The holdings a receptor's invocation acquired, when the receptor throws | Given back (`compensated`), as today. A receptor that throws `OperationCanceledException` is a receptor that threw. |
| A saga's locks, when the saga run is canceled | Released by `CancelSagaAsync`, as today. |
| Lifecycle tracking | Ended: `PostCancellationInline` completes the entry, and a path that does not own the stage abandons its entry. |
| The lease on an outbox, inbox or perspective work row | Gone with the row's settlement as canceled; nothing is left leased. |
| Waiters | Released: a skipped unit is marked processed, and a caller under the canceled token gets `DistributedOperationCanceledException`. |
| The once-per-service claim and the completion marker | Written with the cancellation stage. |
| The running registry's entry for an invocation | Removed when the invocation ends, however it ends. |

Each of these is a release. What a canceled event does not do is an outcome; the full classification is in
[every effect, classified](#effects-classified).

#### When only an inner token is canceled {#inner-token-canceled}

D35, by the principle: **canceling an inner token cancels the work using that token and nothing else.** A token
created under a lock-holding operation can be canceled while the operation goes on. The operation's own token is
not canceled, so:

- **Its holding is not ended**, and nothing about the lock changes. The lock's standing and its passive renewal are
  exactly today's: `_wh_lock_standing` and the carried probe are not touched.
- **The canceled pieces are simply finished rows.** A row completed as canceled is treated by the probe exactly as
  any other completed row is today. No rule is added for canceled work, and none for stored events.
- **An ending event in the canceled inner token** [still releases the lock](#cleanup-on-cancel), at its cancellation
  stage: releasing is cleanup (D47).
- **The lock is released by a cancel only when the operation's own token, or one enclosing it, is canceled**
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
  registered at the cancellation stage by the framework: the span ends with a canceled status and the token id as an
  attribute, and the metric is recorded with a `canceled` outcome dimension.
- **`TagContext` gains `Cancellation`** (the same `LifecycleCancellation`, null at every other stage), so a hook
  that names the stage can report what was canceled and why.

An application hook that notifies a client on a terminal stage (the collective path's completion notification is
one) sends nothing for a canceled message until it also registers at the cancellation stage. That is the intended
reading of D20, and the upgrade note for it belongs in the released page.

Adding the pair touches every place that lists stages: `LifecycleStageExtensions.IsDetached` and `IsInline` (a
missed detached member runs inline), `CompileTimeMessageClassification.IsInboxHandler`, the completion check in
`LifecycleTrackingState`, the dispatcher's fast-path checks, `OwnStreamLensReadAnalyzer`'s list of stages that run
after the apply, and the stage count the tests and the
[Lifecycle Stages](../v1.0.0/fundamentals/lifecycle/lifecycle-stages.md) page assert. The stage is left out of
`InboxDispatchWorker`'s gated stages, or it would be skipped by the gates it reports on. The Destruction stages
record the trap to avoid: they "could be declared and registered but nothing ran them". A test per owner path
proves a receptor registered at the stage runs.

## The saga cancellation hook {#saga-cancellation-hook}

D21: when a saga's item or deadline is canceled by an **enclosing** token (a token the saga was started inside, not
the saga run's own), the run itself was not canceled. The saga is told, outside the token, and its author decides:
compensate, continue or abandon.

Without this the run cannot end by itself. The source shows why: an item counts as settled only when it is
`Completed` or `Failed` (`Completed + Failed >= Total` in `BaseSagaService`, `BaseSagaModel.TryComplete` and
`SagaItemCompletionReconciler`), a canceled item command emits no terminal event, and the recovery handlers at
`PostAllPerspectivesInline` do not run for a canceled message. The run would sit `Running`, then `Stalled`, until
its `AbandonAfter` elapsed.

When the saga's own run token is canceled the hook is not involved: that is `CancelSagaAsync`, which already ends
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

```csharp{title="Starting a saga and dispatching its items" description="The saga way: one call sends the commands, records each item on its envelope, puts them under the run's token and publishes ItemsDispatched." category="Design" difficulty="BEGINNER" tags=["Cancellation","Sagas"] framework="NET10"}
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
- **Puts the work under the run's token.** The command is stamped with the saga run's token, on top of the chain the
  saga was started in. This is how the run's token reaches item work at all, so it is what makes canceling the saga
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
remembered for cancellation to work: no attribute on the command, no interface to implement, no source to create.

**An item command dispatched the old way** (with `IDispatcher`, then `ItemsDispatchedAsync`) keeps working exactly
as it does today. It is simply not reported as an item:

- it carries no saga item reference, so if it is canceled the cancellation stage fires for it as for any message
  and the saga is not told;
- it is not under the run's token unless the author put it there, so canceling the saga does not cancel it in flight;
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
  DistributedCancellationToken CanceledToken,       // the parent token that was canceled
  string? Reason,
  BaseSagaModel? Projection,                // the run so far: completed, failed, total
  SagaCancellationResponse DeclaredDefault);

public sealed record SagaDeadlineCanceledContext(
  SagaContext Saga,
  string SagaName,
  string DeadlineName,
  DateTimeOffset DueAt,
  DistributedCancellationToken CanceledToken,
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

```mermaid{caption="An item command canceled by a parent token: the service that found the cancel reports it outside the token, the saga's service decides, and the decision takes an existing saga path."}
sequenceDiagram
  participant W as Service that found the cancel
  participant S as Saga service
  participant D as Decider or declared response
  W->>W: item command completes as canceled
  W->>W: PostCancellationInline (outside the token)
  W->>S: SagaItemCanceledEvent (published once, no chain)
  S->>S: received at PreInboxInline
  S->>D: OnItemCanceledAsync(context)
  D-->>S: Compensate, Continue or Abandon
  S->>S: CancelSagaAsync, settle the item, or abandon
```

1. **Where it starts.** At `PostCancellationInline` of the canceled item command, in whichever service found the
   cancel, a framework receptor checks two things: the message carries a saga item reference (it was sent with
   the [saga dispatch method](#saga-dispatch)), and the canceled token is not the saga run's own (the run's stamp
   is in the chain and is not the canceled one).
2. **What is published.** A framework event, `SagaItemCanceledEvent` (concrete, deriving from `SagaEventBase`, with
   a pinned id, its contract `ISagaItemCanceledEvent : ISagaItemEvent` adding `CanceledTokenId` and `Reason`). For a
   deadline, `SagaDeadlineCanceledEvent`, a run event registered with the other framework run events
   (`SagaFrameworkEventStreamIds`, `SagaRunStreams`). Cancellation-stage receptors run outside the canceled token
   (D23), so the event carries no chain and cannot itself be canceled.
3. **Once.** It is published through `ISagaEventEmitter.PublishOnceAsync` under a claim keyed by the saga id, the
   item identifier (or deadline name) and the canceled token id, as the system in the saga's tenant, the way the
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
they are stamped differently on purpose (D50):

| Deadline | Chain it carries | Canceled by a parent token? |
|---|---|---|
| **The run's own backstops** (the completion watchdog tick, the abandon deadline) | `[deadline, saga run]` only | No, never. A run's safety nets are not canceled by an enclosing token, so a stuck run can always end (D50). They are armed outside the chain the saga was started in, so an enclosing cancel can never remove the thing that ends a stuck run. Only the saga's own cancel reaches them. |
| **A deadline the author names** (`ISagaDeadlineScheduler.SetDeadlineAsync` with the author's event type) | `[deadline, saga run]` plus the chain the saga was started in | Yes. If it has already fired and is in flight when the parent token is canceled, its occurrence ends canceled and the saga is told through `OnDeadlineCanceled`. |

A deadline that has not fired when the parent token is canceled is not touched by that cancel: nothing is in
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
  side `_wh_emit_received_events` does it at claim and fetch time, before `InboxDispatchWorker` runs. So the canceled
  status has to be on the stored event itself, and "not applied" has to be enforced where perspective work is
  created and where a perspective folds, not only where receptors are invoked
  ([a canceled event](#canceled-event)).
- **Terminal stages are fired from more than one place.** `PostAllPerspectives` and `PostLifecycle` are fired by the
  dispatcher, the outbox path, the receive path and the perspective worker, and again by startup reconciliation.
  Under D10 none of them runs a receptor for a canceled message; [the cancellation stage](#cancellation-stage) fires
  instead, and [each mechanism that relied on them](#terminal-stage-dependents) is ended as stated there.
- **A completion without the `EventStored` bit has side effects today** that were written for other cases: a redriven
  dead letter is put on hold for review, and the repair gate reads the event as never handled.

Unless a row says otherwise, the required behavior is identical for both kinds of token and each test runs once per
kind ([Test plan](#test-plan)).

| # | Path | Today, for a comparable message completed without processing | Required for a message under a canceled token | Locking test |
|---|---|---|---|---|
| 1 | **Outbox drain** (`OutboxDrainWorker`, `OutboxPublishWorker`) | A schedule occurrence the pre-fire hook skips or cancels completes like a published row; no outbox stage fires. The bulk loop of `OutboxPublishWorker` has no gate call. `OutboxPublishWorker` fires `PostLifecycle` after publishing. The drain copies `StateOnly` to the published envelope. | Checked on every publish loop, including the bulk loop. A command or other non-event row is not published and completes as canceled. An event row is published as a fact with the canceled mark copied to the published envelope, and completes as published with the canceled outcome recorded. No `PreOutbox`, `PostOutbox` or `PostLifecycle` receptor runs for either; the cancellation stage fires when the outbox path owns the terminal stage. Long-running: the answer comes from the fetch. | `OutboxDrain_CommandUnderACanceledToken_IsNotPublished_CompletesCanceledAsync`, `OutboxDrain_EventUnderACanceledToken_IsPublished_WithTheCanceledMarkAsync`, `OutboxPublishBulkLoop_TokenCanceled_IsGatedAsync`, `OutboxPath_CanceledRow_FiresPostCancellationOnce_AndNoOutboxStageAsync`, `TheCanceledMark_IsCopiedEverywhereStateOnlyIsAsync` |
| 2 | **Receive boundary** (`TransportConsumerWorker`, `ServiceBusConsumerWorker`, `ReceivedInboxMessageBuilder`, `store_inbox_messages`, `_wh_emit_received_events`) | A message nobody consumes is stored already settled and is never event-stored. A received event's flags are derived from its type, never from the envelope, and perspective work is created for every perspective associated with the type. | Not a lookup point: the receive transaction gains no cancellation lookup. An event that arrives with the canceled mark is stored with `EventFlags.Canceled` set at the insert and gets **no perspective work**, so it is in the service's history and applied by nothing. An unmarked event is stored normally and checked at inbox dispatch and at each perspective's apply. | `Receive_EventMarkedCanceled_IsStoredWithTheFlag_AndGetsNoPerspectiveWorkAsync`, `Receive_UnmarkedEvent_TokenCanceledHere_IsStored_ThenMarkedAtItsFirstCheckAsync`, `Receive_CanceledCollective_QueuesNoSinkRowAsync` |
| 3 | **Inbox dispatch** (`InboxDrainWorker` fetch, `InboxDispatchWorker`) | The no-consumer, disabled-subsystem and control-plane gates complete the row with `Status \| Published` and fire no inbox stage. A `StateOnly` envelope skips admission and the inbox stages. For an event no perspective applies, the inbox fires the terminal stages. | No receptor runs; the row completes `Stored \| Canceled`. A message that arrived marked canceled is canceled without a lookup. An event found canceled here for the first time is marked ([the mark](#rebuild-determinism)). The inbox fires the cancellation stage when it owns the terminal stage (the event arrived canceled, or no local perspective applies the type); otherwise it records the outcome and leaves the stage to the perspective worker. Long-running: the answer comes from the fetch. | `InboxDispatch_TokenCanceled_RunsNoReceptor_CompletesCanceledAsync`, `InboxDispatch_EventMarkedCanceledBySender_IsCanceledWithNoRecordAsync`, `InboxDispatch_CanceledEvent_FiresPostCancellationOnceAsync`, `InboxDispatch_FirstToFindTheCancel_MarksTheStoredEventAsync` |
| 4 | **Local dispatch** (`Dispatcher`) | The policy can let a dispatch through without running anything (`_nothingToDoReceipt`). `PostLifecycle` fires after the handler when a receptor or tag is registered for it, unless a local perspective will. | No local receptor runs for a stamped message whose token is canceled. `SendAsync` and `PublishAsync` still store the message with its chain; a caller awaiting a result receives `DistributedOperationCanceledException`. For a local-only dispatch the dispatcher fires the cancellation stage in place of `PostLifecycle`. Long-running: one read of the record by key. | `LocalDispatch_TokenCanceled_RunsNoReceptorAsync`, `LocalInvoke_TokenCanceled_ThrowsDistributedOperationCanceledAsync`, `LocalOnlyDispatch_Canceled_FiresPostCancellationOnce_NotPostLifecycleAsync` |
| 5 | **Running receptor**, every invocation path | A receptor's token is canceled only by host stop or the lease deadline; local generated invokers pass no token. | The token is canceled; outcomes as in [A running receptor](#a-running-receptor). After it returns or throws, no later stage receptor starts and the cancellation stage fires, with `HandlerRan` telling the two cases apart. | `RunningReceptor_TokenCanceled_TokenIsCancellationRequestedAsync` (per invocation path), `RunningReceptor_IgnoresToken_RunStands_AndItsDispatchesAreCanceledAsync`, `RunningReceptor_IgnoresToken_LaterStagesDoNotRun_PostCancellationFiresAsync` |
| 6 | **Perspectives** (`PerspectiveWorker`, `PerspectiveRunnerBase`, `get_stream_events_with_origin_order`) | Fold every stored event, whatever happened to the inbox or outbox row; fire `PrePerspective` and `PostPerspective` around each fold, then `PostAllPerspectives` and `PostLifecycle`, then write the completion marker. The drain's read returns no flags. A purged stream's events are skipped with the checkpoint still advancing. | **A canceled event is not applied.** Each perspective decides at its own check: it applies the event only if the flag is not set, or it is named in `applied_before_cancel`. A perspective that had applied it before the cancel keeps it; one that had not skips it, advances its checkpoint, signals its completion and is marked processed, not applied. The first to find the token canceled marks the event. No perspective stage receptor runs; after the last unit is settled the worker fires the cancellation stage once and writes the canceled marker. For a long-running token the cancel is found by one read of `wh_cancellations` by key, only for an event that carries such a token and is not yet marked (D22). | `Perspective_CanceledEvent_IsNotAppliedAsync`, `Perspective_CanceledEvent_CheckpointAdvancesPastItAsync`, `ThreePerspectives_OneAppliedBeforeTheCancel_ItStaysApplied_TheOtherTwoDoNotApplyAsync`, `Perspective_FirstToFindTheCancel_MarksTheEvent_AndRecordsWhoHadAppliedAsync`, `Perspective_SkippedUnit_IsMarkedProcessed_NotAppliedAsync`, `Perspective_CanceledEvent_RunsNoStageReceptor_AndFiresPostCancellationOnceAsync`, `Perspective_LongRunningToken_ReadsTheRecordByKey_AndOnlyForSuchEventsAsync`, `TheLiveRead_ReturnsTheFlagAndTheRecord_WithNoExtraRoundTripAsync` |
| 7 | **Rewind, rebuild and replay** (`RewindAndRunAsync`, `PerspectiveRebuilder`, `IPerspectiveReplayReader`, `StreamFold`) | Read the event store only, through `ReadPolymorphic...`; no reader returns flags. Receptors fire for "new" events, and only `FireDuringReplay` ones otherwise. The unconditional-purge helpers look at the last event. | **The same consumer gets the same answer.** Every read returns the flag and `applied_before_cancel` with the row, and every fold point applies the one rule before taking anything from the event: a perspective that had applied the event before the cancel applies it again; one that had not does not, ever. Nothing depends on the cancellation record, so the answer is the same after it is forgotten. No receptor runs for a canceled event during replay, `FireDuringReplay` or not, and the cancellation stage does not fire again. A canceled purge event purges nothing. | `Rebuild_ReproducesThePerConsumerResult_AppliedStaysApplied_SkippedStaysSkippedAsync`, `Rebuild_AfterTheCancelIsForgotten_GivesTheSameResultAsync`, `Rewind_AcrossACanceledEvent_GivesTheSameResultAsync`, `Rebuild_EqualsTheLiveModel_ForEveryPerspectiveAsync` (property test over cancel timings), `Replay_OfACanceledEvent_RunsNoReceptor_AndDoesNotFirePostCancellationAgainAsync`, `Rebuild_ACanceledPurgeEvent_DiscardsNothingAsync`, `EveryEventReader_ReturnsTheFlagAndTheRecordAsync` (EF Core, Dapper Postgres, SQLite, archive read-through) |
| 8 | **Startup reconciliation** (`PerspectiveWorker`, `OrphanedLifecycleEventsSql`) | Fires `PostAllPerspectives` and `PostLifecycle` for events of the last 30 minutes with no completion marker whose perspectives have all caught up. | A canceled message's marker (outcome canceled) suppresses it. With no marker (a crash between the last unit and the marker) it reads the event's canceled flag and fires the cancellation stage, never the skipped stages. | `StartupReconciliation_CanceledMarker_FiresNothingAsync`, `StartupReconciliation_CanceledEventWithNoMarker_FiresPostCancellation_NotTheTerminalStagesAsync`, `StartupReconciliation_AfterTheCancelIsForgotten_StillReadsTheFlagAsync` |
| 9 | **Retries** (failure backoff, `scheduled_for`) | A failed row is rescheduled at `now + 30 s * 2^attempts`, capped at 5 minutes, up to the maximum attempts. | A row waiting on a retry is checked when it is next fetched and completes as canceled with no further attempt. A cancel is never counted as an attempt. | `Retry_TokenCanceledWhileWaiting_CompletesCanceled_NoFurtherAttemptAsync` |
| 10 | **Lease expiry and reclaim** (`claim_orphaned_outbox`, `claim_orphaned_inbox`) | A row whose holder died is reclaimed while `processed_at IS NULL`. | A canceled row has `processed_at` set and is never reclaimed. A row reclaimed after its holder died is checked by the next fetch. | `Reclaim_CanceledRow_IsNeverReclaimedAsync` |
| 11 | **Dead letters** (`move_to_dead_letters`, `wh_dead_letters`) | A row past its attempts is moved to `wh_dead_letters`. | A canceled row is never dead-lettered. A message already in `wh_dead_letters` is not touched by a cancel. | `Cancel_DoesNotDeadLetterAsync`, `Cancel_LeavesExistingDeadLettersUntouchedAsync` |
| 12 | **Dead-letter recovery** (`DeadLetterRecoveryWorker`, `wh_recover_dead_letter`, canary, cohort and generation replays) | A redriven message re-enters through the normal store functions. A redriven inbox message completed without the `EventStored` bit and not in the event store becomes `HoldForReview` ("completed without being processed"). [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410), as built, returns the dead letter of an occurrence its schedule cancel canceled to hold for review. | A redriven message under a token whose cancel is still remembered completes as canceled and its dead letter is settled with a distinct **canceled** disposition (as `mark_dead_letter_discarded` settles a discard), never `HoldForReview` and never `Recovered`. The disposition is the same everywhere (D30): once this is built, the schedule cancel of #3410 also settles the dead letter of an occurrence it canceled as canceled. That changes what #3410 does today. Once the cancel is no longer remembered (its retention, or the caller-created token's lifetime, has passed) a redriven message is processed (D6). | `Redrive_TokenCanceled_SettlesTheDeadLetterAsCanceledAsync`, `ScheduleCancel_OccurrenceRecoveredFromDeadLetters_SettlesItsDeadLetterAsCanceled_NotHoldForReviewAsync`, `Redrive_AfterTheCancelIsForgotten_ProcessesAsync` |
| 13 | **Broker dead-letter import** (`TransportDeadLetterDrainWorker`, `wh_import_dead_letter`) | Imports the broker's dead letters into `wh_dead_letters`. | Unchanged: import does not process. The stamp is preserved so recovery (row 12) can enforce it. | `BrokerDeadLetterImport_PreservesTheStampAsync` |
| 14 | **Integrity check** (`IntegrityCheckpointWorker`, `IntegrityAuditWorker`, `IntegrityLedgerRecheckWorker`, `PerspectiveCoverageGapSql`) | Digests are computed over event ids and compared between the origin and each consumer; flags only decide which events count (ephemeral, at-most-once, excluded). Applied state is never compared. A coverage gap is a settled event some perspective folds, with no pending work and no cursor on the stream; the audit dispatches a capped rebuild. | A canceled event counts as present and verified in every service: it is published and stored, and its flag is outside the eligibility rule. "Not applied" is never reported: a canceled event the perspective did not apply is excluded from the coverage-gap query. Setting the flag does not make a verified placement be forgotten. Services that applied a different part of the event have equal digests, by design. | `Integrity_CanceledEvent_IsPresentAndVerified_InEveryServiceAsync`, `Integrity_ServicesThatAppliedDifferently_HaveEqualDigestsAsync`, `CoverageGap_ACanceledUnappliedEvent_IsNotAGap_AndNoRebuildIsDispatchedAsync`, `MarkingAnEventCanceled_KeepsItsVerifiedPlacementAsync` |
| 15 | **Repair** (`RepairDrainWorker`, `RequestRedeliveryCommand`, `RedeliveryPump`, `RepairReceptorGate`) | The origin's `RedeliveryPump` publishes a bundle straight to the transport, with no outbox row. `RedeliveryComposite` carries no per-child flags. `RepairReceptorGate` runs `[RunOnRepair]` receptors when `wh_receptor_handled` lacks the event. | The bundle carries which children are canceled, from the origin's stored flag, and the receiver stores those children canceled, with no perspective work. A repaired copy of a canceled event never runs a receptor (`wh_receptor_handled` records the canceled outcome) and is never applied. This holds after the cancellation record is forgotten. | `Repair_OfACanceledEvent_IsStoredCanceled_AppliedByNothing_RunsNoReceptorAsync`, `Repair_AfterTheCancelIsForgotten_IsStillStoredCanceledAsync` |
| 16 | **Retention and cleanup** (`wh_perform_maintenance`, `MaintenanceWorker`) | Purges outbox and inbox rows on `processed_at IS NOT NULL`, whatever the status; debug mode keeps them. Dedup rows are kept for their own retention. | A canceled row is purged on the same schedule and kept in debug mode, with its canceled status readable. Its dedup row is kept, so a redelivery of the same message is deduplicated and not processed. `wh_cancellations` rows are deleted past `expires_at + RecordRetentionMargin`. | `Maintenance_PurgesCanceledRowsOnSchedule_KeepsThemInDebugModeAsync`, `Maintenance_RemovesExpiredCancellationRecordsAsync`, `Redelivery_OfACanceledMessage_IsDeduplicatedAsync` |
| 17 | **Orphan inbox janitor** (`purge_orphan_inbox`) | Deletes unleased, unprocessed rows of unhandled types. | Unchanged for rows it owns; a canceled row is processed and is not its concern. | `OrphanInboxJanitor_IgnoresCanceledRowsAsync` |
| 18 | **Sagas** (`BaseSagaService`, `SagaCancelRouter`, watchdog and abandon ticks, `SagaItemCompletionReconciler`, `PostgresClosedRunReclaimer`, the generated recovery handlers) | `CancelSagaAsync` publishes `SagaCanceledEvent`, releases locks, publishes the rollback and arms a closing tick; in-flight work carries on. An item is settled only when `Completed` or `Failed`; a canceled item command emits no terminal event, so the run stalls until `AbandonAfter`. The recovery handlers run at `PostAllPerspectivesInline`; the tick and cancel handlers at `PreInboxInline`. | **The run's own token canceled:** canceling a saga run also cancels its token. `SagaCanceledEvent`, the rollback, the closing tick and `CancelSagaCommand` are dispatched under no token, so the cancel cannot cancel its own cleanup. **A parent token canceled:** the saga is told once per canceled item through `SagaItemCanceledEvent`, outside the token, and applies the declared or decided response ([the saga cancellation hook](#saga-cancellation-hook)): `Compensate` (the default) ends the run and signals its rollback; `Continue` settles the item, counted as the saga declares (the new `Canceled` state by default, or `Failed`); `Abandon` ends the run as abandoned and signals what the abandon deadline signals. Item work is known as an item because it was sent with `DispatchItemAsync` or `DispatchItemsAsync`, which also put it under the run's token; an item command sent with `IDispatcher` is not reported and behaves as today. A run whose items were dispatched the saga way never waits for `AbandonAfter` because of a cancel. | `SagaCancel_CancelsInFlightWorkInEveryServiceAsync`, `SagaCancel_ItsOwnCleanupIsOutsideTheTokenAsync`, `EnclosingCancel_ItemCanceled_SagaIsToldOnce_OutsideTheTokenAsync`, `EnclosingCancel_NothingDeclared_CompensatesAsync`, `DispatchItems_RecordsEachItem_StampsTheRunToken_AndPublishesItemsDispatchedAsync`, `DispatchItem_OnAClosedRun_IsRefusedAsync`, `ItemDispatchedWithIDispatcher_Canceled_SagaIsNotToldAsync`, `SagaCancel_CancelsItemsDispatchedTheSagaWayAsync`, `EnclosingCancel_Continue_CountedAsCanceledByDefault_RunEndsCompleted_AndCommitsAsync`, `EnclosingCancel_Continue_CountedAsCanceled_AnotherItemFailed_RunEndsCompletedWithFailuresAsync`, `EnclosingCancel_Continue_DeclaredCountAsFailed_RunEndsCompletedWithFailures_AndRollsBackAsync`, `SagaCanceledItemCount_DefaultIsCancellationRequestedAsync`, `EnclosingCancel_DeclaredAbandon_SignalsTheRollbackAndAbandonedContinuationsAsync`, `EnclosingCancel_DeclaredAbandon_RunEndsAbandonedAsync`, `EnclosingCancel_Decider_DecidesPerItem_AndCanDeferToTheDeclaredResponseAsync`, `EnclosingCancel_DeciderThrows_LogsAndAppliesTheDeclaredResponseAsync`, `EnclosingCancel_ManyItemsAtOnce_RunEndsOnceAsync`, `EnclosingCancel_RunAlreadyFinal_DoesNothingAsync`, `OwnRunCancel_DoesNotInvokeTheHookAsync` |
| 19 | **Saga deadlines** (`ISagaDeadlineScheduler`, after [whizbang#3412](https://github.com/whizbang-lib/whizbang/issues/3412)) | Deadlines are delayed outbox rows today and cannot be moved or canceled. `ISagaDeadlineScheduler` is registered and nothing in the saga framework calls it. | Canceling a deadline, or its saga run, cancels a deadline occurrence that already fired and is in flight. The run's own backstops (watchdog tick, abandon deadline) carry `[deadline, saga run]` only and are never canceled by a parent token. An author-named deadline in flight when a parent token is canceled ends canceled and the saga is told through `OnDeadlineCanceled`. A deadline that has not fired is untouched by an enclosing cancel. | `SagaDeadline_CanceledAfterFiring_DoesNotRunItsReceptorAsync`, `EnclosingCancel_DoesNotCancelTheWatchdogOrAbandonDeadlineAsync`, `EnclosingCancel_AuthorDeadlineInFlight_SagaIsTold_AndAppliesItsResponseAsync`, `EnclosingCancel_DeadlineNotYetFired_StillFiresAsync` |
| 20 | **Composites** (`ICompositeEvent`, `InboxDispatchWorker._fanoutCompositeAsync`, `CompositeInboxFanout`) | A composite is wire-only and is expanded into child inbox rows whose flags are derived from their types; `FanoutDirective.Skip` completes one with no children. | A composite under a canceled token is still expanded, so its child events are in the history. Each child inherits the token chain and the canceled mark, is stored canceled, gets no perspective work and runs no receptor. | `Composite_Canceled_ChildrenAreStoredCanceled_AndAppliedByNothingAsync` |
| 21 | **Coalescing and superseding** (`CoalesceShipWorker`, the superseding reaper) | Folds pending outbox singles into a composite; a coalesced single gets `processed_at` with no status bit. The reaper deletes an older copy once a newer one with the same key exists. Neither depends on a lifecycle stage. | Members with different chains are never coalesced together. A canceled command single is completed as canceled before coalescing; a canceled event single is shipped as a fact with its mark. A canceled copy never supersedes: it queues no older copy, drops no inbound one, and the reaper and the backfill ignore it, so an applied copy is never removed because of a canceled one ([store-time effects](#store-time-effects)). | `Coalesce_DoesNotMixTokensAsync`, `Coalesce_SkipsCanceledCommandSinglesAsync`, `Coalesce_CanceledEventSingle_KeepsItsMarkAsync`, `ACanceledCopy_QueuesNoOlderCopyForDeletionAsync`, `TheReaper_NeverRemovesAnAppliedCopy_BecauseOfACanceledOneAsync` |
| 22 | **Collectives** (`ICollectiveEvent`, `ICollectiveDispatcher`, `CollectiveReplayApplier`) | Stored as one event with a `__collective__` sink row; `CollectiveReplayApplier` reads other streams' collectives on replay without filtering by flags. Its completion notification rides terminal-stage tag hooks. | A canceled collective is stored and applied by nothing: no sink row is queued for one stored canceled, the live path and `CollectiveReplayApplier` apply the one rule, so it reaches no row on any stream, live or on replay. The cancellation stage fires once; its notification hook fires only if it names that stage (row 35). | `Collective_Canceled_IsApplied_ToNoRow_LiveOrOnReplayAsync`, `Collective_Canceled_FiresPostCancellationOnceAsync` |
| 23 | **Schedules** (`ScheduleWorker`, `wh_claim_due_schedules`, `_wh_spawn_occurrence`, `ScheduleOccurrencePublishGate`) | An occurrence is spawned into the outbox as an event with no hops; the pre-fire hook runs at drain time and fails open. Canceling the schedule leaves an occurrence a drain has taken up to finish, and it can still retry on failure. | Every occurrence is stamped at spawn with `[occurrence, schedule]`. Canceling the schedule cancels its token. An occurrence that is in flight (taken up by a drain, on the broker, in an inbox, running, or waiting on a retry) **ends up canceled and is not retried** (D25). A canceled occurrence is completed before the pre-fire hook is asked, so the hook cannot revive it. An occurrence held only by its spawn lease is not this mechanism's: the schedule cancel itself cancels it ([whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410)). | `Occurrence_IsStampedAtSpawnAsync`, `Occurrence_TokenCanceled_PreFireHookIsNotAskedAsync`, `ScheduleCancel_InFlightOccurrence_EndsCanceledAsync` (per point: drain, broker, inbox, running), `ScheduleCancel_OccurrenceThatFailedAndAwaitsRetry_IsCanceled_NotRetriedAsync`, `ScheduleCancel_OccurrenceHeldOnlyBySpawnLease_IsCanceledByTheScheduleCancelAsync` |
| 24 | **Schedule run history** (`wh_schedule_runs`) | Status is 0 Success, 1 Failed, 2 Skipped, 3 TriggeredEarly. A hook cancel is logged as 2 with a note. | A canceled occurrence is recorded with the canceled run status [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) introduces, whether it was canceled in the database, at the drain, at an inbox or while running. One run row per occurrence. | `RunHistory_RecordsCanceled_ForEachPointOfCancelAsync` |
| 25 | **Lifecycle stages** (`LifecycleStage`, `LifecycleCoordinator`, `ReceptorInvoker`) | A discarded row fires no inbox or outbox stage; `PostAllPerspectives` and `PostLifecycle` "must always fire". | No stage receptor runs once the message is found canceled: not the stages of the canceled step, not the perspective stages, not the terminal stages. The check is made before every receptor call, so a stage can stop between two of its receptors (D38). `PostCancellationDetached` and `PostCancellationInline` fire exactly once per message per service, with the cancellation on the lifecycle context. Stages that ran before the cancel was found are not undone. Tracking ends on every path. | `Lifecycle_CanceledMessage_RunsNoStageReceptorAfterTheCancelAsync`, `Lifecycle_CanceledMessage_FiresPostCancellationExactlyOncePerServiceAsync` (two instances, every owner path), `Lifecycle_CanceledMessage_TrackingEndsOnEveryPathAsync`, `PostCancellation_ARegisteredReceptorRuns_OnEveryOwnerPathAsync`, `PostCancellation_ContextCarriesScopePointAndHandlerRanAsync`, `Stage_CancelArrivesBetweenTwoReceptors_TheSecondDoesNotRunAsync` (per kind; long-running with a query count of zero between receptors), `Stage_PartlyRun_RanReceptorsStand_NoTagHooks_NoLaterStage_PostCancellationFiresAsync`, `Stage_PartlyRun_Redelivered_RunsNothingTwiceAsync`, `EveryReceptorCall_OnEveryPath_PassesTheAdmitCheckAsync` (guard over the generated invokers) |
| 26 | **Waiters** (`PerspectiveSyncAwaiter`, `AppendAndWaitEventStoreDecorator`, `DispatchOptions.WaitForPerspectives`, `IRequestResponseStore.WaitForResponseAsync`, `InProcessTransport.SendAsync`) | The database waiter treats `NotApplicable` as settled. The in-process tracker is released only when the worker marks the event processed; with no work it ends in `PerspectiveSyncTimeoutException`. A request/response wait completes only when a response is saved. | No wait hangs on an event that will not be applied: a skipped unit is marked processed (not applied), an event stored canceled is not tracked for a wait, and the database waiter sees `NotApplicable`. A wait whose caller is under the canceled token ends with `DistributedOperationCanceledException` carrying the token; a request/response wait never waits out its timeout for a canceled handler. | `PerspectiveWait_OnACanceledEvent_IsReleased_NotTimedOutAsync`, `PerspectiveWait_OnAnEventStoredCanceled_IsNotTrackedAsync`, `RequestResponse_HandlerCanceled_CallerGetsDistributedOperationCanceledAsync` |
| 27 | **Parked messages** (operating-mode and named-lock parking) | A parked message is held without completing and returned to the inbox later. | Unchanged while parked. Checked when it is fetched again. | `Parked_TokenCanceled_IsCanceledWhenReturnedAsync` |
| 28 | **Multi-stream commands** (`MultiStreamCommandWorker`) | Claims and runs per-stream command work from its own tables. | Each per-stream unit carries the command's stamp and is checked before it runs; a canceled unit is settled as canceled. | `MultiStreamCommand_TokenCanceled_RemainingStreamsAreCanceledAsync` |
| 29 | **Subscription backfill** (`SubscriptionBackfillWorker`) | Requests history windows, delivered as `StateOnly` composites: state is built, receptors do not fire. | History includes canceled events, marked canceled in the bundle. The receiver stores them canceled and builds no state from them. Events that were not canceled build state as today. | `Backfill_CanceledEvents_AreStoredCanceled_AndBuildNoStateAsync` |
| 30 | **Audit ledger and audit rebuild** (`EventAudited`, `AuditLedgerRebuild`) | Audit records are emitted from stored events and can be rebuilt from them. | Audit records are dispatched under no token, so a cancel cannot remove the audit trail of the work it stopped. A cancel itself is audited (who, when, which token, reason). A canceled event is audited, marked canceled (D45): `EventAudited` is emitted for it as for any stored event, carrying its canceled status, and `AuditLedgerRebuild` re-emits it the same way. The audit record is the one thing emitted for a canceled event, because the audit ledger is the history of what was stored. | `Audit_RecordsAreOutsideTheTokenAsync`, `Cancel_IsAuditedAsync`, `Audit_ACanceledEvent_IsAudited_MarkedCanceledAsync`, `AuditLedgerRebuild_ReEmitsACanceledEvent_MarkedCanceledAsync` |
| 31 | **Metrics** (`whizbang.transport.inbox.messages_*`, `whizbang.transport.outbox.messages_*`) | Counters for processed, discarded, failed, published. | New counters `whizbang.transport.inbox.messages_canceled`, `whizbang.transport.outbox.messages_canceled`, `whizbang.cancellation.tokens_canceled`, `whizbang.cancellation.receptors_canceled`, `whizbang.cancellation.standard_lifetime_warnings`, and a gauge `whizbang.cancellation.cached_tokens`. A canceled message is not counted as failed; a canceled event that was published is counted as published and as canceled. | `Metrics_CanceledIsCountedOnce_AndNotAsFailedAsync` |
| 32 | **Ledgers** (`wh_receptor_handled`, `wh_lifecycle_completions`, `wh_perspective_applied`, `wh_message_deduplication`) | Record handled, completed, applied and seen. `wh_perspective_applied` records every retired work row as applied. `wh_lifecycle_completions` has no outcome column. | `wh_receptor_handled` records the canceled outcome; `wh_lifecycle_completions` records outcome canceled and is the durable once-per-service claim; `wh_perspective_applied` gains no row for a unit that was skipped; the dedup row is kept. | `Ledgers_RecordTheCanceledOutcomeAsync`, `AppliedLedger_HasNoRow_ForASkippedUnitAsync`, `LifecycleCompletions_TheSecondOwnerDoesNotFireAsync` |
| 33 | **Archival, body offload, data protection, purge, compaction, book closing** (`ArchiveChunk`, `ArchiveAwareEventStoreDecorator`, `BodyClaimRehydrator`, envelope rewriters, `PostgresStreamPurger`, `StreamCompactor`, `PostgresBookCloser`) | Rewrite, move or remove stored events; none dispatches. An archive chunk stores flags, but the read-through drops them. | The token chain, the canceled flag and `applied_before_cancel` are preserved by every rewriter and carried by the archive read-through, so a canceled event is still not applied after a restore. Compaction and book closing make what was applied permanent, which is consistent with no undo. | `Rewriters_PreserveTheTokenChainTheFlagAndTheRecordAsync`, `ArchivedCanceledEvent_IsNotApplied_AfterARestoreAsync` |
| 34 | **Named locks** (`[TakesLock<T>]`, `[ReleasesLock<T>]`, `[RequiresLock<T>]`, `NamedLocks`, `LockGrantCarrier`, `_wh_lock_standing`, `_wh_lock_carried`, `wh_lock_assert`) | A holding is judged by one rule: `held` within its lease; past it, `carried` while a pending inbox or outbox row, or any event stored since the grant, carries the grant; otherwise `expired`. Canceling does not exist for an operation. | **The operation canceled (or a token enclosing it):** the operation is a token; its work in flight is canceled everywhere, and the transaction that writes the cancellation record ends its holdings (reason `canceled`) and hands the key to its waiters, without waiting for the work to drain. The standing rule is unchanged and gains no read: afterward there is no holding, so it does not hold and nothing carries it. A fresh grant for an already-canceled token is refused in the grant's own statement. A fenced step is refused `lock-lost` and a fenced write raises `WHL01`. An unfenced receptor already running has its token canceled and, if it ignores it, can finish beside the next holder. **Only an inner token canceled:** nothing about the lock changes (D35). The work using the inner token is canceled; the holding, its standing and its passive renewal are exactly today's, and a row completed as canceled is treated as any completed row. **A canceled ending event** still releases its lock, at its cancellation stage: releasing is cleanup (D47). | `LockOperation_IsStampedAsATokenSource_WhereTheLockIsTaken_AndOnReentryAsync`, `CancelOperation_CancelsItsWorkInEveryService_AndReleasesTheLockAtTheCancelAsync`, `CancelOperation_ReleasesBeforeLeftoverRowsAreSettledAsync`, `CancelOfAnParentToken_ReleasesTheNestedOperationsLockAsync`, `CancelOperation_EndsAHoldingWithinItsLeaseAsync`, `AfterACancel_TheFenceTheRenewalTheTakeoverAndTheReaper_FindNoHolding_InEitherOrderAsync`, `Grant_ForAnAlreadyCanceledToken_IsRefused_AndTheMessageCompletesCanceledAsync`, `Grant_ForACanceledToken_WithAStaleMemoryLookup_IsStillRefusedAsync`, `Reentry_OfAnExistingHolding_MakesNoCancellationCheckAsync`, `AGrantAndACancel_CommittingTogether_NeverLeaveAHoldingAsync`, `CancelNoticeArrivingLater_EndsTheHoldingInTheReceivingTransactionAsync`, `Grant_AfterTheCancelsRetention_IsMadeAsync`, `AnOperationHoldingItsLockForLongerThanAnyRetention_IsStillCancelableAsync`, `TheStandingRule_WithinItsLease_ReadsOnlyTheHolding_WithCancellationPresentAsync` (read-count test), `LockStoreContractTests` cases for both stores (ended by a cancel; fresh grant refused), `CancelOperation_FencedStepIsRefused_FencedWriteRaisesWhl01Async`, `CancelOperation_WaitersAreHandedTheKeyInTheSameStatementAsync`, `CancelOperation_UnfencedRunningReceptor_TokenIsCancellationRequestedAsync`, `InnerTokenCanceled_TheOperationsLockIsUntouchedAsync`, `InnerTokenCanceled_TheCarriedProbeReadsWhatItReadBeforeAsync` (the probe's SQL is byte-identical before and after), `ReleasesLock_ACanceledEndingEvent_StillReleasesItsLock_AtPostCancellationAsync`, `ReleasesLock_ACanceledEndingEvent_RunsNoReceptor_AndIsAppliedByNoPerspectiveAsync`, `ReleasesLock_ACanceledEndingEvent_ReleasesByItsOperationId_OrByWhatItsCascadeCarriesAsync`, `ReleasesLock_ACanceledEndingEvent_OfAnAlreadyCanceledOperation_FindsNothingToDoAsync`, `ReleasesLock_ACanceledEndingEvent_IsNotReleasedAgainOnReplayAsync`, `CoordinationSourceGuardTests.ANamedLockHolding_IsJudgedByTheOneStandingRuleAsync` (unchanged, and still passing), `ACancel_NeitherEndsNorChecks_ASessionOrOperatingModeHoldingAsync` |
| 35 | **Tag hooks** (`IMessageTagProcessor`, `MessageTagRegistry`, `OpenTelemetrySpanHook`, `OpenTelemetryMetricHook`) | Invoked at each stage after its receptors; a hook with no `FireAt` fires at every stage. | No tag hook fires at a skipped stage. At the cancellation stage only hooks that name it fire; the built-in hooks are registered there and report the cancel. | `TagHooks_DoNotFireAtSkippedStagesAsync`, `TagHook_WithNoFireAt_DoesNotFireAtPostCancellationAsync`, `TagHook_NamingPostCancellation_FiresOnce_WithTheCancellationAsync`, `OpenTelemetryHooks_ReportACancelAsCanceledAsync` |
| 36 | **Test awaiters** (`Whizbang.Testing` `LifecycleStageAwaiter`, `MultiHostPerspectiveAwaiter`) | Wait for a stage's receptor and time out when the stage does not fire. | Support the cancellation stage, so a test of a canceled message waits on the exact signal and not on a timeout. | `LifecycleStageAwaiter_AwaitsPostCancellationAsync` |
| 37 | **Store-time effects** (`store_outbox_messages`, `_emit_event_store_chain`, `_wh_emit_received_events`, `store_inbox_messages`, `wh_append_event`, `stamp_pending_commit_sequences`, the triggers on `wh_event_store`) | Storing an event can seal its stream, queue older copies for deletion, create perspective and sink work, flag a rewind, link a collective, reopen an archived stream. | A canceled event triggers none of them (D44): each is an outcome (D49) and keeps everything that is the record itself (version, digests, commit sequence, body, subject ids, audit). An event canceled after it triggered an effect: the effect stands, and what had not completed is stopped. Listed effect by effect, with a test each, [where the rule is stated](#store-time-effects). | the tests in that section, and `CanceledEventEffects_EveryEffectDeclaresReleaseOutcomeOrRecord_AndBehavesAsItsCategorySaysAsync` (the guard: an effect added unclassified, or behaving against its category, fails) |
| 38 | **The fleet gate** (heartbeat levels and `wh_open_stream_order_gate`'s pattern; the addressed-delivery handshake's capability level and the consumer directory) | A service of an earlier release ignores an unknown envelope mark. Levels are announced per instance in heartbeats and per service in the handshake. | Nothing is marked and no notice is sent until an operator turns cross-service cancel on for the service (off by default) **and** every instance of the service and every service in its directory announces the cancellation level. The levels can only keep it closed. Before that a cancel is enforced locally and says so (`CanceledLocally`), or is unavailable (`NotAvailable`). | the tests [in that section](#fleet-gate) |

## Where the long-running check runs {#long-running-check}

D7 requires that only messages carrying a long-running token pay for the database check, that it is folded into a
statement that already reads the row, and that nothing is added to the claim.

### The marker column (D14) {#marker-column}

A row that carries at least one `LongRunning` stamp has the match keys of those stamps in a nullable column,
written when the row is stored:

| Table | Column | Why this table |
|---|---|---|
| `wh_outbox` | `long_running_token_keys UUID[] NULL` | read by the outbox fetch and updated by the lease renewal |
| `wh_inbox_state` | `long_running_token_keys UUID[] NULL` | read by the inbox fetch (which joins it to `wh_inbox`) and updated by the lease renewal |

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
  WHEN b.long_running_token_keys IS NULL THEN FALSE          -- no token, or standard tokens only: no lookup
  ELSE EXISTS (
    SELECT 1
    FROM wh_cancellations c
    WHERE c.match_key = ANY(b.long_running_token_keys)
      AND c.expires_at > NOW())
END AS token_canceled
```

- **Rows with no token or only standard tokens** take the first arm. They pay one null test and no index probe.
- **Nothing is added to `claim_work`**, `claim_orphaned_outbox` or `claim_orphaned_inbox`, and no write is added
  anywhere on the path.
- **No extra round trip:** the answer returns with the row and reaches the lookup as `FetchedCancellationAnswer`.
- The local dispatch path fetches no row. There a message with a long-running stamp costs one read of
  `wh_cancellations` by primary key. A message with no long-running stamp does not make that read.
- The perspective worker reads neither table. It makes one read of `wh_cancellations` by primary key, only for an
  event that carries a long-running stamp and whose canceled outcome is not already recorded (D22). An event with
  no long-running stamp, which is every event of every other kind, does not make that read.

### While a receptor is running (D15) {#while-running}

A receptor already running under a long-running token is canceled through the statement that already keeps its row
leased: `wh_renew_held_leases(p_category, p_instance_id, p_ids, p_lease_seconds)`, which `LeaseRenewalWorker` calls
for the rows this instance holds. Today it returns the ids it renewed. It gains a second result: the ids, among
those renewed, whose `long_running_token_keys` match an unexpired `wh_cancellations` row, computed with the same
`CASE` so a row with a null column is not probed. `LeaseRenewalWorker` hands those ids to the running registry,
which cancels their tokens.

- **No new statement, no new round trip, no new timer.** The check rides a write the instance already makes for
  that row.
- **The bound** is one renewal period: the lease length less its grace (`LeaseSeconds` 300 less `LeaseGraceSeconds`
  30 by default, both configurable). A receptor that finishes inside one period is never renewed and is not
  interrupted; the work it dispatched is canceled at the next fetch.
- **The registry is shared.** It holds the chains of invocations in progress, bounded by the instance's concurrency
  and not by any token's lifetime, so nothing about a long-running token is "held in memory for days". The
  in-service notification and the poll offer every new record to the registry whatever its kind, so a running
  receptor is usually canceled well inside the renewal period; the renewal is what guarantees it.
- **Work with no lease** (a receptor invoked by a local dispatch) has no row to renew. It is checked by the read
  at its start and after that relies on the notification and the poll reaching the registry.

## Security {#security}

D4: a token may be canceled by **the tenant that owns it, or by the system**. The check is the same for both kinds.
It is made by one per-service component (D13), asked in two places:

```csharp{title="The per-service cancel authorizer" description="Asked by the service that issues a cancel and by every service that receives one, following the operating-mode change authorizer." category="Design" difficulty="ADVANCED" tags=["Cancellation","Security"] framework="NET10"}
public sealed record DistributedCancelContext(
  DistributedCancellationToken Token,
  IScopeContext? Sender,        // the security context of the caller, or of the received notice
  bool ClaimsSystem,            // the cancel says the system issued it
  bool ReceivedFromAnotherService,
  string? Reason);

public readonly record struct DistributedCancelAuthorization(bool Allowed, string? Reason) {
  public static DistributedCancelAuthorization Allow() => new(true, null);
  public static DistributedCancelAuthorization Reject(string reason) => new(false, reason);
}

public interface IDistributedCancelAuthorizer {
  ValueTask<DistributedCancelAuthorization> AuthorizeAsync(DistributedCancelContext context, CancellationToken cancellationToken);
}
```

This is the shape of `IOperatingModeChangeAuthorizer`, which every receiving service asks "so a compromised or
misconfigured sender cannot loosen the fleet". A service replaces the registered default to apply its own rule.

**At the call.** `CancelAsync` asks the authorizer with the caller's security context. Rejected: it returns
`NotAuthorized` and writes nothing.

**On receipt of a cross-service notice.** The receiving service does not trust that the sender checked. It
establishes the security context of the notice as it does for any message (`MessageHopSecurityExtractor` over the
hop scope) and asks its own authorizer. Rejected: no record is written, the notice is settled without a retry, and
the rejection is logged and counted with the token id, both tenants and the authorizer's reason.

**The default authorizer** (D23) allows a cancel when the sender's tenant equals the token's `OwnerTenantId`. It allows a
cancel that claims the system when the cancel was issued in this service under `AsSystem()`, or when it arrived as
a control-plane notice from another service. The second case is where the authorizer is needed: a hop carries the
token and allow-listed claims but not the security context type, so a receiver cannot verify "system" from the hop
alone, and what counts as a system sender (every control-plane notice, a named set of services, a signed claim) is a
rule each service states in its authorizer. It rejects everything else.

**By construction, at every lookup.** Every lookup compares `MatchKey`, which is derived from the token id **and**
the owner tenant, on both the record and the stamp. So a canceler who knows a token id but is in another tenant can
only ever write a record keyed for its own tenant, which matches no message of the real token, and cannot block the
real owner's cancel because the rows differ. A stamp's owner is set when its source is created and is not changed by a
receptor that later dispatches as the system or for another tenant, so the token's reach across tenants (D4) does not
change who owns it.

A cancel is audited in every service that records it: who, when, the token, the reason and whether the system
issued it.

## Turning it on across a fleet {#fleet-gate}

D46 and D48: cross-service cancel is turned on by an operator, and only once every service understands the canceled
mark. A service of an
earlier release ignores the mark, stores a canceled event as an ordinary one and applies it, permanently. So no
service sends the mark, or the cancel notice, until the fleet can read them.

The library already has both halves of this and the design reuses them; it adds no second mechanism.

### Within one service: every instance {#fleet-gate-instances}

Each instance already reports the levels it supports in its heartbeat metadata (`stored_form_level`,
`partition_ownership_level`, `stream_order_level`, `integrity_level`), and a feature that must wait for every
instance has a gate of this shape today: `wh_open_stream_order_gate()` counts the live instances that carry the
marker and, when all do, latches a setting one way; an instance of an earlier release that starts afterward stands
down. The source states the convention: a later feature that waits for the whole fleet announces itself under a
marker of its own.

- **Marker.** `cancellation_level` in the heartbeat metadata. Level 1 means the instance knows the canceled flag,
  the mark and the token chain.
- **Gate.** `wh_open_cancellation_gate()`, the same shape as the stream-order gate: open when every live instance of
  the service is at level 1, latched one way, and an older instance that starts afterward stands down.
- **Until it is open** cancellation is off in that service. Tokens are still stamped and travel, so nothing is lost
  for later. `CancelAsync` returns `DistributedCancelResult.NotAvailable` and writes nothing.

### Across services: every service {#fleet-gate-services}

The addressed-delivery handshake already carries a capability level between services. Each `AddressedDeliveryHello`
and `AddressedDeliveryHere` has an `IntegrityLevel`; a receiver records the latest level each service announced in
its own database, a message without the field (an older release) reads as level 0, and a service's latest
announcement replaces its previous one. The cancellation level travels the same way, as a field of its own (the
source warns against unrelated features sharing one number):

- **Field.** `CancellationLevel` on the hello and on each reply, recorded per service beside its integrity level.
  Missing reads as 0.
- **A service announces level 1 only once its own gate is open.** So one new instance never speaks for older copies
  of its service that are still running during a rolling deploy.
- **The fleet gate is open** for a service when every service in its consumer directory that has not been retired
  has announced level 1. It is computed from the directory the publish path already holds in memory; nothing is
  read per message.
- **The gate alone turns nothing on.** It can only hold cross-service cancel closed; what turns it on is
  [the operator switch](#cross-service-switch).

### The operator switch {#cross-service-switch}

D48. The announced levels show which services understand a cancel. They cannot show a service that never
announced: a release from before the handshake, a service with addressed delivery turned off, or a peer the
directory stopped waiting for when it settled by timeout. Only a person who knows the fleet knows it has no such
service. So an operator switch sits on top of the gate:

**Cross-service cancel is off until the switch is turned on, and the announced levels can only keep it closed.**
Cross-service cancel is in effect for a service only when its switch is on **and** its fleet gate is open. The
levels never open it by themselves.

| | |
|---|---|
| **The setting** | `CancellationOptions.CrossService`, bound from the cancellation options' configuration section with the other options. A boolean. **The turnkey default is off.** |
| **Per service** | It is each service's own setting, like every option in the library: it decides whether **this** service tells others of a cancel (queues the notice, publishes the canceled mark). Turning the fleet on is setting it in every service's configuration. |
| **What it does not decide** | Receiving. A service that understands the mark honors a marked event and a cancel notice whatever its own switch says: it can read them, and treating a marked event as ordinary is the very hazard the gate exists to prevent. |
| **At run time** | The value is published to `wh_settings` by the maintenance cycle, the way the library's other options that SQL and every instance must agree on are published, so every instance of the service reads one value and a configuration change takes effect within one maintenance cycle, with no restart. |
| **Who may change it** | Whoever may change the service's configuration. Nothing on the wire can change it: no message, from any service or tenant, turns cross-service cancel on. That is why it needs no authorizer of its own. |
| **Turning it off again** | Allowed at any time. As with the gate closing, it affects only what happens next. |

### The three states, and what a cancel does in each

| State | Switch | Fleet gate | `CancelAsync` | Events under the canceled token | The caller sees |
|---|---|---|---|---|---|
| **Off** (the default) | off | either | Record and in-service notification only. **No notice is queued.** The cancel is enforced in this service: its outbox, its inbox, its receptors, its perspectives. | Stored canceled here and applied by nothing here. Published **without** the mark, so every other service treats them as ordinary events. Commands under the token are not published, as for any cancel. | `CanceledLocally` |
| **Waiting** | on | closed | The same as off. | The same as off. | `CanceledLocally` |
| **Open** | on | open | Record, in-service notification and cross-service notice, as designed. | Published with the canceled mark. | `Canceled` |

A fourth state is outside the three: while this service's **own** gate is closed (not every instance of it knows
the flag) nothing is written and the caller sees `NotAvailable`, whatever the switch says.

`DistributedCancelResult` gains `CanceledLocally` and `NotAvailable`. `CanceledLocally` is the same value in the off
and waiting states, because the caller's situation is the same: the cancel was enforced here and other services
were not told. Which of the two it was is logged once per token, with the reason, and is in health.

**Health.** A health check, `DistributedCancellationHealthCheck`, registered with the library's others, reports the
state and why:

| State | Health | It reports |
|---|---|---|
| Off | Healthy | "Cross-service cancel is off (`CrossService` is false). Cancels are enforced in this service only." |
| Waiting | Degraded | "Cross-service cancel is on and waiting", with the services in the directory that have not announced the cancellation level. An operator turned it on and it is not in effect, so this is the state that needs attention. |
| Open | Healthy | "Cross-service cancel is in effect", with the number of services that announced. |
| This service's own gate closed | Degraded | "Cancellation is unavailable", with the instances not yet at the level. |

The gauge `whizbang.cancellation.cross_service_state` carries the same state per service (0 off, 1 waiting, 2 open,
-1 unavailable), and `/whizbang/startup` shows each instance's `cancellationLevel` beside its integrity level.

### Opening and closing

- **Nothing opens by itself.** The levels are necessary and never sufficient: with the switch off, every service
  announcing changes nothing.
- **With the switch on, it takes effect when the last service announces,** on the directory reload that records
  it.
- **It can close again**, because a service's latest announcement replaces its previous one. A service rolled back
  to an earlier release, or a new service that announces level 0, moves every service that hears it from open to
  waiting, and health says so.
- **Closing, or turning the switch off, affects only what happens next.** Cancels made while it was open stay
  cross-service: their records and marks exist. Cancels made afterward are local. A marked event published while
  it was open is not recalled.
- **The state is read when a cancel is issued and when a canceled event is published.** A token canceled while it
  was open whose event is published after it closed is published without the mark.

### Tests

`CrossService_DefaultsToOff_AndACancelIsLocal_EvenWithEveryServiceAnnouncedAsync`,
`CrossService_On_WithTheGateClosed_IsWaiting_AndACancelIsLocalAsync`,
`CrossService_On_WithTheGateOpen_SendsTheNoticeAndTheMarkAsync`,
`CrossService_AnnouncedLevelsAlone_NeverOpenItAsync`,
`CrossService_Off_StillHonorsAMarkedEventAndANoticeFromAnotherServiceAsync`,
`CrossService_ChangedInConfiguration_TakesEffectWithinOneMaintenanceCycle_OnEveryInstanceAsync`,
`CrossService_NoMessage_CanTurnItOnAsync`,
`CrossService_TurnedOff_AffectsOnlyLaterCancelsAsync`,
`Health_ReportsOff_Waiting_Open_AndUnavailable_WithTheServicesHoldingItClosedAsync`,
`FleetGate_ClosedUntilEveryInstanceOfTheServiceIsAtLevelOneAsync`,
`FleetGate_AnOlderInstanceStartingAfterTheServiceGateOpened_StandsDownAsync`,
`AService_AnnouncesLevelOne_OnlyOnceItsOwnGateIsOpenAsync`,
`FleetGate_ClosedWhileAnyDirectoryServiceAnnouncedNothingAsync`,
`FleetGate_ARetiredService_DoesNotHoldItClosedAsync`,
`FleetGate_ClosesWhenAServiceAnnouncesALowerLevel_AndHealthSaysWaitingAsync`,
`Cancel_Local_IsEnforcedHere_QueuesNoNotice_ReturnsCanceledLocallyAsync`,
`Cancel_Local_PublishesItsEventsWithoutTheMarkAsync`,
`Cancel_WithTheServiceGateClosed_WritesNothing_ReturnsNotAvailableAsync`,
`CancelsMadeWhileOpen_StayCrossService_AfterItClosesAsync`,
`AnOlderRelease_NeverReceivesAMarkedEvent_WhileItIsInTheDirectoryAsync`.

## Cost

| Message | Cost added |
|---|---|
| **No token** | One null check per enforcement point. No allocation, no lookup, no SQL, no extra bytes on the envelope. |
| **Standard token** | The chain on the envelope: an id, a tenant id, an instant and a kind per parent token, at most the nesting limit of them (about 1 KB at the default of 8). One in-memory lookup per stamp per enforcement point. No SQL. Pays nothing for the long-running kind. |
| **Long-running token** | The chain, and its keys in the row's nullable column. One index probe inside the fetch that already reads the row, and one inside the lease renewal that already writes it. One primary-key read on a local dispatch, and one in the perspective worker for an event with no recorded outcome. |

- **The claim is untouched.** No SQL is added to `claim_work` or the orphan claims for any message, and no write is
  added to the claim, fetch or completion path of a message that is not canceled. The canceled outcome rides the
  completion flushers that exist; a canceled message adds one `wh_lifecycle_completions` row.
- **Named locks.** A cancel adds no read to the one standing rule: a fenced step, a fenced write and a renewal of a
  holding within its lease cost what they cost today. The cost is at the two places a write already happens: a
  fresh grant of an operation's holding probes `wh_cancellations` once per token in its chain, and writing a
  cancellation record looks up the holdings recorded with its key ([per path](#standing-rule)).
- **A canceled event.** Nothing is added for an event that is not canceled: the flag is a bit in a column every
  reader now returns in the read it already makes, and `applied_before_cancel` is a null column. An event stored
  already canceled saves work: no perspective rows are created for it. An event marked canceled after it was stored
  costs one `UPDATE` of its row. A rebuild reads nothing more than it reads today.
- **The check before every receptor** is one read of the invocation's linked token, for both kinds, and nothing for
  a message under no token.
- **The cancellation stage** costs nothing for a message type with no receptor registered at it, by the same
  fast-path check the dispatcher makes for `PostLifecycle`.
- **Creating a source** is an in-memory operation. A token that is never canceled writes nothing.
- **A cancel** costs one insert, one signal and one outbox row in the issuing service, and one insert and one signal
  in each receiving service.
- **The cached set** holds one entry per **canceled, unexpired, standard** token: tokens that are live and not
  canceled take no memory. Its size is bounded by how long a cancel is remembered: at most (standard tokens
  canceled per hour) x (their retention, or remaining lifetime, in hours) entries, each a key and an expiry. An
  entry is dropped when its record expires. The
  `whizbang.cancellation.cached_tokens` gauge reports it per instance.
- **The poll** is one query per `PollInterval` per instance, by `seq` past a watermark; it returns no rows when
  nothing was canceled.
- **With `Enabled = false`** no enforcement point runs a lookup and no poll runs.

## What cancellation is not

- **Not compensation.** Canceling a token runs no compensating action. A saga's rollback is the saga's own decision,
  made in `CancelSagaAsync`, and it is dispatched outside the token.
- **Not an undo.** Events already stored stay stored, and a perspective keeps what it had already applied. Writes a receptor already committed
  stay committed. A message already published to the broker is not recalled; it is canceled when it is dispatched.
- **Not preemption.** A receptor is asked to stop through its token. It is never aborted. One that does not respond
  finishes, and its run stands.
- **Not instantaneous.** Within a service the delay is bounded by `PollInterval`; across services by broker
  delivery. Work that runs in the window is real work.
- **Not remembered forever.** A cancel is enforced for the token's retention (or, for a caller-created token, the
  rest of its lifetime). After that nothing remembers it.
- **Not a delete.** A canceled message is recorded as canceled. It stays visible to ledgers, run history and
  metrics, and it is observable at the cancellation stage.
- **Not a hole in the history.** An event under a canceled token is still published and stored by every service
  that consumes it, already canceled. It is recorded and verified everywhere and applied nowhere.
- **Not an undo of what was applied.** A perspective that applied an event before the cancel reached its service
  keeps it, live and on every rebuild.
- **Not a filter on correlation.** Messages that share a correlation id but not a token are untouched.

## First consumers {#first-consumers}

| Consumer | Today | With this |
|---|---|---|
| **Schedule cancel** | Stops future fires. [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) adds: undelivered occurrences are canceled in the database, in the same transaction, and recorded in the run history as canceled. That includes an occurrence that was just fired and is held only by the lease its spawn gave it: it is not in flight, and the schedule cancel cancels it and releases the lease. An occurrence a drain has taken up is left to finish, and can still retry on failure. A canceled occurrence that was recovered from dead letters has its dead letter returned to hold for review. | `IScheduleManager.CancelAsync` and `CancelByKeyAsync` also cancel the schedule's token. **Requirement (D25): an in-flight occurrence whose schedule was canceled ends up canceled and is not retried.** In flight means a drain has taken it up: on the broker, waiting in another service's inbox, running in a receptor, or failed and waiting on a retry. The work it dispatched is canceled with it. **A canceled occurrence's dead letter is settled as canceled (D30)**, which replaces #3410's hold for review once this is built. |
| **Saga cancel** | `CancelSagaCommand` stops new work and publishes the rollback. | Also cancels the saga run's token, so work in flight on the saga's behalf stops in every service. |
| **A saga started under a caller's token** | A canceled item command emits no terminal event; the run stalls until `AbandonAfter`. | The saga is told the item or deadline was canceled and applies its declared or decided response ([the saga cancellation hook](#saga-cancellation-hook)). |
| **Saga deadlines** ([whizbang#3412](https://github.com/whizbang-lib/whizbang/issues/3412)) | After #3412 a deadline is a keyed one-shot schedule that can be moved or canceled before it fires. | `CancelDeadlineAsync`, and canceling the saga run, also cancel a deadline occurrence that already fired. |

## Implementation plan {#implementation-plan}

Each phase is red/green test first and ships green on its own. No phase changes behavior for a message with no
stamp.

| Phase | Delivers | Tests it needs |
|---|---|---|
| **0. Prerequisites** | [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) and [whizbang#3412](https://github.com/whizbang-lib/whizbang/issues/3412) merged. Every receptor invocation path passes a token. The cancellation path catalog and its guard. | A test per invocation path that the receptor receives a cancelable token. The guard: a worker registration or a completion call site missing from the catalog fails the build. |
| **1. Model, stamp and chain** | `DistributedCancellationToken` and its string form, the chain on `EnvelopeMetadata`, ambient inheritance, nesting, `IDistributedCancellation.CreateSource`, `WithDistributedCancellation(None)`, `CancellationOptions`. No enforcement. | Chain round trip through outbox, transport and inbox on every transport. Inheritance for send, publish, local invoke, cascade, scheduled dispatch, composite children. Nesting: the inner chain holds the outer stamps, innermost first. `CreateSource` rejects a missing or non-positive lifetime. `CreateSource` at `MaxLinkDepth` throws and names the option; a longer received chain is honored whole. `CreateSource` of a standard token above the threshold warns, counts and succeeds. `WithDistributedCancellation(None)` removes the whole chain for that dispatch only. Options validation. |
| **2. The canceled outcome and the cancellation stage** | `MessageProcessingStatus.Canceled`; `EventFlags.Canceled`, `applied_before_cancel` and the mark statement; the flag and the record in every event read (new function names; EF Core, Dapper and SQLite stores; the archive read-through); no perspective work for an event stored canceled; the one rule at every fold point, live and on rebuild, rewind and replay; the skipped unit (checkpoint advances, marked processed, no applied-ledger row); the coverage-gap predicate; the check before every receptor call in the shared admit step; the flag test at each suppressed store-time effect, the flag name in `_wh_event_flags_from_names` and in the direct-append mask, first-in-stream by what a perspective applies; the inbox and outbox completion SQL and the `outcome` column of `wh_lifecycle_completions` (new migration); `PostCancellationDetached` and `PostCancellationInline` with every stage list updated; the owner rule and the durable claim; `ILifecycleContext.Cancellation`; tracking ends; reconciliation; lock endings at the cancellation stage; the lock-holding operation as a token (the stamp at the lock gate, `token_match_keys` on the holding and its index, the end of a canceled token's holdings in the cancel's transaction, the refusal of a fresh grant for a canceled token, their serialization on the token key, the same two operations on the lock store contract, `ILocks.CancelOperationAsync`), with `_wh_lock_standing` and the carried probe unchanged; tag hooks (none at a skipped stage, only named hooks at the cancellation stage, the built-in OpenTelemetry hooks, `TagContext.Cancellation`); ledgers, metrics, run history. Driven by a test-only lookup. | Rows 5 to 12, 14, 16, 24, 25, 31, 32, 34 to 36 of [the table](#every-path), with the lookup faked. For each owner path (dispatcher, outbox, inbox, perspective worker): a receptor registered at the stage runs once, no other stage receptor runs after the cancel is found, and tracking ends. Two instances racing for one message fire the stage once. A guard test that every place enumerating stages knows the new pair. |
| **3. Record, fan-out and the memory lookup** | `wh_cancellations`, `CancelAsync` in one service, `TokenCanceledSignal`, the poll, the startup load, `MemoryCanceledTokenLookup`, the running registry, the five enforcement points, `DistributedOperationCanceledException`. | The shared behavioral suite, kind `Standard`, single service, two instances: an instance that did not issue the cancel learns of it by notification; with the notification transport disabled, by the poll within `PollInterval` on a fake clock; an instance started after the cancel never processes a canceled message. Nesting: canceling the outer cancels inner work, canceling the inner leaves outer work. Lifetime (D36): a caller-created token past its expiry is not checked and a cancel after it returns `Expired`; an owned token is cancelable however long its owner has lived (a schedule, a saga run and a lock-holding operation older than any retention); a cancel is forgotten after its retention plus the margin, and work arriving after that runs. Waiters get the exception carrying the token. Lookup-specific: the set drops an entry at expiry; the set never contains a long-running record. |
| **4. Cross-service and security** | `DistributedCancelNotice` on the framework inbox topic, receipt, `IDistributedCancelAuthorizer` and its default, the canceled mark on a published event and its copy sites, the flag set at a receiver's insert, the canceled list on redelivery bundles. The fleet gate: `cancellation_level` in the heartbeat and its one-way service gate, `CancellationLevel` on the handshake, the gate over the consumer directory, `CanceledLocally` and `NotAvailable`, the `CrossService` switch published to `wh_settings`, and the health check with its states. | Two services, two instances each: a cancel in A cancels work in B's outbox, B's inbox and a receptor running in B. An event under a canceled token is published and stored in B already canceled, is applied by no perspective and runs no receptor there, and fires B's cancellation stage once, with B's record absent and with B's record expired. Notice redelivery is idempotent. A service that was down when the cancel was issued enforces it on return. Same tenant allowed; other tenant rejected at the call and on receipt; system allowed by the default; a replaced authorizer is asked on receipt and its rejection writes no record; a record keyed for the wrong owner cancels nothing and does not block the owner's cancel. Integrity reports no gap. The fleet gate's tests. |
| **5. The long-running lookup** | `DatabaseCanceledTokenLookup`, `long_running_token_keys` on `wh_outbox` and `wh_inbox_state`, the fetch column on both fetch functions, the second result of `wh_renew_held_leases` (new migration), the read on local dispatch. | The **same** behavioral suite as phases 2 to 4, now also run with kind `LongRunning`, and with chains that mix kinds. Lookup-specific: an `EXPLAIN` test that the fetch and the renewal plan no probe of `wh_cancellations` for rows with a null column; the claim functions are byte-identical before and after; a query-count test that a fetch and a renewal of long-running rows make no extra round trip; a running receptor is canceled by the renewal with the notification and poll disabled; a memory test that a long-running cancel adds nothing to the set. |
| **6. Every path** | The remaining rows of [the table](#every-path): rebuild and rewind, repair, redrive, composites, coalescing, collectives, parking, multi-stream commands, backfill, audit, rewriters. | One locking test per row, each parameterized by kind, on both Postgres drivers. |
| **7. Schedules** | Schedules and occurrences create and cancel their tokens. The schedule cancel of #3410 settles a canceled occurrence's dead letter as canceled. | Rows 23 and 24: an in-flight occurrence of a canceled schedule ends canceled at each point (drain, broker, inbox, running) and is not retried after a failure; an occurrence held only by its spawn lease is canceled by the schedule cancel; the dead letter of a canceled occurrence is settled as canceled, not held for review (row 12). An end-to-end test across two services. |
| **8. Sagas and the saga cancellation hook** | `DispatchItemAsync` and `DispatchItemsAsync` on `BaseSagaService` (the saga item reference on the envelope, the run's token, the `ItemsDispatched` bookkeeping, the emitter's send method); `SagaItemState.Canceled` and every place that counts settled items; `CountCanceledItemAs`. Saga runs and deadlines open and cancel their tokens; the run's backstops stamped outside the enclosing chain. `[RespondsToCancellation]`, `SagaCancellationRegistry`, the configuration keys, `ISagaCancellationDecider`, `SagaItemCanceledEvent` and `SagaDeadlineCanceledEvent`, the generated handlers and the router, the three responses. | Rows 18 and 19. Generator tests: the declaration reaches the registry at load, with and without `GenerateService`; the generic form registers the decider; an invalid declaration is a build error. Configuration overrides the declaration. Drift guard for the generated receptor shapes. An end-to-end test across two services with a saga started inside a caller's token. |

### Test plan for the two kinds {#test-plan}

D8 applies to the tests. There is **one behavioral suite**, written against the public API and the observable
outcomes (what was published, which receptors ran, which stages fired, which tokens were canceled, what each ledger
recorded). Every test in it takes the kind as a parameter and runs once with `Standard` and once with `LongRunning`:

```csharp{title="One behavioral test, both kinds" description="The shared suite is parameterized by kind; a test cannot be written for one kind only." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","Testing"] framework="NET10"}
[Test]
[Arguments(DistributedCancellationKind.Standard)]
[Arguments(DistributedCancellationKind.LongRunning)]
public async Task InboxDispatch_TokenCanceled_RunsNoReceptor_CompletesCanceledAsync(DistributedCancellationKind kind) {
  using var source = _cancellation.CreateSource(TimeSpan.FromMinutes(10), kind);
  await _dispatcher.SendAsync(new ImportFile("a.csv"));

  await _cancellation.CancelAsync(source.Token);
  await _harness.WaitForStageAsync(LifecycleStage.PostCancellationInline);

  await Assert.That(_receptor.Invocations).IsEqualTo(0);
  await Assert.That(_harness.InboxOutcome).IsEqualTo(MessageProcessingStatus.Stored | MessageProcessingStatus.Canceled);
  await Assert.That(_harness.StagesFired).IsEquivalentTo([
    LifecycleStage.PostCancellationDetached, LifecycleStage.PostCancellationInline]);
}
```

**Consistency of a canceled event is locked by tests (D40).** The requirement is that the same consumer gets the
same answer for the same event every time. Three tests carry it, each run for both kinds and on every event store:
a property test that, for arbitrary orders of "perspective applies" and "cancel is found", the model after a
rebuild equals the live model for every perspective; the same after a rewind across the event; and the same after
the cancellation record has been removed and after an archive and a restore.

Only `ICanceledTokenLookup` has kind-specific tests, listed in phases 3 and 5. A guard test asserts that every test
in the behavioral suite carries both arguments, so a behavior cannot be locked for one kind alone. Tests wait on the
exact completion signal (for a canceled message, the cancellation stage) and drive time through `TimeProvider`; none
sleeps.

## Open questions {#open-questions}

### Decided since the first draft

Every question earlier drafts of this page raised was decided on
[whizbang#3411](https://github.com/whizbang-lib/whizbang/issues/3411) on 2026-12-29 and is design above.

| Question | Decision | Where |
|---|---|---|
| An event row under a canceled token at the outbox drain | D9: published as a fact | [An event is published as a fact](#published-as-a-fact) |
| Stage receptors for an event under a canceled token | D10: none run; a new terminal stage fires | [The cancellation stage](#cancellation-stage) |
| linked tokens | D11, D24: a chain on the envelope, bounded globally and per token | [linked tokens](#nested-tokens) |
| Does creating a source write a row; cancel by bare id | D12: no row; cancel by reference | [Canceling a token](#canceling-a-token) |
| Recognizing the system on receipt | D13, D23: a per-service authorizer and its default | [Security](#security) |
| The SQL marker for a long-running stamp | D14: a nullable column | [The marker column](#marker-column) |
| A receptor running under a long-running token | D15: the lease renewal | [While a receptor is running](#while-running) |
| The broker path of the notice | D16: the existing framework inbox topic | [The cross-service notice](#cross-service-notice) |
| A maximum lifetime for a standard token | D17: a threshold that warns | [Choosing the kind](#choosing-the-kind) |
| What a waiting caller receives | D18: `DistributedOperationCanceledException` | [Canceling a token](#canceling-a-token) |
| A named lock whose ending event is never produced | D19, D31: released at the cancel | [Named locks](#named-locks) |
| Tag hooks at the cancellation stage | D20: built-in hooks explicitly; others only if they name it | [Tag hooks](#tag-hooks) |
| A saga whose work is canceled by a parent token | D21: told outside the token; decides through a cancellation hook | [The saga cancellation hook](#saga-cancellation-hook) |
| The long-running answer in the perspective worker | D22: a keyed read for events with a long-running stamp | [At the fetch](#long-running-check) |
| Stage receptors outside the token; one owner; the completions table as the claim; the canceled mark | D23: accepted | [The cancellation stage](#cancellation-stage) |
| An in-flight occurrence of a canceled schedule | D25: ends canceled, not retried | [First consumers](#first-consumers) |
| The public API's shape and names | D37: a token source and token pair | [Public API](#public-api) |
| A cancel that arrives between two receptors of one stage | D38: checked before every receptor call | [Before every receptor](#per-receptor-check) |
| Whether a canceled event is applied | D39: recorded in every service's history, applied by nothing | [A canceled event](#canceled-event) |
| An event already applied when the cancel arrives | D40: no undo; what is not completed is stopped, per piece of work | [Stop what is not completed](#per-work-rule) |
| How rebuild gives the same per-consumer answer | D42: a column on the event row | [Making rebuild give the same answer](#rebuild-determinism) |
| A perspective mid-apply when the event is marked | D43: counts as applied and finishes | [Making rebuild give the same answer](#rebuild-determinism) |
| Effects that happen when an event is stored | D44: none for a canceled event | [What happens when a canceled event is stored](#store-time-effects) |
| A canceled event in the audit ledger | D45: audited, marked canceled | [Row 30](#every-path) |
| Services of different releases | D46: off across services until every service understands | [Turning it on across a fleet](#fleet-gate) |
| A canceled lock-release event | D47: it still releases its lock; releasing is cleanup | [Cleanup runs on cancel](#cleanup-on-cancel) |
| A service the handshake has never heard from | D48: an operator switch on top of the gate, off by default | [The operator switch](#cross-service-switch) |
| What a canceled event still does | D49: releases run, outcomes do not; every effect declares which it is | [Releases, not outcomes](#release-or-outcome) |
| A saga run's watchdog tick and abandon deadline under an enclosing cancel | D50: never canceled | [Deadlines](#saga-cancellation-hook) |
| How a canceled message is known to be a saga item's work | D26: a saga dispatch method records the item | [Dispatching an item](#saga-dispatch) |
| How a continued, canceled item is counted | D27: the saga declares it; `Canceled` by default | [Counting a continued item](#counting-a-continued-item) |
| What `Abandon` signals | D28: what the abandon deadline signals | [Declaring the response](#saga-cancellation-hook) |
| Canceling a lock-holding operation | D31, D32: the operation is a token; its work is canceled and its lock released at the cancel; nothing counts as live work | [Named locks](#named-locks) |
| Only an inner token of a lock-holding operation is canceled | D35 (replacing D29 and D33): it cancels the work using it and nothing else; the lock is untouched | [When only an inner token is canceled](#inner-token-canceled) |
| How long a token can be canceled | D36 (restating D6): an owned token for as long as its owner is alive; a caller-created token for its lifetime; a cancel is remembered for a bounded time | [What a lifetime means](#lifetime) |
| The dead letter of a canceled message | D30: the canceled disposition everywhere, including #3410's schedule cancel | [Row 12](#every-path) |

### Still open

No design question is open.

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
- [Dead Letter Recovery](../v1.0.0/operations/dead-letter-queue/recovery.md): redrive of a message under a canceled token
- [Scope Propagation](../v1.0.0/fundamentals/security/scope-propagation.md): how the security scope a cancel is checked against travels
- [Named Locks](../v1.0.0/fundamentals/locks/named-locks.md#one-standing-rule): the one standing rule a cancel is taught to, fencing and passive renewal
- [Gravity](../contributors/gravity.md): why the token a receptor already has is the whole receptor-side API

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
through the saga deadline scheduler). What the decisions leave undetermined is listed under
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

## Decisions

Recorded on [whizbang#3411](https://github.com/whizbang-lib/whizbang/issues/3411) on 2026-12-29.

| # | Decision |
|---|---|
| D1 | **Explicit scopes only.** A schedule, a saga run, or a scope a caller opens in code. Everything dispatched while handling a message in a scope inherits it. Correlation ids are not scopes. |
| D2 | **A canceled message completes with a "canceled" outcome** through the normal completion path, visible to ledgers, run history, metrics and lifecycle stages. Condition: every path that can process or rebuild from such a message is visited, made correct and tested. |
| D3 | **A receptor that ignores its token counts**, as with an ordinary `CancellationToken`. Its run stands. The framework's own code always responds. |
| D3a | **Work a receptor dispatches inherits its scope** and is canceled at the next enforcement point when that scope is canceled. Output that must survive is dispatched outside the scope explicitly. |
| D4 | **Reach: everywhere the scope traveled**, any service and any tenant, subject to the canceler having authority over the scope (same tenant, or the system). |
| D5 | **Hot path: a cached set of canceled scope ids per instance.** No SQL added to the claim, nothing paid by a message with no scope. Every instance of a multi-instance service must learn of a cancel: the instance that receives the broker notice (or issued the cancel) writes the durable record in the service's own database, the database notification fans it out, and a periodic poll of the record is the backstop. |
| D6 | **A scope has a required lifetime.** Its creator gives a time span. Past its lifetime a scope can no longer be canceled, its cancellation record is removed, and nothing checks for it. Framework-created scopes take theirs from configurable defaults. |
| D7 | **A second, opt-in kind: the long-running scope**, for work that runs for days. Its cancellation is stored and checked in the database when a message carrying it is processed, and is not held in instance memory. A message with no scope or a standard scope pays nothing for it. |
| D8 | **The two kinds share as much code as possible.** One scope model, envelope representation, cancel API, durable record, set of enforcement points and outcomes, security check and lifetime rule. The only difference is how an enforcement point answers "is this scope canceled?", behind a single lookup abstraction, and the same tests run against both kinds. |

## The model

### What a scope is

A **cancellation scope** is a named span of work with four properties, fixed when it is opened:

| Property | Meaning |
|---|---|
| `Id` | A time-ordered id (`TrackedGuid`). For framework scopes it is an id the framework already has (see below). |
| `ExpiresAt` | The instant the scope's lifetime ends: opened at + the required lifetime. |
| `Kind` | `Standard` (default) or `LongRunning`. A property of the scope, not a second API (D8). |
| `OwnerTenantId` | The tenant of the security scope that opened it, or none for a scope the system opened. |

Opening a scope cancels nothing and, as proposed, writes nothing: a scope that is never canceled costs only its stamp
on the messages inside it ([OQ4](#oq4) covers the alternative).

### What opens a scope

| Scope | Opened by | Scope id | Lifetime comes from |
|---|---|---|---|
| Schedule | the schedule, for every occurrence it fires | the schedule id | `ScheduleOccurrenceLifetime`, measured from each fire |
| Schedule occurrence | the fire | the occurrence id (already the outbox message id of the occurrence) | `ScheduleOccurrenceLifetime` |
| Saga run | saga initiation | the saga id (already the run's stream id) | the saga's `AbandonAfter` when set, else `SagaRunLifetime` |
| Saga deadline | arming a deadline through `ISagaDeadlineScheduler` | `DeadlineScheduleId(sagaStreamId, deadlineName)` | `SagaDeadlineLifetime`, measured from the deadline instant |
| Caller-opened | `ICancellationScopes.Open(lifetime)` | new `TrackedGuid` | the argument, which has no default |

A schedule occurrence is inside its schedule's scope and a saga deadline is inside its saga run's scope: canceling
the outer scope cancels work in the inner one. How that nesting is represented is [OQ3](#oq3).

A recurring schedule has no end, but its scope still has a bounded lifetime because the lifetime is stamped per
occurrence. Canceling the schedule at time `T` writes a cancellation record that expires at
`T + ScheduleOccurrenceLifetime`, which is the latest expiry any stamped occurrence can carry (no occurrence fires
after the cancel).

### The lifetime rule

One rule for both kinds (D6, D8):

1. A scope cannot be opened without a positive lifetime. `Open` has no overload without one; zero or a negative span
   throws `ArgumentOutOfRangeException`.
2. Every stamp carries `ExpiresAt`. An enforcement point whose clock is past `ExpiresAt` does not ask whether the
   scope is canceled. Nothing checks an expired scope.
3. `CancelAsync` on a scope past `ExpiresAt` returns `CancelScopeResult.Expired` and writes nothing.
4. A cancellation record is deleted by maintenance once `expires_at + RecordRetentionMargin` has passed on the
   database clock. The margin covers clock skew between instances and the database, so a record never disappears
   while a message that would still check for it can exist.

A consequence to state plainly: **the lifetime must cover the longest delay the work can suffer.** A message that
reaches its first enforcement point after its scope expired (a long broker outage, a dead letter redriven days later)
is processed, because by D6 nothing checks for it.

### How the scope travels

A scope travels as a **stamp** on the envelope:

```csharp{title="The stamp a scoped message carries" description="One envelope representation for both kinds of scope: id, owner, expiry and kind." category="Design" difficulty="ADVANCED" tags=["Cancellation","Envelope"] framework="NET10"}
public enum CancellationScopeKind {
  Standard = 0,     // canceled ids are held in each instance's memory
  LongRunning = 1,  // canceled ids are looked up in the database
}

// Serialized on the envelope metadata. Null (absent) for a message in no scope.
public readonly record struct CancellationScopeStamp(
  Guid Id,
  string? OwnerTenantId,
  DateTimeOffset ExpiresAt,
  CancellationScopeKind Kind) {

  // The value every lookup compares: a deterministic id derived from (Id, OwnerTenantId).
  // A cancel issued for the wrong owner derives a different key and matches nothing.
  public Guid MatchKey { get; }
}
```

- **Carrier.** The stamp is a member of `EnvelopeMetadata`, next to the facts it already carries for the same reason
  (`EphemeralTtlSeconds` as `ett`, `SupersedingKey` as `sk`): those members are written to the `metadata` column of
  `wh_outbox` and `wh_inbox`, cross the transport, and are readable in SQL. Hop metadata is not used, because
  `EnvelopeMetadata.ToSlim()` drops it.
- **Inheritance.** While a receptor runs for a message that carries a stamp, the stamp is the **ambient** scope of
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
- **Leaving the scope.** `DispatchOptions.WithoutCancellationScope()` dispatches one message with no stamp. It is the
  only way out, and it is explicit at the call site (D3a).

## Public API

```csharp{title="Opening, canceling and observing a scope" description="The proposed public surface: one API for both kinds, the kind is an argument with a default." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","API"] framework="NET10"}
// What a canceler needs. Small, serializable (ToString / TryParse), safe to hand to another service.
public readonly record struct CancellationScopeRef(
  Guid Id,
  string? OwnerTenantId,
  DateTimeOffset ExpiresAt,
  CancellationScopeKind Kind);

public enum CancelScopeResult {
  Canceled = 0,         // the record was written and the notice queued
  AlreadyCanceled = 1,  // idempotent: the record existed
  Expired = 2,          // past the scope's lifetime; nothing written
  NotAuthorized = 3,    // the caller is neither the owner tenant nor the system
}

public interface ICancellationScopes {
  // Opens a scope around the code that follows. The lifetime is required.
  ICancellationScope Open(TimeSpan lifetime, CancellationScopeKind kind = CancellationScopeKind.Standard);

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

### Opening a scope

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

### Canceling a scope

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
`ISagaDeadlineScheduler.CancelDeadlineAsync` build the ref from their own row and call the same path. Whether a
caller can cancel with a bare id is [OQ4](#oq4).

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

### Choosing the kind

| | `Standard` (default) | `LongRunning` |
|---|---|---|
| Use for | work that finishes in minutes or hours | work that lives for days: a long saga, a multi-day migration or import |
| "Is it canceled?" is answered from | the instance's memory | the service's database |
| Cost per scoped message | one in-memory lookup per enforcement point | a lookup folded into the statement that already reads the row; a point read where no row is fetched |
| Cost on every instance | one small entry per canceled scope, until the scope expires | none |
| A running receptor learns of a cancel by | the notification, then the poll | the notification, then a poll ([OQ7](#oq7)) |
| Choose it when | by default | the lifetime is long enough that holding canceled ids in every instance for that long is the wrong trade |

`LongRunning` is chosen deliberately and sparingly: it trades a database check per scoped message for not occupying
memory on every instance for days. Both kinds require a lifetime. Whether `Standard` has a maximum lifetime is
[OQ9](#oq9).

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

  // Lifetimes of framework-created scopes.
  public TimeSpan ScheduleOccurrenceLifetime { get; set; } = TimeSpan.FromHours(1);
  public TimeSpan SagaRunLifetime { get; set; } = TimeSpan.FromHours(24);   // used when the saga sets no AbandonAfter
  public TimeSpan SagaDeadlineLifetime { get; set; } = TimeSpan.FromHours(1);

  // Kinds of framework-created scopes.
  public CancellationScopeKind ScheduleScopeKind { get; set; } = CancellationScopeKind.Standard;
  public CancellationScopeKind SagaRunScopeKind { get; set; } = CancellationScopeKind.Standard;
}
```

The class follows the existing convention (a sealed options class with a `SECTION` constant, bound through
`GetSection(...).Bind(options)` so the binder source generator handles it for AOT). A non-positive interval or
lifetime is rejected at startup, naming the key. Nothing in the API uses reflection: the stamp and the ref are plain
values with source-generated JSON, and the lookup is resolved by kind from two registered singletons.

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
canceled" (the cost for an unscoped message is this null check); stamp past `ExpiresAt`, return "not canceled";
otherwise ask the lookup registered for `stamp.Kind`. No enforcement point contains a branch on the kind.

## Canceling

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

### 3. The cross-service notice

In the same transaction the service that **issued** the cancel writes a `CancelScopeNotice` to its outbox. It is a
system message carried on the system broadcast inbox that every service already subscribes to (`inbox.whizbang`), the
path system commands such as `RebuildPerspectiveCommand` use ([OQ8](#oq8) covers a dedicated topic). It is dispatched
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

Work that slips through a window is not lost to cancellation: a message processed in the window dispatches work that
carries the scope, and that work meets the next enforcement point (D3a).

## Enforcement points and outcomes {#enforcement}

There are four enforcement points. Each calls the same `CancellationEnforcer`.

| Point | Where | When the scope is canceled |
|---|---|---|
| **Outbox drain** | `OutboxDrainWorker` and `OutboxPublishWorker`, at the existing pre-publish gate (where `IOccurrencePublishGate` is asked today), before any lifecycle stage of the row | The row is not published and completes as **canceled**. For an event row see [OQ1](#oq1). |
| **Inbox dispatch** | `InboxDispatchWorker`, with its existing early-return gates (disabled subsystem, control-plane drop, no consumer), before any lifecycle stage of the row | No receptor runs. The row completes as **canceled**. |
| **Local dispatch** | `Dispatcher`, before a local receptor is invoked for a stamped message (the seam `_withTimeout` names) | No receptor runs. The call ends as a canceled operation ([OQ10](#oq10)). |
| **Running receptor** | the running registry, for every invocation path | The receptor's `CancellationToken` is canceled. |

### The "canceled" outcome

A new flag, `MessageProcessingStatus.Canceled` (bit 3, the first of the bits the enum reserves for future stages),
reported through the completion path that exists:

- **Inbox:** the completion carries `Stored | Canceled`. `process_inbox_completions` sets `processed_at`, records the
  message in `wh_receptor_handled` as canceled, and leaves the row for the maintenance purge, as a row settled at the
  receive boundary is left today. It does not set `EventStored` on behalf of the cancel, because that bit on a
  completion also settles a recovered dead letter as Recovered.
- **Outbox:** `CompleteOutboxPublishedAsync` carries ids only, so the canceled completion is a new status-carrying
  call on the same flusher (`OutboxCompletionFlushWorker`), not a new worker and not a new round trip.
- **Not a failure.** A canceled message is never reported through `ReportFailuresAsync`: no attempt is counted, no
  retry is scheduled, no dead letter is written, and no `MessageFailureReason` is added.
- **Terminal.** "Canceled" is a fact about the message, recorded where "handled" is recorded. Later paths (repair,
  redrive, rebuild) consult the message's own outcome and never ask about the scope again, so the outcome outlives
  the scope's cancellation record.

### A running receptor

When a record arrives (by notification, tail, poll or startup load) the running registry cancels the linked token of
every invocation whose stamp matches. Then:

| The receptor | Outcome |
|---|---|
| Throws `OperationCanceledException` from the scope's token | The message completes as **canceled**, not failed. Its uncommitted unit of work is discarded as for any thrown receptor; anything it had already committed stays. |
| Ignores the token and returns normally | **Its run stands** (D3): the message completes as processed, its events are stored, its response is returned. |
| Either way, work it dispatched | Carries the scope. It is canceled at the next enforcement point (D3a), unless it was dispatched with `WithoutCancellationScope()`. |

The worker distinguishes a scope cancel from its own stop or a lease deadline by asking the enforcer, not by the
exception type: `OperationCanceledException` with the host stopping or the lease expired keeps today's behavior (the
row is released and retried).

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
  fold. The envelope already has a mode with this meaning: `StateOnly` ("builds state but never fires trigger
  receptors").
- **A completion without the `EventStored` bit has side effects today** that were written for other cases: a redriven
  dead letter is put on hold for review, and the repair gate reads the event as never handled.

Unless a row says otherwise, the required behavior is identical for both kinds of scope and each test runs once per
kind ([Test plan](#test-plan)).

| # | Path | Today, for a comparable message completed without processing | Required for a message in a canceled scope | Locking test |
|---|---|---|---|---|
| 1 | **Outbox drain** (`OutboxDrainWorker`, `OutboxPublishWorker`) | A schedule occurrence the pre-fire hook skips or cancels completes like a published row; no outbox stage fires. The bulk loop of `OutboxPublishWorker` has no gate call. | Checked on every publish loop, including the bulk loop. A command or other non-event row is not published and completes as canceled. An event row: [OQ1](#oq1). Long-running: the answer comes from the fetch. | `OutboxDrain_ScopeCanceled_DoesNotPublish_CompletesCanceledAsync`, `OutboxPublishBulkLoop_ScopeCanceled_IsGatedAsync` |
| 2 | **Receive boundary** (`TransportConsumerWorker`, `ServiceBusConsumerWorker`, `store_inbox_messages`) | A message nobody consumes is stored already settled (`Stored \| Published`, `error = 'discarded on receive: ...'`, empty body) and is never event-stored. | Not an enforcement point: the message is stored normally and canceled at inbox dispatch, so an event is still stored as a fact and the receive transaction gains no lookup. | `Receive_ScopeCanceled_StoresTheMessage_AndInboxDispatchCancelsItAsync` |
| 3 | **Inbox dispatch** (`InboxDrainWorker` fetch, `InboxDispatchWorker`) | The no-consumer, disabled-subsystem and control-plane gates complete the row with `Status \| Published` and fire no inbox stage. | No receptor runs; the row completes `Stored \| Canceled`. Long-running: the answer comes from the fetch. | `InboxDispatch_ScopeCanceled_RunsNoReceptor_CompletesCanceledAsync` |
| 4 | **Local dispatch** (`Dispatcher`) | The policy can let a dispatch through without running anything (`_nothingToDoReceipt`). | No local receptor runs for a stamped message whose scope is canceled; nothing is written to the outbox. Long-running: one read of the record by key. | `LocalDispatch_ScopeCanceled_RunsNoReceptor_WritesNoOutboxRowAsync` |
| 5 | **Running receptor**, every invocation path | A receptor's token is canceled only by host stop or the lease deadline; local generated invokers pass no token. | The token is canceled; outcomes as in [A running receptor](#a-running-receptor). | `RunningReceptor_ScopeCanceled_TokenIsCanceledAsync` (per invocation path), `RunningReceptor_IgnoresToken_RunStands_AndItsDispatchesAreCanceledAsync` |
| 6 | **Perspectives** (`PerspectiveWorker`, `fetch_pending_perspective_events`) | Fold every stored event, whatever happened to the inbox or outbox row. | A stored event is folded (cancellation does not undo a fact). No perspective is skipped because of a cancel. Whether stage receptors run: [OQ2](#oq2). | `Perspective_EventInCanceledScope_IsAppliedAsync` |
| 7 | **Rewind and rebuild** (`RewindAndRunAsync`, `PerspectiveRebuilder`) | Read the event store only; never read inbox or outbox rows. Receptors fire for "new" events, and only `FireDuringReplay` ones otherwise. | A rebuild or rewind yields exactly the rows the live run yielded, before and after the cancellation record expires. No receptor runs during replay because of a cancel that happened, or one that has since expired. | `Rebuild_AfterCancel_EqualsLiveModelAsync`, `Rebuild_AfterTheRecordExpired_EqualsLiveModelAsync` |
| 8 | **Replay and startup reconciliation** (`PerspectiveWorker` terminal-stage reconciliation) | At startup, fires `PostAllPerspectives` and `PostLifecycle` for recent events with no completion marker. | A canceled message has its completion marker written with its outcome, so reconciliation never fires its terminal stages a second time. | `StartupReconciliation_CanceledMessage_DoesNotFireTerminalStagesAgainAsync` |
| 9 | **Retries** (failure backoff, `scheduled_for`) | A failed row is rescheduled at `now + 30 s * 2^attempts`, capped at 5 minutes, up to the maximum attempts. | A row waiting on a retry is checked when it is next fetched and completes as canceled with no further attempt. A cancel is never counted as an attempt. | `Retry_ScopeCanceledWhileWaiting_CompletesCanceled_NoFurtherAttemptAsync` |
| 10 | **Lease expiry and reclaim** (`claim_orphaned_outbox`, `claim_orphaned_inbox`) | A row whose holder died is reclaimed while `processed_at IS NULL`. | A canceled row has `processed_at` set and is never reclaimed. A row reclaimed after its holder died is checked by the next fetch. | `Reclaim_CanceledRow_IsNeverReclaimedAsync` |
| 11 | **Dead letters** (`move_to_dead_letters`, `wh_dead_letters`) | A row past its attempts is moved to `wh_dead_letters`. | A canceled row is never dead-lettered. A message already in `wh_dead_letters` is not touched by a cancel. | `Cancel_DoesNotDeadLetterAsync`, `Cancel_LeavesExistingDeadLettersUntouchedAsync` |
| 12 | **Dead-letter recovery** (`DeadLetterRecoveryWorker`, `wh_recover_dead_letter`, canary, cohort and generation replays) | A redriven message re-enters through the normal store functions. A redriven inbox message completed without the `EventStored` bit and not in the event store becomes `HoldForReview` ("completed without being processed"). | A redriven message in a canceled, unexpired scope completes as canceled and its dead letter is settled with a distinct canceled disposition (as `mark_dead_letter_discarded` settles a discard), never `HoldForReview` and never `Recovered`. Past the scope's expiry it is processed (D6). | `Redrive_ScopeCanceled_SettlesTheDeadLetterAsCanceledAsync`, `Redrive_AfterScopeExpiry_ProcessesAsync` |
| 13 | **Broker dead-letter import** (`TransportDeadLetterDrainWorker`, `wh_import_dead_letter`) | Imports the broker's dead letters into `wh_dead_letters`. | Unchanged: import does not process. The stamp is preserved so recovery (row 12) can enforce it. | `BrokerDeadLetterImport_PreservesTheStampAsync` |
| 14 | **Integrity check** (`IntegrityCheckpointWorker`, `IntegrityAuditWorker`, `IntegrityLedgerRecheckWorker`) | Compare per-stream and per-type digests between the origin and each consumer; a missing event is a gap. | A cancel never produces a gap that the audit reports or asks to repair. How depends on [OQ1](#oq1): if events are published as facts there is nothing to exclude; if they are withheld, the origin must mark them so the audit excludes them. | `Integrity_AfterCancel_ReportsNoGapAsync` |
| 15 | **Repair** (`RepairDrainWorker`, `RequestRedeliveryCommand`, `RedeliveryPump`, `RepairReceptorGate`) | The origin's `RedeliveryPump` publishes a bundle straight to the transport, with no outbox row. `RepairReceptorGate` runs `[RunOnRepair]` receptors when `wh_receptor_handled` lacks the event. | A repaired or redelivered copy of a canceled message never runs a receptor: `wh_receptor_handled` records the canceled outcome, so the gate reads it as handled. This holds after the cancellation record expired. | `Repair_OfACanceledEvent_RunsNoReceptorAsync`, `Repair_AfterTheRecordExpired_RunsNoReceptorAsync` |
| 16 | **Retention and cleanup** (`wh_perform_maintenance`, `MaintenanceWorker`) | Purges outbox and inbox rows on `processed_at IS NOT NULL`, whatever the status; debug mode keeps them. Dedup rows are kept for their own retention. | A canceled row is purged on the same schedule and kept in debug mode, with its canceled status readable. Its dedup row is kept, so a redelivery of the same message is deduplicated and not processed. `wh_cancellations` rows are deleted past `expires_at + RecordRetentionMargin`. | `Maintenance_PurgesCanceledRowsOnSchedule_KeepsThemInDebugModeAsync`, `Maintenance_RemovesExpiredCancellationRecordsAsync`, `Redelivery_OfACanceledMessage_IsDeduplicatedAsync` |
| 17 | **Orphan inbox janitor** (`purge_orphan_inbox`) | Deletes unleased, unprocessed rows of unhandled types. | Unchanged for rows it owns; a canceled row is processed and is not its concern. | `OrphanInboxJanitor_IgnoresCanceledRowsAsync` |
| 18 | **Sagas** (`BaseSagaService`, `SagaCancelRouter`, watchdog and abandon ticks, `SagaItemCompletionReconciler`, `PostgresClosedRunReclaimer`) | `CancelSagaAsync` publishes `SagaCanceledEvent`, releases locks, publishes the rollback and arms a closing tick; in-flight work carries on. `SagaItemState` has `Skipped` and no canceled value. | Canceling a saga run also cancels its scope. `SagaCanceledEvent`, the rollback and the closing tick are dispatched outside the scope, so the cancel cannot cancel its own cleanup. An item whose work was canceled is recorded as canceled and counts as settled, so the run can close. | `SagaCancel_CancelsInFlightWorkInEveryServiceAsync`, `SagaCancel_ItsOwnCleanupIsOutsideTheScopeAsync`, `SagaRun_WithCanceledItems_ClosesAsync` |
| 19 | **Saga deadlines** (`ISagaDeadlineScheduler`, after [whizbang#3412](https://github.com/whizbang-lib/whizbang/issues/3412)) | Deadlines are delayed outbox rows today and cannot be moved or canceled. | Canceling a deadline, or its saga run, cancels a deadline occurrence that already fired and is in flight. | `SagaDeadline_CanceledAfterFiring_DoesNotRunItsReceptorAsync` |
| 20 | **Composites** (`ICompositeEvent`, `InboxDispatchWorker._fanoutCompositeAsync`, `CompositeInboxFanout`) | A composite is wire-only and is expanded into child inbox rows; `FanoutDirective.Skip` completes one with no children. | A composite in a canceled scope is still expanded, so child events are stored as facts (see row 2); each child carries the stamp and is canceled at its own dispatch. | `Composite_ScopeCanceled_ChildrenInheritTheStamp_AndAreCanceledAsync` |
| 21 | **Coalescing** (`CoalesceShipWorker`, superseding) | Folds pending outbox singles into a composite; a coalesced single gets `processed_at` with no status bit. | Members with different stamps are never coalesced together. A canceled single is completed as canceled before coalescing, not folded. | `Coalesce_DoesNotMixScopesAsync`, `Coalesce_SkipsCanceledSinglesAsync` |
| 22 | **Collectives** (`ICollectiveEvent`, `ICollectiveDispatcher`) | Stored as one event with a `__collective__` perspective row. | As row 6: the stored event is folded. | `Collective_EventInCanceledScope_IsAppliedAsync` |
| 23 | **Schedules** (`ScheduleWorker`, `wh_claim_due_schedules`, `_wh_spawn_occurrence`, `ScheduleOccurrencePublishGate`) | An occurrence is spawned into the outbox as an event with no hops; the pre-fire hook runs at drain time and fails open. | Every occurrence is stamped at spawn with its schedule's scope. A canceled occurrence is completed before the pre-fire hook is asked, so the hook cannot revive it. | `Occurrence_IsStampedAtSpawnAsync`, `Occurrence_ScopeCanceled_PreFireHookIsNotAskedAsync` |
| 24 | **Schedule run history** (`wh_schedule_runs`) | Status is 0 Success, 1 Failed, 2 Skipped, 3 TriggeredEarly. A hook cancel is logged as 2 with a note. | A canceled occurrence is recorded with the canceled run status [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) introduces, whether it was canceled in the database, at the drain, at an inbox or while running. One run row per occurrence. | `RunHistory_RecordsCanceled_ForEachPointOfCancelAsync` |
| 25 | **Lifecycle stages** (`LifecycleStage`, `LifecycleCoordinator`) | A discarded row fires no inbox or outbox stage; `PostAllPerspectives` and `PostLifecycle` "must always fire" and do when a perspective applies the event. | The stages of the canceled step do not fire. The terminal stages fire exactly once for the message, and the lifecycle context reports the canceled outcome. Whether receptors registered on perspective and terminal stages are invoked: [OQ2](#oq2). | `Lifecycle_CanceledMessage_FiresTerminalStagesOnce_WithCanceledOutcomeAsync` |
| 26 | **Waiters** (`PerspectiveSyncAwaiter`, `AppendAndWaitEventStoreDecorator`, `IRequestResponseStore.WaitForResponseAsync`) | Wait on perspective work or a response until it arrives or the wait times out. | A waiter on a canceled message is released promptly with a defined answer, never left to time out. The answer is [OQ10](#oq10). | `Waiter_OnACanceledMessage_IsReleasedPromptlyAsync` |
| 27 | **Parked messages** (operating-mode and named-lock parking) | A parked message is held without completing and returned to the inbox later. | Unchanged while parked. Checked when it is fetched again. | `Parked_ScopeCanceled_IsCanceledWhenReturnedAsync` |
| 28 | **Multi-stream commands** (`MultiStreamCommandWorker`) | Claims and runs per-stream command work from its own tables. | Each per-stream unit carries the command's stamp and is checked before it runs; a canceled unit is settled as canceled. | `MultiStreamCommand_ScopeCanceled_RemainingStreamsAreCanceledAsync` |
| 29 | **Subscription backfill** (`SubscriptionBackfillWorker`) | Requests history windows, delivered as `StateOnly` composites: state is built, receptors do not fire. | Unchanged: history is state. A stamp on a historical event causes no check, because no receptor runs. | `Backfill_OfEventsInACanceledScope_BuildsStateAsync` |
| 30 | **Audit ledger and audit rebuild** (`EventAudited`, `AuditLedgerRebuild`) | Audit records are emitted from stored events and can be rebuilt from them. | Audit records are dispatched outside every scope, so a cancel cannot remove the audit trail of the work it stopped. A cancel itself is audited (who, when, which scope, reason). | `Audit_RecordsAreOutsideTheScopeAsync`, `Cancel_IsAuditedAsync` |
| 31 | **Metrics** (`whizbang.transport.inbox.messages_*`, `whizbang.transport.outbox.messages_*`) | Counters for processed, discarded, failed, published. | New counters `whizbang.transport.inbox.messages_canceled`, `whizbang.transport.outbox.messages_canceled`, `whizbang.cancellation.scopes_canceled`, `whizbang.cancellation.receptors_canceled`, and a gauge `whizbang.cancellation.cached_scopes`. A canceled message is not counted as failed or published. | `Metrics_CanceledIsCountedOnce_AndNotAsFailedOrPublishedAsync` |
| 32 | **Ledgers** (`wh_receptor_handled`, `wh_lifecycle_completions`, `wh_perspective_applied`, `wh_message_deduplication`) | Record handled, completed, applied and seen. | `wh_receptor_handled` and `wh_lifecycle_completions` record the canceled outcome; `wh_perspective_applied` records applies as usual; the dedup row is kept. | `Ledgers_RecordTheCanceledOutcomeAsync` |
| 33 | **Archival, body offload, data protection, purge** (`BodyClaimRehydrator`, envelope rewriters, `PostgresStreamPurger`, `PostgresBookCloser`) | Rewrite, move or remove stored messages; none dispatches. | Unchanged. The stamp is preserved by every rewriter, so it is still enforceable after a restore. | `Rewriters_PreserveTheStampAsync` |

## Where the long-running check runs {#long-running-check}

D7 requires that only messages carrying a long-running scope pay for the database check, that it is folded into a
statement that already reads the row, and that nothing is added to the claim.

The source makes this possible because **claiming and fetching are already separate statements**. `claim_work`
returns stream ids only. The rows are read afterward by two functions:

| Side | Statement that already reads the row | Called by |
|---|---|---|
| Outbox | `fetch_outbox_batch_in_stream_order(p_stream_ids, p_instance_id, p_max_per_stream, p_max_bytes)` | `OutboxDrainWorker`, through `IWorkCoordinator.FetchOutboxBatchAsync` |
| Inbox | `fetch_inbox_batch_with_derivation_scheme` | `InboxDrainWorker`, which feeds `InboxDispatchWorker` |

Both return the row with its `metadata`. The check is one more returned column on each, computed only for rows that
carry a long-running stamp:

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

- **Unscoped and standard-scoped rows** take the first arm. They pay one null test on a value already in the row and
  no index probe.
- **Nothing is added to `claim_work`**, `claim_orphaned_outbox` or `claim_orphaned_inbox`, and no write is added
  anywhere on the path.
- **No extra round trip:** the answer returns with the row and reaches the lookup as `FetchedCancellationAnswer`.
- Where the marker `long_running_scope_keys` lives (a nullable column written when the row is stored, or an
  expression over `metadata`) is [OQ6](#oq6).
- The local dispatch path fetches no row. There a message with a long-running stamp costs one read of
  `wh_cancellations` by primary key. A message with no long-running stamp does not make that read.

**A receptor already running under a long-running scope** has its token canceled by the shared running registry,
which holds the stamps of invocations in progress (bounded by the instance's concurrency, not by the scope's
lifetime, so it is not "held in memory for days"). The notification reaches it as for a standard scope: the signal
arrives, the instance reads the new records, and the registry cancels matching tokens without adding the scope to
any set. What backs the notification up when it is missed is [OQ7](#oq7).

## Security

D4: a scope may be canceled by **the tenant that owns it, or by the system**. The check is the same for both kinds
and runs in two places.

**At the call.** `CancelAsync` compares the caller's security scope with the ref: the caller's tenant equals
`OwnerTenantId`, or the caller is running as the system (`AsSystem()`). Otherwise it returns `NotAuthorized` and
writes nothing.

**On receipt of a cross-service notice.** The receiving service does not trust that the sender checked. It
establishes the security context of the notice as it does for any message (`MessageHopSecurityExtractor` over the
hop scope) and applies the same rule: the sender's tenant equals the notice's `OwnerTenantId`, or the sender is the
system. A notice that fails is rejected: no record is written, the notice is settled without a retry, and the rejection
is logged and counted with the scope id and both tenants.

**By construction, at every lookup.** Every lookup compares `MatchKey`, which is derived from the scope id **and**
the owner tenant, on both the record and the stamp. So a canceler who knows a scope id but is in another tenant can
only ever write a record keyed for its own tenant, which matches no message of the real scope, and cannot block the
real owner's cancel because the rows differ. A stamp's owner is set when the scope is opened and is not changed by a
receptor that later dispatches as the system or for another tenant, so the scope's reach across tenants (D4) does not
change who owns it.

How a receiving service recognizes "the system" is not settled by the source: a hop carries the scope and
allow-listed claims but not the security context type, so after `AsSystem()` the receiver sees a system user id and
cannot verify it. This is [OQ5](#oq5).

A cancel is audited in every service that records it: who, when, the scope, the reason and whether the system
issued it.

## Cost

| Message | Cost added |
|---|---|
| **No scope** | One null check per enforcement point. No allocation, no lookup, no SQL, no extra bytes on the envelope. |
| **Standard scope** | The stamp on the envelope (an id, a tenant id, an instant and a kind per enclosing scope). One in-memory lookup per enforcement point. No SQL. Pays nothing for the long-running kind. |
| **Long-running scope** | The stamp. One index probe inside the fetch that already reads the row. One primary-key read on a local dispatch. |

- **The claim is untouched.** No SQL is added to `claim_work` or the orphan claims for any message, and no write is
  added to the claim, fetch or completion path. The canceled outcome rides the completion flushers that exist.
- **Opening a scope** is an in-memory operation. A scope that is never canceled writes nothing.
- **A cancel** costs one insert, one signal and one outbox row in the issuing service, and one insert and one signal
  in each receiving service.
- **The cached set** holds one entry per **canceled, unexpired, standard** scope: scopes that are open and not
  canceled take no memory. Its size is bounded by the lifetimes: at most (standard scopes canceled per hour) x
  (their lifetime in hours) entries, each a key and an expiry. An entry is dropped when its scope expires. The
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
- **Not permanent.** Past the scope's lifetime nothing is canceled.
- **Not a delete.** A canceled message is recorded as canceled. It stays visible to ledgers, run history, metrics
  and lifecycle stages.
- **Not a filter on correlation.** Messages that share a correlation id but not a scope are untouched.

## First consumers

| Consumer | Today | With this |
|---|---|---|
| **Schedule cancel** | Stops future fires. [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) adds: undelivered occurrences are canceled in the database, in the same transaction, and recorded in the run history as canceled. | `IScheduleManager.CancelAsync` and `CancelByKeyAsync` also cancel the schedule's scope: an occurrence in flight on the broker, waiting in another service's inbox, or running in a receptor is canceled, and the work it dispatched with it. |
| **Saga cancel** | `CancelSagaCommand` stops new work and publishes the rollback. | Also cancels the saga run's scope, so work in flight on the saga's behalf stops in every service. |
| **Saga deadlines** ([whizbang#3412](https://github.com/whizbang-lib/whizbang/issues/3412)) | After #3412 a deadline is a keyed one-shot schedule that can be moved or canceled before it fires. | `CancelDeadlineAsync`, and canceling the saga run, also cancel a deadline occurrence that already fired. |

## Implementation plan {#implementation-plan}

Each phase is red/green test first and ships green on its own. No phase changes behavior for a message with no
stamp.

| Phase | Delivers | Tests it needs |
|---|---|---|
| **0. Prerequisites** | [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) and [whizbang#3412](https://github.com/whizbang-lib/whizbang/issues/3412) merged. Every receptor invocation path passes a token. The cancellation path catalog and its guard. | A test per invocation path that the receptor receives a cancelable token. The guard: a worker registration or a completion call site missing from the catalog fails the build. |
| **1. Model and stamp** | `CancellationScopeRef`, the stamp on `EnvelopeMetadata`, ambient inheritance, `ICancellationScopes.Open`, `WithoutCancellationScope`, `CancellationOptions`. No enforcement. | Stamp round trip through outbox, transport and inbox on every transport. Inheritance for send, publish, local invoke, cascade, scheduled dispatch, composite children. `Open` rejects a missing or non-positive lifetime. `WithoutCancellationScope` removes the stamp for that dispatch only. Options validation. |
| **2. The canceled outcome** | `MessageProcessingStatus.Canceled`, the inbox and outbox completion SQL (new migration), ledgers, metrics, run history. Driven by a test-only lookup. | Rows 9 to 12, 16, 24, 25, 31, 32 of [the table](#every-path), with the lookup faked. |
| **3. Record, fan-out and the memory lookup** | `wh_cancellations`, `CancelAsync` in one service, `ScopeCanceledSignal`, the poll, the startup load, `MemoryCanceledScopeLookup`, the running registry, the four enforcement points. | The shared behavioral suite, kind `Standard`, single service, two instances: an instance that did not issue the cancel learns of it by notification; with the notification transport disabled, by the poll within `PollInterval` on a fake clock; an instance started after the cancel never processes a canceled message. Lifetime rule (expired scope is not checked; cancel after expiry returns `Expired`; record removed after the margin). Lookup-specific: the set drops an entry at expiry; the set never contains a long-running record. |
| **4. Cross-service and security** | `CancelScopeNotice` on the system broadcast path, receipt, the authority check. | Two services, two instances each: a cancel in A cancels work in B's outbox, B's inbox and a receptor running in B. Notice redelivery is idempotent. A service that was down when the cancel was issued enforces it on return. Same tenant allowed; other tenant rejected at the call and on receipt; system allowed; a record keyed for the wrong owner cancels nothing and does not block the owner's cancel. |
| **5. The long-running lookup** | `DatabaseCanceledScopeLookup`, the fetch column on both fetch functions (new migration), the read on local dispatch. | The **same** behavioral suite as phases 3 and 4, now also run with kind `LongRunning`. Lookup-specific: an `EXPLAIN` test that the fetch plans no probe of `wh_cancellations` for rows with no long-running stamp; the claim functions are byte-identical before and after; a query-count test that a fetch of long-running rows makes no extra round trip; a memory test that a long-running cancel adds nothing to the set. |
| **6. Every path** | The remaining rows of [the table](#every-path): rebuild and rewind, reconciliation, repair, redrive, composites, coalescing, collectives, waiters, parking, multi-stream commands, backfill, audit, rewriters. | One locking test per row, each parameterized by kind, on both Postgres drivers. |
| **7. First consumers** | Schedules, sagas and saga deadlines open and cancel their scopes. | Rows 18, 19, 23, 24. An end-to-end test per consumer across two services. |

### Test plan for the two kinds {#test-plan}

D8 applies to the tests. There is **one behavioral suite**, written against the public API and the observable
outcomes (what was published, which receptors ran, which tokens were canceled, what each ledger recorded). Every test
in it takes the kind as a parameter and runs once with `Standard` and once with `LongRunning`:

```csharp{title="One behavioral test, both kinds" description="The shared suite is parameterized by kind; a test cannot be written for one kind only." category="Design" difficulty="INTERMEDIATE" tags=["Cancellation","Testing"] framework="NET10"}
[Test]
[Arguments(CancellationScopeKind.Standard)]
[Arguments(CancellationScopeKind.LongRunning)]
public async Task InboxDispatch_ScopeCanceled_RunsNoReceptor_CompletesCanceledAsync(CancellationScopeKind kind) {
  using var scope = _scopes.Open(TimeSpan.FromMinutes(10), kind);
  await _dispatcher.SendAsync(new ImportFile("a.csv"));

  await _scopes.CancelAsync(scope.Ref);
  await _harness.WaitForInboxCompletionAsync();

  await Assert.That(_receptor.Invocations).IsEqualTo(0);
  await Assert.That(_harness.InboxOutcome).IsEqualTo(MessageProcessingStatus.Stored | MessageProcessingStatus.Canceled);
}
```

Only `ICanceledScopeLookup` has kind-specific tests, listed in phases 3 and 5. A guard test asserts that every test
in the behavioral suite carries both arguments, so a behavior cannot be locked for one kind alone. Tests wait on the
exact completion signal and drive time through `TimeProvider`; none sleeps.

## Open questions {#open-questions}

These are not decided by the issue. Each lists options; none is chosen here. They are to be raised as `question`
issues before the phase that needs them.

### OQ1. An event row in a canceled scope at the outbox drain {#oq1}

An event is already in the sender's event store when the drain sees its outbox row. Needed before phase 3.

- **(a) Publish it as a fact.** Only non-event rows are withheld. Receivers store and project the event and cancel
  its receptors at their inbox. Integrity sees no gap. Cost: a canceled scope's events still cross the broker.
- **(b) Withhold it.** The row completes as canceled and is not published. The sender must mark the event so the
  integrity audit excludes it and a redelivery request does not resend it through `RedeliveryPump`, which bypasses
  the outbox. Consumers' perspectives then differ from the sender's for that event, by design.
- **(c) Withhold only schedule occurrences** (which are events with no consumers' state behind them, and which
  [whizbang#3410](https://github.com/whizbang-lib/whizbang/issues/3410) already cancels unpublished) and publish
  every other event as in (a).

### OQ2. Stage receptors for an event in a canceled scope {#oq2}

Perspectives fold a stored event whatever the scope's state, and the terminal stages fire. Needed before phase 2.

- **(a) No stage receptor runs.** Every receptor invocation is an enforcement point, including `PrePerspective`,
  `PostPerspective`, `PostAllPerspectives` and `PostLifecycle`. The canceled outcome is visible through ledgers and
  metrics only.
- **(b) Only terminal-stage receptors run**, with the canceled outcome on their lifecycle context, so application
  code can observe a cancel.
- **(c) All perspective and terminal stage receptors run**, as they do today for a row completed without
  processing, with the outcome on the context.

### OQ3. Nested scopes {#oq3}

A schedule occurrence is inside its schedule; a saga deadline is inside its saga run; a caller may open a scope
inside a receptor that is already in one. Canceling the outer must cancel the inner's work. Needed before phase 1.

- **(a) A chain on the envelope:** the stamp list holds every enclosing scope, innermost first, with a maximum depth.
  A message is canceled when any of them is. Cost: stamp size and one lookup per level.
- **(b) One stamp, parent recorded at open:** the envelope carries the innermost scope only; canceling a scope also
  writes records for its descendants. Requires knowing the descendants, so opening must be recorded ([OQ4](#oq4)).
- **(c) No general nesting:** an inner `Open` replaces the ambient scope; the framework scopes that need it
  (occurrence in schedule, deadline in saga run) carry exactly two stamps as a special case.

### OQ4. Does opening a scope write a row, and can a bare id cancel? {#oq4}

As proposed, opening writes nothing and a canceler presents a `CancellationScopeRef`. Needed before phase 1.

- **(a) No row at open; cancel by ref** (as sketched). Opening is free. A canceler must hold the ref.
- **(b) A row at open in the opener's database; cancel by id.** `CancelAsync(Guid)` works anywhere, the lifetime and
  owner are verified against the row, and descendants can be recorded. Cost: one write per scope opened, and a cancel
  from another service has to be routed to the service that holds the row.
- **(c) Both:** no row for framework scopes (their own rows already hold the facts), a row for caller-opened scopes.

### OQ5. Recognizing the system on receipt {#oq5}

A hop does not carry the security context type. Needed before phase 4.

- **(a) Carry the authority on the notice**, as a schedule occurrence carries `authorityPrincipalId` and
  `authorityClaims`, and verify it on receipt.
- **(b) A per-service authorizer**, modeled on `IOperatingModeChangeAuthorizer` ("asked by every receiving service"),
  with a default that allows the owner tenant and control-plane senders.
- **(c) Trust the transport boundary** for the notice, as `IControlPlaneMessage` types with no extractable scope are
  trusted today.

### OQ6. The SQL marker for a long-running stamp {#oq6}

Needed before phase 5.

- **(a) A nullable column** on `wh_outbox` and `wh_inbox` (`long_running_scope_keys UUID[]`), written when the row is
  stored. Cheapest at fetch; adds a column to two hot tables and to both store functions.
- **(b) An expression over `metadata`**, as `_wh_emit_received_events` already reads `metadata ->> 'ett'`. No schema change;
  every fetched row pays a JSON key lookup, including unscoped ones, which D7 may rule out.
- **(c) A status bit** marking "carries a long-running stamp", with the keys read from `metadata` only when the bit
  is set.

### OQ7. The backstop for a receptor running under a long-running scope {#oq7}

The notification is the fast path. The source offers three things to back it up. Needed before phase 5.

- **(a) The shared poll.** The `seq` poll already returns every new record of both kinds and feeds the running
  registry. No extra query. Leaves one window: a record the poll consumed between a row's fetch and the registration
  of its receptor is not seen by that receptor.
- **(b) A poll by running keys** at its own configurable interval: the instance asks for the keys of the
  long-running invocations it is running now. Closes the window; one query per interval, only while such an
  invocation is running.
- **(c) Fold it into the lease renewal.** `wh_renew_held_leases` already touches the rows of running inbox work. No
  extra round trip, but the cadence is the lease's (minutes), and work with no lease (a local dispatch) is not
  covered.

### OQ8. The broker path of the notice {#oq8}

- **(a) The existing system broadcast inbox** (`inbox.whizbang`), as sketched. No new entity; a cancel queues behind
  other system traffic.
- **(b) A dedicated control topic** with one subscription per service, the shape `OperatingModeControlTopic` has.
  Isolated from bulk traffic; one more broker entity per service.

### OQ9. A maximum lifetime for a standard scope {#oq9}

- **(a) None.** The developer's choice of kind is trusted; the gauge shows the set's size.
- **(b) A configurable maximum** (`MaxStandardLifetime`), above which `Open` throws and names `LongRunning`.
- **(c) A configurable threshold that warns** in the log and by metric, and does not throw.

### OQ10. What a waiting caller receives {#oq10}

A caller may be awaiting a local invoke, a request/response answer or a perspective wait for a message that is
canceled. Needed before phase 3.

- **(a) `OperationCanceledException`**, as an ordinary canceled token gives.
- **(b) A dedicated `ScopeCanceledException : OperationCanceledException`** carrying the scope ref, so callers can
  tell a scope cancel from their own token.
- **(c) A result value** on the receipt (`DeliveryReceipt` gains a canceled state) for the paths that return one,
  and (a) or (b) for those that return a response.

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
- [Gravity](../contributors/gravity.md): why the token a receptor already has is the whole receptor-side API

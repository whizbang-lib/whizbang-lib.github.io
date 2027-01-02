---
title: Perspective Worker
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Workers
order: 1
description: >-
  Background worker for materializing perspectives - channel-fed processing,
  NOTIFY-driven wake, event deduplication, completion strategies, and
  lease-based coordination
tags: >-
  perspective-worker, cursors, background-worker, lease-based-coordination,
  deduplication, error-tracking
codeReferences:
  - src/Whizbang.Core/Workers/PerspectiveWorker.cs
  - src/Whizbang.Core/Workers/PerspectiveStreamAffinityOptions.cs
  - src/Whizbang.Core/Perspectives/CollectiveRouting.cs
  - src/Whizbang.Core/Perspectives/FanOutCollectiveEvent.cs
  - src/Whizbang.Core/Observability/CompositeMetrics.cs
  - src/Whizbang.Core/Workers/ClaimWorker.cs
  - src/Whizbang.Core/Workers/ProcessedEventCache.cs
  - src/Whizbang.Core/Workers/RecentlyProcessedEventCache.cs
  - src/Whizbang.Core/Workers/IProcessedEventCacheObserver.cs
  - src/Whizbang.Core/Workers/IPerspectiveCompletionStrategy.cs
  - src/Whizbang.Core/Workers/PerspectiveCompletionFlushWorker.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Data.Postgres/Migrations/009_CreatePerspectiveEventsTable.sql
  - src/Whizbang.Data.Postgres/Migrations/042_FetchPendingPerspectiveEvents.sql
  - src/Whizbang.Data.Postgres/Migrations/037_CompletePerspectiveEvents.sql
  - src/Whizbang.Data.Postgres/Migrations/005_CreateCompletePerspectiveCheckpointFunction.sql
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerCollectiveSinkTests.FanOut.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathDrainTests.FanOut.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerChannelModeTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDedupTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ProcessedEventCacheTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/RecentlyProcessedEventCacheTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ProcessedEventCacheCoverageTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerStrategyTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/PerspectiveCompletionStrategyTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerSecurityContextTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDrainModeTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/PerspectiveWorkerParallelismTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerAffinityHoldWatchdogTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerInjectedClockTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/DrainRowsOutsideCooldownTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Diagnostics/MessageParseCountFlowTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathChannelTests.RewindFailure.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathDrainTests.UnreadableRows.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerNoPerspectivesParkTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerCoverageTests.cs
lastMaintainedCommit: '01f07906'
---

# Perspective Worker

The **PerspectiveWorker** is a background service (`BackgroundService`) that materializes perspectives: it consumes claimed perspective work from in-process channels, fetches pending events per stream, invokes perspective runners, deduplicates re-delivered events, and reports completions back to the database.

:::updated
Earlier versions described a poll-driven "4-phase checkpoint system" (`auto_create_perspective_checkpoints` trigger, `wh_perspective_mappings` fuzzy matching, `claim_perspective_checkpoint_work`). That architecture has been replaced. As shipped, work claiming is done by the dedicated **ClaimWorker** (`claim_work` SQL function), per-event work rows live in **`wh_perspective_events`**, cursors live in **`wh_perspective_cursors`** (renamed from `wh_perspective_checkpoints` in migration 033), and the PerspectiveWorker consumes **channels** instead of polling SQL directly. This page documents the shipped architecture.
:::

## Overview

### What the Perspective Worker Does

1. **Consumes** perspective work channels fed by `ClaimWorker` (drain stream ids via `IPerspectiveDrainChannel`, legacy `PerspectiveWork` items via `IPerspectiveChannelWriter`)
2. **Batches** drain signals with a sliding window so bursts for the same stream coalesce into one apply pass
3. **Fetches** pending events per stream (`claim_and_fetch_pending_perspective_events` / `fetch_pending_perspective_events`)
4. **Resolves** the appropriate `IPerspectiveRunner` for each (stream, perspective) pair and applies events
5. **Deduplicates** events that SQL re-delivers during the batched-completion window (see [Event Deduplication](#event-deduplication))
6. **Reports** completions and failures through batched flush channels
7. **Fires** lifecycle stages (`PostAllPerspectives`, `PostLifecycle`) once per batch

**Key Insight**: The PerspectiveWorker is the runtime engine that turns compile-time perspective discovery (source generators) into a running system. Database claiming and leasing are handled upstream by `ClaimWorker`; the PerspectiveWorker's loop is wake-on-signal, not poll-per-interval.

---

## The Perspective Work Pipeline

```mermaid{caption="Perspective work pipeline — events land in wh_perspective_events and NOTIFY the ClaimWorker, which leases rows and pushes stream ids to the drain channel; the PerspectiveWorker sliding-window batches, fetches pending events, dedups, and applies them, then the flush worker completes rows and advances cursors."}
sequenceDiagram
    participant ES as Event Store
    participant PE as wh_perspective_events
    participant CW as ClaimWorker
    participant CH as Channels
    participant PW as PerspectiveWorker
    participant PR as IPerspectiveRunner
    participant FL as PerspectiveCompletionFlushWorker

    Note over ES,PE: 1. Event arrival
    ES->>PE: store_perspective_events() — one row per<br/>(stream_id, perspective_name, event_id)
    PE-->>CW: NOTIFY (perspective signal)

    Note over CW,CH: 2. Claim & distribute
    CW->>PE: claim_work() — lease rows<br/>(instance_id, lease_expiry)
    CW->>CH: stream ids → IPerspectiveDrainChannel

    Note over PW,PR: 3. Drain & apply
    CH-->>PW: WaitToReadAsync (wake)
    PW->>PW: Sliding-window batch drain signals
    PW->>PE: claim_and_fetch_pending_perspective_events(stream_id)
    PW->>PW: ProcessedEventCache filter (dedup)
    PW->>PR: Apply events since cursor
    PR-->>PW: completions / failures

    Note over PW,FL: 4. Complete
    PW->>FL: EnqueueEventWorkIdAsync / EnqueueCursorAsync
    FL->>PE: CompletePerspectiveAsync →<br/>complete_perspective_events (delete rows)
    FL->>FL: advance wh_perspective_cursors<br/>+ cleanup_completed_streams
```

**Stages**:

1. **Event arrival** — when events are persisted, `store_perspective_events` (migration 022) inserts one ephemeral work row per (stream, perspective, event) into `wh_perspective_events` (migration 009), and a NOTIFY signal wakes the claim loop
2. **Claim & distribute** — `ClaimWorker` calls the `claim_work` SQL function (migration 029), which leases work rows (`instance_id`, `lease_expiry`) and returns drain stream ids; ClaimWorker writes them to the drain channel
3. **Drain & apply** — PerspectiveWorker consumer loops read the channels, fetch pending events per stream in event-id order, filter duplicates, and invoke runners
4. **Complete** — completions flow through `PerspectiveCompletionFlushWorker`, which calls `IWorkCoordinator.CompletePerspectiveAsync`: processed `wh_perspective_events` rows are deleted (`complete_perspective_events`, migration 037 — or kept with a marker in [debug mode](#configuration)), cursors advance in `wh_perspective_cursors`, and fully-drained streams are evicted from `wh_active_streams`

**Cursor tracking**: `wh_perspective_cursors` records `(stream_id, perspective_name) → last_event_id, status, error`. Status is a flags value of `PerspectiveProcessingStatus` (`None=0`, `Processing=1`, `Completed=2`, `Failed=4`, `CatchingUp=8`, `RewindRequired=32` — set by SQL when a late-arriving event is detected). `complete_perspective_cursor_work` (migration 005) marks **only explicitly-listed event ids** as processed, so concurrent late-arriving events are never swallowed by range-based cursor advancement. The cursor advances only across contiguously processed events: if an earlier event of the pair is still unprocessed, the cursor stays at the last event before that gap, however many later events are done, and a pair with nothing processed keeps its cursor (`PerspectiveCursorAdvanceTests`).

---

## Wake Semantics: NOTIFY + Safety-Net Polling {#wake-semantics-notify--safety-net-polling}

The consumer loop blocks on four wake sources simultaneously: the work channel, the drain channel, the perspective NOTIFY signal, and an idle timeout.

```csharp{title="Wake Semantics" description="Channel consumer loop wake sources" category="Implementation" difficulty="ADVANCED" tags=["Operations", "Workers", "Wake", "NOTIFY"] unverified="verified by PerspectiveWorkerChannelModeTests, which is outside the current coverage map"}
// When the NOTIFY listener is wired, use the relaxed cadence
// (safety-net only); otherwise fall back to the legacy tight cadence so a
// NOTIFY outage doesn't introduce latency.
var pollMs = !_perspectiveNotificationListener.IsConfigured
  ? _options.PollingIntervalMilliseconds
  : Math.Max(_options.PollingIntervalMilliseconds, _options.NotifyHealthyPollingIntervalMilliseconds);
// On the worker's injected clock, so the TimeProvider decides when the next idle poll comes round.
var idleTimeout = Task.Delay(TimeSpan.FromMilliseconds(pollMs), _timeProvider, stoppingToken);

await Task.WhenAny(workWait, drainWait, idleTimeout, perspectiveSignal);
```

- With the multiplexed NOTIFY listener wired, every `wh_perspective_events` insert fires a `WorkSignalCategory.Perspective` signal — the worker wakes immediately on new work
- The idle timeout is a **safety net** for missed signals (`NotifyHealthyPollingIntervalMilliseconds`, default **1000 ms**); without a listener the loop runs at `PollingIntervalMilliseconds` (default **1000 ms**)
- `ClaimWorker` has its own independent cadence: 250 ms tight polling, relaxed to **5000 ms** (`ClaimWorkerOptions.NotifyHealthyPollingIntervalMilliseconds`, v0.684 default) while NOTIFY is verified healthy

### The Worker's Clock {#worker-clock}

{verified: PerspectiveWorkerInjectedClockTests.IdlePoll_WaitsOnTheInjectedClock_PollsAgainOnlyWhenThePollIntervalElapsesAsync, PerspectiveWorkerInjectedClockTests.BlockingRewindScan_RereadsOnTheInjectedClock_AndReportsTheWaitItMeasuredAsync, PerspectiveWorkerInjectedClockTests.LockKeepalive_WaitsOnTheInjectedClock_RenewsOnlyWhenTheIntervalElapsesAsync, PerspectiveWorkerInjectedClockTests.AffinityGateSweep_AgesGatesOnTheInjectedClockAsync, PerspectiveWorkerInjectedClockTests.CompletionBookkeeping_StampsSentAndStaleChecksWithTheInjectedClockAsync}

The worker takes a `TimeProvider` and runs its waits and timestamps on it, not on the machine's clock:

- the safety-net idle poll above
- the [blocking startup rewind scan](../../fundamentals/perspectives/rewind.md)'s re-poll, and the scan duration it logs
- the stream lock keepalive (`KeepAliveInterval`)
- the activity timestamps the intra-pod [affinity gates](#lease-based-coordination) are aged by, and the idle-gate sweep that compares them
- the time a completion is marked sent, and the check that resets a sent completion that was never acknowledged

A host or test that registers its own `TimeProvider` (for example a `FakeTimeProvider`) decides when the worker polls again, renews a lock, sweeps an idle gate or ages a sent completion, so a test advances the clock instead of waiting. With no provider registered, `TimeProvider.System` is used and the behavior is the machine's clock, as before.

### Sliding-Window Drain Batching

After the first drain signal arrives, the worker waits up to `DrainBatcher.SlidingWindow` (default **300 ms**, resetting on each new arrival) for more stream ids, bounded by `MaxWait` (default **3 s**) and `MaxSize` (default **1000**). Bursts of events for the same stream — e.g. a bulk import writing dozens of events milliseconds apart — coalesce into **one** apply cycle with events fetched in monotonic order. The work channel is *not* batched this way; its dedup semantics depend on per-cycle processing.

### A Second Session Skips Applied Rows {#cooled-rows-are-not-parsed}

{verified: MessageParseCountFlowTests.LocalPublish_ASecondDrainSession_ParsesNothingForRowsInCooldownAsync, DrainRowsOutsideCooldownTests.RowsInTheCache_AreNotParsed_AndTheRestAreAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_AllEventsCooled_SkipsApplyButSignalsLifecycleCompletionAsync}

`ClaimWorker` re-sends every stream it still holds a lease on, on every poll, by design (an earlier filter of streams
already in flight once left streams stuck for good), and the worker runs several drain consumers. So a second drain
session can fetch a stream while the first is still applying it, or before the completion flush has deleted the rows
it applied. The stream-affinity gate and the cooldown cache already keep those rows from being applied twice.

The session also skips them **before parsing**: a fetched row whose work id is in the cooldown cache is not
deserialized, so it costs no payload, metadata or scope parse. Only the rows still to apply are parsed. A perspective
whose own row is cooled still sees it as cooled, so an event one perspective applied and another has not is parsed
once, from the second perspective's row. A skipped row's perspective completion is still signaled to the lifecycle
coordinator, from the row's event id and perspective name, so the PostAllPerspectives gate counts it as it did. When
every fetched row is cooled, the session ends without parsing anything. Claiming and leasing are unchanged.

---

### Cooldown Cache Capacity {#cooldown-cache-capacity}

The cooldown cache holds each applied work id for `TtlMinutes` (default 5) and at most `MaxEntries` ids (default
100,000), both under `Whizbang:Workers:RecentlyProcessedEventCache`. An insert that takes it past the cap raises
`RecentlyProcessedEventCache.OnCapacityExceeded` with the resident count, then evicts the oldest tenth. Those entries
are still inside their TTL, so a row they covered can be fetched and parsed again before its completion is flushed.
A steady stream of raises means `MaxEntries` is too small for the drain; occasional ones during a burst are expected.
Below the cap the event costs nothing.

```csharp{title="Watch the cooldown cache cap" description="Log when the cooldown cache goes over MaxEntries" category="Operations" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "Perspectives"] tests=["RecentlyProcessedEventCacheTests.MarkProcessed_OverCap_RaisesOnCapacityExceededWithResidentCountAsync", "ProcessedEventCacheCoverageTests.MarkProcessed_OverflowEvictedWhileInsertWaitsForLock_EvictsNothingAsync"]}
var cache = app.Services.GetRequiredService<RecentlyProcessedEventCache>();
cache.OnCapacityExceeded += resident =>
  logger.LogWarning("Cooldown cache over its cap ({Resident} entries); consider raising MaxEntries", resident);
```

A handler runs on the inserting drain thread: keep it short, and do not throw from it, because the exception
surfaces from that insert.

## Startup Sequence

At the top of `ExecuteAsync` the worker:

1. **Subscribes** to the perspective NOTIFY signal (if a listener is wired)
2. **Initializes the perspective registry** — builds the event-type → perspective-names map from `IPerspectiveRunnerRegistry` (used to register complete WhenAll expectations so `PostAllPerspectives` fires once after ALL perspectives complete)
3. **Starts the [lifecycle replay](#lifecycle-replay)** beside the steps below, which do not wait for it
4. **Scans and repairs interrupted rewinds**
5. **Spawns** `MaxConcurrentDrainConsumers` (default 4) parallel channel-consumer loops

Steps 3 and 4 run only on a host that has a perspective registry. A host with none skips them and waits idle before
step 5; see [a service with no perspectives](#no-perspective-registry).

The channel dependencies (`IPerspectiveChannelWriter`, `IPerspectiveCompletionChannel`, `IFailureChannel`) are **required at runtime** — they are wired automatically by `AddWhizbang()` (which invokes `AddWhizbangWorkers()`). If they are missing, `ExecuteAsync` throws `InvalidOperationException`; the worker has no polling path of its own, because `ClaimWorker` claims perspective work and hands it over on these channels.

Database readiness is handled by registration: the perspective worker, `ClaimWorker` and the flush workers are [registered with their start point](../startup/startup-status#add-whizbang-worker), Accept commands, so the host starts none of them before the instance's row says it is eligible for work, and perspective work only starts flowing after migrations complete.

### Lifecycle Replay {#lifecycle-replay}

When an instance stops before an event's `PostAllPerspectives` and `PostLifecycle` stages finish, the event has no
[completion marker](../../fundamentals/lifecycle/lifecycle-coordinator#lifecycle-reconciliation). The next start runs
those stages, oldest event first, for every such event stored in the last 24 hours. There is no limit on how many.

- **It runs beside normal work.** Read models and new events do not wait for it.
- **One instance replays at a time**, through the
  [`lifecycle-replay` duty](../startup/capabilities-and-duties#the-role-catalog). The others wait their turn and skip what
  is finished by then. With no elector, or one that cannot reach the database, an instance replays without the duty.
- **An event that is finished, or being handled by this instance, is skipped.**
- **A stage that fails is logged**, and the event is tried again at each start while it is inside the window.
- **Older unfinished events are not replayed.** They are counted, and a warning says how many there are.

| Setting | Default | What it does |
|---|---|---|
| `Whizbang:Workers:Perspective:LifecycleReplay:Lookback` | 24 hours | How far back an unfinished event is still replayed. Zero turns the replay off. |
| `Whizbang:Workers:Perspective:LifecycleReplay:DutyRetryInterval` | 30 seconds | How long an instance waits before it asks for the duty again. |

The look-back never goes further than completion markers are kept
(`Whizbang:Workers:Maintenance:LifecycleCompletionRetentionDays`, 7 days). Past that, a finished event cannot be told
from an unfinished one, and its stages would run again.

**A new perspective can bring back old events.** An event type with no perspective in a service gets no completion
marker there. If a release adds the first perspective for that type and it catches up on stored events, a later start can
run the last stages of those events that are inside the window. Set the look-back to zero for that release if your
`PostAllPerspectives` or `PostLifecycle` receptors must not run for them.

### A Service With No Perspectives {#no-perspective-registry}
{verified: PerspectiveWorkerNoPerspectivesParkTests.NoRegistry_ParksCleanly_NoCoordinatorCalls_StartupScanCompletesAsync, PerspectiveWorkerCoverageTests.Worker_RegistryNotRegistered_ParksWithoutTakingWorkAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_HostWithNoPerspectiveRegistry_CompletesTheCollectiveRowsItsClaimLeases_WarnedAndCountedAsync}

The core worker pipeline hosts the perspective worker on every service, including one that declares no perspectives
of its own. Such a service has no `IPerspectiveRunnerRegistry` (the generator emits none), and the worker **waits
idle on its drain channel**:

- **No startup repair.** The lifecycle replay and the rewind scan are skipped, and the
  [read-model barrier](../startup/startup-status#add-whizbang-worker) is released at once: there are no read models
  to protect.
- **Nothing while idle.** No drain loop, no poll cadence and no database connection until the claim hands it a
  stream. The perspective NOTIFY handler is attached as on every host (step 1), but nothing runs on a signal until
  the consumer loops start.
- **The same drain once a stream arrives.** The first stream on the drain channel starts the ordinary consumer loops,
  and the drain concludes what the claim leased exactly as it does on any other host.
- **A stop ends it cleanly** while it waits, with no coordinator call and no channel-requirement error.

| Case | Outcome | Verified |
|---|---|---|
| No registry, no work | The read-model barrier completes, the worker is still running, and a stop ends it without one coordinator call | {verified: PerspectiveWorkerNoPerspectivesParkTests.NoRegistry_ParksCleanly_NoCoordinatorCalls_StartupScanCompletesAsync} |
| No registry, work queued before start | Nothing is taken from the channel until a stop; the barrier still completes | {verified: PerspectiveWorkerCoverageTests.Worker_RegistryNotRegistered_ParksWithoutTakingWorkAsync} |
| No registry, the claim hands it a stream of `__collective__` rows | The drain runs: every row is completed, warned once per type and counted (see [unhandled collective events](#unhandled-collective-events)) | {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_HostWithNoPerspectiveRegistry_CompletesTheCollectiveRowsItsClaimLeases_WarnedAndCountedAsync} |

**Why it waits instead of ending.** The worker used to end at this point. That was right only if a service with no
perspectives never had perspective work, and it does: a service stores the
[collective events](../../fundamentals/messaging/collective-events#persistence-routing-and-dispatch) of every
namespace it subscribes to, the store routes each one to the `__collective__` sink, and the claim leases those rows
and hands their streams to the drain channel like any other. With the worker ended, nothing read that channel, so
the rows were leased in batches, re-offered, released and leased again indefinitely, with nothing in the log, and the
completion described under [unhandled collective events](#unhandled-collective-events) never ran on that service.
The drain is the one place that concludes such a row, so it has to be reachable on every host that can be handed one.

**What is kept.** The reason the worker idled on these services in the first place still holds: a service with no
perspectives pays nothing for the perspective worker until there is work. Waiting on the channel is a pending read,
not a loop, so an idle service runs no query and holds no connection, exactly as before. Only the arrival of a
stream, which means the claim already leased rows here, starts any work.

**Why startup repair stays skipped.** Orphaned lifecycles and interrupted rewinds belong to perspectives, and this
host has none. The drain needs neither to conclude a row nothing here applies.

### Immediate Poll {#immediate-poll}

External callers can wake the worker without waiting for a signal or timeout:

```csharp{title="Immediate Poll" description="RequestImmediatePoll wakes the worker without waiting for the polling interval" category="Implementation" difficulty="BEGINNER" tags=["Operations", "Workers", "Immediate", "Poll"]}
/// Signals the worker to wake immediately and poll for new perspective events,
/// instead of waiting for the next scheduled polling interval.
/// Safe to call from any thread; redundant calls are harmless.
public void RequestImmediatePoll();
```

The worker also subscribes to `IWorkChannelWriter.OnNewPerspectiveWorkAvailable`, which calls `RequestImmediatePoll` whenever new perspective work is enqueued.

---

## Security Context {#security-context}

The PerspectiveWorker establishes security context before invoking lifecycle receptors and perspective processing, ensuring that `IMessageContext.UserId` and `IScopeContext` are available. This follows the same pattern as `ReceptorInvoker` for consistency across the system.

### How Security Context is Established

Before each perspective event is processed, `_establishSecurityContextAsync` runs:

```csharp{title="How Security Context is Established" description="PerspectiveWorker._establishSecurityContextAsync" category="Implementation" difficulty="ADVANCED" tags=["Operations", "Workers", "Security", "Context"] unverified="verified by PerspectiveWorkerSecurityContextTests, which is outside the current coverage map"}
private static async ValueTask _establishSecurityContextAsync(
    IMessageEnvelope envelope,
    IServiceProvider scopedProvider,
    CancellationToken cancellationToken) {

  IScopeContext? securityContext = null;

  // Establish security context from envelope (same pattern as ReceptorInvoker)
  var securityProvider = scopedProvider.GetService<IMessageSecurityContextProvider>();
  if (securityProvider is not null) {
    securityContext = await securityProvider
      .EstablishContextAsync(envelope, scopedProvider, cancellationToken)
      .ConfigureAwait(false);

    if (securityContext is not null) {
      var accessor = scopedProvider.GetService<IScopeContextAccessor>();
      if (accessor is not null) {
        accessor.Current = securityContext;
      }
    }
  }

  // Fall back to the envelope's scope when extraction returned nothing
  var scopeForMessageContext = securityContext ?? envelope.GetCurrentScope();

  if (securityContext is null && scopeForMessageContext is not null) {
    // Promote to a propagating ImmutableScopeContext so ambient security flows to
    // lifecycle handlers that append events, and invoke security callbacks manually.
    var immutableScope = ImmutableScopeContext.PromoteToPropagating(scopeForMessageContext);
    scopeForMessageContext = immutableScope;

    var accessor = scopedProvider.GetService<IScopeContextAccessor>();
    if (accessor is not null) {
      accessor.Current = immutableScope;
    }

    var callbacks = scopedProvider.GetServices<ISecurityContextCallback>();
    foreach (var callback in callbacks) {
      cancellationToken.ThrowIfCancellationRequested();
      await callback.OnContextEstablishedAsync(immutableScope, envelope, scopedProvider, cancellationToken)
        .ConfigureAwait(false);
    }
  }

  // Build + establish the message context via the ONE shared step (identity + scope +
  // both accessors) — the same helper ReceptorInvoker and SecurityContextHelper use.
  Security.SecurityContextHelper.BuildAndEstablishMessageContext(envelope, scopeForMessageContext, scopedProvider);
}
```

### Scope on Replay {#scope-on-replay}

An event replayed from the event store (a rebuild, a rewind, a catch-up) is rehydrated without the hops it carried when it was first delivered. Its stored scope is restored into the first hop, so the perspective applies it under the same tenant and user it was written with. An event stored with no scope stays unscoped (`ReplayScopeRehydrationTests`).

### When Security Context is Established

Security context is established **per envelope**, at every point where perspective processing or lifecycle receptors run — including before pre-perspective lifecycle stages, before batch apply, before post-perspective lifecycle stages, and when reconciling orphaned lifecycles on startup. Each event carries its own user context, even in multi-tenant or multi-user batches.

### Graceful Handling

The establishment is fault-tolerant:

- **No security provider registered**: falls back to the envelope's scope; processing continues
- **Provider returns null but envelope has scope**: the scope is promoted to a propagating `ImmutableScopeContext` and security callbacks are invoked manually
- **No accessors registered**: processing continues without ambient context

This ensures perspectives work in environments without security infrastructure (simple tests, migration scripts).

### Per-Envelope Context

```mermaid{caption="Per-envelope security context — each envelope re-establishes its own UserId before its lifecycle stage runs, so envelope 1 (user-a) and envelope 2 (user-b) never share context within a batch." tests=["PerspectiveWorkerSecurityContextTests.MultipleEnvelopes_EstablishesContextForEachEnvelopeAsync"]}
sequenceDiagram
    participant PW as PerspectiveWorker
    participant SC as SecurityContext
    participant LC as LifecycleInvoker

    Note over PW: Process envelope 1 (user-a)
    PW->>SC: _establishSecurityContextAsync(envelope1)
    SC-->>SC: Set UserId = "user-a"
    PW->>LC: Lifecycle stage (envelope1)
    Note over LC: UserId = "user-a"

    Note over PW: Process envelope 2 (user-b)
    PW->>SC: _establishSecurityContextAsync(envelope2)
    SC-->>SC: Set UserId = "user-b"
    PW->>LC: Lifecycle stage (envelope2)
    Note over LC: UserId = "user-b"
```

---

## Lease-Based Coordination

Work distribution across instances is lease-based, but leases live on the **ephemeral event rows** (`wh_perspective_events`), not on cursors:

- **Claim**: `claim_work` stamps `instance_id` and `lease_expiry` (now + `LeaseSeconds`, default 300 s) on claimed rows; `FOR UPDATE SKIP LOCKED` prevents two instances claiming the same rows
- **Stream affinity**: `wh_active_streams` (migration 007) pins each stream to one owning pod, so events for a stream drain on a single instance; each service schema has its own `wh_active_streams`
- **Intra-pod affinity gate**: within a pod, a per-(stream_id, perspective_name) `SemaphoreSlim` serializes concurrent writes for the same tuple while preserving cross-stream and cross-perspective parallelism
- **Renewal**: long-running applies renew leases through `ILeaseRenewalChannel` / `LeaseRenewalWorker`
- **Release**: completion deletes the event rows (`complete_perspective_events`), so there is nothing left to lease
- **Reclaim**: if an instance dies, its heartbeat goes stale; after `AbandonStaleInstanceThresholdSeconds` (default 30 s) its leases are released, and `claim_orphaned_perspective_events` (migration 027) redistributes unowned work across alive instances via partition-modulo (`partition_number % active_instance_count = instance_rank`)

**Benefits**:
- ✅ **Fault tolerance**: crashed workers' leases expire; work is reclaimed automatically
- ✅ **Scalability**: streams distribute across instances; different streams process in parallel
- ✅ **No conflicts**: `SKIP LOCKED` claiming + single-owner streams + intra-pod gates make double-apply structurally impossible
- ✅ **Observability**: `instance_id` on leased rows shows which worker holds what

### Affinity-Hold Watchdog {#affinity-hold-watchdog}

{verified: PerspectiveWorkerAffinityHoldWatchdogTests.HeldGate_IsListedWithItsPhase_AndAgesAgainstTheGivenClockAsync, PerspectiveWorkerAffinityHoldWatchdogTests.LongHold_IsNamedAtWarning_OncePerThresholdAsync, PerspectiveWorkerAffinityHoldWatchdogTests.WatchdogOff_ReportsNothingAsync}

A drain consumer stuck inside an apply used to be invisible: the process looked idle while the rows it had leased kept lapsing and being re-offered. Every held intra-pod affinity gate now records which processing path holds it (`standard`, `drain`, or `drain-abandoned`, below), the step it is in (`resolve`, `pre-lifecycle`, `apply`, `load-processed`, `completion`, `report`, `post-lifecycle`, `collective`), and when it was taken. A periodic watchdog (interval `max(5 s, threshold / 2)`) names every hold older than `PerspectiveStreamAffinityOptions.LongHoldWarning` (default 60 seconds) at Warning, EventId 64:

```
Perspective {PerspectiveName} on stream {StreamId} has held its affinity gate for {HeldSeconds} s in phase {Phase} ({Path} path)
```

Each hold is reported once when it crosses the threshold and once per further threshold while it persists, so a hung apply produces a steady, attributable signal rather than a flood or silence. Set `LongHoldWarning` to `TimeSpan.Zero` to turn the watchdog off.

### Abandoned Applies Keep Their Gate {#abandoned-applies}

{verified: PerspectiveApplyExactlyOnceTests.DrainMode_ApplyOutlivesItsLease_GateStaysHeldUntilTheAbandonedApplyReturns_AppliesOnceAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_ApplyOutlivesItsLease_HoldsTheGateUntilTheApplyEnds_AndTheNextDrainSkipsItAsync, PerspectiveWorkerDeepPathDrainTests.Stop_WhileAnAbandonedApplyStillRuns_WaitsForItToEndAndReleaseItsGateAsync}

A drain apply runs under its lease. When the lease runs out, or the worker is stopping, the drain consumer stops waiting for the apply and moves on, so a handler that ignores its cancellation token cannot stall the consumer loop. The apply itself keeps running, and until it ends it has not marked its events processed.

The affinity gate belongs to the apply, not to the consumer: it stays held until the abandoned apply ends (completes, fails or is canceled). A second consumer for the same stream and perspective waits for it and then finds the events already processed, so an event is never applied twice. While it waits, the hold reads as path `drain-abandoned`, and the watchdog above names a hung one. Stopping the worker waits for every abandoned apply to end, so a stopped worker holds no gate. A gate that is held is also never removed when the cursor cache evicts its stream.

A set-based drain batch runs under one lease for the batch. When it runs out, a pair of the batch that had already ended keeps its own outcome (its result reported, or its own failure), and only the pairs still in flight are failed on the lease and re-issued. See [A batch that outlives its lease](../../fundamentals/perspectives/write-modes#the-batch). {verified: PerspectiveWorkerDrainModeTests.SetBasedDrain_APairWithAResultWhenItsBatchsLeaseRanOut_IsReportedWithItsResultAsync, PerspectiveWorkerDrainModeTests.SetBasedDrain_APairThatFailedBeforeItsBatchsLeaseRanOut_IsReportedWithItsOwnFailureAsync}

---

## Configuration {#configuration}

**PerspectiveWorkerOptions** (defaults from source):

```csharp{title="Configuration" description="PerspectiveWorkerOptions with shipped defaults" category="Implementation" difficulty="ADVANCED" tags=["Operations", "Workers", "Configuration"] unverified="worker config/DI wiring — not exercised by a test"}
public class PerspectiveWorkerOptions {
  /// Base wake cadence when no NOTIFY listener is available. Default: 1000 (1 second).
  public int PollingIntervalMilliseconds { get; set; } = 1000;

  /// Safety-net cadence when LISTEN/NOTIFY is verified healthy. Default: 1000 (1 s) —
  /// kept tight because brand-new streams receive no per-instance NOTIFY on their
  /// first batch. Production environments with reliable LISTEN connections can raise
  /// this (30000+) to reduce poll volume.
  public int NotifyHealthyPollingIntervalMilliseconds { get; set; } = 1_000;

  /// Dead-letter threshold for wh_perspective_events rows: apply FAILURES (the
  /// failures column, moved only by process_perspective_event_failures) permitted
  /// before the row moves to wh_dead_letters. attempts counts leases, which lapse
  /// without an apply under a backlog; it is diagnostic only. Default: 10. Null = no limit.
  public int? MaxPerspectiveEventAttempts { get; set; } = 10;

  /// Leases after which a queued row with no failure recorded is warned about once (EventId 94) and counted
  /// (#2601). Default: 25. Null turns the warning off.
  public int? LeasedWithoutFailureWarningAttempts { get; set; } = 25;

  /// The maintenance step that removes the cursors, queued rows and snapshots of a perspective no service runs
  /// (#2601). Enabled by default; BatchCursors 1000, MaxBatchesPerCycle 10.
  public UnregisteredPerspectiveCleanupOptions UnregisteredPerspectiveCleanup { get; set; } = new();

  /// Lease duration in seconds. Also drives the dedup cache retention period.
  /// Default: 300 (5 minutes).
  public int LeaseSeconds { get; set; } = 300;

  /// Grace period before a non-heartbeating instance is abandoned and its leases
  /// released. Default: 30 seconds.
  public int AbandonStaleInstanceThresholdSeconds { get; set; } = 30;

  /// Keep completed rows for debugging instead of deleting them. Default: false.
  public bool DebugMode { get; set; }

  /// Number of partitions for work distribution. Default: 10000.
  public int PartitionCount { get; set; } = 10_000;

  /// Consecutive empty polls required to fire OnWorkProcessingIdle. Default: 2.
  public int IdleThresholdPolls { get; set; } = 2;

  /// Events per batch before saving model + cursor. Default: 100.
  public int PerspectiveBatchSize { get; set; } = 100;

  /// Max perspective groups processed concurrently within a batch. Default: 30.
  public int MaxConcurrentPerspectives { get; set; } = 30;

  /// Parallel channel-consumer loops (outer × inner = concurrency ceiling). Default: 4.
  public int MaxConcurrentDrainConsumers { get; set; } = 4;

  /// Max streams claimed/processed per tick. Default: 300.
  public int MaxStreamsPerBatch { get; set; } = 300;

  /// Per-stream drain loop: max refetch iterations for streams with sustained
  /// arrivals. Default: 5. Set to 1 for single-pass behavior.
  public int DrainLoopMaxIterations { get; set; } = 5;

  /// Minimum batch size that triggers a drain-loop refetch. Default: 2.
  public int DrainLoopRefetchMinBatch { get; set; } = 2;

  /// Sliding-window batching for drain signals.
  /// Defaults: 300 ms debounce / 3 s hard cap / 1000 signal ceiling.
  public SlidingWindowBatcherOptions DrainBatcher { get; set; } = new() {
    SlidingWindow = TimeSpan.FromMilliseconds(300),
    MaxWait = TimeSpan.FromSeconds(3),
    MaxSize = 1000,
  };

  /// Retry configuration (exponential backoff) for completion acknowledgement.
  public WorkerRetryOptions RetryOptions { get; set; } = new();
}
```

**Configuration Example**:
```csharp{title="Configuration (2)" description="Configuration Example:" category="Implementation" difficulty="BEGINNER" tags=["Operations", "Workers", "Configuration"] unverified="worker config/DI wiring — not exercised by a test"}
// Program.cs
builder.Services.Configure<PerspectiveWorkerOptions>(options => {
  options.LeaseSeconds = 600;             // 10-minute leases (longer processing time)
  options.DebugMode = true;               // Keep completed rows for debugging
  options.PerspectiveBatchSize = 50;      // Smaller batches for faster commits
  options.MaxConcurrentPerspectives = 60; // More intra-batch parallelism
});
```

**Tuning Guidelines**:
- **High throughput**: raise `PerspectiveBatchSize` and `MaxConcurrentPerspectives`, together with the coordinator gate cap (see [Drain Width and the Coordinator Gate](#drain-width-and-the-coordinator-gate))
- **Fault tolerance**: lower `LeaseSeconds` (faster reclaim after crashes — but also shorter dedup retention)
- **Long processing**: raise `LeaseSeconds` (e.g. 1800 for slow perspectives)
- **Steady-state DB load**: raise `NotifyHealthyPollingIntervalMilliseconds` when LISTEN/NOTIFY is reliable

### Drain Width and the Coordinator Gate {#drain-width-and-the-coordinator-gate}

{verified: PerspectiveWorkerParallelismTests.ClampWidthToGate_LeavesHalfTheGateForEverythingElseAsync, PerspectiveWorkerParallelismTests.ClampWidthToGate_NeverBelowOne_AndIgnoresADisabledGateAsync}

Every apply goes through the process-wide `WorkCoordinatorGate` (`WorkCoordinatorGateOptions.MaxConcurrent`, default 50), and so do the completion flusher and lease renewal. The drain may use at most half of that gate, split across its consumer loops: the per-consumer width is `max(1, min(requested, MaxConcurrent / 2 / MaxConcurrentDrainConsumers))`, where `requested` is the adaptive width whose ceiling is `MaxConcurrentPerspectives`. With the defaults (4 consumers, a 50-slot gate) each consumer runs at most 6 (stream, perspective) groups at a time. Before the clamp the default 4 × 30 could hold every slot: nothing completed, leases lapsed, and the claim loop re-offered the same rows. When the clamp engages it is logged once at Warning (EventId 61). A disabled gate (`MaxConcurrent` of 0 or less) leaves the width as requested. To raise drain parallelism, raise the gate cap (`PostgresOptions.MaxInFlightCommands` with a Postgres driver, otherwise `Whizbang:WorkCoordinatorGate:MaxConcurrent`) together with `MaxConcurrentPerspectives`.

---

## Completion Strategy Pattern

The PerspectiveWorker uses a **completion strategy** to control when cursor completions/failures are reported. This provides flexibility for different environments (production vs testing).

### Strategy Interface

**IPerspectiveCompletionStrategy**:
```csharp{title="Strategy Interface" description="IPerspectiveCompletionStrategy:" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "Strategy", "Interface"] tests=["PerspectiveCompletionStrategyTests.BatchedStrategy_AcknowledgementFlow_RemovesAcknowledgedItems_Async", "PerspectiveCompletionStrategyTests.BatchedStrategy_GetPendingCompletions_ReturnsCollectedCompletions_Async", "PerspectiveCompletionStrategyTests.BatchedStrategy_GetPendingFailures_ReturnsCollectedFailures_Async"]}
public interface IPerspectiveCompletionStrategy {
  /// Reports a perspective cursor completion.
  Task ReportCompletionAsync(
    PerspectiveCursorCompletion completion,
    IWorkCoordinator coordinator,
    CancellationToken cancellationToken);

  /// Reports a perspective cursor failure.
  Task ReportFailureAsync(
    PerspectiveCursorFailure failure,
    IWorkCoordinator coordinator,
    CancellationToken cancellationToken);

  /// Pending completions collected but not yet reported (empty for instant strategies).
  TrackedCompletion<PerspectiveCursorCompletion>[] GetPendingCompletions();

  /// Pending failures collected but not yet reported.
  TrackedCompletion<PerspectiveCursorFailure>[] GetPendingFailures();

  /// Mark items as sent to the coordinator.
  void MarkAsSent(
    TrackedCompletion<PerspectiveCursorCompletion>[] completions,
    TrackedCompletion<PerspectiveCursorFailure>[] failures,
    DateTimeOffset sentAt);

  /// Mark oldest N items as acknowledged based on coordinator-confirmed counts.
  void MarkAsAcknowledged(int completionCount, int failureCount);

  /// Clear all acknowledged items.
  void ClearAcknowledged();

  /// Reset stale items back to pending with exponential backoff.
  void ResetStale(DateTimeOffset now);
}
```

Note the send/acknowledge split: items are tracked through **pending → sent → acknowledged** states, with `ResetStale` re-queuing items whose acknowledgement never arrived (exponential backoff via `WorkerRetryOptions`).

### Built-In Strategies

#### BatchedCompletionStrategy (Default)

**Purpose**: Collects completions in memory and reports them on the **next cycle**.

```mermaid{caption="Batched completion flow — cycle N stores completions in memory without calling the coordinator; cycle N+1 drains GetPendingCompletions, flushes them in one round-trip, then MarkAsAcknowledged clears them." tests=["PerspectiveCompletionStrategyTests.BatchedStrategy_ReportCompletionAsync_DoesNotCallCoordinatorImmediately_Async", "PerspectiveCompletionStrategyTests.BatchedStrategy_GetPendingCompletions_ReturnsCollectedCompletions_Async", "PerspectiveCompletionStrategyTests.BatchedStrategy_AcknowledgementFlow_RemovesAcknowledgedItems_Async"]}
sequenceDiagram
    participant PW as PerspectiveWorker
    participant S as BatchedStrategy
    participant WC as WorkCoordinator

    Note over PW,WC: Cycle N: Process perspectives
    PW->>S: ReportCompletionAsync(completion1)
    Note over S: Store in memory (pending)
    PW->>S: ReportCompletionAsync(completion2)
    Note over S: Store in memory (pending)

    Note over PW,WC: Cycle N+1: Report results
    PW->>S: GetPendingCompletions()
    S-->>PW: [completion1, completion2]
    PW->>WC: flush completions
    WC-->>WC: Persist to database
    PW->>S: MarkAsAcknowledged(2, 0)
```

**When to use**:
- ✅ **Production** - minimizes database round-trips
- ✅ **High throughput** - batches multiple completions per flush

**Trade-off**: results are visible after the next cycle rather than immediately.

#### InstantCompletionStrategy

**Purpose**: Reports completions **immediately** via out-of-band coordinator methods; nothing is held in memory.

**When to use**:
- ✅ **Test environments** - immediate consistency for assertions
- ✅ **Low latency requirements** - results visible immediately

**Example**:
```csharp{title="InstantCompletionStrategy" description="Injecting the instant strategy" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "InstantCompletionStrategy"] tests=["PerspectiveWorkerStrategyTests.PerspectiveWorker_WithInstantStrategy_ReportsImmediately_Async"]}
// Register before AddWhizbang so the worker picks it up from DI
builder.Services.AddSingleton<IPerspectiveCompletionStrategy, InstantCompletionStrategy>();
```

**Trade-off**: one database call per completion.

### Out-of-Band Reporting Methods

`InstantCompletionStrategy` uses lightweight out-of-band methods on `IWorkCoordinator`:

```csharp{title="Out-of-Band Reporting Methods" description="ReportPerspectiveCompletionAsync / ReportPerspectiveFailureAsync" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "Out-of-Band", "Reporting"] tests=["PerspectiveCompletionStrategyTests.InstantStrategy_ReportCompletionAsync_CallsCoordinatorImmediately_Async", "PerspectiveCompletionStrategyTests.InstantStrategy_ReportFailureAsync_CallsCoordinatorImmediately_Async"]}
// Lightweight: ONLY updates the perspective cursor — no heartbeats, no work claiming.
// Calls the complete_perspective_cursor_work SQL function directly.
await coordinator.ReportPerspectiveCompletionAsync(
  new PerspectiveCursorCompletion {
    StreamId = streamId,
    PerspectiveName = "OrderSummaryPerspective",
    LastEventId = lastEventId,
    Status = PerspectiveProcessingStatus.Completed
  },
  cancellationToken
);

await coordinator.ReportPerspectiveFailureAsync(
  new PerspectiveCursorFailure {
    StreamId = streamId,
    PerspectiveName = "OrderSummaryPerspective",
    LastEventId = lastEventId,
    Status = PerspectiveProcessingStatus.Failed,
    Error = ex.Message
  },
  cancellationToken
);
```

### Choosing a Strategy

| Factor | BatchedCompletionStrategy | InstantCompletionStrategy |
|--------|---------------------------|---------------------------|
| **Database Load** | ✅ Low (batched) | ⚠️ Higher (per-completion) |
| **Latency** | ⚠️ Delayed (~1 cycle) | ✅ Immediate |
| **Best For** | Production | Tests, low-latency |
| **Delivery Guarantee** | Tracked send/ack + stale retry | Direct call |
| **Simplicity** | ✅ Default behavior | Requires registration |

---

## Event Deduplication {#event-deduplication}

The PerspectiveWorker includes a built-in **two-phase TTL cache** (`ProcessedEventCache`) that prevents duplicate `Apply` calls when SQL re-delivers events during the batched completion window.

### The Problem

With `BatchedCompletionStrategy`, completions are deferred to the next cycle. During that window:

1. **Cycle N**: Events are processed, Apply is called, completions queued in memory
2. **Cycle N+1**: Completions from Cycle N are flushed to SQL
3. **The gap**: Between Cycle N completing and the flush being acknowledged, SQL can return the same events again

Without deduplication, the runner would call Apply a second time for events that were already processed.

### How It Works

The cache operates in two phases:

```mermaid{caption="ProcessedEventCache two-phase TTL — entries enter InFlight (never expiring) after Apply, move to Retained with a lease-aligned countdown once the DB acknowledges via ActivateRetention, and are Evicted only after the TTL lapses." tests=["ProcessedEventCacheTests.InFlight_NeverExpires_UntilActivatedAsync", "ProcessedEventCacheTests.ActivateRetention_StartsCountdownAsync", "ProcessedEventCacheTests.EvictExpired_RemovesOnlyRetainedPastTtlAsync"]}
stateDiagram-v2
    direction LR
    InFlight: InFlight (no expiry)
    Retained: Retained (TTL active)
    Evicted: Evicted (removed)

    InFlight --> Retained: ActivateRetention() (after DB ack)
    Retained --> Evicted: TTL expires
```

- **InFlight**: Added after Apply completes. Cannot expire — guards until the database confirms the completion was processed.
- **Retained**: After the coordinator acknowledges the flush (`MarkAsAcknowledged`), `ActivateRetention()` is called. The lease-aligned TTL (default 5 minutes) starts counting down from this moment.
- **Evicted**: After TTL expires, `EvictExpired()` removes entries. This correctly allows reprocessing for rewind/rebuild scenarios (rewind also force-removes entries via `RemoveRange`).

### Configuration

Event deduplication is **automatic** — it uses the existing `LeaseSeconds` option (default: 300 seconds / 5 minutes) as the retention period.

```csharp{title="Event Deduplication Configuration" description="Configuring event deduplication retention period" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Workers", "Deduplication"] unverified="worker config/DI wiring — not exercised by a test"}
builder.Services.Configure<PerspectiveWorkerOptions>(options => {
  options.LeaseSeconds = 300;  // Dedup retention aligns to lease duration (default: 5 min)
});
```

### Dedup Observer {#dedup-observer}

Register an `IProcessedEventCacheObserver` for debugging, metrics, or test assertions:

```csharp{title="Dedup Observer" description="Implementing IProcessedEventCacheObserver for debugging" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "Deduplication", "Observer"] tests=["ProcessedEventCacheTests.Observer_OnEventsMarkedInFlight_CalledAsync", "ProcessedEventCacheTests.Observer_OnRetentionActivated_CalledAsync", "ProcessedEventCacheTests.Observer_OnEvicted_CalledAsync", "ProcessedEventCacheTests.Observer_OnEventsRemoved_CalledAsync"]}
public class MetricsDedupObserver : IProcessedEventCacheObserver {
  public void OnEventsDeduped(IReadOnlyList<Guid> dedupedEventIds, string perspectiveName, Guid streamId) {
    // Log or emit metrics when events are skipped as duplicates
    Console.WriteLine($"Dedup: skipped {dedupedEventIds.Count} events for {perspectiveName}/{streamId}");
  }

  public void OnEventsMarkedInFlight(IReadOnlyList<Guid> eventIds) { }
  public void OnRetentionActivated(int count) { }
  public void OnEvicted(int count) { }
  public void OnEventsRemoved(IReadOnlyList<Guid> eventIds) { }
}

// Register in DI
builder.Services.AddSingleton<IProcessedEventCacheObserver, MetricsDedupObserver>();
```

---

## Completion Flush Path

Completions and failures leave the worker through bounded channels drained by dedicated flush workers (Phase C of the work-pump decomposition):

- **`PerspectiveCompletionFlushWorker`** (implements `IPerspectiveCompletionChannel`) batches event-work-id deletions and cursor advancements via `BatchFlusher<T>` and calls `IWorkCoordinator.CompletePerspectiveAsync(cursors, workIds, debugMode)` in one round-trip. After completions land, it opportunistically calls `CleanupCompletedStreamsAsync` so fully-drained streams exit `wh_active_streams` (the SQL self-checks pending work — passing a stream that still has work is a safe no-op).
- **`FailureFlushWorker`** (implements `IFailureChannel`) coalesces failures per category and calls `IWorkCoordinator.ReportFailuresAsync`.
- Both workers start at Accept commands, and their flusher starts with the worker, so nothing is flushed before then (see [When a flusher starts](../../fundamentals/work-coordinator/batched-flushers#when-a-flusher-starts)).

**Atomicity**: each flush batch persists in a single database call; unacknowledged items are retried with exponential backoff (`ResetStale`), so a crash mid-flush loses nothing — SQL re-delivers, and the dedup cache prevents double-apply.

**Flush failures**: a flush call that throws is retried in place by the `BatchFlusher` with the same batch, backing off from `FlushRetryBackoffMs` (default 250 ms) and doubling up to `FlushRetryMaxBackoffMs` (default 5000 ms). Only after `MaxFlushAttempts` consecutive failures (default 5) is the batch dropped, at Error, naming the consequence: the rows behind those items stay leased until their lease expires and are then re-claimed and redone. Dropped items count on the flusher's `ItemsDropped` beside `ItemsFlushed`. Earlier releases discarded the batch on the first failure, which left rows leased until expiry after a single transient timeout. {verified: BatchFlusherRetryTests.FlushFailsOnce_RetriesTheSameBatchAndDeliversItAsync, BatchFlusherRetryTests.FlushAlwaysFails_DropsAfterMaxAttemptsAndNamesTheConsequenceAsync}

---

## Error Tracking & Retry

**Failure workflow**:

1. Exception thrown during perspective processing is caught per (stream, perspective) group
2. A `PerspectiveCursorFailure` is created — `StreamId`, `PerspectiveName`, `LastEventId`, `Status = Failed`, `Error = ex.Message`, plus `ProcessedEventIds` for the events that *did* apply before the failure
3. The failure flows through the completion strategy / failure channel to SQL
4. `complete_perspective_cursor_work` persists the error to `wh_perspective_cursors.error`, marks only the actually-processed event ids, and sets the failed status
5. Un-processed `wh_perspective_events` rows remain, with `failures` incremented by `process_perspective_event_failures` and the retry backoff escalating on that count — they are re-claimed and retried on later cycles (each claim bumps `attempts`, the lease count)

**Dead-lettering**: when a `wh_perspective_events` row's `failures` exceed `MaxPerspectiveEventAttempts` (default **10**), the worker moves it into `wh_dead_letters` via `IDeadLetterStore` **before** deserialization + apply. The decision reads `failures`, never `attempts`: `attempts` counts leases (dispatch starts), and a lease can lapse without an apply (the worker skipped the row, died mid-batch, or classified it as recently processed), so under a sustained backlog a perfectly good event would otherwise cross the threshold without one apply ever failing and be dead-lettered as a thrash casualty. Set the option to `null` to restore the legacy accumulate-forever behavior. {verified: PerspectiveWorkerDeadLetterFilterTests.LeaseCountAboveMax_WithNoFailures_SurvivesAsync, PerspectiveWorkerDeadLetterFilterTests.FailuresExceedMax_WithFewLeases_MovesToDeadLetterAsync, PerspectiveFailureCounterSqlTests.RecordedFailure_BumpsFailures_AndLeavesAttemptsAloneAsync}

**Orphaned events**: a `wh_perspective_events` row whose source event is **absent** from
`wh_event_store` (the event was reaped or purged after the perspective work was created)
can never project — there is nothing to apply. Such a row is invisible to the attempt-cap
dead-letter above, because that path inspects the *joined* fetch and an orphan produces an
**empty join**: the drainer sees "no events" and returns, the row re-claims, `attempts`
climb with a NULL error, and a burst of them livelocks the pipeline. Two layers dispose of
them:

- **Reactive (on contact)** — when a drain fetch for leased streams returns nothing, the
  worker disposes exhausted orphans immediately via
  `reap_exhausted_orphaned_perspective_rows`, keyed on `MaxPerspectiveEventAttempts` (a row
  attempted that many times with no surviving event is unambiguously an orphan, so attempts
  — not age — are the safety). This closes the burst-livelock window in real time.
- **Janitorial (maintenance sweep)** — `perform_maintenance` cleans orphans in *both*
  tables, age-bounded by the `orphan_perspective_grace_hours` setting (default **1h**) so a
  legitimately in-flight event write is never reaped out from under itself:
  - **Task 12** reaps orphaned pending rows in `wh_perspective_events` that never accumulate
    enough attempts to be caught reactively.
  - **Task 13** settles orphaned rows already in `wh_dead_letters` — a perspective-event dead
    letter whose *entire* source stream is absent from `wh_event_store` is unrecoverable
    (recovery would re-drive into an empty join, and generation replay excludes held rows), so
    it is marked Recovered with a note and retention ages it out. A stream with any surviving
    event is a genuine apply failure and is left held for review. Recovery itself never re-drives
    a perspective dead letter whose event is gone: it holds it for review with the reason (see
    [outbox and perspective re-entry](../dead-letter-queue/recovery#outbox-perspective-reentry)).

Deleting is correct for both: the event is gone, so there is nothing to project and the
cursor never advanced past the row.

**Example error record**:
```sql{title="Error Tracking & Retry" description="Example error record in wh_perspective_cursors" category="Implementation" difficulty="BEGINNER" tags=["Operations", "Workers", "Error", "Tracking"]}
-- wh_perspective_cursors after a failure (status is a flags SMALLINT: 4 = Failed)
stream_id                            | perspective_name        | status | error
-------------------------------------|-------------------------|--------|------------------
0197a3b2-...                         | OrderSummaryPerspective |      4 | Null reference exception: customerId
```

### A Rewind That Fails {#rewind-failures}
{verified: PerspectiveWorkerDeepPathChannelTests.Rewind_ThatThrows_FailsItsRowsForRetry_InsteadOfCompletingThemAsync, PerspectiveWorkerDeepPathChannelTests.Rewind_ThatThrows_LogsTheAttemptAtWarningWithItsExceptionAsync}

A [rewind](../../fundamentals/perspectives/rewind#error-handling) that throws on the claimed per-event path fails
the group's rows the same way any other failed apply does: the exception goes to the group's failure handler, which
records the failure against each leased row, reports the cursor failure, and leaves the rows to be re-claimed after
their backoff. Each failure counts toward `MaxPerspectiveEventAttempts`, so a rewind that keeps failing ends in a
dead letter with the one [dead-letter record](../observability/logging-categories#dead-lettered-messages). The
attempt is logged at Warning, `PerspectiveWorker` EventId 58, with the rewind's exception. The lock keepalive is
stopped and the rewind lock released whichever way the rewind ends. The drain path already treated a rewind that
throws this way.

Before, the failure was logged at Error and the group carried on as though the rewind had applied nothing: its rows
were completed (deleted) with nothing applied, no failure was recorded, and the cursor kept its rewind flag, so the
next work on the stream tried the same rewind, failed again and discarded its rows too, with no bound.

### Unreadable Stored Events {#unreadable-stored-events}
{verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_ReadThrowsForOneRow_AppliesTheRestAndFailsThatRowAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_StoreSkipsARowItCannotRead_FailsThatRowAsync}

In drain mode the worker reads the fetched `wh_event_store` rows into typed envelopes before it applies them. A row
whose stored event cannot be read is failed, not retried silently:

- **The read throws for the batch.** The worker logs EventId 79 at Debug and reads the rows one at a time, so the
  readable rows are still applied and each row whose read throws is identified with its own exception.
- **Each unreadable row is failed** through the failure channel with `MessageFailureReason.SerializationError`,
  whether its read threw or the event store skipped it as unreadable. The database records the failure and backs
  the retry off, and the pre-apply dead-letter filter moves the row once its failures pass
  `MaxPerspectiveEventAttempts`, with the dead-letter record.
- **The readable events fetched with it are applied** in the same pass.
- **One Warning per pass,** `PerspectiveWorker` EventId 78, gives the number of rows failed and the first one's
  event id, type and exception.

A row the **drain's read returns without its event's body** is taken out of the batch alone, before anything is
parsed (#2591). The read (`get_stream_events_in_stream_order`) returns such a row with a NULL body; both drivers return
it as a row named unreadable (`StreamEventData.UnreadableReason`) instead of failing the read, and say which of two
cases it is, from the event's flags:

| The event | Reason | What the worker does |
|---|---|---|
| Ephemeral: its body was [reaped](../../fundamentals/events/ephemeral-events#reap-gates) past its retention | `BODY_REAPED` | **Dead-letters the row on first sight**, with `MessageFailureReason.EventBodyMissing` and an error naming the perspective, the stream, the event and its version; no retry is spent on a body that never comes back. One Warning, `PerspectiveWorker` EventId 84, and the dead-letter record (EventId 1901, at the level `DeadLetterLogging` configures, as for every dead letter). With no dead-letter store registered, or a move that fails, the row is failed for the bounded retry instead, with a Warning (EventId 86) that says why |
| Not ephemeral: its body should never have been deleted | `BODY_MISSING` | **Fails the row for the bounded retry** through the failure channel, with `MessageFailureReason.EventBodyMissing` and the same error, so the database backs the retry off and the pre-apply dead-letter filter moves the row once its failures pass `MaxPerspectiveEventAttempts`. Logged at **Error** (EventId 85): nothing in the framework deletes a Sourced body, so something else is wrong |

A third case is not a failure at all. A row whose event **gave up its body on purpose**, a
[Superseded marker](../../fundamentals/events/body-locator#superseded), is normally read as the newest copy of its key
and applied like any other event. When the read passes over it instead, the worker **completes the row without
applying it**:

| The marker | What the worker does |
|---|---|
| Its type is set to [`MarkerReplay: Skip`](../../fundamentals/events/body-locator#passing-over-markers) | Completes the row without applying. It is **not failed and not dead-lettered**: the perspective applies the key's value at the newest copy's own position. One Debug line, `PerspectiveWorker` EventId 106 |
| None of its key's copies is stored whole any more | The same. The read also logs a Warning that names the event id |

An instance of a release from before the body locator does not know a marker: it reads one as a Sourced event with no
body, the `BODY_MISSING` case above. Upgrade every instance before setting a type to `EnvelopeOnly`
([limits](../../fundamentals/events/body-locator#limits)).

In every case, **every other row of the batch is applied,** of every stream, in the same pass.

Before, the read cast the NULL body and threw `InvalidCastException`, so the worker lost the whole batch
(EventId 68, [a failure that is not the database's](../../fundamentals/workers/transient-database-failures)), released it and leased it again with the same row in it. Nothing was recorded
against the row, it was never dead-lettered, and every batch it joined failed. A rewind no longer queues such a row
([the reap floor](../../resilience/stream-integrity#a-rewind-never-reaches-below-the-reap-floor)); this is what happens
to one queued before that, or by any other path.

A row whose event type this service does not register is **not** failed. During a rolling deploy an older instance
can lease an event whose type only the newer version knows; counting it toward the bound there would dead-letter an
event that an instance able to read it is about to apply. It stays leased as before and is picked up again.

| Case | Outcome | Verified |
|---|---|---|
| The read throws for one row | The other rows are applied; that row is failed (`SerializationError`); EventId 78 at Warning; nothing at Error | {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_ReadThrowsForOneRow_AppliesTheRestAndFailsThatRowAsync} |
| The read throws for every row | The batch read once, then each row once; every row is failed and nothing is applied | {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_ReadThrowsForEveryRow_FailsEveryRowAsync} |
| The store skips a row it cannot read | That row is failed (`SerializationError`); EventId 78 at Warning | {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_StoreSkipsARowItCannotRead_FailsThatRowAsync} |
| The row's event type is not registered here | Not failed; left for an instance that can read it | {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_RowOfATypeThisServiceDoesNotKnow_IsNotFailedAsync} |
| The row's ephemeral event has no body (reaped), in a batch with healthy streams | The healthy streams are applied; that row is dead-lettered on first sight (`EventBodyMissing`), EventId 84 at Warning | {verified: PerspectiveWorkerUnreadableFetchedRowTests.AReapedRow_IsDeadLetteredOnFirstSight_AndTheRestKeepTheirOrderAsync, PerspectiveWorkerUnreadableFetchedRowTests.AReapedRowThatCannotBeDeadLettered_IsFailedForRetryInsteadAsync, ReapedBodyBatchIsolationTests.AReapedStreamSharingABatch_FailsOnlyItself_AndIsDeadLetteredOnFirstSightAsync, ReapedBodyBatchIsolationTests.AStreamMissingASourcedBody_FailsOnlyItself_IsRetriedBoundedly_AndIsDeadLetteredAtErrorAsync, ReapedBodyStreamReadTests.GetStreamEvents_OverABatchHoldingAStreamWhoseBodiesWereReaped_ReadsEveryRow_AndThrowsNothingAsync, DapperWorkCoordinatorWithDataTests.GetStreamEventsAsync_AnEventWhoseBodyWasReaped_IsReadAsUnreadable_NextToAReadableOneAsync} |
| The row's event is a Superseded marker the read passes over | The row is completed without applying; not failed, not dead-lettered; EventId 106 at Debug | {verified: PerspectiveWorkerUnreadableFetchedRowTests.AMarkerTheReadPassesOver_IsCompletedWithoutApplying_AndNeitherFailedNorDeadLetteredAsync, SupersededMarkerReadTests.TheDrainFetch_ReadsAMarkerAsTheNewerBody_WithTheMarkerContext_AndPassesOverOneItsTypeSkipsAsync} |
| The row's Sourced event has no body | That row is failed (`EventBodyMissing`), EventId 85 at Error, retried with backoff and dead-lettered past `MaxPerspectiveEventAttempts`; the rest of the batch is applied | {verified: ReapedBodyBatchIsolationTests.AStreamMissingASourcedBody_FailsOnlyItself_IsRetriedBoundedly_AndIsDeadLetteredAtErrorAsync, PerspectiveWorkerUnreadableFetchedRowTests.ASourcedRowWithoutItsBody_IsFailedForRetryAlone_ByName_AtError_AndTheRestKeepTheirOrderAsync} |

Before, a read that threw dropped the whole fetch with an Error line (`Drain mode: DeserializeStreamEvents threw`),
and a row the store skipped had no event and nothing recorded. Either way the rows' leases lapsed, they were claimed
again and failed to read again, forever, and a read that threw held back every other row fetched with it.

A **stored document** the perspective cannot read (EventId 65) is a different failure: the event is readable but the
perspective's own row holds a stored form no reader of this release takes. Its rows are failed the same way and
dead-lettered at the same bound, and EventId 65 stays at Error as the cue that a
[stored-form rewrite](../../fundamentals/perspectives/stored-form-migrations#recovery) is needed; see
[why it stays at Error](../observability/logging-categories#kept-at-error).

### Rows Leased Without a Failure {#rows-leased-without-a-failure}
{verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_ARowLeasedToTheWarningBound_WithNoFailure_IsWarnedOnceAndCountedAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_TheLeasedWithoutFailureWarning_TurnedOff_WarnsNothingAsync, PerspectiveWorkerLeasedWithoutFailureTests.RowsLeasedWithoutFailure_AreThoseAtTheBoundWithNoFailure_AndEveryRowsLeasesReachTheStartupSetAsync, PerspectiveWorkerLeasedWithoutFailureTests.RowsLeasedWithoutFailure_TurnedOff_AreNone_AndWithNoStartupSetNothingIsRecordedAsync, PerspectiveWorkerLeasedWithoutFailureTests.FirstWarningOf_IsTrueOncePerRow_AndTheMemoryStartsOverAtItsCapAsync}

Every claim of a `wh_perspective_events` row adds one to its `attempts`; only a failed apply adds to `failures`, and the
dead-letter bound reads `failures`. A lease ends in an apply, which completes the row, or in a failure, which the bound
counts. A row leased again and again with neither is one nothing applies, fails or completes: a rewind flagged from an
event its perspective does not read was one (#2601), leased 150 times with `failures` 0 and no error, and nothing said
so.

So once a fetched row's `attempts` reach `LeasedWithoutFailureWarningAttempts` (default **25**) with `failures` still 0,
the drain logs it at Warning, `PerspectiveWorker` EventId 94, naming the perspective, the stream, the event and the
leases, and counts it on `whizbang.perspective.rows_leased_without_failure` (tag `perspective_name`). Each row is warned
about once per process (the worker remembers up to 10,000 rows, then starts over). A row that failed is left to the
dead-letter bound. `null` turns the warning off.

The default is well past the leases a healthy row is charged: a busy backlog or a rolling deploy re-leases a row a few
times, and the [re-offer release](../../fundamentals/work-coordinator/claim-loop#releasing-unstarted-work) refunds the attempt it charged. While a
[Blocking startup](../../fundamentals/perspectives/rewind#startup-modes) waits, every fetched row's leases are also
recorded for the cursors it waits on, and the cap's Warning names them (`queued row leased 62 times, 0 failures`).

### Unhandled Collective Events {#unhandled-collective-events}
{verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_CollectiveRowsNoHandlerHereApplies_AreCompletedWithoutApplying_WarnedOncePerTypeAndCountedAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_UnhandledCollectiveRowFetchedWithAReadableEvent_IsCompleted_AndTheEventAppliedAsync}

The event store routes every [collective event](../../fundamentals/messaging/collective-events#persistence-routing-and-dispatch)
it keeps to the fixed `__collective__` sink, driven by the event's flag alone and with no lookup of the handlers this
service has. A service that subscribes to a namespace (it consumes some of that namespace's events) also receives and
stores the namespace's collective events, so it can hold a `__collective__` row for a collective event type it has no
`[CollectiveApplyFor]` handler for. That type is not among the service's event types, so the drain cannot read the row.

Such a row is **completed without applying**, the same outcome as an event no perspective on the service consumes,
which is never queued at all:

- **The sink row is completed** by its `event_work_id`, through the same completion path an applied collective uses,
  so the claim stops offering it. It is not failed, retried or dead-lettered. The event itself stays in the event store.
- **Readable events fetched with it are applied** in the same pass.
- **One Warning per event type per batch,** `PerspectiveWorker` EventId 80, names the service, the event type, how many
  rows were completed and the first row's stream id, and says that a perspective rebuild applies them once a handler
  for the type is added.
- **The counter** `whizbang.collectives.unhandled` on the `Whizbang.Composites` meter counts every such row; see
  [composites and collectives](../observability/metrics#composites-and-collectives).

```text
Service {ServiceName} has no local collective handler for {EventType}: completed {Count} __collective__ row(s)
without applying them (first stream {StreamId}). A perspective rebuild applies them once a [CollectiveApplyFor]
handler for the type is added
```

| Case | Outcome | Verified |
|---|---|---|
| `__collective__` rows of two types no handler here applies | Every row completed; nothing applied or failed; one EventId 80 Warning per type with its count; the counter adds one per row | {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_CollectiveRowsNoHandlerHereApplies_AreCompletedWithoutApplying_WarnedOncePerTypeAndCountedAsync} |
| An unhandled `__collective__` row fetched with a readable event | The sink row is completed and the readable event is applied | {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_UnhandledCollectiveRowFetchedWithAReadableEvent_IsCompleted_AndTheEventAppliedAsync} |
| An ordinary perspective row of a type not registered here | Not completed and not failed; left for an instance that can read it | {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_RowOfATypeThisServiceDoesNotKnow_IsNotFailedAsync} |
| A service with no perspectives (no registry) is handed `__collective__` rows | Every row completed; nothing failed; one EventId 80 Warning with its count; the counter adds one per row; no `Drain mode` skip line | {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_HostWithNoPerspectiveRegistry_CompletesTheCollectiveRowsItsClaimLeases_WarnedAndCountedAsync} |
| A service whose registry lists no perspective is handed a `__collective__` row | The row is completed; nothing failed | {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_HostWithAnEmptyPerspectiveRegistry_CompletesTheCollectiveRowsItsClaimLeasesAsync} |
| No event store is registered | The batch is skipped before the fetch, so nothing is leased; one EventId 81 Warning with the stream count | {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_HostWithNoEventStore_SkipsTheFetch_AndSaysWhyAsync} |

**Why complete it, not leave it.** An unknown type on an ordinary perspective row is a rolling-deploy situation: a
newer instance that can read it exists, so the row is left for that instance (see
[unreadable stored events](#unreadable-stored-events)). On the `__collective__` sink the same unknown type means no
handler on this service applies the event, and no instance of this service ever will until the code changes. Left
alone, the claim re-offered those rows on every poll, oldest first, so they took the front of every claim, the rest
of the service's perspective backlog waited behind them, and the service never counted as idle. Completing them
restores the parity the rest of the pipeline already has: an event nothing here consumes does no work here.

**Why a Warning, once per type per batch.** A collective event that arrives with no handler is usually a missing
handler or a subscription wider than intended, so it is worth a line an operator sees; one line per type with a count
keeps a backlog of thousands from flooding the log, and the stream id gives one row to inspect. It is not an Error:
nothing failed and nothing was lost.

**Why a rebuild, not a retry.** The sink row is the only thing completed; the collective event stays in the event
store. Adding a `[CollectiveApplyFor]` handler later and [rebuilding the perspective](../../fundamentals/messaging/collective-events#surviving-a-rebuild)
applies those events then. Rows already stranded before the fix are concluded the same way on their next claim, which
takes them first because they are the oldest.

**Services with no perspectives conclude them too.** A service with no perspective registry, or with a registry that
lists no perspective, still stores the collective events of the namespaces it subscribes to, so it gets the same
sink rows. The worker [waits idle on its drain channel](#no-perspective-registry) rather than ending, and the drain no
longer skips a batch because the host knows no event types or has no perspective map: it fetches what the claim
leased, concludes the rows nothing here applies as above, and applies nothing else. Before, the first case left the
drain channel unread and the second skipped every batch, and in both the rows were leased again indefinitely.

**Only a missing event store skips a batch.** Without an `IEventStore` nothing on the host can read a leased row, so
the drain does not fetch (a fetch leases) and logs `PerspectiveWorker` EventId 81 at Warning, once per batch, with
how many streams it held. It is its own line, with its own EventId, so a host assembled without a store says so
plainly instead of sharing a generic skip message with conditions that no longer skip.

```text
Drain mode skipped for {StreamCount} stream(s): no event store is registered, so the leased perspective rows cannot be read
```

**What to do about the Warning.** If the service should apply the event, add a `[CollectiveApplyFor]` handler and
rebuild the affected perspectives. If it should not, the Warning and the counter are the whole cost: each such row
is completed once and does no further work.

### Fan-out Events {#fan-out-events}
{verified: PerspectiveWorkerCollectiveSinkTests.FanOut_TheSinkDispatchesTheForeignEvent_WrappedWithItsStreamAndTenantAsync}

A [perspective fan-out](../../fundamentals/perspectives/multi-stream#how-a-fan-out-applies-live) reaches the worker
on a `__collective__` row of the foreign event's own stream. The sink applies it as it applies a collective: it reads
the event, wraps it with its stream id and tenant, and dispatches it through `ICollectiveDispatcher`, which runs every
fan-out of the event type as one keyset-batched update per model. The worker learns the host's fan-out types from the
`IPerspectiveFanOutRegistry` at startup.

| Case | Outcome | Verified |
|---|---|---|
| A fan-out event on its sink row | Dispatched once, scoped to its stream and tenant; the row is completed | {verified: PerspectiveWorkerCollectiveSinkTests.FanOut_TheSinkDispatchesTheForeignEvent_WrappedWithItsStreamAndTenantAsync} |
| A fan-out event with no tenant (system scoped) | Nothing is dispatched; the row is completed, as a fan-out targets the rows of its event's tenant only | {verified: PerspectiveWorkerCollectiveSinkTests.FanOut_AnEventWithNoTenant_TargetsNothing_AndItsRowIsCompletedAsync} |
| The apply throws | Reported as a failure of the sink row (retried, dead-lettered at the bound); the host keeps running | {verified: PerspectiveWorkerCollectiveSinkTests.FanOut_AFailingApply_IsReportedAsASinkFailure_AndTheHostKeepsRunningAsync} |
| A received fan-out event on the drain path | Offered to the sink beside the foreign stream's own perspectives, which receive the event itself | {verified: PerspectiveWorkerCollectiveSinkTests.FanOut_TheDrain_RoutesAFanOutEventToTheSink_BesideThePerspectivesThatReadItAsync} |
| A fan-out event a perspective here also reads | Its lifecycle is tracked by the drain, as any event's is | {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_AFanOutEventAPerspectiveHereReads_IsTrackedAndAppliedAsync} |
| A fan-out event only the sink applies here | Not tracked by the drain, as a collective is not; the receive path fired its stages | {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_AFanOutEventOnlyTheSinkApplies_IsNotTrackedAsync} |
| A fan-out row whose event cannot be read | Failed toward the dead-letter bound, never completed as an unhandled collective | {verified: PerspectiveWorkerDeepPathDrainTests.DrainMode_AFanOutsSinkRow_ThatCannotBeRead_IsFailed_NotCompletedAsUnhandledAsync} |
| A sink row for an event this build neither applies as a collective nor fans out | Completed as before, counted on `whizbang.collectives.unhandled`, and named in a Warning (EventId 95) | {verified: PerspectiveWorkerCollectiveSinkTests.FanOut_ASinkRowForAnEventThisBuildDoesNotApply_IsCompleted_CountedAndNamed_NeverSilentlyAsync} |

```text
Service {ServiceName} neither applies {EventType} as a collective nor fans it out: completed {Count} queued
__collective__ row(s) on stream {StreamId} without applying them. An instance of an older release that overrode its
stand-down, or a fan-out removed since the rows were queued, leaves rows like these
```

**Why the lifecycle is not the sink's.** A collective's apply is its "all perspectives complete" moment, so the sink
fires its post-perspective stages. A fan-out event belongs to its own stream: its own perspectives fire them, or, when
nothing here reads it, the receive path does. The sink fires nothing for it, so a stage never runs twice.

---

## Processing Hooks {#processing-hooks}

The worker exposes first-class events for production monitoring and deterministic test synchronization (no `Task.Delay` polling needed):

| Member | Fires |
|--------|-------|
| `OnWorkProcessingStarted` | Idle → active transition (work appeared after empty polls) |
| `OnWorkProcessingIdle` | Active → idle transition, after `IdleThresholdPolls` consecutive empty polls (default 2) |
| `OnBatchCycleComplete` | Once per worker tick after ALL phases (drain processing, `PostAllPerspectives`, `PostLifecycle`, metrics) — fires whether or not work was found |
| `OnPerspectiveEventProcessed` | Synchronously after a perspective successfully processes events for a stream, with a `PerspectiveEventProcessedEvent` naming the perspective, the stream, `EventCount` and `EventIds`, the ids of the events the batch reports |
| `OnStreamAffinityGateContended` | When an applier finds the (stream, perspective) [affinity gate](#lease-based-coordination) held and must wait for it |
| `OnStreamAffinityGateReleased` | When an affinity gate is released, with an `AffinityGateRelease(StreamId, PerspectiveName, Abandoned)`; `Abandoned` is true when the apply had been [abandoned](#abandoned-applies) by its consumer. Releases of one gate are raised in the order they happen, before the next applier takes it, so keep handlers short |
| `ConsecutiveEmptyPolls` (property) | Count of consecutive empty polls; resets when work is found |
| `IsIdle` (property) | Whether the worker is currently idle |
| `RequestImmediatePoll()` | Wakes the worker immediately (see [Immediate Poll](#immediate-poll)) |

**Example Usage**:
```csharp{title="Processing Hooks" description="Example Usage:" category="Implementation" difficulty="BEGINNER" tags=["Operations", "Workers", "Events"]}
var worker = serviceProvider.GetRequiredService<PerspectiveWorker>();

worker.OnWorkProcessingIdle += () => {
  Console.WriteLine("All perspective work processed!");
};

// Count applies that outlived their lease, per perspective.
worker.OnStreamAffinityGateReleased += release => {
  if (release.Abandoned) {
    abandonedApplies.Add(1, new KeyValuePair<string, object?>("perspective", release.PerspectiveName));
  }
};
```

**Counting applies**: a batch can name an event an earlier batch already reported (a rewind replays its stream), so
adding up `EventCount` can overshoot the events actually applied. To wait until something has been applied, count
distinct `EventIds` per perspective and stream:

```csharp{title="Waiting for distinct applies" description="Count distinct EventIds per (perspective, stream), not a sum of EventCount" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "Events", "Testing"] tests=["PerspectiveWorkerDeepPathDrainTests.DrainMode_ProcessedHook_NamesOnlyTheEventsTheBatchAppliedAsync", "PerspectiveWorkerDeepPathReplayTests.Worker_RewindWithReplayReader_PrependsPendingReplayEventsOnceAsync"]}
var applied = new ConcurrentDictionary<(string Perspective, Guid Stream), ConcurrentDictionary<Guid, byte>>();

worker.OnPerspectiveEventProcessed += e => {
  var ids = applied.GetOrAdd((e.PerspectiveName, e.StreamId), _ => new());
  foreach (var id in e.EventIds) {
    ids.TryAdd(id, 0);
  }
};
```

:::new
`PerspectiveEventProcessedEvent.EventIds` (#2237). A wait that summed `EventCount` could be met by reports that were
not new applies while another stream's apply was still pending.
:::

### Database Queries

**Check cursor status** (status is a flags value: 1=Processing, 2=Completed, 4=Failed, 8=CatchingUp, 32=RewindRequired):
```sql{title="Database Queries" description="Check cursor status:" category="Implementation" difficulty="BEGINNER" tags=["Operations", "Workers", "Database", "Queries"]}
SELECT
  perspective_name,
  COUNT(*) FILTER (WHERE status & 1 = 1) AS processing,
  COUNT(*) FILTER (WHERE status & 2 = 2) AS completed,
  COUNT(*) FILTER (WHERE status & 4 = 4) AS failed,
  COUNT(*) FILTER (WHERE status & 8 = 8) AS catching_up
FROM wh_perspective_cursors
GROUP BY perspective_name;
```

**Find failed cursors**:
```sql{title="Database Queries (2)" description="Find failed cursors:" category="Implementation" difficulty="BEGINNER" tags=["Operations", "Workers", "Database", "Queries"]}
SELECT stream_id, perspective_name, error, processed_at
FROM wh_perspective_cursors
WHERE status & 4 = 4
ORDER BY processed_at DESC;
```

**Check pending / leased event work**:
```sql{title="Database Queries (3)" description="Check pending perspective event work:" category="Implementation" difficulty="BEGINNER" tags=["Operations", "Workers", "Database", "Queries"]}
SELECT perspective_name,
  COUNT(*)                                   AS pending_rows,
  COUNT(*) FILTER (WHERE instance_id IS NOT NULL
                     AND lease_expiry > NOW()) AS leased,
  MAX(attempts)                              AS max_attempts
FROM wh_perspective_events
GROUP BY perspective_name;
```

**Check worker health**:
```sql{title="Database Queries (4)" description="Check worker health:" category="Implementation" difficulty="BEGINNER" tags=["Operations", "Workers", "Database", "Queries"]}
SELECT instance_id, service_name, last_heartbeat_at,
  NOW() - last_heartbeat_at AS time_since_heartbeat
FROM wh_service_instances
ORDER BY last_heartbeat_at DESC;
```

---

## Best Practices

### DO ✅

- ✅ **Register via `AddWhizbang()`** - channel dependencies are wired automatically
- ✅ **Track errors** - monitor `wh_perspective_cursors.error` and `wh_perspective_events.attempts`
- ✅ **Monitor dead letters** - alert on `wh_dead_letters` growth
- ✅ **Use appropriate lease duration** - balance fault tolerance, processing time, and dedup retention
- ✅ **Configure batch size** - tune `PerspectiveBatchSize` for your workload
- ✅ **Use `DebugMode`** - keep completed rows for troubleshooting in non-production
- ✅ **Use the processing hooks in tests** - `OnWorkProcessingIdle` / `OnBatchCycleComplete` instead of `Task.Delay`

### DON'T ❌

- ❌ Set lease duration too short (thrashing, reclaim of live work, short dedup window)
- ❌ Set lease duration too long (slow recovery from crashes)
- ❌ Ignore failed cursors (silent data staleness)
- ❌ Process perspective events outside the worker (breaks coordination and dedup)
- ❌ Manually modify cursor or event rows (breaks consistency)
- ❌ Register multiple services with the same `IServiceInstanceProvider.InstanceId` (see Troubleshooting)

---

## Troubleshooting

### Problem: Perspectives Not Materializing

**Symptoms**: `wh_perspective_events` rows accumulate; perspective tables stay empty.

**Causes**:
1. `ClaimWorker` not running or disabled (`ClaimWorkerOptions.Enabled = false`)
2. Schema gate never opened (migrations failed — see [Database Readiness](database-readiness.md))
3. `IPerspectiveRunnerRegistry` not registered / no runner for the perspective name
4. Channel dependencies missing (worker throws `InvalidOperationException` on startup)

**Solution**:
```csharp{title="Problem: Perspectives Not Materializing" description="Checklist" category="Implementation" difficulty="BEGINNER" tags=["Operations", "Workers", "Problem:", "Checkpoints"] unverified="worker config/DI wiring — not exercised by a test"}
// 1. Use AddWhizbang() — registers ClaimWorker, PerspectiveWorker, flush workers, channels
builder.Services.AddWhizbang(/* ... */);

// 2. Ensure perspective runners are registered (source-generated)
builder.Services.AddPerspectiveRunners();

// 3. Check logs for missing runners
// "No IPerspectiveRunner found for perspective {PerspectiveName}"
```

### Problem: Duplicate Processing

**Symptoms**: Same event applied multiple times, tag hooks firing repeatedly (~5 minutes apart).

**Causes**:
1. Batched completion window — SQL re-delivers events before completions are acknowledged
2. Lease duration too short — events reclaimed by another instance before completion
3. Clock skew between database and application servers

**Solution**:

The built-in `ProcessedEventCache` automatically prevents duplicate `Apply` calls. See [Event Deduplication](#event-deduplication) for details.

If duplicates persist, check:

```csharp{title="Problem: Duplicate Processing" description="Demonstrates problem: Duplicate Processing" category="Implementation" difficulty="BEGINNER" tags=["Operations", "Workers", "Problem:", "Duplicate"] unverified="worker config/DI wiring — not exercised by a test"}
// 1. Register a dedup observer to confirm dedup is working
builder.Services.AddSingleton<IProcessedEventCacheObserver, MetricsDedupObserver>();

// 2. Increase lease duration if needed (also increases dedup retention)
builder.Services.Configure<PerspectiveWorkerOptions>(options => {
  options.LeaseSeconds = 600;  // 10 minutes
});

// 3. Check database server time vs application server time
// SELECT NOW();  -- Database time
// Console.WriteLine(DateTimeOffset.UtcNow);  -- Application time
```

### Problem: Failed Work Accumulating

**Symptoms**: Rising `attempts` on `wh_perspective_events` rows; failed cursors; dead letters appearing.

**Causes**:
1. Perspective runner throwing exceptions (bad data, null references)
2. Database connection issues during apply
3. Timeout during processing

**Solution**:
```sql{title="Problem: Failed Work Accumulating" description="Find most common errors" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "Problem:", "Failed"]}
-- Most common cursor errors
SELECT error, COUNT(*) AS count
FROM wh_perspective_cursors
WHERE status & 4 = 4
GROUP BY error
ORDER BY count DESC;

-- Rows nearing the dead-letter threshold (default MaxPerspectiveEventAttempts = 10)
SELECT stream_id, perspective_name, event_id, attempts, error
FROM wh_perspective_events
WHERE attempts >= 5
ORDER BY attempts DESC;
```

Fix the underlying issue; remaining rows retry automatically. Rows that exceeded the attempt cap are in `wh_dead_letters` and flow through the dead-letter recovery workers.

### Problem: Only One Service Processing Work (Multi-Service Setup)

:::new{type="fix" version="v0.1.1"}
**FIXED IN v0.1.1**: This issue was resolved by ensuring all SQL migrations properly qualify `wh_active_streams` table references with the `__SCHEMA__` placeholder. Each service now has schema-qualified `wh_active_streams` tables (e.g., `inventory.wh_active_streams`, `bff.wh_active_streams`), allowing multiple services to independently process the same streams, matching Azure Service Bus behavior where each service has its own subscription.

**Historical Context**: Earlier versions had unqualified `wh_active_streams` references causing a "last writer wins" race condition where both services would update a shared table, leaving only the last writer with stream ownership.

**Affected functions** (current migration numbering): 007 (table creation), 020 (store_outbox_messages), 021 (store_inbox_messages), 023 (cleanup_completed_streams), 024-026 (claim_orphaned_*), 027 (claim_orphaned_perspective_events).
:::

**Symptoms**: In a multi-service setup (e.g., InventoryWorker and BFF), only one service processes perspective work while the other remains idle. Perspective tables for the idle service remain empty.

**Causes**:
1. **Shared instance ID** - Multiple services using the same `IServiceInstanceProvider.InstanceId`
2. Work coordinator treats multiple services as a single instance
3. Only one service claims and processes work

**Diagnostic Steps**:
```csharp{title="Problem: Only One Service Processing Work (Multi-Service" description="Diagnostic Steps:" category="Implementation" difficulty="BEGINNER" tags=["Operations", "Workers", "Problem:", "Only"] unverified="worker config/DI wiring — not exercised by a test"}
// Enable diagnostic logging to check instance IDs
builder.Logging.SetMinimumLevel(LogLevel.Debug);

// Check logs for instance ID collision
// Look for: "Perspective worker starting: Instance {InstanceId} ({ServiceName}@{HostName})"
// If multiple services show the same InstanceId, you have a collision
```

**Solution**:
```csharp{title="Problem: Only One Service Processing Work (Multi-Service" description="Problem: Only One Service Processing Work (Multi-Service" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "Problem:", "Only"] unverified="counter-example — shared-instance-ID collision (WRONG) contrasted with unique per-service instance IDs (CORRECT)"}
// WRONG: Shared instance ID (causes collision)
private readonly Guid _sharedInstanceId = Guid.CreateVersion7();
builder.Services.AddSingleton<IServiceInstanceProvider>(sp =>
  new TestServiceInstanceProvider(_sharedInstanceId, "InventoryWorker"));  // Same ID for both!

// CORRECT: Unique instance IDs per service
private readonly Guid _inventoryInstanceId = Guid.CreateVersion7();
private readonly Guid _bffInstanceId = Guid.CreateVersion7();

// InventoryWorker host
inventoryBuilder.Services.AddSingleton<IServiceInstanceProvider>(sp =>
  new TestServiceInstanceProvider(_inventoryInstanceId, "InventoryWorker"));

// BFF host
bffBuilder.Services.AddSingleton<IServiceInstanceProvider>(sp =>
  new TestServiceInstanceProvider(_bffInstanceId, "BFF.API"));
```

**Verification**:
```sql{title="Problem: Only One Service Processing Work (Multi-Service" description="Verification:" category="Implementation" difficulty="INTERMEDIATE" tags=["Operations", "Workers", "Problem:", "Only"]}
-- Check that both services are active
SELECT instance_id, service_name, last_heartbeat_at
FROM wh_service_instances
WHERE service_name IN ('InventoryWorker', 'BFF.API')
ORDER BY service_name;

-- Should show TWO distinct instance_id values (one per service)
```

**Related**: This issue commonly occurs in test fixtures where multiple services share a single test host. In production, each service typically runs in its own process with a unique instance ID.

---

## Further Reading

**Related Workers**:
- [Execution Lifecycle](execution-lifecycle.md) - Startup/shutdown coordination
- [Database Readiness](database-readiness.md) - Schema-ready gating
- [Lease Semantics](process-work-batch-lease-semantics.md) - Claiming and lease details

**Core Concepts**:
- [Perspectives](../../fundamentals/perspectives/perspectives.md) - What perspectives are
- [Perspective Discovery](../../extending/source-generators/perspective-discovery.md) - Compile-time discovery

**Messaging**:
- [Work Coordinator](../../messaging/work-coordinator.md) - Atomic batch processing
- [Outbox Pattern](../../messaging/outbox-pattern.md) - Reliable event publishing

**Data Access**:
- [Event Store](../../data/event-store.md) - Event sourcing and replay
- [Perspectives Storage](../../data/perspectives-storage.md) - Read model schema design

**Extensibility**:
- [Custom Perspectives](../../extending/extensibility/custom-perspectives.md) - Advanced perspective patterns

---

*Version 1.0.0 - Foundation Release | Last Updated: 2026-07-16*

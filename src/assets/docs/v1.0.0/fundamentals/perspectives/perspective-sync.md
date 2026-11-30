---
title: Perspective Synchronization
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Core Concepts
order: 4
description: >-
  Read-your-writes consistency for perspectives - wait for perspective updates
  before querying to ensure handlers see their own changes
tags: >-
  perspectives, synchronization, read-your-writes, consistency, lenses, sync,
  awaiter, debugger-aware
codeReferences:
  - src/Whizbang.Core/Perspectives/Sync/SyncFilter.cs
  - src/Whizbang.Core/Perspectives/Sync/IPerspectiveSyncAwaiter.cs
  - src/Whizbang.Core/Perspectives/Sync/PerspectiveSyncAwaiter.cs
  - src/Whizbang.Core/Perspectives/Sync/PerspectiveSyncOptions.cs
  - src/Whizbang.Core/Perspectives/Sync/SyncInquiry.cs
  - src/Whizbang.Core/Perspectives/Sync/SyncInquiryResult.cs
  - src/Whizbang.Core/Perspectives/Sync/IScopedEventTracker.cs
  - src/Whizbang.Core/Perspectives/Sync/ISyncEventTracker.cs
  - src/Whizbang.Core/Perspectives/Sync/SyncEventTracker.cs
  - src/Whizbang.Core/Perspectives/Sync/ITrackedEventTypeRegistry.cs
  - src/Whizbang.Core/Perspectives/Sync/TrackedEventTypeRegistry.cs
  - src/Whizbang.Core/Perspectives/Sync/IEventCompletionAwaiter.cs
  - src/Whizbang.Core/Perspectives/Sync/EventCompletionAwaiter.cs
  - src/Whizbang.Core/Lenses/ISyncAwareLensQuery.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Perspectives/Sync/PerspectiveSyncAwaiterTests.cs
  - tests/Whizbang.Core.Component.Tests/Perspectives/Sync/SyncEventTrackerTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/Sync/SyncFilterBuilderTests.cs
  - tests/Whizbang.Core.Component.Tests/Perspectives/Sync/EventCompletionAwaiterTests.cs
  - tests/Whizbang.Core.Component.Tests/Perspectives/Sync/ScopedEventTrackerTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/Sync/SyncInquiryTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/Sync/SyncContextTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/Sync/TrackedEventTypeRegistryTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/Sync/AwaitPerspectiveSyncAttributeTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Lenses/SyncAwareLensQueryTests.cs
lastMaintainedCommit: '01f07906'
---

# Perspective Synchronization

**Perspective Synchronization** enables **read-your-writes consistency** for perspectives. When a handler emits events, it can wait for perspectives to process those events before querying, ensuring the handler sees its own changes.

:::updated
This is the comprehensive guide for perspective synchronization. For a quick reference covering just `SyncInquiry`, `SyncInquiryResult`, and `PerspectiveSyncAwaiter`, see [Perspective Sync (Quick Reference)](sync.md).
:::

## The Problem {#problem}

In event-sourced systems, perspective updates happen asynchronously via background workers. This creates a delay (typically 2-30 seconds) where perspectives aren't yet queryable:

```mermaid{caption="Read-your-writes gap — a perspective update lags the event by seconds, so a later handler can query the read model before it reflects the event."}
flowchart TD
    HandlerA["Handler A emits OrderCreatedEvent"]
    EventStore["Event Store<br/>(Event stored immediately)"]
    Worker["Perspective Worker<br/>(Updates perspective async)"]
    HandlerB["Handler B queries OrderPerspective<br/>(May not see the order!)"]

    HandlerA --> EventStore
    EventStore -->|"2-30 second gap"| Worker
    Worker --> HandlerB

    style HandlerB fill:#f8d7da,stroke:#dc3545,stroke-width:2px
```

**The solution**: Wait for perspective synchronization before querying.

---

## Core Components {#core-components}

### SyncFilter - Fluent Filter Builder {#sync-filter}

Build synchronization filters with fluent AND/OR logic:

```csharp{title="SyncFilter - Fluent Filter Builder" description="Build synchronization filters with fluent AND/OR logic:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "SyncFilter", "Fluent"] tests=["SyncFilterBuilderTests.SyncFilter_CurrentScope_CreatesBuilderAsync", "SyncFilterBuilderTests.SyncFilter_ForEventTypes_Generic_CreatesBuilderAsync", "SyncFilterBuilderTests.SyncFilterBuilder_AndEventTypes_3Generic_AddsEventTypeFilterAsync", "SyncFilterBuilderTests.SyncFilterBuilder_OrEventTypes_Generic_AddsEventTypeFilterAsync"]}
using Whizbang.Core.Perspectives.Sync;

// Wait for all events in current scope
var options = SyncFilter.CurrentScope().Build();

// Wait for specific event types
var options = SyncFilter.ForEventTypes<OrderCreatedEvent>().Build();

// Wait for events on a specific stream (supports up to 10 event types)
var options = SyncFilter.ForStream(orderId)
    .AndEventTypes<OrderCreatedEvent, OrderUpdatedEvent, OrderShippedEvent>()
    .Build();

// OR logic - wait for either event type
var options = SyncFilter.ForEventTypes<OrderCreatedEvent>()
    .OrEventTypes<OrderCancelledEvent>()
    .Build();
```

### Database-Based Sync {#database-sync}

Perspective sync uses **database queries** to check if events have been processed. This works reliably across all deployment scenarios:

- Single instance deployments
- Multi-instance/scaled deployments
- Load-balanced environments
- Blue-green deployments

Each check is one read-only call, `IWorkCoordinator.ResolveSyncInquiriesAsync` (the `resolve_sync_inquiries` SQL function). It takes the tracked events grouped by stream and returns, per stream, how many are still pending versus processed for the perspective, so a check costs one round-trip no matter how many events are tracked.

### ISyncEventTracker {#event-tracking}

The `ISyncEventTracker` interface tracks events emitted during a scope for synchronization purposes.

### Explicit EventId Tracking {#explicit-event-tracking}

When events are emitted within a scope, the `IScopedEventTracker` immediately captures their EventIds. This enables **explicit EventId tracking** for sync operations:

```mermaid{caption="Explicit EventId tracking — the scope captures each emitted EventId, sends it as ExpectedEventIds, and IsFullySynced holds until every expected id appears in ProcessedEventIds." tests=["ScopedEventTrackerTests.ScopedEventTracker_TrackEmittedEvent_AddsToTrackedEventsAsync", "SyncInquiryTests.SyncInquiryResult_WithExpectedEventIds_AllProcessed_IsFullySyncedAsync"]}
flowchart TD
    Handler["Handler emits OrderCreatedEvent"]
    Tracker["IScopedEventTracker<br/>[eventId: abc123]<br/>(Captures EventId immediately)"]
    Inquiry["Sync Inquiry to Database<br/>(Sends ExpectedEventIds=[abc123])"]
    Evaluation["IsFullySynced Evaluation<br/>(Checks: Are ALL expected events<br/>in ProcessedEventIds?)"]

    Handler --> Tracker
    Tracker --> Inquiry
    Inquiry --> Evaluation
```

This prevents **false positives** when events are still in the outbox and haven't reached the perspective table yet. The sync awaiter compares explicit EventIds rather than just checking `PendingCount == 0`.

#### Cross-Scope Sync with `[AwaitPerspectiveSync]` {#cross-scope-sync}

When using `[AwaitPerspectiveSync]` attributes, the incoming event being processed was emitted in a **different scope** (the original command handler). The attribute handler automatically passes the incoming event's ID to `WaitForStreamAsync`:

```mermaid{caption="Cross-scope [AwaitPerspectiveSync] — the receptor passes the incoming event's EventId to WaitForStreamAsync so it waits for that specific event, not just any stream activity." tests=["PerspectiveSyncAwaiterTests.WaitForStreamAsync_WithExplicitEventId_DoesNotSetDiscoverFlagAsync", "PerspectiveSyncAwaiterTests.WaitForStreamAsync_WithExplicitEventIdAndSingletonTracker_UsesExplicitIdAsync"]}
flowchart LR
    subgraph ScopeA["Scope A (Command Handler)"]
        Emitter["emits OrderCreatedEvent<br/>EventId = abc123"]
    end

    subgraph ScopeB["Scope B (Receptor)"]
        Receptor["[AwaitPerspectiveSync]<br/>handles OrderCreated<br/>waits for abc123"]
        Wait["WaitForStreamAsync<br/>eventIdToAwait=abc123"]
        Receptor --> Wait
    end

    Emitter --> Receptor
```

This ensures the receptor waits for **the specific event it's processing**, not just any events on the stream. Without this, cross-scope sync would fail because:
1. The receptor's scope tracker has no events (they were emitted elsewhere)
2. A stream-wide query would return `PendingCount = 0` (no rows in perspective table yet)
3. `IsFullySynced` would incorrectly return `true`

#### SyncInquiryResult Properties

| Property | Description |
|----------|-------------|
| `PendingCount` | Number of events pending processing |
| `ProcessedCount` | Number of events already processed |
| `ProcessedEventIds` | Array of EventIds that have been processed |
| `ExpectedEventIds` | Array of EventIds we expect to be processed |
| `IsFullySynced` | True when ALL expected events are processed |

#### IsFullySynced Property {#is-fully-synced}

The `IsFullySynced` property evaluates:
- If `ExpectedEventIds` is set: All expected IDs must be in `ProcessedEventIds`
- Otherwise: Falls back to `PendingCount == 0` (stream-wide query)

### Type Registry System {#type-registry}

The type registry system automatically discovers which event types each perspective tracks, enabling the sync system to know which perspectives need to process a given event.

#### ITrackedEventTypeRegistry

The registry interface provides a simple API to query tracked event types:

```csharp{title="ITrackedEventTypeRegistry" description="The registry interface provides a simple API to query tracked event types:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "ITrackedEventTypeRegistry"] tests=["TrackedEventTypeRegistryTests.ShouldTrack_RegisteredType_ReturnsTrueAsync", "TrackedEventTypeRegistryTests.GetPerspectiveName_RegisteredType_ReturnsPerspectiveNameAsync", "TrackedEventTypeRegistryTests.GetPerspectiveNames_MultiplePerspectives_ReturnsAllAsync"]}
public interface ITrackedEventTypeRegistry {
  /// <summary>
  /// Checks if the given event type should be tracked for sync.
  /// </summary>
  bool ShouldTrack(Type eventType);

  /// <summary>
  /// Gets the first perspective name that tracks this event type.
  /// </summary>
  string? GetPerspectiveName(Type eventType);

  /// <summary>
  /// Gets all perspective names that track this event type.
  /// </summary>
  IReadOnlyList<string> GetPerspectiveNames(Type eventType);
}
```

#### TrackedEventTypeRegistry Implementation

The default implementation supports two modes:

**Static Mode** - Uses a dictionary provided at construction:

```csharp{title="TrackedEventTypeRegistry Implementation" description="Static Mode - Uses a dictionary provided at construction:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "TrackedEventTypeRegistry", "Implementation"] tests=["TrackedEventTypeRegistryTests.Constructor_WithArrayMappings_RegistersTypesAsync"]}
// Explicit mappings
var mappings = new Dictionary<Type, string[]> {
  [typeof(OrderCreatedEvent)] = ["OrderPerspective", "ReportingPerspective"],
  [typeof(PaymentProcessedEvent)] = ["PaymentPerspective"]
};

var registry = new TrackedEventTypeRegistry(mappings);
```

**Dynamic Mode** - Reads from `SyncEventTypeRegistrations` (default):

```csharp{title="TrackedEventTypeRegistry Implementation (2)" description="Dynamic Mode - Reads from SyncEventTypeRegistrations (default):" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "TrackedEventTypeRegistry", "Implementation"] tests=["TrackedEventTypeRegistryTests.Constructor_DefaultEmpty_CreatesEmptyRegistryAsync"]}
// Registered via AddWhizbang() - reads from static registrations
var registry = new TrackedEventTypeRegistry();

// Supports module initializers that register after construction
```

The dynamic mode enables source-generated code to register mappings after the registry is constructed, supporting module initializers and split compilation.

### Automatic Type Registration {#auto-registration}

The `SyncEventTypeRegistrations` class provides a static, thread-safe registry for event type mappings. Source generators populate this registry during static initialization.

#### How Auto-Registration Works

```
1. Source Generator Scans Code
   ↓
   [AwaitPerspectiveSync(typeof(OrderPerspective), EventTypes = [typeof(OrderCreatedEvent)])]
   public class NotificationHandler : IReceptor<OrderCreatedEvent> { }
   ↓
2. Generator Emits Registration Code
   ↓
   [ModuleInitializer]
   internal static void InitializeSyncEventTypeRegistry() {
     SyncEventTypeRegistrations.Register(typeof(OrderCreatedEvent), "OrderPerspective");
   }
   ↓
3. Module Initializer Runs at Startup
   ↓
4. TrackedEventTypeRegistry Reads Mappings
```

#### SyncEventTypeRegistryGenerator

The source generator (`SyncEventTypeRegistryGenerator`) discovers all `[AwaitPerspectiveSync]` attributes and generates registration code:

```csharp{title="SyncEventTypeRegistryGenerator" description="The source generator (SyncEventTypeRegistryGenerator) discovers all [AwaitPerspectiveSync] attributes and generates" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "SyncEventTypeRegistryGenerator"] unverified="generated-code illustration — SyncEventTypeRegistryGenerator output, not exercised by a runtime test"}
// Input: Attribute on receptor
[AwaitPerspectiveSync(typeof(OrderPerspective),
    EventTypes = [typeof(OrderCreatedEvent), typeof(OrderUpdatedEvent)])]
public class Handler : IReceptor<OrderCreatedEvent> { }

// Output: Generated registration (SyncEventTypeRegistry.g.cs)
[ModuleInitializer]
internal static void InitializeSyncEventTypeRegistry() {
  SyncEventTypeRegistrations.Register(
      typeof(global::MyApp.OrderCreatedEvent),
      "MyApp.OrderPerspective");
  SyncEventTypeRegistrations.Register(
      typeof(global::MyApp.OrderUpdatedEvent),
      "MyApp.OrderPerspective");
}
```

**No event types listed.** An attribute with no `EventTypes` (absent, `null` or empty) registers the event types its
perspective applies, single-stream or global. It used to register none, so nothing was tracked and the wait returned
at once having waited for nothing (#2640).

**Key Features**:
- Fully qualified type names prevent ambiguity
- CLR format for perspective names (`Namespace.Type` or `Namespace.Parent+Nested`)
- Multiple perspectives can track the same event type
- Thread-safe concurrent registration

For more details, see the [Source Generators](../../extending/source-generators/receptor-discovery.md) documentation.

### Event Tracker Implementation {#tracker-implementation}

`SyncEventTracker` is the singleton implementation of `ISyncEventTracker`. It provides thread-safe, cross-scope event tracking. Tracked entries are indexed by event id, then perspective, under one short lock, so whether an event is still pending on any perspective is a lookup, not a scan of every tracked entry; waiters are signaled outside the lock, always after the entry they wait on was removed.

#### Architecture

The tracker maintains three tracking modes:

**1. Per-Perspective Tracking**

Events are keyed by `(EventId, PerspectiveName)` to allow the same event to be tracked for multiple perspectives:

```csharp{title="Architecture" description="Events are keyed by (EventId, PerspectiveName) to allow the same event to be tracked for multiple perspectives:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Architecture"] tests=["SyncEventTrackerTests.TrackEvent_SameEventIdForMultiplePerspectives_TracksEachSeparatelyAsync"]}
// Internal structure: event id -> perspective name -> entry
Dictionary<Guid, Dictionary<string, TrackedSyncEvent>>

// Example entries:
(abc123, "OrderPerspective")   → TrackedSyncEvent
(abc123, "ReportingPerspective") → TrackedSyncEvent
```

**2. Perspective-Specific Waiters**

Used by `IPerspectiveSyncAwaiter` to wait for a single perspective:

```csharp{title="Architecture (2)" description="Used by IPerspectiveSyncAwaiter to wait for a single perspective:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Architecture"] tests=["SyncEventTrackerTests.WaitForPerspectiveEventsAsync_SignalsWhenSpecificPerspectiveProcessedAsync", "SyncEventTrackerTests.WaitForPerspectiveEventsAsync_DoesNotSignalWhenOtherPerspectiveProcessedAsync"]}
await tracker.WaitForPerspectiveEventsAsync(
    eventIds: [eventId],
    perspectiveName: "OrderPerspective",
    timeout: TimeSpan.FromSeconds(5)
);
```

**3. All-Perspectives Waiters**

Used by `IEventCompletionAwaiter` to wait for all perspectives:

```csharp{title="Architecture (3)" description="Used by IEventCompletionAwaiter to wait for all perspectives:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Architecture"] tests=["SyncEventTrackerTests.WaitForAllPerspectivesAsync_SignalsOnlyWhenAllPerspectivesDoneAsync", "SyncEventTrackerTests.WaitForAllPerspectivesAsync_TimeoutsWhenNotAllPerspectivesProcessedAsync"]}
await tracker.WaitForAllPerspectivesAsync(
    eventIds: [eventId],
    timeout: TimeSpan.FromSeconds(30)
);
```

#### Entries this instance never applies {#stale-entries}
{verified: SyncEventTrackerStaleSweepTests.CleanupStaleEntries_RemovesAnEntryOnlyOnceTheInjectedClockPassesItsAgeAsync, SyncEventTrackerStaleSweepTests.CleanupStaleEntries_SignalsTheWaitersOfTheEntriesItEndsAsync, InProcessTrackerSweepWorkerTests.Tick_EndsStaleSyncAndLifecycleEntries_OnTheInjectedClockAsync}

An entry leaves when this instance's perspective worker applies the event. When the perspective runs on another
instance or service, or the event fails or is dead-lettered, nothing here applies it. The host-wide
[in-process tracker sweep](../lifecycle/lifecycle-coordinator#stale-tracking-cleanup) then ends it: once a minute it
removes every entry older than five minutes and releases its waiters. That is far above any sync wait's timeout
(seconds by default), so no live wait is released early. `SyncEventTracker` ages its entries on the injected
`TimeProvider` (the system clock when none is given).

:::updated
The tracker's stale sweep used to have no caller and every removal scanned the whole key set, so a service whose
tracked events were applied elsewhere held one entry per event for the life of the process, at a cost that grew with
the map.
:::

#### Thread-Safe Completion

The tracker uses `TaskCompletionSource<bool>` with race condition protection:

```csharp{title="Thread-Safe Completion" description="The tracker uses TaskCompletionSource<bool> with race condition protection:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Thread-Safe", "Completion"] tests=["SyncEventTrackerTests.WaitForPerspectiveEventsAsync_RaceConditionFix_SignalsWhenProcessedBeforeRegistrationCompleteAsync"]}
// Registering a waiter (inner dictionary keyed by AwaiterId for O(1) cleanup)
var tcs = new TaskCompletionSource<bool>(
    TaskCreationOptions.RunContinuationsAsynchronously);

var waiters = _perspectiveWaiters.GetOrAdd(
    (eventId, perspectiveName),
    _ => new ConcurrentDictionary<Guid, TaskCompletionSource<bool>>());

waiters[awaiterId] = tcs;

// Race condition fix: Check again after registering
if (!_trackedEvents.ContainsKey((eventId, perspectiveName))) {
  tcs.TrySetResult(true);  // Event already processed
}

await tcs.Task;
```

**Why this matters**: If `MarkProcessedByPerspective` runs between the initial check and registering the waiter, the event is already processed but the TCS wasn't signaled. The second check catches this and signals immediately, avoiding a timeout.

#### Completion Semantics

**MarkProcessedByPerspective** - Per-perspective completion:

```csharp{title="Completion Semantics" description="MarkProcessedByPerspective - Per-perspective completion:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Completion", "Semantics"] tests=["SyncEventTrackerTests.MarkProcessedByPerspective_OnlyRemovesSpecificPerspective_LeavesOtherPerspectivesAsync"]}
tracker.MarkProcessedByPerspective(
    eventIds: [eventId],
    perspectiveName: "OrderPerspective");

// Removes only (eventId, "OrderPerspective")
// Still tracked: (eventId, "ReportingPerspective")
```

**Signaling Logic**:
1. Remove `(eventId, perspectiveName)` entry
2. Signal perspective-specific waiters
3. If NO entries remain for `eventId`, signal all-perspectives waiters

### Sync Context and Accessor {#sync-context}

The `SyncContext` provides handlers with information about the perspective sync that was performed before invocation.

#### SyncContext Properties

```csharp{title="SyncContext Properties" description="SyncContext Properties" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "SyncContext", "Properties"] tests=["SyncContextTests.SyncContext_StoresAllPropertiesAsync", "SyncContextTests.SyncContext_IsSuccess_TrueWhenSyncedAsync", "SyncContextTests.SyncContext_IsTimedOut_TrueOnlyWhenTimedOutAsync"]}
public sealed class SyncContext {
  public Guid StreamId { get; init; }
  public Type PerspectiveType { get; init; }
  public SyncOutcome Outcome { get; init; }
  public int EventsAwaited { get; init; }
  public TimeSpan ElapsedTime { get; init; }

  // Convenience properties
  public bool IsSuccess => Outcome == SyncOutcome.Synced;
  public bool IsTimedOut => Outcome == SyncOutcome.TimedOut;
  public string? FailureReason { get; init; }
}
```

#### Using SyncContext in Handlers

Inject `SyncContext` to access sync results (particularly useful with `FireAlways` behavior):

```csharp{title="Using SyncContext in Handlers" description="Inject SyncContext to access sync results (particularly useful with FireAlways behavior):" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Using", "SyncContext"] unverified="consumer handler illustration — GetOrderHandler injecting SyncContext with FireAlways, not a library-API assertion"}
[AwaitPerspectiveSync(typeof(OrderPerspective),
    FireBehavior = SyncFireBehavior.FireAlways)]
public class GetOrderHandler : IReceptor<GetOrderQuery, Order?> {
  private readonly ILensQuery<Order> _orderLens;
  private readonly ILogger<GetOrderHandler> _logger;
  private readonly SyncContext? _syncContext;

  public GetOrderHandler(
      ILensQuery<Order> orderLens,
      ILogger<GetOrderHandler> logger,
      SyncContext? syncContext = null) {
    _orderLens = orderLens;
    _logger = logger;
    _syncContext = syncContext;
  }

  public async Task<Order?> HandleAsync(GetOrderQuery query, CancellationToken ct) {
    if (_syncContext?.IsTimedOut == true) {
      _logger.LogWarning(
          "Perspective sync timed out after {Elapsed}ms, returning potentially stale data",
          _syncContext.ElapsedTime.TotalMilliseconds);
      // Return potentially stale data or throw
    }

    if (_syncContext?.IsSuccess == true) {
      _logger.LogDebug(
          "Perspective synced successfully ({EventCount} events in {Elapsed}ms)",
          _syncContext.EventsAwaited,
          _syncContext.ElapsedTime.TotalMilliseconds);
    }

    return await _orderLens.GetByIdAsync(query.OrderId, ct);
  }
}
```

#### ISyncContextAccessor

The accessor provides ambient access to the current sync context:

```csharp{title="ISyncContextAccessor" description="The accessor provides ambient access to the current sync context:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "ISyncContextAccessor"] tests=["SyncContextAccessorTests.Current_CanSetAndGetValueAsync", "SyncContextAccessorTests.CurrentContext_CanSetAndGetValueAsync", "SyncContextAccessorTests.Instance_And_Static_ShareSameContextAsync"]}
public interface ISyncContextAccessor {
  SyncContext? Current { get; set; }
}

public class SyncContextAccessor : ISyncContextAccessor {
  private static readonly AsyncLocal<SyncContextHolder> _syncContextCurrent = new();

  // Static accessor for singleton services
  public static SyncContext? CurrentContext { get; set; }

  // Instance accessor for scoped services
  public SyncContext? Current { get; set; }
}
```

**Usage Patterns**:

**Scoped Services** - Inject `ISyncContextAccessor`:

```csharp{title="ISyncContextAccessor - MyService" description="Scoped Services - Inject ISyncContextAccessor:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "ISyncContextAccessor"] tests=["SyncContextAccessorTests.Current_CanSetAndGetValueAsync"]}
public class MyService {
  private readonly ISyncContextAccessor _syncContextAccessor;

  public void DoWork() {
    var context = _syncContextAccessor.Current;
    if (context?.IsSuccess == true) {
      // Handle success
    }
  }
}
```

**Singleton Services** - Use static accessor:

```csharp{title="ISyncContextAccessor - MySingletonService" description="Singleton Services - Use static accessor:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "ISyncContextAccessor"] tests=["SyncContextAccessorTests.CurrentContext_CanSetAndGetValueAsync"]}
public class MySingletonService {
  public void DoWork() {
    var context = SyncContextAccessor.CurrentContext;
    if (context?.IsSuccess == true) {
      // Handle success
    }
  }
}
```

### Scoped Event Tracker Accessor {#scoped-tracker-accessor}

`ScopedEventTrackerAccessor` provides ambient access to the current scope's `IScopedEventTracker` using `AsyncLocal<T>`.

#### Why AsyncLocal?

**The Problem**: Singleton services (like `Dispatcher`) cannot inject scoped dependencies directly:

```csharp{title="Why AsyncLocal?" description="The Problem: Singleton services (like Dispatcher) cannot inject scoped dependencies directly:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Why", "AsyncLocal?"] unverified="counter-example — intentionally wrong (injecting a scoped dependency into a singleton is a DI error)"}
// ❌ WRONG - DI error
public class Dispatcher {
  public Dispatcher(IScopedEventTracker tracker) { }  // Cannot inject scoped into singleton!
}
```

**The Solution**: Use `AsyncLocal<T>` for ambient access:

```csharp{title="Why AsyncLocal? - Dispatcher" description="The Solution: Use AsyncLocal<T> for ambient access:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Why", "AsyncLocal?"] unverified="illustrative correct-pattern snippet — ambient tracker access from a singleton Dispatcher, not a runtime-asserted example"}
// ✅ CORRECT - Ambient access via AsyncLocal
public class Dispatcher {
  public void Send(IMessage message) {
    var tracker = ScopedEventTrackerAccessor.CurrentTracker;
    if (tracker != null) {
      // Use tracker to record events
    }
  }
}
```

#### Implementation

```csharp{title="Implementation" description="Implementation" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Implementation"] unverified="implementation snippet — ScopedEventTrackerAccessor has no dedicated test in the map"}
public static class ScopedEventTrackerAccessor {
  private static readonly AsyncLocal<IScopedEventTracker?> _current = new();

  public static IScopedEventTracker? CurrentTracker {
    get => _current.Value;
    set => _current.Value = value;
  }
}
```

**Key Properties**:
- Thread-safe via `AsyncLocal<T>` (per async execution context)
- Automatically flows through async/await calls
- Cleared when scope is disposed
- Returns `null` outside of a scope

#### Automatic Lifetime Management

The tracker is automatically set when resolved from a DI scope:

```csharp{title="Automatic Lifetime Management" description="The tracker is automatically set when resolved from a DI scope:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Automatic", "Lifetime"] unverified="DI registration wiring — no behavioral assertion in the sync test suite"}
// In DI registration
services.AddScoped<IScopedEventTracker>(sp => {
  var tracker = new ScopedEventTracker();
  ScopedEventTrackerAccessor.CurrentTracker = tracker;  // Set ambient
  return tracker;
});

// Cleared on scope disposal
```

### Event Tracking Interfaces {#event-tracking}

Two interfaces provide event tracking at different scopes:

#### IScopedEventTracker - Request-Scoped Tracking

Tracks events emitted within the current request/operation scope:

```csharp{title="IScopedEventTracker - Request-Scoped Tracking" description="Tracks events emitted within the current request/operation scope:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "IScopedEventTracker", "Request-Scoped"] tests=["ScopedEventTrackerTests.ScopedEventTracker_TrackEmittedEvent_AddsToTrackedEventsAsync", "ScopedEventTrackerTests.ScopedEventTracker_GetEmittedEvents_WithCurrentScopeFilter_ReturnsAllAsync", "ScopedEventTrackerTests.ScopedEventTracker_AreAllProcessed_WithAllProcessed_ReturnsTrueAsync"]}
public interface IScopedEventTracker {
  // Track event emitted in this scope
  void TrackEmittedEvent(Guid streamId, Type eventType, Guid eventId);

  // Get all events emitted in this scope
  IReadOnlyList<TrackedEvent> GetEmittedEvents();

  // Get events matching a filter
  IReadOnlyList<TrackedEvent> GetEmittedEvents(SyncFilterNode filter);

  // Check if all matching events are processed
  bool AreAllProcessed(SyncFilterNode filter, IReadOnlySet<Guid> processedEventIds);
}
```

**Usage**: Query events within the same request for `SyncFilter.CurrentScope()`:

```csharp{title="IScopedEventTracker - Request-Scoped Tracking (2)" description="Usage: Query events within the same request for `SyncFilter." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "IScopedEventTracker", "Request-Scoped"] unverified="usage illustration combining event-store append and scoped-tracker read, not an isolated tested assertion"}
// Handler emits events
await _eventStore.AppendAsync(streamId, new OrderCreatedEvent());

// Later in same request
var events = _scopedTracker.GetEmittedEvents();
// Returns: [OrderCreatedEvent with its EventId]
```

#### ISyncEventTracker - Cross-Scope Tracking

Singleton service tracking events across all requests:

```csharp{title="ISyncEventTracker - Cross-Scope Tracking" description="Singleton service tracking events across all requests:" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "ISyncEventTracker", "Cross-Scope"] tests=["SyncEventTrackerTests.TrackEvent_AddsToTrackedListAsync", "SyncEventTrackerTests.GetPendingEvents_FiltersByStreamIdAsync", "SyncEventTrackerTests.MarkProcessedByPerspective_OnlyRemovesSpecificPerspective_LeavesOtherPerspectivesAsync", "SyncEventTrackerTests.WaitForPerspectiveEventsAsync_SignalsWhenSpecificPerspectiveProcessedAsync", "SyncEventTrackerTests.WaitForAllPerspectivesAsync_SignalsOnlyWhenAllPerspectivesDoneAsync", "SyncEventTrackerTests.UnregisterAwaiter_RemovesAllTcsForAwaiterAsync"]}
public interface ISyncEventTracker {
  // Track event for perspective sync (cross-scope)
  void TrackEvent(Type eventType, Guid eventId, Guid streamId, string perspectiveName);

  // Get pending events for a specific perspective
  IReadOnlyList<TrackedSyncEvent> GetPendingEvents(
      Guid streamId,
      string perspectiveName,
      Type[]? eventTypes = null);

  // Mark events as processed by specific perspective
  void MarkProcessedByPerspective(IEnumerable<Guid> eventIds, string perspectiveName);

  // Wait for specific perspective (with optional per-awaiter tracking)
  Task<bool> WaitForPerspectiveEventsAsync(
      IReadOnlyList<Guid> eventIds,
      string perspectiveName,
      TimeSpan timeout,
      Guid? awaiterId = null,
      CancellationToken ct = default);

  // Wait for ALL perspectives (with optional per-awaiter tracking)
  Task<bool> WaitForAllPerspectivesAsync(
      IReadOnlyList<Guid> eventIds,
      TimeSpan timeout,
      Guid? awaiterId = null,
      CancellationToken ct = default);

  // Wait for events to be marked as processed
  Task<bool> WaitForEventsAsync(
      IReadOnlyList<Guid> eventIds,
      TimeSpan timeout,
      Guid? awaiterId = null,
      CancellationToken ct = default);

  // Unregister a specific awaiter, cancelling its pending waits
  void UnregisterAwaiter(Guid awaiterId);

  // Also: MarkProcessed(eventIds), GetAllTrackedEventIds(),
  // MarkPerspectiveStreamProcessed(perspectiveName, streamId), and stale-event cleanup
}
```

:::updated
The `awaiterId` parameter and `UnregisterAwaiter` method enable per-awaiter cleanup on cancellation. See [Awaiter Identity](#awaiter-identity).
:::

**Usage**: Cross-request synchronization and event completion:

```csharp{title="ISyncEventTracker - Cross-Scope Tracking (2)" description="Usage: Cross-request synchronization and event completion:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "ISyncEventTracker", "Cross-Scope"] tests=["SyncEventTrackerTests.TrackEvent_AddsToTrackedListAsync", "SyncEventTrackerTests.WaitForPerspectiveEventsAsync_SignalsWhenSpecificPerspectiveProcessedAsync"]}
// Request 1 emits event
_syncTracker.TrackEvent(
    typeof(OrderCreatedEvent),
    eventId,
    streamId,
    "OrderPerspective");

// Request 2 waits for processing (different scope)
await _syncTracker.WaitForPerspectiveEventsAsync(
    [eventId],
    "OrderPerspective",
    TimeSpan.FromSeconds(5));
```

#### Per-Awaiter Cleanup {#per-awaiter-cleanup}

When multiple awaiters wait on the same events and some cancel, the `awaiterId` parameter enables precise cleanup without affecting other awaiters:

```csharp{title="Per-Awaiter Cleanup" description="When multiple awaiters wait on the same events and some cancel, the awaiterId parameter enables precise cleanup without" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Per-Awaiter", "Cleanup"] tests=["SyncEventTrackerTests.WaitForPerspectiveEventsAsync_WithAwaiterId_RegistersCorrectlyAsync", "SyncEventTrackerTests.UnregisterAwaiter_LeavesOtherAwaitersIntactAsync", "SyncEventTrackerTests.UnregisterAwaiter_RemovesAllTcsForAwaiterAsync"]}
var awaiterId = Guid.NewGuid();

// Start waiting with a tracked awaiter ID
var task = _syncTracker.WaitForPerspectiveEventsAsync(
    [eventId], "OrderPerspective", TimeSpan.FromSeconds(30), awaiterId);

// If the awaiter is cancelled (e.g., request aborted), clean up just this awaiter
_syncTracker.UnregisterAwaiter(awaiterId);
// Returns false (cancelled) without affecting other awaiters on the same events
```

Internally, waiter registrations are keyed by `awaiterId` using `ConcurrentDictionary<Guid, TaskCompletionSource<bool>>`, enabling O(1) removal on cancellation.

### Awaiter Identity {#awaiter-identity}

:::new
All awaiter classes implement `IAwaiterIdentity`, providing a unique `AwaiterId` for per-awaiter tracking and cleanup.
:::

```csharp{title="Awaiter Identity" description="Awaiter Identity" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Awaiter", "Identity"] tests=["AwaiterIdentityTests.PerspectiveSyncAwaiter_ImplementsIAwaiterIdentityAsync", "AwaiterIdentityTests.PerspectiveSyncAwaiter_HasNonEmptyAwaiterIdAsync"]}
public interface IAwaiterIdentity {
  Guid AwaiterId { get; }
}
```

Both `IPerspectiveSyncAwaiter` and `IEventCompletionAwaiter` extend this interface:

```csharp{title="Awaiter Identity - IPerspectiveSyncAwaiter" description="Both IPerspectiveSyncAwaiter and IEventCompletionAwaiter extend this interface:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Awaiter", "Identity"] tests=["AwaiterIdentityTests.PerspectiveSyncAwaiter_ImplementsIAwaiterIdentityAsync", "AwaiterIdentityTests.EventCompletionAwaiter_ImplementsIAwaiterIdentityAsync"]}
public interface IPerspectiveSyncAwaiter : IAwaiterIdentity { ... }
public interface IEventCompletionAwaiter : IAwaiterIdentity { ... }
```

The `AwaiterId` is automatically generated at construction and passed to `ISyncEventTracker` wait methods. When an awaiter is cancelled or disposed, `UnregisterAwaiter(AwaiterId)` removes only that awaiter's waiter registrations — other awaiters waiting on the same events are unaffected.

This pattern applies to all awaiter classes in the library, including testing utilities like `MessageAwaiter`, `LifecycleStageAwaiter`, and `MultiHostPerspectiveAwaiter`.

### Explicit Event ID Tracking {#explicit-event-tracking}

The sync system tracks explicit EventIds to prevent false positives when events are still in the outbox.

#### The Problem

Without explicit EventId tracking:

```mermaid{caption="False positive without explicit tracking — while the event is still in the outbox the perspective table has no rows, so a count-only check sees PendingCount = 0 and reports synced prematurely."}
flowchart TD
    Emit["Handler emits OrderCreatedEvent"]
    Outbox["Event stored in outbox (EventId = abc123)"]
    Query["Sync query: #quot;Are there pending events on stream X?#quot;"]
    NoRows["Perspective table has NO rows yet (event still in outbox)"]
    Count["Query returns PendingCount = 0"]
    False["IsFullySynced = true ❌ FALSE POSITIVE!"]

    Emit --> Outbox
    Outbox --> Query
    Query --> NoRows
    NoRows --> Count
    Count --> False

    style False fill:#f8d7da,stroke:#dc3545,stroke-width:2px
```

#### The Solution

Track EventIds explicitly and send them to the database:

```csharp{title="The Solution" description="Track EventIds explicitly and send them to the database:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Solution"] unverified="conceptual four-step walkthrough, not a library-API assertion"}
// 1. Capture EventId when emitted
_scopedTracker.TrackEmittedEvent(streamId, typeof(OrderCreatedEvent), eventId);

// 2. Include in sync inquiry
var inquiry = new SyncInquiry {
  StreamId = streamId,
  PerspectiveName = "OrderPerspective",
  EventIds = [eventId],  // Explicit IDs we're waiting for
  IncludeProcessedEventIds = true
};

// 3. Database checks if EventId is in ProcessedEventIds
var results = await _workCoordinator.ResolveSyncInquiriesAsync([inquiry], ct);
var result = results[0];

// 4. IsFullySynced only true when EventId appears in ProcessedEventIds
return result.ProcessedEventIds.Contains(eventId);
```

#### IncludeProcessedEventIds Option

The `SyncInquiry` includes a flag to request processed EventIds:

```csharp{title="IncludeProcessedEventIds Option" description="The SyncInquiry includes a flag to request processed EventIds:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "IncludeProcessedEventIds", "Option"]}
public sealed record SyncInquiry {
  public required Guid StreamId { get; init; }
  public required string PerspectiveName { get; init; }
  public Guid[]? EventIds { get; init; }             // Optional: check only these events
  public string[]? EventTypeFilter { get; init; }
  public bool IncludePendingEventIds { get; init; }
  public bool IncludeProcessedEventIds { get; init; } // DEFAULT: false — opt in to request EventIds
  public bool DiscoverPendingFromOutbox { get; init; }
  public Guid InquiryId { get; init; } = TrackedGuid.New();
}
```

When `IncludeProcessedEventIds = true`, the database returns:

```csharp{title="IncludeProcessedEventIds Option - SyncInquiryResult" description="When IncludeProcessedEventIds = true, the database returns:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "IncludeProcessedEventIds", "Option"] tests=["SyncInquiryTests.SyncInquiryResult_WithExpectedEventIds_AllProcessed_IsFullySyncedAsync", "SyncInquiryTests.SyncInquiryResult_WithExpectedEventIds_PartiallyProcessed_NotFullySyncedAsync", "SyncInquiryTests.SyncInquiryResult_WithNullExpectedEventIds_FallsBackToPendingCountAsync"]}
public sealed record SyncInquiryResult {
  public required Guid InquiryId { get; init; }
  public Guid StreamId { get; init; }
  public required int PendingCount { get; init; }
  public int ProcessedCount { get; init; }
  public Guid[]? PendingEventIds { get; init; }    // Populated if IncludePendingEventIds
  public Guid[]? ProcessedEventIds { get; init; }  // Actual processed EventIds
  public Guid[]? ExpectedEventIds { get; init; }   // EventIds we're waiting for (set by the awaiter)

  // True only when ALL expected IDs are in ProcessedEventIds
  public bool IsFullySynced => ExpectedEventIds is { Length: > 0 }
      ? ProcessedEventIds is not null && ExpectedEventIds.All(id => ProcessedEventIds.Contains(id))
      : PendingCount == 0;  // Fallback to count-based check
}
```

### Cross-Scope Synchronization {#cross-scope-sync}

Cross-scope sync enables one handler to wait for events emitted by another handler in a different scope.

#### The Challenge

When using `[AwaitPerspectiveSync]` attributes, the incoming event was emitted in a **different scope**:

```mermaid{caption="Cross-scope challenge — the receptor's scope tracker is empty because the event was emitted in a different scope, so a CurrentScope filter cannot see it."}
flowchart LR
    subgraph ScopeA["Scope A (Command Handler)"]
        CmdHandler["Handles CreateOrder<br/>Emits OrderCreated<br/>EventId = abc123<br/>_scopedTracker: [abc]"]
    end

    subgraph ScopeB["Scope B (Event Receptor)"]
        Receptor["[AwaitPerspectiveSync]<br/>Handles OrderCreated<br/>Wants to wait for sync<br/>_scopedTracker: []"]
        Problem["❌ No events in scope!<br/>❌ Cannot use CurrentScope filter"]
        Receptor --> Problem
    end

    CmdHandler --> Receptor

    style Problem fill:#f8d7da,stroke:#dc3545,stroke-width:2px
```

#### The Solution: DiscoverPendingFromOutbox

The attribute handler automatically discovers pending events from the database outbox:

```csharp{title="The Solution: DiscoverPendingFromOutbox" description="The attribute handler automatically discovers pending events from the database outbox:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Solution:", "DiscoverPendingFromOutbox"] unverified="simplified pseudo-code for the attribute handler's outbox discovery, not a runtime-asserted example"}
// Attribute handler logic (simplified)
var incomingEventId = message.GetEventId();  // abc123 from the event being processed

// Option 1: If EventTypes specified, query outbox
if (attribute.EventTypes?.Length > 0) {
  var pendingEventIds = await _discoverPendingFromOutbox(
      streamId,
      attribute.PerspectiveType,
      attribute.EventTypes);

  // Returns: [abc123] from outbox query
}

// Option 2: If no EventTypes, use the incoming event's ID
var eventIdsToAwait = pendingEventIds?.Any() == true
    ? pendingEventIds
    : [incomingEventId];

// Now wait for these specific EventIds
await _perspectiveSyncAwaiter.WaitForStreamAsync(
    streamId,
    typeof(OrderPerspective),
    eventIdsToAwait);
```

**DiscoverPendingFromOutbox** queries the database for events that:
1. Match the stream ID
2. Match the event types (if specified)
3. Are in the outbox (not yet processed by the perspective)

This enables cross-scope sync even though the events weren't emitted in the current scope.

### AwaitPerspectiveSyncAttribute API {#await-attribute-api}

The `[AwaitPerspectiveSync]` attribute configures perspective synchronization on a receptor class. It can be applied multiple times to wait for multiple perspectives.

:::warning
The attribute is for **event** receptors. No perspective applies a command: on a command receptor the attribute does not
wait before a local send, and holds an inbox delivery until the perspective catches up, so the build reports
[WHIZ903](../../operations/diagnostics/whiz903). A command receptor that must see its stream's earlier events reads
[IStreamModel](fold-on-read) instead, which folds them onto the stored row without waiting. On the inbox path, a
command's own id is never awaited: the stream's tracked events are.
:::

```csharp{title="AwaitPerspectiveSyncAttribute API" description="Attribute properties for configuring perspective sync" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "AwaitPerspectiveSyncAttribute", "API"] tests=["SyncFireBehaviorTests.AwaitPerspectiveSyncAttribute_Constructor_StoresPerspectiveTypeAsync", "SyncFireBehaviorTests.AwaitPerspectiveSyncAttribute_TimeoutMs_DefaultsToNegativeOneAsync", "SyncFireBehaviorTests.AwaitPerspectiveSyncAttribute_FireBehavior_DefaultsToFireOnSuccessAsync", "SyncFireBehaviorTests.AwaitPerspectiveSyncAttribute_DefaultTimeoutMs_Is5000Async", "SyncFireBehaviorTests.AwaitPerspectiveSyncAttribute_AllowsMultipleOnClassAsync"]}
[AttributeUsage(AttributeTargets.Class, AllowMultiple = true)]
public sealed class AwaitPerspectiveSyncAttribute(Type perspectiveType) : Attribute {
    public static int DefaultTimeoutMs { get; set; } = 5000;

    public Type PerspectiveType { get; }
    public Type[]? EventTypes { get; init; }
    public int TimeoutMs { get; init; } = -1;
    public int EffectiveTimeoutMs { get; }
    public SyncFireBehavior FireBehavior { get; init; } = SyncFireBehavior.FireOnSuccess;
}
```

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `PerspectiveType` | `Type` | (required) | The perspective type to wait for |
| `EventTypes` | `Type[]?` | `null` | Event types to wait for. If null/empty, the events the perspective applies: an event receptor waits for its own event, and the stream's tracked events of those types otherwise. |
| `TimeoutMs` | `int` | `-1` | Timeout in ms for this sync operation. `-1` uses `DefaultTimeoutMs`. |
| `EffectiveTimeoutMs` | `int` | (computed) | Returns `TimeoutMs` if explicitly set, otherwise `DefaultTimeoutMs`. |
| `FireBehavior` | `SyncFireBehavior` | `FireOnSuccess` | Controls handler invocation behavior on sync completion or timeout. |
| `DefaultTimeoutMs` (static) | `int` | `5000` | Global default timeout. Individual attributes can override via `TimeoutMs`. |

### Fire Behavior Control {#fire-behavior}

`SyncFireBehavior` controls what happens after perspective sync completes (or times out).

#### Behavior Options

```csharp{title="Behavior Options" description="Behavior Options" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Behavior", "Options"] tests=["SyncFireBehaviorTests.SyncFireBehavior_HasExpectedValuesAsync", "SyncFireBehaviorTests.SyncFireBehavior_FireOnSuccess_IsZeroAsync", "SyncFireBehaviorTests.SyncFireBehavior_HasThreeValuesAsync"]}
public enum SyncFireBehavior {
  /// <summary>
  /// Only invoke handler if sync completes successfully. Throw on timeout.
  /// </summary>
  FireOnSuccess = 0,  // Default

  /// <summary>
  /// Invoke handler regardless of sync outcome. Use SyncContext for status.
  /// </summary>
  FireAlways = 1,

  /// <summary>
  /// Invoke handler on each event completion (streaming mode - future).
  /// </summary>
  FireOnEachEvent = 2  // Reserved
}
```

#### FireOnSuccess (Default)

Handler only executes if sync completes:

```csharp{title="FireOnSuccess (Default)" description="Handler only executes if sync completes:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "FireOnSuccess", "Default"] unverified="consumer handler illustration of FireOnSuccess behavior, not a library-API assertion"}
[AwaitPerspectiveSync(typeof(OrderPerspective))]  // Default: FireOnSuccess
public class Handler : IReceptor<OrderCreatedEvent> {
  public async ValueTask HandleAsync(OrderCreatedEvent evt, CancellationToken ct) {
    // Only reached if perspective sync succeeded
    // Perspective is guaranteed up-to-date
    var order = await _orderLens.GetByIdAsync(evt.OrderId, ct);
  }
}
```

**Timeout Behavior**: Throws `PerspectiveSyncTimeoutException`

#### FireAlways

Handler always executes, inject `SyncContext` to check outcome:

```csharp{title="FireAlways" description="Handler always executes, inject SyncContext to check outcome:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "FireAlways"] unverified="consumer handler illustration of FireAlways behavior, not a library-API assertion"}
[AwaitPerspectiveSync(typeof(OrderPerspective),
    FireBehavior = SyncFireBehavior.FireAlways)]
public class Handler : IReceptor<GetOrderQuery, Order?> {
  private readonly SyncContext? _syncContext;

  public async Task<Order?> HandleAsync(GetOrderQuery query, CancellationToken ct) {
    if (_syncContext?.IsTimedOut == true) {
      // Sync timed out - return stale data or handle gracefully
      _logger.LogWarning("Perspective sync timed out, returning stale data");
    }

    return await _orderLens.GetByIdAsync(query.OrderId, ct);
  }
}
```

**Use Cases**:
- Query handlers that can tolerate stale data
- Scenarios where partial results are acceptable
- Handlers that need custom timeout handling

### Dispatcher Integration {#dispatcher-integration}

The `Dispatcher` integrates with perspective sync through the `_awaitPerspectiveSyncIfNeededAsync` method, which is called before invoking receptors locally.

:::info Events Only
**Important**: Perspective sync only applies to `IEvent` messages. If a receptor has `[AwaitPerspectiveSync]` but handles a command (`ICommand`) or plain `IMessage`, the sync is **skipped** because perspectives only process events. This prevents timeouts when dispatching commands that happen to have sync attributes on their receptors.
:::

#### Integration Points

The method is called from all local invocation paths:

```csharp{title="Integration Points" description="The method is called from all local invocation paths:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Integration", "Points"] unverified="internal Dispatcher invocation-path illustration, not an isolated tested assertion"}
// LocalInvokeAsync with return value
public async ValueTask<TResult> LocalInvokeAsync<TMessage, TResult>(TMessage message) {
  var invoker = GetReceptorInvoker<TResult>(message, messageType);

  // Check for [AwaitPerspectiveSync] and wait if needed
  await _awaitPerspectiveSyncIfNeededAsync(message, messageType);

  var result = await invoker(message);
  return result;
}

// LocalInvokeAsync with DispatchOptions
public async ValueTask<TResult> LocalInvokeAsync<TMessage, TResult>(
    TMessage message,
    DispatchOptions options) {
  var invoker = GetReceptorInvoker<TResult>(message, messageType);

  // Check for [AwaitPerspectiveSync] and wait if needed
  await _awaitPerspectiveSyncIfNeededAsync(message, messageType, options.CancellationToken);

  var result = await invoker(message);

  // Also wait for all perspectives if requested
  await _waitForPerspectivesIfNeededAsync(options);

  return result;
}

// Void LocalInvokeAsync
public async ValueTask LocalInvokeAsync<TMessage>(TMessage message) {
  var invoker = GetVoidReceptorInvoker(message, messageType);

  await _awaitPerspectiveSyncIfNeededAsync(message, messageType);

  await invoker(message);
}
```

#### Implementation Logic

```csharp{title="Implementation Logic" description="Implementation Logic" category="Architecture" difficulty="ADVANCED" tags=["Fundamentals", "Perspectives", "Implementation", "Logic"] unverified="internal Dispatcher sync-orchestration implementation, not an isolated tested assertion"}
private async ValueTask _awaitPerspectiveSyncIfNeededAsync(
    object message,
    Type messageType,
    CancellationToken ct = default) {

  // Short-circuit if no receptor registry
  if (_receptorRegistry is null) {
    return;
  }

  // Get receptors for LocalImmediateInline stage
  var receptors = _receptorRegistry.GetReceptorsFor(
      messageType,
      LifecycleStage.LocalImmediateInline);

  // Find first receptor with [AwaitPerspectiveSync] attributes
  var syncReceptor = receptors.FirstOrDefault(r => r.SyncAttributes is { Count: > 0 });
  if (syncReceptor?.SyncAttributes is null) {
    return;
  }

  // Process each sync attribute
  foreach (var attr in syncReceptor.SyncAttributes) {
    var perspectiveType = attr.PerspectiveType;
    var streamId = _streamIdExtractor?.ExtractStreamId(message, messageType);

    if (streamId == null) {
      continue;
    }

    // Determine EventIds to await (from scope or from incoming event)
    var eventIdsToAwait = await _determineEventIdsToAwaitAsync(
        message,
        streamId.Value,
        perspectiveType,
        attr.EventTypes);

    // Wait for perspective sync
    var result = await _perspectiveSyncAwaiter.WaitAsync(
        perspectiveType,
        SyncFilter.ForStream(streamId.Value)
            .AndEventTypes(attr.EventTypes)
            .WithTimeout(attr.Timeout)
            .Build(),
        ct);

    // Handle result based on FireBehavior
    if (result.Outcome == SyncOutcome.TimedOut &&
        attr.FireBehavior == SyncFireBehavior.FireOnSuccess) {
      throw new PerspectiveSyncTimeoutException(...);
    }

    // Store sync context for handler injection
    if (_syncContextAccessor != null) {
      _syncContextAccessor.Current = new SyncContext {
        StreamId = streamId.Value,
        PerspectiveType = perspectiveType,
        Outcome = result.Outcome,
        EventsAwaited = result.EventsAwaited,
        ElapsedTime = result.ElapsedTime
      };
    }
  }
}
```

**Key Features**:
- Zero overhead when no `[AwaitPerspectiveSync]` attributes present
- Supports multiple sync attributes on same receptor
- Automatic EventId discovery for cross-scope scenarios
- SyncContext population for handler injection
- Respects FireBehavior for timeout handling

### PerspectiveSyncOptions {#options}

Configuration for synchronization:

```csharp{title="PerspectiveSyncOptions" description="Configuration for synchronization:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "PerspectiveSyncOptions", "Options"] tests=["SyncFilterBuilderTests.PerspectiveSyncOptions_DefaultTimeout_Is5SecondsAsync", "SyncFilterBuilderTests.PerspectiveSyncOptions_DefaultDebuggerAwareTimeout_IsTrueAsync"]}
public sealed class PerspectiveSyncOptions {
    // Filter tree (supports AND/OR combinations)
    public required SyncFilterNode Filter { get; init; }

    // Timeout configuration
    public TimeSpan Timeout { get; init; } = TimeSpan.FromSeconds(5);

    // Debugger-aware timeout (prevents false timeouts when breakpointed)
    public bool DebuggerAwareTimeout { get; init; } = true;
}
```

---

## Events From Another Service {#cross-service}

Everything above tracks events **this process** emitted. An event that arrives over the transport from
another service was never tracked here, and neither was a collective event applied by the collective
sink, so a wait for either one used to report `Synced` at once. A service that wanted to answer "has my
read model applied the event that service A just published?" had no way to ask.

`WaitForAppliedAsync` answers it. It waits until a local perspective has applied a given event, named by
its event id or by its stream and position, whoever published it, including collective applies, and it
gives up after a bounded timeout.

```csharp{title="Waiting for an event another service published" description="Wait until a local perspective has applied an event that arrived from another service, then read the read model." category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Sync", "Cross-Service"]}
public class OrderShippedNotificationHandler(
    IPerspectiveSyncAwaiter syncAwaiter,
    ILensQuery<OrderView> orders) : IReceptor<OrderShippedNotification> {

  public async ValueTask HandleAsync(OrderShippedNotification notification, CancellationToken ct) {
    // The event was published by the shipping service; this service projects it into OrderView.
    var result = await syncAwaiter.WaitForAppliedAsync(
        typeof(OrderViewPerspective), notification.ShippedEventId, TimeSpan.FromSeconds(5), ct);

    if (result.Outcome == SyncOutcome.TimedOut) {
      // Not applied yet: answer with what is known, or ask the caller to retry.
    }

    var order = await orders.GetByIdAsync(notification.OrderId, ct);
  }
}
```

The stream overload names the event by position instead of id:

```csharp{title="Waiting by stream and position" description="Wait until a local perspective has applied the event at a position in a stream." category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Sync", "Cross-Service"]}
var result = await syncAwaiter.WaitForAppliedAsync(
    typeof(OrderViewPerspective), orderId, streamPosition: 3, TimeSpan.FromSeconds(5), ct);
```

The position is the event's position in **this service's** copy of the stream: the per-stream version the
local event store assigned when the event was stored (1 for the first event). A service that received the
stream from elsewhere numbers it itself, so a position is only meaningful in the service that assigned it.

### Two shapes considered {#cross-service-design}

**Track inbound events at inbox receipt**, as well as at local dispatch, so the existing in-memory tracker
knows about them. Rejected, for three reasons:

- The tracker lives in one process. With more than one instance, the instance that received the event, the
  instance that applies it and the instance the caller waits on can all differ, and only the first knows.
- It cannot cover an event that has not arrived yet, which is the case that prompted this: a notification
  that another service's event completed can reach this service before the event does. An unknown id would
  still read as "nothing to wait for".
- The completion side is in-process as well, so a wait would still need a record that outlives the process
  to be answered from anywhere else.

**Record applied event ids when an apply commits**, and let the awaiter query that record. Chosen. The
record is durable and shared by every instance, it answers for an event that has not arrived (there is
nothing recorded yet, so the wait continues), and it needs no change on the publishing side.

### The applied-event ledger {#applied-ledger}

`wh_perspective_applied` holds one row per applied event and perspective: `(event_id, perspective_name)`
as the key, with the stream id and the time it was recorded.

A row is written by `process_perspective_event_completions`, the function that retires a perspective's
work row once the worker has committed the apply, in the same statement that deletes (or, in debug mode,
stamps) that work row. Nothing else writes it, so a row exists only for an apply that committed. The
completion is flushed shortly after the model write commits, so the ledger can lag the apply by the flush
interval. It is never early.

A wait is settled when either:

| State | Meaning | Outcome |
|-------|---------|---------|
| Applied | A ledger row exists for the event and the perspective, or for the event and the collective sink | `Synced` |
| Not applicable | The event is in the local event store, has no ledger row, and has no outstanding work for the perspective or the collective sink. The perspective does not handle it, or its ledger row has been pruned | `NoPendingEvents` |

It keeps waiting while the event has not reached the local event store (an inbound event is stored when
its inbox row is claimed) or while work for it is outstanding.

Ledger rows are pruned an hour after they are recorded, a bounded number at a time, by the same completion
function. An event applied longer ago than that reads as "not applicable", which settles the wait just the
same.

### Collective applies {#cross-service-collective}

A collective event is not applied per stream. The collective sink applies it to every model a
`[CollectiveApplyFor]` handler targets, and records it once, under the sink's name, when that apply
commits. A wait for any perspective on a collective event id is settled by the sink's row: the apply
that updated every targeted model has committed. A perspective whose model the event does not target has
nothing to wait for either way.

### Waking the waiter {#cross-service-wake}

- **In this process:** when the perspective worker commits an apply it marks the event applied for that
  perspective (or for the collective sink) in the singleton tracker. A waiter registered for the event wakes
  at once, without waiting for the ledger. A failed apply does not mark anything. The tracker also remembers
  a bounded number of recently applied events, so a wait that starts just after a local apply returns at once.
- **Elsewhere:** the awaiter re-reads the ledger on a backoff that starts at 50 ms and grows to one second,
  until the wait settles or the timeout passes. This is what answers an apply committed by another instance.

The waiter registers for the in-process signal before its first read, so an apply that lands between the
two cannot be missed.

### What changed for existing waits {#cross-service-existing}

`[AwaitPerspectiveSync]` passes the incoming event's id to `WaitForStreamAsync`. When that event is tracked
in this process, the wait is exactly what it was. When it is not (it arrived from another service, or it
was a collective event), the wait now goes through the ledger instead of reporting `Synced` at once. A work
coordinator that cannot read the ledger keeps the old behavior.

Waits that name no event id, and every wait on events this process emitted, are unchanged.

---

## Perspective-Based vs Event-Based Waiting {#comparison}

Whizbang provides two distinct waiting semantics for different use cases:

| Approach | Service | Waits For | Use Case |
|----------|---------|-----------|----------|
| **Perspective-Based** | `IPerspectiveSyncAwaiter` | One specific perspective | Query consistency - ensure a handler sees its own changes |
| **Event-Based** | `IEventCompletionAwaiter` | All perspectives | RPC completion - ensure all processing complete before response |

### When to Use Each

**Perspective-Based (`IPerspectiveSyncAwaiter`):**
- You need to query a specific perspective after emitting events
- You want read-your-writes consistency for one perspective only
- Using `[AwaitPerspectiveSync]` attribute on receptors

```csharp{title="When to Use Each" description="Perspective-Based (IPerspectiveSyncAwaiter): - You need to query a specific perspective after emitting events - You" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "When", "Each"] tests=["PerspectiveSyncAwaiterTests.PerspectiveSyncAwaiter_WaitAsync_CompletesWhenDatabaseReturnsSyncedAsync"]}
// Wait for OrderPerspective to catch up, then query
await _syncAwaiter.WaitAsync(typeof(OrderPerspective),
    SyncFilter.CurrentScope().Build(), ct);
var order = await _orderLens.GetByIdAsync(orderId, ct);
```

**Event-Based (`IEventCompletionAwaiter`):**
- Making RPC calls via `LocalInvokeAsync`
- Need guarantee ALL perspectives have processed before responding
- Caller needs complete side-effect confirmation

```csharp{title="When to Use Each (2)" description="Event-Based (IEventCompletionAwaiter): - Making RPC calls via LocalInvokeAsync - Need guarantee ALL perspectives have" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "When", "Each"] tests=["DispatchOptionsTests.WithPerspectiveWait_SetsWaitForPerspectivesToTrueAsync"]}
// Wait for ALL perspectives before returning RPC response
var options = new DispatchOptions().WithPerspectiveWait();
await _dispatcher.LocalInvokeAsync(command, options, ct);
```

For details on event-based waiting, see [Event Completion Awaiter](event-completion.md).

---

## Usage Approaches {#usage}

### Approach 1: Sync-Aware Lens Queries {#sync-aware-lens}

Wrap lens queries with synchronization:

```csharp{title="Approach 1: Sync-Aware Lens Queries" description="Wrap lens queries with synchronization:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Approach", "Sync-Aware"] tests=["SyncAwareLensQueryTests.LensQueryExtensions_WithSync_Generic_ReturnsWrappedQueryAsync", "SyncAwareLensQueryTests.LensQueryExtensions_GetByIdAsync_Generic_WaitsAndQueriesAsync", "SyncAwareLensQueryTests.LensQueryExtensions_GetByIdAsync_TypeParam_WaitsAndQueriesAsync"]}
using Whizbang.Core.Lenses;
using Whizbang.Core.Perspectives.Sync;

public class OrderHandler : IReceptor<OrderCreatedEvent> {
    private readonly ILensQuery<Order> _orderLens;
    private readonly IPerspectiveSyncAwaiter _syncAwaiter;

    public async ValueTask HandleAsync(OrderCreatedEvent evt, CancellationToken ct) {
        // Option 1: Fluent wrapper with generic type parameters (recommended)
        var syncQuery = _orderLens.WithSync<Order, OrderPerspective>(
            _syncAwaiter,
            SyncFilter.CurrentScope().Build());

        var order = await syncQuery.GetByIdAsync(evt.OrderId, ct);

        // Option 2: Direct extension method with generic type parameters
        var order = await _orderLens.GetByIdAsync<Order, OrderPerspective>(
            evt.OrderId,
            _syncAwaiter,
            SyncFilter.CurrentScope().Build(),
            ct);

        // Option 3: Using Type parameter (for dynamic scenarios)
        var order = await _orderLens.GetByIdAsync(
            evt.OrderId,
            _syncAwaiter,
            typeof(OrderPerspective),
            SyncFilter.CurrentScope().Build(),
            ct);
    }
}
```

### Approach 2: Lifecycle Attribute {#attribute}

Declaratively wait before receptor execution:

```csharp{title="Approach 2: Lifecycle Attribute" description="Declaratively wait before receptor execution:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Approach", "Lifecycle"] unverified="consumer handler illustration using the [AwaitPerspectiveSync] attribute, not a library-API assertion"}
using Whizbang.Core.Messaging;
using Whizbang.Core.Perspectives.Sync;

// Wait for specific event types
[FireAt(LifecycleStage.PostDistributeInline)]
[AwaitPerspectiveSync(typeof(OrderPerspective),
    EventTypes = [typeof(OrderCreatedEvent)])]
public class NotificationHandler : IReceptor<OrderCreatedEvent> {
    private readonly ILensQuery<Order> _orderLens;

    public async ValueTask HandleAsync(OrderCreatedEvent evt, CancellationToken ct) {
        // Perspective is guaranteed caught up due to attribute
        var order = await _orderLens.GetByIdAsync(evt.OrderId, ct);
        await _notifications.SendOrderConfirmation(order.Data);
    }
}

// Wait for ALL events the perspective handles (auto-discovered)
[FireAt(LifecycleStage.PostDistributeInline)]
[AwaitPerspectiveSync(typeof(OrderPerspective))]
public class FullSyncHandler : IReceptor<OrderCreatedEvent> {
    // Handler code
}
```

### Approach 3: Explicit Awaiter {#explicit-awaiter}

Maximum control over synchronization:

```csharp{title="Approach 3: Explicit Awaiter" description="Maximum control over synchronization:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Approach", "Explicit"] tests=["PerspectiveSyncAwaiterTests.PerspectiveSyncAwaiter_WaitAsync_WithStreamFilter_OnlyWaitsForMatchingStreamAsync", "PerspectiveSyncAwaiterTests.PerspectiveSyncAwaiter_WaitAsync_TimesOutWhenDatabaseNeverSyncsAsync", "PerspectiveSyncAwaiterTests.PerspectiveSyncAwaiter_WaitAsync_WithNoTrackedEvents_ReturnsNoPendingEventsAsync"]}
using Whizbang.Core.Perspectives.Sync;

public class ReconciliationHandler : IReceptor<ReconcileOrdersCommand> {
    private readonly IPerspectiveSyncAwaiter _syncAwaiter;
    private readonly ILensQuery<Order> _orderLens;

    public async ValueTask HandleAsync(ReconcileOrdersCommand cmd, CancellationToken ct) {
        var result = await _syncAwaiter.WaitAsync(
            typeof(OrderPerspective),
            SyncFilter.ForStream(cmd.OrderId)
                .AndEventTypes<OrderCreatedEvent>()
                .WithTimeout(TimeSpan.FromSeconds(10)),
            ct);

        switch (result.Outcome) {
            case SyncOutcome.Synced:
                _logger.LogInformation("Synced {Count} events in {Elapsed}ms",
                    result.EventsAwaited, result.ElapsedTime.TotalMilliseconds);
                break;
            case SyncOutcome.TimedOut:
                _logger.LogWarning("Sync timed out, proceeding with eventual consistency");
                break;
            case SyncOutcome.NoPendingEvents:
                _logger.LogDebug("No pending events matched filter");
                break;
        }

        var order = await _orderLens.GetByIdAsync(cmd.OrderId, ct);
    }
}
```

---

## API Response Consistency {#api-response}

Ensure API responses include just-created data:

```csharp{title="API Response Consistency" description="Ensure API responses include just-created data:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "API", "Response"] tests=["SyncAwareLensQueryTests.LensQueryExtensions_GetByIdAsync_Generic_WaitsAndQueriesAsync"]}
[HttpPost]
public async Task<IActionResult> CreateOrder(CreateOrderRequest request) {
    var orderId = await _dispatcher.SendAsync(new CreateOrderCommand {
        CustomerId = request.CustomerId,
        Items = request.Items
    });

    // Wait for all events emitted in this request (using generic type parameters)
    var order = await _orderLens.GetByIdAsync<Order, OrderPerspective>(
        orderId,
        _syncAwaiter,
        SyncFilter.CurrentScope().Build(),
        cancellationToken);

    return Ok(order);
}
```

---

## Complex Filter Examples {#filters}

### AND Logic

Wait for multiple conditions:

```csharp{title="AND Logic" description="Wait for multiple conditions:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Logic"] tests=["SyncFilterBuilderTests.SyncFilterBuilder_AndEventTypes_3Generic_AddsEventTypeFilterAsync", "SyncFilterBuilderTests.SyncFilterBuilder_AndEventTypes_Generic_AddsEventTypeFilterAsync"]}
// Stream AND specific event types (supports up to 10 types)
var options = SyncFilter.ForStream(orderId)
    .AndEventTypes<OrderCreatedEvent, PaymentProcessedEvent, ShippingStartedEvent>()
    .Build();

// Current scope AND event types
var options = SyncFilter.CurrentScope()
    .AndEventTypes<OrderCreatedEvent>()
    .Build();
```

### OR Logic

Wait for any matching condition:

```csharp{title="OR Logic" description="Wait for any matching condition:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Logic"] tests=["SyncFilterBuilderTests.SyncFilterBuilder_OrEventTypes_Generic_AddsEventTypeFilterAsync", "SyncFilterBuilderTests.SyncFilter_ForEventTypes_Generic_CreatesBuilderAsync"]}
// Either order created OR order cancelled
var options = SyncFilter.ForEventTypes<OrderCreatedEvent>()
    .OrEventTypes<OrderCancelledEvent>()
    .Build();
```

### Combined AND/OR

```csharp{title="Combined AND/OR" description="Combined AND/OR" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Combined"] tests=["SyncFilterBuilderTests.SyncFilterBuilder_ComplexAndOrCombination_WorksAsync", "SyncFilterBuilderTests.SyncFilterBuilder_FullFluentChain_WithTimeout_WorksAsync"]}
// (OrderCreated AND PaymentProcessed) OR OrderCancelled
var options = SyncFilter.ForStream(orderId)
    .AndEventTypes<OrderCreatedEvent>()
    .And(SyncFilter.ForEventTypes<PaymentProcessedEvent>())
    .Or(SyncFilter.ForEventTypes<OrderCancelledEvent>())
    .WithTimeout(TimeSpan.FromSeconds(10));
```

---

## Debugger-Aware Timeout {#debugger-aware}

By default, synchronization uses **debugger-aware timeouts**. When you hit a breakpoint:

- **Wall clock time** continues
- **Active time** pauses
- **No false timeouts** during debugging

This is controlled by `DebuggerAwareTimeout`:

```csharp{title="Debugger-Aware Timeout" description="This is controlled by DebuggerAwareTimeout:" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Debugger-Aware", "Timeout"] tests=["SyncFilterBuilderTests.SyncFilterBuilder_Build_DefaultDebuggerAwareTimeout_IsTrueAsync", "SyncFilterBuilderTests.SyncFilterBuilder_WithTimeout_SetsTimeoutAsync"]}
var options = SyncFilter.CurrentScope()
    .WithTimeout(TimeSpan.FromSeconds(5))
    .Build();

// options.DebuggerAwareTimeout is true by default
```

The system uses CPU time sampling to detect when execution is frozen at a breakpoint.

---

## Sync Outcomes {#outcomes}

| Outcome | Description |
|---------|-------------|
| `Synced` | All matching events have been processed |
| `TimedOut` | Timeout reached before synchronization |
| `NoPendingEvents` | No events matched the filter, or (for [`WaitForAppliedAsync`](#cross-service)) the perspective has nothing to apply for the event |

---

## Best Practices {#best-practices}

### Do: Use CurrentScope for Same-Request Consistency

```csharp{title="Do: Use CurrentScope for Same-Request Consistency" description="Do: Use CurrentScope for Same-Request Consistency" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Do:", "CurrentScope"] tests=["SyncFilterBuilderTests.SyncFilter_CurrentScope_CreatesBuilderAsync"]}
// Handler chain within same HTTP request - tracks all emitted events
SyncFilter.CurrentScope()
```

### Do: Use ForStream for Specific Stream Consistency

```csharp{title="Do: Use ForStream for Specific Stream Consistency" description="Do: Use ForStream for Specific Stream Consistency" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Do:", "ForStream"] tests=["SyncFilterBuilderTests.SyncFilter_ForStream_CreatesBuilderWithStreamFilterAsync"]}
// Wait for events on a specific stream
SyncFilter.ForStream(orderId)
```

### Don't: Over-synchronize

```csharp{title="Don't: Over-synchronize" description="Don't: Over-synchronize" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Don't:", "Over-synchronize"] unverified="Do/Don't guidance — SyncFilter.All() shown as the discouraged option, not an example to assert"}
// Avoid: Waiting for all events when you only need specific ones
SyncFilter.All()  // Too broad

// Better: Wait only for relevant event types
SyncFilter.ForEventTypes<OrderCreatedEvent>()
```

### Do: Set Appropriate Timeouts

```csharp{title="Do: Set Appropriate Timeouts" description="Do: Set Appropriate Timeouts" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Do:", "Set"] tests=["SyncFilterBuilderTests.SyncFilterBuilder_WithTimeout_SetsTimeoutAsync"]}
// Short timeout for real-time responses
.WithTimeout(TimeSpan.FromMilliseconds(500))

// Longer timeout for background processing
.WithTimeout(TimeSpan.FromSeconds(30))
```

---

## Industry Precedent {#industry-precedent}

This pattern is well-established:

- **Kafka**: `acks=all` + consumer offset tracking
- **DynamoDB**: `ConsistentRead` option on queries
- **Cosmos DB**: `Session` and `BoundedStaleness` consistency levels
- **PostgreSQL**: `synchronous_commit` + replication lag monitoring
- **Marten**: `IDocumentSession.Query<T>().WaitForNonStaleResults()`

The key insight is tracking "what did I emit" vs "what has been processed" and bridging that gap on-demand.

---

## Related

- **[Event Completion Awaiter](event-completion.md)** - Wait for ALL perspectives (RPC completion)
- **Source Code**: SyncFilter
- **Tests**: SyncFilterBuilderTests
- **Concepts**: [Perspectives](perspectives.md) | [Lenses](../lenses/lenses.md)

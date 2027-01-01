---
title: Perspective Cursor Inversion Detection
pageType: concept
version: 1.0.0
category: Perspectives
order: 35
description: >-
  How IPerspectiveCursorResolver combines the in-memory cursor cache with persisted
  checkpoint lookup so late out-of-order events reliably trigger stream rewinds.
tags: 'perspectives, cursor, rewind, out-of-order, checkpoint, caching'
codeReferences:
  - src/Whizbang.Core/Workers/IPerspectiveCursorResolver.cs
  - src/Whizbang.Core/Workers/PerspectiveCursorResolver.cs
testReferences:
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/PerspectiveCursorResolverTests.cs
---

# Perspective Cursor Inversion Detection

`IPerspectiveCursorResolver` provides the `(LastEventId, LastCommitSequence)` checkpoint for a `(streamId, perspectiveName)` pair by checking the in-memory cursor cache first and falling back to the persisted `wh_perspective_cursors` table on a cold lookup.

## Why Cold Lookup Matters

If a process restarts or invalidates its cursor cache before an out-of-order late event arrives, comparing only against an in-memory cache would see a null cursor and fail to fire inversion detection. The perspective runner's idempotency check would then drop the late event silently instead of rewinding. Reading the persisted cursor warms the cache and ensures inversion detection triggers reliably {verified: PerspectiveCursorResolverTests.ColdCache_PersistedCursorPresent_ResolverReturnsPersistedValuesAsync, PerspectiveCursorResolverTests.ColdCache_PersistedCursorPresent_ResolverWarmsCacheAsync}.

```mermaid{caption="Cursor resolution checks the in-memory cache first and queries wh_perspective_cursors on cold misses before warming the cache." tests=["PerspectiveCursorResolverTests.WarmCache_ResolverReturnsCachedValues_DoesNotCallCoordinatorAsync", "PerspectiveCursorResolverTests.ColdCache_PersistedCursorPresent_ResolverWarmsCacheAsync"]}
flowchart LR
    Resolve["GetAsync(streamId, perspectiveName)"] --> Cache{"Cursor in cache?"}
    Cache -->|Hit| ReturnCached["Return cached (LastEventId, LastCommitSequence)"]
    Cache -->|Miss| Store["Query IWorkCoordinator (wh_perspective_cursors + wh_event_store)"]
    Store -->|Found| Warm["Warm cache & return cursor"]
    Store -->|None| Nulls["Return (null, null)"]
```

## What decides an inversion

The commit sequence decides whenever the cursor has one, because event ids created in the same millisecond do not say
which event was stored first. The worker compares event ids only when neither the cursor nor any pending event has a
commit sequence, which happens for rows written before commit sequences were recorded.

## Contract

```csharp{title="Resolve persisted or cached perspective cursor" description="Retrieves the last applied event identifier and commit sequence for inversion detection." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["perspectives", "cursor", "rewind"] tests=["PerspectiveCursorResolverTests.WarmCache_ResolverReturnsCachedValues_DoesNotCallCoordinatorAsync", "PerspectiveCursorResolverTests.ColdCache_NoPersistedCursor_ResolverReturnsNullsAsync"]}
var (lastEventId, lastCommitSequence) = await cursorResolver.GetAsync(
  streamId,
  perspectiveName,
  cancellationToken);

if (lastCommitSequence is { } applied && incomingCommitSequence < applied) {
  // Out-of-order arrival: the perspective rewinds and replays from the earlier event
}
```

## Related

- [Perspective Rewind](rewind.md)
- [Perspective Worker](../../operations/workers/perspective-worker.md)

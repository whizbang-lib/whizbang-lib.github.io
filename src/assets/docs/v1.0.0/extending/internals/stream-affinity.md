---
title: Per-Stream Receive Affinity
pageType: concept
version: 1.0.0
category: Extending
order: 7
description: >-
  How PerStreamSerializer provides strict per-stream FIFO ordering across concurrent
  transport consumer threads while preserving cross-stream parallelism.
tags: 'internals, workers, stream-affinity, fifo, concurrency, ordering, channels'
codeReferences:
  - src/Whizbang.Core/Workers/PerStreamSerializer.cs
  - src/Whizbang.Core/Workers/PerStreamSerializerOptions.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/PerStreamSerializerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerStreamSerializerCoverageTests.cs
---

# Per-Stream Receive Affinity

`PerStreamSerializer<T>` restores strict per-stream FIFO execution at the receive boundary when multi-threaded broker consumers deliver same-stream messages concurrently. Messages sharing a `StreamId` execute serially on a dedicated channel worker, while distinct streams run concurrently.

```mermaid{caption="PerStreamSerializer hashes items by StreamId into isolated per-stream channels while draining unrelated streams in parallel." tests=["PerStreamSerializerTests.SameStream_SequentialEnqueue_ProcessesInArrivalOrderAsync", "PerStreamSerializerTests.DifferentStreams_ProcessConcurrentlyAsync"]}
flowchart LR
    In["Concurrent Consumer Threads"] --> Route{"Select StreamId"}
    Route -->|Stream A| Q1["Channel A -> Serial Drain Worker A"]
    Route -->|Stream B| Q2["Channel B -> Serial Drain Worker B"]
    Route -->|null StreamId| Q0["Default Shared Channel"]
```

## Ordering, Error Isolation, and Eviction

- **Within-stream order and cross-stream concurrency**: Items sharing a stream ID never race each other, and independent streams do not block one another {verified: PerStreamSerializerTests.SameStream_SequentialEnqueue_ProcessesInArrivalOrderAsync, PerStreamSerializerTests.DifferentStreams_ProcessConcurrentlyAsync}.
- **Sort-on-drain**: With an optional `IComparer<T>` and `DrainBatchWindow` (default 50 ms), near-simultaneous arrivals can be re-sorted before processing {verified: PerStreamSerializerTests.SortComparer_ShuffledEnqueueWithinDrainWindow_ProcessesInComparerOrderAsync}.
- **Per-stream error isolation**: An exception thrown processing one stream does not stop other streams or tear down that stream's worker {verified: PerStreamSerializerTests.ProcessorThrows_OneStreamFails_OtherStreamsContinueAsync, PerStreamSerializerTests.AProcessorThatThrows_DoesNotStopTheStreamsWorkerAsync}.
- **Idle eviction and clean shutdown**: Quiet stream channels are evicted after `IdleEvictionWindow`, while active work drains cleanly on `FlushAndStopAsync` {verified: PerStreamSerializerTests.IdleStream_PastEvictionWindow_DisposesChannelOnSweepAsync, PerStreamSerializerTests.FlushAndStopAsync_DrainsPendingItemsBeforeReturningAsync}.

```csharp{title="Serialize inbound messages per stream while draining cleanly" description="Constructs a PerStreamSerializer<T> keyed by StreamId with bounded channel capacity and drains on shutdown." framework="NET10" category="Extending" difficulty="ADVANCED" tags=["internals", "concurrency", "stream-affinity"] tests=["PerStreamSerializerTests.SameStream_SequentialEnqueue_ProcessesInArrivalOrderAsync", "PerStreamSerializerTests.FlushAndStopAsync_DrainsPendingItemsBeforeReturningAsync"]}
using Whizbang.Core.Workers;

// Any item type works; the selector says which stream an item belongs to.
await using var serializer = new PerStreamSerializer<OrderUpdate>(
  streamIdSelector: update => update.OrderId,
  processor: async (update, ct) => await applyAsync(update, ct),
  logger: logger,
  options: new PerStreamSerializerOptions {
    StreamChannelCapacity = 1000,
    DrainBatchWindow = TimeSpan.FromMilliseconds(50)
  });

await serializer.EnqueueAsync(new OrderUpdate(orderId), cancellationToken);
await serializer.FlushAndStopAsync(cancellationToken);
```

## Related

- [Event Ordering Invariant](event-ordering-invariant.md)
- [Transport Consumer](../../messaging/transports/transport-consumer.md)

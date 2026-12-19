---
title: "Tutorial 6: Work Queues, Ordering & Dead-Lettering"
pageType: tutorial
version: 1.0.0
category: Getting Started Tutorials
order: 6
description: >-
  Scale workers safely with competing consumers, preserve strict per-stream FIFO ordering
  using PerStreamSerializer, renew in-flight leases, and handle poison messages cleanly.
tags: 'tutorial, workers, fifo, ordering, stream-affinity, leases, dlq, getting-started'
tutorialTrack: Progressive Getting Started
tutorialStep: 6
totalSteps: 8
prevTutorial: learn/tutorials/05-cross-service-messaging
prevTitle: "Tutorial 5: Splitting Services & Cross-Service Messaging"
nextTutorial: learn/tutorials/07-bff-and-signalr
nextTitle: "Tutorial 7: Real-Time UI Without Polling (BFF & SignalR)"
codeReferences:
  - src/Whizbang.Core/Workers/PerStreamSerializer.cs
  - src/Whizbang.Core/Workers/LeaseHandle.cs
  - src/Whizbang.Core/Workers/InboxDrainWorker.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/PerStreamSerializerTests.cs
---

# Tutorial 6: Work Queues, Ordering & Dead-Lettering

<wb-video id="planned:tutorial-06" track="Getting Started" duration="~11 min" title="Why Parallel Consumers Corrupt State (And How Per-Stream Ordering Fixes It)"></wb-video>

Scaling a consumer to multiple threads or multiple pods improves throughput, yet introduces a subtle hazard: if `OrderCreated` and `OrderCancelled` arrive closely together on different consumer threads, `OrderCancelled` can execute first and leave read models corrupted.

Whizbang gives you **parallelism across streams** with **strict FIFO ordering within each stream**.

<wb-animated-diagram preset="per-stream-workers"></wb-animated-diagram>

```mermaid{caption="PerStreamSerializer executes items with the same StreamId serially in arrival or sort order while running independent streams in parallel and isolating errors." tests=["PerStreamSerializerTests.SameStream_SequentialEnqueue_ProcessesInArrivalOrderAsync", "PerStreamSerializerTests.DifferentStreams_ProcessConcurrentlyAsync", "PerStreamSerializerTests.ProcessorThrows_OneStreamFails_OtherStreamsContinueAsync"]}
flowchart LR
    Receive["Multi-threaded Consumer"] --> StreamCheck{"Group by StreamId"}
    StreamCheck -->|Order A| SerA["Serial Worker A (#1 -> #2)"]
    StreamCheck -->|Order B| SerB["Serial Worker B (#1 -> #2)"]
    SerA -->|Throw| Isolated["Stream A Retries / DLQ; Stream B Unaffected"]
```

## Per-Stream Ordering, Leases, and Poison Protection

1. **Stream affinity**: Key inbound work with `[StreamId]`. Same-stream items drain in sequence while separate streams run concurrently {verified: PerStreamSerializerTests.SameStream_SequentialEnqueue_ProcessesInArrivalOrderAsync, PerStreamSerializerTests.DifferentStreams_ProcessConcurrentlyAsync}.
2. **Error isolation**: A poison message failing inside Stream A does not stall Stream B or other customers {verified: PerStreamSerializerTests.ProcessorThrows_OneStreamFails_OtherStreamsContinueAsync}.
3. **Lease deadlines and renewals**: While slow handlers work, `LeaseRenewalWorker` extends SQL leases up to `MaxRenewalsPerWork` (`6` by default), capping hung tasks before they starve a stream ([Inbox Dispatch](../../fundamentals/work-coordinator/inbox-dispatch.md#lease-keeper)).
4. **Dead-letter custody**: Rows exceeding retry budgets move to `wh_dead_letters` rather than looping forever ([Dead-Letter Recovery](../../operations/dead-letter-queue/recovery.md)).

> [!NOTE]
> Native broker push DLQ subscriptions (`SubscribeToDeadLetterAsync`) are tracked in `whizbang-lib/whizbang#3231` (`Release 1.0 Planning`). Today `TransportDeadLetterDrainWorker` automatically falls back to polling across shipped transports.

## Inspecting Ordered Stream Behavior

```csharp{title="Configure per-stream channel affinity options" description="Controls per-stream buffer capacity, drain batch window sorting, and idle channel eviction." framework="NET10" category="Getting Started" difficulty="INTERMEDIATE" tags=["workers", "ordering", "concurrency"] tests=["PerStreamSerializerTests.SortComparer_ShuffledEnqueueWithinDrainWindow_ProcessesInComparerOrderAsync"]}
var serializerOptions = new PerStreamSerializerOptions {
  StreamChannelCapacity = 1000,
  DrainBatchWindow = TimeSpan.FromMilliseconds(50),
  IdleEvictionWindow = TimeSpan.FromMinutes(5)
};
```

## What You Learned

- `[StreamId]` unlocks both database partition ownership and receive-side FIFO execution.
- One failing stream never blocks healthy streams, and capped renewals prevent silent worker deadlocks.
- Next, you will expose read models to users cleanly using **Materialized BFF Perspectives and SignalR push notifications**.

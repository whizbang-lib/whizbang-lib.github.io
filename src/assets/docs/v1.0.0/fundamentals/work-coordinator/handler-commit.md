---
title: Handler commit
pageType: concept
order: 3
version: 1.0.0
description: >-
  How a batch of handler results is committed in one round trip, and why a cancelled commit costs
  more than a slow one.
tags: 'work-coordinator, handler-commit, batching, savepoints, exactly-once, inbox'
codeReferences:
  - src/Whizbang.Core/Workers/InboxHandlerWorker.cs
  - src/Whizbang.Core/Workers/FailureFlushWorker.cs
  - src/Whizbang.Core/Workers/BatchFlusher.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Core/Messaging/HandlerCommitRequest.cs
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
  - src/Whizbang.Data.Postgres/Migrations/369_RepairAnswersAreAbsorbedCheaply.sql
  - src/Whizbang.Data.Postgres/Migrations/994_AnInboxStorePinsItsStreamsAfterItsMessages.sql
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/InboxHandlerWorkerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/BatchFlusherRetryTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/FailureFlushWorkerTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxDispatchWorkerControlPlaneDropLogTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ReceiveDoorbellCostSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CompositeCommitLockOrderSqlTests.cs
---

# Handler commit

The handler commit is the only true transactional unit in Whizbang. When an inbox handler runs successfully and emits new outbox messages, those writes must commit together with the inbox completion — otherwise crashes between the two produce duplicates or lost messages.

## The atomic bundle

`commit_handler_result` (and its batched cousin `commit_handler_batch`) carry the full handler result:

```
Atomic transaction:
  ┌──────────────────────────────────────────┐
  │  Mark inbox row M as processed           │  ← inbox completion
  │  INSERT outbox rows [O1, O2, ...]        │  ← messages handler emitted
  │  INSERT inbox rows [I1, I2, ...] (rare)  │  ← inbox messages handler emitted
  │  INSERT event_store rows for new events  │  ← (auto, downstream of outbox storage)
  │  INSERT perspective_event rows           │  ← (auto, from message_associations)
  │  pg_notify('wh_work', 'outbox')          │  ← if any outbox rows inserted
  │  inbox doorbell, by store_inbox_messages │  ← only a stream that was empty, never a duplicate
  │  pg_notify('wh_work', 'perspective')     │  ← if any perspective rows created
  └──────────────────────────────────────────┘
```

If any step fails, the whole bundle rolls back. The inbox row stays unprocessed; the next claim re-delivers it.

## Why atomic matters

Without atomicity, two failure scenarios produce silent corruption:

1. **Crash after outbox stored, before inbox completion**: next claim re-runs handler M, emits O1', O2' duplicates of O1, O2. Downstream consumers see duplicates.
2. **Crash after inbox completion, before outbox stored**: handler effects (the emitted O1, O2) are lost. Downstream never sees them.

Both are eliminated when the bundle commits in one transaction.

## Single-handler vs batched

| Method | Use when |
|---|---|
| `CommitHandlerResultAsync(req)` | One handler at a time. Simpler reasoning. |
| `CommitHandlerBatchAsync([req1, req2, ...])` | Multiple handlers per flush tick. Throughput multiplier — N handlers commit in ONE round-trip with one fsync. |

The C# `InboxHandlerWorker` defaults to the batched form via Nagle coalescing (default 25 ms window, 100 max batch).

## SAVEPOINT-per-handler isolation

`commit_handler_batch` uses PL/pgSQL `BEGIN..EXCEPTION` blocks to wrap each handler's bundle in an implicit subtransaction (savepoint):

```sql{
title: "Per-handler SAVEPOINT inside the commit batch"
description: "The commit function wraps each handler result in its own SAVEPOINT, so one failing handler rolls back alone instead of losing the whole batch."
category: "Workers"
difficulty: "ADVANCED"
tags: ["handler-commit", "savepoint", "batching", "plpgsql"]
}
FOR r IN SELECT elem FROM jsonb_array_elements(p_results) AS elem
LOOP
  BEGIN
    PERFORM commit_handler_result(r.elem);
    RETURN QUERY SELECT (r.elem->>'handler_id')::uuid, TRUE, NULL::text;
  EXCEPTION WHEN OTHERS THEN
    -- Implicit ROLLBACK TO SAVEPOINT: only THIS handler's writes rolled back.
    RETURN QUERY SELECT (r.elem->>'handler_id')::uuid, FALSE, SQLERRM::text;
  END;
END LOOP;
```

A failing bundle rolls back ONLY its own effects; siblings commit normally. The `InboxHandlerWorker` reads per-handler results and routes failures to the `FailureFlushWorker` for retry tracking.

## Throughput math

Single-handler-per-call (Option A): ~3-5 ms per call (commit + fsync). 100 handlers = 300-500 ms wall-clock latency, fundamentally serial.

Batched (Option B with savepoints): coalesce ~50 handlers in 25 ms, single fsync at outer commit. 50 handlers in ~10 ms = 50× speedup at burst.

## Cost: per-handler error reporting

The C# layer must read per-handler results and route failures individually:

```csharp{
title: "Read per-handler outcomes back from a commit batch"
description: "CommitHandlerBatchAsync returns one result per handler, so the caller can tell which handlers failed without re-running the batch."
framework: "NET10"
category: "Workers"
difficulty: "INTERMEDIATE"
tags: ["handler-commit", "batching", "error-reporting"]
}
var results = await coordinator.CommitHandlerBatchAsync(batch, ct);
foreach (var result in results) {
  if (!result.Success) {
    var matching = batch.First(r => r.HandlerId == result.HandlerId);
    await failureChannel.EnqueueAsync(WorkCategory.Inbox, new MessageFailure {
      MessageId = matching.InboxCompletion.MessageId,
      CompletedStatus = MessageProcessingStatus.None,
      Error = result.ErrorMessage ?? "unknown",
      Reason = MessageFailureReason.Unknown
    }, ct);
  }
}
```

This is the only place per-handler success/failure tracking exists. Worth the complexity for the throughput win.

## Commit failures are logged {#commit-failures-logged}

A row whose bundle fails in `commit_handler_batch` stays unprocessed, and the next claim re-delivers
it. So that an operator can see which traffic is failing without reading the rows, each failure is
logged at Warning with the message id, its message type and the error, then routed to the failure
channel as before.

One flush logs its first five failures individually and counts the rest in a single summary line, so
a flush where every row fails stays readable. Routing is never capped: every failed row still reaches
the failure channel, which records its error on the row. A failure result that names no request in
the flush cannot be routed; it is logged too, and its row keeps its lease until it lapses.
{verified: InboxHandlerWorkerTests.CommitFailure_IsLoggedAtWarning_WithTheMessageIdTypeAndErrorAsync, InboxHandlerWorkerTests.ManyCommitFailuresInOneFlush_LogTheFirstIndividually_ThenOneSummaryOfTheRestAsync, InboxHandlerWorkerTests.CommitFailure_ForAResultNamingNoRequest_IsStillLoggedAsync}

The type comes from `HandlerCommitRequest.MessageType`, an init-only property the dispatch worker
sets from the row it completes. It is used for logging only and is never part of the commit payload.
A request built without it logs the type as `unknown`.
{verified: InboxDispatchWorkerControlPlaneDropLogTests.Drop_CommitRequest_CarriesTheMessageTypeAsync}

```csharp{
title: "Naming the message type on a commit request"
description: "MessageType is init-only on the positional record, so a request gains it with an initializer or a with expression; it reaches the failure log line and never the commit payload."
framework: "NET10"
category: "Workers"
difficulty: "INTERMEDIATE"
tags: ["handler-commit", "logging", "inbox"]
tests: ["InboxHandlerWorkerTests.CommitFailure_IsLoggedAtWarning_WithTheMessageIdTypeAndErrorAsync", "InboxDispatchWorkerControlPlaneDropLogTests.Drop_CommitRequest_CarriesTheMessageTypeAsync"]
}
// request: a HandlerCommitRequest acknowledging one inbox row
var named = request with { MessageType = "Contracts.Orders.OrderPlaced, Contracts" };
await inboxHandlerWorker.EnqueueAsync(named, ct);

// If this row's bundle fails, the Warning names it:
// InboxHandlerWorker could not commit inbox message <id> (Contracts.Orders.OrderPlaced, Contracts): <error>. ...
```

Every row in a flush is released from this process's [held rows](inbox-dispatch.md#held-rows) when
the flush ends, whether its commit landed or failed, so a failed row can be claimed again.
{verified: InboxHandlerWorkerTests.CommitFlush_ReleasesTheHeldRow_WhetherItCommittedOrNotAsync, InboxHandlerWorkerTests.DisabledCommits_ReleaseTheHeldRow_TheyRefuseAsync}

### Log events {#log-events}

Category `Whizbang.Core.Workers.InboxHandlerWorker`.

| EventId | Level | When |
|---|---|---|
| 26 | Warning | A row's commit failed. Carries the message id, message type and error. |
| 27 | Warning | Summary of the failures in one flush beyond the first five. Carries the count and the flush size. |
| 28 | Warning | A failure result names no request in the flush. Carries the handler id and error. |

## Lock order {#lock-order}
{verified: CompositeCommitLockOrderSqlTests.ConcurrentCompositeCommits_WhoseChildrenShareStreamsInOppositeOrders_BothCommitWithoutADeadlockAsync}

Two commits running at once can store rows on the same streams. Two repair answers that carry the same missing event
commit as two composites, and each composite's children are stored by one `store_inbox_messages` call inside its
`commit_handler_result`. Two transactions that lock shared rows in different orders deadlock, and Postgres aborts one
with `40P01: deadlock detected`. So every inbox store takes its locks in one order:

1. **Every message row first.** The messages are sorted by stream id and then message id, and each message's rows
   (its deduplication entry, its inbox row and its state) are written in that order.
2. **Then every stream pin.** The streams to pin in `wh_active_streams` are collected while the messages are written,
   and pinned after the last one in a single `INSERT` sorted by stream id. `store_outbox_messages` has pinned its
   streams this way since migration 216.

Two stores that share messages and streams therefore always lock in the same sequence, whatever else each carries,
and neither can hold a lock the other already waits for.

Before migration 994 ([#2896](https://github.com/whizbang-lib/whizbang/issues/2896)) the inbox store pinned each
stream at the first new message it stored on that stream, in the middle of the loop. When one answer also carried an
earlier event of the stream that the other did not, its store took the pin before it reached the shared event, and
the other store reached the shared event before it took the pin. Each then held what the other waited for:

```mermaid{caption="Before migration 994 a stream's pin sat between message rows, so two stores sharing a message locked in opposite orders. Now every pin comes after every message row." tests=["CompositeCommitLockOrderSqlTests.ConcurrentCompositeCommits_WhoseChildrenShareStreamsInOppositeOrders_BothCommitWithoutADeadlockAsync"]}
sequenceDiagram
  participant A as Store A (events e1, e2 of stream S)
  participant DB as Postgres
  participant B as Store B (event e2 of stream S)
  Note over A,B: Before 994: pin at the first new message on the stream
  A->>DB: rows of e1, then pin S
  B->>DB: rows of e2
  A->>DB: rows of e2 (waits for B)
  B->>DB: pin S (waits for A)
  DB-->>B: 40P01 deadlock detected
  Note over A,B: Since 994: all message rows, then all pins sorted by stream id
  A->>DB: rows of e1, rows of e2
  B->>DB: rows of e2 (waits for A)
  A->>DB: pin S, commit
  B->>DB: e2 already stored (a duplicate), nothing to pin, commit
```

The failed composite was retried with backoff, so nothing was lost, but this path carries every composite expansion
and every batch a transport stores.

| Choice | Why |
| --- | --- |
| Pins after every message row | A store cannot know which of its messages another store also carries; with no pin between two message rows, both kinds of lock are taken in sorted order, whichever messages each store holds |
| One pin statement, sorted by stream id | Two stores pinning the same streams take them in one order, and the store runs one pin statement per call instead of one per stored message: the hot path gains no statement |
| The same order as `store_outbox_messages` | One lock order for both stores, so a reader of either knows the other |

## NOTIFY emission

After a successful bundle commits, `pg_notify('wh_work', '<category>')` fires for each category that received new rows. Postgres dedups `(channel, payload)` pairs at COMMIT, so 10 000 outbox inserts in one bundle deliver exactly **one** notification — burst-tolerant by design.

Listeners on other instances wake immediately (see [Notifications and pgbouncer](notifications-and-pgbouncer.md)).

### Inbox children are rung by the store {#inbox-children-rung-by-the-store}
{verified: ReceiveDoorbellCostSqlTests.CommitHandlerResult_AChildOnAStreamWithNoPendingWork_RingsItsOwnerOnceAsync, ReceiveDoorbellCostSqlTests.CommitHandlerResult_AChildAlreadySeen_RingsNoOneAsync, ReceiveDoorbellCostSqlTests.CommitHandlerResult_AChildOnAStreamWithPendingWork_RingsNoOneAsync}

`commit_handler_result` rings the owners of the outbox streams it stored, for `outbox` and `perspective`.
It does not ring the inbox streams of the inbox messages it stores. Those go through
`store_inbox_messages`, which already rings exactly the streams that need it: a stream whose queue was
empty, and never for a duplicate. A stream is therefore rung once per stored batch, not once by the store
and again by the commit.

This is a design choice (migration 369), with its reason on [A stream is rung once per stored
batch](notifications-and-pgbouncer.md#rung-once-per-stored-batch): the store alone knows which streams went
from empty to non-empty and which messages were duplicates, so a second ring from the commit can only ring
too much. It matters most when a handler stores a redelivery bundle's children, which are mostly
duplicates. Delivery, deduplication and ordering are unchanged.

## Related

- [Claim loop](claim-loop.md)
- [Batched flushers](batched-flushers.md)
- [Notifications and pgbouncer](notifications-and-pgbouncer.md)
- [Inbox dispatch](inbox-dispatch.md)

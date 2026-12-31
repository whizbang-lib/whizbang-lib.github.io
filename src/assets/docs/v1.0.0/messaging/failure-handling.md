---
title: "Failure Handling"
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: "Messaging"
order: 6
description: >-
  Sophisticated failure handling in Whizbang messaging including exponential
  backoff retry scheduling, stream-based failure cascades, dead-letter
  promotion, and bitwise message processing status tracking.
tags: 'failure-handling, retry, exponential-backoff, poison-messages, error-recovery, stream-cascade, resilience'
codeReferences:
  - src/Whizbang.Core/Messaging/WorkCoordinatorEnums.cs
  - src/Whizbang.Core/Messaging/MessageFailureReason.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Core/Messaging/IDeadLetterStore.cs
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
  - src/Whizbang.Core/Workers/OutboxPublishWorker.cs
  - src/Whizbang.Core/Workers/OutboxDrainWorker.cs
  - src/Whizbang.Data.Postgres/Migrations/017_ProcessOutboxFailures.sql
  - src/Whizbang.Data.Postgres/Migrations/018_ProcessInboxFailures.sql
  - src/Whizbang.Data.Postgres/Migrations/029_ProcessWorkBatch.sql
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/MessageFailureTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/MessageFailureReasonTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxDispatchWorkerSecurityContextRequiredTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/DefaultDeadLetterRecoveryPolicyTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/MessageProcessingStatusTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/PostgresFunctionTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxPublishWorkerDlqPromotionTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDispatchWorkerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeadLetterFilterTests.cs
lastMaintainedCommit: '62abd3a45'
---

# Failure Handling

## Overview

Whizbang implements sophisticated failure handling mechanisms including exponential backoff retry scheduling, stream-based failure cascades, and poison message detection. This document details how failures are tracked, scheduled for retry, and how they impact stream processing.

## Core Concepts

### Message Processing Status

Messages track their processing state using bitwise flags in the `status` column:

```csharp{title="Message Processing Status" description="Messages track their processing state using bitwise flags in the status column:" category="Architecture" difficulty="BEGINNER" tags=["Messaging", "C#", "Message", "Processing", "Status"] tests=["MessageProcessingStatusTests.MessageProcessingStatus_IsFlagsEnumAsync", "MessageProcessingStatusTests.MessageProcessingStatus_ValuesBitShiftedCorrectlyAsync", "MessageProcessingStatusTests.MessageProcessingStatus_CanCombineWithFailedAsync"]}
[Flags]
public enum MessageProcessingStatus {
    None = 0,           // No processing stages completed
    Stored = 1 << 0,    // Bit 0: Message persisted to inbox/outbox table
    EventStored = 1 << 1, // Bit 1: Event written to the event store (events only)
    Published = 1 << 2, // Bit 2: Message published to transport (outbox only)
    // Bits 3-14 reserved for future pipeline stages
    Failed = 1 << 15    // Bit 15 (32768): Processing failed at some stage
}
```

**Key Properties**:
- **Bitwise Flags**: Multiple states can coexist (e.g., `Stored | Failed = 32769`)
- **Status Progression**: `Stored → EventStored → Published` (outbox)
- **Failure Overlay**: `Failed` flag added via bitwise OR when message fails
- **Partial Completion**: `CompletedStatus` tracks what was accomplished before failure

### Failure Classification

```csharp{title="Failure Classification" description="Failure Classification" category="Architecture" difficulty="INTERMEDIATE" tags=["Messaging", "C#", "Failure", "Classification"] tests=["MessageFailureReasonTests.MessageFailureReason_HasExpectedValuesAsync", "MessageFailureReasonTests.MessageFailureReason_CanConvertToIntAsync", "MessageFailureReasonTests.MessageFailureReason_CanConvertFromIntAsync"]}
public enum MessageFailureReason {
    None = 0,                                  // No failure
    TransportNotReady = 1,                     // Transport not yet available
    TransportException = 2,                    // Transport threw during publish
    SerializationError = 3,                    // Cannot (de)serialize message
    ValidationError = 4,                       // Message validation failed
    MaxAttemptsExceeded = 5,                   // Exceeded retry limit (dead-lettered)
    LeaseExpired = 6,                          // Work lease expired mid-processing
    EventStorageFailure = 7,                   // Event store append failed
    Throttled = 8,                             // Broker throttled the publish
    SecurityContextEstablishmentFailure = 10,  // Establishing the security context timed out (transient, retried)
    EmptyStreamId = 11,                        // Event arrived with an empty stream id
    MessageBodyTooLarge = 12,                  // Body exceeds transport limits
    BodyClaimProviderUnknown = 13,             // Offloaded-body claim provider unknown
    BodyClaimIntegrityFailure = 14,            // Offloaded-body integrity check failed
    CompositeInnerEventLimitExceeded = 15,     // Composite exceeded inner-event cap
    CompositeExpansionFailure = 16,            // Composite fan-out failed
    BrokerDeadLetter = 17,                     // Dead-lettered at the broker, imported by the drain
    PoisonRedeliveryLoop = 18,                 // Same message redelivered past the poison bound
    BodyClaimCipherUnknown = 19,               // Offloaded-body cipher unknown
    MessagePayloadTooLarge = 20,               // Payload larger than the limit that applies
    BodyClaimUnsealed = 21,                    // Unsealed body claim where sealed is required
    MixedStreamRefused = 22,                   // WHIZ133: same event refused on a mixed stream
    OutboxStoreFailed = 23,                    // Outbox batcher could not store an accepted message
    InboxStoreFailed = 24,                     // Inbox batcher could not store an accepted message, or the inbox store refused a received one
    StreamSealed = 25,                         // Event refused: its stream is sealed (finalized or ended)
    StreamArchived = 26,                       // Event refused: its stream is archived and its type refuses appends
    AwaitingRestore = 27,                      // Event refused: its stream is archived; held until its restore
    ReceptorDenied = 28,                       // A receptor interceptor denied a receptor (dead-lettered)
    ReceptorQuarantined = 29,                  // A receptor interceptor quarantined the message for review
    AwaitingStreamHead = 30,                   // Not a failure: an inbox row waiting for its stream's head
    EventBodyMissing = 31,                     // A perspective row's event has no body (reaped); failed, then dead-lettered
    AwaitingPredecessor = 32,                  // Not a failure: an order-critical event waiting for its stream's earlier event
    StreamVersionConflict = 33,                // Another writer appended between the handling's read and its commit; delivered again
    DerivedIdCollision = 34,                   // A derived id already held by a different emission; held for review
    SecurityContextRequired = 35,              // The receiver's policy requires a security context the message lacks; held, never retried
    SerializerRegistrationMissing = 36,        // The build has no serializer registration for the message's type; a later build replays it once
    Unknown = 99                               // Default (not classified)
}
```

`AwaitingStreamHead` (30) is a waiting state, not a failure. An inbox row an instance leases shows it while it is held back behind an
earlier event of its stream that is not yet stored; it costs no attempt, never dead-letters the row, and clears when
the row is stored. `wh_report_inbox_rows_awaiting_head()` lists the rows that wait for their stream head, leased or not.
See [A row waiting for its stream head](../fundamentals/work-coordinator/claim-loop.md#a-row-waiting-for-its-stream-head).
{verified: AwaitingStreamHeadSqlTests.Claim_ARowHeldBackBehindAnUnstoredHead_ShowsItAwaitsTheStreamHeadAsync, AwaitingStreamHeadSqlTests.Claim_OnceTheHeadIsHeld_TheWaitingRowIsStored_AndNoLongerShowsItWaitsAsync}

`SecurityContextRequired` (35) and `SecurityContextEstablishmentFailure` (10) are different failures. Reason 35 is a
message that carries no context under a policy that requires one: the inbox worker dead-letters it at its first
refusal, before any receptor runs, and recovery holds it for review without retrying, because the same stored envelope
is refused the same way every time. Reason 10 is a context lookup that timed out, which is transient and retried. See
[the receiver holds a message with no context](../fundamentals/security/message-security#missing-context-dead-letter).
{verified: InboxDispatchWorkerSecurityContextRequiredTests.AMissingRequiredContext_DeadLettersAsSecurityContextRequired_NotMaxAttemptsAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_SecurityContextRequired_HoldsForReviewWithoutRetryAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_SecurityContextEstablishmentFailure_IsNotHeldLikeARefusalAsync}

`SerializerRegistrationMissing` (36) and `SerializationError` (3) are different failures too. Reason 36 is a payload the
build that received it cannot read because it has no serializer registration for the message's type: the stored type
name resolves to no registered type, or a type it needs has no JSON metadata in any registered context. The gap is in
the build, so recovery holds it on that build and the first start of a later build replays it once, with no operator
action. Reason 3 is a payload the serializer refuses as malformed JSON, which no build changes, so it stays held for
review. See [a missing registration is replayed after a deploy](../operations/dead-letter-queue/recovery.md#a-missing-registration-is-replayed-after-a-deploy).
A schedule occurrence whose payload the outbox drain cannot read is dead-lettered under the same reasons; see
[an occurrence that cannot be delivered](../fundamentals/temporal/temporal-engine.md#an-occurrence-that-cannot-be-delivered).
{verified: InboxDispatchWorkerUndeserializablePayloadTests.ClassifyPayloadRefusal_SeparatesARegistrationGapFromAMalformedPayloadAsync, InboxDispatchWorkerUndeserializablePayloadTests.Dispatch_UnregisteredMessageType_DeadLettersWithBody_AndNeverCompletesAsync, OutboxDrainWorkerCoverageTests.AnOccurrenceWhosePayloadIsRefused_IsDeadLettered_NeverCompletedAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_SerializerRegistrationMissing_HoldsOnTheBuildThatFailedAsync}

**Purpose**:
- Enable typed filtering (e.g., "retry only TransportUnavailable failures")
- Support different retry strategies per failure type
- Metrics and monitoring (failure classification dashboards)

### Retry Scheduling

**Exponential Backoff Formula** (from `process_outbox_failures` / `process_inbox_failures`):
```
scheduled_for = now + (30 seconds * LEAST(POWER(2, LEAST(attempts, 10)), 10))

Base interval: 30 seconds, multiplier capped at 10 (5-minute ceiling)
Attempts at failure time:
- 0: 30s * 2^0 = 30 seconds
- 1: 30s * 2^1 = 1 minute
- 2: 30s * 2^2 = 2 minutes
- 3: 30s * 2^3 = 4 minutes
- 4+: capped at 30s * 10 = 5 minutes
```

Note: the failure functions record the error and release the lease but do **not** increment `attempts` — attempt counting happens solely at claim time (`claim_orphaned_outbox` / `claim_orphaned_inbox` set `attempts = attempts + 1`), so each claim-process-fail cycle counts exactly once.

One exception to the backoff schedule: a failing temporal-schedule occurrence whose schedule declares an at-most-once delivery guarantee is parked terminally (`scheduled_for = 'infinity'`, never claimable again) instead of retried, with the failure durably recorded in `wh_schedule_runs`. A parked row holds back nothing on its stream. All other messages take the exponential-backoff path above.

A failed message that waits for its retry holds back the later messages of its stream until it succeeds or is dead-lettered. In the inbox that applies to a stream's commands and events separately. See [a stream moves from its first row](../fundamentals/work-coordinator/claim-loop.md#a-stream-moves-from-its-first-row).
{verified: InboxStreamPrefixClaimSqlTests.Claim_ARetryOnItsWay_HoldsTheRowsAfterItAsync, InboxStreamPrefixClaimSqlTests.Claim_ACommandAndAnEventOfOneStream_NeverWaitForEachOtherAsync}

## Failure Processing Flow {#failure-flow}

### Basic Failure and Retry

```mermaid{caption="Basic failure and retry — a failed message is stamped Failed with an exponential-backoff scheduled_for and its lease released, then reclaimed and reprocessed once the schedule elapses." tests=["PostgresFunctionTests.ProcessOutboxFailures_SetsFailureFlagsAndSchedulesRetryAsync"]}
sequenceDiagram
    participant I as Instance
    participant DB as PostgreSQL
    participant H as Handler/Transport

    I->>DB: ClaimWorkAsync()
    DB-->>I: WorkBatch: [M1]

    I->>H: Process M1
    H-->>I: ❌ Exception: Network timeout

    I->>DB: ReportFailuresAsync(Outbox,<br/>[M1: error="Network timeout"])
    DB->>DB: UPDATE wh_outbox<br/>SET status = status | Failed (32768),<br/>error = "Network timeout",<br/>failure_reason = ...,<br/>scheduled_for = now + (30s * LEAST(2^attempts, 10)),<br/>instance_id = NULL,<br/>lease_expiry = NULL<br/>WHERE message_id = M1
    Note over DB: M1: attempts=1 (bumped at claim time)<br/>scheduled_for = now + 1 min<br/>Status: Stored | Failed (32769)

    Note over I: Wait 1 minute...

    I->>DB: ClaimWorkAsync()
    DB->>DB: Find claimable messages:<br/>WHERE scheduled_for IS NULL OR scheduled_for <= now
    DB-->>I: WorkBatch: [M1] (retry)

    I->>H: Process M1 (retry)
    H-->>I: ✅ Success

    I->>DB: CompleteOutboxPublishedAsync([M1])
    DB->>DB: DELETE row<br/>(outbox done when published;<br/>debug mode retains + stamps published_at)
    Note over DB: ✅ M1 processed successfully<br/>after retry
```

### Retry Schedule Timeline

```mermaid{caption="Retry-schedule timeline — each claim bumps attempts and the next failure schedules 30s x 2^attempts (capped at 5 minutes) until a retry succeeds." tests=["PostgresFunctionTests.ProcessOutboxFailures_CapsExponentialBackoffAt5MinutesAsync"]}
flowchart LR
    F0["M1 initial attempt<br/>Fail (attempts=0)<br/>scheduled_for = now + 30s * 2^0 = now + 30s"]
    W0["Cannot claim<br/>(scheduled_for > now)"]
    R1["Retry #1 (claim bumps attempts to 1)<br/>Fail<br/>scheduled_for = now + 30s * 2^1 = now + 1 min"]
    W1["Cannot claim<br/>(scheduled_for > now)"]
    R2["Retry #2<br/>Success → Published"]

    F0 --> W0
    W0 -->|"30s later"| R1
    R1 --> W1
    W1 -->|"1 min later"| R2

    class F0,R1 layer-event
    class W0,W1 layer-command
    class R2 layer-core
```

## Stream-Based Failure Cascades {#failure-cascade}

### Problem: Blocking Entire Stream

When message M1 in stream S fails, what happens to messages M2, M3, M4 that come after it?

**Options**:
1. **Block all**: M2, M3, M4 stuck until M1 succeeds (could wait forever)
2. **Continue**: Process M2, M3, M4 anyway (violates stream ordering)
3. **Cascade release**: Allow releasing M2, M3, M4 to unblock stream

**Whizbang's Approach**: Cascade release with explicit control

:::updated
The work-pump decomposition removed the legacy single batch API through which a caller could release rows by completing them with `Status = 0`. This area changed in two ways:

1. The `Status = 0` release branch still exists in SQL (`process_outbox_completions`, migration `013`), but nothing in the current release calls that function: outbox completions flow through `CompleteOutboxPublishedAsync`, which deletes the row. Releasing the rows behind a failure is now automatic, done by the failure report itself (below).
2. `claim_orphaned_outbox` enforces a stream-ordering check: a later message cannot be claimed while an **earlier** message in the same stream failed and waits for its retry. Releasing downstream leases therefore does not let the stream skip past a scheduled failed message; downstream messages become claimable only once the failed message's `scheduled_for` elapses or its row is removed.

The built-in mechanism that actually unblocks a stream today is dead-letter promotion (below), which deletes the failed row from the work table. The rest of this section describes the release the failure report performs.
:::

### Automatic Release on Failure

**Mechanism**: `OutboxDrainWorker` publishes a stream's leased rows in order and stops the stream at its first failure: the rows behind the failed one stay leased and unpublished. The failure goes onto the failure channel, and `FailureFlushWorker` reports it with `ReportFailuresAsync` (`report_failures`, which dispatches outbox failures to `process_outbox_failures`). For each failed row, `process_outbox_failures`:

- Sets the Failed flag, records the error and reason, schedules the retry with exponential backoff (30 s × 2^attempts, capped at 5 minutes), and clears the row's lease.
- Releases the rest of the run (migration 171): the later rows of the same stream that the same instance still leases have their lease cleared and the attempt their claim charged refunded, since none of them was attempted.

**Effect**:
- M1: Marked as failed, scheduled for retry
- M2, M3: Leases cleared (`instance_id = NULL`, `lease_expiry = NULL`), attempt refunded
- M2, M3: Status unchanged (still `Stored`)
- M2, M3: Unowned, but the claim's ordering rule keeps them behind M1 until M1's `scheduled_for` elapses or M1 leaves the work table (for example by dead-letter promotion)

The drain keeps the same order when it fetches: it returns a stream only up to its first pending row the instance does not hold, so a row leased after the failure is not published ahead of the retry ([a stream is published only as a prefix](../fundamentals/work-coordinator/per-stream-drain#a-stream-is-published-only-as-a-prefix)).

### Cascade Release Sequence Diagram

```mermaid{caption="Release on failure: the failure report retries the failed row with backoff and releases the rows behind it, which the claim's ordering rule then holds until the retry is due." tests=["OutboxStreamRunSqlTests.ProcessOutboxFailures_MidRun_ReleasesTheRestOfTheRunToBeRetriedInOrderAsync"]}
sequenceDiagram
    participant D as OutboxDrainWorker
    participant F as FailureFlushWorker
    participant C as ClaimWorker
    participant DB as PostgreSQL

    Note over DB: Stream S has messages M1, M2, M3<br/>(all leased by this instance)

    D->>D: Publish M1 → ❌ Fails
    D->>D: Hold M2, M3<br/>(a stream stops at its first failure)
    D->>F: failure channel (M1)

    F->>DB: ReportFailuresAsync<br/>(report_failures → process_outbox_failures)

    DB->>DB: UPDATE wh_outbox<br/>SET status = status | Failed,<br/>scheduled_for = now + backoff,<br/>instance_id = NULL, lease_expiry = NULL<br/>WHERE message_id = M1

    DB->>DB: UPDATE wh_outbox<br/>SET instance_id = NULL, lease_expiry = NULL,<br/>attempts = attempts - 1<br/>WHERE stream = S, after M1, same holder<br/>-- M2, M3: status unchanged

    Note over DB: M1: Failed, scheduled for retry<br/>M2, M3: Released, held behind M1

    C->>DB: ClaimWorkAsync (claim_work)
    DB->>DB: M1: scheduled_for > now (not claimable)<br/>M2, M3: an earlier row is deferred (blocked)

    Note over C,DB: Once M1's scheduled_for elapses

    C->>DB: ClaimWorkAsync (claim_work)
    DB-->>C: Stream S claimable again, leased to an instance
    C->>D: outbox drain channel (S)
    D->>DB: FetchOutboxBatchAsync (fetch_outbox_batch)
    D->>D: Publish M1, M2, M3 in order
    Note over DB: Completions reach complete_outbox_published<br/>through OutboxCompletionFlushWorker
```

### Cascade Decision Matrix

| M1 State | M2 Lease Cleared? | M2 Claimable? | Ordering Impact |
|---|---|---|---|
| Failed, scheduled | No | ❌ Blocked | M2 waits for M1 retry |
| Failed, scheduled | Yes (released by the failure report) | ❌ Blocked | Stream-ordering check in `claim_orphaned_outbox` blocks M2 until M1's `scheduled_for` elapses |
| Failed, not scheduled | Yes | ✅ Can claim | Stream continues (M1 poisoned?) |
| Processing (active lease) | N/A | ❌ Blocked | Normal stream ordering |
| Completed | N/A | ✅ Can claim | Normal progression |

### Use Cases for Cascade Release

**1. Independent Events**:
```
M1: CustomerCreated (fails due to validation)
M2: CustomerAddressUpdated (can proceed without M1)
M3: CustomerEmailUpdated (can proceed without M1)

→ Release M2, M3 to continue processing
```

**2. Retry Later Strategy**:
```
M1: SendEmail (fails due to SMTP unavailable)
M2: LogEmailSent (depends on M1)
M3: UpdateCustomerPreferences (independent)

→ Release M3, keep M2 blocked
```

**3. Poison Message Handling**:
```
M1: ProcessLargeFile (exceeds memory, always fails)
M2, M3, M4: Other events (independent)

→ Mark M1 as poison (manual intervention)
→ Release M2, M3, M4 to continue stream
```

## Poison Message Detection {#poison-messages}

### What is a Poison Message?

**Definition**: A message that repeatedly fails processing and cannot succeed, blocking the queue.

**Characteristics**:
- High retry count (e.g., `attempts > 10`)
- Consistent failure reason (e.g., SerializationError)
- Blocks stream processing
- Requires manual intervention

### Detection Criteria

```sql{title="Detection Criteria" description="Detection Criteria" category="Architecture" difficulty="BEGINNER" tags=["Messaging", "Sql", "Detection", "Criteria"]}
-- Find potential poison messages
SELECT message_id, destination, message_type, attempts, error,
       failure_reason, scheduled_for, created_at
FROM wh_outbox
WHERE attempts >= 10  -- High retry count
  AND (status & 32768) = 32768  -- Failed flag set
  AND scheduled_for IS NOT NULL  -- Still scheduled for retry
ORDER BY attempts DESC, created_at ASC;
```

### Built-In Dead-Letter Promotion

Whizbang ships a first-class internal dead-letter queue (the `wh_dead_letters` table, written via `IDeadLetterStore`). Three internal paths promote rows whose `attempts` exceed a configurable cap — each cap defaults to **10**:

| Path | Worker | Option (default) |
|---|---|---|
| Inbox dispatch | `InboxDispatchWorker` | `InboxDispatchWorkerOptions.MaxInboxAttempts = 10` |
| Outbox publish | `OutboxPublishWorker` / `OutboxDrainWorker` | `MaxOutboxAttempts = 10` |
| Perspective apply | `PerspectiveWorker` (pre-apply filter) | `PerspectiveWorkerOptions.MaxPerspectiveEventAttempts = 10` |

When the cap is exceeded, the row is moved to `wh_dead_letters` with `MessageFailureReason.MaxAttemptsExceeded` (preserving the last real error text as the forensic snapshot) and deleted from its work table, unblocking the stream. Setting an option to `null` restores infinite-retry behavior. See the Dead Letter Queue operations pages for recovery flows.

### Additional Handling Strategies

**1. Manual Intervention**:
- Set `scheduled_for = 'infinity'` (never claimable again — this is what the at-most-once schedule path does; note `scheduled_for = NULL` does the opposite and makes the row immediately claimable)
- Alert operations team

**2. Circuit Breaker**:
- Detect repeated failures of same type
- Temporarily stop processing that message type
- Alert and investigate root cause

## Partial Completion Tracking {#partial-completion}

### CompletedStatus Field

When a message fails, it may have completed some steps before failing. The `CompletedStatus` field tracks what was accomplished.

```csharp{title="CompletedStatus Field" description="When a message fails, it may have completed some steps before failing." category="Architecture" difficulty="BEGINNER" tags=["Messaging", "C#", "CompletedStatus", "Field"] tests=["MessageFailureTests.MessageFailure_AllReasonTypes_CanBeAssignedAsync", "MessageFailureTests.MessageFailure_WithReason_StoresReasonAsync", "MessageFailureTests.MessageFailure_WithoutReason_DefaultsToUnknownAsync"]}
public record MessageFailure {
    public required Guid MessageId { get; init; }
    public required MessageProcessingStatus CompletedStatus { get; init; }
    public required string Error { get; init; }
    public MessageFailureReason Reason { get; init; } = MessageFailureReason.Unknown;
}
```

**Example**:
```csharp{title="CompletedStatus Field (2)" description="CompletedStatus Field" category="Architecture" difficulty="INTERMEDIATE" tags=["Messaging", "C#", "CompletedStatus", "Field"] tests=["MessageFailureTests.MessageFailure_AllReasonTypes_CanBeAssignedAsync", "PostgresFunctionTests.ProcessOutboxFailures_SetsFailureFlagsAndSchedulesRetryAsync"]}
// Message M1: Store to DB ✅, Store to Event Store ✅, Publish to Transport ❌
await coordinator.ReportFailuresAsync(
    WorkCategory.Outbox,
    [
        new MessageFailure {
            MessageId = message1Id,
            CompletedStatus = MessageProcessingStatus.Stored | MessageProcessingStatus.EventStored,
            Error = "Transport unavailable"
        }
    ]
);

// Result:
// status = (Stored | EventStored) | (Stored | EventStored) | Failed
//        = Stored | EventStored | Failed
```

### SQL Update Logic

```sql{title="SQL Update Logic" description="SQL Update Logic (from 017_ProcessOutboxFailures.sql)" category="Architecture" difficulty="BEGINNER" tags=["Messaging", "Sql", "SQL", "Update", "Logic"]}
UPDATE wh_outbox o
SET status = o.status | v_failure.status_flags | 32768,  -- Add completed flags + Failed flag
    error = v_failure.error_message,
    failure_reason = COALESCE(v_failure.failure_reason, 0),
    -- Exponential backoff: 30s * 2^attempts, capped at 5 minutes
    scheduled_for = p_now + (INTERVAL '30 seconds' * LEAST(POWER(2, LEAST(o.attempts, 10)), 10)),
    instance_id = NULL,
    lease_expiry = NULL
WHERE o.message_id = v_failure.msg_id;
-- Note: attempts is NOT incremented here; claim_orphaned_outbox is the
-- sole source of attempt counting.
```

**Rationale**:
- Avoid re-executing already completed steps on retry
- Idempotency: Bitwise OR ensures flags only add, never remove
- Resume from failure point

## Failure Metrics and Monitoring

### Key Metrics to Track

**1. Retry Count Distribution**:
```sql{title="Key Metrics to Track" description="Key Metrics to Track" category="Architecture" difficulty="BEGINNER" tags=["Messaging", "Sql", "Key", "Metrics", "Track"]}
SELECT attempts, COUNT(*) as message_count
FROM wh_outbox
WHERE (status & 32768) = 32768  -- Failed messages
GROUP BY attempts
ORDER BY attempts;
```

**2. Failure Reasons**:
```sql{title="Key Metrics to Track (2)" description="Key Metrics to Track" category="Architecture" difficulty="BEGINNER" tags=["Messaging", "Sql", "Key", "Metrics", "Track"]}
SELECT failure_reason, COUNT(*) as count
FROM wh_outbox
WHERE (status & 32768) = 32768
GROUP BY failure_reason
ORDER BY count DESC;
```

**3. Scheduled Retry Backlog**:
```sql{title="Key Metrics to Track (3)" description="Key Metrics to Track" category="Architecture" difficulty="BEGINNER" tags=["Messaging", "Sql", "Key", "Metrics", "Track"]}
SELECT COUNT(*) as scheduled_count,
       MIN(scheduled_for) as next_retry,
       MAX(scheduled_for) as latest_retry
FROM wh_outbox
WHERE scheduled_for IS NOT NULL
  AND scheduled_for > NOW();
```

**4. Poison Message Candidates**:
```sql{title="Key Metrics to Track (4)" description="Key Metrics to Track" category="Architecture" difficulty="BEGINNER" tags=["Messaging", "Sql", "Key", "Metrics", "Track"]}
SELECT COUNT(*) as poison_candidates
FROM wh_outbox
WHERE attempts >= 10
  AND (status & 32768) = 32768;
```

## Configuration and Tuning

### Retry Configuration

**Base Interval** (fixed at 30 seconds in the SQL failure functions):
- The `30s * 2^attempts` schedule is baked into `process_outbox_failures` / `process_inbox_failures`.

**Backoff Cap** (built-in, 5 minutes):
- The multiplier is capped at 10 (`LEAST(POWER(2, LEAST(attempts, 10)), 10)`), so no retry waits longer than 5 minutes.

**Max Attempts** (worker options, default 10):
- `MaxInboxAttempts`, `MaxOutboxAttempts`, and `MaxPerspectiveEventAttempts` each default to 10; exceeding the cap promotes the row to `wh_dead_letters`.
- Low (5-10): Quick dead-letter promotion
- High (20+): Aggressive retry (long outages)
- `null`: Infinite retry (legacy behavior)

### Stream Ordering vs. Availability

**Trade-off**:
- **Strict Ordering**: Block stream on failure (wait for M1 to succeed)
- **High Availability**: Release downstream messages (allow M2, M3 to proceed)

**Decision Matrix**:

| Scenario | Strategy | Rationale |
|---|---|---|
| Financial transactions | Strict ordering | Cannot process M2 without M1 |
| Audit logs | Strict ordering | Preserve temporal order |
| Notifications | High availability | Independent messages, release OK |
| Analytics events | High availability | Eventually consistent, release OK |

## Troubleshooting

### Problem: Message Stuck in Retry Loop

**Symptoms**:
- Message has high `attempts` count
- `scheduled_for` keeps advancing
- Never succeeds

**Diagnostic Steps**:
1. Check error message:
   ```sql
   SELECT message_id, attempts, error, scheduled_for
   FROM wh_outbox
   WHERE message_id = '<stuck_message_id>';
   ```

2. Check failure reason classification:
   ```sql
   SELECT failure_reason FROM wh_outbox WHERE message_id = '<stuck_message_id>';
   ```

3. Inspect message data:
   ```sql
   SELECT event_data FROM wh_outbox WHERE message_id = '<stuck_message_id>';
   ```

**Common Causes**:
- Malformed message (SerializationError)
- Validation failure (will never pass)
- External dependency permanently unavailable
- Message too large (always exceeds limits)

**Solutions**:
- Move to dead letter queue (removing the row also unblocks later messages in the stream)
- Fix underlying issue and reset `attempts = 0`

### Problem: Stream Completely Blocked

**Symptoms**:
- No messages in stream are processing
- All messages have `scheduled_for` in future
- Backlog growing

**Diagnostic Steps**:
1. Find blocking message:
   ```sql
   SELECT message_id, created_at, attempts, scheduled_for
   FROM wh_outbox
   WHERE stream_id = '<blocked_stream_id>'
   ORDER BY created_at ASC
   LIMIT 1;
   ```

2. Check if it's a poison message:
   ```sql
   SELECT attempts FROM wh_outbox WHERE message_id = '<blocking_message_id>';
   ```

**Solutions**:
- Release blocking message to dead letter queue (deleting the row lifts the stream-ordering block on later messages)
- Reset `scheduled_for = NOW()` to trigger immediate retry

## Related Documentation

- [Work Coordination](work-coordination.md) - Overview and architecture
- [Multi-Instance Coordination](multi-instance-coordination.md) - Cross-instance scenarios
- [Idempotency Patterns](idempotency-patterns.md) - Deduplication strategies
- [Outbox Pattern](outbox-pattern.md) - Transactional outbox implementation
- [Inbox Pattern](inbox-pattern.md) - Deduplication and handler invocation

## Implementation

### PostgreSQL Functions

The retry/failure machinery is split across per-concern migration functions, reached through the focused work-pump functions in migration `029_ProcessWorkBatch.sql` (`report_failures` dispatches to the failure functions; `claim_work` calls the claim functions; the legacy single orchestrator function was removed by that migration; later migrations redefine several of these functions, and the latest definition is the one in effect):

- `017_ProcessOutboxFailures.sql` — `process_outbox_failures`: Failed flag, error text, failure_reason, exponential backoff
- `018_ProcessInboxFailures.sql` — `process_inbox_failures`: inbox-side equivalent
- `024_ClaimOrphanedOutbox.sql` / `025_ClaimOrphanedInbox.sql` — attempt counting (`attempts = attempts + 1` at claim time)
- `050_WhDeadLetters.sql` / `051_DeadLetterRecovery.sql` — internal dead-letter table + recovery functions

### C# Records

See: `src/Whizbang.Core/Messaging/IWorkCoordinator.cs` (the `MessageFailure` and `MessageCompletion` records live alongside the coordinator interface)

```csharp{title="C# Records" description="MessageFailure record from IWorkCoordinator.cs" category="Architecture" difficulty="BEGINNER" tags=["Messaging", "Records"] tests=["MessageFailureTests.MessageFailure_AllReasonTypes_CanBeAssignedAsync", "MessageFailureTests.MessageFailure_WithReason_StoresReasonAsync", "MessageFailureTests.MessageFailure_WithoutReason_DefaultsToUnknownAsync"]}
public record MessageFailure {
    public required Guid MessageId { get; init; }
    public required MessageProcessingStatus CompletedStatus { get; init; }
    public required string Error { get; init; }
    public MessageFailureReason Reason { get; init; } = MessageFailureReason.Unknown;
}
```

### Tests

- `tests/Whizbang.Data.Dapper.Postgres.Tests/PostgresFunctionTests.cs` — `ProcessOutboxFailures_SetsFailureFlagsAndSchedulesRetryAsync` and related SQL-function tests
- `tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/MessageFailureTests.cs` — failure record + reason classification
- `tests/Whizbang.Core.Component.Tests/Workers/OutboxPublishWorkerDlqPromotionTests.cs` — outbox max-attempts dead-letter promotion
- `tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeadLetterFilterTests.cs` — perspective pre-apply dead-letter filter

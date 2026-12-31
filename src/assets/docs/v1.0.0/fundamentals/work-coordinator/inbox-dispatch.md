---
title: Inbox dispatch
pageType: concept
order: 6
version: 1.0.0
description: >-
  How the inbox dispatch worker runs the rows the drain queues, and how it keeps the leases of every
  row the process holds so a row waiting in memory is neither charged another attempt nor run twice.
tags: 'work-coordinator, inbox, dispatch, leases, lease-renewal, held-rows, attempts, logging, fair-share'
codeReferences:
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
  - src/Whizbang.Core/Workers/FairShareDispatchQueue.cs
  - src/Whizbang.Core/Messaging/IInboxChannelWriter.cs
  - src/Whizbang.Core/Messaging/InboxChannelWriter.cs
  - src/Whizbang.Core/Messaging/InboxLeaseSweep.cs
  - src/Whizbang.Core/Workers/InboxHandlerWorker.cs
  - src/Whizbang.Core/Workers/LeaseHandleOptions.cs
  - src/Whizbang.Core/Workers/LeaseRenewalWorker.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Data.Postgres/Migrations/255_LeaseRenewalIsScopedToTheHolder.sql
testReferences:
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/FairShareDispatchQueueTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDispatchWorkerParallelismTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/InboxChannelWriterHeldRowsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxDispatchWorkerHeldLeaseTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxDispatchWorkerCompletesAfterHandlingTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDispatchWorkerLeaseKeeperTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxHandlerWorkerTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxDispatchWorkerCacheLifetimeTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDispatchWorkerCompositeCommitTests.cs
---

# Inbox dispatch

The inbox dispatch worker runs the inbox rows the [per-stream drain](per-stream-drain.md) queues. It
reads the inbox channel, queues each row behind its stream's earlier rows so one stream's rows run in
order, lets its consumers take the rows the [fair share](#fresh-and-re-taken-work) allows, invokes the
receptors and lifecycle stages, and hands each row's completion to the batched
[handler commit](handler-commit.md).

Between the claim that leases a row and the commit that completes it, the row lives in this
process's memory. This page covers how the process keeps those rows' leases for as long as it holds
them.

## Fresh and re-taken work {#fresh-and-re-taken-work}
{verified: FairShareDispatchQueueTests.ReTakenWorkIdle_FreshWorkUsesEverySlotAsync, FairShareDispatchQueueTests.FreshWorkIdle_ReTakenWorkUsesEverySlotButTheFreshReserveAsync, FairShareDispatchQueueTests.BothBusy_EachClassGetsAtLeastItsMinimum_TheRestInArrivalOrderAsync, FairShareDispatchQueueTests.AStreamsRows_RunOneAtATime_InArrivalOrderAsync, FairShareDispatchQueueTests.AStream_IsClassedByTheRowItRunsNext_EachTimeItsTurnComesAsync, InboxDispatchWorkerParallelismTests.AFreshRow_IsNotHeldBehindASlowReTakenRowThatSharedItsQueueAsync, InboxDispatchWorkerParallelismTests.ReTakenWork_LeavesTheReservedConsumerToFreshWorkAsync}

The worker runs `MaxConcurrentDispatch` consumers (default 8, at most the gate's permits). They used to
read one first-in, first-out queue each, chosen by the row's stream. A row then waited behind whatever
sat at its queue's head: when thousands of rows whose handler outran their lease were taken again, they
sat at the head of every queue, and an interactive command queued behind one waited for that handler.

The consumers now take from one queue that knows two classes of work:

- **fresh work**: a row on its first attempt;
- **re-taken work**: a row whose claim charged a second attempt or later, because its lease lapsed or an
  attempt failed.

A row the claim renewed without an attempt (the [renewal of the instance's own lapsed leases](claim-loop.md#an-owner-renews-the-leases-it-let-run-out))
keeps its attempt count and runs as fresh work; the claim keeps that renewal to what its bound has left after the
acquisition, which takes lapsed rows as re-taken work first.

A slot is never taken back from a running row, so the share is kept by what a free consumer takes next:

| Waiting | A free consumer takes |
|---|---|
| fresh work only | fresh work, on every consumer |
| re-taken work only | re-taken work, on every consumer but the ones reserved for fresh work |
| both | the class below its minimum first, then the row that arrived first |

Each class's minimum is `ceil(MinimumWorkShare × consumers)`, two of the default eight; with one consumer
nothing can be reserved. Re-taken work never takes the consumers reserved for fresh work, so a fresh row
never waits behind a slow re-taken one, while fresh work may use every consumer when nothing re-taken is
waiting. The share is the same `Whizbang:Workers:Claim:MinimumWorkShare` that divides each
[claim's row bound](claim-loop.md#fresh-and-re-taken-work).

A stream's rows still run one at a time and in the order they arrived. Each time a stream's turn comes it
waits in the class of the row it runs next, so a stream that is never idle runs its re-taken rows as
re-taken work rather than keeping the class its first row gave it. Between streams, rows go in arrival
order inside their class, and streams no longer wait behind each other because their ids hashed to the
same queue.

## Completed after handling {#completed-after-handling}
{verified: InboxDispatchWorkerCompletesAfterHandlingTests.TheRow_IsCompleted_OnlyAfterEveryStageAsync, InboxDispatchWorkerCompletesAfterHandlingTests.AFailedHandler_FailsTheAttempt_AndNeverCompletesTheRowAsync, InboxDispatchWorkerCompletesAfterHandlingTests.AnyOtherMessage_IsCompletedBeforeItsPostInboxHandlersAsync}

The worker hands a row's completion to the commit after the PreInbox stage and before the PostInbox stage, where a receptor
with no `[FireAt]` runs. A message whose dispatch context says `CompletesAfterHandling` takes the other order: the four inbox
stages run in turn, the detached ones awaited, and the row is completed only once they all succeeded. A receptor that fails
fails the attempt, so the row is retried and, at the attempt bound, dead-lettered; an instance that stops in the middle
leaves a row another instance claims when its lease lapses. The receptors then run within the row's lease, so a very long one
is bounded by the lease's renewals.

A service's own copy of a [storage change event](../storage/storage-change-events#handlers-run-from-the-inbox) is such a message.
The mark is set where the message is put in the inbox and is never on a copy sent to another service.

## Held rows {#held-rows}

A row the drain writes to the inbox channel is **held** by this process until it is finished here.
A held row is in one of four states:

| State | Meaning | Ends when |
|---|---|---|
| Queued | Written to the inbox channel, waiting for a dispatch consumer. | A consumer takes it, or its renewals run out. |
| Dispatching | A consumer is running its receptors. | The dispatch ends: a completion handed to the commit channel moves it to awaiting commit, a failed attempt to failure pending; any other ending releases it. |
| Awaiting commit | Dispatched; its completion waits in the batched commit channel. | The commit lands. One that failed moves the row to failure pending. |
| Failure pending | Its attempt failed and the failure is not stored yet. | The failure is stored or given up, or the next pass of the lease keeper finds it still waiting. |

A row also stops being held when its renewals run out (below), when a renewal does not cover it
(below), or when nothing has renewed it for 600 seconds. {verified: InboxChannelWriterHeldRowsTests.EndDispatch_ReleasesTheRow_UnlessItsCommitIsPendingAsync, InboxChannelWriterHeldRowsTests.ARenewedRow_IsNotAgedOutOfTheHeldSetAsync, InboxHandlerWorkerTests.CommitFlush_ReleasesACommittedRow_AndHoldsAFailedOneUntilItsFailureLandsAsync}

```mermaid{caption="A held inbox row: queued by the drain, dispatched once, and released when its commit lands or its failure is stored. In every state the lease keeper renews it until its renewals for that state run out, or until a renewal does not cover it." tests=["InboxChannelWriterHeldRowsTests.TheFirstCopyTakesTheDispatchTicket_ADuplicateCopyDoesNotAsync", "InboxChannelWriterHeldRowsTests.EndDispatch_ReleasesTheRow_UnlessItsCommitIsPendingAsync", "InboxDispatchWorkerHeldLeaseTests.Dispatch_HandingTheCommitOn_KeepsTheRowHeldUntilTheCommitLandsAsync", "InboxChannelWriterHeldRowsTests.Sweep_PastTheCap_ReleasesTheRowAndReportsItsStateAndTypeAsync", "InboxDispatchWorkerHeldLeaseTests.Keeper_ARowItsRenewalDidNotCover_StopsBeingHeld_AndIsNotDispatchedAsync"]}
stateDiagram-v2
  [*] --> Queued: drain writes the row
  Queued --> Dispatching: first copy takes the dispatch ticket
  Queued --> [*]: renewals run out (handed back, attempt refunded)
  Queued --> [*]: renewal not covered (not dispatched, logged)
  Dispatching --> AwaitingCommit: completion handed to the commit channel
  Dispatching --> [*]: dispatch ends without a commit or a failure
  Dispatching --> FailurePending: the attempt failed
  AwaitingCommit --> FailurePending: the commit failed
  FailurePending --> [*]: failure stored or given up
  FailurePending --> [*]: still waiting after half a lease (let go, logged)
  Dispatching --> [*]: renewals run out (lapse logged)
  Dispatching --> [*]: renewal not covered (deadline not extended, logged)
  AwaitingCommit --> [*]: commit landed
  AwaitingCommit --> [*]: renewals run out (lapse logged)
  AwaitingCommit --> [*]: renewal not covered (logged)
```

### A row whose attempt failed {#failure-pending}

{verified: InboxFailurePendingHoldTests.AStreamOfferedAgain_BeforeTheFailureIsStored_DoesNotRunTheHandlerAgain_AndItsRetryDoesAsync, InboxFailurePendingHoldTests.AFetchThatReadTheRowBeforeItsFailureLanded_DoesNotRunTheHandlerAgain_AndItsRetryDoesAsync, InboxFailurePendingHoldTests.AFetchThatReadTheRowBeforeItsCommitLanded_DoesNotDispatchItAgainAsync, InboxChannelWriterFailurePendingTests.AFailureThatNeverLands_LetsTheRowGoAtTheNextSweep_WithNoRenewalAsync, FailureFlushWorkerHeldRowsTests.AFlushThatFailsOnce_KeepsTheRowHeld_UntilTheOneThatLandsAsync}

Failures are stored in batches, a moment after the attempt ends. Until then the store still shows the row as it was before the
failure, and a drain of its stream would run the handler again on the attempt that has just failed, with no delay and no
attempt counted. So the row stays held until its failure is stored, and its retry comes when the store says it is due.

The same applies to a drain that read the row just before its failure, or its completion, was stored and queues it just after.
Each drain therefore passes over the rows this process let go of while it was reading. Both rules are kept in memory and add no
statement to the claim.

A failure that is never stored holds nothing for good: the row is let go when the flush gives up, when the service stops, and
at the latest at the lease keeper's first pass after half a lease (150 seconds by default). Its lease is not renewed in the
meantime.

### The rows behind a failed one {#behind-a-failed-row}

{verified: InboxRowsBehindAFailedOneTests.ARowBehindAFailedOne_IsDispatchedAfterItsRetry_AndIsNotChargedForTheWaitAsync, InboxFailurePendingHoldTests.TheRowsBehindAFailedOne_WaitForItsRetryAsync, StorageChangeHandlingTests.ARowQueuedWithAFailingOne_IsHandledBeforeItsRetryAsync}

What happens to the later rows of a stream depends on where they are when the first one fails:

| The later row | Runs |
|---|---|
| Is not queued yet | After the failed row's retry, on its own first attempt: it is not charged for the wait |
| Was queued by the same drain as the row that failed | Before the retry |

A handler that must see a stream's messages strictly in order has to allow for the second case: a message can arrive after a
later one when it is a retry.

### The lease keeper {#lease-keeper}

Before held rows were tracked, nothing renewed an inbox lease. A row that waited in a dispatch queue
longer than its lease lost it without ever being dispatched, was claimed again with another attempt
charged, and could reach the attempt bound without a receptor ever running.

The dispatch worker now runs a lease keeper for as long as it runs. The keeper makes one pass when
the worker starts and another every sixth of a lease (every 50 seconds with the default 300-second
`Whizbang:Workers:LeaseRenewal:LeaseSeconds`). Each pass renews, in one store call, every held row
whose lease is half spent since its last renewal or its arrival (150 seconds by default).
{verified: InboxDispatchWorkerLeaseKeeperTests.Keeper_RenewsAtStartAndOnEachTick_AndEndsWithTheWorkerAsync, InboxDispatchWorkerHeldLeaseTests.Keeper_RenewsAQueuedRowsLease_OnceHalfOfItIsSpentAsync, InboxChannelWriterHeldRowsTests.Sweep_RenewsARowOnceItsLeaseIsHalfSpent_ThenNotAgainUntilTheNextHalfAsync}

When a renewed row is dispatching, the keeper also extends its in-process dispatch deadline to the
new lease expiry, so lease-tied cancellation does not stop a handler whose lease was just kept.
{verified: InboxDispatchWorkerHeldLeaseTests.Keeper_ExtendsTheDispatchDeadlineOfARowBeingDispatchedAsync}

A renewal that fails is logged and not thrown. The rows keep their current expiry, and the next pass
tries again. {verified: InboxDispatchWorkerHeldLeaseTests.Keeper_RenewalFailure_IsLoggedWithWhatItCosts_NotThrownAsync}

### A row the renewal does not cover {#renewal-not-covered}

A renewal names this instance, and the store extends only the leases this instance still holds
([`RenewHeldLeasesAsync`](batched-flushers.md#held-lease-renewal)). It returns the rows it did not
renew: a row another instance claimed after this instance's lease on it lapsed, or a row that has
completed. Before this check, a renewal by a former holder extended the new holder's lease, and both
instances treated the row as theirs.

A row the renewal did not cover stops being held here, whatever its state:

- A queued copy is not dispatched: the row's dispatch ticket is gone with it.
- A running handler's dispatch deadline is not extended past the lease this instance lost, and the
  row is not renewed again.
- The row is logged at Warning. One pass logs the first five individually and counts the rest in
  one summary line.

{verified: InboxDispatchWorkerHeldLeaseTests.Keeper_ARowItsRenewalDidNotCover_StopsBeingHeld_AndIsNotDispatchedAsync, InboxDispatchWorkerHeldLeaseTests.Keeper_ARowItsRenewalDidNotCover_KeepsItsDispatchDeadlineAsync, InboxDispatchWorkerHeldLeaseTests.Keeper_ManyRowsItsRenewalDidNotCover_LogTheFirstIndividually_ThenASummaryAsync, InboxDispatchWorkerLeaseKeeperTests.Keeper_ARowItsRenewalDidNotCover_IsNoLongerHeld_OrRenewedAgainAsync}

### The renewal cap

Renewals are capped per state by `Whizbang:Workers:LeaseHandle:MaxRenewalsPerWork` (default 6), the
same cap that bounds deadline extensions for every other category. A row that starts dispatching, or
whose completion is handed to the commit channel, gets a fresh set of renewals. With the defaults, a
row can wait queued for roughly seven half-leases (about 17 minutes) before it lapses.
{verified: InboxChannelWriterHeldRowsTests.Sweep_StartingDispatch_GivesTheRowAFreshSetOfRenewalsAsync}

When a row has used every renewal it is allowed in its state, it stops being held and the lapse is
logged with the row's id, message type, renewals used and what the lapse means:

- **Queued** (never dispatched): the row is handed back to the store with the attempt its claim took
  refunded, so the next claim offers it again without charging it.
- **Dispatching**: the handler is still running. Its lease lapses at its current expiry.
- **Awaiting commit**: the commit has not landed. Its lease lapses at its current expiry.

One pass logs the first five lapses individually and counts the rest in one summary line.
{verified: InboxDispatchWorkerHeldLeaseTests.Keeper_PastTheCap_ReleasesANeverDispatchedRowUncharged_AndLogsItAsync, InboxDispatchWorkerHeldLeaseTests.Keeper_PastTheCap_DoesNotReleaseARowWhoseHandlerIsRunning_ButLogsItAsync, InboxDispatchWorkerHeldLeaseTests.Keeper_ManyLapsesInOneSweep_LogTheFirstIndividually_ThenASummaryAsync, InboxDispatchWorkerHeldLeaseTests.Keeper_ReleaseFailure_IsLoggedWithWhatItCosts_NotThrownAsync}

### One dispatch per row

The claim re-offers every stream whose rows this instance holds, so the same row can reach the inbox
channel more than once. Only the first copy to reach a dispatch consumer runs: it takes the row's
dispatch ticket. A later copy, or a copy of a row whose renewals ran out and was handed back, is
skipped and logged at Debug. The [drain](per-stream-drain.md#working-set-budget) also skips rows this
process already holds, so duplicate copies are rare.
{verified: InboxChannelWriterHeldRowsTests.TheFirstCopyTakesTheDispatchTicket_ADuplicateCopyDoesNotAsync, InboxChannelWriterHeldRowsTests.ARowNotHeld_HasNoTicketAsync, InboxDispatchWorkerHeldLeaseTests.Dispatch_ADuplicateCopy_IsNotDispatchedAgainAsync}

A dispatch that throws is routed to the failure channel, and the row is released once
[its failure is stored](#failure-pending). A dispatch interrupted
by shutdown is not a failure: it records nothing, and the row's lease lapses for the next owner.
{verified: InboxDispatchWorkerHeldLeaseTests.Dispatch_ThatThrows_IsRoutedToTheFailureChannel_AndReleasesTheRowOnceItsFailureLandsAsync, InboxDispatchWorkerHeldLeaseTests.Dispatch_InterruptedByShutdown_PropagatesWithoutRecordingAFailureAsync}

When a row completes, its parsed payload is dropped from the deserialize cache, so finished rows do
not occupy the cache's byte budget. {verified: InboxDispatchWorkerCacheLifetimeTests.Dispatch_CachesThePayloadWithItsSize_AndDropsItWhenTheRowCompletesAsync, InboxDispatchWorkerCacheLifetimeTests.Dispatch_HandingACommitOn_DropsItsCacheEntryAsync, InboxDispatchWorkerCacheLifetimeTests.Dispatch_DeadLetteringARow_DropsItsCacheEntryAsync}

### Throughput is what dispatch finishes

The [claim backpressure](../../operations/workers/claim-backpressure.md) budget sizes how many rows
an instance may hold from the rate it drains them. A row retired at the attempt bound is dropped or
dead-lettered without being tried, in microseconds. Those rows are no longer counted as drain
throughput, so a flood of exhausted rows cannot raise the budget past what dispatch can finish
within one lease. {verified: InboxDispatchWorkerHeldLeaseTests.Meter_AttemptCapDrops_AreNotCountedAsDrainAsync, InboxDispatchWorkerHeldLeaseTests.Meter_WithNoAttemptBound_CountsEveryDispatchAsync}

### Turning the keeper off

The keeper has no setting of its own. The lease renewal killswitch,
`Whizbang:Workers:LeaseRenewal:Enabled`, turns it off along with lease renewal for every other
category. With it off, held rows keep only the lease their claim gave them.

```json{title="Lease keeper settings" description="The keys the inbox lease keeper reads, shown with their defaults: the renewal killswitch and lease length, and the per-state renewal cap" category="Configuration" difficulty="INTERMEDIATE" tags=["Inbox", "Leases", "Configuration"] tests=["InboxDispatchWorkerLeaseKeeperTests.Keeper_WithRenewalDisabled_RenewsNothingAsync", "InboxDispatchWorkerLeaseKeeperTests.Keeper_RenewsAtStartAndOnEachTick_AndEndsWithTheWorkerAsync", "InboxChannelWriterHeldRowsTests.Sweep_PastTheCap_ReleasesTheRowAndReportsItsStateAndTypeAsync"]}
{
  "Whizbang": {
    "Workers": {
      "LeaseRenewal": {
        "Enabled": true,
        "LeaseSeconds": 300
      },
      "LeaseHandle": {
        "MaxRenewalsPerWork": 6
      }
    }
  }
}
```

{verified: InboxDispatchWorkerLeaseKeeperTests.Keeper_WithRenewalDisabled_RenewsNothingAsync, InboxDispatchWorkerLeaseKeeperTests.Keeper_StopsOnShutdown_WithoutFaultingTheWorkerAsync}

## Log events {#log-events}

Category `Whizbang.Core.Workers.InboxDispatchWorker`. The events below concern held rows, dead letters and
the control-plane drop line. A row whose envelope the drain cannot read never reaches this worker; the drain
bounds it itself (see [unreadable rows](../../operations/workers/inbox-dispatch-worker.md#unreadable-rows)).

| EventId | Level | When |
|---|---|---|
| 1901 | Error by default ([configurable](../../operations/configuration/configuration-reference.md#dead-letter-logging) to Warning) | A message this worker dead-letters, or finishes for good when it cannot move it: the [dead-letter record](../../operations/observability/logging-categories.md#dead-lettered-messages), with the message's type, reason and last error. |
| 76 | Warning | A message's payload could not be deserialized, which a retry will not change; the row is dead-lettered with its body and the record that follows carries the serializer's exception. |
| 73 | Warning | A composite's expansion commit failed; the row is failed with backoff and dead-lettered past `MaxInboxAttempts`. See [transactional expansion](../messaging/composite-events.md#transactional-expansion). |
| 11 | Warning | A control-plane message was dropped at the attempt bound instead of dead-lettered. Carries the last cause and last error; see [Internal DLQ](../../operations/dead-letter-queue/internal-dlq.md#control-plane-drops). |
| 78 | Warning | The keeper could not renew the leases of held rows. They lapse at their current expiry unless the next pass renews them. |
| 79 | Warning | A held row used every renewal it is allowed in its state. Carries the id, message type, renewals and the consequence. |
| 80 | Warning | Summary of the lapses in one pass beyond the first five. |
| 81 | Warning | The keeper could not hand back never-dispatched rows whose renewals ran out; their next claim charges each an attempt. |
| 82 | Debug | A copy of a row was skipped because the row is already dispatching, committing, or no longer held here. |
| 83 | Warning | A held row was not renewed because this instance no longer holds it: another instance claimed it after this instance's lease lapsed, or it completed. It is not dispatched here again. |
| 84 | Warning | Summary of the rows in one pass, beyond the first five, that the renewal did not cover. |

{verified: InboxDispatchWorkerDeadLetterLogTests.MaxAttempts_MovedToTheDeadLetterStore_LogsOneErrorRecordWithTypeAndLastErrorAsync, InboxDispatchWorkerUndeserializablePayloadTests.Dispatch_PayloadRefused_DeadLetterRecordCarriesTheRefusalAtErrorAsync, InboxDispatchWorkerHeldLeaseTests.Keeper_RenewalFailure_IsLoggedWithWhatItCosts_NotThrownAsync, InboxDispatchWorkerHeldLeaseTests.Keeper_ManyLapsesInOneSweep_LogTheFirstIndividually_ThenASummaryAsync, InboxDispatchWorkerHeldLeaseTests.Keeper_ManyRowsItsRenewalDidNotCover_LogTheFirstIndividually_ThenASummaryAsync, InboxDispatchWorkerHeldLeaseTests.Keeper_ReleaseFailure_IsLoggedWithWhatItCosts_NotThrownAsync, InboxDispatchWorkerControlPlaneDropLogTests.Drop_WithARecordedFailure_LogsTheErrorAndNamesItAsARecordedFailureAsync, InboxDispatchWorkerCompositeCommitTests.Composite_WhoseCommitFails_IsFailedForBackoffAndTheAttemptBound_AndLoggedAtWarningAsync}

## Related

- [Per-stream drain](per-stream-drain.md)
- [Handler commit](handler-commit.md)
- [Batched flushers](batched-flushers.md)
- [Claim backpressure](../../operations/workers/claim-backpressure.md)
- [Configuration reference](configuration-reference.md#inbox-memory)
- [Logging categories](../../operations/observability/logging-categories.md#inbox-pipeline-events)

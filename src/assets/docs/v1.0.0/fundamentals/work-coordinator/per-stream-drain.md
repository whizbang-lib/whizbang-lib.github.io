---
title: Per-stream drain
pageType: concept
order: 6
version: 1.0.0
description: >-
  How the drain workers turn claimed stream ids into ordered work, how long a stream whose drain is in flight stays
  out of the claim's re-offer, how stream signals are batched,
  how the inbox drain bounds the payload bytes a process holds in memory, why the inbox drain stores the
  received events it fetches, why an event waiting for its predecessor is refunded once and never charged, how
  the outbox continuation locks a stream's rows in stream order, and why an outbox stream is published only as a
  prefix, so a message that can never be sent holds the rest of its stream until it is dead-lettered, and why the
  inbox fetch returns a stream's commands and its events each only as a prefix.
tags: 'work-coordinator, drain, inbox, outbox, streams, ordering, memory, working-set, backpressure'
codeReferences:
  - src/Whizbang.Core/Workers/InboxDrainWorker.cs
  - src/Whizbang.Core/Workers/OutboxDrainWorker.cs
  - src/Whizbang.Core/Messaging/IInboxDrainChannel.cs
  - src/Whizbang.Core/Messaging/IOutboxDrainChannel.cs
  - src/Whizbang.Core/Messaging/IInboxChannelWriter.cs
  - src/Whizbang.Core/Messaging/InboxChannelWriter.cs
  - src/Whizbang.Core/Messaging/InboxPayload.cs
  - src/Whizbang.Core/Workers/SlidingWindowBatcher.cs
  - src/Whizbang.Core/Workers/ClaimWorker.cs
  - src/Whizbang.Core/Messaging/ClaimWorkRequest.cs
  - src/Whizbang.Data.Postgres/Migrations/390_TheClaimLeasesNoInboxAFullWorkingSetWouldHandBack.sql
  - src/Whizbang.Data.Postgres/Migrations/1142_TheDrainStoresTheEventsItFetches.sql
  - src/Whizbang.Data.Postgres/Migrations/1144_AWaitingEventIsRefundedOnceByTheDrain.sql
  - src/Whizbang.Data.Postgres/InboxDrainStoreSql.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Data.Postgres/Migrations/1340_OutboxClaimsAndContinuationsLockInOnePass.sql
  - src/Whizbang.Data.Postgres/Migrations/1691_TheDrainPublishesAStreamOnlyAsAPrefix.sql
  - src/Whizbang.Data.Postgres/Migrations/1692_ARowParkedForGoodDoesNotHoldItsStream.sql
  - src/Whizbang.Data.Postgres/Migrations/1800_TheInboxDrainDispatchesAStreamOnlyAsAPrefix.sql
  - src/Whizbang.Data.Postgres/Migrations/1802_TheReOfferPassesOverAStreamThatWaitsForItsHead.sql
  - src/Whizbang.Data.Postgres/Migrations/930_AFailureFlushTakesItsRowsInOnePass.sql
  - src/Whizbang.Core/Messaging/InFlightDrainMarkers.cs
  - src/Whizbang.Core/Workers/ClaimWorkerOptionsValidator.cs
  - src/Whizbang.Core/Workers/WorkerPipelineExtensions.cs
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/InFlightDrainMarkersTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InFlightDrainMaxAgeBindingTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/ClaimWorkerOptionsValidatorTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperDrainChannelMaxAgeTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDrainWorkerGapTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/InboxChannelWriterHeldRowsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/InboxPayloadTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxDeserializeCacheByteBudgetTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/SlidingWindowBatcherTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ClaimWorkerAcquisitionBoundsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimInboxWorkingSetSqlTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDrainStoresWhatItFetchesTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DrainStorePassSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DrainStorePassCharacterizationSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DrainStoreCoordinatorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DrainHeldBackSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimDrainStoresSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperDrainStoreTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperClaimDrainStoresTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxStreamRunDeadlockSqlTests.OnePass.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxDrainPrefixSqlTests.cs
<<<<<<< HEAD
  - tests/Whizbang.Core.Component.Tests/Workers/PrePublishGateForensicPreservationTests.cs
=======
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxDrainPrefixSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxWaitingStreamsDoNotCrowdTheReOfferTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperInboxDrainPrefixTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxPublishWorkerDlqPromotionTests.cs
>>>>>>> origin/develop
---

# Per-stream drain

The [claim loop](claim-loop.md) leases work and returns the ids of the streams it touched, not the
rows themselves. The drain workers turn those stream ids into work: the outbox drain feeds the
publisher, and the inbox drain feeds the [inbox dispatch worker](inbox-dispatch.md).

For each signalled stream, a drain fetches the stream's leased rows in order, rebuilds each row as a
unit of work, and writes it to the next stage in that order. One drain task handles a stream at a
time, so a stream's rows are never reordered. The inbox drain is the only source of inbox work:
disabling it (`Whizbang:Workers:InboxDrain:Enabled`) stops inbox dispatch.

**In order means by position, never by id** ([#2551](https://github.com/whizbang-lib/whizbang/issues/2551)). Each
fetched row carries its stream position (`InboxBatchRow.StreamPosition`, `OutboxBatchRow.StreamPosition`), and the
drains hand a stream on by it through `StreamOrder` ([dispatch order](../event-store/version-ordering#dispatch-order)).
The outbox drain also **continues a stream from a position**: after it publishes a stream's rows, it asks for the rows
after the position of the last one it published (`OutboxStreamCursor.LastPublishedPosition`), not after the largest
message id, so a stream whose ids sort out of emission order is neither skipped nor published twice.
{verified: OutboxDrainWorkerStreamRunTests.AStream_IsPublishedInEmissionOrder_AndContinuedFromItsLastPosition_WhateverItsIdsAsync, OutboxEmissionOrderTests.TheContinuation_ResumesAfterTheLastPositionPublished_NotTheLargestIdAsync, InboxDrainWorkerGapTests.ExecuteAsync_AStreamsRows_AreDispatchedByTheirStreamPosition_NeverByIdAsync}

## The outbox continuation locks in stream order {#outbox-continuation-lock-order}
{verified: OutboxStreamRunDeadlockSqlTests.ContinueOutboxStreamsInEmissionOrder_TakesItsRunsInOneCanonicalSequence_InStreamOrderAsync, OutboxStreamRunDeadlockSqlTests.ContinueOutboxStreams_TakesItsRunsInOneCanonicalSequence_InStreamOrderAsync, OutboxStreamRunDeadlockSqlTests.ContinueOutboxStreams_AFirstRowAnotherTransactionHolds_LeavesNoneOfItsStreamsRowsLockedAsync}

The continuation (`wh_continue_outbox_streams_in_emission_order`, which both coordinators call, and
`wh_continue_outbox_streams`, kept for older builds during a rolling deploy) leases each stream's next page under the
lease the instance already holds. It locks those rows with `SKIP LOCKED`, and since migration 1340 in the same sequence
as the [claim](claim-loop.md#outbox-claim-lock-sequence):

- **One order.** The streams are visited in `(stream_id, created_at, message_id)` order, the order every other outbox
  writer uses. For each, the first row it would take is locked, and the rest of the page, sorted the same way, only
  once that row is held. Before 1340 the page's rows were locked in whatever order the plan read them, and in one narrow
  engine race a skip-locked lock still waits, so the continuation could hold a later row while it waited on an earlier
  one a completion held: a deadlock ([#2845](https://github.com/whizbang-lib/whizbang/issues/2845)). In the one order
  such a wait is on a row that sorts after everything the statement holds, and closes no cycle.
- **A held stream is skipped whole.** When another session (a completion, a failure release) holds the first row the
  continuation would take on a stream, the stream is skipped and none of its rows is left locked. The rows stay as they
  were, and the claim cycle carries the stream on, as it does a stream past its continuation rounds.
- **No token.** Unlike the claim, the continuation takes no [stream token](claim-loop.md#outbox-stream-tokens): only the
  instance that holds a stream's lease continues it, so no peer competes for the stream.

The drain still retries a continuation that loses a deadlock or a serialization failure, from the same stream cursors
(see [concurrent drains and a deadlock](failure-and-recovery.md#concurrent-drains-and-a-deadlock)).

## A stream is published only as a prefix {#a-stream-is-published-only-as-a-prefix}
{verified: OutboxDrainPrefixSqlTests.Fetch_AFailureReleasedWhileAClaimLeasedPastTheRun_ReturnsNothingAheadOfTheRetryAsync, OutboxDrainPrefixSqlTests.Fetch_OnceTheRetryIsBackInTheInstancesHands_TheStreamDrainsInOrderAsync, OutboxDrainPrefixSqlTests.Fetch_AStreamWhoseEarlierRowAnotherInstanceStillLeases_ReturnsNothingOfItAsync, OutboxDrainPrefixSqlTests.Fetch_TheStreamsOfOtherInstancesAndSingletons_AreUnaffectedAsync}

The drain's fetch returns a stream's leased rows only up to the stream's first pending row this instance does not hold
under a live lease (migration 1691, [#3001](https://github.com/whizbang-lib/whizbang/issues/3001)). A claim can lease
rows behind ones the instance is still publishing. If one of those fails, it is released for its retry while the rows
behind it can stay leased; the fetch then returns nothing of the stream until the failed row is back in this instance's
hands. The rows held back stay leased, and go out after the retry, in order.

The continuation follows the same rule, and so does the claim
([a stream moves from its first row](claim-loop#a-stream-moves-from-its-first-row)).
{verified: OutboxDrainPrefixSqlTests.Continue_AfterAFailureReleasedTheStreamsFirstRow_ContinuesNothingAsync}

**A row that will never be retried holds back nothing.** An at-most-once occurrence whose publish failed is parked for
good, and the claim (migration 1690), the fetch (1691) and the continuation (1692) all move past it. A row merely
scheduled for later holds back nothing either.
{verified: OutboxDrainPrefixSqlTests.Fetch_ARowParkedForever_HoldsBackNothingAsync, OutboxDrainPrefixSqlTests.Claim_ARowParkedForever_HoldsBackNothingAsync, OutboxDrainPrefixSqlTests.Continue_ARowParkedForever_HoldsBackNothingAsync, OutboxDrainPrefixSqlTests.Fetch_ARowMerelyScheduledForLater_HoldsBackNothingAsync}

### A message that can never be sent holds its stream {#a-message-that-can-never-be-sent-holds-its-stream}

A row that keeps failing holds the rest of its stream until it is published, or until its attempts run out and it is
[dead-lettered](../../operations/dead-letter-queue/internal-dlq). The usual cause is a message sent to a topic that does
not exist. Its stream stops visibly rather than going out with a hole in it; every other stream goes on.

With the defaults that lasts a little over 40 minutes:

- **Attempts.** `Whizbang:Workers:OutboxDrain:MaxOutboxAttempts` is 10 by default. The row is tried ten times, and the
  drain dead-letters it, before any publish, when it is claimed an eleventh time.
- **Waits.** Each failure defers the retry by 30 seconds times 2 to the power of the row's attempts, at most five
  minutes. The first attempt is already counted when it fails, so the waits are 1, 2 and 4 minutes, then 5 minutes each:
  42 minutes over the ten waits, plus the time the attempts take.

Once the row is dead-lettered, the rows behind it are claimed and published in order. With the setting `null`, the row
is never dead-lettered: it is retried, and holds its stream, for as long as it fails. A
transport that is not ready charges no attempt, so an outage does not run a row out of attempts.

To see which rows are holding a stream now:

```sql{title="Outbox rows holding their stream" description="Lists the failed outbox rows waiting for a retry, which hold the rest of their streams, with the error of the last attempt" category="Operations" difficulty="INTERMEDIATE" tags=["Outbox", "SQL", "Operations"]}
SELECT stream_id, message_id, destination, attempts, scheduled_for AS next_retry, error
FROM wh_outbox
WHERE processed_at IS NULL
  AND (status & 32768) <> 0          -- the last attempt failed
  AND scheduled_for < 'infinity'     -- and it will be retried
ORDER BY attempts DESC;
```

Fix the cause (create the topic, or correct the routing) and the next retry publishes the row and frees its stream. To
let a poisoned row go sooner, lower both settings: the stream is freed earlier, and a transient failure has fewer
retries before its message is dead-lettered.

<<<<<<< HEAD
## An instance with no transport {#an-instance-with-no-transport}
{verified: OutboxDrainWorkerCoverageTests.WithNoTransport_ARowThatNeedsATransport_IsLeftExactlyAsItWas_HoweverOftenItIsOfferedAsync, OutboxDrainWorkerCoverageTests.WithNoTransport_AnOccurrencePassesTheRowsOnItsStreamThatNeedATransport_AndTheyAreLeftAsync, OutboxDrainWorkerCoverageTests.WithNoTransport_ARowWithNoDestination_IsCompletedWithNothingSentAndNoReceptorRun_ExactlyAsOnAHostWithATransportAsync, OutboxDrainWorkerCoverageTests.WithNoTransport_ARowAContinuationBrings_IsLeftToo_AndTheStreamIsContinuedPastItAsync, OutboxDrainWorkerCoverageTests.WithNoTransport_EitherPublishPath_HandedARowThatNeedsATransport_LeavesIt_AndDeliversWhatFollowsItOnItsStreamAsync, OutboxDrainWorkerCoverageTests.WithNoTransport_StartupSaysWhatIsStillDelivered_AndOnlyEnabledFalseSaysDisabledAsync, TransportlessClaimSqlTests.Fetch_ForAnInstanceWithNoTransport_ARowThatNeedsOneHoldsBackNothing_AndForAnyOtherCallerItStillDoesAsync, TransportlessClaimSqlTests.Fetch_ForAnInstanceWithNoTransport_ARowWithNoDestinationItDoesNotHold_StillHoldsBackWhatFollowsAsync, TransportlessClaimSqlTests.Continue_ForAnInstanceWithNoTransport_SkipsTheRowsThatNeedOne_UnleasedAndUncharged_AndForAnyOtherCallerLeasesThemAsync, TransportlessClaimCoordinatorTests.TheDrainsFetchAndContinuation_ForAnInstanceWithNoTransport_PassTheRowsThatNeedOneAsync}

The outbox drain runs on a host that registers no transport (the host's `IMessagePublishStrategy` reports
`IsConfigured` false). What it does with a row depends on whether the row has a destination:

| Outbox row | On an instance with no transport |
|---|---|
| A schedule occurrence with no destination | Delivered to the service's own receptors, its only delivery, with the same pre-fire hook, run-as principal, attempt limit and retry as anywhere else. See [a host with no transport](../temporal/temporal-engine#a-host-with-no-transport) |
| Any other row with no destination: an event stored for the event store only, a locally routed message | Completed with nothing sent and no receptor run, exactly as a transport's publish strategy completes it, so the outbox does not grow without bound |
| A row that has a destination | Left for an instance that has a transport |

**A destination-bound row is never leased here.** The [claim](claim-loop.md#an-instance-with-no-transport) of an
instance with no transport leaves it unleased with its attempts untouched, and the drain's two calls follow the same
rule (migration 1840, [#3426](https://github.com/whizbang-lib/whizbang/issues/3426)):

- **The fetch** does not treat such a row as the stream's first pending row. The
  [prefix rule](#a-stream-is-published-only-as-a-prefix) still holds for every row this instance can deliver: a row
  with no destination that it does not hold still holds back what follows.
- **The continuation** skips such a row as the claim's walk does, so it leases and charges none, and the run goes on
  behind it.

So a destination-bound row holds nothing back on this instance: the rows behind it on its stream, an occurrence among
them, are delivered past it. The absent transport is never asked whether it is ready, and no pass waits on it.

**The drain's own check is a safety net.** A destination-bound row can still reach the drain: the instance leased it
before it lost its transport, or the store is a custom coordinator that does not read the fact (`IWorkCoordinator`'s
transport-aware overloads of `FetchOutboxBatchAsync` and `ContinueOutboxStreamsAsync` default to the existing calls).
The drain then leaves the row exactly as it found it: not handed to the publish strategy, not completed, not reported
as failed (a failure report would release the row and its next claim would charge an attempt), not dead-lettered, and
its lease not renewed. The stream goes on past it.

**What an operator sees.**

| EventId | Level | When |
|---|---|---|
| 4 | Warning | Once at startup: no transport is registered. Says that a message with no destination is handled here (an occurrence delivered, any other completed with nothing sent) and that a message with a destination stays in the outbox, unpublished |
| 63 | Debug | The safety net left a destination-bound row: names the message and the stream that goes on past it |

Category `Whizbang.Core.Workers.OutboxDrainWorker`. `OutboxDrainWorkerOptions.Enabled = false` is what turns the worker
off; a missing transport does not.

**The accepted limit.** A destination-bound row is sent only by an instance that has a transport. In a fleet where no
instance has one, those rows wait in the outbox, unleased and with no attempt counted, and are never failed or
dead-lettered. The query under [an instance with no transport](claim-loop.md#an-instance-with-no-transport) on the
claim loop page lists them.
=======
## An inbox stream is dispatched only as a prefix {#an-inbox-stream-is-dispatched-only-as-a-prefix}
{verified: InboxDrainPrefixSqlTests.Fetch_TheHeadOfALeasedRunFails_ReturnsNothingAheadOfItsRetryAsync, InboxDrainPrefixSqlTests.Fetch_ARowInTheMiddleFails_WhatStandsBeforeItStillGoesOutAsync, InboxDrainPrefixSqlTests.Fetch_AFailedRow_HoldsBackOnlyItsOwnKindAsync, InboxDrainPrefixSqlTests.Fetch_AFirstRowThisInstanceDoesNotHold_HoldsBackTheRowsBehindItAsync, InboxDrainPrefixSqlTests.Fetch_OtherStreams_AndRowsWithNoStream_AreUnaffected_AndAStreamNamedTwiceIsReturnedOnceAsync, DapperInboxDrainPrefixTests.TheHeadOfALeasedRunFails_TheRowsBehindItWaitForItsRetry_ThenGoOutInOrderAsync}

The inbox fetch follows the same rule, for each **kind** of message on a stream: its commands, and its events. It returns
a kind's rows only up to the first pending row of that kind this instance does not hold under a live lease (migration
1800). Rows with no stream are independent and wait for nothing.

One claim can lease several rows of a stream. If the first one fails, it is released for its retry, and the rows behind it
stay leased. The fetch does not return them ahead of the retry.

| An earlier pending row of the same kind | Does it hold back the rows behind it? |
|---|---|
| Failed, and waiting for its retry | Yes |
| Leased by another instance | Yes |
| Leased by nobody, and due | Yes |
| Held by this instance under a live lease | No |
| Scheduled for later, and never failed | No |
| Failed, and parked for good | No: it will never be retried |
| Of the other kind (a command before events, an event before commands) | No |

{verified: InboxDrainPrefixSqlTests.Fetch_ARowParkedForGood_AndARowMerelyScheduledForLater_HoldBackNothingAsync}

**What releases the rows behind it.** Either of these:

- This instance claims the earlier row again. The fetch then returns it with the rows behind it, in order.
- The earlier row leaves the queue, because it completed or was
  [dead-lettered](../../operations/dead-letter-queue/internal-dlq).

The waiting rows keep their leases. While all the rows a stream could offer wait, the claim passes over the stream
([the re-offer](claim-loop#the-re-offer-hands-on-only-what-the-drain-can-fetch)), so it takes no place from streams that
can go. It is offered again at the first poll after its rows are released, so no lease has to run out first. **Waiting is charged no attempt:** the fetch writes nothing.
{verified: InboxDrainPrefixSqlTests.Fetch_OnceTheRetryIsClaimed_TheStreamIsOfferedAndDispatchedInOrder_UnchargedForTheWaitAsync, InboxDrainPrefixSqlTests.Fetch_OnceTheHeadIsGone_TheRowsBehindItAreOfferedAndDispatched_UnderTheLeaseTheyHaveAsync, InboxWaitingStreamsDoNotCrowdTheReOfferTests.AWaitingUrgentStream_DoesNotKeepALeasedDispatchableStreamFromTheDrainAsync, InboxWaitingStreamsDoNotCrowdTheReOfferTests.AWaitingStream_IsOfferedAgainOnceItsHeadIsDue_AndGoesOutInOrderAsync}

**The limit: rows already fetched.** The rule is applied by the fetch. When one fetch has handed several rows of a stream
to the dispatcher and an earlier one of them then fails, the later ones are not held back: they are still dispatched,
ahead of its retry.

To see which rows wait, and the failed message that holds them, use the report
[`wh_report_inbox_rows_awaiting_head()`](claim-loop#a-row-waiting-for-its-stream-head).
>>>>>>> origin/develop

## Sliding window {#sliding-window}

Stream signals are batched before the drain fetches. When a stream id arrives, the drain waits up to
the sliding window for more signals, so more rows can accumulate before one fetch. The batch is
bounded by a maximum wait from its first signal and a maximum size.

| Key | Default | Effect |
|---|---|---|
| `Whizbang:Workers:InboxDrain:Batcher:SlidingWindow` | 50 ms | Wait after the last signal before fetching. |
| `Whizbang:Workers:InboxDrain:Batcher:MaxWait` | 1 s | Longest wait from the first signal in a batch. |
| `Whizbang:Workers:InboxDrain:Batcher:MaxSize` | 100 | Most stream ids in one batch. |

The outbox drain reads the same shape from `Whizbang:Workers:OutboxDrain:Batcher`. See
[SlidingWindowBatcherOptions](../../operations/configuration/configuration-reference.md#sliding-window-options)
for the full option list.

## A stream in flight is held out of the re-offer {#in-flight-markers}
{verified: InFlightDrainMarkersTests.AMarkerLapses_AtItsMaximumAge_AndNotBeforeAsync, InFlightDrainMarkersTests.AMarkerRefreshedAfterItWasReadAsLapsed_IsNotEvictedAsync, InFlightDrainMarkersTests.AMarkerStillAsRead_IsEvicted_AndReportedAsync, InFlightDrainMarkersTests.AMarkerAlreadyCleared_IsNotEvictedAgain_NorReportedAsync, InFlightDrainMaxAgeBindingTests.TheDefault_IsTwoMinutesAsync, InFlightDrainMaxAgeBindingTests.AChannelBuiltWithoutAnAge_LapsesItsMarkersAtTheDefaultAsync, InFlightDrainMaxAgeBindingTests.TheWorkerPipeline_BindsTheAge_IntoEveryDrainChannelAsync, DapperDrainChannelMaxAgeTests.TheTurnkeyPerspectiveDrainChannel_LapsesItsMarkersAtTheClaimsAgeAsync, ClaimWorkerOptionsValidatorTests.Validate_AnInFlightDrainMaxAgeBelowOneSecond_FailsNamingTheKeyAsync, ClaimWorkerOptionsValidatorTests.Validate_AnInFlightDrainMaxAgeOfOneSecond_SucceedsAsync}

Each drain channel (outbox, inbox and perspective) keeps a marker for every stream its drain is working on. A drain
marks its stream when it starts, refreshes the marker each time it fetches again, and clears it when it ends. The claim
names the marked streams to `claim_work`, which does not re-offer them
([the claim loop](claim-loop.md#releasing-unstarted-work)), so a stream is not handed to the drain again while its
drain is still running. An inbox stream also counts as in flight while one of its rows is
[held for dispatch](inbox-dispatch.md#held-rows); that hold follows its own rules, not the marker age below.

A marker that its drain neither refreshes nor clears **lapses** after
`Whizbang:Workers:Claim:InFlightDrainMaxAgeSeconds` (default **120**), and the next claim offers its stream again. That
is what keeps a drain that hangs, a drain task that dies before clearing its marker, or a canceled drain from holding
its stream out of the re-offer for good: the stream waits at most that long. Before
[#3218](https://github.com/whizbang-lib/whizbang/issues/3218) the age was a fixed 600 seconds.

- **Allowed values.** At least 1 second, with no upper bound. A value below 1 fails host start with a message that
  names the key. A channel built without an age (a hand-built channel, for example) uses the default.
- **Too short** costs little: a drain that runs past the age has its stream re-offered on every poll, as every held
  stream was before streams in flight were held back, and the drain's own checks skip the rows it already holds.
- **Too long** stalls a stream behind a hung drain for the whole age. The default sits far above a healthy drain pass,
  which takes seconds, and well inside the claim's 300-second lease.
- **An eviction never throws away a fresh marker.** Lapsed markers are evicted when the set is read or marked, never
  on a timer. An eviction removes a marker only if it still holds the time it was read with: a drain that refreshed it
  in between keeps it, so its stream is not offered again while it drains.

```json{title="Shorten how long a hung drain holds its stream" description="Lets a stream whose drain neither refreshes nor clears its in-flight marker be offered again after 30 seconds instead of the default 120" category="Configuration" difficulty="INTERMEDIATE" tags=["Drain", "Claim", "Configuration", "In-flight"] tests=["InFlightDrainMaxAgeBindingTests.TheWorkerPipeline_BindsTheAge_IntoEveryDrainChannelAsync"]}
{
  "Whizbang": {
    "Workers": {
      "Claim": {
        "InFlightDrainMaxAgeSeconds": 30
      }
    }
  }
}
```

## Rows this process already holds

The claim re-offers every stream whose rows this instance holds and whose drain is not
[in flight](#in-flight-markers) on every poll, and the inbox fetch
returns the leased, unprocessed rows of the stream, up to the first one it
[holds back](#an-inbox-stream-is-dispatched-only-as-a-prefix). Without a check, a row already waiting in a
dispatch queue would be copied into it again on each poll. The inbox drain skips any row this process
already [holds](inbox-dispatch.md#held-rows), so a row is queued once however often its stream is
offered. {verified: InboxDrainWorkerGapTests.ExecuteAsync_ARowAlreadyHeld_IsNotQueuedAgainAsync, InboxDrainWorkerGapTests.ExecuteAsync_RepeatedRowsAtCap_HeldRowsAreNotQueuedTwiceAsync}

## Working-set budget {#working-set-budget}

The claim and fetch bounds count rows, not bytes. A storm of large messages could therefore fill a
process with payloads waiting for a dispatch consumer. The inbox drain bounds the payload bytes of
the rows this process holds (queued, dispatching, or awaiting their commit) by
`Whizbang:Workers:InboxDrain:MaxHeldPayloadBytes`, default 128 MiB. Each payload is measured as its
UTF-8 JSON length, read without copying. {verified: InboxChannelWriterHeldRowsTests.HeldPayloadBytes_SumTheHeldPayloads_AndAreReleasedWithTheRowsAsync, InboxChannelWriterHeldRowsTests.HeldPayloadBytes_AreReleasedByALapseAndByTheAgeOutAsync, InboxPayloadTests.Bytes_IsTheUtf8LengthOfThePayloadJsonAsync}

When a fetched row would take the held total past the budget:

- The row is not queued, and neither is the rest of its stream in that fetch, so the stream's order
  holds. The drain does not fetch further from that stream in the same cycle.
- Those rows are handed back to the store with the attempt their claim took refunded. They stay on
  streams this instance owns, so the next claim offers them here again once the working set drains.
- When nothing is held, one row is always admitted, however large, so an oversized message cannot
  stall its stream.

{verified: InboxDrainWorkerGapTests.WorkingSetFull_TheStreamIsNotQueued_AndIsHandedBackUnchargedAsync, InboxDrainWorkerGapTests.WorkingSetFull_InTheInnerLoop_TheRestOfTheStreamIsHandedBackAsync, InboxDrainWorkerGapTests.WorkingSetFull_OnAFullPage_TheStreamIsNotFetchedFurtherAsync, InboxDrainWorkerGapTests.NothingHeld_OneRowIsAdmittedHoweverLarge_ThenTheRestOfItsStreamWaitsAsync}

Each cycle that turns rows away logs one Information line with the held bytes, the budget and the
number of rows handed back. If the hand-back itself fails, it is logged as a Warning: those rows stay
leased until their leases lapse, and the next claim charges each an attempt.
{verified: InboxDrainWorkerGapTests.HandingBackFails_IsLoggedWithWhatItCostsAsync}

Zero (or a negative value) turns the budget off.
{verified: InboxDrainWorkerGapTests.BudgetDisabled_EverythingIsQueuedAsync}

```json{title="Inbox memory budgets" description="The working-set budget for rows held for dispatch and the byte budget of the deserialize cache, shown with their defaults (134217728 bytes = 128 MiB, 67108864 bytes = 64 MiB)" category="Configuration" difficulty="INTERMEDIATE" tags=["Inbox", "Memory", "Configuration", "Backpressure"] tests=["InboxDrainWorkerGapTests.WorkingSetFull_TheStreamIsNotQueued_AndIsHandedBackUnchargedAsync", "InboxDrainWorkerGapTests.BudgetDisabled_EverythingIsQueuedAsync", "InboxDeserializeCacheByteBudgetTests.Options_DefaultTheBudgetTo64MebibytesAsync"]}
{
  "Whizbang": {
    "Workers": {
      "InboxDrain": {
        "MaxHeldPayloadBytes": 134217728
      },
      "InboxDeserializeCache": {
        "MaxBytes": 67108864
      }
    }
  }
}
```

The budget also bounds what the claim acquires. Once the drain turns rows away, the claim leases no
new inbox rows until the working set has drained to the budget less the smallest row turned away
(to zero when that row is larger than the budget, since such a row is admitted only when nothing is
held). The removal that reaches that point wakes the claim, so acquisition resumes at once rather
than at the next poll. Meanwhile inbox work this instance already holds is still offered, and
outbox, perspective and receptor acquisition go on unchanged. The claim passes `p_acquire_inbox`
to `claim_work` (migration 390); an older caller leaves it out and claims as before.
{verified: InboxDrainWorkerGapTests.WorkingSetFull_DefersAcquisitionUntilTheSmallestTurnedAwayRowFitsAsync, InboxDrainWorkerGapTests.ARowLargerThanTheBudget_DefersAcquisitionUntilNothingIsHeldAsync, InboxChannelWriterHeldRowsTests.AcquisitionIsDeferred_WhileHeldIsAboveTheMark_AndResumesOnTheRemovalThatReachesItAsync, ClaimWorkerAcquisitionBoundsTests.WorkingSetFull_ClaimsLeaseNoNewInboxRows_UntilItDrainsAsync, ClaimInboxWorkingSetSqlTests.ClaimWork_WithoutInboxAcquisition_LeasesNoNewInboxRow_AndStillReOffersWhatItHoldsAsync, ClaimInboxWorkingSetSqlTests.ClaimWork_WithoutInboxAcquisition_StillAcquiresPerspectiveWorkAsync}

| Choice | Why | |
|---|---|---|
| The claim pauses inbox acquisition until the smallest turned-away row fits, not merely until the held total is under the budget. | Before #1853 every poll leased rows the drain fetched, turned away and released again: a claim, a fetch and a release per poll for nothing, while the service was under memory pressure. Resuming any earlier would only repeat that. | {verified: InboxDrainWorkerGapTests.WorkingSetFull_DefersAcquisitionUntilTheSmallestTurnedAwayRowFitsAsync, ClaimWorkerAcquisitionBoundsTests.WorkingSetFull_ClaimsLeaseNoNewInboxRows_UntilItDrainsAsync} |
| Only inbox acquisition pauses. | The byte budget is the inbox's alone; perspective acquisition shares only the claim's row bound. | {verified: ClaimInboxWorkingSetSqlTests.ClaimWork_WithoutInboxAcquisition_StillAcquiresPerspectiveWorkAsync} |

The claim worker logs one Information line when it pauses inbox acquisition and one when it resumes
(category `Whizbang.Core.Workers.ClaimWorker`, EventIds 22 and 23).

## The drain stores what it fetches {#the-drain-stores-what-it-fetches}
{verified: DrainStorePassSqlTests.TheDrainsFetch_StoresAHeldEventTheClaimLeftUnstored_AndReturnsItAsync, DrainStorePassSqlTests.TheDrainsFetch_InMapMode_QueuesThePerspectiveWorkToTheOwnerAsync, DrainStorePassSqlTests.TheDrainsFetch_AfterTheClaimStoredTheStream_StoresNothingAgainAsync, DrainStorePassSqlTests.TheDrainsFetch_StoresOnlyTheStreamsItNamesAsync, DrainStorePassSqlTests.TheDrainsFetch_ReturnsWhatTheOlderFetchReturnsAsync, DrainStorePassSqlTests.AStreamWhosePassStepsAside_IsStoredAndReturnedByTheNextFetchAsync, DrainStorePassCharacterizationSqlTests.ClaimWork_InLegacyMode_StoresTheEventsItLeased_AndQueuesTheirPerspectiveWorkToTheClaimerAsync, DrainStorePassCharacterizationSqlTests.ClaimWork_InMapMode_StoresTheEventsItLeased_AndQueuesTheirPerspectiveWorkToTheOwnerAsync, ClaimDrainStoresSqlTests.WithTheDrainStoring_TheClaimRunsNoStorePass_AndOffersTheUnstoredStreamAsync, ClaimDrainStoresSqlTests.AnOlderCaller_TheClaimStoresAsBeforeAsync, InboxDrainStoresWhatItFetchesTests.BothFetchPaths_FetchThroughTheStoringFetch_WithTheClaimsPartitionCountAsync, InboxDrainStoresWhatItFetchesTests.WithNoClaimOptionsRegistered_TheDrainStoresUnderTheClaimsDefaultPartitionCountAsync, DrainStoreCoordinatorTests.FetchInboxBatchStored_StoresAHeldEventTheClaimLeftUnstored_AndReturnsItAsync, DrainStoreCoordinatorTests.FetchInboxBatchStored_AStreamWhosePassStepsAside_IsLoggedByNameAsync, DapperDrainStoreTests.FetchInboxBatchStored_StoresAHeldEventTheClaimLeftUnstored_AndReturnsItAsync}

A received event is copied into the event store, and its perspective work queued, by the **store pass**
(`_emit_event_store_chain_for_inbox`) before the drain hands it on. The pass used to run inside every claim, about 18
percent of claim time on a development fleet, after the claim's ledger pass, because it needs the claimer's lease and,
in legacy mode, the stream's ledger owner to route each new perspective event's lease. The drain fetches only streams a
claim has already leased and committed, ledger included, so a pass run when the drain fetches has both by construction
([#2958](https://github.com/whizbang-lib/whizbang/issues/2958), migration 1142).

- **The drain's fetch stores first.** Both fetch paths of the inbox drain call
  `IWorkCoordinator.FetchInboxBatchStoredAsync`, which runs `fetch_inbox_batch_stored`: when the instance holds an
  unstored event on the streams it names, it stores those streams' events (`_wh_store_held_inbox_events`, under the
  lease the claim gave the rows), then returns exactly what the previous fetch returns for them. It stores under the
  claim's `PartitionCount`, so a perspective event it queues carries the partition the claim would have given it.
- **The claim stops storing.** `ClaimWorker` sends `ClaimWorkRequest.DrainStores` (`p_drain_stores = TRUE`), so
  `claim_work` runs no store pass and its re-offer hands the drain the streams whose events are still unstored.
- **Idempotent with the claim's pass.** Both stamp `chain_emitted_at`, both skip an event already in the store, and
  both take the same stream locks, so a stream the claim already stored is not stored again.
- **It steps aside rather than wait.** While a claim of the same instance still runs its own store pass, that claim can
  hold a row and wait for a stream lock this pass holds. The pass therefore runs in a subtransaction under a 200 ms lock
  timeout, below the deadlock timeout, and on a lock it cannot take (or a deadlock) it gives up, raises the notice
  `whizbang.inbox_store_stepped_aside=<streams>`, and leaves those streams' events unstored for the next fetch or claim.
  The coordinator logs `The inbox drain's store pass stepped aside for streams {Streams}` at Information.

| Choice | Why | Verified |
|---|---|---|
| The pass moves to the fetch, not to a separate call. | The fetch already runs exactly when the events are needed, under the claim's lease and after its ledger pass, so no new round trip and no new ordering rule. | {verified: DrainStorePassSqlTests.TheDrainsFetch_ReturnsWhatTheOlderFetchReturnsAsync, DrainStorePassSqlTests.TheDrainsFetch_InMapMode_QueuesThePerspectiveWorkToTheOwnerAsync} |
| An older caller keeps the claim's pass. | An older drain's fetch does not store, so `claim_work` keeps storing for every caller that does not say its drain stores. | {verified: ClaimDrainStoresSqlTests.AnOlderCaller_TheClaimStoresAsBeforeAsync, DapperClaimDrainStoresTests.ACoordinatorsClaim_SaysWhetherItsDrainStores_AndTheClaimStoresOnlyWhenItDoesNotAsync} |
| A step-aside defers, never drops. | The events stay unstored and the stream stays held, so the next fetch or claim stores them in order. | {verified: DrainStorePassSqlTests.AStreamWhosePassStepsAside_IsStoredAndReturnedByTheNextFetchAsync} |

**Rolling deploy.** An older drain calls the previous fetch, unchanged, and relies on the claim's pass. **Cost:** one
guard probe per fetch (the instance's unstored events on its streams, `idx_inbox_state_chain_pending`); the pass itself
runs only when that finds one.

### A waiting event is not charged {#a-waiting-event-is-not-charged}
{verified: DrainHeldBackSqlTests.AnEventHeldBackForTheFirstTime_GivesBackTheAttemptItsClaimChargedAsync, DrainHeldBackSqlTests.AnEventAlreadyWaiting_IsNotRefundedAgain_HoweverOftenTheDrainFetchesItsStreamAsync, DrainHeldBackSqlTests.AWaitingEvent_IsStoredAndFetchedOnceItsHeadIs_InStreamOrder_ItsStateClearedAsync, ClaimDrainStoresSqlTests.AHeldBackRow_AcquiredAgain_IsNotChargedAndKeepsItsMarkerAsync, ClaimDrainStoresSqlTests.ARowThatIsNotHeldBack_AcquiredAfterALapse_IsChargedAndStamped_AsBeforeAsync, ClaimDrainStoresSqlTests.WithTheDrainStoring_AHeldBackEvent_IsOfferedOnTheClaimsCadenceAsync}

The store pass holds back an event that waits for its stream's head (`failure_reason` 30) or for its predecessor (32):
unstored and undispatched, with the attempt its claim charged given back. That **waiting state**, `failure_reason` 30 or
32 with `chain_emitted_at` NULL, is written by the pass and cleared by the stamp when the event is stored.

- **Refunded once.** In the drain's pass an event is refunded only as it goes into the waiting state (migration 1144).
  The claim's pass finds the rows its claim charged by the lease it set; the drain's pass has no lease of its own and
  runs with its streams' latest lease, which a lease renewed in place (with no charge) also carries, so without this
  rule a waiting event could be refunded again for a charge that was never made. A waiting event fetched again is
  re-marked (its wait reason kept current) with its attempts left as they are.
- **Never charged for waiting.** The inbox acquisition does not charge a waiting row it takes again after a release or a
  lapse, and does not overwrite its marker with `LeaseExpired` (migration 1121): it has not run, and its wait is the
  store's to end. Any other row taken after a lapse is charged and stamped as before.
- **Re-offered on the claim's cadence.** With the drain storing, the claim's re-offer offers a held stream's waiting
  events too, so the drain's fetch retries them on every claim, as the claim's own pass did. The exception is a stream
  whose rows all wait behind an earlier pending one this instance does not hold: it is
  [passed over](claim-loop#the-re-offer-hands-on-only-what-the-drain-can-fetch) until that row is out of the way.

| Choice | Why | Verified |
|---|---|---|
| The refund happens on the transition into waiting, not on every pass. | It is the one moment a charge is known to exist; every later pass would refund a charge nobody made. | {verified: DrainHeldBackSqlTests.AnEventAlreadyWaiting_IsNotRefundedAgain_HoweverOftenTheDrainFetchesItsStreamAsync} |
| The marker the claim reads is the waiting state itself. | The same statement writes it and the stamp clears it, so a claim can never charge a row that is only waiting. | {verified: ClaimDrainStoresSqlTests.AHeldBackRow_AcquiredAgain_IsNotChargedAndKeepsItsMarkerAsync} |

## Immediate wake on new work {#immediate-poll}

When a flush strategy writes new outbox or perspective rows, `IWorkChannelWriter.SignalNewWorkAvailable()` raises `OnNewWorkAvailable` so the drain and claim workers wake immediately instead of waiting for the next polling interval.

## Log events {#log-events}

Category `Whizbang.Core.Workers.InboxDrainWorker`.

| EventId | Level | When |
|---|---|---|
| 62 | Information | The working set is full: fetched rows were not queued and are handed back uncharged. Carries the held bytes, the budget and the row count. |
| 63 | Warning | Handing back the rows the budget turned away failed; they stay leased until their leases lapse, and the next claim charges each an attempt. |

{verified: InboxDrainWorkerGapTests.WorkingSetFull_TheStreamIsNotQueued_AndIsHandedBackUnchargedAsync, InboxDrainWorkerGapTests.HandingBackFails_IsLoggedWithWhatItCostsAsync}

## Related

- [Claim loop](claim-loop.md)
- [Inbox dispatch](inbox-dispatch.md)
- [Configuration reference](configuration-reference.md#inbox-memory)
- [Claim backpressure](../../operations/workers/claim-backpressure.md)

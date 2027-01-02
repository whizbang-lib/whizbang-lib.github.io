---
title: Recovery Worker & Policy Matrix
pageType: reference
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Dead-Letter Queue
order: 2
description: >-
  How DeadLetterRecoveryWorker drives wh_dead_letters back through the work
  tables — per-MessageFailureReason policy defaults, generation-tagged
  auto-replay, and how to register a custom IDeadLetterRecoveryPolicy.
tags: >-
  dead-letter-queue, recovery, IDeadLetterRecoveryPolicy, RecoveryPolicy,
  MessageFailureReason, generation-replay
codeReferences:
  - src/Whizbang.Core/Messaging/IDeadLetterRecoveryService.cs
  - src/Whizbang.Core/Messaging/DeadLetterRecoveryTypes.cs
  - src/Whizbang.Core/Workers/DeadLetterRecoveryWorker.cs
  - src/Whizbang.Core/Observability/DeadLetterMetrics.cs
  - src/Whizbang.Data.Postgres/Migrations/051_DeadLetterRecovery.sql
  - src/Whizbang.Data.Postgres/Migrations/056_DeadLetterReadyNotify.sql
  - src/Whizbang.Data.Postgres/Migrations/241_RecoveredWorkReentersThroughItsStore.sql
  - src/Whizbang.Data.Postgres/Migrations/256_UnstoredOutboxMessagesAreDeadLettered.sql
  - src/Whizbang.Data.Postgres/Migrations/257_UnstoredInboxMessagesAreDeadLettered.sql
  - src/Whizbang.Data.EFCore.Postgres/EFCoreDeadLetterRecoveryService.cs
  - src/Whizbang.Data.Postgres/PostgresDeadLetterRecoveryService.cs
  - src/Whizbang.Data.Dapper.Postgres/ServiceCollectionExtensions.cs
  - src/Whizbang.Data.Postgres/Migrations/279_CollectiveApplyProgress.sql
  - src/Whizbang.Data.Postgres/ArchiveRestoreRequestStep.cs
  - src/Whizbang.Data.Postgres/Migrations/895_AnOpenRunIsNotEndedAndItsRefusedWritesRestore.sql
  - src/Whizbang.Data.Postgres/Migrations/900_ARestoredStreamWaitsForItsReplay.sql
  - src/Whizbang.Data.Postgres/Migrations/1038_AMessageWhoseIdIsNotTimeOrderedIsNotRecovered.sql
  - src/Whizbang.Data.Postgres/UnrecoverableMessageIdNotices.cs
  - src/Whizbang.Data.Postgres/Migrations/1330_ARecoveredMessageSettlesItsOlderDeadLetters.sql
  - src/Whizbang.Core/Messaging/MessageFailureReason.cs
  - src/Whizbang.Data.Postgres/Migrations/1540_AMissingRegistrationIsReplayedOnceAfterADeploy.sql
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/MissingRegistrationReplayWorkerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/MissingRegistrationReplaySqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/MissingRegistrationReplayIntegrationTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxDispatchWorkerUndeserializablePayloadTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PreTimeOrderedOccurrenceRecoveryTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/UnrecoverableMessageIdNoticesTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/DeadLetterRecoveryWorkerTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/DefaultDeadLetterRecoveryPolicyTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/DeadLetterRecoveryPolicyTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RestoredStreamAwaitingReplaySqlTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxDispatchWorkerSecurityContextRequiredTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EFCoreDeadLetterRecoveryServiceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/DeadLetterRecoverySqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RecoveredWorkReentrySqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RecoveredOutboxDeadLetterPublishTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RecoveredPerspectiveDeadLetterApplyTests.cs
  - tests/Whizbang.Core.Tests/Observability/DeadLetterMetricsTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperArchiveRestoreRedriveTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveApplyProgressEFCoreTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveApplyProgressSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperCollectiveApplyProgressTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedRunStreamSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RestoredStreamAwaitingReplaySqlTests.cs
---

# Recovery Worker & Policy Matrix

`DeadLetterRecoveryWorker` is the policy engine for `wh_dead_letters`. On a
backstop cadence (default 10 min, `ScanIntervalMinutes`) it scans for due
rows (up to `ScanBatchSize`, default 2000 — see Adaptive scan batch below, per cycle), consults the
configured `IDeadLetterRecoveryPolicy` for each, and either re-emits the row
onto its source work table, holds it for review, or marks
it permanently failed. Every recovered row re-enters through the store a new
arrival of the same work goes through, and its dead letter reads Recovered only
once the work has run: inbox and broker rows through the inbox's arrival path
(`store_inbox_messages`, see [re-entry](./transport-recovery#reentry)), outbox
and perspective rows through `store_outbox_messages` and
`store_perspective_events` (see [outbox and perspective
re-entry](#outbox-perspective-reentry)). Besides the backstop poll, the worker also wakes
within milliseconds of a new DLQ row when the `DeadLetterReady` NOTIFY
signal is wired — migration 056 adds an `AFTER INSERT` trigger on
`wh_dead_letters` that fires it.

## Both drivers register the recovery service {#recovery-drivers}

{verified: DapperArchiveRestoreRedriveTests.AddWhizbangPostgres_AnAwaitingRestoreDeadLetter_IsRedrivenThroughTheOutbox_OnceItsRestoreCompletesAsync}

The worker is driver-neutral: it drives whatever `IDeadLetterRecoveryService` the driver registers. Both
Postgres drivers register one, and both run the same recovery SQL through one shared implementation:

| Driver | Registration | Connection |
|---|---|---|
| EF Core | `EFCoreDeadLetterRecoveryService`, scoped | The context's connection, borrowed and left open for the context |
| Dapper | Registered by `AddWhizbangPostgres` (both overloads), scoped | A connection opened for each call and closed when it ends |

On either driver a recovered outbox or perspective row is stored with the claim's partition count
(`ClaimWorkerOptions.PartitionCount`), and each call takes the work-coordinator gate's slot when one is registered.

Before this, the Dapper driver registered no recovery service, so the worker redrove nothing there: no dead letter
was retried, held or failed by policy, including an `AwaitingRestore` dead letter whose
[restore](../../fundamentals/events/archive-store.md#restore-requests) had completed. On Dapper, the recovery worker
now acts on dead letters by policy, as it does on EF Core.

## Outbox and perspective re-entry {#outbox-perspective-reentry}

An outbox dead letter re-enters through `store_outbox_messages` and a perspective dead letter through
`store_perspective_events`, the stores a new message or a new event's perspective work goes through. The
recovered row is stored in the same shape as the original: its envelope type, event flag, flags, scope,
priority, schedule and coalesce group for an outbox message, and its priority for perspective work, all kept
by the dead-letter capture. It runs every step the store runs for a new row, so a recovered outbox event is
appended to the event store and published under its own envelope type, and a recovered perspective event
behind its cursor rewinds the perspective. The row differs from a new one in two ways only:

- the store claims its dead letter (**Recovering**) in the same transaction;
- the row names the dead letter it came from (`recovered_from_dead_letter_id`).

```mermaid{caption="Outbox and perspective dead-letter recovery: the store claims the dead letter, the completion settles it, and a second failure holds it for review." tests=["RecoveredOutboxDeadLetterPublishTests.ARecoveredOutboxEvent_IsPublishedAsTheEventItWasStoredAs_AndReadsRecoveredOncePublishedAsync", "RecoveredWorkReentrySqlTests.ARecoveredOutboxMessage_DeadLetteredAgain_IsHeldForReview_NamingTheNewDeadLetterAsync", "RecoveredWorkReentrySqlTests.ARecoveredPerspectiveEvent_NoLongerInTheEventStore_IsHeldForReview_AndNotReEnteredAsync"]}
flowchart LR
    DL["Dead letter<br/>(Pending)"] -->|"wh_recover_dead_letter"| ST["store_outbox_messages /<br/>store_perspective_events<br/>dead letter: Recovering"]
    ST -->|"published / applied"| OK["Dead letter: Recovered"]
    ST -->|"dead-lettered again"| HR["Dead letter: HoldForReview<br/>(note names the new dead letter)"]
    DL -->|"perspective event purged"| HP["Dead letter: HoldForReview<br/>(note gives the reason)"]

    class DL,ST layer-core
    class OK layer-command
    class HR,HP layer-event
```

The dead letter reads **Recovering** until the work has run, then **Recovered**: an outbox message once
`complete_outbox_published` records it published, perspective work once
`process_perspective_event_completions` records the event applied. When the recovered row is dead-lettered
again, the dead letter it came from becomes **HoldForReview** under an operator hold, and its
`operator_notes` name the new dead letter, which now holds custody. Recovered is never written for a
recovery that did not complete. A perspective dead letter whose event is no longer in the event store (its
stream was purged) can apply nothing, so it is held for review with that reason instead of being re-entered.
When the message id is still in the outbox, the store keeps the existing row and the dead letter stays due.

Recovered work runs at the priority it was stored with (see
[message priority](../../fundamentals/messaging/message-priority#recovered-dead-letters)). A dead letter
captured before migration 241 kept no priority and re-enters as background, as recovery used to store it.
It also kept no envelope type: it re-enters under the envelope type its message type names, and an outbox
message whose event is in the event store re-enters as that event, with its flags and scope.
{verified: RecoveredWorkReentrySqlTests.ARecoveredOutboxMessage_IsStoredInTheShapeItWasStoredInAsync, RecoveredWorkReentrySqlTests.AnOutboxEventRefusedBeforeItWasAppended_IsAppendedWhenRecovered_WithItsScopeAndFlagsAsync, RecoveredWorkReentrySqlTests.ARecoveredPerspectiveWorkRow_IsStoredInTheShapeTheEventStoreChainStoresItInAsync, RecoveredWorkReentrySqlTests.ARecoveredPerspectiveEvent_BehindItsCursor_FlagsTheCursorForRewindAsync, RecoveredWorkReentrySqlTests.ARecoveredOutboxMessage_DeadLetteredAgain_IsHeldForReview_NamingTheNewDeadLetterAsync, RecoveredWorkReentrySqlTests.ARecoveredPerspectiveWorkRow_DeadLetteredAgain_IsHeldForReview_NamingTheNewDeadLetterAsync, RecoveredWorkReentrySqlTests.ARecoveredPerspectiveEvent_NoLongerInTheEventStore_IsHeldForReview_AndNotReEnteredAsync, RecoveredWorkReentrySqlTests.ARecovery_OfAnOutboxMessageStillInTheOutbox_LeavesItsDeadLetterDueAsync, RecoveredWorkReentrySqlTests.ASecondRecovery_OfAnOutboxDeadLetterAlreadyRecovering_StoresNothingAsync, RecoveredOutboxDeadLetterPublishTests.ARecoveredOutboxEvent_IsPublishedAsTheEventItWasStoredAs_AndReadsRecoveredOncePublishedAsync, RecoveredOutboxDeadLetterPublishTests.AnOutboxDeadLetterCapturedBeforeItKeptTheEnvelopeType_IsPublishedUnderTheNameItsStoreWritesAsync, RecoveredPerspectiveDeadLetterApplyTests.ARecoveredPerspectiveWorkRow_IsApplied_AndReadsRecoveredOnceAppliedAsync}

### A message whose id is not a UUIDv7 is settled {#a-message-whose-id-is-not-a-uuidv7-is-settled}

{verified: PreTimeOrderedOccurrenceRecoveryTests.AnOccurrenceDeadLetteredWithAnIdThatIsNotAUuidV7_IsSettled_NotReEntered_AndStaysSettledAsync, PreTimeOrderedOccurrenceRecoveryTests.AnOccurrenceDeadLetteredWithAUuidV7Id_IsReEnteredAsBeforeAsync, PreTimeOrderedOccurrenceRecoveryTests.TheRecoveryService_LogsOneLine_NamingTheDeadLetterAndTheIdAsync, UnrecoverableMessageIdNoticesTests.Observe_TheNotice_WritesOneWarningNamingBothIdsAsync}

Dispatch refuses a message whose id is not a UUIDv7. The only outbox messages with such ids are schedule occurrences
claimed before every occurrence id became a UUIDv7 ([#2599](https://github.com/whizbang-lib/whizbang/issues/2599)):
the outbox dead-lettered such an occurrence on its first attempt, and each recovery re-entered it under the same id
and failed the same way, adding a new dead letter each time
([#2949](https://github.com/whizbang-lib/whizbang/issues/2949)).

Since migration 1038, `wh_recover_dead_letter` settles an outbox dead letter whose message id is not a UUIDv7 as
**PermanentlyFailed** instead of re-entering it. Its `operator_notes` give the reason, and the recovery service logs
one Warning naming the dead letter and the message id (`Dead letter {DeadLetterId} is settled PermanentlyFailed, not
recovered: its message id {MessageId} is not a UUIDv7 ...`), raised from the function as the notice
`whizbang.dead_letter_unrecoverable_id`. The schedule's next fire carries its own UUIDv7 and is delivered as usual.
Every other dead letter, a UUIDv7 one included, is recovered as before.

**Why settle rather than re-enter under a new UUIDv7.** An occurrence id of that era encodes no time, so a derived id's
timestamp would be invented, and its deduplication would hold only while every recovery derived the same one. The
occurrence was never deliverable on this release line, and nothing on it can dispatch the message, so settling is exact.

**Rolling deploys.** An instance on an earlier release re-enters such a dead letter, and the drain dead-letters it
again, as before; the first recovery on this release settles the newest one, and every release's recovery leaves
PermanentlyFailed alone.

### A recovery settles the older copies of its message {#a-recovery-settles-older-copies}

{verified: RestoredStreamAwaitingReplaySqlTests.ARecoveredAppend_SettlesItsOlderHeldDeadLettersAsync, RestoredStreamAwaitingReplaySqlTests.AnOlderCopyAnOperatorHeld_StaysHeld_WhenANewerCopyRecoversAsync, RestoredStreamAwaitingReplaySqlTests.AHeldCopyWhoseNewerCopyRecoveredBeforeThisVersion_IsSettledByTheRestoreStepAsync, RestoredStreamAwaitingReplaySqlTests.AHeldWaitingAppendWhoseEventIsStored_IsSettledByTheRestoreStep_AndOneWhoseEventIsNotStaysHeldAsync}

One message can have more than one dead letter. An append refused for its stream's restore while its first dead letter
was held for review wrote a second row, and a restore makes due only the newest copy of each waiting append, so that
copy recovered and the message landed while the older copy stayed held forever. It counted as held work, and any
release of its cohort would have re-driven a message that was already stored (#3082).

Since migration 1330, when a dead letter becomes recovered (its `recovered_at` is set, which every path that settles a
recovery does), a trigger on `wh_dead_letters` settles each **older** copy of the same message that is not recovered,
is Pending or held for review, and is **not held by an operator**: `Recovered`, at the same time, with operator
disposition None and a note naming the dead letter whose recovery superseded it
(`superseded: dead letter {id} of the same message recovered at {time}`). A copy of the same message is a row of the
same source (`source_table` and `source_id`, and the same perspective for a perspective dead letter), or the broker's
import of a message an inbox copy recovered. A copy that is being replayed (Recovering) settles itself, and an
operator's hold is never overridden.

Rows an earlier version left behind are settled by the [archive restore step](../../fundamentals/events/archive-store#restore-requests):
each maintenance cycle, before it claims restore requests, it settles up to **100** (`wh_settle_superseded_dead_letters`),
oldest first, skipping rows another session holds:

- an older copy whose newer copy recovered before this version, and
- an append refused for its stream's archive (`StreamArchived` 26 or `AwaitingRestore` 27), still held or due, whose
  event is already in the event store because another path stored it.

The step logs at Information how many it settled: `Settled {Count} held dead letter(s) as superseded: their message
was already stored, by a newer copy's recovery or another path`. The trigger costs one index probe of the dead letters
on the update that sets `recovered_at`, on the recovery path only; the claim, inbox and outbox paths gain nothing.

### A refusal for the restore updates its dead letter {#awaiting-restore-updates-in-place}

{verified: RestoredStreamAwaitingReplaySqlTests.ARecoveryRefusedAgainForItsRestore_UpdatesItsDeadLetter_AndAddsNoRowAsync, RestoredStreamAwaitingReplaySqlTests.ARestore_MakesDueOnlyTheNewestDeadLetterOfEachWaitingAppendAsync}

`AwaitingRestore` (27) is the one reason a second failure does not add a row. When an append being replayed from an
`AwaitingRestore` dead letter (Recovering) is refused again because its stream is archived, the refusal is folded into
that dead letter (migration 900, #2802) instead of inserting a new one:

| Column | What the refusal writes |
|---|---|
| `failure_count` | One more. A new dead letter starts at 1; the column defaults to 1 for rows written before migration 900. |
| `last_failed_at` | When the latest refusal happened. Null until a second one. |
| `error_text`, `error_fingerprint`, `attempts_when_dlq`, `dead_lettered_by`, `generation` | The new refusal's values. |
| `recovery_status`, `operator_disposition` | HoldForReview, held by the stream's restore request again (`HoldIndefinitely`), or under no hold when that request has failed. |

A `BEFORE INSERT` trigger on `wh_dead_letters` does it, so the outbox and inbox refusal paths fold the same way with no
change of their own. Every other reason keeps a row per failure, as above: canary campaigns and trickle waves read a
new row as "the release came back", so folding them would hide a regression.

A restore makes due only the newest dead letter of each waiting append. Before migration 900 each refusal added a
copy, so a stream that looped left several dead letters for one append; the older copies stay held for review and the
append is replayed once. A rising `failure_count` on an `AwaitingRestore` dead letter means its stream keeps being
archived again before the append lands; once it reaches the
[restore loop guard](../../fundamentals/events/archive-store.md#the-restore-loop-guard)'s limit
(`Whizbang:StreamLifecycle:MaxRestoresForWaitingAppends`, 3 by default), the stream's restore request fails and the
dead letter is held for review with the reason in its `operator_notes`.

### Recovered collectives {#recovered-collectives}

{verified: CollectiveApplyProgressEFCoreTests.ARecoveredDeadLetter_ResumesTheAbandonedApply_AndCompletesTheRestOnceAsync, DapperCollectiveApplyProgressTests.ARecoveredDeadLetter_ResumesTheAbandonedApply_AndCompletesTheRestOnceAsync, CollectiveApplyProgressSqlTests.DeadLetteringACollectiveSinkRow_MarksItsUnfinishedApplyAbandoned_AndLeavesTheFinishedOneAsync, CollectiveApplyProgressSqlTests.PurgingTheDeadLetter_SweepsItsAbandonedRecords_AndKeepsTheFinishedOnesAsync, CollectiveApplyProgressSqlTests.PurgingADeadLetter_KeepsTheAbandonedRecords_WhileAnotherDeadLetterOfTheCollectiveRemainsAsync}

A [collective event](../../fundamentals/messaging/collective-events) is applied a batch at a time, so its sink work
row can be dead-lettered after some batches committed. The dead letter marks the collective's unfinished
[progress records](../../fundamentals/messaging/collective-events#resuming-an-apply) abandoned where they stopped, and
records that a handler with no record applied nothing
([dead-lettered collectives](../../fundamentals/messaging/collective-events#dead-lettered-collectives)).

A recovered collective re-enters through `store_perspective_events` like any perspective dead letter. Its batches
**resume after the last batch that committed** and complete the rest of the cohort once: the rows the first attempt
reached are not applied again, and each handler that had finished is skipped.

Keep the dead letter until you have decided. While it exists, the abandoned records make a rewind fold the collective
only into the rows it reached, which is what the live rows hold. When the last dead letter of the collective is
deleted (purged, or swept by [retention](#retention) once recovered), its abandoned records go with it, and a rewind
of an unrecovered collective then folds it into every row again. While the collective is dead-lettered, snapshots
of its tenant's rows wait, so none records it as held before recovery finishes it; see
[the fence and the apply's progress record](../../fundamentals/perspectives/snapshots#collectives-and-progress).

### The SQL entry points {#recovery-sql}

| Function | Use |
|---|---|
| `wh_recover_dead_letter(dead_letter_id uuid, partition_count integer)` | Re-enters an outbox or perspective dead letter, storing the row with the partition count every arrival is stored with. Returns whether the row re-entered. The recovery service calls it with `ClaimWorkerOptions.PartitionCount` on both drivers. |
| `recover_dead_letter(dead_letter_id uuid)` | Unchanged signature: calls `wh_recover_dead_letter` at the claim's default partition count (10000). Kept so scripts and older migrations replay. |

Both decline an inbox or broker dead letter (those re-enter through `store_inbox_messages` from the
recovery worker) and a dead letter that is already Recovering, held for review or settled, leaving it as it was.

:::note[Before migration 241]
`recover_dead_letter` re-inserted outbox and perspective rows with column lists of its own and marked the
dead letter Recovered in the same call, before anything ran. The outbox copy carried the envelope type
`recovered`, which the drain sends as the wire's envelope type header, so a receiving service could not
resolve the message: Azure Service Bus completed and dropped it, and RabbitMQ dead-lettered it. Both copies
were stored as background work on partition 0.
:::

## Default policy by failure reason

`DeadLetterRecoveryOptions.PolicyByReason` ships with this matrix:

| `MessageFailureReason` | Policy | Max recovery attempts | Cooldown | After exhaustion |
|---|---|---|---|---|
| `Throttled` | AggressiveRetry | 3 | 30 min | PermanentlyFailed |
| `TransportException` | MediumRetry | 3 | 1 h | PermanentlyFailed |
| `LeaseExpired` | AggressiveRetry | 5 | immediate | PermanentlyFailed |
| `MaxAttemptsExceeded` | ConservativeRetry | 1 | 6 h | HoldForReview |
| `EventStorageFailure` | HoldForReview | 0 | — | HoldForReview |
| `ValidationError` | HoldForReview | 0 | — | HoldForReview |
| `SerializationError` | HoldForReview | 0 | — | HoldForReview |
| `TransportNotReady` | MediumRetry | 3 | 30 min | PermanentlyFailed |
| `Unknown` | OneShotThenHold | 1 | 1 h | HoldForReview |
| `MixedStreamRefused` ([WHIZ133](../diagnostics/whiz133)) | HoldForReview | 0 | none | HoldForReview |
| `OutboxStoreFailed` (23, [outbox batcher](../../extending/internals/outbox-batch-strategy.md#when-a-flush-fails)) | AggressiveRetry | 5 | 1 min | HoldForReview |
| `InboxStoreFailed` (24, [inbox batcher](../../extending/internals/inbox-batch-strategy.md#when-a-flush-fails), or [a message the consumer's inbox store refused](../../messaging/transports/transport-consumer.md#a-message-the-store-refuses)) | AggressiveRetry | 5 | 1 min | HoldForReview |
| `StreamSealed` (25, [a sealed stream](../../fundamentals/events/stream-end-of-life.md#a-sealed-stream-refuses-appends)) | HoldForReview | 0 | none | HoldForReview |
| `StreamArchived` (26, [an archived stream under Refuse](../../fundamentals/events/archive-store.md#appending-to-an-archived-stream)) | HoldForReview | 0 | none | HoldForReview |
| `AwaitingRestore` (27, [an archived stream under AutoRestore](../../fundamentals/events/archive-store.md#restore-requests); held by its restore request until the restore makes it due) | AfterRestore | 3 | 1 min | HoldForReview |
| `DerivedIdCollision` (34, [a derived-id collision](../../fundamentals/dispatcher/message-cascade.md#a-collision-is-refused); the message is a different emission whose derived id another already holds, so redriving it would be refused again) | HoldForReview | 0 | none | HoldForReview |
| `SecurityContextRequired` (35, [a missing required security context](../../fundamentals/security/message-security#missing-context-dead-letter); the stored envelope carries no context, so every retry is refused the same way) | HoldForReview | 0 | none | HoldForReview |
| `SerializerRegistrationMissing` (36, [the build has no serializer registration for the message's type](#a-missing-registration-is-replayed-after-a-deploy); held on the build that dead-lettered it, and given one attempt when a later build replays it) | HoldUntilDeploy | 0 | none | HoldForReview |
| `WrittenByALaterVersion` (37, [the message was written as a later version than this build has](#a-later-version-waits-for-the-build-that-has-it); held until a build that has the version starts) | HoldUntilRead | 0 | none | HoldForReview |

{verified: DefaultDeadLetterRecoveryPolicyTests.GetPolicy_OutboxStoreFailed_RetriesAggressivelyThenHoldsAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_InboxStoreFailed_RetriesAggressivelyThenHoldsAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_StreamSealed_HoldsForReviewWithoutRetryAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_StreamArchived_HoldsForReviewWithoutRetryAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_AwaitingRestore_RedrivesSoonAfterTheRestore_ThenHoldsAsync, LifecycleExceptionInvariantTests.RecoveryPolicy_ADerivedIdCollision_IsHeldForReviewNotRetriedAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_SecurityContextRequired_HoldsForReviewWithoutRetryAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_SecurityContextEstablishmentFailure_IsNotHeldLikeARefusalAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_SerializerRegistrationMissing_HoldsOnTheBuildThatFailedAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_WrittenByALaterVersion_HoldsUntilABuildReadsItAsync}

A `StreamArchived` dead letter is not held for good when its stream's type starts restoring: the archive restore step
moves it to `AwaitingRestore` (its stream's restore queued, the dead letter held by the request), and it is redriven
after the restore under the `AfterRestore` policy. This is how saga runs refused before their run stream type restored
recover after an upgrade (see [run streams](../../fundamentals/events/archive-store#run-streams)). An operator's hold
(`HoldIndefinitely`), a sealed stream and a type that still refuses are left alone.

{verified: ArchivedRunStreamSqlTests.Requeue_AHeldStreamArchivedDeadLetter_WhoseTypeNowRestores_AwaitsItsQueuedRestoreAsync, ArchivedRunStreamSqlTests.Requeue_LeavesATypeThatStillRefuses_AnOperatorsHold_AndASealedStreamAloneAsync}

"After exhaustion" is driven by `RecoveryPolicy.HoldForReviewAfterExhaustion`:
once `recovery_attempts` reaches the policy's `MaxRecoveryAttempts`, the
worker transitions the row to `HoldForReview` (when `true`) or
`PermanentlyFailed` (when `false`) — it never keeps retrying past the
budget.

:::note[`MaxRecoveryAttempts` counts one row, not one message]
A recovery re-delivers the message; if it fails again the framework records that
as a **new** dead-letter row with a new `source_id`, not an update to the row it
came from. Each pass therefore presents a row on its first attempt, so a per-row
budget alone cannot see a message that keeps coming back, and raising it does not
help. What bounds that cycle is the redelivery observation counter described
below. `AwaitingRestore` is the exception: a refusal for the restore updates the
row it came from ([above](#awaiting-restore-updates-in-place)).
:::

Failure reasons without an entry in `PolicyByReason` (for example
`SecurityContextEstablishmentFailure`, `EmptyStreamId` and
`MessageBodyTooLarge`) fall back to the `Unknown` policy.

`SecurityContextEstablishmentFailure` (10) and `SecurityContextRequired` (35) are kept apart on purpose.
Reason 10 means establishing the context **timed out** (an extractor or a lookup it calls hung), which is
transient, so it takes the `Unknown` policy and is retried. Reason 35 means the receiver's policy requires a
context and the message **carries none**: the stored envelope is refused the same way on every retry, so it is
held at once with no attempts. Its fix is at the sender or in the receiver's policy, never in a retry; when the
fix is at the sender, the stored copies will never succeed, and an operator
[gives up the cohort](./operator-api#cohort-give-up). Before #3079 such a message was retried to
`MaxAttemptsExceeded`, dead-lettered under that reason, and given its one conservative retry, which wrote a
second dead letter for the same refusal.

Reasons that indicate **data corruption or schema mismatch**
(`ValidationError`, `SerializationError`, `EventStorageFailure`) skip recovery
entirely: they're held for an operator to look at. `SerializerRegistrationMissing`
is held too, but on the build that dead-lettered it only: the gap is in the build,
not in the message, so the first start of a later build
[replays it once](#a-missing-registration-is-replayed-after-a-deploy). Reasons that indicate
**transient broker stress** (`Throttled`, `TransportException`) retry
aggressively. `MaxAttemptsExceeded` gets one careful retry after a 6-hour
cooldown — long enough that whatever caused the original attempt to fail
has likely passed.
`OutboxStoreFailed` and `InboxStoreFailed` are messages a batcher accepted
and could not store, nearly always because the database was unreachable or out
of connections for longer than the batcher's own retries, so they are re-driven
soon and often, then held for review so a store that keeps refusing is visible.
`InboxStoreFailed` also covers a message the transport consumer's inbox store refused because of what it holds (a
data exception or integrity constraint violation, an empty stream id, a message that cannot be written as JSON),
dead-lettered so the rest of its delivery could be stored. A retry stores it again only once the cause is fixed, so
such a message usually ends held for review
([a message the store refuses](../../messaging/transports/transport-consumer.md#a-message-the-store-refuses)).

## Custom policy

Operators that need finer control replace the default policy via DI:

```csharp{
title: "Register a custom DLQ recovery policy"
description: "Replaces the default IDeadLetterRecoveryPolicy via DI to customize retry counts, cooldowns, stream recovery mode, and whether a given DLQ entry should recover at all."
framework: "NET10"
category: "Dead Letter Queue"
difficulty: "ADVANCED"
tags: ["dead-letter", "recovery", "IDeadLetterRecoveryPolicy", "RecoveryPolicy", "custom-policy"]
unverified: "user-domain custom-policy illustration — MyCustomPolicy is example consumer code; the DefaultDeadLetterRecoveryPolicy it delegates to is verified by DefaultDeadLetterRecoveryPolicyTests, outside the current coverage map"
}
services.AddSingleton<IDeadLetterRecoveryPolicy, MyCustomPolicy>();

public sealed class MyCustomPolicy(
    IOptions<DeadLetterRecoveryOptions> options) : IDeadLetterRecoveryPolicy {
  // Delegate to the default dictionary-lookup policy for anything we don't override.
  private readonly DefaultDeadLetterRecoveryPolicy _fallback = new(options);

  public RecoveryPolicy GetPolicy(DeadLetterEntry entry) {
    if (entry.MessageType.Contains("InventoryAdjust")) {
      return new("InventorySpecific", MaxRecoveryAttempts: 5,
                 Cooldown: TimeSpan.FromHours(2),
                 HoldForReviewAfterExhaustion: true);
    }
    return _fallback.GetPolicy(entry);
  }

  public StreamRecoveryMode GetStreamMode(DeadLetterEntry entry)
    => entry.StreamId is null ? StreamRecoveryMode.PerMessage
                              : StreamRecoveryMode.TailAware;

  public bool ShouldRecover(DeadLetterEntry entry) {
    if (entry.RecoveryStatus == DeadLetterRecoveryStatus.HoldForReview) { return false; }
    return _fallback.ShouldRecover(entry);
  }
}
```

## Stream recovery modes {#stream-recovery-modes}

`StreamRecoveryMode` is the stream-coordination hint on the policy surface:

- **`PerMessage`** — recover each row independently. Default for any DLQ row
  without a `stream_id`.
- **`TailAware`** — coordinate recovery with sibling DLQ entries on the same
  `stream_id`, preserving FIFO when every recovery succeeds. The default
  policy returns `TailAware` whenever `stream_id` is set.

:::updated
At this commit the recovery worker does **not** consult
`IDeadLetterRecoveryPolicy.GetStreamMode` — rows recover per-message, in
FIFO order by `dead_lettered_at` (the order `fetch_dead_letters_due`
returns them). `StreamRecoveryMode` ships on the policy interface so custom
policies compile against the final shape, but TailAware gather-and-re-emit
coordination is design intent, not shipped behavior.
:::

## Generation-tagged auto-replay

Every DLQ row records the `generation` (typically the Whizbang+app version
combo) it dead-lettered under. On every deploy:

1. The `DeadLetterRecoveryWorker` runs the sweep
   (`reset_dead_letters_for_generation`) once at startup.
2. For every row whose current generation is NOT in
   `retried_on_generations`, `next_recovery_at` is reset (staggered across
   `GenerationReplayStaggerMinutes`, default 30) and `recovery_status` returns
   to `Pending`. The sweep skips `PermanentlyFailed` rows, rows held via
   operator disposition `HoldIndefinitely`, and `HoldForReview` rows: held
   rows belong to the [canary campaigns](#canary-verdicts-are-standing-evidence),
   which probe a sample of each held cohort and release it on proof. Held
   rows of one reason are re-offered by a replay of their own beside this
   sweep: [a missing serializer registration](#a-missing-registration-is-replayed-after-a-deploy).
3. The generation is appended to `retried_on_generations` so the next
   deploy doesn't re-trigger it.

This implements the "we shipped a fix — try again" semantic. Operators don't
need to manually trigger a sweep after a hotfix; the row gets a free attempt
on the new generation. If the fix didn't address it, the row falls back to
its normal recovery cadence.

Disable it in configuration (`Whizbang:DeadLetterRecovery:EnableGenerationReplay`,
`DeadLetterRecoveryOptions` binds from the `Whizbang:DeadLetterRecovery` section)
or via the options API:

```csharp{
title: "Disable generation-tagged auto-replay"
description: "Sets EnableGenerationReplay to false via Configure so DLQ rows are not automatically given a free retry attempt on each new deploy generation."
framework: "NET10"
category: "Dead Letter Queue"
difficulty: "BEGINNER"
tags: ["dead-letter", "recovery", "generation-replay", "configuration"]
unverified: "DI configuration snippet — the Enabled killswitch is exercised by DeadLetterRecoveryWorkerTests.DisabledWorker_DoesNotScanAsync, but no unit pins EnableGenerationReplay=false"
}
services.Configure<DeadLetterRecoveryOptions>(o => o.EnableGenerationReplay = false);

// Other knobs on the same options class:
services.Configure<DeadLetterRecoveryOptions>(o => {
  o.Enabled = true;              // killswitch for the whole worker (default true)
  o.ScanIntervalMinutes = 10;    // backstop cadence (default 10)
  o.ScanBatchSize = 2000;        // CEILING the adaptive controller ramps toward (default 2000)
  o.AdaptiveScanBatchEnabled = true;  // AIMD sizing on by default; false = fixed ScanBatchSize
  o.MinScanBatchSize = 50;       // floor / starting batch, and the pressure back-off target
  o.ScanBatchIncreaseStep = 200; // additive growth per clean, saturated scan
  o.ScanBatchChurnThreshold = 0.5; // ratio above which the batch halves under pressure
});
```

### A missing registration is replayed after a deploy {#a-missing-registration-is-replayed-after-a-deploy}
{verified: MissingRegistrationReplayIntegrationTests.AMessageDeadLetteredForAMissingRegistration_IsHandledAfterTheFixedBuildStarts_WithNoOperatorActionAsync, MissingRegistrationReplayWorkerTests.AtStartup_TheHeldRowsOfTheMissingRegistrationReason_AreReplayedOntoThisBuildAsync, MissingRegistrationReplayWorkerTests.AReplayedRowOfAnEarlierBuild_IsGivenItsOneAttempt_ThoughItsRuleAllowsNoneAsync, MissingRegistrationReplayWorkerTests.ARowOfThisBuild_IsHeld_NotRetriedAsync, MissingRegistrationReplayWorkerTests.AReplayedRowWhoseAttemptIsSpent_IsHeld_NeverLoopedAsync, MissingRegistrationReplayWorkerTests.AMalformedPayloadOfAnEarlierBuild_IsHeld_NotGivenAnAttemptAsync, MissingRegistrationReplaySqlTests.AHeldRowOfAnEarlierBuild_IsReOffered_WithItsAttemptsClearedAsync, MissingRegistrationReplaySqlTests.ARowTheReplayMustLeaveHeld_StaysHeldAsync, MissingRegistrationReplaySqlTests.AReplayThatFailedTheSameWay_IsNeverReplayedAgainAsync, MissingRegistrationReplaySqlTests.TheReplay_IsOncePerGeneration_AndStaggeredAsync, InboxDispatchWorkerUndeserializablePayloadTests.ClassifyPayloadRefusal_SeparatesARegistrationGapFromAMalformedPayloadAsync, DefaultDeadLetterRecoveryPolicyTests.Options_ReplayMissingRegistrationsAfterDeploy_DefaultsOnAsync}

When the inbox dispatch cannot read a payload because **the build has no serializer registration for its type**, the
gap is in the build, not in the message: the same bytes read on a build that registers the type. The inbox
dead-letters such a message as `MessageFailureReason.SerializerRegistrationMissing` (36): the stored type name
resolves to no registered type, or a type it needs has no JSON metadata in any registered context. A payload the
serializer refuses as malformed JSON (a `JsonException` anywhere in the failure) keeps `SerializationError` and stays
held for review, even when a registration gap was reported beside it.

Before [#3220](https://github.com/whizbang-lib/whizbang/issues/3220) both were `SerializationError`, held for review
with no recovery attempts. The generation replay skips held rows, so after the fixed build shipped, the pile waited
for an operator. Now:

1. **Held on the build that dead-lettered it.** The `HoldUntilDeploy` rule allows no attempts, since a retry on that
   build fails the same way.
2. **Re-offered by the first start of a later build.** Beside the generation replay, the recovery worker calls
   `wh_replay_held_dead_letters_for_generation` (migration 1540) for reason 36. It re-offers every held row of that
   reason that an earlier build dead-lettered, with its recovery attempts cleared and its due time staggered across
   `GenerationReplayStaggerMinutes`, and appends the current build to `retried_on_generations`.
3. **One attempt.** The worker gives a replayed row of an earlier build one attempt, although its rule allows none.
4. **Once per message.** A replay that fails the same way writes a new dead letter on the current build, and the
   replayed row is held for review. Neither is ever replayed again: the function leaves held a row already replayed
   on a build other than its own, and a row whose message dead-lettered for the same reason on another build.
5. **Operator holds are never touched.** Only rows in `HoldForReview` are re-offered. A row under an operator's
   disposition (`HoldIndefinitely` or `MarkPermanentlyFailed`) or held by an operator stays as it is.

```mermaid{caption="A message whose type the build did not register: held on that build, replayed once by the first start of a later build, and held for review if the replay fails the same way. A malformed payload is never replayed." tests=["InboxDispatchWorkerUndeserializablePayloadTests.ClassifyPayloadRefusal_SeparatesARegistrationGapFromAMalformedPayloadAsync", "MissingRegistrationReplayIntegrationTests.AMessageDeadLetteredForAMissingRegistration_IsHandledAfterTheFixedBuildStarts_WithNoOperatorActionAsync", "MissingRegistrationReplaySqlTests.AReplayThatFailedTheSameWay_IsNeverReplayedAgainAsync"]}
flowchart TB
  A["Build 1: inbox dispatch<br/>cannot read the payload"] --> B{"Malformed JSON?"}
  B -->|"yes"| C["SerializationError (3)<br/>held for review"]
  B -->|"no: type not registered,<br/>or no context holds its metadata"| D["SerializerRegistrationMissing (36)<br/>held on build 1"]
  D --> E["Build 2 starts:<br/>re-offered once, attempts cleared, staggered"]
  E --> F["One recovery attempt"]
  F -->|"build 2 registers the type"| G["Handled"]
  F -->|"fails the same way"| H["Held for review,<br/>never replayed again"]

  style C fill:#f8d7da,stroke:#dc3545,stroke-width:2px
  style H fill:#f8d7da,stroke:#dc3545,stroke-width:2px
  style D fill:#fff3cd,stroke:#ffc107,stroke-width:2px
  style G fill:#d4edda,stroke:#28a745,stroke-width:2px
```

The rows it re-offers count with the generation replay: in the startup log line (EventId 5), in
`whizbang.dead_letters.generation_replay_scheduled`, and toward the
[automatic canary](#canary-verdicts-are-standing-evidence) a new build starts. A replay that throws is logged (EventId
4, Warning) and recovery runs on.

| Key | Default | Effect |
|---|---|---|
| `Whizbang:DeadLetterRecovery:ReplayMissingRegistrationsAfterDeploy` | `true` | Replays held `SerializerRegistrationMissing` rows of earlier builds once when a new build starts. `false` replays nothing, and an earlier build's row stays held with no attempt |
| `Whizbang:DeadLetterRecovery:EnableGenerationReplay` | `true` | The startup replay. The missing-registration replay runs only while this is on |
| `Whizbang:DeadLetterRecovery:GenerationReplayStaggerMinutes` | `30` | The window both replays spread their re-offers across; `0` makes them due at once |

{verified: MissingRegistrationReplayWorkerTests.WithTheSwitchOff_NothingIsReplayed_AndAnEarlierBuildsRowIsHeldAsync, MissingRegistrationReplayWorkerTests.WithTheGenerationReplayOff_NothingIsReplayedAsync, MissingRegistrationReplayWorkerTests.AReplayThatFails_IsLogged_AndRecoveryRunsOnAsync, MissingRegistrationReplayWorkerTests.AServiceWithoutTheReplay_ReplaysNothing_AndRecoveryRunsOnAsync}

**Rolling deploys.** The replay is a new function, so an instance on an earlier release never calls it. A row this
release re-offers is due like any pending row, and an earlier release, which has no rule for reason 36, recovers it
under its `Unknown` rule. A recovery service written before this release replays nothing: the interface's default
answers zero.

**Cost.** One call per recovery worker start, never on a hot path. The held rows of the reason are found through
`wh_dead_letters_reason_status_idx`, and each candidate's other dead letters through
`wh_dead_letters_source_lookup_idx`.

### A later version waits for the build that has it {#a-later-version-waits-for-the-build-that-has-it}
{verified: MissingRegistrationReplayIntegrationTests.AMessageOfALaterVersion_IsHandledByTheFirstBuildThatHasIt_WithNoOperatorActionAsync, LaterVersionReleaseSqlTests.AHeldRow_IsReleased_OnceABuildHasItsVersionAsync, LaterVersionReleaseSqlTests.ARowOutlivesEveryBuildThatCanNotReadItAsync, LaterVersionReleaseSqlTests.ARowThatDoesNotWaitForAVersion_IsLeftAsync, MissingRegistrationReplayWorkerTests.AtStartup_WhatWaitedForAVersionThisBuildHas_IsReleasedAsync, MissingRegistrationReplayWorkerTests.ARowThatWaitedForAVersion_IsGivenOneAttempt_OnABuildOtherThanItsOwnAsync}

When a service that sends a message is deployed before one that reads it, the reader can receive a
[version](../../fundamentals/events/message-contract-versions#a-later-version) it doesn't have. If it can't read the
payload, nothing is wrong with the message or the service. It is dead-lettered as `WrittenByALaterVersion` (37) at its first
failure, and waits:

- **An event is stored as it was received.** Only what reads it here waits: the receptors, and each perspective that applies
  it. The events after it go on, and it is applied in its place once it is released.
- **A command waits whole.**
- **The first start of a build that has the version releases it**, however many deploys come between. The version it needs is
  the one stored with the message. The release is spread across `GenerationReplayStaggerMinutes`, and runs while
  `EnableGenerationReplay` is on.
- **It is never purged**, and a row an operator holds is left alone.

Until the release, a read model of that service is missing what the message says.

#### See what waits {#see-what-waits}
{verified: WaitingForAVersionHealthSourceTests.AWait_IsSaid_AndIsAWarningOnceItIsLongAsync, DeadLetterRecoveryWorkerBranchCoverageTests.AScan_SaysWhatWaitsForAVersion_AndWhenNothingDoesAsync, LaterVersionReleaseSqlTests.WhatWaits_IsCounted_WithTheOldestAndItsMessageAsync}

The `message-versions` component of the service's [health](../../resilience/managed-resource-health) says how many messages
wait, since when, and the type of the oldest. Each recovery scan updates it.

A short wait is normal for a service that is deployed after its senders, so the component stays Operational at first. Once
the oldest message has waited `WaitingForAVersionWarningMinutes` (default 1440, a day) it is Degraded, because a deploy was
probably forgotten. It is never Faulted: the service goes on serving. Set the option to 0 to never be warned. Messages an
operator holds aren't counted.

## Adaptive scan batch

The settled-path scan batch is sized by an AIMD controller — the same
`AdaptiveStreamBatch` the claim path uses — rather than a fixed number:

- It starts at `MinScanBatchSize` (default 50), the width a freshly started worker uses
  before it has any drain feedback.
- Each clean, **saturated** scan (a full batch returned, zero re-drive failures) grows it by
  `ScanBatchIncreaseStep` (default 200), up to the `ScanBatchSize` ceiling (default 2000).
- A pass forced through the settledness gate while the service is busy counts as full churn
  and **halves** the batch, walking it back toward `MinScanBatchSize`.

Because the batch ramps into the ceiling instead of bursting to it cold, a high `ScanBatchSize`
is safe: an idle service drains a large backlog an order of magnitude faster than the old fixed
200, while a busy service still trickles at `PressuredScanBatchSize` and backs the batch down.
Set `AdaptiveScanBatchEnabled = false` to pin every settled scan to the fixed `ScanBatchSize`
(the pre-2.x behavior).

## Canary verdicts are standing evidence

A held cohort's canary campaign resolves per `(error_fingerprint, build generation)`.
The verdict is not a one-shot release trigger — it is a durable statement about the
build, and the recovery worker keeps consulting it:

- **Pass** releases the rows currently in `HoldForReview` *and* grants every later
  exhausted row of the same fingerprint a fresh attempt on the paced scan cadence
  (`get_passed_campaign_fingerprints`). Without this, a proven-safe cohort re-quarantined
  itself one scan batch at a time after the campaign retired, and only a process restart
  released another slice.
- A row that keeps failing after the grant still paces itself through the policy
  cooldown — the bypass never produces a hot loop.
- Verdicts are generation-scoped: a Pass on one build proves nothing about the next.

### Evidence can be destroyed — verdicts cannot be vacuous

Probe rows live in `wh_dead_letters` like any other row, so retention purges and
operator deletes can destroy a live campaign's evidence. Two guards make that safe:

- `evaluate_canary_campaign` resolves an empty evidence set (0 succeeded, 0 failed,
  0 outstanding) to **Pending**, never to a terminal verdict. The `failed = 0` branch
  previously returned Pass on zero surviving probes.
- On that empty-evidence Pending, the worker re-mints probes: `begin_canary_probes`
  refreshes an unresolved campaign's `probe_ids` from the surviving held rows
  (`started_at` moves with the refresh). While probe rows survive, the call remains
  the idempotent resume it always was.

### Settled-row retention

`perform_maintenance` purges Recovered rows by **`recovered_at`** (setting
`dead_letter_retention_days`, default 7) — a freshly recovered row gets its full
window regardless of how old the original failure was. Retention previously keyed on
`dead_lettered_at`, which deleted the receipts of an old backlog within one
maintenance cycle of the drain doing its work. Rows referenced by an unresolved
campaign's `probe_ids` are exempt until the campaign resolves.

## Disabled subsystems dispose of their dead letters

A dead letter whose inner payload type belongs to a disabled subsystem (for example
`IntegrityCheckpoint` with `StreamIntegrity:CheckpointsEnabled=false`) is **settled by
the recovery worker itself** — `mark_dead_letter_discarded` moves it to Recovered with
an explanatory `operator_notes` entry, and the retention purge ages it out. The check
runs ahead of the exhaustion transition because quarantine-on-sight policies
(`PoisonRedeliveryLoop`, MaxAttempts 0) hold rows **before any dispatch**, so the
inbox-gate discard can never reach them; without the worker-side arm those rows were
permanently undisposable.

## Telemetry

The worker reports through `DeadLetterMetrics` (meter `Whizbang.DeadLetters`):

| Metric | Type | Dimensions |
|---|---|---|
| `whizbang.dead_letters.recovered` | counter | `source_table` |
| `whizbang.dead_letters.held` | counter | `policy_name`, `reason` |
| `whizbang.dead_letters.permanently_failed` | counter | `policy_name`, `reason` |
| `whizbang.dead_letters.recovery_attempts` | counter | `reason` |
| `whizbang.dead_letters.generation_replay_scheduled` | counter | `generation` |

`whizbang.dead_letters.recovered` counts re-entries: the row it counts reads Recovering at that moment and
reads Recovered once the work has run. A hold for review that the database makes (a recovery dead-lettered
again, or perspective work whose event was purged) is recorded in `operator_notes` and is not counted by
`whizbang.dead_letters.held`, which counts the worker's own transitions.

The worker also exposes in-process counters for tests and health endpoints:
`TotalScans`, `TotalRecovered`, `TotalHeld`, `TotalPermanentlyFailed`,
`TotalGenerationReplays`.

## Bounding the recovery cycle

Recovery re-delivers a message by writing it back into `wh_inbox`. That is a real
delivery and is counted like any other: storing it increments
`wh_message_deduplication.observation_count` for the message, which is the same
counter `store_inbox_messages` maintains for normal arrivals and the one
`PoisonMessageDetector` reads. A message that keeps returning through recovery
therefore accumulates observations and can be quarantined like any other poison
message.

The observation is charged only when the insert actually inserted. A
double-recovery race that delivered nothing is not charged, because spending a
message's budget on a delivery that never happened would push a healthy message
toward quarantine.

### The loop breaker

As a second line of defence, `DeadLetterRecoveryWorker` watches whether the rows
it is recovering are ones it created. A genuine backlog is made of rows that
already existed before the previous scan and it shrinks; a self-inflicted cycle
is made of rows that appeared after the previous scan began.

| Option | Default | Meaning |
| --- | --- | --- |
| `LoopBreakerEnabled` | `true` | Suspend recovery when it is generating what it recovers |
| `LoopBreakerFreshFraction` | `0.5` | Share of a batch postdating the last scan that counts as self-inflicted |
| `LoopBreakerConsecutiveCycles` | `3` | Consecutive such cycles before suspending |
| `LoopBreakerCooldownMinutes` | `60` | How long it stays suspended; `0` keeps it open until restart |
| `WaitingForAVersionWarningMinutes` | `1440` | How long a message can [wait for a version](#see-what-waits) before the health is Degraded; `0` never warns |

It never trips on the first scan of a process, which has no baseline to compare
against and is exactly when a real backlog most needs draining. A quiet cycle
clears the consecutive run. When it trips it logs at `Error` with the evidence,
and says plainly that dead letters accumulate while suspended and the underlying
failure still needs fixing: suspending recovery treats the symptom.

## Retention

`wh_dead_letters` is swept by `perform_maintenance`. Only rows that are settled
are eligible, meaning `Recovered(3)`, older than `dead_letter_retention_days`
(default 7). A recovered row is a receipt, not work.

Rows awaiting a human decision (`Pending`, `Recovering`, `HoldForReview`) and the
forensic record of what never succeeded (`PermanentlyFailed`) are kept regardless
of age, because age is not evidence that anyone looked at them. The sweep is
skipped entirely under `debug_mode`, where dead letters are the evidence an
operator asked to keep.


## See also

- [Internal DLQ table](./internal-dlq)
- [Operator HTTP API](./operator-api) — manual operator actions
- [Transport DLQ recovery](./transport-recovery) — the broker-side flow

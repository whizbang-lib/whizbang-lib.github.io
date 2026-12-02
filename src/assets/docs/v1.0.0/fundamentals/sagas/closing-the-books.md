---
title: Closing the Books
pageType: concept
version: 1.0.0
category: Application Blocks
order: 5
description: >-
  How a saga run ends exactly once and then closes: one finality claim decides
  the ending (completion, fail fast or cancel), the follow-ups run behind it,
  and a closing event plus a retained closed marker record the run's books. A
  final or closed run refuses new work, a closed run is started over as a new
  linked run, and every recovery path reads the marker before it would read the
  run's progress.
tags: 'sagas, finality, closing, closed marker, cancel, refusal, start over, recovery, rolling deploy'
codeReferences:
  - src/Whizbang.Sagas/SagaClosedEvent.cs
  - src/Whizbang.Sagas/SagaCanceledEvent.cs
  - src/Whizbang.Sagas/SagaCancelResult.cs
  - src/Whizbang.Sagas/SagaRunClosedException.cs
  - src/Whizbang.Sagas/SagaRunOpenException.cs
  - src/Whizbang.Sagas/SagaRunStateCache.cs
  - src/Whizbang.Sagas.Contracts/Events/ISagaInitiatedEvent.cs
  - src/Whizbang.Sagas/SagaRunState.cs
  - src/Whizbang.Sagas/Helpers/SagaClosedGuard.cs
  - src/Whizbang.Sagas/Helpers/SagaFinalityGuard.cs
  - src/Whizbang.Sagas/Helpers/SagaApplyHelper.cs
  - src/Whizbang.Sagas/Models/BaseSagaModel.cs
  - src/Whizbang.Sagas/Services/BaseSagaService.cs
  - src/Whizbang.Sagas/Services/ISagaEventEmitter.cs
  - src/Whizbang.Sagas/Services/DispatcherSagaEventEmitter.cs
  - src/Whizbang.Sagas/Services/SagaClaimPruneStep.cs
  - src/Whizbang.Sagas/Services/WatchdogTickOutcome.cs
  - src/Whizbang.Sagas/SagaOptions.cs
  - src/Whizbang.Core/Dispatch/IClaimedEmissionStore.cs
  - src/Whizbang.Data.Dapper.Postgres/DapperClaimedEmissionStore.cs
testReferences:
  - tests/Whizbang.Sagas.Tests/SagaClosingTests.cs
  - tests/Whizbang.Sagas.Tests/SagaRefusalTests.cs
  - tests/Whizbang.Sagas.Tests/SagaStartOverTests.cs
  - tests/Whizbang.Sagas.Tests/SagaCancelTests.cs
  - tests/Whizbang.Sagas.Component.Tests/SagaFinalityTests.cs
  - tests/Whizbang.Sagas.Tests/Generators/SagaStartOverGeneratorTests.cs
  - tests/Whizbang.Sagas.Component.Tests/SagaRefusalTests.cs
  - tests/Whizbang.Sagas.Tests/SagaApplyHelperTests.cs
  - tests/Whizbang.Sagas.Tests/Services/TryRecoverViaWatchdogTickAsyncTests.cs
  - tests/Whizbang.Sagas.Tests/Services/StrandedSagaSweepTests.cs
  - tests/Whizbang.Sagas.Tests/Services/SagaClaimPruneStepTests.cs
  - tests/Whizbang.Sagas.Component.Tests/Services/SagaClosedRunLateTickTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Dispatch/ClaimedEmissionStoreTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperClaimedEmissionStoreTests.cs
---

# Closing the Books

## When you need it

A saga run writes two kinds of events. **Lifecycle facts** say what the run was and how it ended:
initiated, completed, committed or rolled back. **Progress events** say how each item moved: started,
completed, failed. Once the run has ended, nobody needs its progress again, but until now nothing said so
durably: the run's status lived only on a projection, and the claims that made its ending exactly-once
were pruned after a week.

This page covers how a run ends exactly once, how it records that it is finished (its books are
**closed**), why every recovery path reads that record first, how a final run refuses new work, how a
closed run is started over, and how a caller cancels a run. Read it when you write a saga projection or an
item handler, call the reconciler yourself, cancel a run, or need to know what a run's state is.

## The lifecycle of a run {#lifecycle}

```mermaid{caption="A run's lifecycle: it is open until one ending is decided under the finality claim, final once it is decided (and refusing new work from then on), and closed once every follow-up of that ending is done and the closing event is published. A canceled run closes only once its in-flight items are quiet. A closed run is never reopened; it can be started over as a new run." tests=["SagaClosingTests.CompletedRun_IsClosedWithTheBooksOnTheClosingEventAsync", "SagaClosingTests.CompletedRun_FollowUpFailed_IsFinalButNotClosedAsync", "SagaClosingTests.Completion_ClosedRun_PublishesNothingAsync", "TryRecoverViaWatchdogTickAsyncTests.FinalUnclosedRun_TickReadsTheHolderAndFinishesThatDecisionAsync", "SagaCancelTests.Cancel_SignalsRollbackImmediately_AndClosesOnlyAfterTheQuietPeriodAsync", "SagaRefusalTests.Operation_FinalOrClosedRun_IsRefusedAndPublishesNothingAsync", "SagaStartOverTests.StartOver_ClosedRun_InitiatesANewRunLinkedToItAsync"]}
stateDiagram-v2
    [*] --> Open: InitiateSagaAsync or StartOverAsync
    Open --> Final: completion, fail fast or CancelSagaAsync wins the finality claim
    Final --> Final: a follow-up failed, or canceled items not yet quiet (the next watchdog tick finishes it)
    Final --> Closed: continuations requested, outcome signaled, SagaClosedEvent published
    Closed --> [*]
```

Words used precisely on this page:

- **Final.** The run's ending is decided, exactly once, under the run's
  [finality claim](#one-claim-decides-how-a-run-ends). Today the endings are completion
  (`Completed`, `CompletedWithFailures`), fail fast (`Failed`) and [cancel](#canceling-a-run) (`Canceled`).
  From this moment the run [refuses new work](#refusing-new-work).
- **Closed.** Final, every follow-up of the ending done (continuations requested, outcome signaled), and
  the [closing event](#the-closing-event) published under the [closed marker](#the-closed-marker).
  Nothing about the run changes after it.

## One claim decides how a run ends {#one-claim-decides-how-a-run-ends}

{verified: SagaClosingTests.CompletedRun_IsClosedWithTheBooksOnTheClosingEventAsync, SagaClosingTests.CompletionLoser_HolderIsACompletion_FinishesTheFollowUpsAndClosesAsync, SagaClosingTests.CompletionLoser_HolderUnknown_PublishesNothingAsync, SagaClosingTests.OlderInstance_MeetsAClosedEventRow_DoesNotCompleteItSilentlyAsync}

{verified: SagaFinalityTests.CancelAndCompletionRace_ExactlyOneWins_AndALoserPublishesNothingAsync, SagaFinalityTests.OlderReleaseCompleter_LosesToACancelOnTheSameKeyAsync}

The run's **finality claim** is its completion claim, `saga-completed:{sagaName}:{sagaId}`
(`SagaFinalityGuard.ClaimKey`). The ending that wins it is the run's ending; a caller that loses does
nothing for the run except finish the winner's follow-ups when the winner was a completion. A completion
that loses to a cancel publishes nothing: no completion event, no commit.

Each ending takes the claim under a **holder id that names it** (`SagaFinalityGuard.HolderId(sagaName,
sagaId, ending)`, a name-based UUID). The claim store records the holder
([claim holders](../dispatcher/publish-once#claim-holders)), so a caller that loses reads it back and
knows which ending won, without reading any event.

`CompleteSagaAsync` runs in this order:

1. Read the [closed marker](#the-closed-marker). A closed run is never completed again, even after its
   finality claim was pruned on the [claim retention](./completion-orchestration#claim-retention).
2. Publish the completion event under the finality claim, with the holder naming its final status.
3. Lost: read the holder. A completion's holder means the winner may have died before its follow-ups, so
   this caller runs them; any other holder (one an earlier release took, or one it cannot read) means the
   run is not this caller's, and it returns.
4. Run the follow-ups: request the matching continuations, then signal the outcome. Each is claimed on its
   own, so every caller may attempt them and one of each goes out.
5. Close the books, only when every follow-up succeeded.

**Why the existing key.** During a rolling deploy an instance of the previous release still completes
runs under `saga-completed:`. A new key would let it and a newer instance both decide one run. With the
same key, an older instance meeting a run a newer one already finished loses the claim and publishes
nothing, and its outcome signal loses on the retained outcome claim.

## The closed marker {#the-closed-marker}

{verified: SagaClaimPruneStepTests.ClosedClaims_AreNeverPrunedAsync, SagaClaimPruneStepTests.AddWhizbangSagas_RetainsEverySagaPrefixFromTheGeneralPrune_OnceEachAsync, SagaApplyHelperTests.ProjectionRebuiltFromTheClosingEventAlone_EqualsTheLiveClosedRowAsync}

A closed run holds a retained claim, `saga-closed:{sagaName}:{sagaId}` (`SagaClosedGuard.ClaimKey`),
taken together with the closing event through `PublishOnceAsync`: the claim is held if and only if the
closing event was published, and its `claimed_at` is the moment the books closed.

- **Never pruned.** `saga-closed:` is one of the saga framework's owned prefixes: the general expiry prune
  leaves it alone, and the saga claim prune never deletes it. Nothing in the framework releases it. It is
  one small row per run.
- **Mirrored on the projection.** `BaseSagaModel.ClosedAt` is set from the closing event by
  `SagaApplyHelper.TrackClosed`. Recovery reads it first because it already loads the projection; the
  claim is the authority when the projection has not caught up or no projection loader is wired.

Apply the closing event in your saga projection:

```csharp{title="Applying the closing event in a saga projection" category="Sagas" unverified="consumer perspective wiring; the apply itself is verified by SagaApplyHelperTests"}
public ImportSagaModel Apply(ImportSagaModel model, SagaClosedEvent closed) {
  SagaApplyHelper.TrackClosed(model, closed);
  return model;
}
```

## The closing event {#the-closing-event}

{verified: SagaClosingTests.CompletedRun_IsClosedWithTheBooksOnTheClosingEventAsync, SagaClosingTests.ClosingEvent_MoreFailuresThanTheLimit_CarriesTheLimitAndTheRestCountAsync, SagaClosingTests.ClosingEvent_NoItemRepository_CountsTheFailuresItCannotNameAsync, SagaApplyHelperTests.ProjectionRebuiltFromTheClosingEventAlone_EqualsTheLiveClosedRowAsync}

`SagaClosedEvent` (framework type, `[PinnedId]`, on the run's own stream) is the run's books:

| Field | What it records |
|---|---|
| `FinalStatus` | How the run ended |
| `Outcome` | The outcome signaled, or none for a saga that does not signal one |
| `Reason` | Why it ended as it did |
| `InitiatedAt`, `FinalAt`, `ClosedAt` | When it started, when its ending was decided, when its books closed |
| `TotalItems`, `CompletedItems`, `FailedItems`, `NotStartedItems` | The counts it ended with |
| `Failures` | The failed items' identifiers and messages, up to `SagaOptions.ClosingSummaryFailureLimit` (1,000) |
| `FailuresOmitted` | How many failures are not named (beyond the limit, or with no item repository to name them) |

Error details (stack traces) are not carried, which keeps one event's body bounded for a run with mass
failures.

**Why it carries everything of record.** A run's progress can later be reclaimed, truncating its stream
up to the closing event. A rebuild of the run's projection then sees only this event, so `TrackClosed`
reconstructs the closed row from it alone: the same status, counts, outcome and times the live row had.

## Recovery reads closure first {#recovery-reads-closure-first}

{verified: TryRecoverViaWatchdogTickAsyncTests.ClosedRun_ItemProgressReclaimed_TickEndsTheChainWithoutReadingAnItemStreamAsync, TryRecoverViaWatchdogTickAsyncTests.ClosedRun_ProjectionRecordsClosure_TickEndsTheChainWithoutReadingClaimsAsync, StrandedSagaSweepTests.Sweep_ClosedRun_IsNotArmedAndIsReadInTheSameClaimCallAsTheStallClaimAsync, SagaClosingTests.ClosedOnThisInstance_RunStateAndRecoveryReadNothingAsync, SagaClosedRunLateTickTests.ClosedRun_LateWatchdogTick_IsAbsorbedWithoutADeadLetterAsync}

Recovery reads an item's terminal event to repair a projection row a lost update left at `Running`. On a
run whose progress was reclaimed, that event is gone, and recovery would read "not terminal" forever. So
every recovery path checks closure before it reads any progress:

- **The watchdog tick** reads, after its in-memory fast path, the projection's `ClosedAt` and then the
  closed and finality claims in one read. A closed run ends the chain (`AlreadyComplete`): no counts, no
  item rows, no item streams.
- **The stranded-saga sweep** adds each candidate's closed claim to the claim read it already makes for
  abandonment claims, and skips a candidate whose projection records the closure.
- **The in-memory tracker** records closure, so per-item recovery on the instance that closed the run ends
  without a read.

The reconciler and the item terminal reader therefore only ever run for an open run, and an
`ISagaItemTerminalReader` you wrote needs no change.

Closing does not seal the run's stream. A watchdog tick scheduled before the run closed still arrives;
it is absorbed (`AlreadyComplete`, nothing published, nothing thrown), so there is nothing to retry or
dead-letter.

## Repairing a crashed winner {#repairing-a-crashed-winner}

{verified: TryRecoverViaWatchdogTickAsyncTests.FinalUnclosedRun_TickReadsTheHolderAndFinishesThatDecisionAsync, TryRecoverViaWatchdogTickAsyncTests.FinalUnclosedRun_StoreCannotReadHolders_TickLogsAndLeavesItAsync, TryRecoverViaWatchdogTickAsyncTests.CompletedByAnOlderInstance_TickClosesItFromTheProjectionAsync}

A winner that dies between the finality claim and the closing event leaves a final, unclosed run. The
next watchdog tick finishes it:

1. The ending comes from the projection when it recorded a terminal status with its completion, and
   otherwise from the finality claim's holder.
2. That ending's follow-ups run (each under its own claim, so a repeat is harmless), then the books close
   with the counts from the item rows when an item repository is wired, else from the projection.

A run an instance of the previous release completed holds the finality claim under a holder this release
cannot name; its projection's recorded status closes it.

A store that cannot read holders, with no terminal status on the projection either, leaves the run for an
operator: the tick logs a warning naming the run and returns `WatchdogTickOutcome.AwaitingOperator`,
rather than guess between commit and rollback.

## Run state {#run-state}

{verified: SagaClosingTests.GetRunState_IsReadFromTheRunsClaimsInOneCallAsync, SagaClosingTests.ClosedOnThisInstance_RunStateAndRecoveryReadNothingAsync}

`BaseSagaService.GetRunStateAsync(ctx, cancellationToken)` answers where a run stands, from its claims in
one read:

| `SagaRunState` | Held claim |
|---|---|
| `Closed` | `saga-closed:` |
| `Final` | `saga-completed:` (the finality claim), not closed |
| `Stalled` | `saga-abandoned:` (the watchdog's stall claim), not final |
| `Open` | none of them |

Code that calls `SagaItemCompletionReconciler` directly checks for `Open` first.

## Refusing new work {#refusing-new-work}

{verified: SagaRefusalTests.Operation_FinalOrClosedRun_IsRefusedAndPublishesNothingAsync, SagaRefusalTests.SagaRunClosedException_IsACommandRefusalWithTheSagaCodeAsync, SagaRefusalTests.ResetItem_ClosedRun_IsRefusedAsync, SagaRefusalTests.Initiate_ExistingClosedId_IsRefusedAsync, SagaRefusalTests.GateRead_OpenRun_IsCachedForTheTtl_FinalRunForGoodAsync, SagaRefusalTests.Gate_OnTheInstanceThatClosedTheRun_RefusesWithoutAReadAsync, SagaRefusalTests.ItemStart_AfterFinality_IsRefusedWithoutRetryOrDeadLetterAsync, SagaRefusalTests.ItemCompleted_AfterFinality_DropsTheItemsQueuedWorkAsync}

Once a run is final, its saga service refuses every call that would add work to it:

| Call | Refused when the run is |
|---|---|
| `InitiateSagaAsync` (for the same run id) | final or closed |
| `UpdateItemAsync` (`Running` or `Completed`) | final or closed |
| `FailItemAsync` | final or closed |
| `ResetItemAsync` | final or closed |
| `ItemsDispatchedAsync` | final or closed |
| `ReDriveAbandonedSagaAsync` | final or closed |

The refusal is `SagaRunClosedException`, a [`CommandRefusedException`](../receptors/command-refusal.md) with code
`saga-run-closed` that carries `SagaName`, `SagaId` and `IsClosed` (`false` while the run is final but its books
are not closed yet). These calls are normally made inside a receptor: an item handler starting or finishing its
item, an operator command asking for a reset. There a refusal is a business outcome, not a failure:

- the item's command completes with **no retry and no dead letter**;
- what the handler **queued before it reported is dropped**, so a late item's effects never land after the
  compensators ran;
- the sender receives `CommandRefused` with code `saga-run-closed` to branch on.

A local caller gets the exception. An item handler written before this release refuses late work with no change,
because the refusal sits in the calls it already makes.

```csharp{title="An item handler: a late item is refused for you" category="Sagas" unverified="consumer receptor wiring; the refusal itself is verified by SagaRefusalTests and the component SagaRefusalTests"}
public async ValueTask HandleAsync(ImportRow command, CancellationToken cancellationToken) {
  var ctx = new SagaContext(command.SagaId, command.EntityId);
  // Throws SagaRunClosedException (a refusal) when the run was canceled or already finished.
  await _saga.UpdateItemAsync(ctx, command.Row, SagaItemState.Running, null, cancellationToken);
  await _rows.ImportAsync(command, cancellationToken);
  await _saga.UpdateItemAsync(ctx, command.Row, SagaItemState.Completed, null, cancellationToken);
}
```

**The gate read.** Each call asks whether the run is final or closed in one read of its finality and closed
claims. A final or closed answer is remembered for good, since finality never reverts; an open answer is
remembered for `Whizbang:Sagas:RunStateCacheTtl` (default 2 seconds). A run of 10,000 items processed at 1,000
items a second therefore costs each instance about one read every 2 seconds, not one per item, and no write is
added. The instance that decides or closes a run remembers it without a read. The cost of the cache is a window:
an instance may start an item up to the TTL after another instance canceled the run; that item's terminal update
is then refused, the same as for an item already in flight at the cancel.

The memory belongs to a `SagaOptions` instance: every saga service built with the host's registered options (a
hand-written service the container constructs with them) shares one, and a service built without options keeps its
own. It is bounded, and forgets the least recently used run past 10,000 runs, which costs that run one more read.

## Starting over {#starting-over}

{verified: SagaStartOverTests.StartOver_ClosedRun_InitiatesANewRunLinkedToItAsync, SagaStartOverTests.StartOver_OpenRun_IsRefusedAsync, SagaStartOverGeneratorTests.Generator_InitiatedEvent_CarriesPredecessorSagaIdAsync}

A closed run is never revived: its compensators may already have discarded what a later commit would apply. To try
the work again, start a new run:

```csharp{title="Starting a closed run over with its failed items" category="Sagas" unverified="the failed items come from the consumer's projection of the closing event; StartOverAsync itself is verified by SagaStartOverTests"}
var failed = closed.Failures.Select(f => f.ItemIdentifier).ToList();
var next = await _saga.StartOverAsync(ctx, failed, hookNames: null, "retry the rows that failed", cancellationToken);
```

`StartOverAsync(closedRun, itemIdentifiers, hookNames, reason, cancellationToken)`:

- refuses a run that is not closed (open, stalled, or final with its books still to close) with
  `SagaRunOpenException`, code `saga-run-open`, so two runs of the same work never overlap;
- takes a new time-ordered id, keeps the entity (and account), and initiates the items you choose, typically the
  failed items the closing event names;
- sets `ISagaInitiatedEvent.PredecessorSagaId` on the new run's initiation event to the closed run's id, and logs
  the reason beside both ids;
- arms the new run's own watchdog from its own initiation.

The events a `[Saga]` declaration generates carry `PredecessorSagaId`, and the generated service sets it. A
hand-written service whose initiation event should record the link overrides the `BuildInitiatedEvent` overload
that takes `predecessorSagaId`; the default builds the event without it.

## Canceling a run {#canceling-a-run}

{verified: SagaCancelTests.Cancel_SignalsRollbackImmediately_AndClosesOnlyAfterTheQuietPeriodAsync, SagaCancelTests.Cancel_Repeated_IsAlreadyCanceledAsync, SagaCancelTests.Cancel_CommittedRun_IsAlreadyFinalAsync, SagaCancelTests.Cancel_SagaWithoutSignalsOutcome_StillSignalsRollbackAsync, SagaCancelTests.Cancel_DiedAfterDeciding_TickFinishesTheSignalAndCloseAsync, SagaCancelTests.LateItem_AfterCancel_IsCountedAndLoggedAsync, SagaFinalityTests.CancelAndCompletionRace_ExactlyOneWins_AndALoserPublishesNothingAsync}

```csharp{title="Canceling a run" category="Sagas" unverified="caller wiring; CancelSagaAsync itself is verified by SagaCancelTests"}
var result = await _saga.CancelSagaAsync(ctx, "the operator stopped the import", cancellationToken);
switch (result.Status) {
  case SagaCancelStatus.Canceled:         // the run will not commit; it closes once its items are quiet
  case SagaCancelStatus.AlreadyCanceled:  // a cancel won earlier; nothing changed
    break;
  case SagaCancelStatus.AlreadyFinal:     // another ending won first: result.FinalStatus says which
    break;
}
```

`CancelSagaAsync(ctx, reason, cancellationToken)` (the reason is required):

1. **Decides.** Publishes `SagaCanceledEvent { Reason, RequestedAt }` under the
   [finality claim](#one-claim-decides-how-a-run-ends). If another ending won first it returns `AlreadyFinal` with
   that ending (`FinalStatus`, null when its holder cannot be read), or `AlreadyCanceled` when the winner was a
   cancel, and does nothing else. A closed run is never canceled, even after its finality claim was pruned.
2. **Signals.** Publishes `SagaRolledBackEvent { FinalStatus = Canceled, Reason }` under the outcome claim, for
   every saga, whether or not it declared `[SignalsOutcome]`: the caller decided. Your rollback receptors run now.
   Continuations whose trigger names `Canceled` are requested ([continuations](./continuations.md)).
3. **Stops new work.** From step 1 the run [refuses new work](#refusing-new-work), cluster-wide within
   `RunStateCacheTtl`.
4. **Arms a watchdog tick** at now plus `Whizbang:Sagas:CanceledRunQuietPeriod` (default 30 seconds).
5. **Closes** when a tick finds no item activity for the quiet period (the item repository's last activity, or the
   projection's `UpdatedAt` without one): `SagaClosedEvent` with `FinalStatus = Canceled` and `Outcome = Rollback`.
   Items with a terminal row count as recorded; items still `Pending` or `Running` (their terminal update was
   refused) and items with no row count as not started. A tick that finds activity looks again a quiet period
   after it.

**What the caller gets back.** `SagaCancelResult(Status, FinalStatus, IsClosed)`. `Canceled` means the run will not
commit, now; it closes later. A caller that needs to wait for closure waits on `SagaClosedEvent`, never on a delay.

**Idempotent.** The finality claim makes a repeated cancel `AlreadyCanceled`. The rollback signal and the closing
event are each under their own claim, so a cancel whose process died after step 1 is finished by the next watchdog
tick, and a retry is harmless. A failed signal during the cancel is logged at `Error` and does not undo it.

**In-flight items.** An item past its start when the cancel lands either finishes before step 1 (its terminal event
is ordinary history the compensators see) or after it, when its terminal update is refused and its queued work
dropped. A late item is logged at `Warning` and counted on `whizbang.sagas.items_after_final`
([other meters](../../operations/observability/metrics.md#other-meters)). What an item handler did outside its
transaction (a call to an external system) is yours to compensate: make compensators idempotent per item.

**In a projection.** Apply `SagaCanceledEvent` with `SagaApplyHelper.TrackCanceled`, which records
`SagaStatus.Canceled`; `SagaClosedEvent` then records the books as for any ending.

`CancelSagaAsync` replaces `RollbackSagaAsync`, which is obsolete as an error: an explicit rollback that left the run
running and able to complete was the trap ([commit and rollback](./commit-rollback.md#canceling-a-run)).

## Configuration

| Key | Default | Effect |
|---|---|---|
| `Whizbang:Sagas:ClosingSummaryFailureLimit` | `1000` | The most failed items a closing event names; the rest are counted in `FailuresOmitted`. Must be positive. |
| `Whizbang:Sagas:RunStateCacheTtl` | `00:00:02` | How long the refusal gate trusts an answer that a run is open. Zero reads the claims on every call; must not be negative. |
| `Whizbang:Sagas:CanceledRunQuietPeriod` | `00:00:30` | How long a canceled run's items must be still before its books close. Must not be negative. |

## Rolling deploy

This change carries no migration. During a rolling deploy:

- An older instance completes under the same finality key, so it can never decide a run a newer instance
  decided, and the newer instance's tick closes a run the older one completed.
- An older instance does not know `saga-closed:` is retained, but its general prune deletes only claims a
  day past their expiry, and it never takes a closed claim itself.
- An older instance has no `Apply` for `SagaClosedEvent`, so its saga projection does not record
  `ClosedAt` until a newer build rebuilds or applies it; the closed claim, which every newer instance reads,
  is the authority in the meantime.

## Design choices {#design-choices}

- **A final run refuses new work by a command refusal, not a return value or a sealed stream**: a refusal ends a
  late item's command with no retry and no dead letter and drops what it queued, with nothing for the item handler
  to remember; sealing would turn legitimate late writes into dead letters. Locked by
  `SagaRefusalTests.ItemStart_AfterFinality_IsRefusedWithoutRetryOrDeadLetterAsync` (component) and
  `SagaRefusalTests.SagaRunClosedException_IsACommandRefusalWithTheSagaCodeAsync`.
- **The gate remembers a final answer for good and an open one briefly**: one read per run per interval instead of
  one per item. Locked by `SagaRefusalTests.GateRead_OpenRun_IsCachedForTheTtl_FinalRunForGoodAsync`.
- **A closed run is started over, never revived**: its compensators may have discarded what a revived commit would
  apply. Locked by `SagaStartOverTests.StartOver_ClosedRun_InitiatesANewRunLinkedToItAsync` and
  `SagaStartOverTests.StartOver_OpenRun_IsRefusedAsync`.
- **Cancel competes for the finality claim and signals at once**: a separate "canceling" claim checked by completion
  lets both win, and a delayed signal would leave the caller without an answer. Locked by
  `SagaFinalityTests.CancelAndCompletionRace_ExactlyOneWins_AndALoserPublishesNothingAsync` and
  `SagaCancelTests.Cancel_SignalsRollbackImmediately_AndClosesOnlyAfterTheQuietPeriodAsync`.

- **A retained claim is the closed marker, not a new table**: one row per run in
  the claim table every saga already uses, against a second store of the same fact and a driver
  dependency on saga types. Locked by `SagaClaimPruneStepTests.ClosedClaims_AreNeverPrunedAsync` and
  `TryRecoverViaWatchdogTickAsyncTests.ClosedRun_ItemProgressReclaimed_TickEndsTheChainWithoutReadingAnItemStreamAsync`.
- **One claim decides the ending, under the existing completion key**: two
  claims checked one after the other let two endings both win, and a new key would let an older instance
  and a newer one both complete a run. Locked by
  `SagaClosingTests.OlderInstance_MeetsAClosedEventRow_DoesNotCompleteItSilentlyAsync`.
- **The closing event carries everything of record**: after reclaim it is all a
  rebuild sees. Locked by `SagaApplyHelperTests.ProjectionRebuiltFromTheClosingEventAlone_EqualsTheLiveClosedRowAsync`
  and `SagaClosingTests.ClosingEvent_MoreFailuresThanTheLimit_CarriesTheLimitAndTheRestCountAsync`.
- **Closing does not seal the stream**: late ticks and hook events legitimately reach
  it after a run is final; sealing would turn each into a dead letter. Locked by
  `SagaClosedRunLateTickTests.ClosedRun_LateWatchdogTick_IsAbsorbedWithoutADeadLetterAsync`.

## Related

- [Completion orchestration](./completion-orchestration): the watchdog, stalls and claim retention.
- [Commit and rollback](./commit-rollback): the outcome signal a completion's follow-ups send.
- [Continuations](./continuations): the other follow-up.
- [PublishOnceAsync](../dispatcher/publish-once#claim-holders): the claim primitive and its holders.

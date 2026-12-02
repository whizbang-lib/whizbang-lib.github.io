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
  run's progress. Every saga declares how long a run may go without an outcome;
  a run that reaches it is abandoned and rolled back, and a run can be canceled
  from another service.
tags: 'sagas, finality, closing, closed marker, cancel, refusal, start over, recovery, rolling deploy, abandon, deadline, stall'
codeReferences:
  - src/Whizbang.Sagas/SagaClosedEvent.cs
  - src/Whizbang.Sagas/SagaCanceledEvent.cs
  - src/Whizbang.Sagas/SagaAbandonedEvent.cs
  - src/Whizbang.Sagas/SagaAbandonDeadlineEvent.cs
  - src/Whizbang.Sagas/SagaAbandonRegistry.cs
  - src/Whizbang.Sagas/SagaCompletionStalledEvent.cs
  - src/Whizbang.Sagas/CancelSagaCommand.cs
  - src/Whizbang.Sagas/SagaCancelAccepted.cs
  - src/Whizbang.Sagas/Services/SagaCancelRouter.cs
  - src/Whizbang.Sagas/Services/SagaAbandonDeadlineRouter.cs
  - src/Whizbang.Sagas/Services/SagaAbandonDeclarationCheck.cs
  - src/Whizbang.Sagas/Helpers/SagaDeadlineGuard.cs
  - src/Whizbang.Sagas/Helpers/SagaStallGuard.cs
  - src/Whizbang.Sagas.Contracts/SagaAttribute.cs
  - src/Whizbang.Sagas.Generators/SagaGenerator.cs
  - src/Whizbang.Generators.CodeFixes/SagaAbandonAfterCodeFixProvider.cs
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
  - tests/Whizbang.Sagas.Tests/SagaAbandonmentTests.cs
  - tests/Whizbang.Sagas.Component.Tests/SagaAbandonDeclarationTests.cs
  - tests/Whizbang.Sagas.Component.Tests/SagaCancelCommandTests.cs
  - tests/Whizbang.Generators.Tests/Sagas/SagaGeneratorAbandonAfterTests.cs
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
closed run is started over, how a caller cancels a run (in its own service or from another one), and how a run
that never ends is abandoned at the timeframe its saga declares. Read it when you declare a saga, write a saga
projection or an item handler, call the reconciler yourself, cancel a run, or need to know what a run's state is.

## The lifecycle of a run {#lifecycle}

```mermaid{caption="A run's lifecycle: it is open until one ending is decided under the finality claim, final once it is decided (and refusing new work from then on), and closed once every follow-up of that ending is done and the closing event is published. A canceled run closes only once its in-flight items are quiet. A closed run is never reopened; it can be started over as a new run." tests=["SagaClosingTests.CompletedRun_IsClosedWithTheBooksOnTheClosingEventAsync", "SagaClosingTests.CompletedRun_FollowUpFailed_IsFinalButNotClosedAsync", "SagaClosingTests.Completion_ClosedRun_PublishesNothingAsync", "TryRecoverViaWatchdogTickAsyncTests.FinalUnclosedRun_TickReadsTheHolderAndFinishesThatDecisionAsync", "SagaCancelTests.Cancel_SignalsRollbackImmediately_AndClosesOnlyAfterTheQuietPeriodAsync", "SagaRefusalTests.Operation_FinalOrClosedRun_IsRefusedAndPublishesNothingAsync", "SagaStartOverTests.StartOver_ClosedRun_InitiatesANewRunLinkedToItAsync"]}
stateDiagram-v2
    [*] --> Open: InitiateSagaAsync or StartOverAsync
    Open --> Stalled: the watchdog's stall limit
    Stalled --> Open: ReDriveStalledSagaAsync, before the deadline
    Open --> Final: completion, fail fast, CancelSagaAsync or the abandon deadline wins the finality claim
    Stalled --> Final: CancelSagaAsync or the abandon deadline
    Final --> Final: a follow-up failed, or canceled or abandoned items not yet quiet (the next watchdog tick finishes it)
    Final --> Closed: continuations requested, outcome signaled, SagaClosedEvent published
    Closed --> [*]
```

Words used precisely on this page:

- **Final.** The run's ending is decided, exactly once, under the run's
  [finality claim](#one-claim-decides-how-a-run-ends). Today the endings are completion
  (`Completed`, `CompletedWithFailures`), fail fast (`Failed`), [cancel](#canceling-a-run) (`Canceled`) and
  [abandonment](#abandon-timeframe) (`Abandoned`). From this moment the run [refuses new work](#refusing-new-work).
- **Stalled.** The watchdog's stall limit was reached. Not final: the run may be re-driven until its deadline
  ([stalled runs](#stalled-runs)).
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
| `ReDriveStalledSagaAsync` | final or closed |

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

## Canceling from another service {#canceling-from-another-service}

{verified: SagaCancelCommandTests.CancelCommand_AcceptedRun_RespondsAcceptedAsync, SagaCancelCommandTests.CancelCommand_FinalRun_IsRefusedWithSagaRunClosedAsync, SagaCancelCommandTests.CancelCommand_NonOwner_CompletesWithoutRefusingAndLogsAtDebugAsync, SagaCancelCommandTests.CancelCommand_TwoHostsWithDifferentSagas_ExactlyOneAnswersAndNoneRefusesAsync, SagaCancelCommandTests.CancelCommand_HandWrittenSaga_RoutesThroughTheParticipantAsync, SagaCancelCommandTests.CancelCommand_GeneratedSaga_IsLeftToItsOwnReceptorAsync, SagaGeneratorTests.Generator_EmitsTheCancelHandlerFilteredBySagaNameAsync}

A run belongs to the service that registers its saga: its claims, outbox and projection live in that service's store.
Another service cancels it by sending `CancelSagaCommand`, routed like any command:

```csharp{title="Canceling a run another service owns" category="Sagas" unverified="caller wiring; the command's handling is verified by SagaCancelCommandTests"}
await _dispatcher.SendAsync(new CancelSagaCommand("BulkOrderImport", sagaId, entityId, "the customer withdrew the order"));
```

The owning service receives it at the pre-inbox stage: a `[Saga]` through its generated `SagaCancelHandler` (filtered
by saga name), a saga service registered with `AddSagaService` through the framework's `SagaCancelRouter`, which hands
it to the participant of that name (`ISagaWatchdogParticipant.CancelAsync`). Either cancels the run exactly as
[`CancelSagaAsync`](#canceling-a-run) does.

**Every saga host receives the command, and only the owner answers.** Command routing is by message type, so the one
`CancelSagaCommand` type reaches every service that hosts any saga. A host that does not own the named saga drops the
command: it completes there with no refusal, no retry and no dead letter, and a Debug line names the saga. The sender
therefore gets exactly one answer, from the owner. A cancel naming a saga that no host owns gets **no answer at all**,
so a sender that waits for one sets a timeout. Routing the command to its owner alone is tracked as
[#2740](https://github.com/whizbang-lib/whizbang/issues/2740).

The owner answers:

| The run | The sender receives |
|---|---|
| Canceled by this command, or by an earlier cancel | `SagaCancelAccepted` (`Status` `Canceled` or `AlreadyCanceled`, and `IsClosed`), an ephemeral answer on a stream of its own |
| Committed, failed, completed or abandoned first | `CommandRefused` with code [`saga-run-closed`](../../operations/diagnostics/error-reference.md#saga-run-closed) |

A refusal completes the command with no retry and no dead letter. The run's end arrives as the ordinary
`SagaRolledBackEvent` and `SagaClosedEvent`. The owning service subscribes to the command with nothing from you:
registering a saga declares it as a [runtime command subscription](../dispatcher/routing.md#runtime-command-subscriptions).
The framework never reaches into another service's store; item handlers in another service keep reporting through the
owning service, where the [refusal gate](#refusing-new-work) applies.

## Abandon timeframe {#abandon-timeframe}

{verified: SagaAbandonmentTests.Deadline_RunWithNoOutcome_IsAbandonedRolledBackAndClosedAsync, SagaAbandonmentTests.Deadline_RunAlreadyFinal_DoesNothingAsync, SagaAbandonmentTests.Deadline_ArmedOnceAcrossRedeliveredInitiationAsync, SagaAbandonmentTests.Deadline_RunOpenAtDeploy_IsArmedByTheFirstTickAsync, SagaAbandonmentTests.Abandonment_SagaWithoutSignalsOutcome_StillSignalsRollbackAsync, SagaAbandonmentTests.ConfiguredAbandonAfter_OverridesTheDeclarationAsync, SagaFinalityTests.AbandonmentAndCompletionRace_ExactlyOneWins_AndALoserPublishesNothingAsync}

Every saga declares how long a run may go without an outcome before it is abandoned. How long that is belongs to the
domain (an import of a million rows and a two-step approval have nothing in common), so there is no default:

```csharp{title="Declaring the abandon timeframe" category="Sagas" tests=["SagaGeneratorAbandonAfterTests.Generator_AbandonAfter_IsRegisteredByTheModuleInitializerAsync"]}
[Saga("ImportCatalog", AbandonAfter = "2.00:00:00")]
public partial class ImportCatalogSaga;

[Saga<AuditedEvent>("ApproveOrder", AbandonAfter = "00:30:00")]
public partial class ApproveOrderSaga;
```

`AbandonAfter` is a duration in the invariant `TimeSpan` form, `d.hh:mm:ss`. The saga generator parses it when the
project builds and registers it from a module initializer, so nothing is parsed at run time and nothing is registered
by the host; `GenerateService = false` does not exempt a saga. A saga without it, or with a value that is not a positive
duration, fails the build with [WHIZ038](../../operations/diagnostics/whiz038.md), whose code fix inserts
`AbandonAfter = "d.hh:mm:ss"`: the placeholder is not a duration, so the build stays red until you write a real one.

A saga service written by hand declares it where it registers, and the host refuses to start, naming the saga, when a
registered saga service has none:

```csharp{title="A hand-written saga service's timeframe" category="Sagas" tests=["SagaAbandonDeclarationTests.AddSagaService_ParticipantWithoutAbandonAfter_FailsHostStartAsync"]}
services.AddSagaService<ImportSagaService>("Import", abandonAfter: TimeSpan.FromDays(1));
```

**Size it from measured run durations**: the longest time a run may legitimately take before it should be rolled back.
A timeframe too short rolls back runs that would have finished; `whizbang.sagas.runs_abandoned` (tagged `saga_name`)
and the `AbandonAfter` the closing event records make a bad value visible.
`Whizbang:Sagas:Types:<SagaName>:AbandonAfter` overrides it per environment (a test environment may want minutes); it
never replaces the declaration.

**How a run is abandoned.** `InitiateSagaAsync` arms the run's deadline once, under the claim
`saga-deadline:{sagaName}:{sagaId}`: a `SagaAbandonDeadlineEvent` scheduled for the initiation plus the timeframe. The
outbox's `scheduled_for` is the timer; nothing scans. The deadline is fixed from the initiation: a re-drive does not
move it. When it arrives on a run that is still not final, the run is abandoned the way a cancel ends a run, with the
framework as the caller:

1. `SagaAbandonedEvent { AbandonAfter, InitiatedAt, AbandonedAt }` is published under the
   [finality claim](#one-claim-decides-how-a-run-ends). A completion or a cancel that won first keeps the run, and the
   deadline does nothing.
2. `SagaRolledBackEvent { FinalStatus = Abandoned }` is signaled for every saga, whether or not it declared
   `[SignalsOutcome]`. Continuations start only when their trigger names `Abandoned` ([continuations](./continuations.md#triggers)).
3. The run [refuses new work](#refusing-new-work), and closes as `Abandoned` once its items have been quiet for
   `CanceledRunQuietPeriod`.

Apply `SagaAbandonedEvent` in the saga projection with `SagaApplyHelper.TrackAbandoned(saga, abandoned)`. A receptor
that should react to a run ending at its deadline handles `SagaAbandonedEvent`.

**Runs open before this release** have no deadline. The first watchdog tick that finds one still open arms it, from the
initiation its projection records (from the arming time when it records none); the stranded-saga sweep arms it for a
run the stall limit already parked. A run already past its timeframe is then abandoned and rolled back shortly after
the deploy, which is the first effect of this release you will see: choose `AbandonAfter` from real run durations.

## Stalled runs {#stalled-runs}

{verified: TryRecoverViaWatchdogTickAsyncTests.StallLimit_RunIsStalledNotFinalAsync, StrandedSagaSweepTests.ReDrive_StalledRunBeforeItsDeadline_IsAllowedAsync, StrandedSagaSweepTests.ReDrive_AbandonedRun_IsRefusedAsync, StrandedSagaSweepTests.ReDrive_DoesNotMoveTheDeadlineAsync, SagaAbandonmentTests.StalledEvent_StoredUnderTheFormerName_StillLoadsAsync}

The watchdog's stall limit (nothing moved across `MaxConsecutiveStalls` checks and stranded items could not be
resolved) no longer abandons a run. It **stalls** it: the run becomes `SagaStatus.Stalled`, `SagaCompletionStalledEvent`
is published once under the stall claim, the sweep leaves it alone, and nothing is rolled back. A stalled run is not
final: an operator may re-drive it with `ReDriveStalledSagaAsync` any number of times before its deadline, and the
deadline abandons it if it is still not finished. A run that needs longer is started over, or its saga declares a longer
`AbandonAfter`.

The stall used to be called abandonment. `SagaCompletionAbandonedEvent` is now `SagaCompletionStalledEvent` (rows and
messages under the former name still load), `ReDriveAbandonedSagaAsync` is `ReDriveStalledSagaAsync`,
`SagaApplyHelper.TrackAbandoned(saga, timestamp)` is `TrackStalled`, and `WatchdogTickOutcome.Abandoned` is `Stalled`.
The stall claim keeps its key, `saga-abandoned:{sagaName}:{sagaId}`, so an older instance reads it. A run an earlier
release parked as `Abandoned` is treated as stalled until its deadline.

## Configuration

| Key | Default | Effect |
|---|---|---|
| `Whizbang:Sagas:Types:<SagaName>:AbandonAfter` | the saga's declaration | Overrides the saga's declared abandon timeframe in this environment. Must be greater than zero; a host whose value is not fails at start, naming the key. |
| `Whizbang:Sagas:ClosingSummaryFailureLimit` | `1000` | The most failed items a closing event names; the rest are counted in `FailuresOmitted`. Must be positive. |
| `Whizbang:Sagas:RunStateCacheTtl` | `00:00:02` | How long the refusal gate trusts an answer that a run is open. Zero reads the claims on every call; must not be negative. |
| `Whizbang:Sagas:CanceledRunQuietPeriod` | `00:00:30` | How long a canceled run's items must be still before its books close. Must not be negative. |

## Rolling deploy

This change carries no migration. During a rolling deploy:

- An older instance completes under the same finality key, so it can never decide a run a newer instance
  decided, and the newer instance's tick closes a run the older one completed.
- An older instance does not know `saga-closed:` is retained, but its general prune deletes only claims a
  day past their expiry, and it never takes a closed claim itself.
- An older instance does not know the abandon deadline and has no receiver for it, and its stall limit still rolls
  back a run it stalls. The abandon timeframe and the cross-service cancel carry no migration, so a rolling deploy runs
  both builds until the older instances are gone.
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
- **Every saga declares its abandon timeframe; there is no default**: how long a run may take belongs to the domain,
  and a framework default would either end long runs that were legitimate or never end stuck ones. Locked by
  `SagaGeneratorAbandonAfterTests.Generator_SagaWithoutAbandonAfter_ReportsTheErrorAsync` and
  `SagaGeneratorAbandonAfterTests.CodeFix_InsertsThePlaceholder_AndTheBuildStaysRedUntilItIsSetAsync`.
- **Abandonment is final and rolls back; the stall limit only stalls**: a run that reached its deadline left effects
  nothing will finish, and the stall limit (about an hour by default) would end long runs the saga declared as
  legitimate. Locked by `SagaAbandonmentTests.Deadline_RunWithNoOutcome_IsAbandonedRolledBackAndClosedAsync` and
  `TryRecoverViaWatchdogTickAsyncTests.StallLimit_RunIsStalledNotFinalAsync`.
- **The abandon deadline is a scheduled framework event, not a command**: it is scheduled and received by the run's own
  service, so it takes the route the watchdog tick already proves (a runtime event subscription, the pre-inbox router
  for a hand-written saga, a generated receptor for a `[Saga]`), with no command routing to another service involved.
  It is a type of its own rather than a flavor of the tick, because the stranded-saga sweep counts any pending tick as a
  wake still coming, and a deadline days away would stop it from re-arming a stranded run. Locked by
  `SagaAbandonmentTests.Deadline_ArmedOnceAcrossRedeliveredInitiationAsync` and
  `SagaWatchdogTickRoutingTests.DeadlineRouter_DeliversADeadlineToTheSagaThatArmedItAsync`.
- **The deadline is fixed from the initiation, not sliding**: a run that trickles one item a day would never end.
  Locked by `StrandedSagaSweepTests.ReDrive_DoesNotMoveTheDeadlineAsync`.
- **Cross-service cancel is a command, answered or refused**: the owning service holds the run's claims, so the
  framework never reaches into another service's store. Locked by
  `SagaCancelCommandTests.CancelCommand_FinalRun_IsRefusedWithSagaRunClosedAsync`.
- **A host that does not own the saga drops the cancel rather than refusing it**: every saga host receives the command
  until owner-only routing ([#2740](https://github.com/whizbang-lib/whizbang/issues/2740)), so a refusal from each
  non-owner would answer the sender once per host. Locked by
  `SagaCancelCommandTests.CancelCommand_TwoHostsWithDifferentSagas_ExactlyOneAnswersAndNoneRefusesAsync`.
- **Closing does not seal the stream**: late ticks and hook events legitimately reach
  it after a run is final; sealing would turn each into a dead letter. Locked by
  `SagaClosedRunLateTickTests.ClosedRun_LateWatchdogTick_IsAbsorbedWithoutADeadLetterAsync`.

## Related

- [Completion orchestration](./completion-orchestration): the watchdog, stalls and claim retention.
- [Commit and rollback](./commit-rollback): the outcome signal a completion's follow-ups send.
- [Continuations](./continuations): the other follow-up.
- [PublishOnceAsync](../dispatcher/publish-once#claim-holders): the claim primitive and its holders.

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
  from another service. A closed run's progress is reclaimed only once its
  bookkeeping proves it closed for the grace, checked in the statement that
  deletes.
tags: 'sagas, archived run, run stream, finality, closing, closed marker, cancel, refusal, start over, recovery, rolling deploy, abandon, deadline, stall, reclaim, grace, progress disposition, backfill, design choices'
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
  - src/Whizbang.Generators/Analyzers/SagaProjectionClosingAnalyzer.cs
  - samples/SagaClosingTheBooks/SagaClosingTheBooks.Sample/Projections/ImportCatalogRunProjection.cs
  - src/Whizbang.Core/Dispatch/IClaimedEmissionStore.cs
  - src/Whizbang.Data.Dapper.Postgres/DapperClaimedEmissionStore.cs
  - src/Whizbang.Sagas/SagaReclaimDueEvent.cs
  - src/Whizbang.Sagas/Helpers/SagaReclaimGuard.cs
  - src/Whizbang.Sagas/Services/ISagaWakeLookup.cs
  - src/Whizbang.Sagas/Services/StrandedSagaSweepStep.cs
  - src/Whizbang.Sagas/SagaReclaimOutcome.cs
  - src/Whizbang.Sagas/SagaProgressRegistry.cs
  - src/Whizbang.Sagas.Contracts/SagaProgressDisposition.cs
  - src/Whizbang.Sagas/Services/BaseSagaService.Reclaim.cs
  - src/Whizbang.Sagas/Services/SagaReclaimRouter.cs
  - src/Whizbang.Core/Messaging/IClosedRunReclaimer.cs
  - src/Whizbang.Data.Postgres/PostgresClosedRunReclaimer.cs
  - src/Whizbang.Data.Postgres/Migrations/890_AClosedSagaRunIsReclaimedOnlyWhenItsBooksSaySo.sql
  - src/Whizbang.Data.Postgres/Migrations/904_EveryClosedSagaRunIsFoundFromItsClosedClaim.sql
  - src/Whizbang.Data.Postgres/Migrations/1333_AClosedRunWhoseTriggerDeadLetteredIsArmedAgain.sql
  - src/Whizbang.Data.Postgres/Migrations/1334_AnOperatorSettlesAHeldCohort.sql
  - src/Whizbang.Hosting.AspNet/DeadLetterOperatorEndpoints.cs
  - src/Whizbang.Sagas/Services/ClosedRunScanCursor.cs
  - src/Whizbang.Sagas/SagaRunStreams.cs
  - src/Whizbang.Sagas/Generated/SagasJsonContextInitializer.cs
  - src/Whizbang.Sagas/.whizbang/pinned-type-ledger.json
testReferences:
  - tests/Whizbang.Generators.Tests/Sagas/SagaProjectionClosingAnalyzerTests.cs
  - tests/Whizbang.Generators.Tests/Sagas/SagaGeneratorItemEventsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SagaBackfillRecipeTests.cs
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
  - tests/Whizbang.Sagas.Tests/Services/StrandedSagaSweepStepTests.cs
  - tests/Whizbang.Sagas.Tests/Services/SagaClaimPruneStepTests.cs
  - tests/Whizbang.Sagas.Tests/Services/ClosedRunReclaimSweepTests.cs
  - tests/Whizbang.Sagas.Component.Tests/Services/SagaClosedRunLateTickTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Dispatch/ClaimedEmissionStoreTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperClaimedEmissionStoreTests.cs
  - tests/Whizbang.Sagas.Tests/SagaReclaimTests.cs
  - tests/Whizbang.Sagas.Tests/Generators/SagaReclaimGeneratorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Sagas/ClosedRunReclaimTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Sagas/ClosedRunReclaimScenarios.cs
  - tests/Whizbang.Sagas.Tests/DispatcherSagaEventEmitterTests.cs
  - tests/Whizbang.Sagas.Tests/SagaBackgroundTriggerSecurityTests.cs
  - tests/Whizbang.Hosting.AspNet.Component.Tests/DeadLetterOperatorEndpointsTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperClosedRunReclaimTests.cs
  - tests/Whizbang.Sagas.Tests/Generators/SagaRunStreamGeneratorTests.cs
  - tests/Whizbang.Sagas.Tests/Generated/SagasMessageTypeCatalogTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperArchivedRunStreamTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/RunStreamDeclarationsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedRunStreamSqlTests.cs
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

`SagaClosedEvent`, like every message the saga framework publishes, is in the message-type catalog of any service that
runs sagas (#2766), so the receive path derives its flags and the audit resolves its type. The catalog is generated
when `Whizbang.Sagas` is built ([#3248](https://github.com/whizbang-lib/whizbang/issues/3248)), so a message added to the
package is in it with no list to update; `SagasMessageTypeCatalogTests` fails when one is not.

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

A re-drive is safe from anywhere, a background job included. The tick it arms is a self-addressed event, and published
with no ambient context it is published as the system for all tenants (#3162), so a receiver whose message security
refuses anonymous messages accepts it. Before, a re-drive from a job with no context of its own stored its tick with no
scope, and a strict receiver refused and dead-lettered it.
{verified: SagaBackgroundTriggerSecurityTests.ReDriveStalledSaga_FromABackgroundJob_ArmsATickAStrictReceiverAcceptsAsync}

The stall used to be called abandonment. `SagaCompletionAbandonedEvent` is now `SagaCompletionStalledEvent` (rows and
messages under the former name still load), `ReDriveAbandonedSagaAsync` is `ReDriveStalledSagaAsync`,
`SagaApplyHelper.TrackAbandoned(saga, timestamp)` is `TrackStalled`, and `WatchdogTickOutcome.Abandoned` is `Stalled`.
The stall claim keeps its key, `saga-abandoned:{sagaName}:{sagaId}`, so an older instance reads it. A run an earlier
release parked as `Abandoned` is treated as stalled until its deadline.

## Archived runs {#archived-runs}

{verified: SagaRunStreamGeneratorTests.GeneratedSagas_AreRegisteredAsRunStreams_KeyedAsTheLedgerRecordsTheirStreamTypeAsync, SagaRunStreamGeneratorTests.TheRegisteredPrefix_FollowedByTheRunsStreamId_IsTheRunsClosedClaimAsync, DapperArchivedRunStreamTests.ACompletionPublishedToAnArchivedRunStream_IsStoredInItAfterTheRestoreAndRedrive_WithNothingConfiguredAsync, HandWrittenSagaRunStreamTests.AddSagaService_RegistersTheRunStreamOfTheServicesInitiatedEvent_WithTheSagasClosedClaimAsync, HandWrittenSagaRunStreamTests.TheHostsLifecycleOptions_ResolvedAfterAddSagaService_MakeEverySharedRunStreamARunStreamAsync, DapperArchivedRunStreamTests.AHandWrittenSagaRegisteredWithAddSagaService_RecoversItsRefusedWriteAfterTheUpgrade_WithNothingConfiguredAsync}

Every saga registers its run stream (the stream its initiated event opens) as a
[run stream](../events/archive-store#run-streams), with nothing configured: a `[Saga]` from a module initializer the
saga generator emits, and a hand-written saga when it is registered with
[`AddSagaService`](./whizbang-sagas#registering-a-saga) (#2772).

- **A run's own events always land.** If a run stream was archived (by an end-of-life policy on the initiated event's
  type, an operator, or a closed run's progress disposition), the completion, closing or abandonment published to it
  waits for the stream's restore (`AppendToArchived` `AutoRestore`) and is redriven into it by the dead-letter recovery
  worker. Before, it was dead-lettered with `StreamArchived` and held for review while its once-only claim stayed taken,
  so the run could never complete. An explicit `Whizbang:StreamLifecycle:Types:<InitiatedEventType>:AppendToArchived`
  still wins.
- **An open run is not archived for being quiet.** An end-of-life policy on the run stream type (configured, or a
  `[StreamEndOfLife]` the initiated event inherits from the saga's event base) picks a run for `IdleTtl`, `MaxAge` or
  `TenantByteCap` only once its [closed marker](#the-closed-marker) exists, or its own events show that it
  [ended before closed claims](#runs-that-ended-before-closed-claims) were taken. A quiet open run is resolved by the
  [watchdog](#stalled-runs) and the [abandon deadline](#abandon-timeframe).
- **Runs stuck before the upgrade recover on their own.** Their held `StreamArchived` dead letters are moved onto the
  restore path by the archive restore step, the stream is restored, and the dead letters are redriven, in every
  environment, with no operator step. This holds for hand-written sagas from the version that registers their run
  streams (#2772): the first start after the upgrade syncs the run stream type's `AutoRestore`, and the next
  maintenance cycles move the held writes.

The run stream type is the CLR name, without its assembly, of the event that opened the run, for example
`MyApp.Orders.CheckoutSaga+InitiatedEvent`. Sagas that share one initiated event (several hand-written services on a
common `SagaInitiatedEvent` class, say) share its stream type; each keeps its own closed claim, and a run is closed
once its own saga's claim exists. A saga on a type derived from the shared one opens streams of the derived type,
which the ledger records apart.

### Runs that ended before closed claims {#runs-that-ended-before-closed-claims}

{verified: SagaRunStreamGeneratorTests.GeneratedSagas_RegisterTheEventsThatEndARun_AndThoseThatOpenItAgainAsync, EndedRunWithoutClaimSqlTests.ARunWhoseStreamShowsItEnded_WithNoClosedClaim_IsArchivedOncePastItsIdleTime_AndNotBeforeAsync}

A run that finished before the framework took closed claims has none, and nothing takes one for it afterwards. Its own stream
answers instead: once its newest deciding event ends the run and it has been quiet for `Whizbang:StreamLifecycle:EndedRunGrace`
(7 days by default), its policy may end it like any closed run. The full rule is under
[a run that ended before closed claims](../events/archive-store#a-run-that-ended-before-closed-claims).

A generated saga registers its events by itself, as does one added with `AddSagaService`. A service that implements
`ISagaRunStreamOwner` itself calls `SagaRunStreams.Register<TInitiated, TCompleted, TReset>(sagaName)`; with the one-type form
its completed runs are not found.

A run stored with another event first, so recorded under that event's type, is recognized by what it holds and
[never ended as something else](../events/stream-end-of-life#runs-typed-as-something-else).

## Reclaiming progress {#reclaiming-progress}

{verified: ClosedRunReclaimTests.Reclaim_RunNotFinalized_IsNeverCleanedAsync, ClosedRunReclaimTests.Reclaim_FinalButNotClosed_IsNeverCleanedAsync, ClosedRunReclaimTests.Reclaim_ClosedInsideTheGrace_IsNeverCleanedAsync, ClosedRunReclaimTests.Reclaim_GraceMeasuredOnTheDatabaseClock_NotTheHostsAsync, ClosedRunReclaimTests.Reclaim_ClaimRowLockedByTheCheck_CannotBeRemovedBeforeTheDeleteCommitsAsync, ClosedRunReclaimTests.Reclaim_PerItemStreams_PurgesEveryItemStreamAndKeepsTheClosingEventAsync, ClosedRunReclaimTests.Reclaim_GeneratedSaga_TruncatesTheSagaStreamToTheClosingEventAsync, SagaReclaimTests.Close_SchedulesTheReclaimForTheEndOfTheGraceAsync, SagaReclaimTests.Reclaim_EarlyCommand_IsNotEligibleAndRescheduledAsync}

A run's progress (its item events and the lifecycle events before its closing event) is what recovery reads while the
run is open. Once the books are closed nothing reads it again: every recovery path reads the
[closed marker](#the-closed-marker) first. So, after a grace, it is reclaimed, by default with no action from you.

### Bookkeeping is the gate {#bookkeeping-is-the-gate}

A run's progress is removed only when its bookkeeping proves two things: the run's closed claim
(`saga-closed:{sagaName}:{sagaId}`) exists, and it was taken at least the grace ago, measured on the **database** clock.
A run that is open, final but not yet closed, or closed inside the grace is never touched, whatever asked for the
cleanup.

The check is not made by the application before it deletes. One database function, `wh_reclaim_closed_saga_run`
(migration 890), called as one statement in a transaction of its own, first locks the closed claim's row
(`FOR SHARE`) and returns `not_eligible` with nothing changed unless it qualifies. Only then does it remove the progress,
in the same transaction, so the claim it verified cannot be released or pruned before the removal commits. Every guard
of the [stream purge](../../operations/infrastructure/purging-streams.md) and the
[prefix truncate](../events/event-streams.md#truncating-a-stream-prefix) still applies: unprocessed perspective work
(`blocked`), an active destruction hold (`held`), a cursor that still owes the boundary event (`cursor_behind`), the
integrity seal (`awaiting_seal`), and `debug_mode`, which keeps everything (`debug_skipped`). A refusal changes nothing.

An item stream restored for appends waiting on it is not purged before they replay: while its restore request is open,
or one of those appends is due or being replayed, the reclaim returns `awaiting_replay`
(`ClosedRunReclaimStatus.AwaitingReplay`, a deferral, so `IsDeferred` is true) with nothing removed, and the run
stream's prefix waits the same way inside the truncate. Once the appends have landed, the next attempt reclaims the run
as any other (#2802, [a restored stream waits for its replay](../events/archive-store.md#a-restored-stream-waits-for-its-replay)).
{verified: ClosedRunReclaimTests.Reclaim_AnItemStreamWaitingForItsReplay_DefersAsync, ClosedRunReclaimTests.Result_OnlyTheGuardsOfTheRemovalAndAnUnknownStatusAreDeferralsAsync}

### When it is attempted {#when-reclaim-is-attempted}

When the books close, the same flush publishes a `SagaReclaimDueEvent` scheduled for the close plus the grace
(`ClosedRunReclaimGrace`, seven days by default, or the saga's own `Types:<SagaName>:ReclaimGrace`). The outbox's
`scheduled_for` is the timer; nothing scans. A generated receptor delivers it to a `[Saga]`'s service and the framework's
router to a saga service written by hand, as for the [abandon deadline](#abandon-timeframe).

### A run whose trigger was never armed {#reclaim-trigger-armed-once}

{verified: SagaReclaimTests.Close_ArmsTheReclaimUnderTheRunsReclaimClaimAsync, StrandedSagaSweepTests.Sweep_ClosedRunWithNoReclaimTrigger_IsGivenExactlyOneAsync, StrandedSagaSweepTests.Sweep_ClosedRunThatAlreadyHasItsTrigger_IsUntouchedAsync, StrandedSagaSweepTests.Sweep_AnotherInstanceArmsTheReclaimFirst_ThisOnePublishesNoneAsync, StrandedSagaSweepTests.Sweep_ClosedRunOfASagaThatKeepsItsProgress_IsGivenNoneAsync, StrandedSagaSweepTests.Sweep_ReclaimLookupCannotTell_ArmsNoReclaimAsync, StrandedSagaSweepTests.Sweep_ArmingAClosedRunsReclaimFails_IsLoggedAndTheOthersAreSweptAsync, StrandedSagaSweepStepTests.Step_AsksTheCoordinatorForPendingReclaimTriggersAsync, SagaClaimPruneStepTests.ReclaimClaims_AreNeverPrunedAsync, ClosedRunReclaimSweepTests.Sweep_DeclaredSagaRunClosedWithNoTrigger_IsGivenExactlyOneAsync, ClosedRunReclaimSweepTests.Sweep_HandWrittenServiceListingOnlyOpenRuns_ItsClosedRunIsStillGivenItsTriggerAsync, ClosedRunReclaimSweepTests.Sweep_ReadsOneWindowPerPass_AndResumesWhereTheLastEndedAsync, ClosedRunReclaimSweepTests.Sweep_ScanCannotTell_OrNoSagaOptions_ArmsNoneAsync}

The trigger is armed once per run, under the run's reclaim claim, `saga-reclaim:{sagaName}:{sagaId}`
(`SagaReclaimGuard.ClaimKey`), the same arm-once claim the [abandon deadline](#abandon-timeframe) uses. The instance that
closes the books takes it. Two kinds of closed run have no trigger, and would otherwise never be reclaimed: one closed
before reclaiming existed, and one whose trigger failed to publish outside a transactional flush (the failed publish
gives the claim back).

The [stranded-saga sweep](./completion-orchestration#stranded-sagas) gives each of them one. For every closed run a
saga service's sweep is given (its projection records the closure, or its closed claim is held), it reads the run's
reclaim claim in the claim call it already makes, and for a run holding none asks the work coordinator, in one lookup,
whether a `SagaReclaimDueEvent` is still waiting in the outbox or an inbox. A run with neither is given its trigger, in
its tenant (a run with no tenant as the system for all tenants, so the trigger always carries a context its receiver
accepts, #3162), scheduled for the close the projection records plus the grace, or for the grace from now when only the
claim shows the run closed (the reclaim measures the grace from the closed claim either way). The claim keeps a second
sweep, or another instance, from arming another. A run that already has its trigger is left alone, a saga whose
disposition is `Keep` is given none and reads no reclaim claim, and a lookup that cannot tell (no work coordinator, or an
`ISagaWakeLookup` that does not answer `WithPendingReclaimAsync`) arms none, the side on which nothing is armed twice.

{verified: SagaBackgroundTriggerSecurityTests.Sweep_ClosedRunWithNoTenant_ItsTriggerIsAcceptedByAStrictReceiver_AndTheRunIsReclaimedAsync}

The reclaim claim is kept for good, like the closed marker
([why](#design-reclaim-claim-kept-for-good)).

The sweep also reads the claim table directly, one window of 500 retained `saga-closed:` claims per maintenance pass,
resuming where the last pass ended, so every saga is reached: a `[Saga]`-declared one, and a hand-written service whose
listing returns only open runs. Each run with no `saga-reclaim:` claim and no trigger still waiting is given its trigger
once, in its closing event's tenant, for the close plus the saga's grace. A saga this host does not declare is left for a
host that does. The scan is the read-only `wh_scan_closed_saga_runs`, over an index holding only closed claims.
A custom `IClosedRunReclaimer` or `ISagaEventEmitter` takes part through `ScanClosedRunsAsync`, which returns a
`ClosedRunScan` of `UnarmedClosedRun`s and where the next window starts; its default cannot tell and returns `null`, and
the sweep then arms nothing from the claims.

The trigger says when to try, never whether. One that arrives early (the host's clock ran ahead of the database's), twice,
or for a run that is not closed removes nothing. An early one is published again for the moment the database says the
grace ends; one a guard deferred, after the maintenance worker's `DestructionRetryBackoffSeconds`. A run with no closed
claim, or whose stream holds no closing event, is logged and left alone. A repeated delivery after a successful one
removes nothing more: an item stream already purged is not purged again and a truncated prefix has nothing left.

#### The run's tenant, also for an archived run {#reclaim-trigger-tenant-of-an-archived-run}

{verified: ClosedRunReclaimTests.Scan_ARunWhoseStreamIsArchived_IsNamedWithItsStreamsTenantAsync, DapperClosedRunReclaimTests.Scan_ARunWhoseStreamIsArchived_IsNamedWithItsStreamsTenantAsync, DispatcherSagaEventEmitterTests.ScheduledPublishOnce_WithNoContext_IsPublishedAsTheSystemForAllTenantsAsync, DispatcherSagaEventEmitterTests.ScheduledPublish_WithNoContext_IsPublishedAsTheSystemForAllTenantsAsync, DispatcherSagaEventEmitterTests.ScheduledPublishOnce_InTheCallersContext_IsPublishedInItAsync, StrandedSagaSweepTests.Sweep_SagaWithNoTenant_IsReadAsTheSystemForAllTenantsAsync}

The sweep publishes a closed run's trigger in the tenant of the run's closing event. A run whose stream was archived
whole has no closing event in the hot store, so the scan reads the tenant the stream ledger keeps for the stream (the
tenant of its first event; #2864, migration 972). The trigger's append to the archived stream is then refused and waits
for the stream's restore ([`AppendToArchived` `AutoRestore`](../events/archive-store#restore-requests)), and the trigger
recovered after the restore carries the same scope into its receptor.

**No context at all.** A saga trigger published with no ambient context is published as the system for all tenants,
the context the saga framework's once-only publish already uses for no tenant. That holds for a scheduled trigger (a
reclaim, a deadline, a deferred reclaim, #2864) and, since #3162, for every self-addressed saga event however it is
published: immediately, once, or once with a holder ([self-addressed events](../messaging/directed-messages#self-addressed-events)).
The stranded-saga sweep also works a run with no tenant as the system for all tenants, so what it arms for such a run
carries that scope. Under a strict security policy a message with no scope
fails every lifecycle stage of the flush that stores it (`SecurityContextRequiredException`) and the receptor it fires
later. The trigger's scope travels in its outbox row and, if its append is refused, in its dead letter's envelope, so the
trigger recovered after a restore reaches its receptor with it.

Why a refused append logged security errors before this change: the distribute stages run for every message a flush
stores, before and after the store, whatever the store then does with it, and under a strict policy each stage
establishes the message's security context before it looks for receptors. The refusal (an archived stream) was not the
cause: the trigger had no scope because its run's tenant could not be read while the stream was archived. See
[lifecycle stage failed for a message](../../operations/diagnostics/error-reference#distribute-message-failed).

| Choice | Reason | Verified |
|---|---|---|
| A run with no tenant is worked, reads included, as the system for all tenants (#3162). | Before #3162 only the scheduled emission was given a context and the sweep's reads kept the caller's, which on a maintenance worker is none: an immediate trigger armed inside that work was stored with no scope and dead-lettered by a strict receiver. One context for the whole of the run's work is what a run with no tenant needs to be read, stored and delivered. | {verified: StrandedSagaSweepTests.Sweep_SagaWithNoTenant_IsReadAsTheSystemForAllTenantsAsync, DispatcherSagaEventEmitterTests.RunInTenantAsync_NoTenant_RunsTheWorkAsTheSystemForAllTenantsAsync, SagaBackgroundTriggerSecurityTests.Sweep_ClosedRunWithNoTenant_ItsTriggerIsAcceptedByAStrictReceiver_AndTheRunIsReclaimedAsync} |
| A scheduled trigger with no ambient context is published as the system for all tenants; one published in the caller's context keeps it. | A message with no scope fails every lifecycle stage of the flush that stores it under a strict policy; a caller that has a context knows the tenant better than the framework. | {verified: DispatcherSagaEventEmitterTests.ScheduledPublishOnce_WithNoContext_IsPublishedAsTheSystemForAllTenantsAsync, DispatcherSagaEventEmitterTests.ScheduledPublish_WithNoContext_IsPublishedAsTheSystemForAllTenantsAsync, DispatcherSagaEventEmitterTests.ScheduledPublishOnce_InTheCallersContext_IsPublishedInItAsync} |

#### A trigger that dead-lettered {#a-trigger-that-dead-lettered}

{verified: ClosedRunReclaimTests.Release_AClosedRunWhoseTriggerDeadLettered_IsNamedToBeArmedAgainInItsTenantAsync, ClosedRunReclaimSweepTests.Sweep_ClosedRunWhoseTriggerDeadLettered_IsArmedAgainInItsTenantAsync, ClosedRunReclaimSweepTests.Sweep_ReleaseFails_IsLogged_AndTheScanStillRunsAsync, DispatcherSagaEventEmitterTests.ReleaseDeadLetteredReclaimsAsync_AsksTheReclaimerForTheTriggerAndClosingTypes_OrReturnsNullWithoutOneAsync}

The reclaim claim doubles as the "armed" mark: both the closed-run scan and each saga service's own sweep skip a run
whose `saga-reclaim:` claim is held. So a run whose only trigger was armed and then dead-lettered for good was read as
armed forever, and its progress was never reclaimed. That happened to triggers stored with no security context
before the [no-context fix above](#reclaim-trigger-tenant-of-an-archived-run): each was delivered, refused for its
missing context and held for review, and recovery re-drove the same envelope, which was refused the same way. A run
with no tenant whose trigger dead-lettered this way is armed again by the next sweep below, and since #3162 the trigger
it arms carries the system-for-all-tenants context, so a strict receiver accepts it and the run is reclaimed.
{verified: SagaBackgroundTriggerSecurityTests.DeadLetteredTriggerOfARunWithNoTenant_IsArmedAgain_AndTheRunIsReclaimedAsync}

Each stranded-saga sweep now releases such runs and arms them again (#3077, migration 1333,
`wh_release_dead_lettered_saga_reclaims`). For at most **100 closed runs a sweep**, of the sagas this host reclaims (it
knows their abandon timeframe and their disposition is not `Keep`), it selects a run when all of these hold:

- its reclaim claim and its closed claim are both held;
- its reclaim trigger (`SagaReclaimDueEvent`, on the run's stream) has a dead letter held for review or permanently
  failed, and not held by an operator;
- no copy of that trigger has recovered or is still being recovered (Pending or Recovering);
- no trigger is waiting in the outbox or an inbox;
- fewer than **three** of the run's trigger dead letters were already settled by an earlier re-arm. Each re-arm
  settles at least one, so a run is armed again this way at most three times.

For each run it selects, in one statement, it settles those dead letters as superseded (`PermanentlyFailed`,
`operator_actor` `whizbang:saga-reclaim-rearm`, and a note saying the sweep armed the trigger again, so they are never
re-driven; a dead letter an operator holds is never touched), deletes the reclaim claim, and returns the run with its closed time, tenant and entity. The sweep then
arms the run's trigger again in its tenant, exactly as it arms a run whose trigger was
[never armed](#reclaim-trigger-armed-once), under a new reclaim claim. The tenant follows the closed-run scan's rule:
the closing event's when it is in the hot store, the stream ledger's otherwise.

```mermaid{caption="A closed run whose reclaim trigger dead-lettered for good: the sweep settles the dead letter, gives back the reclaim claim and arms the trigger again, up to three times per run; after that the run waits for an operator." tests=["ClosedRunReclaimTests.Release_AClosedRunWhoseTriggerDeadLettered_IsNamedToBeArmedAgainInItsTenantAsync","ClosedRunReclaimSweepTests.Sweep_ClosedRunWhoseTriggerDeadLettered_IsArmedAgainInItsTenantAsync"]}
flowchart TD
  A[Closed run: reclaim claim held] --> B{Trigger dead-lettered for good, no copy recovered, recovering or waiting?}
  B -->|no| Z[Left alone]
  B -->|yes| C{Armed again fewer than 3 times?}
  C -->|no| O[Keeps its claim and its held dead letter: an operator decides]
  C -->|yes| D[Dead letters settled as superseded, reclaim claim deleted]
  D --> E[Trigger armed again in the run's tenant, under a new reclaim claim]
```

| Choice | Reason | Verified |
|---|---|---|
| The claim is given back only for a trigger dead-lettered **for good** (held or permanently failed), with nothing recovered, recovering or waiting. | A trigger recovery is still working on, or one already in flight, may yet reclaim the run; arming another would race it. | {verified: ClosedRunReclaimTests.Release_AClosedRunWhoseTriggerDeadLettered_IsNamedToBeArmedAgainInItsTenantAsync} |
| The dead letters it releases are settled as superseded, never left held. | A held copy would count as held work and be re-driven by any release of its cohort, while the run already has a fresh trigger. | {verified: ClosedRunReclaimTests.Release_AClosedRunWhoseTriggerDeadLettered_IsNamedToBeArmedAgainInItsTenantAsync} |
| At most three re-arms per run, counted from the trigger dead letters the sweep settled (`operator_actor` `whizbang:saga-reclaim-rearm`). | A trigger that dead-letters every time is not fixed by arming it again; after three tries the run keeps its claim and its held dead letter so the cause is visible. | {verified: ClosedRunReclaimTests.Release_AClosedRunWhoseTriggerDeadLettered_IsNamedToBeArmedAgainInItsTenantAsync} |
| Only the sagas this host reclaims; another saga's runs are left alone. | The host that runs a saga is the one that can arm and receive its trigger. | {verified: ClosedRunReclaimTests.Release_AClosedRunWhoseTriggerDeadLettered_IsNamedToBeArmedAgainInItsTenantAsync} |
| A failed release is logged and the rest of the sweep still runs. | The release is one step of the sweep; the closed-run scan and the per-saga sweeps must not depend on it. | {verified: ClosedRunReclaimSweepTests.Sweep_ReleaseFails_IsLogged_AndTheScanStillRunsAsync} |

The sweep logs each pass that released runs at Warning:
`Released the reclaim claim of {Released} closed saga run(s) whose trigger was dead-lettered for good, settling those dead letters as superseded, and armed {Armed} again`.

**Cost.** Maintenance path only, once per sweep: a scan of the trigger type's unrecovered dead letters, primary-key
probes of the two claims, probes of the outbox and inbox stream indexes, and writes bounded by 100 runs.

**Custom reclaimers.** `IClosedRunReclaimer.ReleaseDeadLetteredReclaimsAsync` (and
`ISagaEventEmitter.ReleaseDeadLetteredReclaimsAsync`, which calls it) have defaults that return `null`, meaning
"cannot tell"; the sweep then releases nothing.

**After three re-arms.** The run keeps its reclaim claim and its held dead letter. Find why its trigger keeps
dead-lettering, then retry the dead letter, or give up its cohort in one call with
[`POST /whizbang/dlq/cohorts/{fingerprint}/give-up`](../../operations/dead-letter-queue/operator-api#cohort-give-up).
Copies of another service's saga triggers held in a service that stored them before
[saga triggers were self-addressed](../messaging/directed-messages#why-saga-triggers-are-self-addressed) are such a
cohort: no saga runs there to arm them again, so give the cohort up.

### What it removes {#what-reclaim-removes}

| Topology | `Delete` (the default) | `Archive` |
|---|---|---|
| Per-item streams (a saga service with an item repository) | Each item stream is purged whole: events, bodies, the item's projection rows, cursors and work, each stream marked purged so a late item event is skipped instead of recreating its row. Batches of `ReclaimBatchSize` streams, each a transaction of its own. | Each item stream is sealed; the [scheduled disposition](../events/stream-end-of-life.md#scheduled-disposition) archives it after its own grace, readable through read-through on load, rewind and rebuild. |
| The saga stream (both topologies; a generated saga's only stream) | The prefix before the closing event is truncated. The closing event, and anything appended after it (a late tick, the reclaim trigger itself), remains. | The prefix before the closing event is moved to the archive. |

**One delivery removes the whole run, within a stated maximum.** For a hand-written saga service the reclaim trigger
is received by the saga reclaim router, and one delivery removes every item stream of the run, batch by batch. That
can outlast the default lease renewal cap, so the router is registered as a
[long-running receptor](../receptors/long-running-receptors#the-frameworks-own-receptors): the trigger's inbox row
keeps its lease for up to `SagaOptions.ClosedRunReclaimMaxDuration` (4 hours by default; read when the router is
registered, at startup). At the maximum the reclaim is canceled and the trigger retried. Each batch committed on its
own, so the retry finds those batches already removed and goes on from there. The value must be positive: the setter
refuses zero or less with an `ArgumentOutOfRangeException` naming the setting, so a host configured with one fails
when its saga options are first read. A saga declared with `[Saga]` reclaims in one call through its own generated
receptor, which needs no declaration.

{verified: SagaWatchdogTickRoutingTests.Registrar_DeclaresTheReclaimRouterLongRunning_AndNoOtherAsync, SagaReclaimTests.Options_ClosedRunReclaimMaxDuration_DefaultsToFourHours_AndMustBePositiveAsync, SagaReclaimTests.Configuration_ClosedRunReclaimMaxDurationOfZero_IsRefusedNamingItsKeyAsync, SagaReclaimTests.Reclaim_PerItemStreams_GoesInBatches_TheLastCarryingTheSagaStreamAsync, SagaReclaimTests.Reclaim_GeneratedSaga_IsOneCallCarryingTheSagaStreamAsync}

The run's projection row and its closing event always remain: the closing event carries everything of record, so a
rebuild that folds it alone reconstructs the closed row ([the closing event](#the-closing-event)). A consumer perspective
that projects item detail cannot rebuild a reclaimed run's item rows after `Delete`; choose `Archive` for a saga whose
detail must stay rebuildable.

A hand-written saga service finds its item streams from its item repository and the host's
`ISagaItemStreamIdDeriver`; one whose item events live on streams of its own choosing overrides
`LoadItemStreamIdsAsync`.

### What it costs {#what-reclaim-costs}

Measured on a scratch store (PostgreSQL 17, the build servers), for one closed run of 10,000 items with per-item streams
(two progress events per item, each with a 250-byte body and a processed perspective work row) and four events on the
saga stream:

| | Before | After |
|---|---|---|
| `wh_event_store` rows | 20,004 | 2 (the closing event and the late tick) |
| `wh_event_body` rows | 20,004 | 2 |
| `wh_perspective_events` rows | 20,004 | 2 |
| `wh_stream_purge_markers` rows | 0 | 10,000 (72 bytes each, 1.3 MB) |
| `wh_stream_purge_audit` rows | 0 | 100 (one per batch) |
| `wh_stream_digests` rows | one per item stream and event type | the same: a purged stream keeps its buckets, its digest carried, as its tombstone |

The reclaim took 100 calls of 100 item streams each: 2.5 seconds in all, 23 ms per call at the median and 78 ms at the
most. The gate read is one primary-key lookup of the closed claim, locked `FOR SHARE` (0.04 ms). A call that only
truncates a saga stream took 11 ms. Space the removed rows held is reused once autovacuum reaches the tables; the
markers and the audit rows are what the reclaim leaves behind, about 1.7 MB for this run against the 26 MB its
progress held. None of it runs on a hot path: it happens once per run, in the background, after the grace.

### Choosing a disposition {#choosing-a-disposition}

```csharp{title="Keeping or archiving a saga's progress" category="Sagas" tests=["SagaReclaimGeneratorTests.Generator_ProgressDisposition_IsRegisteredByTheModuleInitializerAsync", "SagaReclaimTests.Reclaim_Keep_SchedulesNothingAsync"]}
[Saga("ImportCatalog", AbandonAfter = "2.00:00:00", Progress = SagaProgressDisposition.Archive)]
public partial class ImportCatalogSaga;

[Saga("ApproveOrder", AbandonAfter = "00:30:00", Progress = SagaProgressDisposition.Keep)]
public partial class ApproveOrderSaga;
```

`Keep` schedules nothing when a run closes. `Whizbang:Sagas:Types:<SagaName>:ProgressDisposition` overrides the
declaration per environment, and is how a saga service written by hand chooses one. A trigger already scheduled when a
saga is switched to `Keep` reclaims nothing when it arrives.

Reclaim needs a Postgres driver: both register the closed-run reclaimer (`IClosedRunReclaimer`). A host without one
logs that a run is due and reclaims nothing.

**Runs closed before reclaiming existed** scheduled no trigger; the sweep finds each of them from its closed claim and
gives it one, whatever saga it belongs to ([above](#reclaim-trigger-armed-once)). **Runs that finished before closing
existed** have no closed marker, so they are never reclaimed by this. Reclaim that history with an
[end-of-life policy](../events/stream-end-of-life.md#policies) (`IdleTtl` with `Action` `Archive` or `Purge`) on the item
streams' type, with an idle threshold longer than the longest declared `AbandonAfter`, so it cannot catch a run that may
still finish.

## Projections apply every end {#projections-apply-every-end}

{verified: SagaProjectionClosingAnalyzerTests.SagaProjection_ApplyingNoneOfTheEnds_WarnsOncePerEventAtThePerspectiveAsync, SagaProjectionClosingAnalyzerTests.SagaProjection_MissingOnlyTheAbandonment_WarnsAboutTheAbandonmentAloneAsync, SagaProjectionClosingAnalyzerTests.SagaProjection_ApplyingEveryEnd_IsNotReportedAsync}

A perspective whose model derives `BaseSagaModel` applies `SagaCanceledEvent`, `SagaAbandonedEvent` and
`SagaClosedEvent`, through `SagaApplyHelper.TrackCanceled`, `TrackAbandoned` and `TrackClosed`. The build warns once for
each one it misses ([WHIZ047](../../operations/diagnostics/whiz047.md)): without them the row keeps showing an ended run
as running, and once the run's progress is reclaimed the closing event is all a rebuild sees. Correctness never depends
on it, because the claims decide; the warning keeps your users' view and your rebuilds true to them.

The sample `samples/SagaClosingTheBooks` is a whole saga projection that applies every ending, with the saga declared
in a contracts project and the projection in the service.

## Backfill: runs finished before this release {#backfill-runs-finished-before-the-release}

{verified: SagaBackfillRecipeTests.IdleTtlPolicy_ReclaimsARunFinishedBeforeTheRelease_AndLeavesAnOpenRunAsync}

A run that finished before this release has no closed marker, so the bookkeeping gate never reclaims its progress, by
design: the gate acts only on what the bookkeeping proves. To reclaim that history, use the stream end-of-life policy
([stream end of life](../events/stream-end-of-life.md#policies)) with an idle threshold **longer than the longest
`AbandonAfter` any of your sagas declares**:

```json{title="Reclaiming saga runs that finished before the release" category="Sagas" tests=["SagaBackfillRecipeTests.IdleTtlPolicy_ReclaimsARunFinishedBeforeTheRelease_AndLeavesAnOpenRunAsync"]}
{
  "Whizbang": {
    "StreamLifecycle": {
      "Enabled": true,
      "Types": {
        "Acme.Sagas.ImportCatalogSaga+InitiatedEvent": { "IdleTtl": "3.00:00:00", "Action": "Archive" }
      }
    }
  }
}
```

- **The key is the stream type**: the type name of the stream's first event, without its assembly. A `[Saga]`'s runs
  are on its own stream, which starts with its `InitiatedEvent` (`Namespace.SagaClass+InitiatedEvent`). A hand-written
  saga whose items ride per-item streams lists its item stream type too (the type of the first event on an item
  stream, usually its item-started event).
- **The threshold**: an open run appends at least once per `AbandonAfter`, its initiation and then its abandonment at
  the deadline, so a threshold longer than the longest declared `AbandonAfter` never catches one. The example uses two
  days of `AbandonAfter` and a day of margin.
- **The action**: `Archive` keeps the run readable through read-through, which suits the saga stream; the runs closed
  on this release are reclaimed by the gate first, and an archived stream refuses later appends by default.
  `Purge` suits per-item streams.
- **Why it is not the default**: the idle policy acts on time, not on a run's end, so it cannot tell a closed run from
  a stalled one. It is a one-off for history; runs closed on this release are reclaimed behind the bookkeeping gate.

## Configuration

| Key | Default | Effect |
|---|---|---|
| `Whizbang:Sagas:Types:<SagaName>:AbandonAfter` | the saga's declaration | Overrides the saga's declared abandon timeframe in this environment. Must be greater than zero; a host whose value is not fails at start, naming the key. |
| `Whizbang:Sagas:ClosingSummaryFailureLimit` | `1000` | The most failed items a closing event names; the rest are counted in `FailuresOmitted`. Must be positive. |
| `Whizbang:Sagas:RunStateCacheTtl` | `00:00:02` | How long the refusal gate trusts an answer that a run is open. Zero reads the claims on every call; must not be negative. |
| `Whizbang:Sagas:CanceledRunQuietPeriod` | `00:00:30` | How long a canceled run's items must be still before its books close. Must not be negative. |
| `Whizbang:Sagas:ClosedRunReclaimGrace` | `7.00:00:00` | How long a run's books must have been closed, on the database clock, before its progress is [reclaimed](#reclaiming-progress). Must not be negative. |
| `Whizbang:Sagas:ReclaimBatchSize` | `100` | Item streams per reclaim call, each call a transaction of its own. Must be positive. |
| `Whizbang:Sagas:Types:<SagaName>:ReclaimGrace` | `ClosedRunReclaimGrace` | One saga's reclaim grace. Must not be negative; a host whose value is negative fails at start, naming the key. |
| `Whizbang:Sagas:Types:<SagaName>:ProgressDisposition` | the saga's `Progress`, else `Delete` | `Delete`, `Archive` or `Keep`: what happens to one saga's closed runs' progress. Wins over the declaration. |

## Rolling deploy

Closing, cancel and abandonment carry no migration. Reclaim adds one new function, `wh_reclaim_closed_saga_run`
(migration 890), which only a newer instance calls; it changes nothing an older instance reads or writes. Because the
release carries a migration, the [standby handshake](../../operations/startup/rolling-upgrades.md) stands older
instances by before it commits, so no older instance meets a `SagaReclaimDueEvent`. During a rolling deploy:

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

Each choice the closing-the-books design makes, with its reason and the test that fails if it flips. Each test links
back here.

### A run's progress events stay Sourced while it is open {#design-progress-stays-sourced}

Recovery reads an item's terminal event exactly when the projection lost an update, and consumption-gated reaping (the ephemeral default) would delete that event at that moment. An item stream also holds `ItemFailedEvent`, which must stay Sourced, so ephemeral siblings beside it are refused at write time (WHIZ133). Progress is reclaimed after the run closes instead.

Locked by [`SagaGeneratorItemEventsTests.Generator_ItemEvents_AreNotEphemeralAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/Sagas/SagaGeneratorItemEventsTests.cs). Design: [decision 1](https://github.com/whizbang-lib/whizbang/blob/develop/plans/saga-closing-the-books.md#1-progress-events-stay-sourced-while-the-run-is-open-they-are-not-ephemeral).

### A retained claim is the closed marker, and recovery reads it first {#design-closed-marker-is-a-claim}

One row per run in the claim table every saga already uses, against a second store of the same fact and a driver dependency on saga types. Recovery reads it before any count, item row or item stream, so a run whose progress was reclaimed is never read as stuck.

Locked by [`SagaClaimPruneStepTests.ClosedClaims_AreNeverPrunedAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/Services/SagaClaimPruneStepTests.cs), [`TryRecoverViaWatchdogTickAsyncTests.ClosedRun_ItemProgressReclaimed_TickEndsTheChainWithoutReadingAnItemStreamAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/Services/TryRecoverViaWatchdogTickAsyncTests.cs), [`StrandedSagaSweepTests.Sweep_ClosedRun_IsNotArmedAndIsReadInTheSameClaimCallAsTheStallClaimAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/Services/StrandedSagaSweepTests.cs). Design: [decision 2](https://github.com/whizbang-lib/whizbang/blob/develop/plans/saga-closing-the-books.md#2-a-closed-run-has-a-durable-marker-and-every-recovery-path-reads-it-before-anything-else).

### One claim decides the ending, under the existing completion key {#design-one-claim-decides-the-ending}

Two claims checked one after the other let two endings both win, and a new key would let an older instance and a newer one both complete a run during a rolling deploy. A winner that died before closing is finished from the claim's holder, never guessed.

Locked by [`SagaFinalityTests.CancelAndCompletionRace_ExactlyOneWins_AndALoserPublishesNothingAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Component.Tests/SagaFinalityTests.cs), [`SagaFinalityTests.AbandonmentAndCompletionRace_ExactlyOneWins_AndALoserPublishesNothingAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Component.Tests/SagaFinalityTests.cs), [`SagaFinalityTests.OlderReleaseCompleter_LosesToACancelOnTheSameKeyAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Component.Tests/SagaFinalityTests.cs), [`TryRecoverViaWatchdogTickAsyncTests.FinalUnclosedRun_TickReadsTheHolderAndFinishesThatDecisionAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/Services/TryRecoverViaWatchdogTickAsyncTests.cs), [`SagaClosingTests.OlderInstance_MeetsAClosedEventRow_DoesNotCompleteItSilentlyAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaClosingTests.cs). Design: [decision 3](https://github.com/whizbang-lib/whizbang/blob/develop/plans/saga-closing-the-books.md#3-one-claim-decides-how-a-run-ends-completion-cancel-and-abandonment-compete-for-it).

### Cancel signals the rollback at once and closes when items go quiet {#design-cancel-signals-at-once}

A delayed signal would need a second claim with a window between them, and the caller could not learn the decision synchronously. The refusal of new work removes most of what waiting would buy.

Locked by [`SagaCancelTests.Cancel_SignalsRollbackImmediately_AndClosesOnlyAfterTheQuietPeriodAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaCancelTests.cs). Design: [decision 4](https://github.com/whizbang-lib/whizbang/blob/develop/plans/saga-closing-the-books.md#4-cancel-rolls-the-run-back-at-once-and-closes-it-when-in-flight-items-go-quiet).

### A final run refuses new work by a command refusal, remembered briefly when open {#design-final-run-refuses-new-work}

A refusal ends a late item's command with no retry and no dead letter and drops what it queued, with nothing for the item handler to remember; a return value would have to be checked by every caller, and a plain exception would retry and dead-letter every late item. The gate remembers a final answer for good and an open one for `RunStateCacheTtl`, so it costs one read per run per interval, not one per item.

Locked by [`SagaRefusalTests.ItemStart_AfterFinality_IsRefusedWithoutRetryOrDeadLetterAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Component.Tests/SagaRefusalTests.cs), [`SagaRefusalTests.ItemCompleted_AfterFinality_DropsTheItemsQueuedWorkAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Component.Tests/SagaRefusalTests.cs), [`SagaRefusalTests.SagaRunClosedException_IsACommandRefusalWithTheSagaCodeAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaRefusalTests.cs), [`SagaRefusalTests.GateRead_OpenRun_IsCachedForTheTtl_FinalRunForGoodAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaRefusalTests.cs). Design: [decision 5](https://github.com/whizbang-lib/whizbang/blob/develop/plans/saga-closing-the-books.md#5-a-final-or-closed-run-refuses-new-work-with-sagarunclosedexception-a-commandrefusedexception).

### A final run is never re-driven; a closed run is started over {#design-start-over-never-revive}

Its compensators may already have discarded what a revived commit would apply, and once the outcome claim was pruned a revived run could publish a commit. A stalled run is not final, so it may be re-driven until its deadline, which a re-drive does not move.

Locked by [`StrandedSagaSweepTests.ReDrive_StalledRunBeforeItsDeadline_IsAllowedAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/Services/StrandedSagaSweepTests.cs), [`StrandedSagaSweepTests.ReDrive_AbandonedRun_IsRefusedAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/Services/StrandedSagaSweepTests.cs), [`StrandedSagaSweepTests.ReDrive_DoesNotMoveTheDeadlineAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/Services/StrandedSagaSweepTests.cs), [`SagaStartOverTests.StartOver_ClosedRun_InitiatesANewRunLinkedToItAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaStartOverTests.cs), [`SagaStartOverTests.StartOver_OpenRun_IsRefusedAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaStartOverTests.cs). Design: [decision 6](https://github.com/whizbang-lib/whizbang/blob/develop/plans/saga-closing-the-books.md#6-re-driving-a-final-or-closed-run-is-refused-starting-over-is-a-new-run).

### The closing event carries everything of record {#design-closing-event-is-the-books}

After reclaim it is all a rebuild sees, so it must reconstruct the closed row on its own. The failure list is capped so one event's body stays bounded for a run with mass failures.

Locked by [`SagaApplyHelperTests.ProjectionRebuiltFromTheClosingEventAlone_EqualsTheLiveClosedRowAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaApplyHelperTests.cs), [`SagaClosingTests.ClosingEvent_MoreFailuresThanTheLimit_CarriesTheLimitAndTheRestCountAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaClosingTests.cs). Design: [decision 8](https://github.com/whizbang-lib/whizbang/blob/develop/plans/saga-closing-the-books.md#8-the-closing-event-is-the-runs-books).

### Closing does not seal the saga stream {#design-closing-does-not-seal}

Late ticks, hook bookends and in-flight items legitimately reach the stream after a run is final; sealing would turn each into a dead letter held for review. A late tick on a closed run ends its chain on the closed marker instead.

Locked by [`SagaClosedRunLateTickTests.ClosedRun_LateWatchdogTick_IsAbsorbedWithoutADeadLetterAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Component.Tests/Services/SagaClosedRunLateTickTests.cs). Design: [decision 9](https://github.com/whizbang-lib/whizbang/blob/develop/plans/saga-closing-the-books.md#9-closing-does-not-seal-the-saga-stream).

### Outcome claims live as long as the saga's other spent claims {#design-outcome-claims-retained}

The general one-day prune would let a second outcome be published for a run whose closing is delayed; the saga prune keeps it for `ClaimRetention`, like the completion claim.

Locked by [`SagaClaimPruneStepTests.OutcomeClaims_AreRetainedPastTheGeneralPrune_AndPrunedAfterClaimRetentionAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/Services/SagaClaimPruneStepTests.cs). Design: [decision 10](https://github.com/whizbang-lib/whizbang/blob/develop/plans/saga-closing-the-books.md#10-outcome-claims-are-pruned-with-the-sagas-spent-claims-not-by-the-general-prune-bug-2688).

### A canceled or abandoned run starts no continuation by default {#design-no-continuation-after-a-stop}

A stopped run left a half-written set, which is what the default triggers already avoid for `Failed`; both endings map to a rollback. A saga that wants compensating follow-on work names `Canceled` or `Abandoned`.

Locked by [`SagaContinuationTests.Continuation_CanceledParent_StartsOnlyWhenTheTriggerNamesCanceledAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaContinuationTests.cs), [`SagaContinuationTests.Continuation_AbandonedParent_StartsOnlyWhenTheTriggerNamesAbandonedAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaContinuationTests.cs), [`SagaOutcomeTests.OutcomeFor_CanceledAndAbandoned_AreRollbackAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaOutcomeTests.cs). Design: [decision 11](https://github.com/whizbang-lib/whizbang/blob/develop/plans/saga-closing-the-books.md#11-a-canceled-or-abandoned-run-starts-no-continuation-by-default).

### `RollbackSagaAsync` is retired in favor of `CancelSagaAsync` {#design-cancel-replaces-rollback}

An explicit rollback that leaves the run running and completing is the trap cancel exists to remove; it is obsolete as an error, so no caller keeps it by accident.

Locked by [`SagaCancelTests.RollbackSagaAsync_IsObsoleteAsAnErrorAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaCancelTests.cs). Design: [decision 12](https://github.com/whizbang-lib/whizbang/blob/develop/plans/saga-closing-the-books.md#12-rollbacksagaasync-is-retired-in-favor-of-cancelsagaasync).

### Every saga declares its abandon timeframe; there is no default {#design-abandon-timeframe-required}

How long a run may take belongs to the domain, and a framework default would either end long runs that were legitimate or never end stuck ones. The code fix inserts a placeholder that does not parse, so nothing builds on a value nobody chose.

Locked by [`SagaGeneratorAbandonAfterTests.Generator_SagaWithoutAbandonAfter_ReportsTheErrorAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/Sagas/SagaGeneratorAbandonAfterTests.cs), [`SagaGeneratorAbandonAfterTests.Generator_AbandonAfterNotADuration_ReportsTheErrorAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/Sagas/SagaGeneratorAbandonAfterTests.cs), [`SagaGeneratorAbandonAfterTests.Generator_AbandonAfterZeroOrNegative_ReportsTheErrorAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/Sagas/SagaGeneratorAbandonAfterTests.cs), [`SagaGeneratorAbandonAfterTests.Generator_AbandonAfter_IsRegisteredByTheModuleInitializerAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/Sagas/SagaGeneratorAbandonAfterTests.cs), [`SagaGeneratorAbandonAfterTests.CodeFix_InsertsThePlaceholder_AndTheBuildStaysRedUntilItIsSetAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/Sagas/SagaGeneratorAbandonAfterTests.cs), [`SagaAbandonDeclarationTests.AddSagaService_ParticipantWithoutAbandonAfter_FailsHostStartAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Component.Tests/SagaAbandonDeclarationTests.cs). Design: [decision 13](https://github.com/whizbang-lib/whizbang/blob/develop/plans/saga-closing-the-books.md#13-every-saga-declares-its-abandon-timeframe-a-saga-without-one-does-not-build).

### Abandonment is final and rolls back; the stall limit only stalls {#design-abandonment-is-final}

A run that reached its deadline left effects nothing will finish, so compensation is the only safe answer, for every saga whether or not it declares `[SignalsOutcome]`. The stall limit (about an hour by default) would end long runs the saga declared as legitimate, so it only stalls, under its former claim prefix and with its former event name still loading.

Locked by [`SagaAbandonmentTests.Deadline_RunWithNoOutcome_IsAbandonedRolledBackAndClosedAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaAbandonmentTests.cs), [`SagaAbandonmentTests.Deadline_RunAlreadyFinal_DoesNothingAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaAbandonmentTests.cs), [`SagaAbandonmentTests.Deadline_ArmedOnceAcrossRedeliveredInitiationAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaAbandonmentTests.cs), [`SagaAbandonmentTests.Abandonment_SagaWithoutSignalsOutcome_StillSignalsRollbackAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaAbandonmentTests.cs), [`TryRecoverViaWatchdogTickAsyncTests.StallLimit_RunIsStalledNotFinalAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/Services/TryRecoverViaWatchdogTickAsyncTests.cs), [`SagaAbandonmentTests.StalledEvent_StoredUnderTheFormerName_StillLoadsAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaAbandonmentTests.cs). Design: [decision 14](https://github.com/whizbang-lib/whizbang/blob/develop/plans/saga-closing-the-books.md#14-abandonment-is-final-and-rolls-back-the-watchdogs-stall-limit-only-stalls).

### The abandon deadline is a scheduled framework event, not a command {#design-deadline-is-an-event}

It is scheduled and received by the run's own service, so it takes the route the watchdog tick already proves, with no command routing to another service involved. It is a type of its own rather than a flavor of the tick, because the stranded-saga sweep counts any pending tick as a wake still coming, and a deadline days away would stop it from re-arming a stranded run.

Locked by [`SagaAbandonmentTests.Deadline_ArmedOnceAcrossRedeliveredInitiationAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Tests/SagaAbandonmentTests.cs), [`SagaWatchdogTickRoutingTests.DeadlineRouter_DeliversADeadlineToTheSagaThatArmedItAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Component.Tests/Services/SagaWatchdogTickRoutingTests.cs).

### Cross-service cancel is a command, answered or refused {#design-cross-service-cancel-is-a-command}

The owning service holds the run's claims, so the framework never reaches into another service's store.

Locked by [`SagaCancelCommandTests.CancelCommand_FinalRun_IsRefusedWithSagaRunClosedAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Component.Tests/SagaCancelCommandTests.cs).

### A host that does not own the saga drops the cancel rather than refusing it {#design-non-owner-drops-the-cancel}

Every saga host receives the command until owner-only routing ([#2740](https://github.com/whizbang-lib/whizbang/issues/2740)), so a refusal from each non-owner would answer the sender once per host.

Locked by [`SagaCancelCommandTests.CancelCommand_TwoHostsWithDifferentSagas_ExactlyOneAnswersAndNoneRefusesAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Sagas.Component.Tests/SagaCancelCommandTests.cs).

### A saga projection that misses an ending is warned about, not failed {#design-projection-warns}

Correctness never depends on the projection: the claims decide, refuse and gate the reclaim. The warning (WHIZ047) keeps the row and a rebuild after reclaim true to them, without failing the build of an application whose projection is deliberately partial.

Locked by [`SagaProjectionClosingAnalyzerTests.SagaProjection_ApplyingNoneOfTheEnds_WarnsOncePerEventAtThePerspectiveAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/Sagas/SagaProjectionClosingAnalyzerTests.cs).

### Runs that finished before this release are reclaimed by an idle policy, never by the bookkeeping gate {#design-backfill-by-idle-policy}

They have no closed marker, and the gate acts only on what the bookkeeping proves. The end-of-life idle policy cannot tell a closed run from an open one, so its threshold is set longer than the longest `AbandonAfter`: an open run appends at least once in that time.

Locked by [`SagaBackfillRecipeTests.IdleTtlPolicy_ReclaimsARunFinishedBeforeTheRelease_AndLeavesAnOpenRunAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Data.EFCore.Postgres.Tests/SagaBackfillRecipeTests.cs).

### Bookkeeping is the cleanup gate, checked in the statement that deletes {#design-bookkeeping-gate}

An application check before the delete leaves a gap between reading the claim and removing the progress, which is exactly what must not exist. The scheduled trigger is a trigger, not a record, so it carries no authority: the function reads the closed claim `FOR SHARE` and measures the grace on the database clock in the same statement that deletes.

Locked by `ClosedRunReclaimTests.Reclaim_ClosedInsideTheGrace_IsNeverCleanedAsync` (the function called directly), `ClosedRunReclaimTests.Reclaim_ClaimRowLockedByTheCheck_CannotBeRemovedBeforeTheDeleteCommitsAsync` and `SagaReclaimTests.Reclaim_EarlyCommand_IsNotEligibleAndRescheduledAsync`, on both drivers.

### Progress is reclaimed through the stream end-of-life primitives, not by an idle policy {#design-reclaim-through-end-of-life}

An idle time cannot tell a closed run from a stalled one, and acts on time rather than on the run's own end. The reclaim reuses the existing truncate and purge primitives and every guard they carry.

Locked by `ClosedRunReclaimTests.Reclaim_PerItemStreams_PurgesEveryItemStreamAndKeepsTheClosingEventAsync` and `ClosedRunReclaimTests.Reclaim_GeneratedSaga_TruncatesTheSagaStreamToTheClosingEventAsync`.

### The reclaim trigger is a scheduled framework event, not a command {#design-reclaim-trigger-is-an-event}

Like the abandon deadline, it is scheduled and received by the run's own service, on the route the watchdog tick proves. It is stored after the closing event, which the truncate keeps.

Locked by `SagaReclaimTests.Close_SchedulesTheReclaimForTheEndOfTheGraceAsync` and `SagaWatchdogTickRoutingTests.ReclaimRouter_DeliversATriggerToTheSagaThatScheduledItAsync`.

### A missing reclaim trigger is armed by the sweep under a claim kept for good {#design-reclaim-claim-kept-for-good}

The trigger is armed under the same kind of arm-once claim as the abandon deadline, so the instance that closes the books and the stranded-saga sweep, which already visits the service's runs and reads their claims in one call, cannot both arm it. Unlike the deadline claim, which is pruned with the saga's other spent claims, the reclaim claim is never pruned: a closed run the sweep keeps seeing would otherwise be given its trigger again every time the claim aged out, a reclaim call per run per retention period for good. It is one small row per run beside the closed marker. A run whose trigger is still waiting from before the claim existed is found through the work coordinator, the way the sweep finds a waiting watchdog tick.

Locked by `SagaClaimPruneStepTests.ReclaimClaims_AreNeverPrunedAsync`, `StrandedSagaSweepTests.Sweep_ClosedRunWithNoReclaimTrigger_IsGivenExactlyOneAsync` and `StrandedSagaSweepTests.Sweep_ClosedRunThatAlreadyHasItsTrigger_IsUntouchedAsync`.

### A run stream restores for its own events, and an open run is never ended by a policy {#design-run-streams}

A run's lifecycle events are published once, under a claim; one refused by an archived stream left the claim taken and the run unable to complete. The saga's run stream is therefore registered as a [run stream](#archived-runs): it restores itself for an append (`AutoRestore`, unless configured otherwise), and the end-of-life policy waits for the run's closed claim before it ends the whole stream.

Locked by `RunStreamDeclarationsTests.ApplyRuns_DefaultsAppendToArchivedToAutoRestore_AndConfigurationStillWinsAsync`, `SagaRunStreamGeneratorTests.AHostThatConfiguresNothing_RestoresAnArchivedRunStream_AndConfigurationStillWinsAsync` and `ArchivedRunStreamSqlTests.AWholeStreamTrigger_LeavesAnOpenRun_AndPicksItOnceItsClosedClaimExistsAsync`.

## Related

- [Completion orchestration](./completion-orchestration): the watchdog, stalls and claim retention.
- [Commit and rollback](./commit-rollback): the outcome signal a completion's follow-ups send.
- [Continuations](./continuations): the other follow-up.
- [PublishOnceAsync](../dispatcher/publish-once#claim-holders): the claim primitive and its holders.

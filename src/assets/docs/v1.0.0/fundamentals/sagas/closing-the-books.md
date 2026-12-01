---
title: Closing the Books
pageType: concept
version: 1.0.0
category: Application Blocks
order: 5
description: >-
  How a saga run ends exactly once and then closes: one finality claim decides
  the ending, the follow-ups run behind it, and a closing event plus a retained
  closed marker record the run's books. Every recovery path reads the marker
  before it would read the run's progress.
tags: 'sagas, finality, closing, closed marker, recovery, rolling deploy'
codeReferences:
  - src/Whizbang.Sagas/SagaClosedEvent.cs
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
**closed**), and why every recovery path reads that record first. Read it when you write a saga
projection, call the reconciler yourself, or need to know what a run's state is.

## The lifecycle of a run {#lifecycle}

```mermaid{caption="A run's lifecycle: it is open until one ending is decided under the finality claim, final once it is decided, and closed once every follow-up of that ending is done and the closing event is published. A closed run is never reopened." tests=["SagaClosingTests.CompletedRun_IsClosedWithTheBooksOnTheClosingEventAsync", "SagaClosingTests.CompletedRun_FollowUpFailed_IsFinalButNotClosedAsync", "SagaClosingTests.Completion_ClosedRun_PublishesNothingAsync", "TryRecoverViaWatchdogTickAsyncTests.FinalUnclosedRun_TickReadsTheHolderAndFinishesThatDecisionAsync"]}
stateDiagram-v2
    [*] --> Open: InitiateSagaAsync
    Open --> Final: completion or fail fast wins the finality claim
    Final --> Final: a follow-up failed (the next watchdog tick finishes it)
    Final --> Closed: continuations requested, outcome signaled, SagaClosedEvent published
    Closed --> [*]
```

Words used precisely on this page:

- **Final.** The run's ending is decided, exactly once, under the run's
  [finality claim](#one-claim-decides-how-a-run-ends). Today the endings are completion
  (`Completed`, `CompletedWithFailures`) and fail fast (`Failed`).
- **Closed.** Final, every follow-up of the ending done (continuations requested, outcome signaled), and
  the [closing event](#the-closing-event) published under the [closed marker](#the-closed-marker).
  Nothing about the run changes after it.

## One claim decides how a run ends {#one-claim-decides-how-a-run-ends}

{verified: SagaClosingTests.CompletedRun_IsClosedWithTheBooksOnTheClosingEventAsync, SagaClosingTests.CompletionLoser_HolderIsACompletion_FinishesTheFollowUpsAndClosesAsync, SagaClosingTests.CompletionLoser_HolderUnknown_PublishesNothingAsync, SagaClosingTests.OlderInstance_MeetsAClosedEventRow_DoesNotCompleteItSilentlyAsync}

The run's **finality claim** is its completion claim, `saga-completed:{sagaName}:{sagaId}`
(`SagaFinalityGuard.ClaimKey`). The ending that wins it is the run's ending; a caller that loses does
nothing for the run except finish the winner's follow-ups when the winner was a completion.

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

## Configuration

| Key | Default | Effect |
|---|---|---|
| `Whizbang:Sagas:ClosingSummaryFailureLimit` | `1000` | The most failed items a closing event names; the rest are counted in `FailuresOmitted`. Must be positive. |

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

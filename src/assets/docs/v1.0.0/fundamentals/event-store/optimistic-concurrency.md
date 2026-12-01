---
title: Optimistic concurrency on appends
pageType: concept
audience: consumer
status: current
version: 1.0.0
category: Fundamentals
order: 2
description: >-
  A handling that reads its stream through IStreamModel carries the version it read, and its first append to the stream
  names it. The store appends only if the stream has not moved since, inside the append statement, so of two handlings
  that read the same version exactly one commits. The loser's local caller gets StreamVersionConflictException; an
  inbox delivery fails its attempt and is delivered again, reading the stream afresh.
tags: 'event-store, optimistic concurrency, expected version, stream version, IStreamModel, conflicts, retries'
codeReferences:
  - src/Whizbang.Core/Messaging/StreamReads.cs
  - src/Whizbang.Core/Messaging/StreamVersionExpectation.cs
  - src/Whizbang.Core/Messaging/StreamVersionConflictException.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Core/Perspectives/StreamModel.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRunnerBase.StreamFold.cs
  - src/Whizbang.Data.Postgres/StreamVersionConflictRefusal.cs
  - src/Whizbang.Data.Postgres/StreamHeadSql.cs
  - src/Whizbang.Core/Messaging/IEventStore.cs
  - src/Whizbang.Data.Postgres/Migrations/840_AnAppendChecksTheStreamVersionItsReaderSaw.sql
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/StreamReadsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/StreamVersionConflictRefusalTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/EventStoreStreamHeadTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/StreamModelStreamVersionTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/RunnerBase/RunnerBaseStreamFoldVersionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamVersionCheckSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamModels/StreamModelConcurrencyIntegrationTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperStreamVersionCheckTests.cs
---

# Optimistic concurrency on appends

A command receptor that reads its stream through [`IStreamModel`](../perspectives/fold-on-read) decides on the stream
as of its latest events. Between that read and the commit of what the receptor appends, another handling can append to
the same stream: two local `SendAsync` calls on two instances, for example. Both read the same version, both pass their
check, and both append. The append closes that gap: it names the version its handling read, and the store refuses it
when the stream has moved.

There is nothing to write for it. A receptor that reads through the stream model and returns its event is checked:

```csharp{title="A receptor checked with no code about versions" description="GatedAddRowReceptor reads its stream through IStreamModel and returns its event; the version it read travels to the append on its own." framework="NET10" category="Event Store" difficulty="INTERMEDIATE" tags=["Event Store", "Concurrency", "Stream Model"] testFile="StreamModelConcurrencyIntegrationTests.cs" testMethod="TwoLocalSendsThatReadTheSameVersion_TheFirstToCommitWins_AndTheOtherCallerGetsTheConflictAsync" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Data.EFCore.Postgres.Tests/StreamModels/GatedRowTypes.cs" tests=["StreamModelConcurrencyIntegrationTests.TwoLocalSendsThatReadTheSameVersion_TheFirstToCommitWins_AndTheOtherCallerGetsTheConflictAsync"]}
public sealed class GatedAddRowReceptor(IStreamModel<RowList> lists, RowGates gates) : IReceptor<GatedAddRow, RowAdded> {
  public async ValueTask<RowAdded> HandleAsync(GatedAddRow message, CancellationToken cancellationToken = default) {
    _ = await lists.GetAsync(message.ListId, cancellationToken);
    await gates.PassAsync(message.Row);   // the test holds the handling here to stage the race
    return new RowAdded { ListId = message.ListId, Row = message.Row };
  }
}
```

## How the version travels {#how-the-version-travels}

```mermaid{caption="The read records the stream's version on the open handling; the handling's first event on the stream names it; the append checks it under the stream's lock." tests=["StreamReadsTests.Stamp_TheFirstEventOnAStreamTheWorkRead_NamesTheVersionReadAsync", "RunnerBaseStreamFoldVersionTests.FoldAsync_AskedForTheVersion_ReadsItBeforeTheRowAndTheEventsAsync", "StreamVersionCheckSqlTests.Store_TwoWritesNamingTheSameVersion_ExactlyOneIsStoredAsync"]}
sequenceDiagram
    participant R as Receptor body
    participant M as IStreamModel.GetAsync
    participant H as Open handling (StreamReads)
    participant O as Outbox seam
    participant S as store_outbox_messages / emit chain
    R->>M: GetAsync(streamId)
    M->>M: read the stream's version first, then fold
    M->>H: record (stream, version)
    R-->>O: returned event (cascaded after the body)
    O->>H: first event on the stream?
    H-->>O: name ExpectedStreamVersion = version
    O->>S: awaited flush (Scoped or Immediate strategy)
    S->>S: under the stream's advisory lock: head + earlier events in the batch = version?
    alt the stream has not moved
        S-->>O: stored at version + 1
    else it moved
        S-->>O: SQLSTATE WHV01, whole write rolled back
        O-->>R: StreamVersionConflictException
    end
```

1. **The read.** `GetAsync` (and `GetUnscopedAsync`) inside a handling reads the stream's [head](#the-head) **before**
   anything else, so a commit that lands between the version and the fold can only make the version older than what was folded:
   the append is then refused and retried, never accepted over an event the read did not see. A stream with no events
   reads as version 0. Outside a handling nothing is read, because nothing would carry it to an append.
2. **The handling.** Every receptor body that holds its writes, and the cascade of what it returns, run inside one open
   handling. A receptor invoked locally from inside another joins the same one. The first version recorded for a
   stream wins: it is the one the work decided on.
3. **The first event.** The handling's first event on the stream names the version (`OutboxMessage.ExpectedStreamVersion`),
   whether the receptor published it before the read, published it after, or returned it. Its later events on the
   stream name nothing: they follow the checked one in the same write.
4. **The append.** The emit chain's append numbers the event from the stream's head under the per-stream advisory lock
   it already takes, and in the same statement checks that the head, plus the events of the same stream ahead of it in
   the batch, is still the version read. No extra round trip and no extra write: the head was already read to number
   the event. An event already stored (a retry's republish) is never refused. `store_outbox_messages` hands the
   versions to the append in a transaction-local setting for the one call, so the chain's signature is unchanged.

{verified: StreamReadsTests.Observe_AfterTheWorkHeldAnEventOnTheStream_NamesItOnThatEventAsync, StreamReadsTests.Stamp_TheWorksLaterEventsOnTheStream_NameNoVersion_TheyFollowTheCheckedOneAsync, StreamReadsTests.Begin_InsideOpenReads_JoinsThem_AndLeavesThemOpenWhenDisposedAsync, RunnerBaseStreamFoldVersionTests.FoldAsync_AskedForTheVersionOfAStreamWithNoEvents_AnswersZeroAsync, StreamVersionCheckSqlTests.Store_TheUnitsLaterEventsInTheWrite_FollowTheCheckedOneAsync, StreamVersionCheckSqlTests.Store_AnotherUnitsEventEarlierInTheSameWrite_IsAConflictAsync, StreamVersionCheckSqlTests.Store_ARestoreOfAnEventAlreadyStored_IsNotRefusedAsync}

## The head {#the-head}

The version a read records and the version the append is checked against come from one place: the SQL function
`wh_stream_head`, which `IEventStore.GetStreamHeadAsync` reads on both PostgreSQL drivers and the append's check reads
inside the append statement.

| The stream | Its head |
|---|---|
| has stored events | its highest stored version |
| has none, and is archived whole (not sealed) | the version its ledger row records: its next generation continues from it |
| has none otherwise (new, or its hot events are gone while its ledger row stays open) | 0 |

`GetLastSequenceAsync` is not the head: it also answers a stream's archived history, so a stream whose hot events are
gone while its ledger row records a version would read a version the append never numbers from, and every append that
read it would conflict.

{verified: StreamVersionCheckSqlTests.Store_AStreamOnlyItsLedgerRowRecords_ReadThroughTheEventStore_ThenAppended_IsStoredAsync, StreamVersionCheckSqlTests.Store_AStreamOnlyItsLedgerRowRecords_AStaleReadOfIt_StillConflictsAsync, StreamVersionCheckSqlTests.GetStreamHead_OfAStreamArchivedWhole_IsTheVersionItsLedgerRowRecordsAsync, DapperStreamVersionCheckTests.StoreOutboxMessagesAsync_AStreamOnlyItsLedgerRowRecords_ReadThenAppended_IsStoredAsync, DapperStreamVersionCheckTests.StoreOutboxMessagesAsync_AStreamOnlyItsLedgerRowRecords_AStaleReadOfIt_StillConflictsAsync, RunnerBaseStreamFoldVersionTests.FoldAsync_AskedForTheVersion_ReadsTheHeadTheAppendIsCheckedAgainst_NotTheLastSequenceAsync}

## What a conflict looks like {#what-a-conflict-looks-like}

Of two handlings that read the same version, exactly one commits, whichever order they commit in.

### A local caller {#a-local-caller}

`SendAsync` (or `LocalInvokeAsync`) throws `StreamVersionConflictException`, and nothing of the losing write is stored.
It carries `StreamId`, `ExpectedVersion` (what the handling read) and `ActualVersion` (where the stream was), and its
message is the store's own wording:

```text
Stream {id} was at version {actual} when an append expected version {expected}; event {event} was not stored.
```

The read was stale, so the fix is to send the command again: the new handling reads the stream afresh and appends after
the winner.

```csharp{title="The losing local caller gets the conflict, and a retry succeeds" description="Two sends read the stream at version 1; the first to commit wins and the second throws." framework="NET10" category="Event Store" difficulty="INTERMEDIATE" tags=["Event Store", "Concurrency"] testFile="StreamModelConcurrencyIntegrationTests.cs" testMethod="TwoLocalSendsThatReadTheSameVersion_TheFirstToCommitWins_AndTheOtherCallerGetsTheConflictAsync" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Data.EFCore.Postgres.Tests/StreamModels/StreamModelConcurrencyIntegrationTests.cs" tests=["StreamModelConcurrencyIntegrationTests.TwoLocalSendsThatReadTheSameVersion_TheFirstToCommitWins_AndTheOtherCallerGetsTheConflictAsync"]}
try {
  await dispatcher.SendAsync(new GatedAddRow { ListId = listId, Row = "c" });
} catch (StreamVersionConflictException conflict) {
  // conflict.ExpectedVersion == 1, conflict.ActualVersion == 2: someone appended in between
  await dispatcher.SendAsync(new GatedAddRow { ListId = listId, Row = "c" });   // reads again, appends
}
```

### A delivery through the inbox {#through-the-inbox}

The handling's attempt fails like any receptor failure, with the reason `StreamVersionConflict` on the inbox row, and
nothing of it is stored. The row is delivered again; the redelivered handling folds the stream again, now with the
winner's event, and appends. Inbox delivery runs one stream's messages one at a time, so a conflict there comes from a
writer outside the inbox: a local send, or another service's direct append.

{verified: StreamModelConcurrencyIntegrationTests.AnInboxDeliveryThatLostTheRace_FailsItsAttempt_AndItsRedeliveryReadsAgainAndAppendsAsync, LifecycleExceptionInvariantTests.ClassifyHandlerFailure_AStreamThatMovedSinceItWasRead_IsAStreamVersionConflictAsync}

## Naming a version {#naming-a-version}

Code that read the stream some other way names the version itself, inside the handling:

```csharp{title="Naming the version an append expects" description="StreamVersionExpectation.Expect records a version on the open handling, as a stream model read does." framework="NET10" category="Event Store" difficulty="ADVANCED" tags=["Event Store", "Concurrency"] testFile="StreamReadsTests.cs" testMethod="Expect_RecordsTheVersionOnTheOpenWorkAsync" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/StreamReadsTests.cs" tests=["StreamReadsTests.Expect_RecordsTheVersionOnTheOpenWorkAsync", "StreamReadsTests.Expect_WithNoUnitOfWorkOpen_RefusesAsync"]}
StreamVersionExpectation.Expect(streamId, version: 0);   // 0: the stream must have no events yet
```

Version 0 makes the append a create: of two handlings that both create the stream, one wins. Outside a handling `Expect`
throws `InvalidOperationException`, because nothing would carry the version to an append.

## When nothing is checked {#when-nothing-is-checked}

| The append | Checked |
|---|---|
| A handling's first event on a stream it read (or named), flushed by the `Scoped` (default) or `Immediate` strategy | yes |
| Any event of a handling that read nothing | no: appended as before |
| A write nobody awaits: the `Interval` and `Batch` strategies' flushes, the disposal safety net | no: one caller's stale read must not roll back the other callers' messages in the batch |
| A composite's pre-fanout or a refusal event, stored by the inbox's handler commit | no |
| A direct `IEventStore.AppendAsync` | no |
| A producer built before migration 840 | no: it sends no version |

{verified: StreamVersionCheckSqlTests.Store_AWriteNobodyAwaits_IsNotChecked_AndAppendsAsBeforeAsync, StreamVersionCheckSqlTests.Store_AnElementWithNoExpectedVersion_AppendsAsBefore_TheRollingDeployCaseAsync, StreamModelConcurrencyIntegrationTests.AnAppendThatReadNothing_IsNotChecked_AndAppendsAsBeforeAsync}

## Rolling deploys {#rolling-deploys}

The version rides only the call that stores a batch (`store_outbox_messages`'s message array). Nothing new is stored in
`wh_outbox` or `wh_event_store`, and the transport wire is unchanged. A producer built before this one sends no version
and is never checked; migration 840 runs before a new producer sends one.

{verified: StreamVersionCheckSqlTests.Store_TheElementThatCarriesTheVersion_IsNotStoredAnywhereAsync, StreamVersionCheckSqlTests.Store_AnElementWithNoExpectedVersion_AppendsAsBefore_TheRollingDeployCaseAsync}

## Drivers {#drivers}

Both PostgreSQL drivers send the version and turn the store's refusal (SQLSTATE `WHV01`) into
`StreamVersionConflictException`.

{verified: StreamVersionCheckSqlTests.Store_AnAwaitedEventNamingAnOlderVersion_RaisesAndStoresNothingAsync, DapperStreamVersionCheckTests.StoreOutboxMessagesAsync_AnAwaitedEventNamingAnOlderVersion_ThrowsAndStoresNothingAsync, DapperStreamVersionCheckTests.StoreOutboxMessagesAsync_TwoWritesNamingTheSameVersion_ExactlyOneIsStoredAsync}

## Design choices {#design-choices}

| Choice | Why | Locked by |
|---|---|---|
| The version is carried by the handling, never passed by the receptor | The safe append is the one a receptor gets with nothing to remember (gravity) | `StreamModelStreamVersionTests.GetAsync_InAnOpenUnitOfWork_TheUnitsNextEventOnTheStreamNamesTheVersionReadAsync`, `StreamModelConcurrencyIntegrationTests.TwoLocalSendsThatReadTheSameVersion_TheFirstToCommitWins_AndTheOtherCallerGetsTheConflictAsync` |
| The handling spans the body and the cascade of what it returns | A returned event is cascaded after the body ends; it is the most common append | `StreamModelConcurrencyIntegrationTests.TwoLocalSendsThatReadTheSameVersion_TheFirstToCommitWins_AndTheOtherCallerGetsTheConflictAsync` |
| The version is read before the fold | A commit between the two can then only cause a refused append, never a lost update | `RunnerBaseStreamFoldVersionTests.FoldAsync_AskedForTheVersion_ReadsItBeforeTheRowAndTheEventsAsync` |
| The check is in the append statement, under the existing per-stream lock | No extra round trip or write on the hot path, and no window between check and write | `StreamVersionCheckSqlTests.Store_TwoWritesNamingTheSameVersion_ExactlyOneIsStoredAsync` |
| Only the first event of the handling on the stream names the version | The handling's later events follow it in the same write; checking them would count the first as a move | `StreamVersionCheckSqlTests.Store_TheUnitsLaterEventsInTheWrite_FollowTheCheckedOneAsync`, `StreamReadsTests.Stamp_AnEventAlreadyNamingAVersion_KeepsIt_AndChecksTheStreamAsync` |
| A read and its append read one head, `wh_stream_head` | A reader that took another version (the stream's last sequence) would conflict on every append to a stream whose hot events are gone | `StreamVersionCheckSqlTests.Store_AStreamOnlyItsLedgerRowRecords_ReadThroughTheEventStore_ThenAppended_IsStoredAsync`, `RunnerBaseStreamFoldVersionTests.FoldAsync_AskedForTheVersion_ReadsTheHeadTheAppendIsCheckedAgainst_NotTheLastSequenceAsync` |
| The versions reach the append in a transaction-local setting, never a new parameter | Older migrations define the emit chain at five parameters and cannot be edited; a replay of one must replace the chain, never add an overload beside it | `OverloadGuardsCoverEveryDefinitionSiteTests.EveryMultiArityFunction_ClearsItsOverloadsAtEveryDefinitionSiteAsync` |
| Checked only on a write its caller awaits | A background flush carries many callers' messages | `StreamVersionCheckSqlTests.Store_AWriteNobodyAwaits_IsNotChecked_AndAppendsAsBeforeAsync` |
| A conflict through the inbox is a failed attempt, retried | The redelivery reads the stream again, which is the resolution | `StreamModelConcurrencyIntegrationTests.AnInboxDeliveryThatLostTheRace_FailsItsAttempt_AndItsRedeliveryReadsAgainAndAppendsAsync` |
| The strategy withdraws the refused write | It names the same stale version every time | `ImmediateWorkCoordinatorStrategyTests.FlushAsync_RefusedForAStreamThatMoved_TheNextFlushDoesNotWriteTheRefusedWorkAsync`, `ScopedWorkCoordinatorStrategyTests.FlushAsync_RefusedForAStreamThatMoved_DisposalDoesNotWriteTheRefusedWorkAsync` |

## Related

- [Reading a Stream's Model as of Its Latest Events](../perspectives/fold-on-read)
- [Stream version ordering](version-ordering)

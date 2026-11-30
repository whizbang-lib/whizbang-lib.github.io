---
title: Reading a Stream's Model as of Its Latest Events
pageType: concept
version: 1.0.0
category: Core Concepts
order: 5
description: >-
  IStreamModel reads one stream's model as of every event committed to it: the stored row and the position it was
  last applied at, then the stream's later events and the unit of work's pending ones, folded in memory with the
  perspective's own Apply methods. Nothing is written and nothing waits, so a command receptor can validate against
  the events its stream's earlier commands appended before the perspective applies them.
tags: >-
  perspectives, stream model, fold on read, read your writes, command validation, receptors, consistency
codeReferences:
  - src/Whizbang.Core/Perspectives/IStreamModel.cs
  - src/Whizbang.Core/Perspectives/StreamModel.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveStreamFold.cs
  - src/Whizbang.Core/Perspectives/PendingStreamEvent.cs
  - src/Whizbang.Core/Perspectives/PendingStreamEvents.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRunnerBase.StreamFold.cs
  - src/Whizbang.Core/Perspectives/StreamModelReadException.cs
  - src/Whizbang.Core/Perspectives/StreamFoldOptions.cs
  - src/Whizbang.Core/Lenses/ScopeFilterMatcher.cs
  - src/Whizbang.Generators/PerspectiveRunnerRegistryGenerator.cs
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/RunnerBase/RunnerBaseStreamFoldTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/StreamModelTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/StreamModelRegistrationTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/StreamModelReadExceptionTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveStreamModelRegistrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamModels/StreamModelBackToBackIntegrationTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Perspectives/DapperStreamModelTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/StreamModelScopeTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/RunnerBase/RunnerBaseStreamFoldScopeTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Lenses/ScopeFilterMatcherTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamModels/StreamModelScopeIntegrationTests.cs
---

# Reading a Stream's Model as of Its Latest Events

A perspective applies a stream's events after they are committed, on its own worker. A command receptor that reads
the perspective's row through a [lens](../lenses/lenses) therefore reads it as the perspective last wrote it, which
may not hold the events the stream's earlier commands just appended. `IStreamModel<TModel>` reads the model as of
**every** committed event instead.

## The problem {#problem}

A perspective holds a list of rows per stream, and the command receptors enforce a limit on it: at most two rows.
At the limit, a client sends `RemoveRow` and then `AddRow` straight away.

```mermaid{caption="The add is checked against a row the perspective has not updated yet, so a valid pair of commands is refused." tests=["StreamModelBackToBackIntegrationTests.RemoveRowThenAddRow_SentBackToBackAtTheLimit_BothSucceedAsync"]}
sequenceDiagram
    participant Client
    participant Remove as RemoveRowReceptor
    participant Add as AddRowReceptor
    participant Store as Event store
    participant Worker as Perspective worker
    participant Row as Perspective row
    Client->>Remove: RemoveRow(a)
    Remove->>Store: RowRemoved(a) committed
    Client->>Add: AddRow(c)
    Add->>Row: read through a lens: still [a, b]
    Add-->>Client: refused, the list is full
    Worker->>Store: reads RowRemoved(a)
    Worker->>Row: writes [b], too late
```

Waiting for the perspective is not the answer: a wait ties command latency to the perspective's backlog, blocks the
stream while it waits, and times out under load. Reading the event store by hand in every receptor duplicates the
perspective's fold. The stream model reuses the fold instead.

## Using it {#using-it}

Inject `IStreamModel<TModel>` and call `GetAsync` with the message's stream id:

```csharp{title="A command receptor validates against the stream's model" description="AddRowReceptor reads the list through IStreamModel, so it sees the events the stream's earlier commands appended." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["Perspectives", "Stream Model", "Receptors", "Validation"] testFile="StreamModelBackToBackIntegrationTests.cs" testMethod="RemoveRowThenAddRow_SentBackToBackAtTheLimit_BothSucceedAsync" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Data.EFCore.Postgres.Tests/StreamModels/RowListTypes.cs" tests=["StreamModelBackToBackIntegrationTests.RemoveRowThenAddRow_SentBackToBackAtTheLimit_BothSucceedAsync", "StreamModelBackToBackIntegrationTests.AnAddPastTheLimit_SentRightAfterTheAddsThatReachedIt_IsRefusedAsync"]}
public sealed class AddRowReceptor(IStreamModel<RowList> lists) : IReceptor<AddRow, RowAdded> {
  public const int LIMIT = 2;

  public async ValueTask<RowAdded> HandleAsync(AddRow message, CancellationToken cancellationToken = default) {
    var list = await lists.GetAsync(message.ListId, cancellationToken);
    if (list is { Rows.Count: >= LIMIT }) {
      throw new InvalidOperationException($"The list already holds {LIMIT} rows.");
    }
    return new RowAdded { ListId = message.ListId, Row = message.Row };
  }
}
```

There is nothing to register. The generator registers `IStreamModel<TModel>`, scoped, for the model of every
perspective keyed by a single stream ([registration](#registration)). The receptor stays an ordinary inline receptor,
so every local sender keeps finding it.

`GetAsync` returns null when the stream has no model: no row and no event that creates one, or a stream its last
event purged. It also returns null for a stream the caller's scope does not cover, as a lens read does
([scope](#scope)).

## Scope {#scope}

`GetAsync` applies the caller's scope, the same filter a lens's `DefaultScope` applies: `WhizbangCoreOptions.DefaultQueryScope`
(`Tenant` unless configured) over the ambient scope context. The safe read is the one a receptor gets without thinking
about it, so a command receptor that moves from `ILensQuery<T>.DefaultScope.GetByIdAsync` to the stream model keeps its
tenant isolation.

The read is judged on the scope the stream's row has **after** the folded events, decided the way the perspective will
write it:

| The stream | The scope judged |
|---|---|
| has a stored row | the row's stored scope, which the perspective keeps; the model's `[InheritScope(Always = ...)]` fields and a scope event (`IScopeEvent`, with the perspective's `IPerspectiveScopeFor`) change it as they will on the row |
| has no row yet | the scope of the committed and pending events that create it, filtered by `[InheritScope]` |

| Read under `Tenant` scope | Result |
|---|---|
| a stream the caller's tenant wrote, or a row it owns | the model |
| a stream another tenant wrote, or a row another tenant owns | null |
| a row with no stored tenant | null, as the lens reads it |
| no scope context established, or one without a tenant | `InvalidOperationException`, as the lens throws, before anything is read |

A store whose apply read carries no scope (a custom store that tracks no row versions) cannot show that a row is the
caller's, so a scoped read answers null.

{verified: StreamModelScopeIntegrationTests.AStreamAnotherTenantWrote_IsNoneThroughGetAsync_AndGetUnscopedAsyncReadsItAsync, StreamModelScopeIntegrationTests.AStoredRowOfAnotherTenant_IsNone_AsTheLensReadsItAsync, StreamModelScopeIntegrationTests.AStoredRowWithNoTenant_IsNone_AsTheLensReadsItAsync, RunnerBaseStreamFoldScopeTests.FoldAsync_AnExistingRowKeepsItsTenant_ALaterEventOfAnotherTenantDoesNotMoveItAsync, RunnerBaseStreamFoldScopeTests.FoldAsync_ATenantTheModelInheritsAlways_FollowsTheLatestEventAsync, RunnerBaseStreamFoldScopeTests.FoldAsync_AScopeEvent_SetsTheScopeTheReadIsJudgedOnAsync, RunnerBaseStreamFoldScopeTests.FoldAsync_PendingEventsOfAnotherTenant_AreNone_AndTheirOwnerSeesThemAsync, RunnerBaseStreamFoldScopeTests.FoldAsync_AStoreThatReadsNoScope_AnswersAScopedReadWithNoneAsync, StreamModelScopeTests.GetAsync_WithNoScopeContext_RefusesBeforeReading_AndNamesTheUnscopedReadAsync, DapperStreamModelTests.GetAsync_ARowOfAnotherTenant_IsNone_AndItsTenantAndGetUnscopedAsyncReadItAsync}

### Reading across scopes {#reading-across-scopes}

System work that must see every tenant's streams calls `GetUnscopedAsync`, which folds the same way and applies no
scope:

```csharp{title="System work reads a stream whatever its tenant" description="GetUnscopedAsync is the explicit read across scopes; GetAsync, the shorter call, is scoped." framework="NET10" category="Perspectives" difficulty="INTERMEDIATE" tags=["Perspectives", "Stream Model", "Scope", "Multi-tenancy"] testFile="StreamModelScopeIntegrationTests.cs" testMethod="AStreamAnotherTenantWrote_IsNoneThroughGetAsync_AndGetUnscopedAsyncReadsItAsync" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Data.EFCore.Postgres.Tests/StreamModels/StreamModelScopeIntegrationTests.cs" tests=["StreamModelScopeIntegrationTests.AStreamAnotherTenantWrote_IsNoneThroughGetAsync_AndGetUnscopedAsyncReadsItAsync", "StreamModelScopeTests.GetUnscopedAsync_HandsTheFoldNoScope_WhateverTheCallersScopeAsync"]}
var lists = scope.ServiceProvider.GetRequiredService<IStreamModel<RowList>>();
var asCaller = await lists.GetAsync(listId);          // null for another tenant's stream
var anyTenant = await lists.GetUnscopedAsync(listId); // the model, whatever its tenant
```

A host whose `DefaultQueryScope` is `Global` reads every stream through `GetAsync` too, as its lenses do.

:::updated
`GetAsync` read every stream whatever its tenant until [#2674](https://github.com/whizbang-lib/whizbang/issues/2674). A
call that relied on that, or that runs with no scope context, calls `GetUnscopedAsync` or establishes the caller's scope.
:::

## How the read works {#how-the-read-works}

```mermaid{caption="The read starts from the row's own position, reads the stream's later events and the unit of work's pending ones, and folds them in memory with the perspective's Apply methods." tests=["RunnerBaseStreamFoldTests.FoldAsync_FoldsTheEventsAfterTheRowsPosition_OntoTheStoredRowAsync", "RunnerBaseStreamFoldTests.FoldAsync_FoldsThePendingEventsAfterTheCommittedOnesAsync", "RunnerBaseStreamFoldTests.FoldAsync_WritesNothingAsync"]}
flowchart LR
    Row["Stored row<br/>+ last-applied event and commit sequence"] --> Read["Events after that position<br/>(by stream version)"]
    Read --> Filter["Drop any the row's<br/>commit sequence covers"]
    Filter --> Pending["Then the unit of work's<br/>uncommitted events"]
    Pending --> Fold["Apply each in memory<br/>(generated Apply)"]
    Fold --> Model["Model as of every<br/>committed event"]
```

1. **The row and its position, as one pair.** The row's version and recorded position are read, then its model, then
   the version again. A writer that commits between the reads moves the version and the pair is read again, because a
   model newer than its position would fold the newer events a second time. After five attempts the read fails with a
   [transient error](#when-the-read-fails).
2. **The row's own position, never the cursor.** The perspective's cursor can lag the row write; the row says exactly
   which event it holds. A row that records no position is ignored and the stream is folded from its start.
3. **The stream's later events.** The perspective's event types, read after the row's event by stream version, the
   read the perspective worker makes. One the row's commit sequence already covers is dropped, with the same
   idempotency rule the live apply uses.
4. **The unit of work's pending events.** See [pending events](#pending-events).
5. **The fold.** Each event goes through the perspective's generated Apply, exactly as on the live path: a returned
   model replaces the current one, a soft delete keeps it, a purge removes it, and after a purge only a resurrect
   recreates it.

Nothing is written, no apply lock is taken, no lifecycle stage fires, and nothing waits for the perspective worker or
depends on which instance runs it.

## Pending events {#pending-events}

A step that commits its effects atomically holds the events it emitted in an ambient outbox collector until its
commit (the inbox commit of a composite's pre-fanout, for example). Those events are this unit of work's own and are
not in the event store yet, so the read folds them after the committed ones, in the order they were emitted. One that
is already committed is folded once. Flushing them early to make them readable would break the commit's atomicity, so
the read never does.

A receptor invoked locally from another one sees what the outer receptor holds as well: the read walks every open
collector, outermost first, so a nested read of the same stream includes the outer receptor's events.

An event dispatched outside such a unit is written through the work coordinator as it is emitted. With the default
`Scoped` strategy, and with `Immediate`, it is in the event store before the dispatch returns, so the next command's
read finds it there.

## Registration {#registration}

The perspective runner generator registers one `IStreamModel<TModel>` for each model that exactly one perspective
keyed by a single stream maintains, over that perspective's generated runner:

| The model is maintained by | Stream model |
|---|---|
| one `IPerspectiveFor` or `IPerspectiveWithActionsFor` perspective | registered |
| a global (`IGlobalPerspectiveFor`) perspective, or one that is also global | none: its rows are keyed by a partition, not a stream |
| two or more perspectives | none: each has its own fold, and neither is the model's |
| a perspective whose model has no `[StreamId]` | none: no runner folds it |

A request for a model with none is reported at build time as [WHIZ901](../../operations/diagnostics/whiz901).

## When the read fails {#when-the-read-fails}

`GetAsync` throws `StreamModelReadException` when an Apply throws while a newer event is folded, or when the row
changed under every read. It carries the model type, the stream id, and the event whose Apply threw.

The read is transient: it never answers with the stored row instead, because that row may not hold the stream's
latest events, and a command decided on it could be refused or accepted wrongly. A message received through the
inbox is retried, like any other receptor failure; a local caller of `SendAsync` gets the exception.

The live apply skips an event whose Apply throws and moves on. The read does not, for the same reason.

## Drivers {#drivers}

The read uses only the perspective store's row read (`ReadForApplyAsync`, `GetByStreamIdAsync`,
`GetMetadataByStreamIdAsync`) and the event store's polymorphic read, so it works on both drivers:

- **EF Core** (PostgreSQL): the row version is the row's `xmin`.
- **Dapper** (PostgreSQL): the same version, read by the Dapper store.

A store that tracks no row versions (the in-memory one) is read model first and position second, with no check that
the two belong together. It has a single writer in practice, so this matters only for a custom store.

## Which read to use {#which-read}

| Read | Use it for |
|---|---|
| `IStreamModel<TModel>.GetAsync(streamId)` | a receptor deciding on its own stream: validation, limits, existence checks, under the caller's scope |
| `IStreamModel<TModel>.GetUnscopedAsync(streamId)` | system work deciding on a stream whatever its tenant |
| `ILensQuery<TModel>` | queries across streams, lists, search, anything shown to a user |
| `[AwaitPerspectiveSync]` | an **event** receptor that must see the perspective after its event is applied |

On a command receptor `[AwaitPerspectiveSync]` does not wait before a local send, and holds an inbox delivery until the
perspective catches up; it is reported there as [WHIZ903](../../operations/diagnostics/whiz903). A receptor that reads its own stream through a lens
is reported as [WHIZ902](../../operations/diagnostics/whiz902).

## Limits {#limits}

- **Several instances sending to one stream locally.** Inbox delivery runs a stream's messages one at a time, so two
  commands for one stream received through the inbox are checked and written in order. Two local `SendAsync` calls for
  one stream on different instances both read the same model; the read carries the stream's version to the handling's
  append, so exactly one of them commits and the other's caller gets `StreamVersionConflictException`
  ([optimistic concurrency](../event-store/optimistic-concurrency)).
- **Pending events come from the open unit of work only.** The read folds the events an ambient outbox collector
  holds, and nothing a work coordinator strategy has queued. With the `Scoped` strategy (the default) an event is
  written before its dispatch returns, so the next command's read finds it in the event store. With the `Interval` or
  `Batch` strategy an event is written when the strategy flushes, and a read in between does not see it: keep the
  `Scoped` strategy where a command's check depends on the command sent just before it. Reading a singleton strategy's
  queue would race its flush, which takes the events out of the queue before they are in the store.
- **Only `GetAsync`.** A lens query (`Query`) cannot be folded, so the stream model is a separate read rather than a
  consistent mode of `ILensQuery`.

## Design choices {#design-choices}

| Choice | Why | Locked by |
|---|---|---|
| A generated fold on read, registered for every single-stream perspective | The safe read is the one an author reaches for with nothing to wire (gravity): no helper to remember, no fold written by hand | `StreamModelRegistrationTests.AddPerspectiveRunners_RegistersTheStreamModelOfASingleStreamPerspective_ScopedAsync`, `PerspectiveStreamModelRegistrationTests.Generator_ASingleStreamPerspective_RegistersItsStreamModelOverItsRunnerAsync` |
| Back-to-back `RemoveRow` then `AddRow` at the limit both succeed | The issue's scenario, end to end with no perspective worker running, so only the fold can see the first event | `StreamModelBackToBackIntegrationTests.RemoveRowThenAddRow_SentBackToBackAtTheLimit_BothSucceedAsync` |
| Nothing is written and nothing waits | A read that waited would tie command latency to the perspective's backlog; one that wrote would race the worker | `RunnerBaseStreamFoldTests.FoldAsync_WritesNothingAsync` |
| The read starts from the row's own position, not the cursor | The cursor can lag the row write | `RunnerBaseStreamFoldTests.FoldAsync_FoldsTheEventsAfterTheRowsPosition_OntoTheStoredRowAsync`, `RunnerBaseStreamFoldTests.FoldAsync_SkipsAnEventTheRowsCommitSequenceAlreadyCoversAsync` |
| The row and its position are read as one pair, re-read when the row moves | A model newer than its position would fold the newer events twice | `RunnerBaseStreamFoldTests.FoldAsync_ARowThatMovesWhileItIsRead_IsReadAgainAsync`, `RunnerBaseStreamFoldTests.FoldAsync_ARowThatMovesUnderEveryRead_ThrowsATransientReadErrorAsync` |
| Pending events are the open unit of work's only, so a back-to-back check relies on the `Scoped` strategy writing each event before its dispatch returns | A batching strategy's queue empties before the store holds its events, so reading it would race the flush | `StreamModelTests.GetAsync_WithNoUnitOfWorkOpen_PassesNoPendingEventsAsync`, `StreamModelBackToBackIntegrationTests.RemoveRowThenAddRow_SentBackToBackAtTheLimit_BothSucceedAsync` |
| The unit of work's pending events are folded, never flushed early | Flushing would break the commit's atomicity | `StreamModelTests.GetAsync_PassesTheOpenUnitOfWorksEventsOfThisStream_InTheOrderTheyWereEmittedAsync`, `RunnerBaseStreamFoldTests.FoldAsync_APendingEventAlreadyCommitted_IsFoldedOnceAsync` |
| Only models keyed by a single stream; others get a build warning | A global model is keyed by a partition, and a shared model has two folds | `PerspectiveStreamModelRegistrationTests.Generator_AGlobalPerspective_RegistersNoStreamModelAsync`, `PerspectiveStreamModelRegistrationTests.Generator_TwoPerspectivesOfOneModel_RegisterNoStreamModelForItAsync`, `StreamModelRequestAnalyzerTests.Analyzer_AGlobalPerspectivesModel_ReportsWHIZ901NamingThePerspectiveAsync` |
| An Apply that fails during the read is a transient error, never the stored row | A command decided on a stale model is the bug the read exists to prevent | `RunnerBaseStreamFoldTests.FoldAsync_AnApplyThatThrows_ThrowsATransientReadErrorNamingTheStreamAsync` |
| `[AwaitPerspectiveSync]` on a command receptor is a build warning pointing to the stream model, not a new waiting mode | A local send does not wait, and a wait before a command ties its latency to the backlog and holds the stream | `PerspectiveSyncOnCommandReceptorAnalyzerTests.Analyzer_OnACommandReceptor_ReportsWHIZ903AtTheAttributeAsync` |
| A lens read of the receptor's own stream is a build warning | The easy read is the stale one; the analyzer points to the right one | `OwnStreamLensReadAnalyzerTests.Analyzer_AReceptorReadingItsMessagesStreamThroughTheDefaultScope_ReportsWHIZ902Async` |
| A sync with no event types listed waits for the perspective's events | It used to track nothing and return at once | `SyncEventTypeRegistryGeneratorTests.Generator_NoEventTypesListed_RegistersTheEventsThePerspectiveAppliesAsync`, `ReceptorInvokerTests.InvokeAsync_CommandSync_WithoutEventTypes_DoesNotWaitForTheCommandsOwnIdAsync` |
| The read carries the stream's version to the handling's append, which the store checks | Two handlings that read the same version must not both append | `StreamModelConcurrencyIntegrationTests.TwoLocalSendsThatReadTheSameVersion_TheFirstToCommitWins_AndTheOtherCallerGetsTheConflictAsync` ([optimistic concurrency](../event-store/optimistic-concurrency)) |
| `GetAsync` applies the caller's scope by default, judged on the row's scope after the folded events | A receptor moving from a scoped lens read must keep its tenant isolation; the safe read is the shorter call (gravity) | `StreamModelScopeIntegrationTests.AStreamAnotherTenantWrote_IsNoneThroughGetAsync_AndGetUnscopedAsyncReadsItAsync`, `StreamModelScopeTests.GetAsync_HandsTheFoldTheCallersTenant_WhenNothingIsConfiguredAsync` |
| A stream model and a lens agree on what is visible | One rule for in-memory and SQL scope checks | `StreamModelScopeIntegrationTests.AStoredRowOfAnotherTenant_IsNone_AsTheLensReadsItAsync`, `ScopeFilterMatcherTests` |
| `GetUnscopedAsync` is a separate, explicitly named read | Crossing tenants is a decision the code must state | `StreamModelScopeTests.GetUnscopedAsync_HandsTheFoldNoScope_WhateverTheCallersScopeAsync` |
| Both drivers | The read uses only the store and event store contracts | `StreamModelBackToBackIntegrationTests` (EF Core), `DapperStreamModelTests.GetUnscopedAsync_FoldsTheEventsAfterTheStoredRowsPosition_OntoTheRowAsync` (Dapper) |

## Related

- [Perspective Sync](perspective-sync)
- [Lenses](../lenses/lenses)
- [Receptors](../receptors/receptors)
- [WHIZ901](../../operations/diagnostics/whiz901), [WHIZ902](../../operations/diagnostics/whiz902), [WHIZ903](../../operations/diagnostics/whiz903)

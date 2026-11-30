---
title: 'WHIZ902: Receptor reads its own stream through a lens'
pageType: troubleshooting
description: >-
  Warning when a receptor's handler reads its own message's stream through a lens (GetByIdAsync with the message's
  stream id). The lens answers with the row as the perspective last wrote it, which can miss the events the stream's
  earlier messages appended; IStreamModel reads the model as of every committed event.
version: 1.0.0
category: Diagnostics
severity: Warning
tags:
  - diagnostics
  - receptors
  - lenses
  - stream-model
  - analyzer
codeReferences:
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
  - src/Whizbang.Generators/Analyzers/OwnStreamLensReadAnalyzer.cs
  - src/Whizbang.Generators/Analyzers/StreamModelShapes.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/OwnStreamLensReadAnalyzerTests.cs
---

# WHIZ902: Receptor reads its own stream through a lens

**Severity**: Warning
**Category**: Receptor Safety (`Whizbang.ReceptorSafety`)

## Description

A perspective applies a stream's events after they are committed, so a lens read of a receptor's own stream can miss
the events its earlier messages appended. A command validated against that row can be refused although it is valid,
or accepted although it is not ([the problem](../../fundamentals/perspectives/fold-on-read#problem)).

`OwnStreamLensReadAnalyzer` reports WHIZ902 at a call that matches all of these:

- the method is `GetByIdAsync` on a type in `Whizbang.Core.Lenses` (`ILensQuery<T>`, its `DefaultScope` and `Scope(...)`
  access, the multi-model `GetByIdAsync<T>`);
- the call is in the receptor's handler: `HandleAsync` or `Handle` of a class that implements `IReceptor<...>` or
  `ISyncReceptor<...>`, whose first parameter is the message it receives;
- the id is the message's stream id: its `[StreamId]` property, that property's `.Value` for a strongly typed id, or
  `StreamId` of a message that implements `IHasStreamId`;
- the receptor can fire before the perspectives have applied the message: it has no `[FireAt]` (its default stage), or
  at least one of its `[FireAt]` stages is not one of the stages below.

A helper method the handler passes the message to is not judged, nor is a read of any other id.

### Receptors that fire after the perspectives

At these stages the perspectives have applied the event, so the lens row already holds the stream's latest events and
WHIZ902 is not reported for a receptor whose every `[FireAt]` stage is one of them:

| Stage family | Stages |
|---|---|
| PostPerspective | `PostPerspectiveDetached`, `PostPerspectiveInline` |
| PostAllPerspectives | `PostAllPerspectivesDetached`, `PostAllPerspectivesInline` |
| PostLifecycle | `PostLifecycleDetached`, `PostLifecycleInline` |

A receptor that also fires at an earlier stage (`[FireAt(LifecycleStage.PostInboxDetached)]` beside
`[FireAt(LifecycleStage.PostAllPerspectivesDetached)]`, say) is still reported: its read at the earlier stage can miss
the latest events. A `#pragma warning disable WHIZ902` added for a receptor that fires only after the perspectives can be
removed.

{verified: OwnStreamLensReadAnalyzerTests.Analyzer_AReceptorFiredAfterThePerspectivesApplied_ReportsNothingAsync, OwnStreamLensReadAnalyzerTests.Analyzer_AReceptorFiredOnlyAtStagesAfterThePerspectives_ReportsNothingAsync, OwnStreamLensReadAnalyzerTests.Analyzer_AReceptorFiredBeforeThePerspectivesApplied_ReportsWHIZ902Async, OwnStreamLensReadAnalyzerTests.Analyzer_AReceptorWithoutFireAt_FiresAtItsDefaultStageAndReportsWHIZ902Async, OwnStreamLensReadAnalyzerTests.Analyzer_AReceptorFiredBothBeforeAndAfterThePerspectives_ReportsWHIZ902Async}

:::updated
WHIZ902 was reported at every stage, so a receptor fired at `PostAllPerspectivesDetached` had to suppress a read that
is current by design ([#2673](https://github.com/whizbang-lib/whizbang/issues/2673)).
:::

## Diagnostic Message

```text
Receptor '{Receptor}' reads the stream of {Message}.{Property} through a lens, which may not hold that stream's latest events yet. Inject IStreamModel<{Model}> and call GetAsync to read the model as of every committed event, scoped to the caller as the lens's default scope is.
```

## How to Fix

Inject `IStreamModel<TModel>` and read the model with `GetAsync(message.StreamId)`. `GetAsync` applies the caller's scope
as the lens's default scope does, so the fix never widens what the receptor can read: another tenant's stream still reads
as null ([scope](../../fundamentals/perspectives/fold-on-read#scope)). System work that reads across tenants calls
`GetUnscopedAsync` instead.

{verified: OwnStreamLensReadAnalyzerTests.Analyzer_AReceptorReadingItsMessagesStreamThroughTheDefaultScope_ReportsWHIZ902Async, StreamModelScopeIntegrationTests.AStoredRowOfAnotherTenant_IsNone_AsTheLensReadsItAsync}

### Before (causes WHIZ902)

```csharp{title="A receptor reads its own stream through a lens (causes WHIZ902)" description="The lens row may not hold the stream's latest events." framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Receptors", "Lenses", "WHIZ902"] testFile="OwnStreamLensReadAnalyzerTests.cs" testMethod="Analyzer_AReceptorReadingItsMessagesStreamThroughTheDefaultScope_ReportsWHIZ902Async" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/Analyzers/OwnStreamLensReadAnalyzerTests.cs" tests=["OwnStreamLensReadAnalyzerTests.Analyzer_AReceptorReadingItsMessagesStreamThroughTheDefaultScope_ReportsWHIZ902Async"]}
public class AddRowReceptor(ILensQuery<RowsModel> rows) : IReceptor<AddRow> {
  public async ValueTask HandleAsync(AddRow message, CancellationToken cancellationToken = default) {
    _ = await rows.DefaultScope.GetByIdAsync(message.ListId, cancellationToken);
  }
}
```

### After (no diagnostic)

```csharp{title="A receptor reads its own stream's model" description="IStreamModel folds the stream's latest events onto the stored row." framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Receptors", "Stream Model", "WHIZ902"] testFile="StreamModelBackToBackIntegrationTests.cs" testMethod="RemoveRowThenAddRow_SentBackToBackAtTheLimit_BothSucceedAsync" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Data.EFCore.Postgres.Tests/StreamModels/RowListTypes.cs" tests=["StreamModelBackToBackIntegrationTests.RemoveRowThenAddRow_SentBackToBackAtTheLimit_BothSucceedAsync"]}
public class AddRowReceptor(IStreamModel<RowList> lists) : IReceptor<AddRow, RowAdded> {
  public async ValueTask<RowAdded> HandleAsync(AddRow message, CancellationToken cancellationToken = default) {
    var list = await lists.GetAsync(message.ListId, cancellationToken);
    // decide on the list as of every committed event
    return new RowAdded { ListId = message.ListId, Row = message.Row };
  }
}
```

## Related

- [Reading a Stream's Model as of Its Latest Events](../../fundamentals/perspectives/fold-on-read)
- [Lenses](../../fundamentals/lenses/lenses)
- [WHIZ901](whiz901), [WHIZ903](whiz903)

---
title: 'WHIZ047: Saga Projection Does Not Apply How A Run Ends'
pageType: troubleshooting
description: >-
  Warning reported when a perspective over a saga run (a model deriving BaseSagaModel) has no Apply for
  SagaClosedEvent, SagaCanceledEvent or SagaAbandonedEvent. Without them the row keeps showing an ended run as
  running, and a rebuild after the run's progress is reclaimed reconstructs nothing.
version: 1.0.0
category: Diagnostics
severity: Warning
tags:
  - diagnostics
  - sagas
  - perspectives
  - closing
  - cancel
  - abandon
codeReferences:
  - src/Whizbang.Generators/Analyzers/SagaProjectionClosingAnalyzer.cs
  - src/Whizbang.Sagas/Helpers/SagaApplyHelper.cs
  - src/Whizbang.Sagas/Models/BaseSagaModel.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Sagas/SagaProjectionClosingAnalyzerTests.cs
---

# WHIZ047: Saga Projection Does Not Apply How A Run Ends

**Severity**: Warning
**Category**: Whizbang.Sagas

## Description

{verified: SagaProjectionClosingAnalyzerTests.SagaProjection_ApplyingNoneOfTheEnds_WarnsOncePerEventAtThePerspectiveAsync, SagaProjectionClosingAnalyzerTests.SagaProjection_MissingOnlyTheAbandonment_WarnsAboutTheAbandonmentAloneAsync, SagaProjectionClosingAnalyzerTests.SagaProjection_ModelDerivingTheBaseIndirectly_IsReportedAsync, SagaProjectionClosingAnalyzerTests.SagaProjection_EndListedOnlyByAMarker_IsReportedAsync}

A saga run ends by completion, cancel or abandonment, and then its books close. A perspective whose model derives
`BaseSagaModel` (directly or through a class of your own) is a projection of saga runs, and it must apply the three
framework events that say how a run ended:

| Event | What it says | Apply it with |
|---|---|---|
| `SagaCanceledEvent` | A caller canceled the run; it is rolled back | `SagaApplyHelper.TrackCanceled` |
| `SagaAbandonedEvent` | The run reached its `AbandonAfter` with no outcome; it is rolled back | `SagaApplyHelper.TrackAbandoned` |
| `SagaClosedEvent` | The run's books closed: everything of record about it | `SagaApplyHelper.TrackClosed` |

The build warns once for each one the perspective does not apply, at the perspective:

```text
Perspective 'ImportCatalogRunProjection' projects saga runs into 'ImportCatalogRun' but has no Apply for 'SagaClosedEvent', so a run that is closed never shows it on 'ImportCatalogRun'. List 'SagaClosedEvent' under IPerspectiveFor<ImportCatalogRun, ...> and call SagaApplyHelper.TrackClosed from its Apply.
```

Without them the row keeps showing an ended run as running. And once a closed run's progress is reclaimed, the closing
event is all that remains on its stream, so a projection that does not apply it rebuilds nothing for that run.

An event listed only through the `IPerspectiveBase` marker has no `Apply` the runner calls (WHIZ117), so it counts as
not applied here too. An abstract perspective is not reported; the concrete one that derives it is.

## How to fix

List the three events under `IPerspectiveFor` (or `IPerspectiveWithActionsFor`) and apply each with its helper:

```csharp{title="A saga projection that applies how a run ends" category="Sagas" tests=["SagaProjectionClosingAnalyzerTests.SagaProjection_ApplyingEveryEnd_IsNotReportedAsync"]}
public class ImportCatalogRunProjection
    : IPerspectiveFor<ImportCatalogRun, SagaCanceledEvent, SagaAbandonedEvent, SagaClosedEvent> {

  public ImportCatalogRun Apply(ImportCatalogRun currentData, SagaCanceledEvent eventData) {
    SagaApplyHelper.TrackCanceled(currentData, eventData);
    return currentData;
  }

  public ImportCatalogRun Apply(ImportCatalogRun currentData, SagaAbandonedEvent eventData) {
    SagaApplyHelper.TrackAbandoned(currentData, eventData);
    return currentData;
  }

  public ImportCatalogRun Apply(ImportCatalogRun currentData, SagaClosedEvent eventData) {
    SagaApplyHelper.TrackClosed(currentData, eventData);
    return currentData;
  }
}
```

The sample `samples/SagaClosingTheBooks` shows a whole saga projection that applies every ending.

## Why a warning and not an error

Correctness never depends on the projection: the framework's claims decide how a run ended, refuse its late work and
gate the reclaim of its progress. The warning keeps what your users see, and what a rebuild produces, true to those
claims. Like any warning, it can be raised to an error with `<WarningsAsErrors>WHIZ047</WarningsAsErrors>`.

## Related

- [Closing the books: projections apply every end](../../fundamentals/sagas/closing-the-books.md#projections-apply-every-end)
- [Error reference](error-reference.md)

---
title: 'WHIZ901: No stream model exists for this model'
pageType: troubleshooting
description: >-
  Warning when code asks for IStreamModel<TModel> of a model the generator registers no stream model for: a global
  perspective's model, a model more than one perspective maintains, a model with no [StreamId], or a model no
  perspective maintains. The request would fail when it is resolved.
version: 1.0.0
category: Diagnostics
severity: Warning
tags:
  - diagnostics
  - perspectives
  - stream-model
  - analyzer
codeReferences:
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
  - src/Whizbang.Generators/Analyzers/StreamModelRequestAnalyzer.cs
  - src/Whizbang.Generators/Analyzers/StreamModelShapes.cs
  - src/Whizbang.Generators/PerspectiveRunnerRegistryGenerator.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/StreamModelRequestAnalyzerTests.cs
---

# WHIZ901: No stream model exists for this model

**Severity**: Warning
**Category**: Receptor Safety (`Whizbang.ReceptorSafety`)

## Description

A [stream model](../../fundamentals/perspectives/fold-on-read) folds one stream's events onto the row of the one
perspective keyed by that stream. The generator registers `IStreamModel<TModel>` only for a model exactly one such
perspective maintains, with a `[StreamId]` property. `StreamModelRequestAnalyzer` reports WHIZ901 wherever code asks
for one that is not registered: a constructor or method parameter, a field, a property, or a generic method's type
argument such as `GetRequiredService<IStreamModel<TModel>>()`.

The reasons it names:

| Reason | Why there is no stream model |
|---|---|
| it is the model of the global perspective `P` | a global perspective keys its rows by a partition, not a stream |
| N perspectives maintain it | each has its own fold, and neither is the model's |
| it has no `[StreamId]` property | no runner folds it |
| no perspective in this project maintains it | there is nothing to fold |

A model declared in another assembly and maintained by no perspective in this one is not reported: the assembly that
holds its perspective registers its stream model.

## Diagnostic Message

```text
IStreamModel<{Model}> is not registered: {reason}. Read it through a lens instead, or give it a single-stream perspective of its own.
```

## How to Fix

- Read the model through a [lens](../../fundamentals/lenses/lenses) when it is not keyed by the receptor's stream.
- Or give the data a single-stream perspective of its own, keyed by the stream the receptor decides on.

```csharp{title="A request for a global perspective's stream model (WHIZ901)" description="OwnerModel is maintained by a global perspective, so it has no stream model." framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Perspectives", "Stream Model", "WHIZ901"] testFile="StreamModelRequestAnalyzerTests.cs" testMethod="Analyzer_AGlobalPerspectivesModel_ReportsWHIZ901NamingThePerspectiveAsync" githubUrl="https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Generators.Tests/Analyzers/StreamModelRequestAnalyzerTests.cs" tests=["StreamModelRequestAnalyzerTests.Analyzer_AGlobalPerspectivesModel_ReportsWHIZ901NamingThePerspectiveAsync", "StreamModelRequestAnalyzerTests.Analyzer_TheModelOfOneSingleStreamPerspective_ReportsNothingAsync"]}
public class OwnerPerspective : IGlobalPerspectiveFor<OwnerModel, string, RowAdded> {
  public string GetPartitionKey(RowAdded @event) => @event.Owner;
  public OwnerModel Apply(OwnerModel currentData, RowAdded @event) => currentData;
}

// WHIZ901: it is the model of the global perspective OwnerPerspective
public class Reader(IStreamModel<OwnerModel> owners) { }
```

## Related

- [Reading a Stream's Model as of Its Latest Events](../../fundamentals/perspectives/fold-on-read)
- [Multi-Stream Perspectives](../../fundamentals/perspectives/multi-stream)
- [WHIZ902](whiz902), [WHIZ903](whiz903)

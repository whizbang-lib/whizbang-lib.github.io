---
title: 'WHIZ194: Keyed perspective cannot be generated'
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Error diagnostic when a keyed perspective (IRouteOne / IRouteMany) or its model is declared in a way the generator
  cannot build a runner for: a missing stream id or row key, a gap in the row-key orders, an unsupported key type, a
  missing or mismatched RowKey method, or key properties the framework cannot set.
tags:
  - diagnostics
  - perspectives
  - keyed-perspectives
  - generator
codeReferences:
  - src/Whizbang.Generators/KeyedPerspectiveRunnerGenerator.cs
  - src/Whizbang.Generators.Shared/Models/KeyedModelDiscovery.cs
  - src/Whizbang.Generators/DiagnosticDescriptors.cs
testReferences:
  - tests/Whizbang.Generators.Tests/KeyedPerspectiveRunnerGeneratorTests.cs
---

# WHIZ194: Keyed perspective cannot be generated

**Severity**: Error
**Category**: Keyed perspectives (`Whizbang.SourceGeneration`)

## Description

A [keyed perspective](../../fundamentals/perspectives/keyed-perspectives) projects one stream into many rows. The
generator builds its runner, its table and its typed lookups from the model's `[StreamId]` and `[RowKey]` properties and
from the perspective's `RowKey` methods. When one of them is missing or cannot be used, it generates no runner for the
perspective and reports why.

## Diagnostic Message

```text
Keyed perspective '{Perspective}' over '{Model}' cannot be generated: {Reason}
```

The reason is one of:

| Reason | Fix |
|---|---|
| The model has no `[StreamId]` property | Mark the property that holds the owning stream's id with `[StreamId]` |
| The `[StreamId]` property is not a `Guid` | Make the stream id a `Guid` |
| The model has no `[RowKey]` property | Mark each row-key part with `[RowKey(Order = n)]` |
| The `[RowKey]` orders are not 1, 2, 3 ... | Number the parts from 1 with no gap or repeat |
| A key part's type is not supported | Use a non-nullable `Guid`, `string`, `int`, `long`, an enumeration, or a strongly typed id over one of them (a `[WhizbangId]`, or a public `Value` and a static `From`) |
| No `RowKey({Event})` method | Add `public <key> RowKey({Event} e)` beside the `IRouteOne` implementation |
| `RowKey({Event})` returns the wrong type | Return the key part, or a tuple of the parts in `[RowKey]` order |
| The tuple's elements are not named after the parts | Name each element after its `[RowKey]` property, in order: `(Guid LevelId, Guid CriterionId)` |
| The key properties cannot be set | Make the model a record, or give the key properties a setter |
| The model has no accessible parameterless constructor | Add one: a new row is created with defaults |
| The model declares a `[PhysicalField]` or `[VectorField]` | Remove it: promoted fields beside the key parts are not supported on a keyed model yet |
| The perspective keys more than one model | Split it into one perspective per model |
| The perspective also implements `IPerspectiveFor`, `IPerspectiveWithActionsFor` or `IGlobalPerspectiveFor` | Route every event with `IRouteOne` or `IRouteMany` |

## How to Fix

For the tuple-naming reason, the code fix **Name the RowKey tuple after the key parts** names each element of the
perspective's tuple-returning `RowKey` methods after its part. The other reasons need a decision, so they have no code fix.

### Before (causes WHIZ194)

```csharp{title="WHIZ194: before" description="An IRouteOne event with no RowKey method" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Perspectives", "Keyed", "WHIZ194"] tests=["KeyedPerspectiveRunnerGeneratorTests.Generator_ARouteOneWithNoRowKey_ReportsWhiz194AndGeneratesNoRunnerAsync"]}
public sealed class AssignmentRows : IRouteOne<AssignmentRow, AssignmentProposed> {
  public AssignmentRow Apply(AssignmentRow current, AssignmentProposed e) =>
    current with { ProposedLevelId = e.LevelId };
} // WHIZ194: no RowKey(AssignmentProposed)
```

### After (no diagnostic)

```csharp{title="WHIZ194: after" description="The route names its row" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Perspectives", "Keyed", "WHIZ194"] tests=["KeyedPerspectiveRunnerGeneratorTests.Generator_ARouteOneAndARouteMany_RouteEachEventAsync"]}
public sealed class AssignmentRows : IRouteOne<AssignmentRow, AssignmentProposed> {
  public Guid RowKey(AssignmentProposed e) => e.ItemId;
  public AssignmentRow Apply(AssignmentRow current, AssignmentProposed e) =>
    current with { ProposedLevelId = e.LevelId };
}
```

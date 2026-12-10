---
title: 'WHIZ199: Keyed perspective assigns a key property'
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Error diagnostic when a keyed perspective's Apply, or a many-row change's setters, assign the row's [StreamId] or
  [RowKey] property, which the framework writes from the stream and the route.
tags:
  - diagnostics
  - perspectives
  - keyed-perspectives
  - analyzer
codeReferences:
  - src/Whizbang.Generators/Analyzers/KeyedPerspectiveAnalyzer.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/KeyedPerspectiveAnalyzerTests.cs
---

# WHIZ199: Keyed perspective assigns a key property

**Severity**: Error
**Category**: Keyed perspectives (`Whizbang.KeyedPerspectives`)

## Description

A [keyed perspective](../../fundamentals/perspectives/keyed-perspectives)'s row is identified by its stream and its
row-key parts, which together are the table's primary key. The framework writes them: after a one-row `Apply` it puts
the stream id and the routed key back into the row, so an assignment in `Apply` is silently undone. A many-row setter
that changed a key part would move rows between keys, or collide with a row that already has that key.

The analyzer reports any assignment of a `[StreamId]` or `[RowKey]` property of the model in an `IRouteOne` event's
`Apply` (a `with` expression, an object initializer or a plain assignment) and any `SetProperty` of one in an
`IRouteMany` event's `Change`.

## Diagnostic Message

```text
Keyed perspective '{Perspective}' assigns '{Property}', a key property of '{Model}', in {Method}. The framework writes a row's [StreamId] and [RowKey] properties from its stream and its route: remove the assignment.
```

## How to Fix

Remove the assignment; the code fix **Remove the key assignment** does it: it drops the entry from a `with` expression
or an object initializer, removes an assignment statement, or removes the `SetProperty` call from a change's chain. To change which row an event reaches, change its `RowKey`. To move a row to another key, remove
the old row (a many-row `RowsChange.Delete`) and write the new one with a one-row event.

### Before (causes WHIZ199)

```csharp{title="WHIZ199: before" description="An Apply that assigns a row-key part" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Perspectives", "Keyed", "WHIZ199"] tests=["KeyedPerspectiveAnalyzerTests.AnApplyThatAssignsAKeyProperty_ReportsWHIZ199Async"]}
public AssignmentRow Apply(AssignmentRow current, AssignmentProposed e) =>
  current with { ItemId = e.ItemId, ProposedLevelId = e.LevelId }; // WHIZ199: ItemId is a [RowKey]
```

### After (no diagnostic)

```csharp{title="WHIZ199: after" description="The route picks the row; Apply changes only the row's other fields" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Perspectives", "Keyed", "WHIZ199"] tests=["KeyedPerspectiveAnalyzerTests.AnOrdinaryKeyedPerspective_ReportsNothingAsync"]}
public Guid RowKey(AssignmentProposed e) => e.ItemId;

public AssignmentRow Apply(AssignmentRow current, AssignmentProposed e) =>
  current with { ProposedLevelId = e.LevelId };
```

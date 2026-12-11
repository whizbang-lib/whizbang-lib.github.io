---
title: 'WHIZ204: Many-row change reads every row of its stream'
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Info
description: >-
  Informational diagnostic when a keyed perspective's many-row predicate does not filter the model's leading [RowKey]
  part and no field it filters is [Indexed], so the change reads every row of the stream.
tags:
  - diagnostics
  - perspectives
  - keyed-perspectives
  - indexes
  - analyzer
codeReferences:
  - src/Whizbang.Generators/Analyzers/KeyedPerspectiveAnalyzer.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/KeyedPerspectiveAnalyzerTests.cs
---

# WHIZ204: Many-row change reads every row of its stream

**Severity**: Info
**Category**: Keyed perspectives (`Whizbang.KeyedPerspectives`)

## Description

A [keyed perspective](../../fundamentals/perspectives/keyed-perspectives)'s table is keyed by the stream, then the
row-key parts in `[RowKey]` order. A many-row change runs as `UPDATE` or `DELETE ... WHERE id = @stream AND (<predicate>)`,
so a predicate on the leading part is answered by the primary key, and so is a predicate on an `[Indexed]` field.

Any other predicate is still limited to one stream, and checks each of that stream's rows. That is fine for a stream with
a few rows and slow for one with tens of thousands, so the analyzer points it out without failing the build.

## Diagnostic Message

```text
The change of '{Event}' in '{Perspective}' does not filter '{LeadingPart}', the leading row-key part, and none of the fields it filters is [Indexed], so it reads every row of the stream. Filter the leading part, or mark a filtered field [Indexed].
```

## How to Fix

- Filter the leading key part, or
- mark a field the predicate filters `[Indexed]`, or
- order the `[RowKey]` parts so the one the change filters comes first, when the table is new (reordering a deployed
  model's key parts needs a rebuild of the perspective).

### Before (reported)

```csharp{title="WHIZ204: before" description="A many-row predicate on an unindexed field" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Perspectives", "Keyed", "WHIZ204"] tests=["KeyedPerspectiveAnalyzerTests.AManyRowPredicateThatSkipsTheLeadingKeyPart_ReportsWHIZ204Async"]}
public RowsChange<AssignmentRow> Change(LevelRemoved e) =>
  RowsChange.Delete<AssignmentRow>(r => r.ProposedLevelId == e.LevelId); // WHIZ204
```

### After (no diagnostic)

```csharp{title="WHIZ204: after" description="The filtered field is indexed" framework="NET10" category="Diagnostics" difficulty="INTERMEDIATE" tags=["Diagnostics", "Perspectives", "Keyed", "WHIZ204"] tests=["KeyedPerspectiveAnalyzerTests.AManyRowPredicateThatSkipsTheLeadingKeyPart_ReportsWHIZ204Async"]}
public sealed record AssignmentRow {
  [StreamId] public Guid OwnerId { get; init; }
  [RowKey(Order = 1)] public Guid ItemId { get; init; }
  [Indexed] public Guid? ProposedLevelId { get; init; }
}
```

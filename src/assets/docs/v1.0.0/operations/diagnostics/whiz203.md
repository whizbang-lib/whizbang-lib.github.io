---
title: 'WHIZ203: Keyed perspective routes a superseding or ephemeral event to many rows'
pageType: troubleshooting
version: 1.0.0
category: Diagnostics
severity: Error
description: >-
  Error diagnostic when a keyed perspective routes a [Superseding] or ephemeral event with IRouteMany without
  [DangerouslyAllowManyRowRoutesOfReapedEvents]: maintenance deletes older such events, and a replay without them
  derives different rows.
tags:
  - diagnostics
  - perspectives
  - keyed-perspectives
  - superseding-events
  - ephemeral-events
  - analyzer
codeReferences:
  - src/Whizbang.Generators/Analyzers/KeyedPerspectiveAnalyzer.cs
  - src/Whizbang.Core/Attributes/DangerouslyAllowManyRowRoutesOfReapedEventsAttribute.cs
testReferences:
  - tests/Whizbang.Generators.Tests/Analyzers/KeyedPerspectiveAnalyzerTests.cs
---

# WHIZ203: Keyed perspective routes a superseding or ephemeral event to many rows

**Severity**: Error
**Category**: Keyed perspectives (`Whizbang.KeyedPerspectives`)

## Description

A [superseding](../../fundamentals/events/superseding-events) event keeps only the newest event of its key, and an
[ephemeral](../../fundamentals/events/ephemeral-events) event's body is reaped once it is consumed. Both are safe for a
one-row route whose event carries the whole state of its row.

A many-row change (`IRouteMany`) is different: it changes whichever rows match its predicate at the moment it runs. It
is not the whole state of anything, so dropping an older one changes what a [rebuild or rewind](../../fundamentals/perspectives/keyed-perspectives#rebuild-and-rewind)
derives: the rows it changed come out as if it had never happened.

## Diagnostic Message

```text
Keyed perspective '{Perspective}' routes '{Event}', which is {[Superseding] | ephemeral}, to many rows. Maintenance deletes older events of this type, and a rebuild without them derives different rows: route it to one row, make it an ordinary event, or mark the perspective [DangerouslyAllowManyRowRoutesOfReapedEvents] to accept that.
```

## How to Fix

There is no code fix: the three ways out are different decisions.

- Make the event an ordinary (sourced, non-superseding) event, or
- route it to one row with `IRouteOne` when it carries one row's whole state, or
- when losing older changes on a replay is acceptable, mark the perspective
  `[DangerouslyAllowManyRowRoutesOfReapedEvents]`. The name is long on purpose: it is a decision, visible in review.

### Before (causes WHIZ203)

```csharp{title="WHIZ203: before" description="A superseding event routed to many rows" framework="NET10" category="Diagnostics" difficulty="ADVANCED" tags=["Diagnostics", "Perspectives", "Keyed", "WHIZ203"] tests=["KeyedPerspectiveAnalyzerTests.AManyRowRouteOfAReapedEvent_ReportsWHIZ203_UnlessDangerouslyAllowedAsync"]}
[Superseding]
public sealed record LevelRemoved([property: StreamId] Guid OwnerId, Guid LevelId) : IEvent;

public sealed class AssignmentRows : IRouteMany<AssignmentRow, LevelRemoved> { // WHIZ203
  public RowsChange<AssignmentRow> Change(LevelRemoved e) =>
    RowsChange.Delete<AssignmentRow>(r => r.ProposedLevelId == e.LevelId);
}
```

### After (no diagnostic)

```csharp{title="WHIZ203: after" description="An ordinary event routed to many rows" framework="NET10" category="Diagnostics" difficulty="ADVANCED" tags=["Diagnostics", "Perspectives", "Keyed", "WHIZ203"] tests=["KeyedPerspectiveAnalyzerTests.AnOrdinaryKeyedPerspective_ReportsNothingAsync"]}
public sealed record LevelRemoved([property: StreamId] Guid OwnerId, Guid LevelId) : IEvent;

public sealed class AssignmentRows : IRouteMany<AssignmentRow, LevelRemoved> {
  public RowsChange<AssignmentRow> Change(LevelRemoved e) =>
    RowsChange.Delete<AssignmentRow>(r => r.ProposedLevelId == e.LevelId);
}
```

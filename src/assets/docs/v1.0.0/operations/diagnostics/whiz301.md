---
title: 'WHIZ301: A Strict Perspective Has A Collective Event Applied To Its Model'
pageType: troubleshooting
description: >-
  Error diagnostic when a perspective that declares NeverShowsStaleOrder has a
  collective event applied to its model, which no cursor fence can cover.
version: 1.0.0
category: Diagnostics
severity: Error
order: 301
tags: 'diagnostics, perspectives, order-guarantee, collective-events, analyzer'
codeReferences:
  - src/Whizbang.Generators/Analyzers/StrictPerspectiveCollectiveAnalyzer.cs
  - src/Whizbang.Core/Perspectives/StrictPerspectiveCollectiveValidator.cs
  - src/Whizbang.Core/Perspectives/PerspectiveOrderGuarantee.cs
testReferences:
  - tests/Whizbang.Generators.Tests/StrictPerspectiveCollectiveAnalyzerTests.cs
  - tests/Whizbang.Core.Component.Tests/Perspectives/StrictPerspectiveCollectiveValidatorTests.cs
---

# WHIZ301: A Strict Perspective Has A Collective Event Applied To Its Model

**Severity**: Error
**Category**: Perspective Validation

## Description

A perspective that declares `[PerspectiveOrderGuarantee(PerspectiveOrderGuarantee.NeverShowsStaleOrder)]` promises
that a reader never sees a row whose stream has been told it is in the wrong order
([order guarantee](../../fundamentals/perspectives/rewind#order-guarantee)). A collective event cannot keep that promise
for the rows it touches, so the build refuses the pair. The diagnostic is reported on the collective handler.

## Diagnostic Message

```text{title="The message" description="Reported on the collective handler that applies the event to the strict perspective's model" category="Diagnostics" difficulty="BEGINNER" tags=["Diagnostics", "Collective Events"]}
'{perspective}' never shows a stale order (NeverShowsStaleOrder), and '{handler class}' applies the collective event
{event} to its model {model}. A collective is written by predicate over many rows, outside any stream's cursor, so it
cannot keep that guarantee. Remove [PerspectiveOrderGuarantee(PerspectiveOrderGuarantee.NeverShowsStaleOrder)] from
'{perspective}', or apply the change per stream with an ordinary event.
```

## Why

`NeverShowsStaleOrder` rests on one check: every row write of the perspective carries the cursor generation the worker
read, and the write lands only while the stream's cursor still holds it. A write made stale by a rewind asked for
meanwhile lands nowhere, and the worker redoes the stream in replay order.

A collective event is not applied per stream. Its handler returns a specification that the framework runs as one
statement over every row the predicate selects, outside any stream's cursor. There is no generation to check those
writes against, so the guarantee could not hold for the rows a collective touches.

The pair is matched by model, wherever the handler is declared: on the perspective itself or on another class.

```csharp{title="Before (causes WHIZ301)" description="A strict perspective of Order, and a collective handler that applies ArchiveOrders to Order" category="Troubleshooting" difficulty="INTERMEDIATE" tags=["Diagnostics", "Perspectives", "Collective Events"] unverified="counter-example: the pair WHIZ301 refuses; detection verified by StrictPerspectiveCollectiveAnalyzerTests.AStrictPerspective_WhoseModelACollectiveIsAppliedTo_IsAnError_NamingThePerspectiveAndTheEventAsync"}
public record ArchiveOrders : Whizbang.Core.Messaging.CollectiveEventBase { }

[PerspectiveOrderGuarantee(PerspectiveOrderGuarantee.NeverShowsStaleOrder)]
public class OrderView : IPerspectiveFor<Order, OrderPlaced> {
  public Order Apply(Order current, OrderPlaced @event) => current;
}

public class OrderCollectives {
  // WHIZ301 is reported here.
  [CollectiveApplyFor] public ICollectiveSpec<Order> Apply(ArchiveOrders e) => null!;
}
```

{verified: StrictPerspectiveCollectiveAnalyzerTests.AStrictPerspective_WhoseModelACollectiveIsAppliedTo_IsAnError_NamingThePerspectiveAndTheEventAsync, StrictPerspectiveCollectiveAnalyzerTests.AStrictPerspective_DeclaringTheCollectiveHandlerItself_IsAnErrorAsync}

Not reported: a perspective that keeps the default guarantee (`RepairsAfter`, declared or not), a strict perspective of
a model no collective is applied to, and a collective handler of the wrong shape, which the framework never binds
([WHIZ116](whiz116) says why).
{verified: StrictPerspectiveCollectiveAnalyzerTests.APerspectiveThatKeepsTheDefaultGuarantee_IsNotReportedAsync, StrictPerspectiveCollectiveAnalyzerTests.AStrictPerspective_OfAModelNoCollectiveIsAppliedTo_IsNotReportedAsync, StrictPerspectiveCollectiveAnalyzerTests.AMisShapedCollectiveHandler_IsLeftToWhiz116_NotReportedHereAsync}

## The service-wide guarantee

`Whizbang:Workers:Perspective:OrderGuarantee` makes every perspective strict unless it declares otherwise. The build
cannot know a service's configuration, so the same pair is refused when the host starts: the startup check names each
strict perspective and the collective event applied to its model
([the error](error-reference#strict-perspective-with-a-collective-event)). A perspective that declares `RepairsAfter`
keeps it whatever the service sets, and one that declares `NeverShowsStaleOrder` is refused at startup too.

{verified: StrictPerspectiveCollectiveValidatorTests.AServiceWideStrictGuarantee_RefusesTheHost_NamingThePerspectiveAndTheCollectiveEventAsync, StrictPerspectiveCollectiveValidatorTests.ADeclaredStrictPerspective_IsRefusedToo_WhateverTheServiceSetsAsync, StrictPerspectiveCollectiveValidatorTests.AServiceThatKeepsTheDefaultGuarantee_StartsWithCollectivesOnItsModelsAsync, StrictPerspectiveCollectiveValidatorTests.TheCollectiveRegistration_AddsTheCheck_TurnkeyAsync}

## How to Fix

Choose one:

- **Keep the collective and drop the strict guarantee from this perspective.** The default, `RepairsAfter`, shows a row
  in arrival order until the rewind repairs it.
- **Keep the strict guarantee and apply the change per stream:** publish an ordinary event to each stream the
  collective would have touched.

For the service-wide option, declare `[PerspectiveOrderGuarantee(PerspectiveOrderGuarantee.RepairsAfter)]` on the
perspectives a collective is applied to, or set the option back to `RepairsAfter`.

## Related

- [Perspective rewind: order guarantee](../../fundamentals/perspectives/rewind#order-guarantee)
- [What strict mode refuses](../../fundamentals/perspectives/rewind#order-guarantee-refusals)
- [Collective events](../../fundamentals/messaging/collective-events)
- [WHIZ116](whiz116)

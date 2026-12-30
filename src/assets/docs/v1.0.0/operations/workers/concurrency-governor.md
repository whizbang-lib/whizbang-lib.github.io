---
title: Concurrency Governor
pageType: concept
version: 1.0.0
category: Workers
order: 9
description: >-
  Adaptive and fixed-width concurrency governors adjust worker parallelism via
  additive increase and multiplicative decrease with OTel attribution.
tags: 'workers, concurrency, governor, adaptive, backpressure, contention, metrics'
codeReferences:
  - src/Whizbang.Core/Execution/ConcurrencyGovernors.cs
  - src/Whizbang.Core/Execution/ObservedConcurrencyGovernor.cs
  - src/Whizbang.Core/Observability/GovernorMetrics.cs
  - src/Whizbang.Core/Diagnostics/InertConcurrencyReport.cs
  - src/Whizbang.Core/Diagnostics/InertConcurrencyStartupReporter.cs
testReferences:
  - tests/Whizbang.Core.Tests/Execution/ConcurrencyGovernorTests.cs
  - tests/Whizbang.Core.Tests/Execution/ObservedConcurrencyGovernorTests.cs
---

# Concurrency Governor

Whizbang workers use `IConcurrencyGovernor` to control how many concurrent operations run at once. Separating width calculation into a governor lets workers start with a fixed width (`FixedWidthGovernor`) or scale dynamically (`AdaptiveConcurrencyGovernor`) without changing worker dispatch code.

## Adaptive vs. Fixed Governors

```mermaid{caption="AdaptiveConcurrencyGovernor starts at Floor, widens cautiously when work waits with no contention, and backs off aggressively whenever contention occurs." tests=["ConcurrencyGovernorTests.Adaptive_StartsAtItsFloorAsync", "ConcurrencyGovernorTests.Adaptive_WhenWorkIsWaitingAndNothingPushesBack_WidensAsync", "ConcurrencyGovernorTests.Adaptive_OnContention_BacksOffAsync", "ConcurrencyGovernorTests.Adaptive_WhenBackloggedAndContended_StillBacksOffAsync"]}
flowchart TD
    Observe["Observe(GovernorSignal)"] --> Contended{"Contention observed?"}
    Contended -->|Yes| Shrink["Multiplicative decrease (down to Floor)"]
    Contended -->|No| Backlog{"Work waiting in queue?"}
    Backlog -->|Yes| Grow["Additive increase (up to Ceiling)"]
    Backlog -->|No| Hold["Keep CurrentWidth unchanged"]
```

- **`FixedWidthGovernor`**: Locks `CurrentWidth`, `Floor`, and `Ceiling` to a constant width (minimum 1) and ignores signals {verified: ConcurrencyGovernorTests.Fixed_NeverMoves_WhateverItObservesAsync}.
- **`AdaptiveConcurrencyGovernor`**: Uses AIMD (additive increase, multiplicative decrease). It starts at `Floor`, never exceeds `Ceiling`, never drops below `Floor`, and backs off faster than it grows whenever contention is detected, even when a backlog exists {verified: ConcurrencyGovernorTests.Adaptive_BacksOffFasterThanItGrewAsync, ConcurrencyGovernorTests.Adaptive_NeverExceedsItsCeilingAsync, ConcurrencyGovernorTests.Adaptive_NeverDropsBelowItsFloorAsync}.

```csharp{title="Use AdaptiveConcurrencyGovernor with metrics attribution" description="Wraps an AdaptiveConcurrencyGovernor in ObservedConcurrencyGovernor to emit adjustment attribution metrics." framework="NET10" category="Workers" difficulty="INTERMEDIATE" tags=["concurrency", "governor", "metrics", "adaptive"] tests=["ObservedConcurrencyGovernorTests.Observe_AttributesAWideningToTheObservationThatCausedItAsync", "ObservedConcurrencyGovernorTests.Observe_AttributesANarrowingToTheObservationThatCausedItAsync", "ObservedConcurrencyGovernorTests.Observe_ExportsTheEvidenceBehindTheDecisionAsync"]}
using Whizbang.Core.Execution;
using Whizbang.Core.Observability;

var inner = new AdaptiveConcurrencyGovernor(floor: 2, ceiling: 16);
var governor = new ObservedConcurrencyGovernor("perspective-drain", inner, governorMetrics);

governor.Observe(new GovernorSignal(
  QueuedItems: 25,
  Contended: false,
  Elapsed: TimeSpan.FromMilliseconds(40),
  CompletedItems: 10));

var width = governor.CurrentWidth;
```

## Observability

`ObservedConcurrencyGovernor` wraps any `IConcurrencyGovernor`, forwards every signal unchanged, and exports adjustment decisions and their causing evidence through `GovernorMetrics` {verified: ObservedConcurrencyGovernorTests.Observe_ForwardsTheSignalUnchangedAsync, ObservedConcurrencyGovernorTests.Observe_RecordsNoAdjustmentWhenTheWidthDidNotMoveAsync}. `InertConcurrencyStartupReporter` reports any workers still configured with inert fixed governors at startup.

## See Also

- [Claim Backpressure](./claim-backpressure.md)
- [Execution Lifecycle](./execution-lifecycle.md)
- [Metrics](../observability/metrics.md)

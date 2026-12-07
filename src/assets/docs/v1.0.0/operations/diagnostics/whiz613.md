---
title: 'WHIZ613: A PeriodicTimer Tick''s Answer Is Ignored, So a Stopped Timer Never Ends the Loop'
pageType: troubleshooting
version: 1.0.0
description: >-
  A repository check: code waits on PeriodicTimer.WaitForNextTickAsync and drops
  its answer, so once the timer is disposed the loop runs again and again
  without a tick and the host's stop waits on it forever
category: Diagnostics
severity: Error
tags:
  - diagnostics
  - repository-check
  - async
  - analyzer
  - workers
codeReferences:
  - tools/Whizbang.RepoAnalyzers/IgnoredTimerTickAnalyzer.cs
  - src/Whizbang.Core/Workers/InProcessTrackerSweepWorker.cs
testReferences:
  - tests/Whizbang.RepoAnalyzers.Tests/IgnoredTimerTickAnalyzerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InProcessTrackerSweepWorkerTests.cs
---

# WHIZ613: A PeriodicTimer Tick's Answer Is Ignored, So a Stopped Timer Never Ends the Loop

**Severity**: Error
**Raised by**: `Whizbang.RepoAnalyzers` (Roslyn analyzer)

This is a check on the Whizbang repository's own code. It runs only in this repository's builds and never ships in a package, so an application that uses Whizbang never sees it. Unlike most checks in the block, it covers every project in the repository: the library, tests, samples and tools. See [Repository Checks and Diagnostic IDs](../../../contributors/repository-checks.md) for the whole block.

## What it means

`PeriodicTimer.WaitForNextTickAsync` answers `true` on a tick and `false` once the timer is disposed. The check reports a wait whose answer is dropped: the wait is a statement of its own, or its answer is assigned to the discard. It follows the wait through `await`, `ConfigureAwait`, `AsTask`, `GetAwaiter` and `GetResult`.

```csharp{title="A loop WHIZ613 reports" description="The answer of the wait is dropped, so a disposed timer makes the loop run without a tick and never end." category="Diagnostics" difficulty="ADVANCED" tags=["whiz613", "repository-check", "analyzer", "workers"] tests=["IgnoredTimerTickAnalyzerTests.ALoopThatDiscardsTheTick_ReportsTheWaitAsync", "IgnoredTimerTickAnalyzerTests.ATickAwaitedAsAStatement_ReportsAsync", "IgnoredTimerTickAnalyzerTests.ATickDroppedThroughATaskAdapter_ReportsAsync"]}
while (true) {
  _ = await timer.WaitForNextTickAsync(stoppingToken);
  DoOnePass();
}
```

An answer that ends or steers the loop (`while (await ...)`, `do { } while (await ...)`, `if (!await ...) break;`), or that is kept in a local, returned or passed on, is not reported. Only `System.Threading.PeriodicTimer` is matched; another type's method of the same name is not.

## Why it matters

A disposed timer answers every later wait with `false` at once. A loop that ignores the answer runs its body again and again without waiting, never ends, and the host's stop (`StopAsync`, `DisposeAsync`) waits on it forever. A transport's loop of this shape hung test-process exit while #2835 was being fixed (#2883).

## How to fix it

Let the answer end the loop:

```csharp{title="Clearing WHIZ613" description="The loop ends when the timer stops ticking, as well as when the host stops." category="Diagnostics" difficulty="ADVANCED" tags=["whiz613", "repository-check", "analyzer", "workers"] tests=["IgnoredTimerTickAnalyzerTests.ATickThatEndsTheLoop_IsNotReportedAsync", "InProcessTrackerSweepWorkerTests.SweepLoop_WhenItsTimerIsDisposed_EndsWithoutSweepingAsync"]}
using var timer = new PeriodicTimer(interval, timeProvider);
try {
  while (await timer.WaitForNextTickAsync(stoppingToken).ConfigureAwait(false)) {
    DoOnePass();
  }
} catch (OperationCanceledException) {
  // the host stopped
}
```

There is no suppression.

## Related

- [WHIZ612](whiz612.md), the rule on waits raced by hand
- [Repository Checks and Diagnostic IDs](../../../contributors/repository-checks.md)

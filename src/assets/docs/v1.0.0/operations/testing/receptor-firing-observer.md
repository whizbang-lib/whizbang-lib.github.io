---
title: Receptor Firing Observer
pageType: guide
version: 1.0.0
category: Testing
order: 6
description: >-
  Synchronize tests deterministically on receptor invocation and completion using
  IReceptorFiringObserver instead of sleeps or polling loops.
tags: 'testing, synchronization, receptors, observer, deterministic, tunit'
codeReferences:
  - src/Whizbang.Core/Messaging/IReceptorFiringObserver.cs
  - src/Whizbang.Core/Messaging/ReceptorInvoker.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Messaging/ReceptorFiringObserverTests.cs
---

# Receptor Firing Observer

`IReceptorFiringObserver` is an optional hook called by `ReceptorInvoker` immediately before (`OnReceptorFiringAsync`) and in a `finally` block after (`OnReceptorFiredAsync`) each receptor runs. Tests use it to await receptor completion deterministically via `TaskCompletionSource` without `Task.Delay` or polling.

## Callback Behavior

- **Before and after callbacks**: `OnReceptorFiringAsync` runs after dedup and replay guards pass; `OnReceptorFiredAsync` always runs in `finally`, carrying the duration and any thrown `Exception` {verified: ReceptorFiringObserverTests.ObserverReceivesFiringAndFiredCallbacksAsync, ReceptorFiringObserverTests.ObserverFiredCallbackCarriesExceptionOnFailureAsync}.
- **Guardrail-skipped invocations**: When a guardrail blocks invocation, observer callbacks do not fire {verified: ReceptorFiringObserverTests.ObserverNotCalledWhenGuardrailSkipsInvocationAsync}.
- **Deterministic awaits**: Register an observer that resolves a `TaskCompletionSource` when the target receptor completes {verified: ReceptorFiringObserverTests.WaitForFiredAsync_UnblocksDeterministicallyOnReceptorCompletionAsync}.

```csharp{title="Wait deterministically for a receptor to finish" description="Uses IReceptorFiringObserver to unblock a TaskCompletionSource when a receptor finishes executing." framework="NET10" category="Testing" difficulty="INTERMEDIATE" tags=["testing", "receptors", "synchronization"] tests=["ReceptorFiringObserverTests.WaitForFiredAsync_UnblocksDeterministicallyOnReceptorCompletionAsync", "ReceptorFiringObserverTests.ObserverReceivesFiringAndFiredCallbacksAsync"]}
using Whizbang.Core.Messaging;
using Whizbang.Core.Observability;

public sealed class RecordingFiringObserver(TaskCompletionSource<Exception?> fired) : IReceptorFiringObserver {
  public ValueTask OnReceptorFiringAsync(
      string receptorId, LifecycleStage stage, Guid messageId,
      IMessageEnvelope envelope, CancellationToken cancellationToken) =>
    ValueTask.CompletedTask;

  public ValueTask OnReceptorFiredAsync(
      string receptorId, LifecycleStage stage, Guid messageId,
      IMessageEnvelope envelope, TimeSpan duration, Exception? exception,
      CancellationToken cancellationToken) {
    fired.TrySetResult(exception);
    return ValueTask.CompletedTask;
  }
}
```

## See Also

- [Lifecycle Synchronization](./lifecycle-synchronization.md)
- [Testing Receptors](./testing-receptors.md)
- [Chaos Injection](./chaos-injection.md)

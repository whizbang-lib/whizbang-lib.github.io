---
title: Saga Deadlines
pageType: guide
version: 1.0.0
category: Temporal
order: 4
description: >-
  Schedule and cancel deterministic per-saga deadlines via
  ISagaDeadlineScheduler and SagaDeadlineScheduler on top of the temporal engine.
tags: 'temporal, sagas, deadlines, scheduling, timeouts, idempotency'
codeReferences:
  - src/Whizbang.Core/Temporal/SagaDeadlineScheduler.cs
  - src/Whizbang.Core/Temporal/ISagaDeadlineScheduler.cs
  - src/Whizbang.Core/Temporal/IScheduleManager.cs
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Temporal/SagaDeadlineSchedulerTests.cs
---

# Saga Deadlines

`SagaDeadlineScheduler` (`ISagaDeadlineScheduler`) models saga timeouts as keyed one-shot schedules in the [Temporal Engine](./temporal-engine.md). Instead of polling tables or managing timer handles manually, each deadline derives a deterministic schedule ID from `(sagaStreamId, deadlineName)`.

## Deterministic Keys and Idempotency

Because `DeadlineScheduleId(sagaStreamId, deadlineName)` is derived deterministically from the saga stream and deadline name {verified: SagaDeadlineSchedulerTests.DeadlineScheduleId_IsDeterministicAsync, SagaDeadlineSchedulerTests.DeadlineScheduleId_DiffersByNameAndBySagaAsync}:

- Calling `SetDeadlineAsync` again with the same name updates and moves the existing deadline rather than creating duplicates.
- Calling `CancelDeadlineAsync` requires no stored schedule ID beyond the saga stream and deadline name {verified: SagaDeadlineSchedulerTests.CancelDeadline_CancelsTheDerivedScheduleAsync}.

```csharp{title="Set and cancel a saga deadline" description="Schedules a keyed one-shot deadline on the saga stream and cancels it when the saga finishes early." framework="NET10" category="Temporal" difficulty="INTERMEDIATE" tags=["temporal", "sagas", "deadlines"] tests=["SagaDeadlineSchedulerTests.SetDeadline_CreatesKeyedOneShotOnSagaStreamAsync", "SagaDeadlineSchedulerTests.CancelDeadline_CancelsTheDerivedScheduleAsync"]}
using Whizbang.Core;
using Whizbang.Core.Temporal;

await deadlineScheduler.SetDeadlineAsync(
  sagaStreamId: orderId,
  deadlineName: "payment-timeout",
  at: DateTimeOffset.UtcNow.AddMinutes(15),
  eventType: TypeNameFormatter.Format(typeof(PaymentTimedOut)),
  authorityPrincipalId: actorId,
  cancellationToken: ct);

// Later, when payment arrives in time:
await deadlineScheduler.CancelDeadlineAsync(orderId, "payment-timeout", ct);
```

Passing an empty `deadlineName` or `eventType` throws immediately {verified: SagaDeadlineSchedulerTests.SetDeadline_RejectsEmptyNameOrEventTypeAsync}.

## See Also

- [Temporal Engine](./temporal-engine.md)
- [Temporal Pre-Fire Hook](./pre-fire-hook.md)
- [Whizbang.Sagas](../sagas/whizbang-sagas.md)

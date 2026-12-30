---
title: Backup Tick Coordinator and Idle Activity Tracking
pageType: concept
version: 1.0.0
category: Work Coordinator
order: 12
description: >-
  How BackupTickCoordinator and IIdleActivityTracker eliminate idle polling queries
  while running fallback maintenance and retry ticks only during quiet periods.
tags: 'work-coordinator, backup-ticks, idle-tracking, zero-idle-polling, notify, retries'
codeReferences:
  - src/Whizbang.Core/Workers/BackupTickCoordinator.cs
  - src/Whizbang.Core/Workers/BackupTickRegistry.cs
  - src/Whizbang.Core/Workers/DefaultBackupTickRegistrar.cs
  - src/Whizbang.Core/Workers/IBackupTickRegistry.cs
  - src/Whizbang.Core/Workers/IdleActivityTracker.cs
  - src/Whizbang.Core/Workers/IdleActivityTouchHookBinder.cs
testReferences:
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/BackupTickCoordinatorTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/BackupTickRegistryTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/IdleActivityTrackerTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/DefaultBackupTickRegistrarTests.cs
---

# Backup Tick Coordinator and Idle Activity Tracking

`BackupTickCoordinator` coordinates fallback background ticks (`scheduled-retry`, stamper backstops, orphan discovery) without firing periodic database queries while PostgreSQL `NOTIFY` and active workers are healthy.

## State Machine

```mermaid{caption="BackupTickCoordinator sleeps with zero DB queries while active, polling only after IdleThreshold elapses without activity hooks firing." tests=["BackupTickCoordinatorTests.FireOneCycleAsync_OneEnabledRegistration_FiresOnceAsync", "BackupTickCoordinatorTests.ComputeEffectivePollingInterval_GateBroken_UsesFastPollingIntervalAsync"]}
stateDiagram-v2
    [*] --> Asleep
    Asleep --> Polling : TimeSinceLastActivity >= IdleThreshold
    Polling --> Asleep : Touch() from claim, heartbeat, or NOTIFY
```

When in `Polling`, the coordinator runs enabled delegates from `IBackupTickRegistry` in registration order, isolating exceptions per delegate so a failure in one tick never stalls others {verified: BackupTickCoordinatorTests.FireOneCycleAsync_OneTickThrows_OthersStillRunAsync, BackupTickCoordinatorTests.FireOneCycleAsync_PreservesRegistrationOrderAsync}. When `INotifySignalingGate` reports `NOTIFY` degraded, cadence switches automatically from `PollingInterval` to `FastPollingInterval` {verified: BackupTickCoordinatorTests.ComputeEffectivePollingInterval_GateBroken_UsesFastPollingIntervalAsync}.

## Idle Activity Tracking {#idle-activity-tracking}

`IdleActivityTracker` maintains the in-memory `LastActivityAt` timestamp seeded at startup so freshly booted pods do not immediately enter polling {verified: IdleActivityTrackerTests.Construction_PrimesTimerToNowAsync}. `IdleActivityTouchHookBinder` subscribes to `ClaimWorker.OnBatchClaimed`, `HeartbeatWorker.OnHeartbeatRecorded`, and `IWorkNotificationListener.OnSignal`, resetting `TimeSinceLastActivity` via `Touch(source)` on every signal {verified: IdleActivityTrackerTests.Touch_ResetsTimerToCurrentClockAsync}.

```csharp{title="Register a conditional backup tick" description="Registers an idempotent fallback delegate that runs only when enabled during idle periods." framework="NET10" category="Work Coordinator" difficulty="INTERMEDIATE" tags=["work-coordinator", "backup-ticks", "retries"] tests=["DefaultBackupTickRegistrarTests.StartAsync_RegistersScheduledRetryTickAsync", "BackupTickCoordinatorTests.FireOneCycleAsync_DisabledRegistration_SkippedAsync"]}
registry.Register(
  name: "scheduled-retry",
  tick: async ct => await coordinator.NotifyScheduledRetryDueAsync(ct),
  isEnabled: () => readinessCheck.IsReady);
```

## Related

- [Work Coordinator Configuration Reference](configuration-reference.md#backup-tick-coordinator)
- [Failure and Recovery](failure-and-recovery.md#scheduled-retries)

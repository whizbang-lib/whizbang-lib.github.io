---
title: Temporal Pre-Fire Hook
pageType: guide
version: 1.0.0
category: Temporal
order: 2
description: >-
  Intercept scheduled occurrences right before they publish using
  IScheduleFireHook to proceed with refreshed claims, skip, defer, or cancel.
tags: 'temporal, scheduling, pre-fire-hook, security, claims, authorization'
codeReferences:
  - src/Whizbang.Core/Temporal/IScheduleFireHook.cs
  - src/Whizbang.Core/Temporal/ScheduleOccurrencePublishGate.cs
  - src/Whizbang.Core/Workers/IOccurrencePublishGate.cs
  - src/Whizbang.Core/Temporal/IScheduleOccurrenceStore.cs
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Temporal/ScheduleOccurrencePublishGateTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Temporal/ScheduleOccurrencePublishGateCoverageTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Temporal/ScheduleOccurrencePublishGateBranchCoverageTests.cs
---

# Temporal Pre-Fire Hook

A scheduled event may wait hours or months after creation before it fires. By fire time, the authority principal captured when the schedule was created may have had roles revoked, been deactivated, or gained new claims. `IScheduleFireHook` lets your application evaluate `ScheduleFireContext` right before an occurrence publishes and return a `FireDecision`.

## Hook Decisions

```mermaid{caption="Pre-fire gate flow: ScheduleOccurrencePublishGate invokes IScheduleFireHook on scheduled occurrences and applies Proceed, Skip, Defer, or Cancel; throwing hooks fail open." tests=["ScheduleOccurrencePublishGateTests.Occurrence_HookReceivesScheduleAndAuthorityAsync", "ScheduleOccurrencePublishGateTests.Proceed_WithRefreshedClaims_WritesSnapshotBackAsync", "ScheduleOccurrencePublishGateTests.Skip_DropsAndLogsSkippedRunAsync", "ScheduleOccurrencePublishGateTests.Defer_ReschedulesSameOccurrenceAsync", "ScheduleOccurrencePublishGateTests.Cancel_DropsAndVoidsTheScheduleAsync", "ScheduleOccurrencePublishGateTests.ThrowingHook_FailsOpenAndStillRunsTheJobAsync"]}
flowchart TD
    Outbox["Outbox Occurrence"] --> HasHook{"IScheduleFireHook registered?"}
    HasHook -->|No| RunDefault["Proceed unchanged"]
    HasHook -->|Yes| Hook["OnBeforeFireAsync(ScheduleFireContext)"]
    Hook -->|Proceed| Refresh{"RefreshedAuthorityClaimsJson?"}
    Refresh -->|Yes| SaveClaims["Update schedule claims &amp; publish"]
    Refresh -->|No| Publish["Publish occurrence"]
    Hook -->|Skip| Skip["Drop this occurrence; keep schedule"]
    Hook -->|Defer| Defer["Reschedule same occurrence to DeferUntil"]
    Hook -->|Cancel| Cancel["Drop occurrence and void schedule"]
    Hook -->|Exception| FailOpen["Log error and proceed (fail open)"]
```

- **`FireDecision.Proceed(refreshedAuthorityClaimsJson)`**: Runs the occurrence and optionally persists fresh claims back onto the schedule {verified: ScheduleOccurrencePublishGateTests.Proceed_WithRefreshedClaims_WritesSnapshotBackAsync}.
- **`FireDecision.Skip()`**: Drops the current occurrence while keeping the schedule active for future cadence fires {verified: ScheduleOccurrencePublishGateTests.Skip_DropsAndLogsSkippedRunAsync}.
- **`FireDecision.Defer(until)`**: Reschedules the same occurrence to fire at `until` {verified: ScheduleOccurrencePublishGateTests.Defer_ReschedulesSameOccurrenceAsync}.
- **`FireDecision.Cancel()`**: Drops the occurrence and cancels the entire schedule {verified: ScheduleOccurrencePublishGateTests.Cancel_DropsAndVoidsTheScheduleAsync}.
- **Exception behavior**: If `OnBeforeFireAsync` throws, the gate fails open so valid jobs are not silently lost {verified: ScheduleOccurrencePublishGateTests.ThrowingHook_FailsOpenAndStillRunsTheJobAsync}. Non-occurrence outbox messages bypass the hook completely {verified: ScheduleOccurrencePublishGateTests.PlainMessage_ProceedsAndHookIsNotConsultedAsync}.

## Implementing IScheduleFireHook

```csharp{title="Implement and register a temporal pre-fire hook" description="Checks the authority principal before a scheduled occurrence fires and refreshes stale claims or cancels if deactivated." framework="NET10" category="Temporal" difficulty="INTERMEDIATE" tags=["temporal", "pre-fire-hook", "security"] tests=["ScheduleOccurrencePublishGateTests.Occurrence_HookReceivesScheduleAndAuthorityAsync", "ScheduleOccurrencePublishGateTests.Proceed_WithRefreshedClaims_WritesSnapshotBackAsync"]}
using Whizbang.Core.Temporal;

public sealed class AuthorityRefreshFireHook(IUserAuthorityLookup users) : IScheduleFireHook {
  public async ValueTask<FireDecision> OnBeforeFireAsync(
      ScheduleFireContext context,
      CancellationToken cancellationToken = default) {
    var status = await users.GetPrincipalStatusAsync(context.AuthorityPrincipalId, cancellationToken);
    if (!status.IsActive) {
      return FireDecision.Cancel();
    }

    return FireDecision.Proceed(refreshedAuthorityClaimsJson: status.SerializedClaims);
  }
}

// Register as an optional service in DI
services.AddScoped<IScheduleFireHook, AuthorityRefreshFireHook>();
```

## See Also

- [Temporal Engine](./temporal-engine.md)
- [Temporal Recurrence](./recurrence.md)
- [Saga Deadlines](./saga-deadlines.md)

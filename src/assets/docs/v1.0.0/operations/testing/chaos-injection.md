---
title: Chaos Injection
pageType: guide
version: 1.0.0
category: Testing
order: 5
description: >-
  Inject deterministic faults at named worker checkpoints using IChaosInjector
  and ChaosInjectorInvoker with zero overhead when disabled in production.
tags: 'testing, chaos, fault-injection, workers, resilience, checkpoints'
codeReferences:
  - src/Whizbang.Core/Messaging/IChaosInjector.cs
  - src/Whizbang.Core/Messaging/ChaosInjectorInvoker.cs
  - src/Whizbang.Core/Messaging/NoChaosInjector.cs
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/ChaosInjectorInvokerTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/ChaosInjectorInvokerBranchCoverageTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/ChaosInjectorDefaultTests.cs
---

# Chaos Injection

`IChaosInjector` and `ChaosInjectorInvoker` let tests inject deterministic failures or pauses at named worker checkpoints without altering production code paths.

## How Guarded Checkpoints Work

```mermaid{caption="ChaosInjectorInvoker checks EnableChaosHooks and injector presence before invoking BeforeCheckpointAsync, avoiding overhead in production." tests=["ChaosInjectorInvokerTests.IsActive_FlagOff_WithInjector_FalseAsync", "ChaosInjectorInvokerTests.IsActive_FlagOn_WithInjector_TrueAsync", "ChaosInjectorInvokerTests.BeforeCheckpointAsync_Active_DelegatesToInjectorWithCheckpointNameAsync", "ChaosInjectorInvokerTests.BeforeCheckpointAsync_Inactive_DoesNotCallInjectorAsync"]}
flowchart LR
    Worker["Worker Checkpoint"] --> Enabled{"EnableChaosHooks == true?"}
    Enabled -->|No| NoOp["Return ValueTask.CompletedTask"]
    Enabled -->|Yes| Registered{"IChaosInjector active?"}
    Registered -->|No| NoOp
    Registered -->|Yes| Inject["IChaosInjector.BeforeCheckpointAsync(checkpoint, payload)"]
```

- **Default production posture**: `NoChaosInjector` is registered by default and `EnableChaosHooks` defaults to `false`, so `IsActive` is `false` and checkpoints short-circuit immediately {verified: ChaosInjectorDefaultTests.TheDefaultInjectorIsNotInvokedAtACheckpointAsync, ChaosInjectorDefaultTests.TheDefaultInjectorReportsChaosInactiveEvenWhenHooksAreEnabledAsync}.
- **Active in tests**: Enable `Guardrails.EnableChaosHooks = true` and register a custom `IChaosInjector` to simulate crashes, exceptions, or pauses at exact worker checkpoints {verified: ChaosInjectorDefaultTests.ARealInjectorIsInvokedAtACheckpointAsync, ChaosInjectorInvokerTests.BeforeCheckpointAsync_Active_DelegatesToInjectorWithCheckpointNameAsync}.

```csharp{title="Inject a fault at a named checkpoint in tests" description="Enables Guardrails.EnableChaosHooks and registers a test IChaosInjector to intercept worker execution." framework="NET10" category="Testing" difficulty="INTERMEDIATE" tags=["testing", "chaos", "fault-injection"] tests=["ChaosInjectorDefaultTests.ARealInjectorIsInvokedAtACheckpointAsync", "ChaosInjectorDefaultTests.ARealInjectorReportsActiveWhenHooksAreEnabledAsync"]}
using Whizbang.Core.Configuration;
using Whizbang.Core.Messaging;

services.Configure<WhizbangOptions>(o => o.Guardrails.EnableChaosHooks = true);
services.AddSingleton<IChaosInjector>(myTestChaosInjector);
```

## See Also

- [Testing Receptors](./testing-receptors.md)
- [Lifecycle Synchronization](./lifecycle-synchronization.md)
- [Multi-Service Harness](./multi-service-harness.md)

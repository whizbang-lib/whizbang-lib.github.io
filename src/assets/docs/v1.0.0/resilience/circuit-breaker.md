---
title: Circuit Breaker
pageType: guide
version: 1.0.0
category: Resilience
order: 6
description: >-
  Generic circuit breaker with exponential backoff cooldown and success caching
  to prevent cascading failures during sustained dependency outages.
tags: 'circuit-breaker, resilience, cooldown, backoff, fallback, fault-tolerance'
codeReferences:
  - src/Whizbang.Core/Resilience/CircuitBreaker.cs
  - src/Whizbang.Core/Resilience/CircuitBreakerOptions.cs
  - src/Whizbang.Core/Resilience/CircuitBreakerOptionsPostConfigure.cs
  - src/Whizbang.Core/Resilience/CircuitBreakerState.cs
testReferences:
  - tests/Whizbang.Core.Tests/Resilience/CircuitBreakerTests.cs
  - tests/Whizbang.Core.Tests/Resilience/CircuitBreakerOptionsConfigurationTests.cs
  - tests/Whizbang.Core.Tests/Resilience/CircuitBreakerBranchCoverageTests.cs
---

# Circuit Breaker

`CircuitBreaker<TResult>` wraps async operations so sustained dependency outages fail fast with a fallback value instead of stalling callers or hammering an unhealthy downstream service.

## State Machine

```mermaid{caption="Circuit breaker state transitions: Closed allows operations until FailureThreshold consecutive failures open the circuit, then HalfOpen probes once after the cooldown expires." tests=["CircuitBreakerTests.ExecuteAsync_FailuresReachThreshold_OpensCircuitAsync", "CircuitBreakerTests.ExecuteAsync_CooldownExpired_TransitionsToHalfOpenAsync", "CircuitBreakerTests.ExecuteAsync_HalfOpenSuccess_ClosesCircuitAndResetsBackoffAsync", "CircuitBreakerTests.ExecuteAsync_HalfOpenFailure_ReopensWithEscalatedCooldownAsync"]}
stateDiagram-v2
    [*] --> Closed
    Closed --> Open : Consecutive failures >= FailureThreshold
    Open --> HalfOpen : Cooldown elapsed (single probe)
    HalfOpen --> Closed : Probe succeeds (reset backoff)
    HalfOpen --> Open : Probe fails (escalate cooldown)
```

- **Closed**: Operations execute normally. Consecutive failures increment the counter; any success resets `ConsecutiveFailures` to zero {verified: CircuitBreakerTests.ExecuteAsync_SuccessAfterFailures_ResetsCounterAsync}.
- **Open**: Calls return `fallbackValue` immediately without invoking the operation {verified: CircuitBreakerTests.ExecuteAsync_CircuitOpen_ReturnsFallbackWithoutExecutingAsync}.
- **HalfOpen**: Once the cooldown expires, one probe call is allowed through. Concurrent callers during `HalfOpen` receive `fallbackValue`. On success, the circuit closes and resets cooldown to `InitialCooldownSeconds`; on failure, the circuit reopens with cooldown multiplied by `CooldownBackoffMultiplier`, capped at `MaxCooldownSeconds` {verified: CircuitBreakerTests.ExecuteAsync_HalfOpenFailure_ReopensWithEscalatedCooldownAsync}.

## Using CircuitBreaker&lt;TResult&gt;

Create a long-lived `CircuitBreaker<TResult>` instance per protected dependency, passing `CircuitBreakerOptions`, an `ILogger`, and an optional `TimeProvider` for deterministic testing:

```csharp{title="Execute an operation through CircuitBreaker" description="Protects an async dependency check with CircuitBreaker<TResult> and returns a safe fallback when open or failing." framework="NET10" category="Resilience" difficulty="INTERMEDIATE" tags=["circuit-breaker", "resilience", "fallback"] tests=["CircuitBreakerTests.ExecuteAsync_Success_ReturnsResultAsync", "CircuitBreakerTests.ExecuteAsync_CircuitOpen_ReturnsFallbackWithoutExecutingAsync"]}
using Microsoft.Extensions.Logging;
using Whizbang.Core.Resilience;

var options = new CircuitBreakerOptions {
  FailureThreshold = 3,
  InitialCooldownSeconds = 3,
  CooldownBackoffMultiplier = 2.0,
  MaxCooldownSeconds = 300,
  SuccessCacheDurationSeconds = 5
};

var breaker = new CircuitBreaker<bool>(options, logger, timeProvider);

var isAvailable = await breaker.ExecuteAsync(
  async ct => await ProbeDependencyAsync(ct),
  fallbackValue: false,
  cancellationToken);
```

### Success Caching

When `SuccessCacheDurationSeconds > 0` and the circuit is `Closed`, recent successful results are served directly from memory without acquiring the lock or re-running the operation {verified: CircuitBreakerTests.ExecuteAsync_SuccessCached_SkipsExecutionAsync, CircuitBreakerTests.ExecuteAsync_CacheExpired_ReexecutesAsync}. Set `SuccessCacheDurationSeconds` to `0` to disable caching.

## Configuration

`CircuitBreakerOptions` binds per named breaker under `Whizbang:CircuitBreakers:<Name>` via `CircuitBreakerOptionsPostConfigure` {verified: CircuitBreakerOptionsConfigurationTests.NamedBreaker_PicksUpItsOwnKeys_AndNotAnotherBreakersAsync, CircuitBreakerOptionsConfigurationTests.CodeValues_StayTheDefaults_ConfigurationOverridesPerKeyAsync}:

| Property | Type | Default | Description |
|---|---|---|---|
| `FailureThreshold` | `int` | `5` | Consecutive failures before the circuit opens |
| `InitialCooldownSeconds` | `int` | `3` | Initial open cooldown in seconds |
| `CooldownBackoffMultiplier` | `double` | `2.0` | Multiplier applied on consecutive `HalfOpen` failures |
| `MaxCooldownSeconds` | `int` | `300` | Maximum cooldown ceiling in seconds |
| `SuccessCacheDurationSeconds` | `int` | `5` | Seconds to cache a successful result (`0` disables) |

```json{title="Configure a named circuit breaker" description="Override defaults for a specific named circuit breaker in appsettings.json." category="Configuration" difficulty="BEGINNER" tags=["circuit-breaker", "configuration", "appsettings"] tests=["CircuitBreakerOptionsConfigurationTests.CodeValues_StayTheDefaults_ConfigurationOverridesPerKeyAsync"]}
{
  "Whizbang": {
    "CircuitBreakers": {
      "DependencyProbe": {
        "FailureThreshold": 3,
        "InitialCooldownSeconds": 5,
        "CooldownBackoffMultiplier": 2.0,
        "MaxCooldownSeconds": 60,
        "SuccessCacheDurationSeconds": 10
      }
    }
  }
}
```

## See Also

- [Managed-Resource Health](./managed-resource-health.md)
- [Stream Rate Limiter](./stream-rate-limiter.md)
- [Database Availability Gate](./database-availability-middleware.md)

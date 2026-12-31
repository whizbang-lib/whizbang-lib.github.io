---
title: Stream Rate Limiter
pageType: guide
version: 1.0.0
category: Resilience
order: 7
description: >-
  Per-stream sliding-window rate limiter with cooldown pausing to throttle
  runaway event loops without permanently blocking healthy streams.
tags: 'stream-rate-limiter, resilience, rate-limiting, throttling, cooldown, runaway-loops'
codeReferences:
  - src/Whizbang.Core/Resilience/StreamRateLimiter.cs
  - src/Whizbang.Core/Resilience/StreamRateLimiterOptions.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Resilience/StreamRateLimiterTests.cs
  - tests/Whizbang.Core.Tests/Resilience/StreamRateLimiterCoverageTests.cs
---

# Stream Rate Limiter

`StreamRateLimiter` detects runaway event loops on individual streams by counting `TryAcquire(Guid streamId)` calls within a sliding time window. When a single stream exceeds `MaxEventsPerWindow`, that stream enters a cooldown pause while all other streams continue unaffected {verified: StreamRateLimiterTests.TryAcquire_DifferentStreams_IndependentLimitsAsync}.

## Throttle and Cooldown Flow

```mermaid{caption="Per-stream rate limiting: streams under MaxEventsPerWindow proceed, while an exceeding stream enters CooldownDuration and resets on expiry." tests=["StreamRateLimiterTests.TryAcquire_ExceedsThreshold_ReturnsFalseAsync", "StreamRateLimiterTests.TryAcquire_AfterCooldownExpires_ReturnsTrueAsync", "StreamRateLimiterTests.TryAcquire_DifferentStreams_IndependentCooldownsAsync"]}
flowchart TD
    Acquire["TryAcquire(streamId)"] --> InCooldown{"In active cooldown?"}
    InCooldown -->|Yes| Deny["Return false (throttled)"]
    InCooldown -->|No| CheckWindow{"Count > MaxEventsPerWindow?"}
    CheckWindow -->|No| Allow["Increment window count, return true"]
    CheckWindow -->|Yes| Cooldown{"CooldownDuration > 0?"}
    Cooldown -->|Yes| Pause["Set CooldownUntil, log Warning, return false"]
    Cooldown -->|No| AllowImmediate["Return true (immediate resume)"]
```

## Usage

```csharp{title="Rate-limit per-stream invocations" description="Configure StreamRateLimiterOptions and check TryAcquire before processing an event on a stream." framework="NET10" category="Resilience" difficulty="INTERMEDIATE" tags=["stream-rate-limiter", "resilience", "throttling"] tests=["StreamRateLimiterTests.TryAcquire_BelowThreshold_ReturnsTrueAsync", "StreamRateLimiterTests.TryAcquire_ExceedsThreshold_ReturnsFalseAsync", "StreamRateLimiterTests.TryAcquire_DuringCooldown_ReturnsFalseAsync"]}
using Microsoft.Extensions.Logging;
using Whizbang.Core.Resilience;

var options = new StreamRateLimiterOptions {
  MaxEventsPerWindow = 50,
  WindowDuration = TimeSpan.FromMinutes(1),
  CooldownDuration = TimeSpan.FromSeconds(30),
  StaleEntryTimeout = TimeSpan.FromMinutes(5)
};

var limiter = new StreamRateLimiter(options, logger);

if (!limiter.TryAcquire(streamId)) {
  // Stream is in cooldown; defer or skip processing for now
  return;
}
```

Each stream's tracking state is isolated in a thread-safe dictionary {verified: StreamRateLimiterTests.TryAcquire_ConcurrentAccess_ThreadSafeAsync}, and stale entries older than `StaleEntryTimeout` are pruned lazily every 100 calls.

## Options

`StreamRateLimiterOptions` binds from `Whizbang:StreamRateLimiter` (`ProcessWideOptionsBinding`) or can be passed directly in code:

| Property | Type | Default | Description |
|---|---|---|---|
| `MaxEventsPerWindow` | `int` | `50` | Maximum events allowed per stream within `WindowDuration` |
| `WindowDuration` | `TimeSpan` | `00:01:00` | Duration of the counting window before the counter resets |
| `CooldownDuration` | `TimeSpan` | `00:00:30` | Pause duration once the threshold is exceeded (`TimeSpan.Zero` resumes immediately) |
| `StaleEntryTimeout` | `TimeSpan` | `00:05:00` | Age after which inactive stream entries are pruned |

## See Also

- [Circuit Breaker](./circuit-breaker.md)
- [Stream Integrity](./stream-integrity.md)
- [Managed-Resource Run-Control](./managed-resource-run-control.md)

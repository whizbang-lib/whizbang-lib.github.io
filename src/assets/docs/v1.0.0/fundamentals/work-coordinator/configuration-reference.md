---
title: Configuration reference
pageType: reference
order: 8
version: 1.0.0
description: >-
  Every option the work coordinator and its workers read, with the section each one binds from and
  what changing it costs.
tags: 'work-coordinator, configuration, options, workers, tuning, reference'
codeReferences:
  - src/Whizbang.Core/Workers/ClaimWorker.cs
  - src/Whizbang.Core/Workers/OutboxDrainWorker.cs
  - src/Whizbang.Core/Workers/HeartbeatWorker.cs
  - src/Whizbang.Core/Notifications/WhizbangNotificationOptions.cs
  - src/Whizbang.Core/Workers/PerspectiveWorker.cs
  - src/Whizbang.Core/Workers/InboxDrainWorker.cs
  - src/Whizbang.Core/Workers/InboxDeserializeCacheOptions.cs
testReferences:
  - tests/Whizbang.Core.Component.Tests/Workers/ClaimWorkerGateCadenceTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/ClaimWorkerAcquisitionBoundsTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/OutboxDrainWorkerStreamRunTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/InboxDrainWorkerGapTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxDeserializeCacheByteBudgetTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/OutboxHeadOverfetchClaimSqlTests.cs
---

# Configuration reference

Every option that affects the work coordinator. All bind via standard `IConfiguration` (appsettings.json, env vars, k8s ConfigMap, vault, etc.).

## Connection strings

Whizbang reuses the connection string of your registered DbContext — **no duplicate Whizbang connection key**.

| Key | Required | Purpose | Env var |
|---|---|---|---|
| `ConnectionStrings:db` | yes (already exists for the DbContext) | Pooled connection. | `ConnectionStrings__db` |
| `ConnectionStrings:db-direct` | no | Direct connection (bypasses pgbouncer). LISTEN-only, **1 connection per pod**. If unset → polling-only mode. | `ConnectionStrings__db-direct` |
| `ConnectionStrings:db-init` | no | Direct connection for schema initialization and migrations. | `ConnectionStrings__db-init` |

`db` is the name when the `DbContext` names none; a context that names one (`[WhizbangDbContext(ConnectionStringName = "reporting")]`) reads `reporting`, `reporting-direct` and `reporting-init`. Each connection has its own command timeout, `Whizbang:Postgres:<connection>:CommandTimeoutSeconds` (`db`, `db-direct`, `db-init`); see [ConnectionStrings Conventions](../../operations/configuration/configuration-reference#connectionstrings-conventions) and [Command timeouts](../../operations/configuration/configuration-reference#command-timeouts).

Recommended pgbouncer-aware Npgsql connection-string params on the pooled string:
```
Maximum Pool Size=50; Minimum Pool Size=0;
Max Auto Prepare=0; No Reset On Close=true; Server Compatibility Mode=PgBouncer; Pooling=true
```

See [notifications-and-pgbouncer](notifications-and-pgbouncer.md) for sizing math.

## `Whizbang:Workers:Claim` and `Whizbang:WorkCoordinator` (claim worker tuning — `ClaimWorkerOptions`, `WorkCoordinatorOptions`)

| Key | Type | Default | Notes |
|---|---|---|---|
| `Whizbang:Workers:Claim:PollingIntervalMilliseconds` | int | 250 | Base poll cadence. |
| `Whizbang:Workers:Claim:PollingMaxIntervalMilliseconds` | int | 10000 | Adaptive backoff cap. Auto-clamped to ≤ `AbandonStaleInstanceThresholdSeconds × 1000 / 3` to preserve heartbeat freshness. |
| `Whizbang:Workers:Claim:MaxStreamsPerBatch` | int | 1000 | Max rows returned per `claim_work` call. |
| `Whizbang:Workers:Claim:MaxOutboxRowsPerBatch` | int | 1000 | Outbox acquisition row bound per claim, independent of the stream window. A claim that fills it claims again at once. `0` restores the stream window as the bound. |
| `Whizbang:Workers:Claim:OutboxRunLength` | int | 100 | Consecutive rows of one outbox stream a claim may lease (see [claim loop](claim-loop.md#outbox-streams-move-in-runs)). At any value a claim leases [only a prefix of a stream](claim-loop.md#a-stream-moves-from-its-first-row). With 1, a stream moves by as many rows as it has among the claim's oldest rows, and usually by one. |
| `Whizbang:Workers:Claim:OutboxHeadOverfetch` | int | 3 | Candidate outbox heads a claim reads per head it may take, so a claimer that finds a stream taken by an overlapping claim (its stream token held) moves on to the next instead of coming back short. Applies only with ownership by map off; below 1 is 1, and the read stays within the acquisition's 8x window. See [overlapping claimers settle a stream by token](claim-loop.md#outbox-stream-tokens). |
| `Whizbang:Workers:Claim:MaxOutstandingOutboxRows` | int | 10000 | Ceiling on outbox rows an instance holds; bounds the immediate re-claims after full outbox acquisitions. |
| `Whizbang:Workers:Claim:MinimumWorkShare` | double | 0.25 | The share of each inbox claim's row bound, and of the inbox dispatch consumers, that fresh work and re-taken work are each guaranteed (in the claim, unowned rows and rows under a lease that lapsed; in dispatch, rows by whether their claim charged a second attempt or later) while both have work; the rest goes in lane order, and re-taken work never takes the consumers reserved for fresh work. Above 0, at most 0.5; host start fails naming the key otherwise. See [claim loop](claim-loop.md#fresh-and-re-taken-work) and [inbox dispatch](inbox-dispatch.md#fresh-and-re-taken-work). |
| `Whizbang:WorkCoordinator:PartitionCount` | int | 10000 | Modulo partition count. |
| `Whizbang:WorkCoordinator:LeaseSeconds` | int | 300 | Lease duration on claimed work. |

## Outbox drain (`OutboxDrainWorkerOptions`)

| Option | Type | Default | Notes |
|---|---|---|---|
| `MaxPerStream` | int | 100 | Rows drained per stream per fetch, and the page a continuation round leases. |
| `ContinueStreamRuns` | bool | true | Continue a stream from the lease it holds once its rows publish, instead of waiting for the next claim cycle. A stream with a failed publish is never continued. |
| `MaxContinuationRounds` | int | 10 | Continuation rounds per drain cycle before the claim cycle takes the streams on. |

## Inbox memory (`InboxDrainWorkerOptions`, `InboxDeserializeCacheOptions`) {#inbox-memory}

Byte budgets on the inbox rows a process holds in memory. Payloads are measured as their UTF-8 JSON length.

| Key | Type | Default | Notes |
|---|---|---|---|
| `Whizbang:Workers:InboxDrain:MaxHeldPayloadBytes` | long | 134217728 (128 MiB) | Payload bytes of the rows held for dispatch (queued, dispatching, awaiting commit). A row that would exceed it, and the rest of its stream in that fetch, are handed back with attempts refunded; with nothing held one row is always admitted. `0` or less turns it off. See [working-set budget](per-stream-drain.md#working-set-budget). |
| `Whizbang:Workers:InboxDeserializeCache:MaxBytes` | long | 67108864 (64 MiB) | Payload bytes the deserialize cache may keep, alongside its entry cap. Past it the oldest entries are evicted; a payload larger than the whole budget is not cached; a row's entry is dropped when the row completes. An evicted entry is parsed again. |

{verified: InboxDrainWorkerGapTests.WorkingSetFull_TheStreamIsNotQueued_AndIsHandedBackUnchargedAsync, InboxDrainWorkerGapTests.BudgetDisabled_EverythingIsQueuedAsync, InboxDeserializeCacheByteBudgetTests.Options_DefaultTheBudgetTo64MebibytesAsync, InboxDeserializeCacheByteBudgetTests.OverTheBudget_TheOldestEntriesAreEvictedUntilItFitsAsync, InboxDeserializeCacheByteBudgetTests.APayloadLargerThanTheWholeBudget_IsNotCachedAsync}

The inbox lease keeper reads no key of its own: `Whizbang:Workers:LeaseRenewal:Enabled` and `LeaseSeconds`, and `Whizbang:Workers:LeaseHandle:MaxRenewalsPerWork` (default 6), govern it. See [held rows](inbox-dispatch.md#held-rows).

## `Whizbang:Workers:Heartbeat` (heartbeat worker tuning — `HeartbeatWorkerOptions`)

| Key | Type | Default |
|---|---|---|
| `Whizbang:Workers:Heartbeat:IntervalSeconds` | int | 5 |

Cadence must satisfy `IntervalSeconds < AbandonStaleInstanceThresholdSeconds / 3` to keep peers from falsely flagging this instance stale.

## Backup ticks (`BackupTickCoordinatorOptions`) {#backup-tick-coordinator}

Controls the idle-gated `BackupTickCoordinator` sweep that runs registered fallback ticks (such as `scheduled-retry`) only after sustained inactivity:

| Key | Type | Default | Notes |
|---|---|---|---|
| `IdleThreshold` | `TimeSpan` | `00:00:30` | Inactivity duration before transitioning from `Asleep` to `Polling`. |
| `PollingInterval` | `TimeSpan` | `00:00:10` | Cadence while polling when PostgreSQL `NOTIFY` is healthy. |
| `FastPollingInterval` | `TimeSpan` | `00:00:01` | Cadence while polling when `INotifySignalingGate` reports `NOTIFY` degraded. |

See [Backup Tick Coordinator](backup-tick-coordinator.md) for state transitions and activity hook registration.

## `Whizbang:Workers:<Worker>:Flusher` (per-flusher Nagle tuning)

Each flusher has the same option shape: `BatchFlusherOptions { ChannelCapacity, MaxBatchSize, CoalesceWindowMs, ImmediateFlushThreshold }`.

| Flusher | Default tuning |
|---|---|
| `OutboxCompletion` | (10000, 500, 10ms, 250) |
| `PerspectiveCompletion` | (20000, 1000, 25ms, 500) |
| `Failure` | (5000, 100, 100ms, 50) |
| `LeaseRenewal` | (5000, 200, 200ms, 100) |
| `InboxHandler` | (5000, 100, 25ms, 50) |

Override individual values:
```
Whizbang:Workers:OutboxCompletionFlush:Flusher:CoalesceWindowMs=10
Whizbang:Workers:OutboxCompletionFlush:Flusher:MaxBatchSize=500
```

`LeaseRenewal` also has `LeaseSeconds` (default 300).

## `Whizbang:Database` (`WhizbangNotificationOptions`)

| Key | Type | Default | Notes |
|---|---|---|---|
| `Whizbang:Database:DisableNotifications` | bool | false | Kill switch; forces polling-only. |
| `Whizbang:Database:PollingFallbackInterval` | TimeSpan | `00:00:30` | Safety-net polling cadence when listener healthy. |
| `Whizbang:Database:ListenKeepaliveInterval` | TimeSpan | `00:00:30` | `SELECT 1` keepalive on listener connection: a dead connection is noticed within one interval. A late subscription whose wake-up is lost does not wait for it; the connection's wait also times out at a one-second recheck, which runs no round trip. See [the LISTEN connection's keepalive](../workers/instance-liveness#listen-keepalive). Must be greater than zero; zero or a negative value is refused at startup, naming the key. |
| `Whizbang:Database:ListenReconnectInitialDelay` | TimeSpan | `00:00:01` | First reconnect attempt delay. |
| `Whizbang:Database:ListenReconnectMaxDelay` | TimeSpan | `00:00:30` | Reconnect backoff cap. |
| `Whizbang:Database:ListenReconnectBackoffMultiplier` | double | 2.0 | Exponential growth factor. |

## Env-var equivalents

Standard .NET `__` separator:
```
ConnectionStrings__appservice-db=Host=postgres-pgbouncer:6432;...
ConnectionStrings__appservice-db-direct=Host=postgres-primary:5432;...

Whizbang__Workers__Claim__PollingIntervalMilliseconds=250
Whizbang__Workers__Claim__PollingMaxIntervalMilliseconds=10000
Whizbang__Workers__Heartbeat__IntervalSeconds=5

Whizbang__Workers__InboxDrain__MaxHeldPayloadBytes=134217728
Whizbang__Workers__InboxDeserializeCache__MaxBytes=67108864

Whizbang__Database__PollingFallbackInterval=00:00:30
Whizbang__Database__ListenReconnectMaxDelay=00:00:30

Whizbang__Workers__OutboxCompletionFlush__Flusher__CoalesceWindowMs=10
Whizbang__Workers__OutboxCompletionFlush__Flusher__MaxBatchSize=500
```

## What devops needs to provision per service per environment

1. **One new connection string per service**: `ConnectionStrings:db-direct` — same DB target as the pooled `ConnectionStrings:db`, **bypasses pgbouncer** (typically port 5432 vs 6432). Same vault path as the pooled string with `-direct` suffix.
2. **(Optional) ConfigMap for the `Whizbang:*` tuning knobs** — defaults are sane.
3. **Network policy**: pods need outbound to **both** the pgbouncer port and postgres-direct port for each service DB. Same DB host, different ports — typically already permitted; just confirm.
4. **(Recommended) Health probe**: expose `IWorkNotificationListener.IsHealthy` per pod via `/health/notifications`.

## What devops does NOT need to do

- Open additional bypass-pool connections per worker — there are none.
- Track per-flusher pool sizing — flushers share the pooled pool.
- Configure pgbouncer for LISTEN — LISTEN traffic doesn't go through pgbouncer.
- Manage prepared statement caches — disabled by default in our recommended Npgsql config.

## Related

- [Notifications and pgbouncer](notifications-and-pgbouncer.md)
- [Performance tuning](performance-tuning.md)
- [Failure and recovery](failure-and-recovery.md)

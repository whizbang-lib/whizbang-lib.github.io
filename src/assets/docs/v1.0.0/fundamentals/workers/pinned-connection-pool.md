---
title: Pinned Worker Connection Pool
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Fundamentals
order: 6
description: >-
  Optional dedicated pool of long-lived PostgreSQL connections held by the
  hot-path background workers, bypassing pgbouncer to eliminate per-transaction
  DISCARD ALL overhead.
tags: 'workers, connections, pgbouncer, performance, throughput'
codeReferences:
  - src/Whizbang.Core/Workers/WhizbangPinnedPoolOptions.cs
  - src/Whizbang.Core/Workers/PinnedPoolServiceCollectionExtensions.cs
  - src/Whizbang.Core/Workers/IPinnedConnectionPool.cs
  - src/Whizbang.Core/Observability/PinnedPoolMetrics.cs
  - src/Whizbang.Data.Postgres/PostgresPinnedPoolServiceCollectionExtensions.cs
  - src/Whizbang.Data.Postgres/PinnedConnectionPool.cs
  - src/Whizbang.Data.Postgres/CoordinatorConnectionScope.cs
  - src/Whizbang.Core/Messaging/WorkCoordinatorGate.cs
testReferences:
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/PinnedConnectionPoolPrimitivesTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/PinnedPoolRegistrationTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/PinnedConnectionPoolIntegrationTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/PinnedConnectionPoolCoverageTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CoordinatorConnectionScopeLifetimeTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/WorkCoordinatorGatePinnedExemptionTests.cs
---

# Pinned Worker Connection Pool

Whizbang background workers normally share the pgbouncer-fronted connection pool with application traffic. Each transaction's return to the pool triggers `DISCARD ALL` to reset session state — a cheap call individually (~60 µs) but one that fires on *every* transaction, including the hot polling loops.

On the production-shaped bulk-import workload that motivated the feature, `DISCARD ALL` accounted for **22.5 % of total database time**. The pinned worker connection pool eliminates that overhead for the workers that actually drive the hot path.

## When to enable

The pinned pool is **opt-in** and **off by default**. Enable it when:

- Hot worker `DISCARD ALL` cost is observably eating a meaningful slice of DB time (use `pg_stat_statements`, filtered by `dbid` to isolate your service's database).
- You have a way to provide a direct PostgreSQL connection string that bypasses pgbouncer (typically pointing at port `5432` rather than the pgbouncer port `6432`).
- The host environment can spare the extra direct PG connections — see [Connection budget](#connection-budget) below.

Leave it off for development, single-instance deployments, or any environment where the pgbouncer hop is already low-latency and the worker fleet is small.

## How it works

```mermaid{caption="Pinned-pool topology — eligible tier-1+2 workers borrow a direct connection from the pinned pool and bypass pgbouncer's per-transaction DISCARD ALL, while application code and ineligible workers still acquire through pgbouncer and the NOTIFY listener holds its own direct LISTEN connection." tests=["PinnedConnectionPoolIntegrationTests.RealPool_BorrowAndDispose_RoundTripsConnectionAsync", "PinnedConnectionPoolIntegrationTests.RealPool_IneligibleWorker_ReturnsNoOpBorrowAsync"]}
graph LR
  Worker[Background worker<br/>tier-1+2 eligible] -->|Borrow| Pool[Pinned pool<br/>Size=1..N]
  Pool -->|Direct| PG[(PostgreSQL<br/>port 5432)]

  RegularCode[Application code<br/>+ ineligible workers] -->|Pool acquire| PgBouncer[pgbouncer<br/>port 6432]
  PgBouncer -.->|DISCARD ALL<br/>per txn| PG

  Listener[NOTIFY listener<br/>1 per pod] -->|Direct LISTEN| PG
```

Eligible workers borrow a connection from the pinned pool for the duration of their transaction, then return it. The connection itself stays open for `ConnectionLifetimeSeconds` (default 30 min) before being recycled. No `DISCARD ALL` fires because the connection never re-enters a multi-tenant pool.

### Connection scope per coordinator call {#coordinator-connection-scope}

{verified: CoordinatorConnectionScopeLifetimeTests.AcquireForEfCore_OpenedTheConnection_ReturnsItToThePoolWhenTheScopeEndsAsync, CoordinatorConnectionScopeLifetimeTests.AcquireForEfCore_ConnectionAlreadyOpen_LeavesItOpenWhenTheScopeEndsAsync}

Every coordinator call acquires its connection through `CoordinatorConnectionScope`, which makes the pinned-versus-fresh decision in one place:

- **Pinned** (`PinnedConnectionContext.Current` is set because an eligible worker borrowed from the pool): the borrowed connection is used, and the scope never closes or disposes it. The pool owns its lifetime.
- **Dapper driver, no pinned connection**: a fresh `NpgsqlConnection` is opened for the call and disposed when the scope ends.
- **EF Core driver, no pinned connection**: the `DbContext`'s own connection is used. If the scope finds it closed it opens it, and it now closes it again when the coordinator call ends, returning it to the Npgsql pool. EF Core closes only the connections it opened itself, so a scope that left the connection open kept one pooled connection checked out for the whole life of the DI scope. A connection the caller already had open, or one with a transaction in progress, is left exactly as found.

### Coordinator gate exemption {#coordinator-gate-exemption}

{verified: WorkCoordinatorGatePinnedExemptionTests.PinnedBorrow_PassesASaturatedGateWithoutWaitingOrTakingASlotAsync, WorkCoordinatorGatePinnedExemptionTests.NoPinnedBorrow_StillWaitsForASlotAsync}

Coordinator calls normally take a slot in the process-wide `WorkCoordinatorGate` (`WorkCoordinatorGateOptions.MaxConcurrent`, default 50). A caller with a pinned connection in context passes the gate without taking a slot, logged at Debug: a pinned borrow is already capped at the pool's `Size`, and the borrowing workers (the claim loop, lease renewal, and the completion and failure flushers) must never queue behind un-pinned drain bodies that are holding gate slots. Without the exemption a saturated gate delayed the very calls that complete work and renew leases, so rows lapsed and were re-offered while the drain held every slot. Callers without a pinned connection wait for a slot as before.

## Worker eligibility (tiers)

Eligibility is **tier-driven**, not per-worker config. The tiers reflect measured DB pressure, not arbitrary categorization.

### Tier 1 — always pinned when enabled

| Worker | Why it's tier 1 |
|---|---|
| `ClaimWorker` | Hot poll loop — calls `claim_work` + 3× `claim_orphaned_*` per wake; biggest single DB-time consumer |
| `OutboxPublishWorker` | Drains outbox work (`fetch_outbox_batch`), publishes, flushes completions |
| `HeartbeatWorker` | Upserts `wh_service_instances` on its cadence (30 s default, 60 s when the alive-lock is held); always-on |
| `LeaseRenewalWorker` | Flushes batched `wh_active_streams.lease_expiry` renewals as requests arrive; always-on |

### Tier 2 — flush channels (opt-in, default on)

Controlled by `IncludeFlushWorkers` (default `true`).

| Worker | What it flushes |
|---|---|
| `InboxHandlerWorker` | Calls `commit_handler_batch` (the two-tier handler-commit orchestrator) |
| `OutboxCompletionFlushWorker` | Calls `complete_outbox_published` for completed sends |
| `PerspectiveCompletionFlushWorker` | Calls `process_perspective_event_completions` for projected events |
| `FailureFlushWorker` | Calls `report_failures` for batched failure rollups |

### Not eligible

These workers do not borrow from the pinned pool — pinning them would cost a connection slot for marginal benefit.

- `TransportConsumerWorker`, `ServiceBusConsumerWorker` — transport I/O dominates; DB time is a small share.
- `PerspectiveMigrationWorker`, `OrphanInboxJanitor` — one-shot at startup.
- `MaintenanceWorker`, `BackupTickCoordinator`, `WhizbangShutdownService`, `IdleActivityTouchHookBinder` — periodic at minute-scale or lifecycle-only.
- `DeadLetterRecoveryWorker`, `RecentlyProcessedEventCacheSweepWorker` — periodic at minute-scale, marginal benefit.

### Opting in a custom worker

Consumer code (typically inside a service that defines its own background worker) can add custom workers to the eligibility set:

```csharp{
title: "Opt a custom worker into the pinned pool"
description: "Registers a consumer-defined background worker as pinned-pool eligible so it borrows a direct connection alongside the tier-1+2 defaults."
framework: "NET10"
category: "Workers"
difficulty: "INTERMEDIATE"
tags: ["pinned-pool", "custom-worker", "eligibility", "hosted-service", "opt-in"]
unverified: "verified by PinnedPoolRegistrationTests, which is outside the current coverage map"
}
services.AddWhizbangWorker<MyBulkImportPollingWorker>();
services.AddPinnedWorker<MyBulkImportPollingWorker>();
```

The opt-in is additive; the tier-1+2 defaults remain in effect. Use `ExcludeWorkers` (below) to remove a tier-default worker by short name.

## Configuration

The options class is `WhizbangPinnedPoolOptions`. The registration helper takes a configure callback so the consumer can bind from any configuration source — typically `Whizbang:Workers:PinnedPool` in `appsettings.json` / env vars (kept consistent with devops conventions), but the binding itself happens in the consumer (keeps `Whizbang.Core` AOT-clean).

| Property | Type | Default | Description |
|---|---|---|---|
| `ConnectionStringName` | string? | `null` | **Preferred.** Name of a key under standard `ConnectionStrings:*` configuration to resolve the direct conn string from (e.g. `"db-direct"`). Wins over `ConnectionString` when both are set. |
| `ConnectionString` | string? | `null` | Inline direct (non-pgbouncer) PG conn string. Fallback when `ConnectionStringName` is unset or unresolved. At least one of the two sources must resolve for the pool to take effect. |
| `Enabled` | bool | `false` | Master switch. `false` → workers stay on pgbouncer. |
| `Size` | int | `1` | Number of pinned connections held open. |
| `IncludeFlushWorkers` | bool | `true` | Whether tier-2 flush workers also pin. |
| `ExcludeWorkers` | IList&lt;string&gt; | `[]` | CLR short names (no namespace) of workers to skip. Escape hatch. |
| `ConnectionLifetimeSeconds` | int | `1800` | Auto-recycle a connection after this many seconds. |
| `BorrowTimeoutMilliseconds` | int | `5000` | How long a worker waits to borrow before throwing. Zero or less means [no deadline](#borrow-deadline). |

### The borrow deadline {#borrow-deadline}

A borrow does two things: it waits until the pool has room, and then, if no open connection is free, it opens one.
`BorrowTimeoutMilliseconds` covers both. When it runs out, the borrow throws `OperationCanceledException` and is counted
in `borrow.timeouts`. The message says which part ran out of time:

- **The pool had no room.** Raise `Size`, or look for a worker that holds a connection too long.
- **The pool had room, but the server did not open a connection in time.** Check that the server can be reached.

**No deadline.** With `BorrowTimeoutMilliseconds` at zero or less, a borrow from a full pool waits until a connection is
returned or the caller's token is canceled. It is never counted as a borrow timeout.
{verified: PinnedConnectionPoolIntegrationTests.RealPool_NoBorrowTimeout_ExhaustedPool_WaitsOutsideTheConnectTimeoutUntilCanceledAsync}

**The connect timeout bounds only opening a connection.** The connection string's own `Timeout` (15 seconds by default)
does not end the wait for room in the pool, whatever the deadline is. So a deadline longer than 15 seconds is waited out
in full, and even with no deadline a server that cannot be reached still fails the borrow, with Npgsql's own error.
{verified: PinnedConnectionPoolCoverageTests.Borrow_ServerRefusesTheConnection_FailsEveryTimeInsteadOfWaitingAsync, PinnedConnectionPoolCoverageTests.Borrow_DeadlineWhileTheServerDoesNotAnswer_NamesTheServerNotThePoolSizeAsync}

### Connection-string source: name vs inline

The pool resolves its connection string in this order:

1. **`ConnectionStringName`** — looked up via `IConfiguration.GetConnectionString(name)`. Recommended for production because it keeps the secret-bearing string under standard `ConnectionStrings:*` configuration alongside the rest of the app's database secrets — key-vault, env-var, and log-redaction conventions all apply uniformly.
2. **`ConnectionString`** — used when `ConnectionStringName` is unset OR the named key doesn't resolve. Convenient for tests / dev rigs / single-line registration.
3. Neither set → silent no-op (pool returns `NoOpPinnedConnectionPool`, workers stay on pgbouncer). Matches `Enabled=false` behaviour so the registration is safe to call unconditionally.

When configuring a real service, the typical pattern is a sibling under `ConnectionStrings:*`:

```jsonc{
title: "Configure a direct connection string for the pinned pool"
description: "Adds a direct (port 5432) sibling under ConnectionStrings and points the pinned pool at it by name, bypassing pgbouncer for hot-path workers."
category: "Workers"
difficulty: "BEGINNER"
tags: ["pinned-pool", "connection-string", "pgbouncer", "appsettings", "configuration"]
}
// appsettings.json
{
  "ConnectionStrings": {
    "db":        "Host=…;Port=6432;…", // pgbouncer (existing)
    "db-direct": "Host=…;Port=5432;…"  // direct (new)
  },
  "Whizbang": {
    "Workers": {
      "PinnedPool": {
        "Enabled": true,
        "ConnectionStringName": "db-direct"
      }
    }
  }
}
```

### Minimal registration

```csharp{
title: "Register the pinned pool from configuration"
description: "Binds the full WhizbangPinnedPoolOptions from the Whizbang:Workers:PinnedPool section so every setting is config-driven, keeping Whizbang.Core AOT-clean."
framework: "NET10"
category: "Workers"
difficulty: "BEGINNER"
tags: ["pinned-pool", "registration", "options-binding", "configuration", "dependency-injection"]
unverified: "verified by PinnedPoolRegistrationTests, which is outside the current coverage map"
}
services.AddWhizbangPinnedWorkerPool(opts => {
  // Bind everything from the configured section — both ConnectionStringName
  // and any other settings come through this single call.
  builder.Configuration.GetSection("Whizbang:Workers:PinnedPool").Bind(opts);
});
// Swap the default no-op pool for the PostgreSQL implementation
// (from Whizbang.Data.Postgres; call AFTER AddWhizbangPinnedWorkerPool).
services.AddWhizbangPostgresPinnedPool();
```

`AddWhizbangPinnedWorkerPool` alone registers only the options, the eligibility registry, and a `NoOpPinnedConnectionPool` default. The PostgreSQL-backed pool is swapped in by `AddWhizbangPostgresPinnedPool()` (in `Whizbang.Data.Postgres`), which is safe to call unconditionally — it leaves the no-op in place when `Enabled=false` or no connection string resolves.

The simpler "everything in code" shape, when you don't want config-driven values (test/dev):

```csharp{
title: "Register the pinned pool entirely in code"
description: "Sets the direct connection string and enables the pool inline without a config section — the minimal test/dev shape for the pinned worker pool."
framework: "NET10"
category: "Workers"
difficulty: "BEGINNER"
tags: ["pinned-pool", "registration", "connection-string", "dev", "dependency-injection"]
unverified: "verified by PinnedPoolRegistrationTests, which is outside the current coverage map"
}
services.AddWhizbangPinnedWorkerPool(opts => {
  opts.ConnectionString = builder.Configuration.GetConnectionString("WorkerDirect");
  opts.Enabled = true;
});
services.AddWhizbangPostgresPinnedPool();
```

### Tuning size

```csharp{
title: "Tune the pinned pool size"
description: "Raises the pinned pool to two connections so the hot ClaimWorker no longer shares a single wire with the tier-2 flush workers, easing borrow contention."
framework: "NET10"
category: "Workers"
difficulty: "INTERMEDIATE"
tags: ["pinned-pool", "pool-size", "tuning", "flush-workers", "throughput"]
unverified: "verified by PinnedPoolRegistrationTests, which is outside the current coverage map"
}
services.AddWhizbangPinnedWorkerPool(opts => {
  opts.ConnectionString = builder.Configuration.GetConnectionString("WorkerDirect");
  opts.Enabled = true;
  opts.Size = 2;                                // splits ClaimWorker from flush workers
  opts.IncludeFlushWorkers = true;
});
```

### Surgical exclusion

```csharp{
title: "Exclude a specific worker from the pinned pool"
description: "Uses ExcludeWorkers to drop a tier-default worker by short name so it stays on pgbouncer while the rest of the fleet remains pinned."
framework: "NET10"
category: "Workers"
difficulty: "ADVANCED"
tags: ["pinned-pool", "exclude-workers", "heartbeat", "eligibility", "escape-hatch"]
unverified: "verified by PinnedConnectionPoolPrimitivesTests (Registry_ExcludeWorkers_OverridesTierAsync), which is outside the current coverage map"
}
services.AddWhizbangPinnedWorkerPool(opts => {
  opts.ConnectionString = builder.Configuration.GetConnectionString("WorkerDirect");
  opts.Enabled = true;
  opts.Size = 1;
  opts.ExcludeWorkers = new[] { "HeartbeatWorker" };  // investigating heartbeat under pinning
});
```

## Connection budget

The total direct PG connections per pod increases by `Size`. Sizing math:

```
direct_pg_conns_per_pod = 1 (LISTEN)
                       + Size (pinned pool)
total_direct_pg_conns   = num_pods × direct_pg_conns_per_pod
```

At `Size=1` and 50 pods, that's **100 direct PG conns** plus whatever pgbouncer is using. Match this against your PostgreSQL `max_connections` and pgbouncer's `default_pool_size`. If you have headroom for more direct conns, raising `Size` is reasonable.

`Size=1` is the right starting point. Raise to `2` if you observe pinned-pool borrow timeouts in logs (worker queuing on a single wire is hurting flush latency).

## Validation

The registration extension validates `Size > 0` at startup when `Enabled=true` and an inline `ConnectionString` is set — catching the "Size left at 0 while enabled" misconfiguration before it silently degrades to pgbouncer overhead. If neither `ConnectionStringName` nor `ConnectionString` resolves to a non-empty string, the feature silently no-ops — workers continue using pgbouncer. This is intentional: it lets you ship the registration code into all environments and toggle on per-environment via configuration.

## Observability

Three metrics surface the pinned pool's behaviour (meter `Whizbang.Workers.PinnedPool`):

| Metric | Type | Tags | What it shows |
|---|---|---|---|
| `whizbang.workers.pinned_pool.borrow.duration` | histogram (ms) | `worker` | Time from borrow request to connection handed out — should be near-zero in steady state. |
| `whizbang.workers.pinned_pool.borrow.timeouts` | counter | `worker` | Borrows that reached `BorrowTimeoutMilliseconds` without a connection. If non-zero, read the error: it says whether the pool was full or the server did not answer ([the borrow deadline](#borrow-deadline)). |
| `whizbang.workers.pinned_pool.connection_recycles` | counter | — | Connection recycles driven by `ConnectionLifetimeSeconds`. |

Pair these with `pg_stat_statements` to confirm the post-enable `DISCARD ALL` share has dropped.

## Migration from un-pinned

The feature is purely additive — no code changes required in workers. Worker classes don't know they're being pinned; the borrow is plumbed through the existing `IWorkCoordinator` resolution path. Toggling `Enabled` between `true` and `false` is safe at any time (a rolling deploy is sufficient — no migration window required).

## Related

- [Worker classification](./worker-classification.md) — which workers are NOTIFY-driven, channel-driven, or timer-driven.
- [Instance liveness](./instance-liveness.md) — the direct LISTEN connection and the advisory-lock liveness signal.
- [PerspectiveWorker NOTIFY wake](./perspective-worker-notify.md) — the LISTEN/NOTIFY consumer side.

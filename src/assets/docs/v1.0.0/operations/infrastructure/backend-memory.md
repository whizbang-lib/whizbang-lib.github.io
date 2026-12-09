---
title: Backend Memory and Connection Sizing
pageType: guide
version: 1.0.0
category: Infrastructure
order: 11
description: >-
  What one PostgreSQL backend costs a Whizbang service in memory, why resets and recycling do not lower it, how the
  maintenance lane gives heavy work's memory back, which connections an instance and a service hold, and how to size
  max_connections, pooler pools and direct connections on a database server shared by many services
tags: >-
  operations, postgres, memory, connections, max_connections, pgbouncer, pooler, sizing, backends, huge_pages,
  connection lanes, maintenance lane, shared server
codeReferences:
  - src/Whizbang.Data.Postgres/ConnectionLaneOptions.cs
  - src/Whizbang.Data.Postgres/Notifications/ConnectionLaneRegistration.cs
  - src/Whizbang.Data.Postgres/Notifications/ConnectionLaneDataSources.cs
  - src/Whizbang.Data.Postgres/MaintenanceLane.cs
  - src/Whizbang.Data.Postgres/RecyclingLaneConnection.cs
  - src/Whizbang.Core/Workers/LaneConnectionRecyclePolicy.cs
  - src/Whizbang.Core/Workers/MaintenanceLane.cs
  - src/Whizbang.Data.Postgres/PostgresTransactionPooler.cs
  - src/Whizbang.Data.Postgres/PostgresHeavyWorkAdmission.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/BackendMemory/BackendMemoryBudgetTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/BackendMemory/BackendMemoryMeasureTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/BackendMemory/RecyclingLaneConnectionTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/LaneConnectionRecyclePolicyTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceLaneScopeTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/RoleGatedWorkerLaneGuardTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ConnectionLanes/ConnectionLaneOptionsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ConnectionLanes/ConnectionLaneIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ConnectionLanes/MaintenanceLaneIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PostgresTransactionPoolerTests.cs
---

# Backend Memory and Connection Sizing

Every PostgreSQL connection is a server process of its own, a **backend**. A backend that serves Whizbang compiles the
framework's PL/pgSQL functions, caches a plan for every statement inside them, and caches the catalog entries of every
table and index it touches, and it keeps all of it until it exits. On a server that hosts many service databases, that
cache, not `max_connections`, is what runs out first: the server's memory is roughly **backends × 20 to 28 MB**.

This page gives the measured cost, explains what does and does not lower it, lists the connections an instance and a
service hold, and turns the numbers into settings for `max_connections`, the pooler's pools and the direct connections.

## What a backend costs {#what-a-backend-costs}
{verified: BackendMemoryBudgetTests.AHotPathOnlyBackend_StaysInsideItsMemoryBudgetAsync, BackendMemoryBudgetTests.AHotPathOnlyBackend_CompilesNoMaintenanceOrIntegrityFunctionAsync}

Measured on PostgreSQL 17, on a service database of 777 functions, 193 tables and 468 indexes, by reading the
backend's own memory contexts (`pg_backend_memory_contexts`) after each workload:

| The backend has run | Memory it keeps |
|---|---|
| The hot path once (claims, commits, perspective batches, inbox and outbox) | about **19.6 MB** |
| The hot path, a maintenance pass and an integrity sweep (a mixed backend) | about **27.8 MB** |

The hot-path figure breaks down as:

| Part | Size | What it is |
|---|---|---|
| Cached plans | about 11.4 MB in about 523 statements | One plan per SQL statement inside each function the backend called, kept for the next call |
| Compiled functions | about 3.6 MB in 47 functions | The PL/pgSQL function bodies, compiled on first call |
| Catalog caches | about 4.2 MB | Relation, index and type entries for every table the backend touched |
| Each perspective table touched | about 30 KB more | The table's relation cache entry and the index information of its indexes |

A maintenance pass and an integrity sweep add about **12.7 MB** of compiled functions and plans on top of the hot
path, and later cycles add about 0.03 MB each. That is the difference between a hot-path backend and a mixed one, and
it is why that work no longer runs on the pooled connections (see [the maintenance lane](#recycling-a-lane-connection)).

The cost is per backend, not per instance or per service: every pooled backend that has served the hot path once holds
it, whichever instance borrowed it. Running work adds more on top (`work_mem` per sort or hash, temporary buffers), and
the figures above do not count it.

**The hot path's footprint is held by a test.** `BackendMemoryBudgetTests` runs the hot path on one backend and fails if
it keeps more than **24 MB**, compiles more than **55 functions**, caches more than **600 statements**, or compiles any
maintenance or integrity function. A change that grows any of them must say what it costs every backend.

### Reading a backend's memory {#reading-a-backends-memory}

PostgreSQL 14 and later show a backend's memory contexts. On your own session:

```sql{
title: "The largest memory contexts of the current backend"
description: "Groups the current backend's memory by context name, largest first: CachedPlan and the PL/pgSQL function contexts are the framework's caches."
category: "Operations"
difficulty: "INTERMEDIATE"
tags: ["postgres", "memory", "backends", "diagnostics"]
unverified: "a PostgreSQL catalog query an operator runs; the measurement it mirrors is BackendMemoryMeasureTests.Measure_BackendMemoryAsync"
}
SELECT name, count(*) AS contexts, pg_size_pretty(sum(total_bytes)) AS total
FROM pg_backend_memory_contexts
GROUP BY name
ORDER BY sum(total_bytes) DESC
LIMIT 10;
```

For another backend, `SELECT pg_log_backend_memory_contexts(<pid>);` writes that backend's contexts to the server log
(a superuser, or a role granted the function). The connections Whizbang opens carry their purpose in
`application_name` (see [what an instance holds](#what-an-instance-holds)), so `pg_stat_activity` tells a lane's
backend from a pooled one.

## Resets free nothing {#resets-free-nothing}
{verified: BackendMemoryBudgetTests.DiscardAll_FreesNoCompiledFunctionOrCachedPlan_SoHeavyWorkIsRecycledNotResetAsync}

`DISCARD PLANS` and `DISCARD ALL` invalidate a backend's cached plans, but the memory stays allocated, and compiled
functions are not touched at all. Measured on a backend that ran a maintenance pass: both together freed 0.00 MB, and
the next call rebuilt the plans in the memory that was still there. Only the backend's exit gives its memory back.

So a reset is never the way to shrink a backend. This is also why the pooled path can drop its reset behind a
transaction-mode pooler: with `Whizbang:Postgres:<connection>:TransactionPooler=true`, a connection returning to the
client pool no longer sends `DISCARD ALL` ([transaction-mode poolers](../configuration/configuration-reference#transaction-mode-poolers)).
That reset cost one statement per return and freed nothing.

## Recycling a hot-path backend does not help {#recycling-a-hot-path-backend}

Closing a pooled backend and opening a new one does not lower the server's memory for long. A pooled backend serves the
hot path again within its first borrow, so it refills to its 19.6 MB on its first call, and the server pays the
connection's start-up (a process, authentication, TLS) and every plan again for nothing. A pooler's server lifetime
setting, or Npgsql's `Connection Lifetime`, does not change the floor either. The floor is set by how many backends
there are, so the levers are the number of backends and what runs on them, which the rest of this page covers.

## Recycling a lane connection {#recycling-a-lane-connection}
{verified: RecyclingLaneConnectionTests.AHeavyCycle_EndsTheBackendThatRanIt_AndTheNextCycleStartsWithNothingCachedAsync, RecyclingLaneConnectionTests.ALightCycle_KeepsAYoungConnection_AndTheCapRecyclesItAsync, RecyclingLaneConnectionTests.TheSlotsConnectionString_IsUnpooled_AndSuffixesTheApplicationNameAsync, LaneConnectionRecyclePolicyTests.AHeavyCycle_RecyclesEvenAYoungConnectionAsync, LaneConnectionRecyclePolicyTests.AConnectionAtItsLifetimeCap_IsRecycledWhateverTheCycleAsync, LaneConnectionRecyclePolicyTests.TheDefaults_RecycleAfterHeavyWork_AndCapAtTenMinutesAsync}

Heavy work is different from the hot path: it runs on one instance per service, a few times an hour, and its 12.7 MB is
needed only while it runs. So it runs on the [maintenance lane](../configuration/configuration-reference#the-maintenance-lane),
on the instance that holds the maintainer role, and the lane gives the memory back by closing its connection:

- **Each slot holds one unpooled connection**, named `whizbang-<instance>-maintenance-<n>`, so closing it ends the
  backend rather than returning it to a pool.
- **A heavy slot closes its connection after every heavy cycle** (the maintenance pass, an integrity sweep). The
  backend that compiled the maintenance and integrity functions exits, and the next cycle opens a fresh one.
- **The light slot** (slot 1: the checkpoint publish, the integrity delivery drain, the repair drain) keeps its
  connection between cycles, and **every slot closes its connection at its lifetime cap**.
- **An instance that loses the role, or is paused, closes the lane's connections**: idle ones at once, borrowed ones
  when they come back.

| Setting | Default | What it does |
|---|---|---|
| [`Whizbang:ConnectionLanes:RecycleAfterHeavyCycle`](../configuration/configuration-reference#the-maintenance-lane) | `true` | Closes a heavy slot's connection after each heavy cycle |
| [`Whizbang:ConnectionLanes:MaxLifetimeSeconds`](../configuration/configuration-reference#the-maintenance-lane) | `600` | The longest a slot keeps one connection; `0` for no cap |

```mermaid{caption="A maintenance lane slot across two cycles. The heavy cycle's backend exits when the cycle ends, so the 12.7 MB it compiled is freed; the light slot keeps its connection until the lifetime cap." tests=["RecyclingLaneConnectionTests.AHeavyCycle_EndsTheBackendThatRanIt_AndTheNextCycleStartsWithNothingCachedAsync","RecyclingLaneConnectionTests.ALightCycle_KeepsAYoungConnection_AndTheCapRecyclesItAsync","LaneConnectionRecyclePolicyTests.AConnectionAtItsLifetimeCap_IsRecycledWhateverTheCycleAsync"]}
sequenceDiagram
    participant W as Role-gated worker
    participant S as Heavy slot (whizbang-i-maintenance-2)
    participant B as PostgreSQL backend
    W->>S: borrow the slot
    S->>B: open (unpooled)
    W->>B: maintenance pass (compiles functions, caches plans)
    W->>S: end the cycle (heavy)
    S->>B: close: the backend exits, its memory is freed
    W->>S: next cycle: borrow the slot
    S->>B: open a fresh backend
```

A service with no credential-bearing connection string for the maintenance role (for example one that connects only
through a data source built in code) has no lane: its maintenance and integrity work stays on the pooled connections, as
before, and startup says so once at Information. A pooled connection cannot be used instead: closing it returns it to
its pool, and the backend keeps the memory.

## What an instance holds {#what-an-instance-holds}
{verified: ConnectionLaneIntegrationTests.EachLane_ShowsItsApplicationNameInPgStatActivityAsync, ConnectionLaneOptionsTests.TheDefaults_AreSmallAndBoundedAsync}

Each instance opens these connections. The [connection lanes](../configuration/configuration-reference#connection-lanes)
are small data sources of their own, each named in `application_name`, and resolved through
[one connection string order](../configuration/configuration-reference#connection-roles):

| Connection | `application_name` | Path | At rest | At most (defaults) | Where |
|---|---|---|---|---|---|
| Pooled hot path | the application's | `<key>`, usually through the pooler | what the work needs | `ConnectionPool:MaxPoolSize` (Npgsql's 100 unless set) client connections | every instance |
| Signal lane | `whizbang-<instance>` | direct (`<key>-signal`, then `<key>-direct`) | 1 (the LISTEN connection) | `SignalSize` (3): a self-test's LISTEN and NOTIFY, a send | every instance |
| Coordination lane | `whizbang-<instance>-coordination` | the pooled `<key>`, through the pooler | 0 | `CoordinationSize` (2) client connections | every instance |
| Probe lane | `whizbang-<instance>-probe` | the pooled `<key>`, through the pooler | 0 | `ProbeSize` (1): one wake-probe tick at a time | every instance |
| Stamper lane | `whizbang-<instance>-stamper` | direct, unpooled (`<key>-direct`) | 1 while it holds the role | 1 | the `commit-stamper` role holder only |
| Maintenance lane, per database | `whizbang-<instance>-maintenance-<n>` | direct, unpooled (`<key>-maintenance`, then `<key>-direct`) | 0 to 2 | `MaintenanceSize` (2), plus a clone of a slot's connection while a step runs beside work on it | the maintainer-role holder only |
| Heavy-work lease | `whizbang-heavy-<kind>` | on the maintenance lane, the heavy slot's own connection renamed while held; elsewhere a connection of its own | 0 | 1 per piece of admitted heavy work | the instance running it |
| Schema initialization | the application's | `<key>-init` only | 0 | 1 while it runs | at start, and the reconcile steps that need the owner role |

At the defaults every instance holds **one direct connection at rest** (the LISTEN connection) and at most
`SignalSize` = **3** at its peak. The `commit-stamper` role holder adds **one** (the stamper's), and the maintainer-role
holder up to `MaintenanceSize` = **2** for each database its contexts reach, plus the [pinned pool's](../configuration/configuration-reference#pinned-connection-pool)
when it is enabled. The coordination stores and the wake probes keep no session, so they go through the pooler: up to
`CoordinationSize + ProbeSize` = 3 client connections per instance, which cost the server nothing beyond the pooler's
own pool. The [heavy-work lease](storage-maintenance#server-wide-admission-of-heavy-work) is
counted across the whole server, so it is bounded by `Whizbang:HeavyWork:MaxConcurrent` (3) server-wide, not per
instance.

## Sizing a shared server {#sizing-a-shared-server}

The order matters: memory sets the number of backends the server can carry, the direct connections are taken out of
it, and what is left is shared among the pooler's pools.

```mermaid{caption="From the server's memory to each pool: memory decides max_connections, the direct connections every service holds come off the top, and the rest is divided among the pooler's database and user pools." tests=["BackendMemoryBudgetTests.AHotPathOnlyBackend_StaysInsideItsMemoryBudgetAsync","ConnectionLaneOptionsTests.TheDefaults_AreSmallAndBoundedAsync"]}
graph TB
    RAM["RAM × target share"] --> MAX["max_connections<br/>= (RAM × target − shared_buffers − fixed) ÷ per-backend cost"]
    MAX --> RES["reserved<br/>(superuser, replication, autovacuum)"]
    MAX --> DIR["direct connections<br/>Σ services (pods × per-pod + role holders)"]
    MAX --> POOL["pooler backends<br/>Σ (database, user) pool_size"]

    style RAM fill:#f8f9fa,stroke:#6c757d,stroke-width:1px
    style MAX fill:#cce5ff,stroke:#004085,stroke-width:2px
    style DIR fill:#fff3cd,stroke:#ffc107,stroke-width:2px
    style POOL fill:#d4edda,stroke:#28a745,stroke-width:2px
    style RES fill:#e2e3e5,stroke:#6c757d,stroke-width:1px
```

### max_connections {#sizing-max-connections}

```text
max_connections ≈ (RAM × target − shared_buffers − fixed overhead) ÷ per-backend cost
```

- **target**: the share of the server's memory backends may use, such as 0.8; the rest is for the page cache and
  bursts.
- **fixed overhead**: what the server needs whatever the backend count: autovacuum workers and their
  `maintenance_work_mem`, WAL buffers, the background processes, the operating system.
- **per-backend cost**: about 28 MB for a mixed backend, about 20 MB where only the hot path runs on the pooled
  backends (the maintenance lane keeps heavy work off them). Use the mixed figure for any service that runs without a
  maintenance lane. Add the `work_mem` your heaviest concurrent queries use if it is large.

For example, a 64 GB server at a 0.8 target with 16 GB of shared buffers and 4 GB of fixed overhead:
(51.2 − 16 − 4) GB ÷ 28 MB ≈ **1,100 backends**. Setting `max_connections` far above that number does not let the
server carry more: it lets it run out of memory instead of refusing a connection.

### Pooler pools per database and user {#sizing-pooler-pools}

A pooler (PgBouncer, or one built into a managed server) keeps one pool of server backends per database and user. Every
pool's backends count against `max_connections`:

```text
Σ pool_size (over every database and user) ≈ max_connections − reserved − Σ direct connections
```

Divide what is left by the busy pairs, weighted by load, and give a quiet database a small pool. A pool does not need
to match its clients: many instances, each with a client pool of up to `MaxPoolSize`, share one server pool, and the
pooler queues a client until a backend is free. The pool only needs to cover the concurrent transactions the service
really runs.

### Direct connections per pod and per service {#sizing-direct-connections}

The direct connections bypass the pooler, so each is a backend of its own for as long as it is open:

```text
direct connections per pod             = 1 at rest (the LISTEN connection), up to SignalSize at peak     (3 by default)
direct connections per service at rest = N + 1 (the stamper) + 0 to MaintenanceSize per database          (N instances)
direct connections per service at peak = 3N + 1 + MaintenanceSize per database, plus a slot's clone while a step runs beside work on it
```

Size `max_connections` for the peak, and expect the rest figure in steady state: one backend per pod (its LISTEN
connection), one per service for the commit-order stamper, and up to two more per database the service's contexts reach
([a lane per database](../configuration/configuration-reference#a-lane-per-database)) on the instance that holds the
maintainer role while maintenance runs. Each database's server counts its own lane. The signal lane's peak is a moment during a self-test or a send. The
coordination stores and the wake probes are pooled client connections, counted in the pooler's pool for the database
and user, not here. Lower the lane sizes only within their ranges
([connection lanes](../configuration/configuration-reference#connection-lanes)); a lane that is too small makes its
callers wait, never borrow from another lane.

**The pooled lanes stay warm.** A client connection to a transaction-mode pooler costs no server backend while idle, but
opening one costs the pooler a login (and a managed pooler an authentication lookup). On an entry marked
`TransactionPooler=true`, the application's pool and the coordination and probe lanes keep idle client connections for
`PooledIdleLifetimeSeconds` (30 minutes) and keep `PooledMinPoolSize` (1) open, so a periodic job does not log in again
each time ([transaction-mode poolers](../configuration/configuration-reference#transaction-mode-poolers)).

**A service in the `public` schema sends no `search_path`**, so any transaction-mode PgBouncer accepts its pooled lanes
(#2947). **A service in a named schema needs the pooler to carry it**, because the pooled lanes' SQL is unqualified:
`track_extra_parameters = search_path` (or PgBouncer 1.26 and later), or `ignore_startup_parameters` including
`search_path` together with the role's default set on the server (`ALTER ROLE ... SET search_path`). See
[connection lanes](../configuration/configuration-reference#connection-lanes).

### A managed pooler's max_connections is a ceiling, not a budget {#pooler-ceiling-not-budget}

A managed server's tier publishes a `max_connections`, and a managed pooler a connection limit. Each is the most the
platform allows, chosen without knowing what one backend of your workload costs. A server sized by the
[formula above](#sizing-max-connections) for Whizbang backends often carries fewer than its tier's ceiling; set the
pools from the formula and leave the ceiling as a ceiling. A fleet that grows into the tier's number runs out of memory
before it runs out of connections.

### The pooler's query_wait_timeout must be at or below the command timeout {#query-wait-timeout}

When every backend of a pool is busy, the pooler queues a client's query. PgBouncer gives up on it after
`query_wait_timeout` (120 seconds by default) and returns an error. If that is longer than the client's command timeout
(30 seconds on the pooled connection unless set; see [command timeouts](../configuration/configuration-reference#command-timeouts)),
the client times out first on a query that never started, and the pooler still holds the query in its queue. Set
`query_wait_timeout` at or below the pooled connection's command timeout, so a saturated pool shows as the pooler's own
error, at once and named, rather than as slow queries.

### Check huge_pages on large shared buffers {#huge-pages}

Every backend maps the server's shared buffers. With ordinary 4 KB pages, each backend needs about 2 MB of page tables
for each 1 GB of shared memory it touches, which is not in the per-backend figures above: with 16 GB of shared buffers
and 1,000 backends that is up to tens of GB. Huge pages remove almost all of it. Check that `huge_pages` is in effect
(`SHOW huge_pages_status;` on PostgreSQL 17 and later reports `on`); `huge_pages = try`, the default, quietly runs
without them when the operating system has none reserved. On a managed server, it is the provider's setting.

## Watching it on a live server {#watching-it-on-a-live-server}

```sql{
title: "Backends per database and connection kind"
description: "Counts every backend on the server by database and application_name, so the LISTEN connections, the lanes, the heavy-work leases and the pooled backends can be told apart."
category: "Operations"
difficulty: "INTERMEDIATE"
tags: ["postgres", "connections", "pg_stat_activity", "sizing"]
unverified: "a PostgreSQL catalog query an operator runs; the names it groups by are ConnectionLaneIntegrationTests.EachLane_ShowsItsApplicationNameInPgStatActivityAsync"
}
SELECT datname,
       CASE
         WHEN application_name LIKE 'whizbang-heavy-%'             THEN 'heavy work'
         WHEN application_name LIKE 'whizbang-%-maintenance-%'     THEN 'maintenance lane'
         WHEN application_name LIKE 'whizbang-%-coordination'      THEN 'coordination lane'
         WHEN application_name LIKE 'whizbang-%-probe'             THEN 'probe lane'
         WHEN application_name LIKE 'whizbang-%'                   THEN 'signal lane'
         ELSE coalesce(nullif(application_name, ''), backend_type)
       END AS kind,
       count(*) AS backends
FROM pg_stat_activity
GROUP BY 1, 2
ORDER BY 3 DESC;
```

Compare the total with `SHOW max_connections;` and the server's memory: memory that rises in step with the backend
count is the per-backend cost at work, and the remedy is fewer backends (smaller pools, the pooler in front of the
pooled path), not a reset.

## Design choices {#design-choices}

| Choice | Reason | Verified |
|---|---|---|
| Heavy work gives its memory back by closing its connection, not by a reset. | A reset frees no compiled function and no cached plan; only the backend's exit does. If PostgreSQL ever changes that, the test fails and the recycle is revisited. | {verified: BackendMemoryBudgetTests.DiscardAll_FreesNoCompiledFunctionOrCachedPlan_SoHeavyWorkIsRecycledNotResetAsync, RecyclingLaneConnectionTests.AHeavyCycle_EndsTheBackendThatRanIt_AndTheNextCycleStartsWithNothingCachedAsync} |
| The maintenance lane exists only on the maintainer-role holder. | Fleet-wide work runs on one instance per service; a lane on every instance would add direct connections on every pod for work only one runs. An instance that loses the role closes the lane's connections. | {verified: MaintenanceLaneScopeTests.OnAnInstanceWithoutTheTurn_TheScopeIsPlain_AndTheLaneLetsItsConnectionsGoAsync, MaintenanceLaneIntegrationTests.OnRoleLoss_IdleSlotsCloseAtOnce_BorrowedOnesOnReturn_AndTheNextTurnReopensAsync, RoleGatedWorkerLaneGuardTests.EveryRoleGatedWorker_OpensItsScopesOnTheMaintenanceLaneAsync} |
| The pooled hot path stays reset-free behind a transaction pooler, and is not recycled. | The reset frees nothing and costs a statement per return (#2347); a recycled hot-path backend refills on its first call. The hot path's footprint is held by a budget instead. | {verified: PostgresTransactionPoolerTests.AConnectionMarkedAsBehindAPooler_StopsTheResetOnCloseAsync, BackendMemoryBudgetTests.AHotPathOnlyBackend_StaysInsideItsMemoryBudgetAsync} |
| The integrity receptors every instance runs stay on the pooled path. | They handle messages on every instance as part of the hot path, not fleet-wide work on the role holder; moving them to a lane would give every pod more direct connections. The lane serves exactly the eight role-gated workers. | {verified: RoleGatedWorkerLaneGuardTests.TheRoleGatedWorkers_AreTheEightTheLaneServesAsync} |
| The coordination stores and the wake probes go through the pooler; only the LISTEN connection, the stamper and the maintenance lane stay direct. | They keep no session, so a direct connection per instance would cost a backend on every pod for nothing; the stamper stays direct so no pooler queue delays the ordering of commits. A source guard keeps any session-level advisory lock off the pooled lanes. | {verified: ConnectionLaneRegistrationTests.TheLanes_AreSeparateDataSources_SizedNamedAndRoutedPerLaneAsync, SessionAdvisoryLockSourceGuardTests.OnlyTheTwoUnpooledSites_TakeASessionLevelAdvisoryLockAsync} |
| With no credential-bearing maintenance string, there is no lane. | A slot must close a backend; borrowing the application's pooled data source would return the connection to its pool and keep the memory. | {verified: MaintenanceLaneIntegrationTests.WithNoCredentialBearingString_ThereIsNoLane_AndMaintenanceStaysOnThePooledPathAsync} |

## Related

- [Configuration reference: connection roles, lanes and the maintenance lane](../configuration/configuration-reference#connection-lanes)
- [Storage maintenance: server-wide admission of heavy work](storage-maintenance#server-wide-admission-of-heavy-work)
- [Transient database failures: when the database is unavailable](../../fundamentals/workers/transient-database-failures#database-unavailable)
- [Notifications and pgbouncer](../../fundamentals/work-coordinator/notifications-and-pgbouncer)

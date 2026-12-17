---
title: Testing a new engine
order: 6
---

# Testing a new engine

A conformant engine implementation passes the standard test suite. Here's what you need to write — and what you can reuse.

## Test projects

Pattern matches `Whizbang.Data.<Engine>` and `Whizbang.Data.<ORM>.<Engine>`:

```
tests/Whizbang.Data.<Engine>.Tests/                  Engine-level tests (SQL functions)
tests/Whizbang.Data.<ORM>.<Engine>.Tests/            ORM-level integration tests
```

For Postgres + EFCore, see `tests/Whizbang.Data.EFCore.Postgres.Tests/` for the shipping reference (~31 SQL function tests + ~16 IWorkCoordinator method tests + ~280 broader integration tests).

## Per-SQL-function tests

Each new SQL function gets a dedicated `*SqlTests.cs` file. Pattern:

```csharp
public class ClaimWorkSqlTests : EFCoreTestBase {

  [Test]
  public async Task ClaimWork_FunctionExists_InPublicSchemaAsync() { /* pg_proc EXISTS check */ }

  [Test]
  public async Task ClaimWork_HasExpectedSignatureAsync() { /* pg_get_function_arguments check */ }

  [Test]
  public async Task ClaimWork_EmptyQueues_DoesNotInvokeOrphanClaimSubfunctionsAsync() {
    // Reset pg_stat_user_functions, call claim_work on empty DB, verify sub-functions never ran
  }

  [Test]
  public async Task ClaimWork_OutboxHasUnprocessedWork_ReturnsThatWorkAsync() { /* happy path */ }

  [Test]
  public async Task ClaimWork_RespectsMaxStreamsCapAsync() { /* insert N+M rows, claim with cap=N, expect ≤N returned */ }

  [Test]
  public async Task ClaimWork_LocksClaimedRowsToCallerAsync() { /* verify instance_id + lease_expiry set after claim */ }

  [Test]
  public async Task ClaimWork_FullBatch_RaisesHasMoreNoticeAsync() { /* subscribe to NpgsqlConnection.Notice, verify */ }
}
```

Cover at minimum:

- **Function existence + signature** (cheap; catches schema-drift regressions).
- **Empty-call short-circuit** (load-bearing performance contract).
- **Happy path** (insert, call, verify side effects).
- **Cap behavior** (verify limits respected).
- **Locking semantics** (concurrent callers don't double-claim).
- **NOTIFY emission** (when applicable).

## Per-IWorkCoordinator-method tests

`tests/Whizbang.Data.<ORM>.<Engine>.Tests/EFCore<Method>Tests.cs` — verify the C# wrapper invokes the SQL function correctly with proper parameter binding:

```csharp
public class EFCoreRecordHeartbeatTests : EFCoreTestBase {

  [Test]
  public async Task RecordHeartbeatAsync_NewInstance_InsertsRowAsync() { /* call, verify row present */ }

  [Test]
  public async Task RecordHeartbeatAsync_ExistingInstance_AdvancesLastHeartbeatAtAsync() { /* call twice, verify advance */ }

  [Test]
  public async Task RecordHeartbeatAsync_NullRequest_ThrowsAsync() { /* validation */ }
}
```

## Test fixture (postgres reference)

`EFCoreTestBase.cs` in the Postgres reference provides:

- Shared testcontainer (`SharedPostgresContainer`) that starts once and is reused.
- Per-test database isolation: every EF Core Postgres fixture creates its scratch database through
  `PerTestDatabaseFactory` (a copy of the migrated template) and drops it in its teardown.
- Pre-configured `NpgsqlDataSource` with JSON serializer + pgvector mappings.
- `EnsureWhizbangDatabaseInitializedAsync()` runs all migrations.
- Helper methods like `CreateTestEnvelope` and `CreateTestOutboxMessage`.

Adapt for your engine — the principle is "fresh schema per test, container reused across tests."

A fixture tears down in exactly one place (#1954). TUnit runs a fixture's `[After(Test)]` hooks and then disposes the
instance when it is `IAsyncDisposable` or `IDisposable`, so a fixture that is both runs its teardown twice. Idempotent
teardown hides that; a teardown that is not (a second drop of a database name another test already reuses, a second
dispose of a shared data source) fails only when the suites run together. Keep the teardown in the `[After(Test)]`
hook, which runs whether the test passed or failed, and do not make the fixture disposable. The build enforces this in
every test project: the repository check [WHIZ609](../../v1.0.0/operations/diagnostics/whiz609.md) reports a class
that is both as a build error, counting hooks and interfaces on base classes, so a new engine's fixtures are held to
the rule from their first build. The guard test that reads every fixture in the EF Core test assembly still runs as a
second line of defense.

{verified: SingleTeardownGuardTests.NoFixtureWithATestTeardownHook_IsAlsoDisposableAsync, SingleTeardownAnalyzerTests.AsyncDisposableFixture_WithATestTeardownHook_ReportsWhiz609Async, SingleTeardownAnalyzerTests.AHookInTheBaseClass_AndTheInterfaceInTheDerived_ReportsTheDerivedAsync}

Because every test process on a machine shares that one container, a test that terminates or cancels backends must end only its own database's: name the database (`datname`, `current_database()`, or an advisory lock's `database`) or end one backend whose pid it was handed, never every backend in the cluster. A cluster-wide termination ends other test processes' sessions, and they fail only when the suites run together. A guard test fails any termination that does neither.

{verified: BackendTerminationScopeTests.EveryBackendTermination_EndsOnlyItsOwnDatabasesSessionsAsync}

A fixture's scratch database is created, migrated and dropped only through the guarded helpers (#3174). On the Dapper
reference a fixture that needs only the migrated schema derives from `PostgresTestBase`, which copies the run's schema
template, and every fixture drops its database through `PerTestDatabaseFactory.DropAsync`. A fixture that created an
empty database and migrated it in its own setup hook, or issued its own `DROP DATABASE`, did so on Npgsql's default
timeouts, outside the guard every base-class test runs under; on a loaded server its drops queued behind other
backends, and a setup hook that failed was reported as a test failing in 0 ms whose body never ran. Guard tests read every
fixture's source and fail on a new one that works outside the helpers, each with an allowance list that only shrinks:
in both the EF Core and the Dapper test assemblies, a fixture that creates or drops its own scratch database; on Dapper,
also a fixture that migrates an empty database, which is allowed only when the schema initializer's own pass on it is
what the fixture tests.

{verified: ScratchDatabaseLifecycleGuardTests.EveryFixtureCreatesItsScratchDatabaseThroughTheFactoryAsync, ScratchDatabaseLifecycleGuardTests.EveryFixtureDropsItsScratchDatabaseThroughTheFactoryAsync, ScratchDatabaseLifecycleGuardTests.TheListOfFixturesDroppingTheirOwn_OnlyShrinksAsync, SchemaTemplateGuardTests.NoFixture_MigratesAFreshDatabaseWithoutAReasonAsync, SchemaTemplateGuardTests.TheListOfFixturesMigratingFromScratch_OnlyShrinksAsync}

A test that measures work through the cumulative statistics views (`pg_stat_user_tables`, `pg_statio_*`) reads them
after `SELECT pg_stat_force_next_flush();`, which the server honors before it answers that statement, never after a
delay that hopes the counters were flushed. A test that measures how a cost grows seeds only the volume that shows the
growth (#3189): the body-split pass cost test seeds 20,000 rows, not 200,000, because the shape it guards against
re-reads in proportion to rows times slices, and a seed as long as the pass it measures crossed the command timeout
under load.

{verified: MigrationBatchConvergenceTests.TheWholePassCostsBlocksInProportionToTheRowsNotTheirSquareAsync}

## Conformance suite (future)

The plan calls for an engine-agnostic conformance suite — a shared test project that any engine can run by providing a fixture. Today, Postgres is the only engine and tests live alongside it. When SQL Server or MySQL backends start, refactor the Postgres tests to depend on a shared `IWorkCoordinatorContractTests` base.

## Performance benchmarks

`tests/Whizbang.Benchmarks.Postgres/` (when added) hosts BenchmarkDotNet benchmarks:

- `IdleClaimCallCost` — `claim_work` on empty queues. Target: ≤ 1 ms.
- `IdleStackCpu` — postgres CPU on idle 11-DB stack. Target: ≤ 2%.
- `BurstThroughputInbox` — handlers/sec sustained. Target: ≥ 2000/s.
- `WalPressureUnderLoad` — WAL bytes/sec written.
- `ConnectionFootprint` — total connections per pod.

For new engines, run the same benchmarks; results contextualize the engine's performance characteristics.

## Cost tests count rows, not buffers {#cost-tests-count-rows-not-buffers}
{verified: PartitionAssignmentClaimCostScenarioTests.TheClaimCost_IsNotMovedByAnotherSessionsWork_Async, PartitionAssignmentClaimCostScenarioTests.ClaimWithTheAssignment_CostsNoMoreThanRankingItself_ReportAsync}

A test that puts a ceiling on what a statement reads, or compares two statements' costs, measures the rows the
statement read, counted by the test's own backend. It does not measure shared buffers (`EXPLAIN (ANALYZE, BUFFERS)`,
`shared_blks_hit` and the like). A buffer count moves with whatever else runs on the server:

- a catalog cache that another session invalidated (an `ANALYZE`, a DDL statement, another test's migration) is
  reloaded from the catalogs, and those reads land in the statement's buffer count;
- a btree metapage is read again after a relation cache reset;
- a page that happened to be cached or not changes hits into reads.

The same claim read 351 buffers, and 514 after another session analyzed its tables, so a comparison over buffers
failed under load and passed alone.

The Postgres reference counts rows with `Performance/RowsRead` in `tests/Whizbang.Data.EFCore.Postgres.Tests/`. It
reads `pg_stat_get_xact_tuples_returned` (index entries returned plus rows sequential scans returned) for every table
and index of the test's own schema, before and after the statement, inside the statement's own transaction, and
reports the difference per relation. The catalogs are not in the schema, so catalog reloads never count, and the
count is the same on every machine and under any load. The counters are the backend's pending statistics, so only the
difference across the statement means anything.

What the count cannot exclude is the state of the tables: an index scan returns the entries of rows an earlier
rolled-back statement left dead. A test that measures again after a rolled-back measurement vacuums the tables first.

Rows count what the executor did, which is what a plan bound is about. A cost test that is about growth also measures
at two depths, on a database it owns, as described in
[Writing SQL migrations](writing-migrations.md#batch-statements-reach-other-tables-by-key).

## Test execution

```bash
# Unit + integration, AI-formatted output
pwsh scripts/Run-Tests.ps1 -Mode Ai

# Just one engine's test project
pwsh scripts/Run-Tests.ps1 -Mode AiIntegrations -ProjectFilter "EFCore.Postgres"

# Everything except one engine's project
pwsh scripts/Run-Tests.ps1 -Mode Ai -ExcludeProjectFilter "EFCore\.Postgres"

# Single test class via direct dotnet run
cd tests/<TestProject>
dotnet run --no-build -- --treenode-filter "/*/*/<TestClass>/*"
```

`-ProjectFilter` and `-ExcludeProjectFilter` are regular expressions matched against the project name (never its path) at every step, an exclude works on its own, and a pattern that selects nothing fails before the build ([#2974](https://github.com/whizbang-lib/whizbang/issues/2974)).

**Gotcha:** `Run-Tests.ps1 -Mode AiUnit` SKIPS the postgres testcontainer setup. SQL function tests fail in setup with "infrastructure errors" and no parsed results. Use `-Mode Ai` or `-Mode AiIntegrations` for tests that touch the DB. For real failure detail, bypass the wrapper script.

## Regression check after engine changes

After modifying engine code, run the full suite to confirm no regressions:

```bash
pwsh scripts/Run-Tests.ps1 -Mode Ai
```

Look for **new** failures (compare against a baseline run on `develop`). Pre-existing flakes don't count — verify by stashing your changes (`git stash --include-untracked`) and re-running the failing test alone.

## Related

- [Overview](overview.md)
- [SQL function contracts](sql-function-contracts.md)
- [Implementing IWorkCoordinator](implementing-iworkcoordinator.md)
- [Writing SQL migrations](writing-migrations.md): batch statements reach other tables by key.

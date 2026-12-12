---
title: 'WHIZ614: Dapper Is Handed an NpgsqlConnection, So Its Commands Skip the Framework''s Command'
pageType: troubleshooting
version: 1.0.0
description: >-
  A repository check: library code hands Dapper an NpgsqlConnection itself, so
  the commands Dapper creates are plain Npgsql commands, neither attributed to a
  mechanism nor healed on a pooled session another client left read-only
category: Diagnostics
severity: Error
tags:
  - diagnostics
  - repository-check
  - analyzer
  - postgres
  - dapper
codeReferences:
  - tools/Whizbang.RepoAnalyzers/DapperRawConnectionAnalyzer.cs
  - src/Whizbang.Data.Postgres/WhizbangNpgsqlCommand.cs
  - src/Whizbang.Data.Postgres/AttributedDbConnection.cs
testReferences:
  - tests/Whizbang.RepoAnalyzers.Tests/DapperRawConnectionAnalyzerTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/ReadOnlySessionRouteSqlTests.cs
---

# WHIZ614: Dapper Is Handed an NpgsqlConnection, So Its Commands Skip the Framework's Command

**Severity**: Error
**Raised by**: `Whizbang.RepoAnalyzers` (Roslyn analyzer)

This is a check on the Whizbang repository's own code. It runs only in this repository's builds and never ships in a package, so an application that uses Whizbang never sees it. It covers the library (`src/`) only: tests, samples and tools hand Dapper their own connections. See [Repository Checks and Diagnostic IDs](../../../contributors/repository-checks.md) for the whole block.

## What it means

Every statement the Postgres drivers send runs as the framework's command, `WhizbangNpgsqlCommand`, which attributes the statement to the mechanism that ran it and [heals a pooled session another client left read-only](../../fundamentals/workers/transient-database-failures#a-read-only-session). Dapper creates its commands from the connection it is handed, and an `NpgsqlConnection` creates plain Npgsql commands, so a Dapper call on one skips both. The check reports a call to any `Dapper.SqlMapper` method whose connection, at the call site, is an `NpgsqlConnection`.

```csharp{title="A call WHIZ614 reports" description="Dapper creates a plain Npgsql command from the connection it is handed." category="Diagnostics" difficulty="ADVANCED" tags=["whiz614", "repository-check", "analyzer", "dapper"] tests=["DapperRawConnectionAnalyzerTests.AnExtensionCallOnAnNpgsqlConnection_ReportsAsync"]}
await using var connection = new NpgsqlConnection(connectionString);
await connection.OpenAsync(cancellationToken);
await connection.ExecuteAsync("SELECT move_to_dead_letters(@Id)", new { Id = id });
```

A connection typed `IDbConnection` or `DbConnection` is not reported: the framework's own connections are handed out as those types. The drivers' banned-symbol list (`BannedSymbols.Npgsql.txt`) refuses every other way to make a command around the framework's; it cannot see this one, because Dapper's methods take any connection.

## Why it matters

A write Dapper sends on a pooled session another client left read-only fails with `25006` until the pooler recycles the session, where the framework's command would have healed it within one retry (#3019). It is also missing from the [database attribution](../observability/database-attribution) metrics.

## How to fix it

Hand Dapper the framework's connection: `CoordinatorConnectionScope.Attributed`, a connection from the Dapper driver's `PostgresConnectionFactory`, or one opened with `DapperConnections.OpenForDapperAsync`. Each creates its commands as `WhizbangNpgsqlCommand`s.

```csharp{title="Clearing WHIZ614" description="The connection Dapper is handed creates the framework's command." category="Diagnostics" difficulty="ADVANCED" tags=["whiz614", "repository-check", "analyzer", "dapper"] tests=["DapperRawConnectionAnalyzerTests.TheFrameworksConnection_HeldAsItsBaseType_IsNotReportedAsync", "ReadOnlySessionRouteSqlTests.DapperOnTheDriversConnectionFactory_IsHealedAsync"]}
await using var connection = await DapperConnections.OpenForDapperAsync(connectionString, cancellationToken);
await connection.ExecuteAsync("SELECT move_to_dead_letters(@Id)", new { Id = id });
```

There is no suppression.

## Related

- [Transient database failures: a session another client left read-only](../../fundamentals/workers/transient-database-failures#a-read-only-session)
- [Database attribution](../observability/database-attribution)
- [Repository Checks and Diagnostic IDs](../../../contributors/repository-checks.md)

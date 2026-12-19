---
title: Postgres Connection Tuning
pageType: guide
version: 1.0.0
category: Configuration
order: 11
description: >-
  Opt-in Npgsql connection tuning helpers for direct PostgreSQL connections and
  PgBouncer 1.21+ protocol-level prepared statements.
tags: 'configuration, postgres, npgsql, pgbouncer, prepared-statements, tuning'
codeReferences:
  - src/Whizbang.Data.Postgres/WhizbangConnectionTuning.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/WhizbangConnectionTuningTests.cs
---

# Postgres Connection Tuning

`WhizbangConnectionTuning.EnableAutoPrepare` configures Npgsql automatic statement preparation (`MaxAutoPrepare = 16`, `AutoPrepareMinUsages = 3` by default) for hot coordinator loops running against direct PostgreSQL connections or PgBouncer 1.21+ configured with `max_prepared_statements`.

> [!WARNING]
> Do **not** enable automatic statement preparation against older transaction-pooling PgBouncer deployments that swap backend server connections or issue `DISCARD ALL` between transactions (`08P01: prepared statement did not exist`). Because transaction poolers can reject prepared statements, `EnableAutoPrepare` is strictly opt-in.

```mermaid{caption="EnableAutoPrepare applies turnkey Npgsql defaults only when the consumer connection string leaves MaxAutoPrepare at 0." tests=["WhizbangConnectionTuningTests.EnableAutoPrepare_SetsTheDefaults_WhenUnconfiguredAsync", "WhizbangConnectionTuningTests.EnableAutoPrepare_NeverOverridesAnExplicitConsumerSettingAsync"]}
flowchart LR
    Builder["NpgsqlDataSourceBuilder"] --> Check{"ConnectionString MaxAutoPrepare == 0?"}
    Check -->|Yes| Apply["Set MaxAutoPrepare & AutoPrepareMinUsages defaults"]
    Check -->|No| Preserve["Preserve explicit connection string settings"]
```

## Opting In Safely

Consumer connection-string values always win: when `MaxAutoPrepare` is already non-zero, `EnableAutoPrepare` leaves both properties untouched {verified: WhizbangConnectionTuningTests.EnableAutoPrepare_NeverOverridesAnExplicitConsumerSettingAsync}. Passing non-positive values throws `ArgumentOutOfRangeException` {verified: WhizbangConnectionTuningTests.EnableAutoPrepare_RejectsNonPositiveTuningAsync}.

```csharp{title="Enable opt-in Npgsql auto-prepare on direct Postgres connections" description="Configures protocol-level statement preparation while honoring explicit connection string overrides." framework="NET10" category="Configuration" difficulty="INTERMEDIATE" tags=["postgres", "npgsql", "performance"] tests=["WhizbangConnectionTuningTests.EnableAutoPrepare_SetsTheDefaults_WhenUnconfiguredAsync", "WhizbangConnectionTuningTests.EnableAutoPrepare_ReturnsTheSameBuilder_ForChainingAsync"]}
var dataSourceBuilder = new NpgsqlDataSourceBuilder(directConnectionString)
  .EnableAutoPrepare();
```

## Related

- [Notifications and PgBouncer](../../fundamentals/work-coordinator/notifications-and-pgbouncer.md)
- [Work Coordinator Configuration Reference](../../fundamentals/work-coordinator/configuration-reference.md)

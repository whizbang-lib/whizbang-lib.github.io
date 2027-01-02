---
title: Migration Tracking
pageType: concept
verifiedAgainstCommit: 3f239747
verifiedDate: 2026-10-26
version: 1.0.0
category: Infrastructure
order: 5
description: >-
  Hash-based migration tracking with per-perspective change detection,
  blue-green table swaps, preview/rollback, version auditing, and
  settings-gated data migrations
tags: >-
  migrations, schema, hash-tracking, blue-green, rollback, preview,
  database, ddl, perspective-tracking, data-migration, wh-settings
codeReferences:
  - src/Whizbang.Data.Postgres/Migrations/463_UnusedCoordinationTablesAreDropped.sql
  - src/Whizbang.Data.Postgres/Migrations/464_ReceptorProcessingTableIsDropped.sql
  - src/Whizbang.Data.Postgres/RetiredReceptorTable.cs
  - src/Whizbang.Data.Postgres/StartupVerdictBinding.cs
  - src/Whizbang.Data.Postgres/SchemaInitializationStages.cs
  - src/Whizbang.Data.Dapper.Postgres/PostgresSchemaInitializer.cs
  - src/Whizbang.Core/Data/IMigrationProvider.cs
  - src/Whizbang.Data.Postgres/Migrations/000_MigrationTracking.sql
  - src/Whizbang.Data.EFCore.Postgres.Generators/Templates/DbContextSchemaExtensionTemplate.cs
  - src/Whizbang.Data.Postgres/MigrationSchemaQualifier.cs
  - src/Whizbang.Data.Postgres/MigrationSearchPath.cs
  - src/Whizbang.Data.Postgres/Migrations/213_FunctionsNameTheirOwnSchema.sql
  - src/Whizbang.Data.Postgres/Migrations/063_NormalizeClrTypeNamesV2.sql
  - src/Whizbang.Data.Postgres/Migrations/032_PerformMaintenance.sql
  - src/Whizbang.Data.Postgres/Migrations/235_RetireTableRewritePolicySetting.sql
  - src/Whizbang.Data.Postgres/MigrationFunctionBodies.cs
  - src/Whizbang.Data.Postgres/MigrationConstants.cs
  - src/Whizbang.Data.Postgres/SchemaCommandBoundary.cs
  - src/Whizbang.Data.Postgres/Migrations/constants.txt
  - scripts/Lint-MigrationSql.ps1
  - src/Whizbang.Data.Postgres/MigrationReversal.cs
  - src/Whizbang.Data.Postgres/SchemaRollback.cs
  - src/Whizbang.Data.Postgres/StartupProgress.cs
  - src/Whizbang.Data.Postgres/Migrations/385_StoredFormConversionsRecordWhoAppliedThem.sql
  - src/Whizbang.Data.Postgres/Migrations/386_TheLedgerRecordsHowToReverseEachChange.sql
  - src/Whizbang.Data.Postgres/MigrationSqlNormalizer.cs
  - src/Whizbang.Core/TypeNameFormatter.cs
  - src/Whizbang.Data.Postgres/MigrationHashUpgrade.cs
  - src/Whizbang.Data.Postgres/SchemaBootstrapPhase.cs
  - src/Whizbang.Data.Postgres/SchemaBootstrapException.cs
  - src/Whizbang.Data.Postgres/MigratorDutyStaging.cs
  - src/Whizbang.Data.EFCore.Postgres/SchemaStepRunner.cs
  - src/Whizbang.Data.Postgres/SchemaPassLedger.cs
  - src/Whizbang.Data.EFCore.Postgres/SchemaInitializationLog.cs
  - src/Whizbang.Data.Postgres/MigrationPassProgress.cs
  - src/Whizbang.Data.Postgres/PerspectiveRegistryCurrency.cs
  - src/Whizbang.Data.Postgres/Migrations/153_PerspectiveForms.sql
  - src/Whizbang.Data.Postgres/Migrations/544_DictionaryMembersStoredAsPairs.sql
  - src/Whizbang.Data.Postgres/Migrations/154_PerspectiveFailureElementNames.sql
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/CanonicalTemporalRewrite.cs
  - src/Whizbang.Data.Postgres/CanonicalTemporalRewritePhase.cs
  - src/Whizbang.Data.Postgres/FleetVersions.cs
  - src/Whizbang.Core/Perspectives/StoredFormUnreadable.cs
  - src/Whizbang.Core/Perspectives/StoredFormFailureRegistry.cs
  - src/Whizbang.Core/Health/StoredFormHealthSource.cs
  - src/Whizbang.Core/Workers/PerspectiveWorker.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/MappedDocumentReadFailure.cs
  - src/Whizbang.Data.Postgres/Migrations/226_PartitionManager.sql
  - src/Whizbang.Data.Postgres/Migrations/277_PreflightInstanceAndRoleColumns.sql
  - src/Whizbang.Data.Postgres/Migrations/278_OneWriterOfTheInstancePhase.sql
  - src/Whizbang.Core/Startup/TableRewriteStartupStep.cs
  - src/Whizbang.Core/Workers/ITableRewriter.cs
  - src/Whizbang.Core/Workers/VacuumFullTableRewriter.cs
  - src/Whizbang.Core/Workers/TableRewriteStrategy.cs
  - src/Whizbang.Data.Dapper.Postgres/PostgresColumnType.cs
  - src/Whizbang.Data.Postgres/CatalogCheckedDdl.cs
  - src/Whizbang.Data.Postgres/MigrationDeadlockRetry.cs
  - src/Whizbang.Data.Postgres/ConcurrentIndexBuild.cs
  - src/Whizbang.Data.Postgres/Migrations/1520_TheDoubledBucketWalkVisitsOnlyRolledOffBuckets.sql
  - src/Whizbang.Data.Postgres/Migrations/371_RepairAnswersAreCapped.sql
  - src/Whizbang.Data.EFCore.Postgres/FrameworkIndexBuildMaintenanceStep.cs
  - src/Whizbang.Data.Postgres/Migrations/334_PacedSubscriptionBackfill.sql
  - src/Whizbang.Data.Postgres/MigrationHashUpgrade.cs
  - src/Whizbang.Data.Postgres/EarlierReleaseMigrationText.cs
  - src/Whizbang.Data.Postgres/MigrationBatchProgress.cs
  - src/Whizbang.Data.Postgres/StartupProgress.cs
  - src/Whizbang.Data.Postgres/MigratorDuty.cs
  - src/Whizbang.Data.Postgres/MigratorPreLockPhase.cs
  - src/Whizbang.Core/Startup/DutyGrantKeepalive.cs
  - src/Whizbang.Data.Postgres/SchemaMigrationDeferral.cs
  - scripts/Capture-LegacyMigrationLedger.ps1
  - src/Whizbang.Data.Postgres/MigrationFileRenames.cs
  - src/Whizbang.Data.Postgres/Migrations/1350_APerspectiveRecordHasLives.sql
  - src/Whizbang.Data.Postgres/Migrations/1351_ADeletedRecordIsArchivedApartFromItsStream.sql
  - src/Whizbang.Data.Postgres/Migrations/1352_ACollectiveApplyStampsTheRecordsItReaches.sql
  - src/Whizbang.Data.Postgres/Perspectives/PerspectiveLifeKeyMigration.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveStampingGateStep.cs
  - src/Whizbang.Core/Messaging/HeartbeatRequest.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/PerspectiveLivesAgreement.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/UnusedTablesAreDroppedTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/UnusedTablesAreDroppedTests.ReceptorTable.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperRetiredReceptorTableTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimWorkPlanShapeTests.ExpiredLeases.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ClaimWorkPlanShapeTests.HeldInbox.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/ConcurrentIndexBuildTests.Replaces.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/MigrationReversalTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/MigratorStallLimitTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StartupParity/StartupParityTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/MigratorKeepaliveStartupTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/MigratorPreLockPhaseTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/MigrationBatchProgressTests.cs
  - tests/Whizbang.Core.Component.Tests/Startup/DutyGrantKeepaliveTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/MigrationStepTransactionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/TableRewritePolicyRetiredTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/SchemaStepRunnerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/SchemaPassLedgerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/SchemaBootstrapPhaseTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/PreflightInstanceColumnsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/WorkEligibilitySqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/MigratorDutyStagingTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Schema/SchemaBootstrapRetryTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StartupPreflightHostTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StartupParity/StartupMigrationStepsTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/MigrationConstantsTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/NormalizeClrTypeNamesMigrationTests.cs
  - tests/Whizbang.Core.Tests/TypeNameWireFormTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/PostgresSchemaInitializerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/CanonicalTemporalFunctionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/FleetVersionsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/CanonicalTemporalRewritePhaseTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/CanonicalTemporalRewriteTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/CanonicalTemporalRewriteIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/FreshTableFormTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PerspectiveFailureCounterSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/MappedDocumentReadFailureTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StoredFormScalarMismatchWorkerTests.cs
  - tests/Whizbang.Generators.Tests/CanonicalTemporalRewriteWiringTests.cs
  - tests/Whizbang.Generators.Tests/MigrationUtf8LiteralGenerationTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/StoredFormUnreadableTests.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerDeepPathDrainTests.StoredForm.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Health/StoredFormHealthSourceTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/PostgresSchemaInitializerBranchTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/PostgresSchemaInitializerTypeCompareTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/PostgresColumnTypeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/MigrationFunctionBodiesTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/StaleFunctionDefinitionSweepTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/SchemaCommandBoundaryTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/NamedSchemaMigrationReplayTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/MigrationSchemaQualificationTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Startup/TableRewriteStartupStepTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/VacuumFullTableRewriterTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/TableRewriteStrategyTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/TableRewriteJourneyE2ETests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/MigrationSchemaQualifierTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/MigrationSearchPathTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Partitioning/LogPartitionConversionTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Schema/CatalogCheckedDdlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/CatalogCheckedDdlPostgresTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/MigrationAgainstRunningWorkersTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperSchemaAgainstRunningWorkersTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/ConcurrentIndexBuildTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/CutsCarryTheirDigestSqlTests.DoubledBucketWalk.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Locks/PgNamedLockCarrierIndexTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveLivesAgreementTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/GeneratedContextLivesAgreementTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/PacedBackfillIndexTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/IntegrityAnswerPendingCountSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/RedefinedFunctionsCarryEveryBranchTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InitConnectionContextScopeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveLifeKeyMigrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveLivesStandDownTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveStampingGateTests.cs
lastMaintainedCommit: 'df5b9701c'
---

# Migration Tracking

Whizbang uses **hash-based migration tracking** to manage database schema changes automatically. Every SQL migration and perspective schema is tracked by its SHA-256 content hash, enabling skip-on-unchanged behavior, change detection, and operational tooling.

## How It Works

On each application startup, Whizbang:

1. **Creates tracking tables** (`wh_schema_versions`, `wh_schema_migrations`) if they don't exist
2. **Records the library version** and the [application version](#version-auditing) in `wh_schema_versions`
3. **Hash-checks each migration**: computes SHA-256 of its normalized SQL and compares it to the stored hash ([what counts as a change](#what-counts-as-a-change))
4. **Skips unchanged migrations** (status 3) or **re-executes changed ones** (status 2)
5. **Tracks each perspective individually** with `perspective:<Name>` keys
6. **Applies each step in a transaction of its own** on the EF Core driver, so a failure costs only that step and the retry resumes there ([one transaction per step](#one-transaction-per-step))

```
wh_schema_versions
  id | library_version  | application_version | notes                    | applied_at
  1  | 0.9.4-local.65   | 2.4.0               | MyApp.OrderService/1.0.0 | 2026-03-16 ...

wh_schema_migrations
  file_name                    | content_hash     | status | status_description
  006_CreateNormalizeEvent...  | a1b2c3d4...      | 3      | Skipped (hash unchanged)
  029_ProcessWorkBatch         | e5f6a7b8...      | 1      | First apply
  perspective:OrderModel       | c9d0e1f2...      | 1      | First apply
```

### Schema names {#schema-names}

A service's schema may have any name PostgreSQL accepts. Every statement the library writes names the schema as a
quoted identifier, so the name is taken exactly as you wrote it:

| Schema name | Example | Works? |
|---|---|---|
| Lower-case, unreserved | `inventory`, `order_service` | Yes |
| A reserved word | `order`, `user`, `group` | Yes. Written bare it is a syntax error (`42601`), which is why the library never writes it bare |
| Upper-case letters, hyphens, spaces | `Fleet-Orders 2` | Yes. The schema is created under that exact name, not a lower-cased one |
| A name containing a double quote or a single quote | `my"schema` | Not supported: such a name is not tested, and the EF Core driver compiles the schema into your assembly as a string literal |

```csharp{title="A schema named by a reserved word" description="The EF Core driver and the Dapper driver both take the name as written" category="Configuration" difficulty="BEGINNER" tags=["Schema", "PostgreSQL", "Reserved words"] tests=["UnusualSchemaNameTests.SchemaInitialization_ReservedWordSchema_CreatesAndReRunsAsync", "DapperUnusualSchemaNameTests.SchemaInitialization_CreatesTheSchemaUnderItsExactName_AndReRunsAsync"]}
// EF Core driver: the schema is the context's.
[WhizbangDbContext(Schema = "order")]
public partial class OrderDbContext(DbContextOptions<OrderDbContext> options) : DbContext(options);

// Dapper driver: the schema is the first entry of the connection string's search path. Quote it there when it is
// not a plain lower-case name, so the server takes it literally.
var connectionString = "Host=db;Database=orders;Search Path=\"order\"";
```

The schema's tables, functions, migrations and the workers that read them all run in such a schema
{verified: UnusualSchemaNameTests.IntegrityCheckpointCycle_ReservedWordSchema_RunsAsync, UnusualSchemaNameTests.IntegrityAuditCycle_SpecialCharacterSchema_RunsAsync, UnusualSchemaNameTests.SubscriptionExpansion_ReservedWordSchema_RegistersAndReadsBackAsync, DapperUnusualSchemaNameTests.TheWorkCoordinator_RunsInTheSchemaAsync}.
On the Dapper driver a name that needs no quoting is still rendered bare into the migrations, exactly as before, so
the recorded hash of every migration is unchanged for an existing database.

In your own SQL (a query in a tool, a custom migration) quote such a name yourself: `SELECT count(*) FROM "order".wh_inbox`.

### How the migrations ship in your assembly {#how-migrations-ship}

On the EF Core driver, the generator embeds the SQL of every migration into each assembly that declares a `[WhizbangDbContext]`, so the migrations travel with your application and need no files at run time. The text is stored as UTF-8 data, not as C# string literals, and is decoded once on first use.

This matters because a .NET assembly can hold at most about 16 MB of string literals in total; past that the build fails with `CS8103` ("Combined length of user strings used by the program exceeds allowed limit"). The migrations alone are several megabytes and grow with every release, so storing them as literals would eventually push a large application over that limit with no warning. As UTF-8 data they do not count toward it. Several DbContexts in one assembly share a single copy.

The decoded text is exactly what earlier versions embedded, so every recorded content hash still matches and an upgrade re-applies nothing because of this change.

### What counts as a change {#what-counts-as-a-change}

A migration's hash covers what PostgreSQL executes, not how the file is laid out. Before hashing, both
drivers and the bootstrap closure normalize the SQL:

- Comments are removed: `--` to the end of the line, and `/* */` blocks, nested the way PostgreSQL
  nests them. A block comment between two tokens reads as one space.
- Whitespace at the start and end of each line, blank lines, and the line-ending convention (CRLF,
  CR or LF) are removed or made uniform.
- A run of spaces and tabs between tokens counts as one space.
- String literals, `E'...'` strings, quoted identifiers and dollar-quoted bodies such as a function's
  `$$ ... $$` are hashed exactly as written. A comment inside a function body is part of the function
  PostgreSQL stores, so editing it is still a change.

So a comment, a license header, or a whitespace edit to a shipped migration changes nothing: every
database skips it, and the review checks do not flag it as an edited migration. An edit to any
executable SQL still changes the hash, is applied again (status 2), and is flagged.
{verified: MigrationSqlNormalizerTests.ContentHash_OfACommentOnlyEdit_IsUnchangedAsync, MigrationSqlNormalizerTests.ContentHash_OfAnExecutableEdit_ChangesAsync, MigrationSqlNormalizerTests.Literals_KeepCommentMarkersAndWhitespaceVerbatimAsync, NormalizedMigrationHashTests.Initialize_ACommentOnlyEditIsSkipped_AnExecutableEditIsAppliedAsync}

#### Upgrading a database whose hashes predate normalization {#normalized-hash-upgrade}

Earlier releases hashed the raw file text. The first start on this release rewrites those hashes
before it decides what to run, under the same lock the migrations run under:

- A row whose hash is the raw-text hash of its file as shipped is rewritten to the normalized hash,
  so nothing is applied again.
- A row that matches neither form belongs to a file that really changed, and it is applied as before.
- The normalized bootstrap closure hash is recorded beside the old one, so an instance of the earlier
  release still running alongside does not apply the bootstrap again.

The rewrite is idempotent: later starts find nothing to rewrite, and two instances starting together
rewrite each row once. No action is needed when upgrading.
{verified: NormalizedMigrationHashTests.Upgrade_TheShippedMigrations_AppliesNothingAgainAsync, NormalizedMigrationHashTests.Upgrade_FromLegacyHashes_RewritesUnchangedFilesAndAppliesChangedOnesAsync, NormalizedMigrationHashUpgradeTests.Upgrade_FromLegacyHashes_RewritesThemAndAppliesNothingAsync, NormalizedMigrationHashUpgradeTests.Upgrade_TwoInstancesStartingTogether_RewriteOnceAsync, SchemaBootstrapPhaseTests.AClosureRecordedUnderItsLegacyHashIsCurrentAndRecordedAgainAsync}

#### Upgrading from a release before #1681 {#upgrading-from-before-1681}

Releases before [#1681](https://github.com/whizbang-lib/whizbang/issues/1681) (2026-10-23) hashed each migration's raw
text, and the release that moved to normalized hashes also added a license header to every migration file. The
rewrite above compared each recorded hash with the raw hash of **today's** headered text, which no earlier release ever
recorded, so it recognized none of them: the first start after the upgrade re-ran every migration that release had
applied (204 from v0.2623.1), including the full, single-transaction backfill in `087_StreamDigests.sql`, which could
hold a service in Migrate longer than its restart window, so every restart started it over.

The rewrite now recognizes every form an earlier release recorded for a file that has not changed
([#2125](https://github.com/whizbang-lib/whizbang/issues/2125)):

- the raw hash of the file **with or without** the license header (a header with CRLF line endings included);
- on the EF Core driver, also without the indentation its generator gave the line the header displaced;
- on the EF Core driver, for a context in a **named schema**, the text as the earlier schema qualifier rendered it,
  which also qualified bare table names inside comments and literals (`EarlierReleaseMigrationText`).

Matching rows are rewritten to the normalized hash without running the migration, and the count is logged at
Information (EventId 1648): `Recognized <count> migration hash(es) in schema <schema> as recorded by an earlier release
and rewrote them to the normalized form; none of those migrations changed, so none is applied again`. A file whose
content really changed still runs. A database that has already been through the re-run needs nothing: its rows already
hold normalized hashes.

**Why the tests use hashes captured from real packages.** The test that should have caught this built its "legacy"
hashes from today's headered text, so it could not fail. The upgrade tests now stand a database on the hashes
v0.2623.1 and v0.2619.0 actually recorded, captured from their published packages by
`scripts/Capture-LegacyMigrationLedger.ps1` (for example `./scripts/Capture-LegacyMigrationLedger.ps1 -Version 0.2623.1`),
for the Dapper driver and for the EF Core driver in the public schema and in a named one. Never derive an earlier
release's hashes from today's files.

| Behavior | Why | Verified by |
|---|---|---|
| Every hash v0.2623.1 recorded is recognized from today's text, and an upgrade from it applies none of its migrations. | An upgrade must re-run only migrations whose content really changed; a re-run of a full-store backfill is an outage. | {verified: LegacyMigrationHashRecognitionTests.IsLegacyContentHash_EveryHashV0_2623_1Recorded_IsRecognizedFromTodaysTextAsync, NormalizedMigrationHashTests.Upgrade_FromV0_2623_1_AppliesNoneOfItsMigrationsAndRewritesTheirHashesAsync, NormalizedMigrationHashUpgradeTests.Upgrade_ANamedSchemaFromV0_2623_1_AppliesNoneOfItsMigrationsAsync} |
| A file that really changed is not recognized, and only it and its closure run. | Recognizing a changed file would skip a migration that is owed. | {verified: LegacyMigrationHashRecognitionTests.IsLegacyContentHash_AFileThatReallyChanged_IsNotRecognizedAsync, NormalizedMigrationHashTests.Upgrade_FromV0_2623_1_WithAFileThatReallyChanged_AppliesOnlyThatFileAndItsClosureAsync} |
| Only a whole header at the start is stripped; CRLF headers and an indented embedding's first line are handled. | Each form is one an earlier release really recorded; stripping more would recognize a file that differs. | {verified: LegacyMigrationHashRecognitionTests.LegacyContentHashes_IncludeTheRawHashOfTheTextAsItIsAsync, LegacyMigrationHashRecognitionTests.LegacyContentHashes_AHeaderWithCrlfLineEndings_IsStrippedAsync, LegacyMigrationHashRecognitionTests.LegacyContentHashes_TextWithoutTheHeader_HasOneFormAsync, LegacyMigrationHashRecognitionTests.LegacyContentHashes_TheHeaderLinesAfterTheStart_AreNotStrippedAsync, LegacyMigrationHashRecognitionTests.LegacyContentHashes_APartialHeader_IsNotStrippedAsync, LegacyMigrationHashRecognitionTests.LegacyContentHashes_AnIndentedEmbedding_StripsTheIndentationOfTheFormerFirstLineAsync, LegacyMigrationHashRecognitionTests.LegacyContentHashes_AnIndentedEmbeddingWithABlankFirstLine_KeepsItAsync, LegacyMigrationHashRecognitionTests.LegacyContentHashes_LoneCarriageReturnsAndTabIndentation_AreStrippedAsync} |
| On the EF Core driver, the earlier schema qualifier's text is reproduced for a named schema. | That qualifier reached inside comments and literals, so its hashes cannot be derived from today's qualified text. | {verified: LegacyMigrationHashRecognitionTests.LegacyContentHashes_WithEarlierReleaseText_AddsItsFormsAsync, LegacyMigrationHashRecognitionTests.IsLegacyContentHash_TheEarlierDriversText_IsRecognizedAsync, EarlierReleaseMigrationTextTests.EFCore_NamedSchema_QualifiesBareTableNamesInCommentsAndLiteralsTooAsync, EarlierReleaseMigrationTextTests.EFCore_NamedSchema_LeavesARenameTargetUnqualifiedAsync, EarlierReleaseMigrationTextTests.EFCore_PublicSchema_SubstitutesWithoutQualifyingAsync} |

### A renumbered migration {#a-renumbered-migration}

Every migration number names one migration. Two files under one number run in their name order, which reads as an
accident and has been one: two branches merged on the same day each shipped a `1176`. A guard fails the build on any
number two migration files share, save the ten collisions that shipped before it (`040`, `042`, `106`, `200`, `213`,
`410`, `411`, `557`, `906` and `994`), which keep their numbers because renaming them gains nothing a database can
see; a listed collision that no longer exists fails it too
{verified: MigrationNumberUniquenessGuardTests.EveryMigrationNumber_NamesOneMigration_SaveTheCollisionsThatShippedBeforeTheGuardAsync}.
[Writing migrations](/contributors/data-engines/writing-migrations#numbering-and-order) says how a new one takes its
number.

A shipped file that must take a new number cannot simply be renamed. The ledger identifies a migration by its file
name and decides whether to run it by the content hash recorded under that name, so a renamed file would have no row
under its new name: it would run again, pull every later definition of its objects back in after it (the redefinition
closure), and leave a row under a name no build defines. The second `1176`
(`AnEventPurgedBeforeItsPositionWasKeptIsPlacedByVerification`) therefore became `1177`, which keeps the order the two
ran in, and `MigrationFileRenames` lists it, old name to new.

Before the ledger is read, inside the migration lock and beside the [legacy hash rewrite](#normalized-hash-upgrade),
both initializers rename each listed row in place, in both forms they record: the EF Core pass's resource name (with
`.sql`) and the Dapper initializer's name without the extension. The content hash, who applied it
([`applied_version_id`](#applied-version-id)), its status and its reversal stay the row's, and the renamed file's
statements are byte for byte the old ones (only its comments, which no hash reads, name the rename), so its hash
matches and nothing runs. A row is renamed only while no row holds the new name, so the step is idempotent and two
instances starting together rename once. A fresh database applies the file once, under its new name. No action is
needed when upgrading.

| Behavior | Why | Verified by |
|---|---|---|
| A database that applied the old name keeps its row under the new name and applies nothing again, on either driver. | A re-run would pull every later definition of the file's objects back in. | {verified: MigrationFileRenameSqlTests.ADatabaseThatAppliedTheOldName_KeepsItsRowUnderTheNewName_AndAppliesNothingAgainAsync, MigrationFileRenameTests.AMigrationAppliedUnderItsOldName_IsCarriedOverToItsNewName_AndNotAppliedAgainAsync, MigrationFileRenameTests.AMigrationAppliedUnderItsOldBareName_IsCarriedOverToItsNewBareNameAsync} |
| Every rename names a file shipped under its new name and none under its old one. | A rename to a name no build ships would strand the row. | {verified: MigrationFileRenameTests.EveryRename_NamesAFileShippedUnderItsNewName_AndNoneUnderItsOldOneAsync} |
| With nothing to rename, or the new name already recorded, nothing is written. | Two instances starting together must rename once. | {verified: MigrationFileRenameTests.ARename_WithNothingToRename_OrItsNewNameAlreadyRecorded_WritesNothingAsync, MigrationFileRenameTests.ARename_MovesTheRow_AndRefusesAMissingArgumentAsync} |
| A fresh database applies the renamed file once, under its new name. | The rename must not change what a new database runs. | {verified: MigrationFileRenameTests.AFreshDatabase_AppliesTheRenamedFileOnce_UnderItsNewNameAsync} |

## Migration Statuses

| Status | Name | Meaning |
|--------|------|---------|
| 1 | Applied | Migration executed for the first time |
| 2 | Updated | Migration SQL changed, re-executed |
| 3 | Skipped | Hash unchanged, execution skipped |
| 4 | MigratingInBackground | Destructive change detected, background rebuild queued |
| 0 | Pending | A [step row](#step-ledger-rows) the current pass still owes |
| -1 | Failed | The step threw; it is still owed and runs again on the next attempt ([failure record](#failure-record)) |

## Migration events {#migration-events}

`Whizbang.Core` defines five system event records for a migration pass: `MigrationBatchStarted`,
`MigrationItemStarted`, `MigrationItemCompleted`, `MigrationItemFailed` and `MigrationBatchCompleted`, whose statuses
are the ones above ([their shapes](../../fundamentals/events/system-events#migration-events)). **Neither driver
publishes them today**: a schema pass records its outcome in the migration ledger and its log lines, not as events.
To follow a pass as it runs, register an `ISchemaInitializationObserver`
([watching initialization](../../data/turnkey-initialization#watching-initialization)), which is called for each
bootstrap retry, each committed step and the phases before the schema lock, on both drivers, or read the
[step lines](#step-log-lines) and the [step rows](#step-ledger-rows).

## Per-Perspective Tracking

Each perspective schema (CREATE TABLE + indexes) is tracked individually. When a developer adds a `[PhysicalField]` or changes a model, the source generator produces updated DDL. On next startup:

- **Hash matches**: Skip (no DDL executed)
- **Additive change** (new column/index): Column-copy blue-green swap
- **Destructive change** (type change, column removal): Background event replay queued

This means unchanged perspectives have **zero startup cost** after first deployment.

### Statements that need a commit between them {#statements-that-need-a-commit-between-them}

Most of a perspective's schema belongs in one transaction, so a failure part way through leaves
nothing half applied. One dependency cannot be expressed that way, and getting it wrong produces a
schema that can never finish migrating rather than a startup that fails once.

A stored format change rewrites a key and then indexes the result. PostgreSQL builds an index over an
expression by evaluating that expression on every heap tuple that is not yet dead, and a row version
superseded by an **uncommitted** update is still live, because other transactions can still see it.
So an index built in the transaction that rewrote its key is built over the values as they were
before the rewrite, and the cast in the index expression meets the old rendering:

```text{title="What the initializer reports when the two share a transaction" description="The rewrite ran, the index was built over the superseded row versions, and the whole attempt rolled back." tests=["SchemaCommandBoundaryTests.OneTransactionCannotBuildAnIndexOverAValueItJustRewroteAsync"]}
22P02: invalid input syntax for type bigint: "2026-04-21T22:38:17.357886+00:00"
```

Ordering the statements is necessary and not sufficient. The rollback undoes the rewrite along with
the index, so the next attempt starts from the state that failed and fails identically: a retry loop
around it never makes progress, and the service reports only that it is still migrating.

So the generator emits a **commit boundary** after a rewrite, and the initializer applies each piece
on its own connection, committing before the next begins. A rewrite that has succeeded then survives
a later failure in the same pass, which is what lets a retry get further than the attempt before it.

```sql{title="A perspective whose date is indexed" description="The marker is an ordinary comment, so the script stays valid SQL for a client that does not know about it." tests=["SchemaCommandBoundaryTests.ApplyingAcrossTheBoundaryRewritesAndThenIndexesAsync"]}
UPDATE "public".wh_per_report__store
SET data = data || jsonb_build_object('OccurredAt', /* conversion */ 0)
WHERE jsonb_typeof(data -> 'OccurredAt') = 'string';

-- @whizbang:commit-boundary

CREATE INDEX IF NOT EXISTS idx_report_occurredat_json
  ON "public".wh_per_report (((data ->> 'OccurredAt')::bigint));
```

Schema SQL carrying no boundary is applied exactly as before, inside the initializer's transaction.
Instances stay mutually excluded either way, because the boundary is only ever crossed while the
caller holds the initialization lock.

{verified: SchemaCommandBoundaryTests.WithoutTheBoundaryTheSameScriptStillFailsAsync, SchemaCommandBoundaryTests.ApplyingTwiceIsANoOpTheSecondTimeAsync}

Both halves are proven against a real database, including that removing the marker brings the failure
back, so the boundary cannot quietly become a comment that means nothing.

A committed rewrite can still meet an older snapshot: a transaction that began before the commit can
still see the row versions the rewrite replaced, and a plain `CREATE INDEX` indexes those too. So after
it commits, the stored-format rewrite phase waits until no snapshot older than its commit is left, up
to the schema command timeout. It waits only when a rewrite marked a table it changed. A pass that
wrote nothing but its own bookkeeping (the rewrite ledger's row for a table, a stored-form journal
entry) replaced nothing an index reads, so it waits for no one. Waiting on that bookkeeping write
alone used to make a restart wait for every older writing transaction on the database server, other
databases included. The mark is also what has the table analyzed after the commit, so every rewrite
the phase runs, [stored-form migrations](../../fundamentals/perspectives/stored-form-migrations.md#safety)
included, must mark each table whose rows it changes.
{verified: CanonicalTemporalRewritePhaseTests.APassThatOnlyRecordsItsBookkeepingWaitsForNoOneAsync, StoredFormMigrationTests.AGeneratedMigrationThatConvertedRows_MarksItsTableAsync, StoredFormMigrationTests.AGeneratedMigrationWithNothingToConvert_DoesNotMarkItsTableAsync, StoredFormMigrationTests.ACustomMigration_MarksItsTableAsync}

## One transaction per step {#one-transaction-per-step}
{verified: MigrationStepTransactionTests.AFailureInOneFile_KeepsTheFilesBeforeIt_AndTheRetryAppliesOnlyFromItOnAsync, StartupMigrationStepsTests.AFailedStep_KeepsWhatCommitted_RecordsItsError_AndTheRetryResumesThereAsync}

The EF Core driver applies its schema pass as a sequence of **steps**, and each step is a transaction of its own
that commits together with its ledger row:

- the core tables (`core-infrastructure`);
- each migration file, with that file's `wh_schema_migrations` row;
- the perspective table renames (`perspective-renames`), which rename a table whose model now maps to a new name before
  that name is created ([Renaming perspectives](../../fundamentals/perspectives/table-naming#renaming-perspectives));
- each perspective table, with its `perspective:<table>` row;
- the constraints, the associations, and the registries (the perspective registry and the message type registry).

A failure costs only the step that failed. Every step before it stays committed, the failed step's transaction rolls
back on its own, and the next attempt (a retry by the same instance or a start of another one) resumes at that step
instead of starting from the beginning. A deadlock (`40P01`) in one file on a fresh database no longer throws away the
files that applied before it, and a retry no longer takes every lock again and holds them all until a final commit.

Earlier versions ran the whole pass in one transaction, so a failure anywhere rolled back everything, ledger rows
included, and every retry logged `re-running because the database's definition of ... (missing)` for files that had
in fact already run once. The Dapper driver has always run each migration file in a transaction of its own.

### How the steps stay serialized {#step-serialization}
{verified: SchemaStepRunnerTests.TheLockIsHeldWhileTheStepRuns_AndReleasedWhenItCommitsAsync, SchemaStepRunnerTests.AStepThatIsCurrentUnderTheLock_RunsNothingAsync, SchemaStepRunnerTests.WhenAnotherInstanceFinishesTheSchema_ThePassStopsAsync, SchemaStepRunnerTests.WhenTheHolderLetsGoWithWorkOutstanding_TheStepIsTakenAsync, MigrationStepTransactionTests.ASecondInstance_FinishesAPassPartWayThrough_AndNothingIsAppliedTwiceAsync, MigrationStepTransactionTests.TwoInstancesOnAnEmptyDatabase_ConvergeAsync}

Instances still apply DDL one at a time, without any lock that outlives a transaction:

1. **Each step takes the schema lock at its start.** The lock is the same transaction-scoped advisory lock as before
   (`pg_try_advisory_xact_lock` on the schema key), taken as the first statement of the step's transaction and
   released by its commit or rollback. Nothing is held between steps and nothing session-scoped exists, so nothing can
   leak through a transaction-pooling front end.
2. **Each step re-checks its own ledger row under the lock** and does nothing when the row says it is already current.
   That is what makes it safe for two instances to take turns through one pass: whatever the other instance committed
   is seen and skipped.
3. **The plan is written down before any step runs.** A first step re-checks the hashes under the lock, exactly as
   the single transaction did, and when anything is owed it records what the pass owes (see the next section). An
   instance that took over part way through reads that record rather than a plan of its own made before it held the
   lock.
4. **An instance that loses a step's lock waits per step**, the same way an instance that lost the old single lock
   did. It rolls back (giving its pooled connection up), tells the
   [observers](../../data/turnkey-initialization#watching-initialization) the lock is contended, and watches:
   - the schema becomes current: the other instance finished the whole pass, so this one stops and applies nothing;
   - the lock is free while work is still owed: the holder failed, died, or is simply between two of its steps, so
     this one backs off (100 ms doubling to a 20 second cap, with jitter) and contends for the step again.

Each step is applied once, whichever instance applies it.

### What the ledger records for a pass {#step-ledger-rows}
{verified: SchemaPassLedgerTests.AFreshLedger_MarksAndRunsWhatThePassNeedsAsync, SchemaPassLedgerTests.APassOfThisBuildPartWayThrough_IsContinued_AndNothingIsMarkedAgainAsync, SchemaPassLedgerTests.AnotherBuildsUnfinishedPass_StartsAfresh_AndKeepsWhatItOwedAsync, SchemaPassLedgerTests.ThePendingHashIsNoFilesHashAsync, MigrationStepTransactionTests.AnInstanceContinuingAPass_KeepsTheFilesTheFirstAppliedRecordedAsAppliedAsync}

A migration file and a perspective table have always had a ledger row whose hash says whether they are current. The
other steps now get one too, so a retry can tell what already committed:

```text{title="Step rows in wh_schema_migrations" description="One row per step with no row of its own, keyed by the DbContext and the step, owned by 'step', carrying the build's fingerprint as its hash." tests=["SchemaPassLedgerTests.AStepKeyNamesTheContextAndTheStepAsync", "SchemaPassLedgerTests.PendingAndFailedAreOutstanding_AppliedIsNotAsync"]}
file_name                                    | owner | content_hash     | status | status_description
step:OrderDbContext:core-infrastructure      | step  | 3f9a1c...        | 1      | Applied
step:OrderDbContext:constraints              | step  | 3f9a1c...        | 1      | Applied
step:OrderDbContext:associations             | step  | 3f9a1c...        | 0      | Pending
step:OrderDbContext:registries               | step  | 3f9a1c...        | 0      | Pending
```

- **Key**: `step:<context>:<step>`, where `<context>` is the DbContext and `<step>` is `core-infrastructure`,
  `perspective-renames`, `constraints`, `associations` or `registries` (or `perspective-tables` for a context with no
  perspectives).
  The owner is `step`.
- **Status**: `0` while the step is owed, `1` once it committed (written in the step's own transaction), `-1` after it
  failed (still owed).
- **Hash**: the build's fingerprint, a hash over everything the build applies. While any step row carrying this
  build's fingerprint is outstanding, a pass of this build is part way through, and the next instance to take the lock
  continues it from its rows instead of marking them again. A pass another build left unfinished starts afresh and
  keeps every step that pass still owed.
- **Skipped files**: a migration file or perspective table whose hash is unchanged is recorded as `3`
  (`Skipped (hash unchanged)`) only when a pass begins. An instance that continues a pass part way through, or a
  retry after a failed step, records no skips: the files it will not run are the ones the earlier part of the pass
  applied, and their `1` (`First apply`) or `2` rows stay as they were.

**Files that must run again with an unchanged hash.** The [redefinition closure](#how-it-works) and the two sweeps
([duplicate overloads](#stale-duplicate-overloads-are-swept-automatically) and
[stale function definitions](#stale-function-definitions-are-re-applied-automatically)) re-run files whose own hash
is current. When the pass begins, each such file's `content_hash` is set to `pending-rerun`, a value that is never a
real SHA-256, so the file reads as changed until it has run. Without that, a failure after an earlier definition had
committed would leave the later one with a current hash, and nothing would ever re-run it. When the file applies, its
description reads `Re-applied (<reason>)` and its real hash is restored.

### The failure record {#failure-record}
{verified: SchemaStepRunnerTests.AFailedStep_RollsBack_AndItsFailureRecordSurvivesAsync, SchemaStepRunnerTests.ARecordThatCannotBeWritten_IsLogged_AndTheStepsOwnFailurePropagatesAsync, SchemaStepRunnerTests.ACanceledStep_RecordsNoFailureAsync, PostgresSchemaInitializerBranchTests.InitializeSchemaAsync_AMigrationThatFailed_RunsAgainOnTheNextStartAsync}

A failed step's row is written **after** its transaction rolls back, on the same connection with no transaction
open, so the record is not lost with the work:

| Column | Value |
|---|---|
| `status` | `-1` |
| `status_description` | `Failed: <SQLSTATE> <message>`, for example `Failed: 40P01 deadlock detected` (a failure that is not the server's is named by its exception type) |
| `content_hash` | **never** the file's real hash: a row inserted for a file that never applied gets `pending-rerun`, and an existing row keeps the hash it had |

Keeping the real hash out is what guarantees a failure cannot make a step look current: the next start compares
hashes, finds the file changed, and runs it. A canceled start is not a failed step and records nothing. If the record
itself cannot be written (the connection is gone, say), that is logged as a warning and the step's own error is the
one raised.

**Fixed in the Dapper driver alongside this change.** The Dapper `PostgresSchemaInitializer` wrote the file's own hash
into its `-1` record, so a file that failed for a reason outside its text (a deadlock, a lock timeout, a dropped
connection) read as current and was **skipped on every later start**. It now follows the same rule and the failed file
runs again on the next start. Its description stays `Failed: <message>`.

### Statements that handle their own errors run under a savepoint {#step-savepoints}
{verified: MigrationStepTransactionTests.AFailureInOneFile_KeepsTheFilesBeforeIt_AndTheRetryAppliesOnlyFromItOnAsync}

Some statements in the pass are expected to fail now and then and are handled rather than raised: the compatibility
renames, the constraints, the two registry reconciles, a perspective table or function that already exists (`42P07`,
`42723`), and creating the tracking table. In PostgreSQL any failed statement aborts the transaction it runs in, so a
handled failure would leave the step's transaction aborted and its commit would silently roll the whole step back.
Each of these now runs under a savepoint, so a handled failure is undone on its own and the step commits as intended.

### Reading the step lines {#step-log-lines}
{verified: StartupMigrationStepsTests.AFreshDatabase_LogsEveryStepStartedAndSucceeded_ThenTheSummaryAsync, StartupMigrationStepsTests.ARestartOnACurrentDatabase_RunsNoStep_AndNoDdlAsync, SchemaStepRunnerTests.APass_LogsEveryStepAgainstItsTotal_AndOneSummaryAsync, SchemaStepRunnerTests.AFailureAtStepN_IsLoggedWithItsSqlState_AndThePassStopsThereAsync, SchemaStepRunnerTests.ARetryableFailure_SaysItWillRetry_AndWhenAsync}

Every step of a pass logs one fixed form, counted against the whole pass:

| Line | Level | Meaning |
|---|---|---|
| `Migration X of Y - Started : <name>` | Information | The step holds the lock and is running |
| `Migration X of Y - Succeeded : <name> (<duration>)` | Information | It applied and committed; the duration is seconds to the millisecond, as in `1.234s` |
| `Migration X of Y - Skipped : <name> (already current)` | Information | Nothing to do: either the plan did not owe it (no `Started` line before it) or its row read current under the lock (after a `Started` line) |
| `Migration X of Y - Deadlocked : <name> : 40P01 <error>; retrying the step in <delay> (deadlock n of 5)` | Warning | The step lost a deadlock and runs again in place after the delay; see [a deadlock is retried in place](#a-deadlock-is-retried-in-place) |
| `Migration X of Y - Failed : <name> : <SQLSTATE> <error>` | Error | It failed and rolled back; when the initializer will retry, the line ends `; retrying in <delay> at <time>` |
| `Migration complete: Y of Y succeeded (N applied, M skipped) in <duration>` | Information | The pass finished |
| `Migration stopped at X of Y: <name> : <error>` | Error | The pass stopped at that step; nothing after it ran in this attempt |

**What Y counts.** Y is every step of the pass, including the ones it skips. On the EF Core driver that is each
migration file the build carries, each perspective table (or one `perspective-tables` step for a context with none),
plus five for the core tables, the perspective renames, the constraints, the associations and the registries. On the
Dapper driver it is each migration file and each perspective table, with no fixed steps (see
[progress of long startup work](#progress-of-long-startup-work)). A context with 218 migration files and 3
perspectives counts `Y = 218 + 3 + 5 = 226`. The first step, which re-checks the hashes and records the plan, is not
counted and logs no line. The order is the core tables, the migration files in order, the perspective renames
(`PerspectiveRenames` in the phase timings), the perspective tables, then the constraints, the associations and the
registries. Releases before the perspective-renames step counted four, not five.

A restart against a database that is already current takes the fast path: it runs no step, logs no step line, and
issues no DDL at all.

Here is a pass that failed at a migration file and the retry that finished it:

```text{title="A failed step and the retry that resumes at it" description="The first attempt stops at step 110 after its fifth deadlock; every step before it stays committed. The retry skips them and starts again at step 110." tests=["StartupMigrationStepsTests.AFailedStep_KeepsWhatCommitted_RecordsItsError_AndTheRetryResumesThereAsync", "SchemaStepRunnerTests.ADeadlockThatKeepsHappening_FailsTheStep_OnceTheInPlaceRetriesAreSpentAsync"]}
info:  Migration 1 of 226 - Started : core-infrastructure
info:  Migration 1 of 226 - Succeeded : core-infrastructure (0.412s)
info:  Migration 2 of 226 - Started : 000_MigrationTracking.sql
info:  Migration 2 of 226 - Succeeded : 000_MigrationTracking.sql (0.031s)
...
info:  Migration 110 of 226 - Started : 110_StandbyHandshake.sql
warn:  Migration 110 of 226 - Deadlocked : 110_StandbyHandshake.sql : 40P01 deadlock detected; retrying the step in 0.127s (deadlock 1 of 5)
...
warn:  Migration 110 of 226 - Deadlocked : 110_StandbyHandshake.sql : 40P01 deadlock detected; retrying the step in 2.310s (deadlock 5 of 5)
fail:  Migration 110 of 226 - Failed : 110_StandbyHandshake.sql : 40P01 deadlock detected; retrying in 4.000s at 2026-10-22T14:03:07.5120000+00:00
fail:  Migration stopped at 110 of 226: 110_StandbyHandshake.sql : 40P01 deadlock detected

info:  Migration 1 of 226 - Skipped : core-infrastructure (already current)
info:  Migration 2 of 226 - Skipped : 000_MigrationTracking.sql (already current)
...
info:  Migration 110 of 226 - Started : 110_StandbyHandshake.sql
info:  Migration 110 of 226 - Succeeded : 110_StandbyHandshake.sql (0.087s)
...
info:  Migration 226 of 226 - Started : registries
info:  Migration 226 of 226 - Succeeded : registries (0.054s)
info:  Migration complete: 226 of 226 succeeded (117 applied, 109 skipped) in 9.871s
```

How to read it:

- **Where did it stop, and why?** The `Failed` line and the `Migration stopped at` line name the step, its position,
  the SQLSTATE and the server's message. `wh_schema_migrations` carries the same text on that row
  (`status = -1`, `Failed: 40P01 deadlock detected`).
- **What survived?** Every step before X committed. The retry skips them (`Skipped ... (already current)` with no
  `Started` line) and its first `Started` line is the step that failed.
- **Is it retrying?** A failed line ending `retrying in ... at ...` says when the initializer's next attempt begins.
  A failure without that suffix is not one the initializer treats as transient, so it ends the attempt; in the
  default background mode the next attempt starts after `InitRetryDelay`.
- **Is anything stuck?** A pass that logs the same `Failed` step on every retry is failing on that file itself, not on
  anything before it; the error text says what to fix.

### A deadlock is retried in place {#a-deadlock-is-retried-in-place}
{verified: SchemaStepRunnerTests.ADeadlock_IsRetriedInPlace_AfterAShortBackOff_AndSaidAtWarningAsync, SchemaStepRunnerTests.ADeadlockThatKeepsHappening_FailsTheStep_OnceTheInPlaceRetriesAreSpentAsync, SchemaStepRunnerTests.ADeadlockInAStepBeforeThePassBegins_IsSaidWithoutAPositionAsync, SchemaStepRunnerTests.TheDeadlockBackOffDoublesFromATenthOfASecond_ToTwoSeconds_WithJitterUnderHalfAsync, MigrationAgainstRunningWorkersTests.ADeadlockInAFreshPass_IsRetriedInPlace_AndThePassCompletesInTheSameAttemptAsync, DapperSchemaAgainstRunningWorkersTests.ADeadlockInAMigrationFile_IsRetriedInPlace_AndTheStartCompletesAsync, DapperSchemaAgainstRunningWorkersTests.ADeadlockThatKeepsHappening_FailsTheStart_OnceTheRetriesAreSpentAsync}

A deadlock (`40P01`) is the server choosing one transaction as its victim, not a fault in the step. The step's
transaction has already rolled back, so the step runs again in place, in the same attempt:

- **Back-off.** 100 ms before the first retry, doubling to a 2 second cap, plus up to half again of jitter, so the two
  sessions that deadlocked do not meet again at once.
- **Up to five times.** After the fifth deadlock the step fails like any other failed step: an Error line, the
  [failure record](#failure-record), and the initializer's own retry.
- **Nothing before it re-runs.** Every step before it stays committed, and the pass continues from the retried step.
- **Both drivers.** On the EF Core driver the unit is the step; on the Dapper driver it is the migration file, which is
  its own transaction there.

Each retry is logged at Warning, never Error:

```text{title="A deadlocked step, retried in place" description="The Warning line each driver logs when a step or migration file loses a deadlock and is about to run again" category="Operations" difficulty="BEGINNER" tags=["Migrations","Logging","Deadlock"] tests=["SchemaStepRunnerTests.ADeadlock_IsRetriedInPlace_AfterAShortBackOff_AndSaidAtWarningAsync","SchemaStepRunnerTests.ADeadlockInAStepBeforeThePassBegins_IsSaidWithoutAPositionAsync","DapperSchemaAgainstRunningWorkersTests.ADeadlockInAMigrationFile_IsRetriedInPlace_AndTheStartCompletesAsync"]}
EF Core, a counted step:
warn:  Migration 110 of 226 - Deadlocked : 110_StandbyHandshake.sql : 40P01 deadlock detected; retrying the step in 0.127s (deadlock 1 of 5)

EF Core, a step before the pass begins (not counted):
warn:  Schema step <name> deadlocked : 40P01 deadlock detected; retrying the step in 0.127s (deadlock 1 of 5)

Dapper, a migration file:
warn:  Migration 110_StandbyHandshake.sql deadlocked : 40P01 deadlock detected; retrying it in 0.127s (deadlock 1 of 5)
```

Earlier releases failed a deadlocked step at Error and ended the attempt, so the whole initializer waited out its own
back-off before resuming at that step, which is how a fresh database took minutes to come up.

Fewer deadlocks happen to begin with: [idempotent DDL takes no lock](#idempotent-ddl-takes-no-lock) when there is
nothing to do, and the instance's own workers [start at the stage they need](../startup/startup-status#what-runs-in-each-stage)
instead of running against the tables the migration is changing.

## Progress of long startup work {#progress-of-long-startup-work}

**Both drivers write the same step lines** ([#2579](https://github.com/whizbang-lib/whizbang/issues/2579)). A pass on
either driver logs `Migration X of Y - Started` for each step it runs, then `Succeeded`, `Skipped` or `Failed`, and
ends with the one summary, `Migration complete: Y of Y succeeded (N applied, M skipped) in <duration>`, or with
`Migration stopped at X of Y`. Both write them through one shared reporter (`MigrationPassProgress` in
`Whizbang.Data.Postgres`), so the lines read the same on either driver, in the form [reading the step lines](#step-log-lines)
describes. Both also enter the Migrate stage with how many steps the pass owes
(`Stage 3 of 7: Migrate - 226 migration steps to apply`; see [startup stages](../startup/startup-status#startup-stages)).
What differs is what Y counts:

| Driver | Y counts |
|---|---|
| EF Core | the migration files, the perspective tables, and its five fixed steps (the core tables, the perspective renames, the constraints, the associations and the registries) |
| Dapper | the migration files and the perspective tables; a start that [holds the application schema](../startup/rolling-upgrades#two-verdicts) counts only the migration files |

On Dapper the bootstrap file (`000_*.sql`) runs before the pass and is not counted, where the EF Core driver counts it
as a migration file. A Dapper deadlock keeps its own line, which names the file rather than its position (see
[a deadlock is retried in place](#a-deadlock-is-retried-in-place)). Earlier releases logged these lines only from the
EF Core driver; a Dapper start that migrated never entered Migrate with a step count and said nothing per step.
{verified: StartupParityTests.AFreshStart_EntersMigrate_AndLogsEveryStep_OnEitherDriverAsync}


Long startup work used to run silently: the declared-key spelling scan and the required-member check said nothing
above Debug, so a migrating instance could show minutes with no output, and a batched migration step (for example
`087_StreamDigests.sql`'s backfill) logged its batches only at Debug, so an operator could not tell working from stuck
and restarted it, which started it over. Each now reports at **Information on a steady cadence**,
`StartupProgress.Cadence`, 15 seconds, measured on the clock it is given:

```text{title="Progress lines of long startup work" description="What the declared-key scan, the required-member check and a batched migration step say while they run" category="Operations" difficulty="BEGINNER" tags=["Startup","Migrations","Logging"] tests=["DeclaredKeySpellingPassTests.BothScans_SayWhereTheyAre_AtInformation_EachTimeALineIsDueAsync","MigrationBatchProgressTests.ALongStep_SaysItsBatchRowsAndElapsedTime_OncePerCadence_ThenItsTotalsAsync"]}
The declared-key spelling scan of public started: 42 perspective table(s) to look at
The declared-key spelling scan of public: table 7 of 42 (public.wh_per_orders), 1200000 row(s) read in it, 3400000 in all, 1m 15s elapsed
The declared-key spelling scan of public finished: 42 table(s) scanned, 9100000 row(s) read, 0 row(s) rewritten, in 6m 05s
The required-member check of public finished: 42 table(s) checked, 9100000 row(s) read, 0 row(s) lacking a required member, in 2m 40s
Migration 087_StreamDigests.sql: batch 31, 3100000 row(s) moved so far, 4m 30s elapsed
Migration 087_StreamDigests.sql: backfilled 4210337 row(s) in 43 batch(es) of 100000, in 6m 02s
```

- **The scans** say when they start, which table of how many they are on with the rows read in it and in all, and their
  totals when they finish. A start on which every table is settled says nothing.
- **A batched migration step** (a [bounded data migration](#batched-regions)) says the batch it is on, the rows moved
  and the time elapsed, then its totals (`MigrationBatchProgress`, on both drivers). A step shorter than the cadence
  says only its totals, and a region that moved nothing says nothing.
- **A table with rows that cannot be repaired is reported once.** A table with rows missing a required member, which
  nothing at startup can repair, used to stay unsettled and be scanned again, and reported again, on every start. It is
  now settled after the check, which reports the rows once at Error with their count and the table, and is not checked
  again until what its readers declare changes (see
  [Required members](../../fundamentals/perspectives/stored-form-migrations.md#declared-names-required)). A table whose
  keys were rewritten on a start stays open and is checked on the next one, which reports what is missing then, once.

| Behavior | Why | Verified by |
|---|---|---|
| Both scans say where they are at Information each time a line is due; a scan shorter than the cadence says only its first and last lines; a fully settled start says nothing. | An operator can tell working from stuck without Debug logging, and a normal restart stays quiet. | {verified: DeclaredKeySpellingPassTests.BothScans_SayWhereTheyAre_AtInformation_EachTimeALineIsDueAsync, DeclaredKeySpellingPassTests.AScanShorterThanTheCadence_SaysOnlyItsFirstAndLastLinesAsync, DeclaredKeySpellingPassTests.AStartWithEveryTableSettled_SaysNothingAsync} |
| A long batched step says its batch, rows and elapsed time once per cadence, then its totals; a short one says only its totals; one that moved nothing says nothing. | The step that held a service in Migrate past its restart window logged nothing an operator could see. | {verified: MigrationBatchProgressTests.ALongStep_SaysItsBatchRowsAndElapsedTime_OncePerCadence_ThenItsTotalsAsync, MigrationBatchProgressTests.AStepShorterThanTheCadence_SaysOnlyItsTotalsAsync, MigrationBatchProgressTests.ARegionThatMovedNothing_SaysNothingAsync, MigrationBatchProgressTests.TheCadence_IsFifteenSecondsAsync} |
| Unrepairable rows are reported once, and their table is not scanned again until its declarations change. | A table that can never settle was rescanned in full on every start, minutes of work for a report nobody could act on again. | {verified: DeclaredKeySpellingPassTests.UnrepairableRows_AreReportedOnce_AndTheirTableIsNotScannedAgainAsync, DeclaredKeySpellingPassTests.ATableRewrittenThisStart_ReportsItsMissingRowsOnTheNextStart_OnceAsync} |

New overloads of `DeclaredKeySpellingPass.ApplyAsync`, `RewriteAsync` and `SettleAsync` take the clock.

## Idempotent DDL takes no lock when there is nothing to do {#idempotent-ddl-takes-no-lock}
{verified: CatalogCheckedDdlPostgresTests.Unguarded_AnAddColumnOfAColumnThatExists_StillWaitsForTheWorkerAsync, CatalogCheckedDdlPostgresTests.Guarded_AnAddColumnOfAColumnThatExists_TakesNoLock_SoTheWorkerDoesNotHoldItUpAsync, CatalogCheckedDdlPostgresTests.Guarded_AnIndexThatExists_TakesNoLockAsync, CatalogCheckedDdlPostgresTests.Guarded_AMissingColumnAndIndex_AreCreated_AsTheStatementsCreateThemAsync, CatalogCheckedDdlPostgresTests.Guarded_AMissingTable_FailsAsTheStatementFailsAsync, MigrationAgainstRunningWorkersTests.ARerun_WhileAWorkerHoldsTheInstanceAndRoleTables_CompletesWithoutWaitingForItAsync, DapperSchemaAgainstRunningWorkersTests.ARestart_WhileAWorkerHoldsTheInstanceAndRoleTables_DoesNotWaitForItAsync}

PostgreSQL takes a table lock for `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` (ACCESS EXCLUSIVE) and
`CREATE INDEX IF NOT EXISTS` (SHARE) before it looks for the column or the index, so a statement with nothing to do
still waits behind every transaction using the table, and every transaction after it waits behind the queued lock. A
re-run of such a statement (the [redefinition closure](#how-it-works), the
[bootstrap closure](#the-bootstrap-closure-is-applied-once-per-definition-never-per-start), the core tables' ensure)
therefore stalled the running instances, and could deadlock with them.

Each such statement now asks the catalog first and runs, exactly as written, only when a column or the index is
missing. Asking the catalog takes no lock on the table, so a re-run with nothing to do takes no lock at all, and a run
with something to do does exactly what the statement did. A missing table still fails as the statement fails.

- **What is checked.** Top-level `ALTER TABLE [IF EXISTS] [ONLY] <table> ADD [COLUMN] IF NOT EXISTS ...` statements
  whose every clause is such an `ADD`, and `CREATE [UNIQUE] INDEX IF NOT EXISTS <name> ON [ONLY] <table> ...`.
  Everything else is sent as written: other statements, comments, and anything inside a function body, a `DO` block
  or a string.
- **Where.** Plain migration segments and the core tables on both drivers, the Dapper driver's bootstrap file, and the
  bootstrap closure.
- **Nothing to upgrade.** The check is applied to the SQL as it is sent, never to what is hashed. No migration file
  changes, no ledger hash changes, and nothing re-runs because of it.

{verified: CatalogCheckedDdlTests.AnAddColumnIfNotExists_RunsOnlyWhenTheCatalogLacksTheColumnAsync, CatalogCheckedDdlTests.ACreateIndexIfNotExists_RunsOnlyWhenNoRelationOfThatNameIsBesideTheTableAsync, CatalogCheckedDdlTests.AnythingElse_IsLeftAsItIsAsync, CatalogCheckedDdlTests.StatementsInsideBodiesStringsAndComments_AreNotStatementsAsync, CatalogCheckedDdlTests.GuardingTwice_ChangesNothingTheSecondTimeAsync}

## Strategy Detection

When a perspective's hash changes and the table already exists, Whizbang auto-detects the migration strategy:

| Strategy | Trigger | Action |
|----------|---------|--------|
| **DirectDDL** | New table or identical structure | Execute DDL directly |
| **ColumnCopy** | Additive changes only (new columns) | Blue-green swap with data copy |
| **EventReplay** | Destructive changes (type change, column removed) | Queue background rebuild |

### How column types are compared {#column-type-comparison}

A column's type counts as changed only when it names a different type. The existing columns are read from `pg_attribute` through `format_type`, and the new DDL's column types are cut at their first constraint keyword (`NOT NULL`, `PRIMARY KEY`, `DEFAULT` and the rest). Both sides are then put in the one spelling `format_type` reports, so an alias and its long form are the same type:

| Written in the DDL | Compared as |
|--------------------|-------------|
| `TIMESTAMPTZ`, `TIMESTAMP WITH TIME ZONE` | `timestamp with time zone` |
| `TIMESTAMP` | `timestamp without time zone` |
| `VARCHAR(100)`, `CHARACTER VARYING(100)` | `character varying(100)` |
| `INT`, `INT4`, `INTEGER`, `SERIAL` | `integer` |
| `INT8`, `BIGINT`, `BIGSERIAL` | `bigint` |
| `BOOL`, `BOOLEAN` | `boolean` |
| `DECIMAL(10, 2)`, `NUMERIC(10,2)` | `numeric(10,2)` |
| `FLOAT8`, `DOUBLE PRECISION` | `double precision` |
| `TEXT[]`, `TEXT[3]` | `text[]` |
| `public.vector(1536)` | `vector(1536)` |

A length, precision, scale or time zone is part of the type: `VARCHAR(100)` to `VARCHAR(20)`, `TIMESTAMP` to `TIMESTAMPTZ` and `TEXT` to `INTEGER` are all type changes and take the **EventReplay** path. Adding a column to a table whose other columns keep their types is **ColumnCopy**, and re-spelling the same columns as aliases is **DirectDDL**. {verified: PostgresSchemaInitializerTypeCompareTests.AddedColumn_OnTableWithAliasedTypes_IsColumnCopyNotEventReplayAsync, PostgresSchemaInitializerTypeCompareTests.SameColumnsSpelledAsAliases_IsDirectDdlAsync, PostgresSchemaInitializerTypeCompareTests.TextToInteger_IsStillEventReplayAsync, PostgresSchemaInitializerTypeCompareTests.VarcharLengthChange_IsStillEventReplayAsync, PostgresColumnTypeTests.Canonicalize_AnAliasOrItsLongForm_IsTheFormatTypeSpellingAsync, PostgresColumnTypeTests.Canonicalize_DifferentTypes_StayDifferentAsync}

Before this comparison, the database's `information_schema` spelling (`timestamp with time zone`) was compared with the DDL's (`TIMESTAMPTZ`) as text, so on the Dapper driver every change to a perspective table, adding one column included, took the EventReplay path. Strategy detection is the Dapper driver's: the EF Core driver does not choose a strategy from column types.

## Preview (Dry Run)

Preview what would happen without executing:

```csharp{title="Preview (Dry Run)" description="Preview what would happen without executing:" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Infrastructure", "Preview", "Dry"] tests=["PostgresSchemaInitializerTests.PreviewAsync_FreshDatabase_ShowsAllAsApplyAsync", "PostgresSchemaInitializerTests.PreviewAsync_AfterInitialize_ShowsAllAsSkipAsync", "PostgresSchemaInitializerTests.PreviewAsync_WithChangedPerspective_ShowsUpdateWithColumnDiffAsync"]}
var initializer = new PostgresSchemaInitializer(connectionString, perspectiveEntries);
var plan = await initializer.PreviewAsync();

foreach (var step in plan.Steps) {
  Console.WriteLine($"{step.Name}: {step.Action}");
  if (step.AddedColumns != null)
    Console.WriteLine($"  + columns: {string.Join(", ", step.AddedColumns)}");
  if (step.RemovedColumns != null)
    Console.WriteLine($"  - columns: {string.Join(", ", step.RemovedColumns)}");
}
```

## Rollback

Restore a blue-green backup table by hand. An older version rolling back what a newer version applied, at
startup, is a different mechanism: see [Rolling back](../startup/rolling-upgrades#rolling-back).

```csharp{title="Rollback" description="Restore a blue-green backup table:" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Infrastructure", "Rollback"] tests=["PostgresSchemaInitializerTests.RollbackAsync_WithBackupTable_RestoresItAsync", "PostgresSchemaInitializerTests.RollbackAsync_WithNoBackup_ReturnsFalseAsync"]}
var success = await initializer.RollbackAsync("perspective:OrderPerspective");
// Swaps: active -> discarded, backup -> active
```

## Backup Cleanup

Remove old backup tables:

```csharp{title="Backup Cleanup" description="Remove old backup tables:" category="Configuration" difficulty="BEGINNER" tags=["Operations", "Infrastructure", "Backup", "Cleanup"] tests=["PostgresSchemaInitializerTests.CleanupBackupsAsync_WithOldBackup_DropsItAsync", "PostgresSchemaInitializerTests.CleanupBackupsAsync_WithRecentBackup_KeepsItAsync"]}
var dropped = await initializer.CleanupBackupsAsync(olderThanDays: 30);
// Drops tables matching *_bak_* with dates older than threshold
```

## Version Auditing

Both the Whizbang library version and the consuming application version are recorded:

- **library_version**: The Whizbang NuGet package version (for example `0.9.4`).
- **application_version**: The application version exactly as the [instance rows](../startup/startup-status#both-versions)
  record it: SemVer text, `deploy:<n>` for a host-supplied deploy number, or `unknown`. Never `NULL`.
- **notes**: On the EF Core driver, the assembly that applied the pass and its version (for example
  `MyApp.OrderService/1.0.0`), which `application_version` held before.

This lets you query which release of the library and of the application last applied migrations to a database, and
compare both with the versions the fleet is running.

```sql{title="Who migrated, against what the fleet runs" description="The ledger's newest pass beside the versions each live instance records." category="Operations" difficulty="BEGINNER" tags=["Migrations", "Versioning", "SQL"] tests=["SchemaLedgerApplicationVersionTests.APass_RecordsTheApplicationVersionInTheLedgerAsync", "InstanceLivenessRuleSqlTests.Heartbeat_RecordsTheWindowAndTheApplicationVersionAsync"]}
SELECT library_version, application_version, notes, applied_at
FROM wh_schema_versions ORDER BY applied_at DESC LIMIT 1;

SELECT instance_id, library_version, application_version
FROM wh_service_instances
WHERE instance_id IN (SELECT instance_id FROM wh_live_instance_ids());
```

| Choice | Reason | Verified |
|---|---|---|
| The ledger records the application version the host's services resolve, the same text the instance rows record. | Both versions of whoever migrated can then be compared with the fleet's. | {verified: SchemaLedgerApplicationVersionTests.APass_RecordsTheApplicationVersionInTheLedgerAsync, SchemaLedgerApplicationVersionTests.ApplicationVersionOf_ReadsTheHostsProvider_OrNothingAsync, PostgresSchemaInitializerTests.InitializeSchemaAsync_RecordsTheLedgerApplicationVersion_OverTheConstructorsAsync} |
| An unknown application version is recorded as `unknown`, never `NULL`. | The ledger's unique key is `(library_version, application_version)`, and a `NULL` is distinct from every other `NULL`, so each pass would add a row. | {verified: PostgresSchemaInitializerTests.InitializeSchemaAsync_WithNoApplicationVersion_RecordsUnknown_NeverNullAsync, SchemaInitializationTests.EnsureWhizbangDatabaseInitialized_RecordsMigrationTrackingDataAsync} |
| On the EF Core driver the assembly name and version move to `notes`. | `application_version` now means the application's version; which assembly ran the pass is still worth keeping. | {verified: SchemaInitializationTests.EnsureWhizbangDatabaseInitialized_RecordsMigrationTrackingDataAsync} |
| The Dapper driver records the resolved version, and falls back to the `applicationVersion` passed to `PostgresSchemaInitializer` only when none resolves. | A host that constructs the initializer itself keeps what it passed. | {verified: PostgresSchemaInitializerTests.InitializeSchemaAsync_RecordsTheLedgerApplicationVersion_OverTheConstructorsAsync, PostgresSchemaInitializerTests.InitializeSchemaAsync_WithApplicationVersion_RecordsBothVersionsAsync} |

:::updated{version="1.0.0" type="breaking"}
`wh_schema_versions.application_version` used to hold the EF Core driver's assembly name and version. It now holds the
application version (`unknown` when none resolves), and the assembly name is in `notes`. A query that read the
assembly from `application_version` reads `notes` instead. Rows written before this change keep what they recorded.
:::

### Who applied each change {#applied-version-id}

`wh_schema_migrations.version_id` is rewritten by every pass, a pass that skips an unchanged file included, so it says
which version last looked at a file, not which version changed the schema. Migration 359 adds
`applied_version_id`, the version that **applied** each change, kept by a trigger so both drivers' ledger writers
record it without a change:

| Ledger write | `applied_version_id` |
|---|---|
| A row inserted, or its content hash changed (the file was applied, or a perspective table or application object was rebuilt) | Set to the row's `version_id` |
| A skip, a status update, a re-stamp | Kept as it was |
| A failure (status -1) | Kept: the failed step rolled back and applied nothing |

Existing rows are not rewritten. While a row's `applied_version_id` is `NULL`, a row last applied (status 1, 2 or 4)
names its applier in `version_id`, and the trigger carries it over on the row's next write; a row last skipped names
nobody. Assess reads it for [the rollback gate](../startup/rolling-upgrades#the-rollback-gate).
{verified: RollbackGateTests.TheLedger_RecordsWhoAppliedAChange_AndKeepsItThroughSkipsAndFailuresAsync, RollbackGateTests.ARowLastAppliedBeforeTheRecord_IsTakenAsAppliedByItsVersion_ThroughLaterSkipsAsync, RollbackGateTests.ARowLastAppliedBeforeTheRecord_AndNotWrittenSince_IsReadAsAppliedByItsVersionAsync}

```sql{title="Who applied each change" description="The version that applied each ledger row, beside the version that last stamped it" category="Operations" difficulty="BEGINNER" tags=["Migrations","Versioning","SQL","RollingUpgrades"] tests=["RollbackGateTests.TheLedger_RecordsWhoAppliedAChange_AndKeepsItThroughSkipsAndFailuresAsync"]}
SELECT m.file_name, applied.library_version AS applied_by_library,
       applied.application_version AS applied_by_application, m.status
FROM wh_schema_migrations m
LEFT JOIN wh_schema_versions applied
  ON applied.id = COALESCE(m.applied_version_id, CASE WHEN m.status IN (1, 2, 4) THEN m.version_id END)
ORDER BY m.file_name;
```

### How a migration is reversed {#how-a-migration-is-reversed}

An older version started against a database a newer version migrated cannot know the newer version's migrations, so
it cannot know how to undo them. The newer version therefore records the reverse **when it applies each change**, and
an older version [rolls back](../startup/rolling-upgrades#rolling-back) from the record. Migration 386 adds two columns
to `wh_schema_migrations`:

| Column | Holds |
|---|---|
| `reversal` | `reversible` (undone without losing anything: an added index, an added table with no data yet), `lossy` (undoing it discards data the newer version wrote: dropping a column or a table it added) or `irreversible` (a data rewrite, for example). `NULL` counts as irreversible |
| `down_sql` | The script that reverses the change, with the schema already substituted. Empty when nothing needs to run; `NULL` when the change cannot be reversed |

The writer records both in the transaction that applied the change, right after its ledger row, so a change is never
recorded as applied without how to undo it. Where each kind comes from:

- **A library migration** declares its kind in its header and ships its reverse script beside it
  ([declaring how a migration is reversed](../../../contributors/data-engines/writing-migrations.md#declaring-how-a-migration-is-reversed)).
  Every migration through 384 predates the declaration: it records nothing and counts as irreversible.
- **A perspective table the EF Core pass created** is reversed by dropping it (`DROP TABLE IF EXISTS`), recorded as
  **lossy**, since the rows the newer version projected into it go with it. A table the pass **changed**, or found
  already there, is **irreversible**: this version does not know the shape before it.
- **The associations** are recorded as reversible with an empty script: the older version's own pass registers its
  associations again, so reversing them runs nothing.
- **A perspective change the Dapper driver applies** is irreversible: the driver knows a perspective by its key, not
  by its table, so it cannot generate the drop.
- **A stored-form conversion** is never in this ledger, and is always irreversible
  ([the rollback gate](../startup/rolling-upgrades#the-rollback-gate)).

**A rollback reverses only the sides this start runs.** The W! migrations and the application's schema (its
perspective tables, associations and application objects) are [judged apart](../startup/rolling-upgrades#two-verdicts),
so a rollback runs the stored reverses of the W! migrations only when the W! migrations run this start, and of the
application's schema only when it runs too. Each side reads its own lossy setting
(`Whizbang:Startup:Platform:AllowLossyRollback`, `Whizbang:Startup:Application:AllowLossyRollback`, or the shared
`Whizbang:Startup:AllowLossyRollback` where a side's own key is unset). A held side is left exactly as it is, and a
change this build defines identically (the same name and content hash) is never reversed, whoever applied it.
{verified: TwoVerdictsTests.ARollback_ReversesOnlyTheSidesThatRun_EachWithItsOwnLossySettingAsync, SchemaRollbackTests.ASideTheRollbackDoesNotRun_IsLeftAsItIs_UnderTheLockAsync, SchemaRollbackTests.AChangeThisBuildDefinesIdentically_IsNeverReversedUnderTheLock_WhoeverAppliedItAsync}

**A re-apply clears the old reverse.** 359's trigger, redefined by 386, sets `reversal` and `down_sql` to `NULL` when a
row's content hash changes and the statement does not set them itself. A writer that then records a new reverse
replaces it; one that records nothing (an older release during a rolling deploy, or a migration that predates the
declaration) leaves the change irreversible, rather than inheriting the reverse of what it replaced, which would undo
the wrong thing.

```sql{title="How each change is reversed" description="The kind and the stored reverse script of every ledger row" category="Operations" difficulty="BEGINNER" tags=["Migrations","Rollback","SQL"] tests=["RollbackGateTests.TheLedger_RecordsHowEachChangeIsReversed_AndAssessReadsItAsync"]}
SELECT file_name, COALESCE(reversal, 'irreversible') AS reversal, down_sql
FROM wh_schema_migrations
ORDER BY file_name;
```

| Behavior | Why | Verified by |
|---|---|---|
| The newer version stores how each change is reversed beside its ledger row, in the transaction that applied it. | The older version can only roll back what the record tells it; recorded apart from the change, a reverse could be missing for a change that committed. | {verified: RollbackGateTests.TheLedger_RecordsHowEachChangeIsReversed_AndAssessReadsItAsync, MigrationReversalTests.AReversibleMigration_CarriesItsReverseScript_TransformedLikeTheForwardOneAsync} |
| A perspective table the EF Core pass built is lossy, reversed by its drop; the associations are reversible with nothing to run; a Dapper perspective change is irreversible. | Generated schema has its reverse generated, so no author has to write one; a driver that cannot generate a reverse must not claim one. | {verified: RollbackGateTests.APerspectiveTableThePassBuilt_IsRecordedAsLossy_WithItsDrop_AndTheAssociationsAsReversibleAsync, MigrationReversalTests.ANewPerspectiveTable_IsReversedByDroppingIt_WithItsRowsAsync, MigrationReversalTests.TheAssociations_AreRegisteredAgainByTheOlderVersionsPassAsync, DapperSchemaRollbackTests.APerspectiveTableThePassApplies_IsRecordedAsIrreversible_SinceTheDriverKnowsItOnlyByKeyAsync} |
| A migration that declares nothing records nothing and is irreversible. | Every migration before this release has no reverse; treating them as reversible would run nothing and claim the schema was rolled back. | {verified: MigrationReversalTests.ALegacyMigration_RecordsNoReversalAsync, MigrationReversalTests.AnIrreversibleMigration_RecordsThatItCannotBeReversedAsync, UpgradeOrderTests.AChangeWhoseReversalIsNotRecorded_IsIrreversibleAsync} |
| A re-apply that records no reversal clears the one before. | The reverse of what a re-apply replaced does not reverse the new content. | {verified: RollbackGateTests.AReapplyThatRecordsNoReversal_ForgetsTheOneBeforeAsync} |

### An older instance never overwrites a newer one

The recorded library version is not only for auditing — the applier reads it before running anything.

The decision to run a migration comes from comparing hashes, and hash inequality is **symmetric**: it says the content *differs*, never which side is newer. Because pre-v1 migration files are edited in place rather than superseded, that leaves a gap during a rolling deployment. An instance from the previous version that restarts after a newer one has migrated computes a different hash for its own older copy, and would re-apply it through `CREATE OR REPLACE` — returning objects to an earlier definition beneath the instances still running against them, with no error raised anywhere.

The [redefinition closure](#how-it-works) does not cover this. It re-runs every *later* file defining the same objects, and an older instance does not have those files.

So before applying, the runner compares its own library version against the version recorded on the ledger row, using **Semantic Versioning precedence**:

| Recorded against the row | Result |
|---|---|
| An older version | Applied normally — the ordinary upgrade path |
| The same version | Applied — this is how a drifted hash is repaired and how the redefinition closure re-runs |
| A **newer** version | **Skipped**, with a warning naming both versions |
| Nothing, or an unreadable version | Applied — a row predating version tracking must not leave a schema permanently unmigratable |

If the *running build's own* version is unreadable it applies nothing at all: a build that cannot state what it is has no business writing DDL.

Precedence follows the specification, including the parts that are easy to get wrong and that matter most before 1.0, when every release carries a pre-release label:

- a pre-release ranks **below** the release it precedes, so `1.0.0` outranks `1.0.0-rc.1`;
- numeric pre-release identifiers compare **numerically**, so `alpha.10` outranks `alpha.2` — comparing them as text inverts the answer;
- build metadata (`+sha.abc`) takes no part in precedence at all.

An instance that skips on this rule is not broken and needs no intervention: it is correctly declining to undo work done by a newer deployment.

### Stale duplicate overloads are swept automatically

Before `drop_all_overloads` resolved its own schema (it filtered by `current_schema()`, which pooled EF connections reduce to `public`), a signature change in a **multi-schema** deployment silently left the old overload beside the new one. Databases migrated through those prerelease versions can carry duplicates that make unqualified calls ambiguous and the next return-type change fail with `42P13`.

The initializer now detects this: when a framework-defined function name has more than one overload in the schema, the migrations defining that name are forced back into the run — their `drop_all_overloads` clears every overload and each file recreates its single canonical definition, with the redefinition closure re-running any later file defining the same object. One extra catalog query on a hash-clean boot; a clean database never re-runs anything. Consumer-defined functions with intentional overloads never trigger it — the check is intersected with the framework's own migration objects.

Log line to look for on an affected database's first boot after upgrading: `re-running to sweep stale duplicate overload(s)`.

### Stale function definitions are re-applied automatically
{verified: StaleFunctionDefinitionSweepTests.Initialize_WhenAFunctionIsOnAnEarlierDefinition_ReappliesItsLastWordAsync, StaleFunctionDefinitionSweepTests.Initialize_WhenAFrameworkFunctionIsMissing_RecreatesItAsync, StaleFunctionDefinitionSweepTests.Initialize_OnADatabaseThatMatchesItsFiles_DoesNotTriggerTheSweepAsync}

The content hashes describe the **files**; nothing above describes the **database**. A replay that predates the [redefinition closure](#how-it-works) could re-run an earlier file that defines a function *after* the later file that gives it its final definition. The database is then left holding the earlier body while every hash reads "unchanged" on every startup, because the last-word file itself never changed and so never re-runs. The symptom is a function a generation old that no restart repairs: for example, the registry reconciler that should honor a type's recorded former names keeps reporting drift for exactly the renamed types, forever.

The EF Core schema initializer now compares the database against the files on every startup. `MigrationFunctionBodies` extracts each dollar-quoted `CREATE [OR REPLACE] FUNCTION` body from the migration set, resolves the **last word** for every function name (the last file in order that defines it, and the body that file gives it), and queries `pg_proc.prosrc` for those names in one catalog query. Bodies are compared whitespace-normalized, because the embedded runner re-indents the file text. For every framework function whose deployed body differs from its last-word body, or that is missing from the schema, the last-word file is put back into the run; the redefinition closure then re-runs any later file defining the same objects, exactly as for a changed hash. {verified: MigrationFunctionBodiesTests.Extract_TwoRenderingsOfTheSameBody_NormalizeEqualAsync, MigrationFunctionBodiesTests.LastWord_LaterFileWins_EarlierFileKeepsItsOtherFunctionsAsync, MigrationFunctionBodiesTests.FilesToRerun_DeployedBodyIsAnEarlierDefinition_RerunsTheLastWordFileAsync, MigrationFunctionBodiesTests.FilesToRerun_FunctionMissingFromTheDatabase_RerunsItsLastWordFileAsync, MigrationFunctionBodiesTests.FilesToRerun_TwoStaleFunctionsInOneFile_ListsTheFileOnceAsync}

Five boundaries keep the sweep self-limiting:

- **A function a later migration drops is retired, not missing.** Definitions and retirements (`DROP FUNCTION`, `drop_all_overloads`) are applied in statement order, so a drop that precedes a recreation in the same file is superseded by that recreation, and a drop with no later definition removes the function from the comparison. Without this, a retired function would read as missing on every startup and its old file would replay forever. {verified: MigrationFunctionBodiesTests.LastWord_FunctionDroppedByALaterFile_IsRetiredAsync, MigrationFunctionBodiesTests.LastWord_DropAllOverloadsThenRecreateInTheSameFile_KeepsTheRecreationAsync, MigrationFunctionBodiesTests.LastWord_DropAllOverloadsWithoutARecreation_RetiresTheFunctionAsync}
- **The comparison sees the text the server received.** The generator embeds each migration with doubled braces because the runner executes it as a format string, which un-doubles them on the way to the server. The sweep renders the embedded text the same way before extracting bodies, so `'{}'::jsonb` in the database matches `'{}'::jsonb` in the file rather than the embedded `'{{}}'::jsonb`. {verified: StaleFunctionDefinitionSweepTests.Initialize_OnADatabaseThatMatchesItsFiles_DoesNotTriggerTheSweepAsync}

- **A database that matches its files re-runs nothing.** It pays one catalog query per startup, and the fast path (all hashes match, no duplicate overloads) consults the same probe silently before exiting, so a hash-clean database on a stale definition is still healed. {verified: MigrationFunctionBodiesTests.FilesToRerun_DeployedBodyMatchesLastWord_NothingRerunsAsync}
- **Duplicate overloads are left to the overload sweep above.** A name with more than one `pg_proc` row is skipped here; the overload sweep's `drop_all_overloads` and recreate owns that case. {verified: MigrationFunctionBodiesTests.FilesToRerun_DuplicateOverloads_AreLeftToTheOverloadSweepAsync}
- **Only bodies the database will hold verbatim are compared.** A `CREATE FUNCTION` that sits inside dynamic SQL (a `format(...)` template with `%I` placeholders) or that has no dollar-quoted body is skipped, so a placeholder can never be mistaken for a stale definition. Over-skipping only narrows the check. {verified: MigrationFunctionBodiesTests.Extract_DynamicSqlTemplate_IsSkippedAsync, MigrationFunctionBodiesTests.Extract_FunctionWithoutADollarQuotedBody_IsSkippedAsync, MigrationFunctionBodiesTests.Extract_TaggedDollarQuote_UsesTheMatchingCloserAsync}

Log line to look for, one per re-run file: `re-running because the database's definition of <functions> does not match this file, its last word`. The Dapper-based `PostgresSchemaInitializer` does not yet run this sweep; only the EF Core initializer (generated from `DbContextSchemaExtensionTemplate`) does.

#### The log line names only a file the sweep adds {#stale-sweep-names-only-what-it-adds}
{verified: StartupMigrationStepsTests.AFreshDatabase_LogsNoReRunOfAFileThePassRunsAnywayAsync, StartupMigrationStepsTests.AFunctionMissingFromACurrentDatabase_IsTheOneReRunLoggedAsync, StartupMigrationStepsTests.AFailedStep_KeepsWhatCommitted_RecordsItsError_AndTheRetryResumesThereAsync}

The line is written only for a file the sweep puts into the run. A file that is already in it, because it is new, its hash changed, or a pass that stopped part way has not reached it yet, is not named, even though its functions are missing: they are missing because the file has not run, not because a replay reverted them.

Why: the comparison finds every function a file has not created yet. Before this rule, a fresh database logged one `re-running because ... (missing)` line for nearly every migration file, and a pass that failed and retried logged one for every file after the failure, each blaming a replay that never happened. Those lines read as evidence that particular files were being re-run on every attempt, when the pass was simply running files it had not finished. The sweep never changed which files ran in that case (they were in the run already); only the log was wrong.

So the line now means one thing: this database held a function that a recorded, unchanged file should have given it, and the file is being re-run to put it back.

### The bootstrap closure is applied once per definition, never per start

Before the election, every instance applies the bootstrap closure: the core tables and the regions
marked `-- @whizbang:bootstrap-begin` / `-- @whizbang:bootstrap-end`, which create what an election
needs. Every statement in it is idempotent DDL, and idempotent is not free: `CREATE INDEX IF NOT
EXISTS` on an existing index still takes a share lock on the table before it discovers there is
nothing to do. An instance an autoscaler started under load ran that DDL against tables the running
instances were writing, and deadlocked against the maintenance sweep and the work-available poll
sources within two seconds of starting.

The closure is now recorded. When it applies, the transaction that applied it also writes a hash of
the [normalized](#what-counts-as-a-change) scripts it ran to `wh_bootstrap_closure`, a table the closure itself creates. An instance
starting later hashes the closure it carries, finds the hash recorded, and applies nothing: no
statement, no lock, no wait. A closure that changed (a new release with a different bootstrap
region) has a different hash, so it runs in full once and records itself. The migration ledger is
untouched by any of this; the bootstrap still claims nothing about migrations.
{verified: SchemaBootstrapPhaseTests.ACurrentClosureIsNotAppliedAgainAsync, SchemaBootstrapPhaseTests.AChangedClosureIsAppliedAsync, SchemaBootstrapPhaseTests.TheBootstrapRecordsNothingInTheLedgerAsync}

When the closure does run, each of its `ADD COLUMN IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS` statements
[asks the catalog first](#idempotent-ddl-takes-no-lock), so one with nothing to do takes no lock while the rest of the
closure's transaction runs.

#### What the closure carries {#what-the-closure-carries}

The closure is what an instance needs before the main pass: the core tables, the election's assignment table and
functions (migration 184's region), and, since migration 277, every column a migration adds to the instance and role
tables together with the function that records an instance's startup stage. Migration 277 is a bootstrap region from
top to bottom, so it runs in Preflight:

- the instance row's columns: `lifecycle_phase` and `library_version` (109), `connection_mode` (203), and
  `startup_stage`, `startup_stage_message` and `startup_stage_entered_at` (231);
- `evicted_by` on the eviction tombstones (110);
- `wh_record_startup_stage`, exactly as migration 231 defines it.

Since migration 278 the closure also carries `wh_record_instance_transition`, the one write of an instance's stage,
phase and library version (see [one writer of the phase](../startup/startup-status#one-writer-of-the-phase)). 278's
bootstrap region holds that function alone; the same file's `record_heartbeat` stays in the main pass.

**Why 278's recorder is in the closure.** Registration, the last step of Preflight, writes through it on every
database: it records Preflight's phase where the row records none, then writes the stage held until the row existed
as that transition's one update. Outside the closure, an empty database would register before the function existed,
and the registration that calls it would fail; a registration that skipped the write instead would leave a row with no
phase, which reads as an older build, eligible for work during its own migration. Migration 278 is the function's only definition, so the closure's copy is its last word, as the rule
below requires.
{verified: MigrationBootstrapRegionsTests.TheBootstrapSubsetIsTheMigrationsStartupNeedsAsync, SchemaBootstrapPhaseTests.AnEmptyDatabaseRecordsATransitionAtRegistrationAfterTheBootstrapAsync, WorkEligibilitySqlTests.BootstrapRegistration_RecordsTheInstanceAsConnecting_SoItIsNotACandidateAsync, PreflightInstanceColumnsTests.EveryFunctionTheBootstrapDefines_IsDefinedAsItsLastWordAsync}

Since migration 316 the closure also carries the instance record's `application_version` and
`liveness_window_seconds` columns and [the liveness rule](../../fundamentals/workers/instance-liveness#liveness-rule)
(`wh_instance_liveness`, `wh_live_instance_ids`, `wh_instance_is_live`), with 204's `wh_direct_alive_lock_holders`
copied word for word because the rule calls it and a SQL function's body is checked when it is created. The migrator
reads the rule before its pass, to name the other releases still alive, and the
[standby handshake](../startup/rolling-upgrades#the-standby-handshake) reads it before this release's pass has run.
`record_heartbeat` and `cleanup_stale_instances` stay in the main pass.
{verified: MigrationBootstrapRegionsTests.TheBootstrapSubsetIsTheMigrationsStartupNeedsAsync, PreflightInstanceColumnsTests.EveryColumnAMigrationAddsToAnInstanceOrRoleTable_IsAddedByTheBootstrapClosureAsync, PreflightInstanceColumnsTests.EveryFunctionTheBootstrapDefines_IsDefinedAsItsLastWordAsync, FleetVersionsTests.AnOlderReleaseLiveOnlyByItsAliveLock_IsReportedAsync}

Since migration 330 the closure also carries the signal bus's SQL publish, `wh_publish_signal`, the durable log's
`payload` column on `wh_signals`, and `wh_release_role` redefined from 184 to publish a released role through the bus
(see [coordination signals](../../fundamentals/signal-bus/signal-bus#coordination-signals)). The role release is
Preflight's, so its last definition must be in the closure, and so must what it calls. On a fresh database the closure
runs before migration 065 creates `wh_signals`: the column is then left to the main pass, and a release in that window
notifies without recording, because there is no log to record into yet. The same migration's
`wh_publish_partition_assignment`, `wh_record_multi_stream_run` and `cleanup_stale_instances` stay in the main pass.
{verified: MigrationBootstrapRegionsTests.TheBootstrapSubsetIsTheMigrationsStartupNeedsAsync, PreflightInstanceColumnsTests.EveryFunctionTheBootstrapDefines_IsDefinedAsItsLastWordAsync, RoleAssignmentSqlTests.Release_IsRecordedDurably_SoAnInstanceThatMissedTheNotificationIsStillToldAsync}

Registration ends Preflight and writes the stage the instance held until its row existed. Earlier releases created
those columns and the recorder only in the main pass, so on a fresh database that write failed (logged at Debug and
held), and the row recorded nothing until Converge. A fresh database's row now records its stage from registration,
as a restart's always did (see [what a fresh database and a restart record](../startup/startup-status#what-a-fresh-database-and-a-restart-record)).
In the main pass, 277 runs nothing outside its region and finds everything in place.
{verified: SchemaBootstrapPhaseTests.AnEmptyDatabaseRecordsItsStageAtRegistrationAfterTheBootstrapAsync, StartupStageHostTests.AFreshDatabase_EntersEveryStageInOrder_LogsEach_AndRecordsEachTheRowCanHoldAsync, MigrationBootstrapRegionsTests.TheBootstrapSubsetIsTheMigrationsStartupNeedsAsync}

Four rules keep the closure honest, each locked by a test:

**Every column a migration adds to an instance or role table is added by the closure.** Registration, the electors,
the heartbeat and the eviction fence read and write these tables in Preflight and Elect, before the main pass has run.
A column that only the main pass adds is missing there on every fresh database. The test derives the list from the
shipped SQL rather than from a list kept by hand, so a new migration that adds such a column outside a bootstrap region
fails it.
{verified: PreflightInstanceColumnsTests.EveryColumnAMigrationAddsToAnInstanceOrRoleTable_IsAddedByTheBootstrapClosureAsync}

**Each column is added only when the catalog says it is missing.** `ADD COLUMN IF NOT EXISTS` takes an ACCESS
EXCLUSIVE lock even when the column is already there, and running instances use these tables on every heartbeat and
claim. The closure runs again whenever its hash changes, so on an existing database, where every column exists, 277
takes no table lock at all.
{verified: MigrationAgainstRunningWorkersTests.ARerun_WhileAWorkerHoldsTheInstanceAndRoleTables_CompletesWithoutWaitingForItAsync}

**A column the closure adds is described as it is added.** Migration 231 describes its columns only inside the block
that adds them. On a database the closure brought up, 231 no longer adds them, so a description left to it would never
be written.
{verified: SchemaBootstrapPhaseTests.TheColumnsTheBootstrapAdds_AreDescribedAsync}

**Every function the closure defines is defined as its latest migration defines it.** The closure is applied again,
before the main pass, whenever it changes. An older definition in it would put that older function back on every
database it reached until the main pass replaced it again. So the stage recorder in 277 is 231's definition word for
word: the closure makes it exist earlier and never makes it do something else. It has one signature, so it needs no
guard against overloads, and a running instance's call never finds it dropped. A later migration that redefines a
closure function carries the new definition into a bootstrap region of its own, as 198 did for 184.
{verified: PreflightInstanceColumnsTests.TheBootstrapsStageRecorder_IsMigration231sDefinitionAsync, PreflightInstanceColumnsTests.EveryFunctionTheBootstrapDefines_IsDefinedAsItsLastWordAsync}

The descriptor ensure does not declare these columns, so it neither adds them again nor contends with the closure for
them. The Dapper driver has no closure and runs 277 as an ordinary migration.

#### The bootstrap waits for the schema lock {#bootstrap-waits-for-the-lock}
{verified: SchemaBootstrapPhaseTests.ABootstrapThatFindsTheLockHeld_WaitsForIt_ThenAppliesTheClosureAsync, SchemaBootstrapPhaseTests.AWaiterWhoseHolderAppliedTheClosureMeanwhile_AppliesNothingAsync, SchemaBootstrapPhaseTests.ABootstrapCanceledWhileItWaits_EndsWithTheCancellation_AndAppliesNothingAsync, SchemaInitializationStagesTests.TheBootstrapsWaitsAndFailure_AreProgressWithinPreflightAsync}

The closure is applied in [Preflight](../startup/startup-status#startup-stages), under the schema lock: the same
transaction-scoped advisory key the DDL phase takes. An instance tries the lock first. When another session holds it,
the instance:

- logs `Schema bootstrap for <schema> is waiting for schema lock <key>, which another session holds` at Information;
- reports it as progress within Preflight: `Stage 1 of 7: Preflight - waiting for the schema lock to apply the bootstrap closure`;
- calls `ISchemaInitializationObserver.OnSchemaLockContendedAsync` (see
  [Watching initialization](../../data/turnkey-initialization#watching-initialization));
- waits for the lock, each wait bounded by the command timeout. A wait that runs out is a timeout, which is
  transient, so it is [retried](#bootstrap-failures) on a fresh connection;
- once it has the lock, reads the closure record again. When the session it waited for applied the same closure, it
  logs `Schema bootstrap closure <hash> was applied to <schema> by the session this instance waited for; nothing applied here`
  and applies nothing.

A wait that is canceled ends with the cancellation and applies nothing.

**Why wait instead of skip.** Earlier releases took the lock with a try, and an instance that did not get it applied
nothing and went straight to asking whether an election was possible. Every instance needs the closure's objects
before it [registers at the end of Preflight](#which-instance-migrates), so skipping only moved the wait somewhere
less visible: on an empty database, an instance that skipped found nothing to elect with, gave up the election and
migrated under the schema lock alone.
{verified: SchemaBootstrapPhaseTests.ABootstrapThatFindsTheLockHeld_WaitsForIt_ThenAppliesTheClosureAsync}

**Why read the record again under the lock.** The session this instance waited for has usually just applied the same
closure. Applying it a second time would take each statement's lock on tables the running instances now use, for
nothing.
{verified: SchemaBootstrapPhaseTests.AWaiterWhoseHolderAppliedTheClosureMeanwhile_AppliesNothingAsync}

**Why the record is found by reading the catalog, not by resolving its name.** On a fresh database the record table
did not exist when the waiting instance first looked: only the holder's uncommitted transaction had created it. The
waiter's session caches that "no such table". A session refreshes that cache when a transaction starts and when it
locks a table, and waiting on the schema lock does neither, so asking `to_regclass` under the lock still answered "no
such table", the record read as absent, and the waiter applied the closure a second time. Whether something else
refreshed the cache first depended on how much the holder's commit sent and on other sessions on the server, so it
happened only sometimes. The bootstrap therefore asks whether the record table exists by reading `pg_class` and
`pg_namespace`, which a statement reads under its own snapshot and so sees every committed table. The election probe
(`SchemaBootstrapPhase.CanElectAsync`) reads `pg_class` and `pg_proc` the same way, so a caller that probes from inside
an open transaction gets the committed answer too.
{verified: SchemaBootstrapPhaseTests.AWaiterWhoseSessionCachedTheRecordTableAsMissing_StillFindsTheHoldersRecord_AndAppliesNothingAsync, SchemaBootstrapPhaseTests.InsideATransaction_ToRegclassMissesATableAnotherSessionCommitted_WhereAPgClassReadSeesItAsync, SchemaBootstrapPhaseTests.CanElect_InsideATransactionThatBeganBeforeTheObjectsWereCommitted_SeesThemAsync}

**Why the bootstrap's transaction is read committed, whatever the database's default.** The recheck can only see the
holder's commit if its snapshot is taken after that commit. Under repeatable read or serializable, the snapshot is
taken by the transaction's first statement, the try for the lock, before the holder committed, so the recheck would
see neither the record nor its table. The bootstrap begins its transaction as read committed explicitly, so a
`default_transaction_isolation` set on the database or the role does not change what it sees.
{verified: SchemaBootstrapPhaseTests.AWaiterOnADatabaseDefaultingToRepeatableRead_StillFindsTheHoldersRecord_AndAppliesNothingAsync}

The generated initializer describes the bootstrap with a `SchemaBootstrapRequest`: the connection factory the lock
and the scripts share, the schema lock key (the same one the DDL phase takes), the closure scripts in order, the target
schema, and the timeout for one script and for one wait on the lock. Code that drives the bootstrap itself, such as a
custom host, builds the same record.

#### A transient failure is retried; any other fails Preflight {#bootstrap-failures}
{verified: SchemaBootstrapPhaseTests.ATransientFailure_IsRetriedOnceItsDelayHasPassed_ThenTheClosureLandsAsync, SchemaBootstrapRetryTests.TheRetryDelay_DoublesFromOneSecond_ToAThirtySecondCapAsync, SchemaBootstrapPhaseTests.ANonTransientFailure_FailsStartupLoudly_NamingWhatFailedAsync, SchemaBootstrapPhaseTests.AConnectionRefusedForGood_FailsTheBootstrap_NamingTheConnectionAsync, StartupPreflightHostTests.ABootstrapThatCannotBeApplied_FailsTheInitialization_NamingWhatFailedAsync, DataOnlyRoleE2ETests.UnderADataOnlyRole_WithNoInitConnection_StartupCannotMigrateAsync}

A failed bootstrap attempt is classified as a
[transient database failure](../../fundamentals/workers/transient-database-failures) (a deadlock, a dropped
connection, a timeout, a lock wait that ran out) or not:

- **Transient.** Logged at Warning with the step and SQLSTATE, then retried on a fresh connection after a delay of
  1 second, doubling to a 30 second cap (1, 2, 4, 8, 16, 30, 30, ...), with no limit on attempts. Preflight reports
  `the bootstrap closure met a transient database failure; retrying`, and
  `ISchemaInitializationObserver.OnBootstrapRetryScheduledAsync` is called with the attempt number, the failure and
  the delay.
- **Anything else.** Logged at Error and thrown as a
  [`SchemaBootstrapException`](../diagnostics/error-reference#schema-bootstrap-exception) naming the step that failed.
  Preflight reports `the bootstrap closure failed with an error that is not transient`, and the initialization attempt
  fails there, before any election or migration. In the default background mode the initializer's next attempt starts
  after `InitRetryDelay`; in blocking mode the host's start fails.
- **Cancellation** is never retried. A canceled statement reaches the bootstrap as SQLSTATE `57014`, which reads as
  transient, so cancellation is set apart before the failure is classified.

```text{title="The bootstrap's retry and failure lines" description="The Warning line a transient bootstrap failure logs before its retry, and the Error line a failure that is not transient logs before it fails Preflight" category="Operations" difficulty="BEGINNER" tags=["Migrations","Startup","Logging","Bootstrap"] tests=["SchemaBootstrapPhaseTests.ATransientFailure_IsRetriedOnceItsDelayHasPassed_ThenTheClosureLandsAsync","SchemaBootstrapPhaseTests.ANonTransientFailure_FailsStartupLoudly_NamingWhatFailedAsync"]}
warn: Schema bootstrap for orders met a transient database failure at <schema lock> (SQLSTATE 40P01, attempt 1); retrying in 1000 ms, and Preflight does not finish until it lands
fail: Schema bootstrap for orders failed at <closure record> with an error that is not transient, so it is not retried: this initialization attempt fails in Preflight, before any election or migration
```

The step names a bootstrap script, or one of the steps around the scripts in angle brackets:

| Step | What the bootstrap was doing |
|---|---|
| `<connect>` | Opening its connection |
| `<closure record>` | Reading or writing `wh_bootstrap_closure` |
| `<schema lock>` | Taking, or waiting for, the schema lock |
| `<search path>` | Pointing the transaction's search path at the target schema |
| a script name | Applying that bootstrap script |
| `<election probe>` | Asking the database whether an election is now possible |

**Why no limit on attempts, and no jitter.** Startup lasts until the host stops it, and the cap keeps a database that
stays unavailable asked at a bounded rate. Instances retrying together serialize on the schema lock anyway, so
spreading them out buys nothing.
{verified: SchemaBootstrapRetryTests.TheRetryDelay_DoublesFromOneSecond_ToAThirtySecondCapAsync}

**Why fail instead of carrying on.** Earlier releases logged a bootstrap failure at Warning and carried on, migrating
under the schema lock alone. A closure that could not be applied (a script the server rejects, a missing permission, a
database that does not exist) then surfaced only as an election that never happened, with nothing saying why. A
failure that is not transient fails the same way on every attempt, so the attempt stops in Preflight and names what
failed.
{verified: SchemaBootstrapPhaseTests.ANonTransientFailure_FailsStartupLoudly_NamingWhatFailedAsync, StartupPreflightHostTests.ABootstrapThatCannotBeApplied_FailsTheInitialization_NamingWhatFailedAsync}

The election that follows keeps its own rule: nothing in it is fatal, and every failure there ends with the instance
migrating under the schema lock alone (see [Which instance migrates](#which-instance-migrates)). The Dapper driver has
no bootstrap closure; it keeps its lock-only start.

### Database roles {#database-roles}
{verified: SchemaInitConnectionTests.FromConfiguration_ReadsTheInitSuffixOfTheContextsNameAsync, IndexStatisticsMaintenanceStepTests.WithAnInitConnection_AnalyzesThroughItAsync, ManagedSchemaReconcileStepTests.UnderADataOnlyApplicationRole_TheInitConnectionDoesTheSchemaWorkAsync, TableRewriteUnderDataOnlyRoleTests.UnderADataOnlyApplicationRole_TheInitConnectionDoesTheRewriteAsync, DataOnlyRoleE2ETests.UnderADataOnlyRole_WithTheOwnerAsInit_TheServiceStartsAndMaintainsItselfAsync}

The application can run with a role that reads and writes data and cannot change schema. Give the schema rights to a second role and put it behind the `-init` connection string (`ConnectionStrings:db-init`, or `<name>-init` for a named database). Everything that changes schema uses it:

- startup migrations and the perspective schema pass;
- the managed-object reconcile the maintenance worker runs between starts;
- the shadow-table swap of a [blue-green rebuild](../../fundamentals/perspectives/rebuild#blue-green);
- the `ANALYZE` of perspective tables whose new expression indexes have no statistics, which needs the table owner's rights;
- the opt-in table rewrite (`immediate` rewrite policy, off by default), whose `VACUUM FULL` also needs the table owner's rights.

A host initializes through its `-init` connection only the contexts it registers. Every context of a loaded assembly
registers its initialization callback process-wide, and before [#2833](https://github.com/whizbang-lib/whizbang/issues/2833)
the callback built a context from the `-init` string without asking, so a host with an `-init` connection migrated every
context of its assemblies into its own database. The callback now skips a context the host's container does not
register, before the `-init` connection is read, as the path without an `-init` string always did.
{verified: InitConnectionContextScopeTests.AHostWithAnInitConnection_InitializesOnlyTheContextsItRegistersAsync, EFCoreServiceRegistrationGeneratorTests.Generator_InitializationCallback_SkipsAContextTheHostDoesNotRegister_BeforeTheInitConnectionAsync}

Without an `-init` string, all of it runs on the application's connection, which then needs the same rights. Postgres does not refuse a `VACUUM FULL` from a role that does not own the table: it skips the table with a warning. The rewrite step measures the table again afterwards, so a skipped rewrite is reported as ineffective and stays queued for the next start.

```sql{
title: "Two roles: one owns the schema, one uses it"
description: "The init role creates and owns every object; the application role gets data rights on them, including objects created later."
category: "Operations"
difficulty: "INTERMEDIATE"
tags: ["postgres", "security", "roles", "migrations"]
}
-- The role behind ConnectionStrings:db-init: owns the schema and everything in it.
CREATE ROLE orders_owner LOGIN PASSWORD '...';
CREATE SCHEMA orders AUTHORIZATION orders_owner;

-- The role behind ConnectionStrings:db: data only.
CREATE ROLE orders_app LOGIN PASSWORD '...';
GRANT USAGE ON SCHEMA orders TO orders_app;

-- Objects the owner creates from now on, at every start and in every rebuild.
ALTER DEFAULT PRIVILEGES FOR ROLE orders_owner IN SCHEMA orders
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO orders_app;
ALTER DEFAULT PRIVILEGES FOR ROLE orders_owner IN SCHEMA orders
  GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO orders_app;
ALTER DEFAULT PRIVILEGES FOR ROLE orders_owner IN SCHEMA orders
  GRANT EXECUTE ON FUNCTIONS TO orders_app;
```

Run the default-privilege statements before the first start, so every object the owner creates carries the grants. A database that already has objects also needs the same three `GRANT ... ON ALL ... IN SCHEMA orders` statements once.

### Which instance migrates {#which-instance-migrates}

The migrator is a duty, and like every duty it is held by [role assignment](../startup/capabilities-and-duties#role-assignment-the-default). Its vote is part of the bootstrap closure (migration `184_RoleAssignmentResilience.sql` is a bootstrap region), so the assignment table and its functions exist before the first migration runs. Every instance applies the [bootstrap closure](#bootstrap-waits-for-the-lock) and then joins the registry, both in Preflight, and votes in Elect; the winner migrates and releases the duty when it returns, however it returns.

**Both drivers elect it** ([#2561](https://github.com/whizbang-lib/whizbang/issues/2561)). The election is shared runtime code, `MigratorElection`, which the EF Core driver's generated initializer and the Dapper driver's schema runner both call, so on either driver one instance migrates and the others wait for it and then serve, taking no schema lock and running no pass of their own. A waiter whose migrator dies mid-migration votes for the duty and finishes the work. See [Dapper coordination](../../data/dapper-integration#one-migrator).
{verified: DapperMigratorElectionTests.TwoInstancesStarting_OneMigrates_TheOtherWaitsForIt_ThenServesAsync, DapperMigratorElectionTests.AMigratorThatDiesMidMigration_HandsTheWorkToTheWaiterAsync, DapperSchemaStartupTests.HostStart_RegistersVotesAndIsElectedMigrator_BeforeItMigratesAsync, SchemaMigratorDeferralGenerationTests.AWaiterWatchesTheMigratorAsync}

**No election on a current schema.** The election runs only when the [Assess verdict](../startup/rolling-upgrades#assess) leaves something to migrate. When the verdict is [`Current`](../startup/rolling-upgrades#current), nothing is pending and every stored-form conversion has settled, so the instance applies no bootstrap closure, joins the registry as Preflight's last step (`the schema is current; registering this instance`), and skips Elect and Migrate (`Stage 2 of 7: Elect - skipped: the schema is current; no migrator is needed`). It takes neither the migrator duty nor the schema lock, so a restart or a scale-out never waits behind another instance's migration. A [stood-down](../startup/rolling-upgrades#standing-down) instance does not vote either: it applies nothing and stays in Preflight. **Why skip it rather than hold a quick one.** A vote is a write to the role tables and a wait on whoever holds the duty; with nothing to migrate there is no outcome worth waiting for. The check that found the schema current is made without a lock: the hash checks of the pass's own fast path, plus the stored-form settlement that the rewrite would otherwise take the schema lock to discover.
{verified: StartupParityTests.ARestartOnACurrentSchema_TakesNoSchemaLock_AndSkipsElectAndMigrateAsync, SchemaInitializationStagesTests.OnACurrentSchema_ElectAndMigrateAreSkipped_AfterRegisteringAsync, AssessBindingSourceGuardTests.TheGeneratedPass_ReadsTheVerdict_BeforeItAppliesAnythingAsync}

Registering is Preflight's last step, logged as `Stage 1 of 7: Preflight - the bootstrap closure is in place; registering this instance`, and Elect only votes (`Stage 2 of 7: Elect - voting for the migrator duty`). **Why register before Elect, and after the bootstrap.** The row is written once the instance and role tables it lives in are ready, and the capability function refuses an instance it cannot find, a refusal that would say nothing about contention. Earlier releases entered Elect and then registered as part of the election, so registration belonged to no stage. A registration that fails is logged, and the instance migrates under the schema lock alone without voting. See [what a restart records](../startup/startup-status#what-a-fresh-database-and-a-restart-record).
{verified: StartupPreflightHostTests.TheInstanceRow_IsRegisteredAtTheEndOfPreflight_BeforeElectAsync, MigratorDutyStagingTests.Register_RunsTheRegistration_AndAnswersThatTheInstanceJoinedAsync, MigratorDutyStagingTests.Register_ThatFails_IsSaidAndAnsweredAsNotJoinedAsync, MigratorDutyStagingTests.Elect_AfterRegistering_AsksTheElectorOnce_AndHandsOverTheGrantAsync}

An instance that lost the vote waits for the result instead of queuing behind the schema lock. It watches the migrator itself (`MigratorWatch`): the migrator's assignment row, plus any holding of the duty recorded outside the table by a migrator on an older release that held it by its own session lock, counted only while [the one liveness rule](../../fundamentals/workers/instance-liveness#liveness-rule) calls that instance live. No lock is read: the watch never uses the lock probe, so a waiter sees an older migrator through the record it writes, and a dead one's record does not hold the waiter up. The migrator's lease is 30 seconds by default (`RoleAssignmentOptions.RoleLeases`), and it marks the backend running its DDL as a backstop. If the migrator dies, its assignment lapses and a waiter goes on to do the schema work itself, still under the schema lock, which keeps DDL to one instance at a time whatever the duty says.
{verified: MigratorWatchTests.AMigratorHoldingTheRole_IsMigrating_UntilItReleasesItAsync, MigratorWatchTests.AMigratorOnAnOlderRelease_IsSeenByItsRecordedHolding_WhileTheRuleCallsItLiveAsync, MigratorWatchTests.NothingHeld_IsNotMigratingAsync, CoordinationSourceGuardTests.NoDuty_IsHeldByAnAdvisoryLockAnywhereAsync, SchemaMigratorDeferralGenerationTests.AWaiterWatchesTheMigratorAsync, SchemaMigratorDeferralGenerationTests.TheMigratorRenewsItsRole_AndMarksTheBackendRunningTheMigrationAsync}

#### Each build checks the perspective registry {#registry-check}
{verified: PerspectiveRegistryRestartTests.ACleanHashRestart_AgainstAMatchingRegistry_TouchesNothingAsync, PerspectiveRegistryRestartTests.ACleanHashRestart_AgainstARegistryNoHashCovers_ReconcilesItAsync, DapperMigratorElectionTests.ACurrentStart_AgainstAMatchingRegistry_TouchesNothingAsync, DapperMigratorElectionTests.ACurrentStart_AgainstARegistryNoHashCovers_ReconcilesItAsync, DapperMigratorElectionTests.AWaiterBehindASameBuildMigrator_DoesNoRegistryReconcileAsync, DapperMigratorElectionTests.AWaiterBehindAMigratorWithAnotherRegistry_ReconcilesItAsync, DapperMigratorElectionTests.AWaiterThatWaitsForAnothersReconcile_ChecksAgainUnderTheLock_AndDoesNothingAsync, DapperMigratorElectionTests.ARegistryThatCannotBeReconciled_IsNotFatalAsync, DapperMigratorElectionTests.AWaitersConverge_AgainstARegistryNoHashCovers_ReconcilesItAsync, DapperMigratorElectionTests.AStartHoldingTheApplication_LeavesTheRegistryAsItIsAsync}

No content hash covers the stored perspective registry, so a start that skips the pass (a hash-clean restart, a schema
Assess found current, a waiter whose migrator may have been another build, a restored database) would otherwise keep
whatever registry it found. So on either driver the **first start of each build** checks the stored registry against
what its build declares (`PerspectiveRegistryCurrency`), and reconciles it **only when it differs**:

- **Once per schema per build** ([#2596](https://github.com/whizbang-lib/whizbang/issues/2596)). The check is
  [heavy startup work](../startup/startup-pipeline#heavy-startup-work) declared `PerSchemaPerBuild`: the first start of
  a build runs it and records it done, and the other starts of that build skip it. Another build, a rollback included,
  runs it again, and so does any start whose own schema pass applied something. A check that failed is not recorded
  done, so the next start runs it. Earlier releases ran it on every start.

- **The check takes no lock.** It reads exactly what `reconcile_perspective_registry` writes for each entry (the table
  name, the schema JSON, the schema hash, and the perspectives that fold the model), so a registry it reads as current
  is one the reconcile would only stamp again. A Dapper start on a current schema no longer rewrites a registry that
  already matches.
- **A difference is reconciled under the schema lock**, in one transaction, after checking again once the lock is
  held, so a waiter that waited for another waiter's reconcile finds nothing to do.
- **It is never fatal.** A registry that cannot be read or reconciled is logged at Warning, and the next start tries
  again.
- **A held application schema is left as it is.** A start that [stands the application down](../startup/rolling-upgrades#two-verdicts)
  does not touch its registry.
- **Whatever the connection registration** ([#2578](https://github.com/whizbang-lib/whizbang/issues/2578)). The check
  runs on every start on either driver, however the host registered its connection. An EF Core context configured over
  a connection of its own (`UseNpgsql(connection)`) leaves the initializer no way to open a second connection, so the
  check runs on the context's own connection: opened only if it is closed, and closed again afterwards; a connection
  the host opened is left open, and it is never disposed. Earlier releases skipped the check for such a host, so its
  registry was reconciled only inside the schema pass, and a start that skipped the pass kept whatever registry it
  found.
  {verified: PerspectiveRegistryRestartTests.ACleanHashRestart_WithNoSeparateConnection_ReconcilesARegistryNoHashCoversAsync, PerspectiveRegistryRestartTests.ACleanHashRestart_OnAConnectionTheHostOpened_ReconcilesTheRegistry_AndLeavesItOpenAsync, PerspectiveRegistryRestartTests.ACleanHashRestart_WithNoSeparateConnection_AgainstAMatchingRegistry_TouchesNothingAsync, DapperMigratorElectionTests.ABorrowedConnection_WhoseRegistryCannotBeReconciled_IsNotFatal_AndIsClosedAgainAsync, SchemaMigratorDeferralGenerationTests.TheRegistryCheck_RunsWithOrWithoutASeparateConnectionAsync}

#### The migrator keeps its role through every phase {#migrator-keepalive}

The migrator's phases between Elect and the end of Migrate (the declared-key spelling scan, a wait for the schema
lock, the stored-form rewrite, the index rebuild, the settle scan, a long migration step) can each run longer than the
lease. Earlier releases renewed the grant only between phases, so a long one let the lease lapse; the renewal then
refused the lapsed lease even when nobody had taken it, the migrator said it lost the role, and a waiting instance
concluded the migrator was gone and did the same work (seen with one replica losing its own role, and with two both
running the phases).

Now schema initialization holds the grant in a `MigratorDuty` from the election until it returns, and holding it starts
a `DutyGrantKeepalive`. The keepalive verifies the grant at half its role's renew interval (`IDutyGrant.RenewInterval`;
a role-assignment grant reports `RoleAssignmentOptions.RenewInterval`, 5 seconds by default). A grant throttles its own
renewals to one per interval, so the database sees one renewal per interval through every phase, and never more than
one and a half intervals pass between two renewals, which every lease outlasts. The keepalive stops, and waits for a
verify in flight, before the grant is released, so a released role is never renewed. A verify that answers false or
throws is reported and asked again on the next tick.

**Why a timer here, when a holder otherwise renews from its own work loop.** A work loop renews only when it makes
progress, which is how a stuck holder loses its role. The migrator's startup phases have no loop to renew from, and the
keepalive lives exactly as long as schema initialization, and renews only while the work reports progress, so a
stuck startup loses the role to another instance ([a stuck migrator loses its role](#a-stuck-migrator-loses-its-role))
and a wedged one still ends: its host's start fails or times out and the process exits (see
[Duty role assignment](../../../proposals/duty-role-assignment)).

| Behavior | Why | Verified by |
|---|---|---|
| A migrator holding a phase longer than its lease still holds the role; the same phase with nothing renewing loses it. | The control proves the test can fail: without the keepalive the lease lapses. | {verified: MigratorDutyLeaseTests.AMigrator_HoldingAPhaseLongerThanItsLease_StillHoldsTheRoleAsync, MigratorDutyLeaseTests.Control_TheSamePhaseWithNothingRenewing_LosesTheRoleAsync, MigratorDutyLeaseTests.ARoleAssignmentGrant_ReportsItsRoleRenewIntervalAsync} |
| Every phase from Elect to the end of Migrate runs under the keepalive, and nothing renews after it. | A phase added later outside the keepalive would bring the lapse back; the test fails if one does. | {verified: MigratorKeepaliveStartupTests.EveryPhaseFromElectToTheEndOfMigrate_RunsUnderTheKeepalive_AndNothingRenewsAfterAsync} |
| The keepalive verifies at half the renew interval while it runs, coalesces ticks while a verify is slow, and stops before the grant is released. | One renewal per interval reaches the database however slow it is, and a released role is never renewed behind its new holder. | {verified: DutyGrantKeepaliveTests.Start_OverALeasedGrant_VerifiesItAtHalfItsRenewInterval_ForAsLongAsItRunsAsync, DutyGrantKeepaliveTests.TicksWhileTheLastVerifyStillRuns_AreCoalescedIntoOneVerifyAfterItAsync, DutyGrantKeepaliveTests.Dispose_StopsTheTicks_SoNothingRenewsTheGrantAfterItAsync, DutyGrantKeepaliveTests.Dispose_WaitsForTheVerifyInFlight_BeforeItReturnsAsync, DutyGrantKeepaliveTests.ATickThatArrivesAfterTheStop_VerifiesNothingAsync} |
| A verify that answers false or throws does not stop the keepalive; it is reported and asked again. | The grant itself says whether it lost the role or could not reach the database for a moment; the keepalive must not give up a role the database still grants. | {verified: DutyGrantKeepaliveTests.AVerifyThatAnswersFalse_DoesNotStopTheKeepaliveAsync, DutyGrantKeepaliveTests.AVerifyThatThrows_IsReported_AndTheNextTickAsksAgainAsync, DutyGrantKeepaliveTests.AVerifyCanceledByAnythingButTheDispose_IsReportedAsync, DutyGrantKeepaliveTests.AVerifyCanceledByTheDispose_IsNotReportedAsync} |
| A grant without a lease, or no grant (a waiter), keeps nothing alive; a new election releases the old grant and keeps only the new one alive. | There is nothing to renew, and two grants kept alive would hold a role twice. | {verified: DutyGrantKeepaliveTests.Start_OverAGrantWithoutALease_KeepsNothingAliveAsync, DutyGrantKeepaliveTests.Start_WithNoGrant_KeepsNothingAliveAsync, MigratorDutyTests.AGrantWithNoLease_IsHeld_ButNeedsNoKeepaliveAsync, MigratorDutyTests.AWaiter_HoldsNoGrant_AndNothingIsKeptAliveAsync, MigratorDutyTests.HoldingANewElection_ReleasesTheOldGrant_AndKeepsOnlyTheNewOneAliveAsync, MigratorDutyTests.AHeldGrant_IsRenewedOnItsRoleInterval_UntilTheDutyIsDisposedAsync, MigratorDutyTests.Release_GivesTheGrantBack_AndTheDutyReadsUnstagedAsync} |

#### A stuck migrator loses its role {#a-stuck-migrator-loses-its-role}

A keepalive that renews on a timer keeps the role for as long as startup runs, so a migrator that is alive but stuck
(a hung statement, a deadlocked phase) used to keep it indefinitely, and no other instance could take the schema work
over. The keepalive now renews **only while the schema work reports progress**:

- every committed schema step, and the announcement of the pre-lock phases;
- every batch or row group a long phase counts (the progress lines of [long startup work](#progress-of-long-startup-work));
- every table the temporal rewrite reaches, every index the stored-form index rebuild reaches, and every change a
  [rollback](../startup/rolling-upgrades#rolling-back) reverses.

Once nothing has been reported for longer than the **stall limit**, the keepalive stops renewing for good and logs
one Warning: `The migrator role's holder reported no progress for longer than <limit>; its keepalive stops renewing,
so the lease lapses and another instance can take the role over`. The lease then lapses, and a waiting instance takes
the role through the normal vote ([pre-lock phases](#pre-lock-phases)). Progress reported after that does not take
the role back: the lease may already belong to another instance.

**The limit** is `Whizbang:Database:RoleAssignment:MigratorStallLimit` when it is set (a `TimeSpan`, for example
`00:20:00`). Left at its default, zero, it is the schema command budget (the `db-init`
[command timeout](../configuration/configuration-reference#command-timeouts), 600 seconds unless set) plus the
migrator's progress window (`ProgressWindow`, never shorter than the migrator's lease: 2 minutes by default; a
window turned off adds nothing), so 12 minutes by default. **Why that default:** one schema statement may legitimately run for the whole command budget
before it fails, and reports nothing while it runs; a limit shorter than the budget would take the role from a
migrator doing exactly what it was allowed to. A negative value is refused at startup.

Progress reaches the duty without any phase knowing who holds it: the schema initializer routes the progress its
start reports to the migrator duty it holds (`StartupProgress.ReportTo`), and every reporting point calls
`StartupProgress.Note()`. A phase added later reports through the same calls it already uses for its log lines. The
limit applies on both drivers, since both elect the migrator; on the Dapper driver each committed migration file is
the progress the pass reports ([Dapper coordination](../../data/dapper-integration.md#one-migrator)).

| Behavior | Why | Verified by |
|---|---|---|
| A holder that reports no progress past the limit stops being renewed and says so once; one that keeps reporting is renewed for as long as it does. | A stuck migrator must hand the work over, and a busy one must keep it. | {verified: DutyGrantKeepaliveTests.AHolderThatReportsNoProgress_StopsBeingRenewed_PastTheStallLimit_AndSaysSoOnceAsync, DutyGrantKeepaliveTests.AHolderThatReportsProgress_IsRenewedPastTheStallLimit_ForAsLongAsItDoesAsync, MigratorStallLimitTests.AHeldGrant_StopsBeingRenewed_WhenTheWorkReportsNothingPastTheLimitAsync, MigratorStallLimitTests.ProgressTheWorkReports_ReachesTheDutyThisStartHolds_AndKeepsItRenewedAsync} |
| Progress after the stall does not take the role back, and a verify owed when the stall arrives is not run. | The lease may already be another instance's; renewing it would put two migrators to work. | {verified: DutyGrantKeepaliveTests.ProgressAfterTheStall_DoesNotTakeTheRoleBackAsync, DutyGrantKeepaliveTests.AVerifyOwedWhenTheStallArrives_IsNotRunAsync} |
| The default limit is the schema command budget plus the migrator's progress window; a configured one is used as it is; a negative one is refused. | One statement may run for the whole budget before it fails. | {verified: MigratorStallLimitTests.TheStallLimit_IsTheSchemaCommandBudgetPlusTheMigratorsProgressWindow_ByDefaultAsync, MigratorStallLimitTests.TheStallLimit_WithNoOptions_UsesTheDefaultOptionsAsync, MigratorStallLimitTests.AConfiguredStallLimit_IsUsedAsItIsAsync, MigratorStallLimitTests.MigratorStallLimit_DefaultsToZero_AndANegativeOneIsRefusedAsync, DutyGrantKeepaliveTests.AStallLimitThatIsNotPositive_IsRefusedAsync} |
| Every reporting point reaches the duty through one route, restored when the start ends. | No phase has to know about the keepalive, so a new phase cannot forget to report to it ([gravity](../../../contributors/gravity.md)). | {verified: MigratorStallLimitTests.ProgressFromEveryReportingPoint_IsNotedAsync, MigratorStallLimitTests.ReportTo_RoutesProgressUntilItIsDisposed_ThenToWhatWasThereBeforeAsync, MigratorStallLimitTests.ReportTo_WithNoSink_IsRefusedAsync} |

#### The phases before the schema lock run only on the role holder {#pre-lock-phases}

The phases before the schema lock (the declared-key scan, the stored-form rewrites, the index rebuild and the settle
scan) take no schema lock for most of what they do, so the role is the only thing that keeps two instances from
scanning and rewriting the same tables and from building and dropping the same indexes concurrently. They now run only
on the instance holding the migrator role (`MigratorPreLockPhase`):

- **The role holder** waits for the schema lock (a sibling's bootstrap or DDL), then does the work. It verifies its
  grant first; a migrator that finds it no longer holds the role gives it up and votes again rather than working
  without it.
- **A waiter** watches its migrator. When the migrator finished, it does nothing. When the migrator is gone with the
  schema still behind, it **votes for the role** and does the work only once it holds it; losing that vote makes it a
  waiter for the winner. Repeated lost votes are paced (250 ms doubling to 5 seconds), so a waiter never spins.
- **An instance that could not be staged at all** (no election was possible) still does the work, as every instance did
  before an election existed: the schema lock that follows still excludes.

The phases are announced to registered observers through
[`ISchemaInitializationObserver.OnPreLockPhasesStartingAsync`](../../data/turnkey-initialization#pre-lock-phases-starting),
not as a stage, since they also run on a restart against tables they find settled.

| Behavior | Why | Verified by |
|---|---|---|
| With two replicas, only an instance holding the role runs the pre-lock phases. | Both replicas used to run them, scanning and rewriting the same tables concurrently. | {verified: MigratorKeepaliveStartupTests.TwoReplicas_OnlyAnInstanceHoldingTheRoleRunsThePreLockPhasesAsync, MigratorPreLockPhaseTests.TheRoleHolder_WaitsForTheSchemaLock_ThenDoesTheWork_WithoutVotingAgainAsync} |
| A waiter whose migrator is gone votes, and works only once it holds the role; one that loses waits for the winner; lost votes are paced. | Taking over without the role was the double work this fixes; a waiter that never stops voting would hammer the role table. | {verified: MigratorKeepaliveStartupTests.AWaiterWhoseMigratorIsGone_RunsThePreLockPhasesOnlyAfterAVoteGrantsItTheRoleAsync, MigratorPreLockPhaseTests.AWaiter_WhoseMigratorIsGone_VotesForTheRole_AndWorksOnlyOnceItHoldsItAsync, MigratorPreLockPhaseTests.AWaiter_ThatLosesTheVote_WaitsForTheWinner_AndNeverDoesTheWorkAsync, MigratorPreLockPhaseTests.RepeatedLostVotes_ArePaced_SoAWaiterNeverSpinsAsync, MigratorPreLockPhaseTests.AWaiter_WhoseMigratorFinished_DoesNothingAsync} |
| A migrator that no longer holds the role votes again before working; a waiter that cannot watch its migrator votes rather than working without the role. | Work under a role the instance does not hold is exactly what the role exists to prevent. | {verified: MigratorPreLockPhaseTests.AMigratorThatNoLongerHoldsTheRole_GivesItUp_AndVotesAgainBeforeWorkingAsync, MigratorPreLockPhaseTests.AWaiter_ThatCannotWatchItsMigrator_VotesRatherThanWorkingWithoutTheRoleAsync} |
| An unstaged instance, or a vote that cannot be held, falls back to the schema lock alone and does the work. | A database where no election is possible must still migrate; the lock still keeps DDL to one instance. | {verified: MigratorPreLockPhaseTests.AnUnstagedInstance_DoesTheWork_AsEveryInstanceDidBeforeAnElectionExistedAsync, MigratorPreLockPhaseTests.AVoteThatCannotBeHeld_FallsBackToTheLockAlone_AndDoesTheWorkAsync, MigratorPreLockPhaseTests.TheRoleHolder_ThatCannotWatchTheSchemaLock_StillDoesTheWorkAsync, MigratorPreLockPhaseTests.Cancellation_DuringAWait_IsNotTreatedAsAnEndedWaitAsync} |

#### Waiting between another instance's steps is not a takeover {#free-between-steps}

The pass runs [one transaction per step](#one-transaction-per-step), so the schema lock is free for a moment between
two steps of another instance's pass. Earlier releases read that moment as the migrator being gone, and logged
`the migrator is gone, taking the work over` at Warning and `another instance is migrating` at Information for every
step. The step-level wait now has its own outcome, `SchemaDeferralOutcome.FreeBetweenSteps`
(`SchemaMigrationDeferral.WaitBetweenStepsAsync`), said at Debug. The migration-level wait still names a migrator that
really is gone.
{verified: SchemaMigrationDeferralTests.WaitBetweenSteps_ALockHeldThenFree_EndsFreeBetweenSteps_SaidOnlyAtDebugAsync, SchemaMigrationDeferralTests.WaitBetweenSteps_ACurrentSchema_IsAnotherInstanceFinishingAsync, SchemaMigrationDeferralTests.WaitBetweenSteps_AFailedLockProbe_ContendsForTheNextStepAsync, SchemaMigrationDeferralTests.Defer_TheMigrationLevelWait_StillNamesAMigratorThatIsGoneAsync, MigrationStepTransactionTests.AStepWaitingOutAnotherInstancesStep_IsNotReportedAsATakeoverAsync}

### Table rewrites run post-ready, under the maintainer duty

A migration cannot `VACUUM FULL` (both are forbidden inside its transaction), so a migration that leaves a table owing a rewrite — a `DROP COLUMN`, whose bytes Postgres keeps in every pre-existing row — **records** the request via `wh_request_table_rewrite`. The runtime bloat detector records through the same function when churn bloats a table past threshold.

The recorded rewrites are performed by the startup pipeline's **`Rewrite` step**: post-ready (`Blocking = false`, because deliberately unbounded work never gates readiness), fleet-exclusive under the `maintainer` duty (one instance rewrites; non-holders skip, because nobody blocks on a `VACUUM FULL`). A request ends once the rewrite ran and the table was measured again. A rewrite that brought no gain ends it too, and its [post-rewrite floor](./storage-maintenance#post-rewrite-floor) holds the table back until it regrows. A rewrite that failed, did not run, or [was held back by an older transaction](./storage-maintenance#rewrite-held-by-an-older-transaction) stays queued for the next boot.

The step does not rewrite a table itself. It resolves `Whizbang:Workers:Maintenance:TableRewriteStrategy` (default `Auto`) against `AllowTableRewrite` (see [Storage maintenance: table rewrite strategy](./storage-maintenance#table-rewrite-strategy)), hands each owed table to the `ITableRewriter` of the strategy that resolves, and the rewriter returns the table's bloat ratio measured afterwards. The step runs one rewriter, `VacuumFull` (`VacuumFullTableRewriter`): a `VACUUM FULL` followed by `ANALYZE`, under an ACCESS EXCLUSIVE lock for the table's duration. It runs only when `MaintenanceWorkerOptions.AllowTableRewrite` is true, because the framework cannot know how large a consumer's table is, and taking that lock unattended must be opted into. `Auto` leaves the tables to the maintenance cycle's [online rewrite](./storage-maintenance#online-rewrite) when pg_squeeze, or pg_repack with its client in process, is Ready on that start, and takes none with `VACUUM FULL`; with neither, it resolves to `VACUUM FULL` when permitted and otherwise only detects and reports. Where a capability registry is registered (both Postgres drivers register one), the step runs after the `Capabilities` step, so it knows which tool is Ready. Before it reads the candidates, every start writes the detector's settings (`table_rewrite_bloat_threshold`, `table_rewrite_min_rows`, `table_rewrite_regrowth_factor`) to `wh_settings` from configuration ([rewrite thresholds](./storage-maintenance#rewrite-thresholds)).

| The step finds | It reports |
|---|---|
| a strategy that rewrites nothing (`Auto` or `VacuumFull` without `AllowTableRewrite`, or `None`) | Skipped, with the resolution: for example `Auto detects and reports only: VACUUM FULL is not permitted (Whizbang:Workers:Maintenance:AllowTableRewrite = false)` |
| `Auto` with an online tool Ready | Skipped: for example `Auto: online rewrite through pg_squeeze, which is Ready here`, and the maintenance cycle rewrites the tables |
| `PgSqueeze` | Skipped: `PgSqueeze: online rewrite through pg_squeeze; the maintenance cycle performs it, largest bloat first, up to Whizbang:Workers:Maintenance:OnlineRewriteMaxBytesPerCycle bytes per cycle` (see [Storage maintenance: online rewrite](./storage-maintenance#online-rewrite)) |
| a strategy with no registered rewriter | Skipped, with the resolution and `; no table rewriter is registered for it, so requested tables stay queued` |
| a rewriter that cannot run | Skipped, with the rewriter's reason |
| no table owing a rewrite | Skipped: `no rewrites owed` |
| tables rewritten | Completed: `rewrote N table(s)`, plus how many were ineffective and left queued |

{verified: TableRewriteStartupStepTests.ResolvesTheRewriterByStrategyNameAsync, TableRewriteStartupStepTests.PgSqueeze_IsLeftToTheMaintenanceCycle_NotRunAtBootAsync, TableRewriteStartupStepTests.AStrategyWithNoRegisteredRewriter_SaysSo_AndLeavesTheQueueAsync, TableRewriteStartupStepTests.WithoutOperatorPermission_SkipsWithTheStatedReasonAsync, TableRewriteStartupStepTests.WithPermission_RewritesAndClearsOnlyConfirmedRequestsAsync, TableRewriteStartupStepTests.RewriteWithoutGain_EndsTheRequest_AndRecordsTheRatioItReachedAsync, TableRewriteStartupStepTests.Auto_WithPgSqueezeUsable_NamesTheOptIn_AndStartsNoOnlineRewriteAsync, TableRewriteStartupStepTests.Auto_WithPgSqueezeReady_LeavesTheTablesToTheCycle_AndTakesNoneWithVacuumFullAsync, TableRewriteStartupStepTests.EveryStart_PublishesTheEffectiveSettings_BeforeReadingTheCandidatesAsync, VacuumFullTableRewriterTests.AddWhizbangWorkers_TheRewriteStepRunsTheVacuumFullStrategyAsync}

The runtime maintenance cycle **never executes a blocking rewrite**: an ACCESS EXCLUSIVE lock mid-traffic was always the wrong window. It detects, reports the bloat gauge, and records; with `PgSqueeze`, `PgRepack` in process, `Online`, or `Auto` where an online tool is Ready, it also rewrites queued tables [online](./storage-maintenance#online-rewrite), within a per-cycle byte budget.

{verified: TableRewritePolicyRetiredTests.TheUnreadPolicyKey_IsGoneAfterMigrationAsync, TableRewritePolicyRetiredTests.TheSettingsTheDetectorReads_StayAsync}

`TableRewriteStrategy` and `AllowTableRewrite` are the only switches. Migration 089 also seeded a `table_rewrite_policy` row in `wh_settings`
(`off` or `immediate`) that nothing ever read, so changing it did nothing. Migration 235 deletes the row; behavior is
the same whatever it held. The detector's own settings stay: `table_rewrite_bloat_threshold` (the ratio at or above which a
table is offered), `table_rewrite_min_rows` (tables smaller than this are ignored), `table_rewrite_regrowth_factor`
(the [post-rewrite floor](./storage-maintenance#post-rewrite-floor)) and `pending_table_rewrites` (the queued
requests). The first three are written from configuration on every start ([rewrite thresholds](./storage-maintenance#rewrite-thresholds)).

## A redefinition copies the last word {#a-redefinition-copies-the-last-word}
{verified: RedefinedFunctionsCarryEveryBranchTests.EveryFunctionRedefinedMoreThanOnce_FinalDefinitionCarriesEveryRedefinitionsChangeAsync, RedefinedFunctionsCarryEveryBranchTests.TwoBranchesCopyingTheSameDefinition_TheLaterDropsTheEarliersChange_IsReportedAsync, RedefinedFunctionsCarryEveryBranchTests.AChangeToALineTheOtherBranchAlsoRewrote_IsReportedByTheTokensItGainedAsync, RedefinedFunctionsCarryEveryBranchTests.AMergedRedefinitionCarryingBothChanges_LosesNothingAsync, RedefinedFunctionsCarryEveryBranchTests.AChangeUndoneByADescendant_IsDeliberate_AndNotReportedAsync, RedefinedFunctionsCarryEveryBranchTests.ARemovalTheFinalDefinitionStillHas_IsReportedAsync, RedefinedFunctionsCarryEveryBranchTests.CommentsWhitespaceAndDynamicTemplates_AreNotChangesAsync, RedefinedFunctionsCarryEveryBranchTests.WithinOneFile_TheLastDefinitionCountsAsync}

A migration that changes a SQL function replaces it whole, and migrations apply in number order. When two changes made
in parallel each copy the function from the same earlier definition, the higher-numbered copy wins and the other
change is gone, with no error anywhere. This happened: two later redefinitions of the outbox and inbox emit chains had
been copied from definitions older than the one that made each queued perspective row carry its event's stream
version, and dropped that change.

So from migration 905 on, a redefinition copies the function's current last word, and a test enforces it. For every
function redefined more than once, it finds the definition each one was copied from (the earlier definition it is most
similar to) and requires the final definition to carry every change made off its own line of descent: an added line,
the tokens a rewritten line gained, a removed line. A change undone on the final definition's own line of descent is
deliberate and passes, as does a line-for-line revert.

```mermaid{caption="Two redefinitions copied from the same parent: the higher number applies last, so the final definition must carry the other branch's change too, or the guard fails." tests=["RedefinedFunctionsCarryEveryBranchTests.TwoBranchesCopyingTheSameDefinition_TheLaterDropsTheEarliersChange_IsReportedAsync", "RedefinedFunctionsCarryEveryBranchTests.AMergedRedefinitionCarryingBothChanges_LosesNothingAsync"]}
flowchart LR
  P[Parent definition] --> A[Redefinition A<br/>adds change a]
  P --> B[Redefinition B<br/>adds change b,<br/>higher number]
  A -.change a.-> F{final definition<br/>carries a and b?}
  B --> F
  F -- no --> X[guard fails, naming<br/>the lost change]
  F -- yes --> OK[passes]
```

| Choice | Reason |
|---|---|
| Parent by similarity, not by number | Two changes made in parallel both copy the same earlier definition; the numbers say which applies last, not what each was copied from. |
| Applies from 905 | Earlier history holds deliberate rewrites from older definitions; the rule is for every redefinition from now on. |
| Tokens, not lines, for a rewritten line | A merge that combines two changes to one line matches neither copy's line, but carries both changes' tokens. |
| Comments, whitespace and dynamic SQL templates are not changes | They change no behavior, and a template's text is data the function formats, not its own code. |

## Indexes built after the migrations {#indexes-built-after-the-migrations}

{verified: ConcurrentIndexBuildTests.NoMigration_BuildsTheBackfillIndex_InsideItsTransactionAsync, ConcurrentIndexBuildTests.AfterTheMigrations_TheIndexIsNotThereYet_AndTheMaintenanceStepBuildsItAsync, ConcurrentIndexBuildTests.Ensure_BuildsOnce_ThenFindsItValidAsync, ConcurrentIndexBuildTests.ThePostgresDriver_RegistersTheStepAsync}

A migration runs in [one transaction per step](#one-transaction-per-step), and `CREATE INDEX` inside a transaction
holds a lock that blocks every write to the table until the build commits. On a large, write-heavy table such as
`wh_event_store` that is minutes of stalled appends during an upgrade. `CREATE INDEX CONCURRENTLY` lets writes go on,
but it cannot run inside a transaction at all. So a framework index on such a table is never created by a migration.
It is declared in `ConcurrentIndexBuild.FrameworkIndexes` and built after the migrations by the `framework-index-build`
[maintenance step](../../fundamentals/workers/maintenance-steps#framework-index-build), which the EF Core Postgres
driver registers. Among them:

| Index | Table | What reads it |
| --- | --- | --- |
| `idx_event_store_type_commit_sequence` | `wh_event_store` | The [paced subscription backfill](../../resilience/stream-integrity#paced-backfill-index), reading one type's history in commit order |
| `idx_integrity_ledger_answer_pending` | `wh_integrity_ledger` | The paced repair drain's count of the [repair answers it is waiting for](../../resilience/stream-integrity#outstanding-repair-answers-are-capped), on every tick it has tokens to spend |
| `idx_inbox_state_held_lanes_covering` | `wh_inbox_state` | `claim_work`'s re-offer of the inbox rows an instance holds (see [below](#the-inbox-held-lanes-index-covers-the-walk)); replaces `idx_inbox_state_held_lanes` |
| `idx_inbox_state_lease_order` | `wh_inbox_state` | `claim_work`'s reads of the inbox leases that ran out: the [owner's renewal](../../fundamentals/work-coordinator/claim-loop#an-owner-renews-the-leases-it-let-run-out), acquisition's expired lanes and the expired guard (see [below](#the-inbox-lease-order-index)); replaces `idx_inbox_state_expired` |
| `idx_perspective_stream_order` | `wh_perspective_events` | The perspective claim's walk of a stream's pending work in its version order, `(stream_id, version, event_id)` ([the perspective walk](../../fundamentals/work-coordinator/claim-loop#perspective-walk-by-version), #2800); replaces `idx_perspective_stream_pending` |
| `idx_perspective_stream_probe` | `wh_perspective_events` | The claim's ordering probe, reading one perspective's earlier work on a stream as one range, `(stream_id, perspective_name, version, event_id)`; replaces `idx_perspective_event_order`, which duplicated the unique key `uq_perspective_event` |
| `idx_perspective_event_urgency_versioned` | `wh_perspective_events` | The claim's window of the most urgent work, covering each row's stream version so the window stays index-only; replaces `idx_perspective_event_urgency` |
| `idx_inbox_lock_carriers` | `wh_inbox` | The named-lock reaper's [carried check](../../fundamentals/locks/named-locks#how-carrying-work-is-found), walking the inbox rows that arrived since a grant, by `arrival_position`. Partial: only rows whose metadata carries a named-lock grant are entries, so any other write evaluates the predicate and adds nothing (#3185) |
| `idx_outbox_lock_carriers` | `wh_outbox` | The same check over the outbox rows written since a grant, by `emission_position`; partial in the same way (#3185) |
| `idx_stream_digests_rolled_off` | `wh_stream_digests` | The walk that finds the [digest buckets a restore before migration 1255 counted twice](../../resilience/stream-integrity#a-bucket-an-older-restore-counted-twice), by `stream_id`. Partial: only buckets whose cut's carried detail rolled off (`carried_at` set, `carried_lo` null) are entries, and a doubled bucket is always one of them, so the walk visits only the streams that hold one (#3223, migration 1520) |
| `idx_stream_digests_carried` | `wh_stream_digests` | The check of one group for a [removed count with no event behind it](../../resilience/stream-integrity#a-removed-count-with-no-event-behind-it), by `(origin_service_id, scope_tenant, event_type, stream_id)`. Partial: only buckets a cut ever carried into (`carried_at` set) are entries, so the check reads a group's carried buckets alone (#3312, migration 1662) |
| `idx_stream_lifecycle_open_type` | `wh_stream_lifecycle` | The [streams an end-of-life policy picks](../../fundamentals/events/stream-end-of-life#what-a-pick-reads), by `(stream_type, first_appended_at)`. Partial: only open streams with no disposition scheduled (#3383) |

Each index that replaces another is built first and the one it replaces is dropped only once it is valid, so the queue
keeps its index count and a read always has an index to use. The perspective claim takes each stream's work in its
order whether or not both stream-order indexes are valid: without them it reads each stream it examines once, at about
the cost it has with them, and reports it on `whizbang.work_coordinator.perspective_claims_unindexed`
([the perspective walk](../../fundamentals/work-coordinator/claim-loop#perspective-walk-by-version)).

The ledger is far smaller than the event store, but the drain's claims and the comparisons write to it continuously,
so its index is kept out of the migration (371) for the same reason: a build inside the migration's transaction would
hold every one of those writes until it committed.
{verified: IntegrityAnswerPendingCountSqlTests.Count_OnceTheIndexIsBuilt_IsAnsweredFromItAsync}

Until the two lock-carrier indexes are valid, the carried check reads the inbox and outbox by the time bound it used
before, so nothing waits for the build; once they are, it finds a row by the position the database gave it, whatever
clock its host kept.
{verified: PgNamedLockCarrierIndexTests.TheCarrierIndexes_HoldOnlyRowsThatCarryAGrant_SoAnOrdinaryWriteAddsNoEntryAsync, PgNamedLockCarrierIndexTests.WithoutTheCarrierIndexes_OrForAHoldingGrantedBeforeThePositions_TheProbeKeepsItsTimeBoundAsync}

Until `idx_stream_digests_rolled_off` is valid, the doubled-bucket walk reads every stream of the store in turn, as it
did before migration 1520, 2,000 streams per maintenance pass, and its count of rolled-off buckets left to visit is
unknown (no `unwalked` reading), since counting them would read the whole store. Once it is valid, a pass reads the
next streams after its cursor that hold a rolled-off bucket, so a pass is set by how many buckets rolled off, not by
the size of the store. A walk the upgrade started goes on from its cursor either way.
{verified: CutsCarryTheirDigestSqlTests.TheDetection_VisitsOnlyRolledOffBuckets_SoADoubledBucketPastAnyNumberOfOrdinaryStreamsIsReachedAsync, CutsCarryTheirDigestSqlTests.TheDetection_BeforeTheIndexIsBuilt_WalksEveryStreamAsBeforeAsync, CutsCarryTheirDigestSqlTests.TheCounts_SayHowManyRolledOffBucketsTheWalkHasLeft_OnceTheIndexIsBuiltAsync, CutsCarryTheirDigestSqlTests.TheStep_BeforeTheIndexIsBuilt_SaysItReadsEveryStream_AndPublishesNoUnwalkedReadingAsync}

Until `idx_stream_digests_carried` is valid, the check of a group answers the same and reads every digest bucket of the
group, as it did before migration 1662.

| What the step finds | What it does |
| --- | --- |
| The index, valid | Nothing (one catalog read). Once built, every later cycle costs only that read |
| No such table | Nothing |
| An index build in progress on the table (`pg_stat_progress_create_index`) | Steps aside; the next cycle looks again |
| No index | Builds it with `CREATE INDEX CONCURRENTLY`, outside any transaction, with no timeout |
| An invalid index and no build in progress | Drops it with `DROP INDEX CONCURRENTLY`, then builds it |
| A build that fails | Logs a Warning, drops the invalid index the build left (only when no build is working on it) and reports the failure; the next cycle tries again |
| An index it replaces, once this one is valid | Drops the replaced one with `DROP INDEX CONCURRENTLY`; never before, and not when the build failed |

**Why each rule.**

- **After the migrations, as a maintenance step.** The step runs where the cycle has already decided the schema is
  ready, the service has settled and this instance holds the maintainer duty, so one instance builds and never in the
  middle of the startup pass. No existing mechanism did this: the stored-form index rebuild covers perspective tables
  and runs inside startup, and the [queue-index rebuild](../../fundamentals/workers/maintenance-steps#queue-index-rebuild)
  only rebuilds indexes that already exist.
- **Reads work without the index.** Every query the index serves answers without it, more slowly, so nothing waits for
  the build and nothing breaks while it is missing.
  {verified: PacedBackfillIndexTests.BeforeTheBuild_AWindowRead_AnswersWithoutTheIndexAsync}
- **An interrupted build is dropped and rebuilt.** A concurrent build that stops part way (a crash, a cancellation, a
  failure reading the table) leaves an INVALID index under the name. `CREATE INDEX IF NOT EXISTS` would take that for
  the index while no read could use it, so the step looks at validity, not existence.
  {verified: ConcurrentIndexBuildTests.Ensure_AnInvalidLeftoverOfAnInterruptedBuild_IsDroppedAndRebuiltAsync, ConcurrentIndexBuildTests.Ensure_ABuildThatFails_LeavesNoInvalidIndexBehindAsync, ConcurrentIndexBuildTests.Ensure_ABuildRefusedOutright_IsFailed_AndLeavesNothingAsync}
- **A build in progress is left alone, without a lock.** While another session is building, the invalid index under
  the name may be that build's work in progress, and dropping it would destroy the build. The step reads
  `pg_stat_progress_create_index` and steps aside instead of holding an advisory lock, because the framework
  coordinates through duties, not advisory locks. It builds without `IF NOT EXISTS`, so a race for the name fails on
  the name rather than mistaking the other build's invalid index for a finished one.
  {verified: ConcurrentIndexBuildTests.Ensure_WhileAnotherBuildIsInProgressOnTheTable_StepsAside_AndLeavesItsIndexAloneAsync}
- **No timeout.** A concurrent build blocks no write, and one that stops short is dropped and started over, so a
  timeout would only throw away work. It waits for every transaction older than it and reads the table twice, so the
  first cycle after an upgrade on a large store can take minutes.

The log lines name the index and schema: `built concurrently` (Information), `dropped the invalid leftover of an
interrupted concurrent build` (Information), `an index build is in progress on its table; this run steps aside`
(Debug), and `could not be built concurrently` (Warning). To check one by hand:

```sql{title="Are the framework indexes built and valid?" category="Operations" difficulty="BEGINNER"}
SELECT c.relname, i.indisvalid
FROM pg_index i JOIN pg_class c ON c.oid = i.indexrelid
WHERE c.relname IN ('idx_event_store_type_commit_sequence', 'idx_integrity_ledger_answer_pending',
                    'idx_inbox_state_held_lanes_covering', 'idx_inbox_state_lease_order',
                    'idx_perspective_stream_order', 'idx_perspective_stream_probe',
                    'idx_perspective_event_urgency_versioned',
                    'idx_inbox_lock_carriers', 'idx_outbox_lock_carriers',
                    'idx_stream_digests_rolled_off');
```

### The inbox held-lanes index covers the walk {#the-inbox-held-lanes-index-covers-the-walk}

{verified: ClaimWorkPlanShapeTests.ClaimWork_ReofferingHeldInbox_WalksTheCoveringIndex_IndexOnlyAsync, ConcurrentIndexBuildTests.TheHeldLanesIndex_IsRebuiltCovering_AndTheInboxStateKeepsItsIndexCountAsync, ConcurrentIndexBuildTests.Ensure_AnIndexThatReplacesAnother_DropsTheOldOne_OnceTheNewOneIsValidAsync, ConcurrentIndexBuildTests.Ensure_WhenTheNewIndexFailsToBuild_KeepsTheOneItReplacesAsync}

`claim_work` re-offers the inbox rows an instance holds by walking its lanes one stream at a time, each step a single
probe of `idx_inbox_state_held_lanes` that was written to read every column it tests from the index. Migration 349
added a test on `chain_emitted_at`, which that index does not hold, so each probe became an index scan that visits the
table for every entry it reads, including the held rows it passes over (rows whose lease ran out while the working set
was full). Measured on one poll holding 200 live rows: 3,779 heap and index blocks for the walk with 4,000 rows passed
over, and the entries read grew from 8,166 to 12,576 when those doubled (#2345).

`idx_inbox_state_held_lanes_covering` has the same key and adds `chain_emitted_at` to the included columns, so the
walk is index-only again: an entry on an all-visible heap page costs only its share of an index page.

What it does not change: the walk still reads every passed-over entry, because an expired lease is a test against the
clock that no index key can skip, and a page the same poll changed (the acquisition re-leases up to a batch of expired
rows before the walk runs) is still visited. In the measured shape the table was small enough that the re-lease touched
nearly every page, and the walk made 3,383 heap fetches with the covering index. Whether the walk should offer an
instance its own expired rows instead of passing over them is an open question on #2345.

- **Built concurrently, under a new name.** `wh_inbox_state` grows with the work in flight, and a build inside a
  migration's transaction would hold every claim and settle until it committed. A valid index under an existing name is
  never rebuilt, so the changed index takes a new name.
- **The old index goes only after the new one is valid.** Until then the walk still needs it; a failed build keeps it.
  The table therefore keeps its index count, which is a gated property of the claim's write cost.
- **Reads work meanwhile.** Until the step has run, the walk uses the old index exactly as before.


### The inbox lease-order index {#the-inbox-lease-order-index}

{verified: ClaimWorkPlanShapeTests.ClaimWork_RenewingExpiredLeases_ReadsThemThroughTheLeaseOrderIndexAsync, ConcurrentIndexBuildTests.TheHeldLanesIndex_IsRebuiltCovering_AndTheInboxStateKeepsItsIndexCountAsync}

`idx_inbox_state_expired` (migration 162) was keyed `(priority, lease_expiry, received_at)` over leased pending rows.
Every read it served asks for leases that ran out, `lease_expiry < now`, and with priority leading that is not a range
of the index: each read walked every held row of its priority band and tested the expiry on each. Its replacement,
`idx_inbox_state_lease_order`, is keyed `(lease_expiry, received_at, message_id)` over the same rows and carries the
holder, priority, kind, stream, partition and schedule, so a read of expired leases is a range that stops where the
live leases begin, in the order acquisition's expired lanes and the owner's renewal take them (#2345). It is built
under its new name and the old index is dropped only once it is valid, so the table keeps its index count.

## Unused tables are dropped {#unused-tables-are-dropped}

{verified: UnusedTablesAreDroppedTests.AfterTheMigrations_ThePartitionAssignmentsTable_DoesNotExistAsync, UnusedTablesAreDroppedTests.AnUpgradedDatabaseThatStillHasThePartitionAssignmentsTable_LosesItAsync, UnusedTablesAreDroppedTests.TheInfrastructureSchema_DeclaresNoPartitionAssignmentsTableAsync, UnusedTablesAreDroppedTests.AfterTheMigrations_NoFrameworkFunctionReadsOrWritesTheReceptorProcessingTableAsync, UnusedTablesAreDroppedTests.TheDropReverses_AndAppliesAgainAsync, UnusedTablesAreDroppedTests.AFreshDatabase_EndsWithNoReceptorProcessingTableAsync, UnusedTablesAreDroppedTests.AnUpgradedDatabase_EndsWithNoReceptorProcessingTableAsync, UnusedTablesAreDroppedTests.ReRunningTheBootstrapAfterTheDrop_DoesNotRecreateTheReceptorProcessingTableAsync, UnusedTablesAreDroppedTests.AReplayThatRunsMigration031Again_GetsTheTableForIt_AndEndsWithoutItAsync, UnusedTablesAreDroppedTests.TheReceptorTableDropReverses_AndAppliesAgainAsync, DapperRetiredReceptorTableTests.AFreshDatabase_EndsWithNoReceptorProcessingTableAsync, DapperRetiredReceptorTableTests.APassThatRunsMigration031Again_GetsTheTableForIt_AndEndsWithoutItAsync, DapperRetiredReceptorTableTests.ReRunningTheBootstrapAfterTheDrop_DoesNotRecreateItAsync, NamedSchemaMigrationReplayTests.EveryMigrationReRunsOverItsOwnEarlierRunAsync}

Two tables from the first schema had no writer: `wh_partition_assignments` (the claim ranks from the live instances or
the [published partition assignment](../../fundamentals/work-coordinator/claim-loop#ranking-who-counts-as-alive)) and
`wh_receptor_processing` (receptors keep no per-event record). Both are gone:

- **Their readers go first.** `claim_work` probed `wh_receptor_processing` on every poll (462), and the instance release
  paths, the stream purge, the queue-statistics refresh and the rewind cleanup touched it. Migration 463 redefines each
  of those functions without it and drops `claim_orphaned_receptor_work`, so by the time a table is dropped no function
  names it.
- **`wh_partition_assignments` is dropped by 463.** The infrastructure schema no longer declares it, because a table the
  bootstrap declares is created again on every pass that applies the bootstrap, after the migration dropped it.
- **`wh_receptor_processing` is dropped by 464, and the bootstrap creates it only until then.** Migration 031 creates an
  index on it at the top level, and a shipped migration is never edited, so the table has to exist whenever 031 runs:
  on a database migrating from empty, and on any pass that runs 031 again (an upgrade whose recorded hashes predate the
  current files; the replay of every migration over its own earlier run stands for it). The bootstrap therefore creates
  the table only while the drop migration's ledger row does not record the hash the drop has now. Until it does, the
  drop has yet to run on this pass, or runs again on it, and removes the table once 031 is done; once it does, the drop
  stays skipped and so does the table. Each driver compares the hash it records itself, so the check is the ledger's
  own. The bootstrap finds the drop by its name after the number (`_ReceptorProcessingTableIsDropped`).

Every drop is `DROP ... IF EXISTS`, so an upgraded database loses the table whatever it holds and a re-run finds nothing
to do. Each migration's down script restores what it removed, empty.

## The stored-form rewrite

A perspective document stores every date, time and duration as one number in one unit,
microseconds ([dates, times and durations](../../fundamentals/perspectives/jsonb-containment.md#dates-times-and-durations)).
A database written by an earlier release holds older forms: renderings, and in the first canonical
release a day count for a date and a tick count for a duration. Those rows are converted at startup,
once, by a rewrite that is part of the migration path rather than of the schema files.

The same phase runs the migrations an application declares for its own stored documents when a
model changes shape (a property's type or name, a removal, a default): see
[Stored-form migrations](../../fundamentals/perspectives/stored-form-migrations.md). They run first,
journaled in `wh_stored_form_migrations`, under the same lock and fence. A migration that converts a
table brings forward the retries of the streams parked on it, and an index that still casts a
retyped key to its old type is dropped before the conversion and built again, concurrently, once the
phase has committed.

Between the two, the phase rewrites any dictionary an earlier release stored as a JSON object to the array of
key/value objects every reader now uses, one statement per table, journaled in `wh_stored_form_migrations`
with kind `dictionary-pairs`. It runs before the temporal rewrite so a date held in a dictionary's value is at
the path the temporal rewrite reads. See
[rows written by an earlier release](../../fundamentals/perspectives/dictionary-members.md#stored-form-rewrite).

Before either, the phase moves stored keys that differ from a declared JSON name only in case to the declared
spelling, so the migrations and the rewrite find every value under the name they address. See
[keys stored in another case](../../fundamentals/perspectives/stored-form-migrations.md#declared-names).

### What it converts

The rewrite is derived at runtime from the two things that read a document: the model Entity
Framework built, for a mapped document, and the serializer's metadata, for a document stored as a
single serialized value. Every placement either reader reaches is a path the rewrite converts, so a
member inherited from a base class, a nested object, an element of a collection and the framework's
own metadata are all reached because the readers reach them. Nothing is generated per property, so
there is no discovery to fall behind the readers.

{verified: CanonicalTemporalRewriteTests.AMappedDocumentYieldsEveryPlacementTheModelMapsAsync, CanonicalTemporalRewriteTests.AnOpaqueDocumentYieldsEveryPlacementTheSerializerReadsAsync, CanonicalTemporalRewriteWiringTests.TheRewriteIsDerivedFromTheModelAtRuntimeAsync, CanonicalTemporalRewriteWiringTests.NothingIsGeneratedPerPropertyAsync}

One SQL function, `wh_canonicalize_temporal`, rewrites one path of one document: a rendering becomes
the canonical number, a number in the mixed-unit form converts its unit, and anything else is left
exactly as it was, because a value the reader cannot parse is a thing to look at rather than a thing
to write over. It is idempotent over its own output.

{verified: CanonicalTemporalFunctionTests.ARenderingAtTheTopLevelBecomesTheNumberAsync, CanonicalTemporalFunctionTests.ANestedPathReachesTheValueAsync, CanonicalTemporalFunctionTests.ACollectionPathConvertsEveryElementAsync, CanonicalTemporalFunctionTests.ANumberInTheMixedUnitFormConvertsItsUnitAsync, CanonicalTemporalFunctionTests.ANumberInTheMicrosecondFormIsNeverTouchedAsync, CanonicalTemporalFunctionTests.WhatIsNotThereIsLeftAloneAsync, CanonicalTemporalFunctionTests.TheFunctionIsIdempotentOverItsOwnOutputAsync}

### The ledger says which unit a table is in

A day count and a microsecond count are both integers, and nothing in a document says which unit a
number is in. So a ledger says: `wh_perspective_forms` records, per table, the form it is in. A table
absent from the ledger is in the mixed-unit form (1); the rewrite converts it and records the
microsecond form (2) in the same transaction, so a failed pass leaves the ledger untouched and the
next startup tries again. Once a pass at form 2 finds nothing left to convert, the table is
**settled**, and every later startup skips it without a scan. A table this release creates is
recorded at form 2 and settled at creation, because it holds nothing older.

| Ledger says | The rewrite does |
|---|---|
| No row | Converts renderings and mixed-unit numbers, records form 2 |
| Form 2, not settled | Converts any rendering left, settles when a pass touches nothing |
| Settled | Nothing; the table is not scanned |

The conversion is one way. An older release cannot read a microsecond form, and nothing converts
back.

{verified: CanonicalTemporalRewriteIntegrationTests.OnePassConvertsEveryStoredFormAsync, CanonicalTemporalRewriteIntegrationTests.ASecondPassSettlesAndAThirdSkipsAsync, CanonicalTemporalRewriteIntegrationTests.AFailedPassLeavesTheLedgerUntouchedAsync, CanonicalTemporalRewriteIntegrationTests.AMissingTableIsSkippedAsync, FreshTableFormTests.ATableTheInitializerCreatedIsSettledAtTheMicrosecondFormAsync, FreshTableFormTests.RunningTheInitializerAgainLeavesTheRowAloneAsync}

### It runs once, after the election, and waits for the schema lock

The rewrite needs the ledger and the function a bootstrap-marked migration creates, and it needs to
run once, so it runs after the [migrator election](#version-auditing) on whichever instance goes on
to do the schema work: the instance that won the election, an instance that could not be staged, or
a waiter whose wait ended with the migrator gone. A migrator killed mid-rewrite leaves the remaining
tables in the old form and every replacement instance is a waiter, so the takeover path rewrites
before it contends for the DDL lock, through the same body the migrator runs.

The statements run under the schema-init key, the one the bootstrap and DDL phases take, in one
transaction of the phase's own with a savepoint per table: a transaction pooler cannot separate the
lock from the statements, nothing stays held if the instance dies, and one table's failure neither
undoes an earlier table nor stops a later one. An instance that cannot take the key **waits** for it,
polling with backoff for up to the schema command timeout. It never skips, because the holder is not
necessarily rewriting: a sibling's bootstrap or DDL transaction holds the same key and converts
nothing, and a sibling staged as a waiter never rewrites. Running out of the budget is a warning
naming the key; the tables stay in their current form, which every reader tolerates, and the next
start tries again.

That wait covers a race, not a queue. An instance that finds the key already held when it is about
to rewrite does not sit inside the rewrite behind a migration that may run for minutes; it watches
the key the way a waiter watches the migrator duty, through the same deferral, and rewrites when the
wait ends. A schema someone else brought up to date under it makes the rewrite a settled no-op and
the fast path an exit. A key released over a schema still behind makes this the instance that does
the work: it rewrites, then contends for the DDL lock as it always did.

Each table's block raises a notice on every exit and the phase relays it, so the startup log says
what a pass did:

```text
Stored-format rewrite is waiting for schema lock {LockId}, held by another instance
Stored-format rewrite: wh_per_thing: converted, 7 row update(s)
Stored-format rewrite: wh_per_other: settled, skipped
Stored-format rewrite: wh_per_gone: table absent, nothing to convert
Stored-format rewrite applied 3 of 3 table statement(s) under schema lock {LockId} in 1840 ms
```

The count is one per row and path, so a row with three converted keys counts three times. A table
that failed is a warning naming it, with the exception.

{verified: CanonicalTemporalRewritePhaseTests.AnInstanceWaitsForTheLockAndAppliesOnceItIsReleasedAsync, CanonicalTemporalRewritePhaseTests.AnInstanceGivesUpWhenTheLockStaysHeldAsync, CanonicalTemporalRewritePhaseTests.AFailureAfterASuccessKeepsTheSuccessAsync, CanonicalTemporalRewritePhaseTests.ANoticeRaisedByARewriteIsReportedAsync, CanonicalTemporalRewriteTests.TheStatementReportsEveryOutcomeAsANoticeAsync, CanonicalTemporalRewriteWiringTests.AWaiterThatTakesOverRunsTheRewriteBeforeTheDdlAsync, CanonicalTemporalRewriteWiringTests.AnInstanceThatWouldRewriteBehindAHeldSchemaLockWaitsOnTheLockFirstAsync, SchemaInitializationConcurrencyTests.Deferral_WhenTheMigratorCommits_AppliesNothingItselfAsync, SchemaInitializationConcurrencyTests.Deferral_WhenTheMigratorReleasesWithWorkOutstanding_TakesTheWorkOverAsync}

A release that changes a stored unit is not safe under a mixed fleet: an older instance still writing
would write forms this release has just converted away. The migrator cannot refuse to run under a
rolling update without deadlocking the rollout, so before it rewrites it names, at Warning, every
other release alive in the instance registry, as [the liveness rule](../../fundamentals/workers/instance-liveness#liveness-rule)
judges alive (it is in the bootstrap region, so it is there before the pass):

```text
Other releases are alive in the fleet for schema {Schema} while the stored-form rewrite runs: {Releases}
```

Deploy a unit-changing release without a mixed fleet: scale the older release to zero first, or
accept that rows it writes after the rewrite are read as renderings, counted on
`whizbang.perspective.temporal_form_fallbacks`, until the next startup converts them. The same holds for
dictionaries: a row an older instance writes with a dictionary as a JSON object is counted on
`whizbang.perspective.dictionary_form_fallbacks` until the next startup's pass converts it.

{verified: CanonicalTemporalRewriteWiringTests.TheRewriteRunsAfterTheElectionOnTheMigratorAsync, CanonicalTemporalRewriteWiringTests.TheMigratorWarnsAboutOtherReleasesBeforeRewritingAsync, FleetVersionsTests.AnOlderReleaseStillAliveIsReportedAsync, FleetVersionsTests.TheSameReleaseIsNotReportedAsync, FleetVersionsTests.AStaleInstanceIsNotReportedAsync, FleetVersionsTests.AnOlderReleaseLiveOnlyByItsAliveLock_IsReportedAsync}

### Objects you own over a temporal key

Anything you create over a perspective document's temporal key reads the canonical number: a
trigger, a view, a generated column, an expression index, a mirror table's backfill. A cast of the
key's text to `timestamptz` was written for the rendering and fails on the number, in two places: the
rewrite's update of that table, reported as a failed table with the rest of the pass unaffected and
the table left unconverted, and then every later write the framework makes into that table once it
stores the number. The framework cannot know such an object exists, so the rewrite's warning naming
the table is the signal to look for one.

During a transition the object reads either form:

```sql{
title: "Read a temporal key in either stored form"
description: "A trigger, view, generated column or expression index over a perspective document's temporal key reads the canonical microsecond number, and during a transition the rendering an older release wrote."
category: "Perspectives"
difficulty: "INTERMEDIATE"
tags: ["stored-forms", "jsonb", "trigger", "timestamptz", "microseconds"]
}
CASE jsonb_typeof(NEW.data -> 'PublishedAt')
  WHEN 'number' THEN TIMESTAMPTZ 'epoch' + ((NEW.data ->> 'PublishedAt')::bigint * INTERVAL '1 microsecond')
  WHEN 'string' THEN NULLIF(NEW.data ->> 'PublishedAt', '')::timestamptz
  ELSE NULL
END
```

Interval arithmetic rather than `to_timestamp(n / 1e6)`, which goes through a double and can lose
the last microsecond. A date key is the same number at midnight UTC; a duration is
`n * INTERVAL '1 microsecond'` with no epoch.

### When a row cannot be read

Every reader of a stored temporal refuses a value it cannot read with an exception that names the
type, the forms accepted and the token found, and the serializer adds the path. The same holds for a
document EF Core maps: when its materializer cannot read a stored value (a number where the property
is a string, for example), the store classifies the failure as stored-form unreadable and reports it
with the path of the value (`$.Status`), with the original error inside. The perspective worker
classifies that failure by its type, wherever it sits in a chain of wrappers, and then:

- logs it **once per perspective and stream**, at Error, with the path and the refusal, under event
  id 65; the same stream failing again is logged at Debug until it reads again;
- counts it on `whizbang.perspective.read_failures`, tagged by perspective and by reason
  `stored_form_unreadable`;
- reports every leased row of the stream through the failure channel, so the database records the
  failure, schedules the retry with backoff, and dead-letters the row at the configured threshold.
  One failed lease is one recorded failure, however many drains report it, so the threshold counts
  attempts. The stream is parked in the database, not retried every cycle;
- reports the stream on the managed health endpoint as the `perspective-stored-forms` component,
  Degraded with the count and the first detail, until the stream reads again.

The log line to look for:

```text
Perspective {PerspectiveName} cannot read its stored document for stream {StreamId} at {Path}: {Detail}
```

`{Detail}` reads, for example, `A stored DateTime must be a number (microseconds) or a rendering, but
the document holds True`. A row like that is one the rewrite left alone on purpose; look at the value
before deciding what to write over it.

{verified: StoredFormUnreadableTests.AWrappedRefusalIsClassifiedAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_UnreadableStoredForm_IsAnnouncedCountedAndParkedAsync, PerspectiveWorkerDeepPathDrainTests.DrainMode_UnreadableStoredForm_AgainIsQuietAndRecoveryReleasesAsync, PerspectiveFailureCounterSqlTests.RecordedFailure_InTheShapeTheRuntimeWrites_IsRecordedAsync, StoredFormHealthSourceTests.AnUnreadableStreamIsDegradedWithDetailAsync, MappedDocumentReadFailureTests.AValueOfTheWrongType_IsExplainedWithItsPathAsync, StoredFormScalarMismatchWorkerTests.NumberForAStringProperty_IsClassifiedParkedAndDegraded_OthersFlow_AndACorrectedRowRecoversAsync, PerspectiveFailureCounterSqlTests.RecordedFailure_ReportedTwiceForOneLease_CountsOnce_AndTheNextLeaseCountsAgainAsync}

## Data Migrations vs. Schema Migrations

Hash tracking answers **"did the DDL / object *shape* change?"** — the SHA-256 is over the migration's SQL text, which for schema migrations mirrors the object it defines. That is exactly the wrong question for a **pure data migration** that rewrites *rows* without changing any table's shape: the hash can't tell whether the data still needs the fix, and re-scanning a large table on every startup is wasteful.

For those, gate the work on a **version marker row in `wh_settings`** instead of the migration hash:

```sql{title="Settings-gated data migration" description="Gate a one-time data rewrite on a wh_settings version, not the migration hash" category="Configuration" difficulty="ADVANCED" tags=["Operations", "Infrastructure", "Data-Migration", "Settings"]}
DO $migrate$
DECLARE v_version INTEGER;
BEGIN
  SELECT setting_value::INTEGER INTO v_version
  FROM __SCHEMA__.wh_settings WHERE setting_key = 'my_data_format_version';
  IF COALESCE(v_version, 1) >= 2 THEN
    RETURN;                       -- O(1) check; already migrated, no table scan
  END IF;

  -- ... one-time UPDATE(s) to normalize existing rows ...

  INSERT INTO __SCHEMA__.wh_settings (setting_key, setting_value, value_type, description)
  VALUES ('my_data_format_version', '2', 'integer', 'Encoding version of <column>.')
  ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = NOW();
END
$migrate$;
```

The canonical example is `063_NormalizeClrTypeNamesV2.sql`, which normalizes stored CLR type names (both message and perspective types) to their `+`-nested form and records `clr_type_name_format_version = 3`. Because the migration file still ships and runs through the normal chain, the marker — not the file hash — is the source of truth for *data* state; bumping the marker (e.g. `2 → 3` when the normalization was extended to cover perspective types) makes the pass re-run once on already-migrated databases, and re-running after the current version is a cheap no-op.

### The `wh_settings` table

`wh_settings` (a `setting_key` / `setting_value` / `value_type` / `description` key-value table) is the home for two kinds of SQL-side entries:

- **Data-format version markers** — e.g. `clr_type_name_format_version` (above).
- **Operational tuning knobs** read by SQL functions — e.g. `perform_maintenance` reads `debug_mode`, `dedup_retention_days`, `stuck_inbox_retention_days`, `abandoned_stream_hours` (the idle grace before an owner-less `wh_active_streams` row is purged), `ephemeral_rewind_grace_seconds`, and `collective_ordering_head_retention_days` (how long an idle collective ordering key keeps its predecessor head, default 7). Later migrations redefine `perform_maintenance` in place, so the authoritative knob list is whatever the latest redefinition reads.

Settings are seeded by migrations with `ON CONFLICT (setting_key) DO NOTHING` (so operator overrides survive re-runs). Keep C#-worker-coupled timing constants (retry backoff, work leases, liveness thresholds) *out* of this table — tuning them independently of the workers that assume them causes drift.

### Conversion markers {#conversion-markers}

{verified: LogPartitionConversionTests.TheMarker_StopsTheConversionRunningAgainAsync, LogPartitionConversionTests.Conversion_InterruptedPartway_LeavesTheTableAsItWas_AndTheNextCycleCompletesItAsync, LogPartitionConversionTests.AnAlreadyPartitionedTable_IsMarkedWithoutChangeAsync}

Converting a table to time partitions is a data migration too, but it does not run from a migration file: it runs
from the maintenance cycle, and only once the partition manager is enabled
([partitioned ledgers](partitioned-ledgers#converting-an-existing-table)). It is gated the same way, on a marker in
`wh_settings`:

| Marker | Value | Written by |
|---|---|---|
| `wh_log_partition_version` | `1` once `wh_log` is partitioned by `logged_at` | `wh_partition_convert` (migration 226) |

The rules are the ones above: the marker, not the table's shape, decides whether the conversion runs, so a marker
present means it never runs again. The conversion is one transaction and writes the marker in it, so an interrupted
conversion leaves neither a half-converted table nor a marker, and the next cycle starts again. A table found already
partitioned without a marker gets the marker and is left as it is. Deleting the marker on a converted table is
harmless for the same reason. The general name is `<table>_partition_version`, for the tables that follow.

## Normalizing type names {#normalizing-type-names}

A stored CLR type name has one canonical form: `Namespace.Type, Assembly`, with every
`, Version=…, Culture=…, PublicKeyToken=…` decoration removed at any depth. Whizbang computes it in C# with
`EventTypeMatchingHelper.NormalizeTypeName` and in SQL with `wh_normalize_clr_type_name`. The two agree byte for
byte, and a parity test holds them to it over plain, nested (`Ns.Outer+Inner`) and generic
(`` Ns.Box`1[[Ns.Inner, Inner.Asm, Version=…]] ``) names. It is also what `TypeNameFormatter.Format` writes for
every type, generic types included: `Format` is version-free at every depth, so the form a type renders is the form
any rendering of its name normalizes to, whichever build wrote it. `TypeNameFormatter.Parse` delegates to the same
normalizer and splits the result only at the commas outside a generic name's brackets.
{verified: TypeNameWireFormTests.Format_CarriesNoVersionAtAnyDepthAsync, TypeNameWireFormTests.Format_IsWhatTheStringNormalizerMakesOfEveryRenderingAsync, TypeNameWireFormTests.Parse_DelegatesToTheNormalizer_ForEveryRenderingAsync, TypeNameWireFormTests.Parse_KeepsItsContract_ForTheShortAndPaddedFormsAsync}

**Generic type names stored by an earlier release.** Before #2267, `Format` wrote a generic type's name with each type
argument's versioned assembly-qualified name inside the brackets. From this release a generic event type is stored
under the version-free name, so rows written before and after the upgrade can spell one type two ways. Comparisons
that normalize both sides, which every framework comparison does, match both spellings, and nothing is rewritten for
you. A query of yours that compares a stored name by equality should normalize it first with
`wh_normalize_clr_type_name`, or find the columns with two spellings with
[`wh_find_qualified_type_names()`](#finding-qualified-type-names).

| Function | Returns |
|---|---|
| `wh_normalize_clr_type_name(text)` | The canonical form of a stored name. |
| `wh_normalize_assembly_name(text)` | The name's own assembly, the one outside any type arguments. |
| `normalize_event_type(text)`, `normalize_assembly_name(text)` | Aliases of the two above, kept for existing callers. |

These are contractual surface: call them from your own migrations rather than writing a second definition of the
form. The stability contract is the `wh_settings` row `clr_type_name_format_version` (currently 3). If the canonical
form ever changes, that number changes with it, so a migration of yours can guard on it the way `063` does.

```sql{title="Normalizing a type name your own documents store" description="A consumer migration rewrites a field holding a type name to the canonical form" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Data-Migration", "Type-Names"] tests=["ClrTypeNameNormalizerParityTests.SqlNormalizer_AgreesWithTheCSharpHelperAsync", "ClrTypeNameNormalizerParityTests.SqlNormalizer_OfAVersionedName_IsTheFormattedKeyAsync"]}
UPDATE my_schema.wh_per_order_workflow__store
SET data = jsonb_set(data, '{HandlerType}',
                     to_jsonb(my_schema.wh_normalize_clr_type_name(data ->> 'HandlerType')))
WHERE data ->> 'HandlerType' LIKE '%Version=%';
```

The first SQL definition cut a name at its first `, Version=`. For a generic name that is inside the type arguments,
and it left an unbalanced fragment. The canonical function strips the decoration carefully instead.

### Finding qualified type names in your own data {#finding-qualified-type-names}

Whizbang normalizes the columns it owns. Your type names live inside your own documents, under field names Whizbang
has never seen, so finding them is the hard part. `wh_find_qualified_type_names()` reads every text and JSON column in
the service's schema and reports, per column, the rows holding a versioned assembly-qualified name, how many distinct
spellings there are, how many logical types those spellings name, and a sample:

```sql{title="Finding the columns that hold versioned type names" description="More spellings than logical types is the defect" category="Configuration" difficulty="INTERMEDIATE" tags=["Operations", "Diagnostics", "Type-Names"] tests=["ClrTypeNameNormalizerParityTests.FindQualifiedTypeNames_ReportsSpellingsPerLogicalTypeAsync"]}
SELECT table_name, column_name, rows, distinct_spellings, logical_types, sample
FROM my_schema.wh_find_qualified_type_names()
WHERE distinct_spellings > logical_types;
```

More spellings than logical types is the defect: the same type written under two versions, so two keys for one
thing. It reads every candidate column, so run it deliberately, not on a schedule.

**Perspective snapshots are normalized for you.** `wh_perspective_snapshots` is a Whizbang table holding documents
shaped like yours, and it is the one place you are least likely to look. Without this, a consumer that normalizes its
own perspectives gets the decorated form back the next time a projection restores from a snapshot. Migration 191
strips complete version decorations from the names inside snapshots once, in bounded slices. It is gated by the
`wh_settings` row `perspective_snapshot_type_name_version`. Only a full `Version`, `Culture`, `PublicKeyToken`
decoration is removed, so prose that mentions a version is left alone. Your own tables are your data and are not
rewritten.

{verified: ClrTypeNameNormalizerParityTests.SqlAssemblyName_IsTheTypesOwnAssemblyAsync, ClrTypeNameNormalizerParityTests.SnapshotSweep_NormalizesQualifiedNamesInsideSnapshotsAsync, ClrTypeNameNormalizerParityTests.SnapshotSweep_AfterItRan_ReportsNothingToDoAsync}

## Bounded data migrations {#batched-regions}

A migration file is sent to the database as **one command**, and that command carries one timeout. A
statement that rewrites every row of a table therefore cannot finish once the table is large enough,
and writing a loop inside the SQL does not help — a `DO` block is still one command, so the whole
loop shares the single budget. The failure is not a clean error either: the statement is cut off, the
migration's transaction rolls back, the retry starts from the beginning, and the ledger never moves.
A service in that state never finishes starting.

How large a consumer's event store or inbox gets is not knowable when a migration is written, so the
bound has to be on **rows per statement** rather than on elapsed time.

### Marking a region

Wrap the statement in a batch region. The runner sends what is inside it repeatedly — each send its
own command, with its own budget — until it reports that it handled no rows.

```sql{title="Marking a batched region" description="The runner sends what is inside the markers repeatedly, each send its own command, until it reports no rows left" category="Configuration" difficulty="ADVANCED" tags=["Operations", "Infrastructure", "Data-Migration"] tests=["MigrationBatchRegionsTests.AMarkedRegionBecomesABatchSegmentAsync", "MigrationBatchConvergenceTests.TheBackfillMovesOneBoundedSliceAtATimeAndThenStopsAsync"]}
-- @whizbang:batch-begin size=5000
SELECT __SCHEMA__.wh_backfill_something(@whizbang_batch_size);
-- @whizbang:batch-end
```

`size=` is optional and defaults to 10,000. `@whizbang_batch_size` is replaced with that number
before the statement is sent; it is not a bound parameter, because a migration is a script rather
than a prepared statement.

Markers sit next to the statement they bound, for the same reason the bootstrap markers do: a list
kept in code goes stale the first time a migration changes, while a marker is edited by whoever edits
the statement. Segments keep file order and are never grouped, so a backfill marked below the
function it calls still runs after that function is created.

### What the region has to be

**A statement that returns the number of rows it handled**, normally `SELECT` of a function. Two
reasons, both load-bearing:

- A backfill usually needs a **guard** — on a ledger replay the column it rewrites may no longer
  exist — and a guard needs a function body, which bare DML cannot carry. A guarded function returns
  `0` and the runner stops after one call.
- A function can run **several statements that see each other's effects**. A single statement's CTEs
  cannot: every arm reads the same snapshot, so an `UPDATE` arm cannot see rows an `INSERT` arm just
  wrote. A backfill that inserts a row then nulls the original only if the copy exists has to be two
  statements, or it nulls nothing and never terminates.

### What makes it terminate

**The statement must exclude the rows it has already handled.** This is the whole contract, and it is
a property of the SQL rather than of the marking:

```sql{title="Predicates that terminate, and one that does not" description="A batched region stops when its statement excludes the rows it already handled; ON CONFLICT DO NOTHING reports zero for rows already copied and stops early" category="Configuration" difficulty="ADVANCED" tags=["Operations", "Infrastructure", "Data-Migration"] tests=["MigrationBatchConvergenceTests.TheBackfillMovesOneBoundedSliceAtATimeAndThenStopsAsync", "MigrationBatchConvergenceTests.TheBackfillReportsNothingWhenThereIsNothingToDoAsync"]}
-- terminates: the rows it fills stop matching
WHERE normalized_message_type IS NULL

-- terminates: the rows it rewrites stop differing
WHERE aggregate_type IS DISTINCT FROM split_part(event_type, ',', 1)

-- does NOT terminate: ON CONFLICT DO NOTHING reports zero for rows already copied,
-- so a slice of already-seeded rows reads as "nothing left" and stops early
INSERT INTO target SELECT ... FROM source ON CONFLICT DO NOTHING
```

For that last shape, exclude the copied rows explicitly with `NOT EXISTS` rather than relying on the
conflict clause.

A region that never reports zero is stopped after 10,000 passes with an error naming the migration,
so a non-converging statement fails by name rather than leaving a service that never starts.

### Bounding without a key

`LIMIT` inside a subquery is the usual bound. `UPDATE` has no `LIMIT` in PostgreSQL, so it goes in
the row selection:

```sql{title="Bounding an UPDATE without a LIMIT clause" description="PostgreSQL has no UPDATE ... LIMIT, so the bound goes in the row selection" category="Configuration" difficulty="ADVANCED" tags=["Operations", "Infrastructure", "Data-Migration"] tests=["MigrationBatchConvergenceTests.TheBackfillMovesOneBoundedSliceAtATimeAndThenStopsAsync"]}
UPDATE __SCHEMA__.wh_inbox
   SET source_commit_sequence = 0
 WHERE message_id IN (
   SELECT message_id FROM __SCHEMA__.wh_inbox
    WHERE source_commit_sequence IS NULL
    LIMIT p_limit
 );
```

Where the table has no key declared in SQL — some are created from code — `ctid` bounds a slice just
as well.

### Ordering around a backfill

Segments run in file order, so a step that depends on a backfill having finished goes in plain SQL
*after* the region. Adding a column, filling it, and then enforcing `NOT NULL` is three segments in
that order; the constraint is only reached once the fill has reported nothing left.

## Constants {#constants}

{verified: MigrationConstantsTests.TheConstantsFile_DefinesEveryTokenTheMigrationsWriteAsync, MigrationConstantsTests.TheMigrationsTheProviderHandsOut_CarryNoTokens_AndTheValuesAreInPlaceAsync, MigrationConstantsTests.UnknownTokens_NamesATypo_AndIgnoresTheSchemaPlaceholdersAsync, MigrationConstantsTests.Parse_RejectsTheShapesThatWouldMisfireAsync}

A migration modifies a function by redefining it whole (the previous definition plus the delta), so the
literals a function needs travel with every copy: the empty stream id, the envelope's JSON field names, the
work-category names, the instance application-name prefix. Repeating a literal in a dozen copies is where a
mistyped one hides. Those literals are defined once, in `src/Whizbang.Data.Postgres/Migrations/constants.txt`,
and a migration writes the token where it would otherwise spell the value:

```sql{
title: "A shared literal written as its token"
description: "The store function reads the envelope field and compares the stream id through tokens; the values come from constants.txt at apply time."
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["migrations", "constants", "tokens", "lint"]
}
-- constants.txt
__EMPTY_UUID__ = '00000000-0000-0000-0000-000000000000'
__ENVELOPE_FIELD_MESSAGE_ID__ = 'MessageId'

-- a migration
(elem->>__ENVELOPE_FIELD_MESSAGE_ID__)::UUID AS msg_id,
... WHERE i.stream_id = __EMPTY_UUID__::uuid
```

The value is substituted at apply time on the same path as `__SCHEMA__`: the runtime migration provider, the
embedded-migration path a generated DbContext executes, and the drift comparison that decides whether a
deployed function body still matches its migration. Values are SQL fragments, quotes included; the SQL adds a
cast where one is needed. Tokens are UPPER_SNAKE names between double underscores, a token may not be a
substring of another, and `__SCHEMA__` is the schema placeholder, not a constant.

A constant may take one argument, for a rule that names the columns of whichever row a statement reads. It is
defined as `__TOKEN__(p) = value`, and a migration writes `__TOKEN__(alias)`; every word `p` in the value is replaced
by the alias, then the constants the value itself writes are substituted:

```sql{
title: "A constant with an argument"
description: "The digest eligibility rule, defined once and written for each row alias a statement reads."
category: "Configuration"
difficulty: "ADVANCED"
tags: ["migrations", "constants", "tokens"]
}
-- constants.txt
__DIGEST_ELIGIBLE__(e) = (COALESCE(e.flags, 0) & 8 = 0 AND COALESCE(e.flags, 0) & 32 = 0 AND split_part(e.event_type, ',', 1) <> ALL(__DIGEST_EXEMPT_TYPES__))

-- a migration, inside a row trigger
IF __DIGEST_ELIGIBLE__(NEW) THEN
```

C# SQL that must agree with the migrations reads such a constant through `MigrationConstants.Apply`, never its own
copy ([one eligibility rule](../../resilience/stream-integrity#one-eligibility-rule)).

A call is substituted only when it is written as one identifier between parentheses, with whitespace allowed inside
(`__TOKEN__( NEW )`); any other shape is left as written, so the token check below reports it. The substitution is a
plain scan with no time limit: every startup applies it to every migration, and a pattern match bounded by a wall-clock
timer would fail a migration on a starved host for no fault in the text
(`MigrationConstantsTests.Apply_AnArgumentFormNotWrittenAsOneAlias_IsLeftAsWrittenAsync`,
`MigrationConstantsTests.RenameWord_ReplacesTheWordOnlyWhereItStandsAloneAsync`).

Two checks hold the rule. `scripts/Lint-MigrationSql.ps1` fails a migration numbered 148 or later that
writes one of the values raw, or writes a token the file does not define. `MigrationConstantsTests` fails the
build if any migration, whatever its number, writes a token nothing defines, and proves the provider hands
out migrations with every token replaced.

## Named schemas on the EF Core driver {#named-schemas}

An EF Core context can keep the framework tables in a schema of its own, for example `api`. The migrations write
that schema as the placeholder `__SCHEMA__`. The Dapper driver substitutes the bare name (`api`); the EF Core driver
substitutes the quoted identifier (`"api"`) and also qualifies a fixed list of framework table names that the
oldest migrations wrote without the placeholder.

Three mechanisms keep migrations correct on such a context:

- **Literals and comments are not qualified.** The EF Core driver qualifies a framework name only where SQL names
  an object. A string literal, an escape string, a quoted identifier and a comment are left exactly as written.
  The body of a dollar-quoted string is code, so its table references are qualified, while the literals and
  comments inside it are not.
- **Each migration runs in its own schema.** The EF Core runner sets `search_path` to the context's schema for
  each migration, and for the bootstrap regions, and restores it afterwards. A shipped guard that compares
  `table_schema = current_schema()` therefore asks about the schema it alters. The Dapper driver takes its schema
  from `current_schema()`, so it needs no setting.
- **A catalog lookup names its own schema.** A new migration, and every run-time function, writes the schema as
  `replace('__SCHEMA__', '"', '')`. It never uses `current_schema()`, which returns the caller's `search_path`
  (`public` on a pooled connection), and never compares `'__SCHEMA__'` as text, which on the EF Core driver is the
  quoted form.

```sql{
title: "A guard that names its own schema"
description: "The catalog guard compares against the substituted schema, so it finds the existing column when the migration runs again in a named schema."
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["migrations", "schema", "guards", "ef-core"]
}
IF NOT EXISTS (
  SELECT 1 FROM information_schema.columns
  WHERE table_schema = replace('__SCHEMA__', '"', '')
    AND table_name = 'wh_inbox'
    AND column_name = 'source_service_id') THEN
  ALTER TABLE __SCHEMA__.wh_inbox ADD COLUMN source_service_id UUID;
END IF;
```

### Upgrading an existing database

Before these rules, the EF Core driver also qualified names inside literals, so a guard written
`table_name = 'wh_inbox'` compared against `'"api".wh_inbox'`, and several guards compared against
`current_schema()`. On a context with a named schema and the default `search_path`, those guards could not see what
an earlier run had created. A first run on an empty database succeeded, but an upgrade that ran a changed migration
again failed at startup:

```text
Failed to execute migration 046_CommitSequenceSchema.sql
42701: column "source_service_id" of relation "wh_inbox" already exists
```

Other guarded repairs silently did nothing, and maintenance functions that found perspective tables through
`current_schema()` looked for them in `public`.

From the release that contains the fix, no shipped migration is changed. The EF Core runner sets `search_path`
for each migration, so a re-run of 046 finds the columns it added. Migration 213 redefines the seven run-time
functions that found their tables through `current_schema()`: the row reaps, `perform_maintenance`, the
retention preview, the reap-target collection and the table-rewrite scan. On a context with a named schema, every
migration whose text contains a framework name inside a literal or a comment has a new hash, because the
qualification no longer rewrites it. Each of these runs once more on the first startup after the upgrade (status 2,
Updated), and each is safe to run again over the existing schema. No manual step is required, and a second startup
skips them all. A Dapper host, and an EF Core host whose schema is `public`, run only migration 213.

The fix does not depend on the application's connection settings: the migrations run under the runner's own
`search_path`, and the run-time functions name their schema, so both work whatever `search_path` the calling
connection has. The rules for authors are in [Writing SQL migrations](../../../contributors/data-engines/writing-migrations.md).

## Perspective record lives {#perspective-record-lives}

{verified: PerspectiveLifeKeyMigrationTests.AnEarlierReleasesTable_IsSteppedToTheLivesKey_WhileThatReleaseKeepsWritingAsync, PerspectiveLifeKeyMigrationTests.TheProgress_RecordsEachStage_AndASwappedTableIsLeftAloneAsync, PerspectiveLifeKeyMigrationTests.ADatabaseNoInstanceHasRegisteredIn_StartsWithTheLivesGateOpenAsync, PerspectiveLifeKeyMigrationTests.BeforeTheGateOpens_ADelete_IsHeld_AndLandsOnceItOpensAsync, PerspectiveLifeKeyMigrationTests.BeforeTheKeySwap_ANewLifeBesideADeletedOne_IsHeld_AndLandsAfterItAsync, SoftDeleteConvergenceTests.TheRollingDeployEra_AnEarlierReleaseWritesWhileTheKeyMigrationRuns_AndTheStreamConvergesAsync}

Soft delete is Whizbang's from this release ([#3063](https://github.com/whizbang-lib/whizbang/issues/3063)): a
perspective record has [lives](../../fundamentals/perspectives/perspectives-with-actions#a-perspective-record-has-lives),
and each perspective table is keyed by `(id, deleted_id)` instead of `id`. A table this release creates has that key
from the start. A table an earlier release created is moved to it **in steps**, while the earlier release keeps writing,
because the earlier release's upsert names `ON CONFLICT (id)` and would fail against the new key.

**Migration 1350** adds what the steps record and read:

| Object | Holds |
|---|---|
| `wh_perspective_life_keys` | Each perspective table's key migration: the stage it reached (1 columns added, 2 unique index built, 3 checks validated, 4 primary key swapped), when, the attempts and the last error |
| `wh_soft_delete_backfills` | The tables whose model's [`[SoftDeleteMarker]`](../../fundamentals/perspectives/perspectives-with-actions#upgrading-a-model-that-marked-itself-deleted) has been backfilled, so the backfill never runs again |
| `wh_settings` `perspective_lives` | The gate's one-way latch |
| `wh_open_perspective_lives_gate()` | The gate (below) |

Migration 1351 adds `wh_perspective_archived_lives`, the archive of
[deleted records archived on their own](../../fundamentals/perspectives/perspectives-with-actions#retention-of-deleted-records).

### The steps {#perspective-life-key-steps}

1. **At startup** the schema pass adds the two columns to an earlier release's table
   (`deleted_id ... DEFAULT` the all-zero id, and `deleted_at`). Every existing row is a live
   record. PostgreSQL does not write that default into the older rows, so the same transaction
   [makes the table safe to squeeze](./storage-maintenance#squeeze-guard).
2. **The `perspective-life-keys` maintenance step**, each cycle, takes each table one stage further and records the
   stage it reached:
   - adds the two checks `NOT VALID`, so adding them scans nothing;
   - builds a unique index `<table>_lives_key` on `(id, deleted_id)` **concurrently**, dropping and building again an
     index an interrupted build left invalid;
   - validates the checks;
   - once the gate is open, swaps the primary key onto that index (`USING INDEX`), under a 5-second `lock_timeout`, so
     a busy table waits for the next cycle rather than queueing writers behind the swap.
3. A swapped table is left alone, and a table this release created is recorded as already keyed by its lives.

{verified: PerspectiveLifeKeyMigrationTests.AnInterruptedIndexBuild_IsDroppedAndBuiltAgainAsync, PerspectiveLifeKeyMigrationTests.ATableThisReleaseCreated_IsAlreadyKeyedByItsLives_AndRecordedSoAsync, DapperSoftDeleteStoreTests.ATableThatPredatesTheLifeColumns_IsWrittenAndReadAsBeforeAsync, DapperSoftDeleteStoreTests.ALifeWrite_ToATableThatPredatesTheLifeColumns_LandsOnTheLiveRecordAsync}

### The gate {#perspective-lives-gate}

An earlier release knows nothing of lives: it would update a deleted record as if it were live. So moving a record
between lives waits until **every live instance keeps lives**, by the heartbeat-marker mechanism the
[stream order rule](../../fundamentals/event-store/origin-version-order#the-rule-version) uses:

- Each heartbeat of this release writes `perspective_lives_level` 1 in the instance's registry metadata.
- The `perspective-lives-gate` maintenance step calls `wh_open_perspective_lives_gate()` each cycle. It latches
  `perspective_lives` once at least one instance is live and every live instance records level 1 or higher. The latch
  is one-way; only a [lossy rollback](#rolling-back-before-lives) clears it.
- A database no instance has registered in yet starts with the gate open.

| Gate status | Meaning | Logged at |
|---|---|---|
| `closed (n of m live instances keep perspective lives)` | An instance of an earlier release is live, or none is live yet | Debug |
| `opened` | This call latched the gate | Information |
| `open` | Lives are in force and every live instance keeps them | Debug |
| `open (n live instance(s) of an earlier release ...)` | An earlier release started after the gate opened | Debug |

The Information line the opening logs:

```text{title="The lives gate opens" description="Logged once, by the cycle that latched the gate." tests=["PerspectiveLifeKeyMigrationTests.TheLivesGateStep_ResolvedFromTheHost_OpensTheGate_ThroughAConnectionThatNamesNoSchemaAsync"]}
Every live instance keeps perspective lives: soft deletes move records between lives, and perspective tables' keys are swapped to (id, deleted_id) (#3063). This is one-way
```

{verified: HeartbeatRequestStoredFormLevelTests.PerspectiveLivesLevel_IsOne_TheLevelThatKeepsPerspectiveLivesAsync, PerspectiveLifeKeyMigrationTests.TheLivesGateStep_ResolvedFromTheHost_OpensTheGate_ThroughAConnectionThatNamesNoSchemaAsync, PerspectiveLifeKeyMigrationTests.TheLivesGateStep_IsMadeForAHostWithNoLogging_AndRefusesNoServicesOrNoPassAsync}

### What waits {#perspective-lives-what-waits}

Nothing is lost while the steps run; two writes wait:

| Write | Waits until | Why |
|---|---|---|
| A delete, an undelete (any write that moves a record between lives) | The gate opens | An earlier release would apply events to the deleted record |
| A new life beside a deleted record | The table's primary key is swapped | Before the swap the key is `id` alone, so two records of one stream would collide |
| The `[SoftDeleteMarker]` backfill (`perspective-soft-delete-backfill`) | The gate opens | It moves records between lives |

A held write throws `PerspectiveLivesKeyPendingException` ("A perspective write was held until the table's key
migration to (id, deleted_id) and the lives gate allow it."): nothing of it is written, and it lands on a later attempt
once the gate is open or the swap is done. A table without the life columns (a [keyed
model](../../fundamentals/perspectives/keyed-perspectives#deleted-rows)) is never held.

```mermaid{caption="A rolling deploy to lives: the columns are added at startup, the key migration steps each table while the earlier release still writes, and a delete or a new life waits for the gate and the swap." tests=["PerspectiveLifeKeyMigrationTests.AnEarlierReleasesTable_IsSteppedToTheLivesKey_WhileThatReleaseKeepsWritingAsync", "PerspectiveLifeKeyMigrationTests.BeforeTheGateOpens_ADelete_IsHeld_AndLandsOnceItOpensAsync", "PerspectiveLifeKeyMigrationTests.BeforeTheKeySwap_ANewLifeBesideADeletedOne_IsHeld_AndLandsAfterItAsync"]}
sequenceDiagram
    participant E as Instance of an earlier release
    participant N as Instance of this release
    participant S as The service's store
    N->>S: startup: ADD COLUMN deleted_id, deleted_at (every row is live)
    E->>S: upsert ON CONFLICT (id), as before
    N->>S: perspective-life-keys: checks NOT VALID, unique index (id, deleted_id) CONCURRENTLY, VALIDATE
    N->>S: a delete: held, the gate is closed
    Note over E,S: The earlier instance is replaced, or its heartbeat goes stale.
    N->>S: perspective-lives-gate: opened
    N->>S: the held delete lands
    N->>S: perspective-life-keys: primary key swapped USING INDEX
    N->>S: a new life beside a deleted record lands
```

**Replace an instance of an earlier release before its tables take a new life.** An earlier release started after a
table's key is swapped fails its writes to that table, since it names `ON CONFLICT (id)`; it stands down at startup in
any case once lives are in force (below). The same holds for [SQL you
wrote](../../fundamentals/perspectives/perspectives-with-actions#hand-written-sql) against a perspective table.

### Rolling back before lives {#rolling-back-before-lives}

{verified: PerspectiveLivesStandDownTests.OnceLivesAreInForce_TheReleaseBeforeThem_StandsDown_NamingItself_TheReleaseThatKeepsThem_AndTheWaysOutAsync, PerspectiveLivesStandDownTests.TheGate_RecordsLivesOnce_WhicheverCallFindsThemInForceAsync, PerspectiveLivesStandDownTests.WhileLivesAreNotInForce_NothingIsRecorded_SoARollingDeployIsAsItWasAsync, PerspectiveLivesStandDownTests.WithItsLossyRollbackAllowed_TheReleaseBeforeLives_Rolls1350Back_KeysEachTableByIdAgain_AndServesAsync}

Once lives are in force, a release before them stands down at startup, as a release before
[stream order rule 2](../../fundamentals/event-store/origin-version-order#rolling-the-image-back-after-the-switch) does.
The gate records lives in the migration ledger once, as a **lossy** change of the release that keeps them, whose
reverse clears the latch; nothing is recorded while the gate is closed, so a rolling deploy works as before. The
release before lives prints the record's name as the reason it stands down:

```text{title="A release before lives stands down" description="The ledger record a release before lives names when it stands down." tests=["PerspectiveLivesStandDownTests.OnceLivesAreInForce_TheReleaseBeforeThem_StandsDown_NamingItself_TheReleaseThatKeepsThem_AndTheWaysOutAsync"]}
0000_perspective records keep lives since <time>Z: deploy the release that keeps them or newer, or start this image once with Whizbang:Startup:Platform:AllowLossyRollback=true (applied by library <version>, application <version>)
```

Two ways out:

1. **Deploy the release that keeps lives, or a newer one.** Nothing is rolled back.
2. **Roll the schema back with the earlier release:** start its image once with
   `Whizbang:Startup:Platform:AllowLossyRollback=true` (`Whizbang__Startup__Platform__AllowLossyRollback=true`), then
   remove the setting. Its [rollback](../startup/rolling-upgrades#rolling-back) runs 1350's reverse script, which
   **deletes every deleted record** (in the tables and in `wh_perspective_archived_lives`), keys each perspective table
   by `id` again, turns each stream archived as an array of lives back into its live record (the form that release
   restores), and drops the gate, its latch and the two tables. Every live record is kept.

### The model and the catalog agree at startup {#perspective-lives-agree-at-startup}

{verified: PerspectiveLivesAgreementTests.TheStartupStep_RefusesADisagreement_NamingTheTableAndEachSideAsync, PerspectiveLivesAgreementTests.ATableMidwayThroughItsKeyMigration_AgreesWithTheModel_AndTheReadAndTheWriteNarrowAlike_AtEveryStageAsync, PerspectiveLivesAgreementTests.AModelMappedBeforeTheSchemaPassRan_DisagreesWithTheCatalogAsync, PerspectiveLivesAgreementTests.AContextThatMapsNoLives_OverATableThatKeepsThem_DisagreesWithTheCatalog_InsideTheCallersTransactionAsync, PerspectiveLivesAgreementTests.ATableTheDatabaseDoesNotHold_HasNothingToDisagreeOnAsync, GeneratedContextLivesAgreementTests.EveryPerspectiveTableOfAGeneratedContext_KeepsLivesExactlyWhereItsModelMapsThemAsync, PostgresDriverExtensionsTests.Postgres_RegistersThePerspectiveLivesStartupStep_Once_OverEveryRegisteredContextAsync}

Whether a table keeps a stream's records by their life is decided twice: by the writes, from the table's catalog (its
`deleted_id` column and key), and by the reads through Entity Framework, from the context's model (whether it maps the
row's life). They agree whenever the schema pass has run and the model is the generated one. Where they disagree, a read
and a write disagree on which record is live (#3159). Two shapes do:

- **The model maps lives the table does not have**: a model mapped over a table the schema pass has not reached. Every
  read through the model fails while writes go to the table as it is.
- **The table keeps lives the model does not map**: a hand-written context that maps no lives over a table that keeps
  them. A read through the model can take a deleted record for the live one, while a write narrows to the live record.

So the EF Core Postgres driver registers the blocking **`PerspectiveLives`** [startup step](../startup/startup-pipeline#framework-steps),
run on every instance after `Migrate`. For every perspective table of every context the driver registered, it reads
the table's shape from the catalog and compares it with the model. When any table disagrees, it stops startup with
[`PerspectiveLivesDisagreeException`](../diagnostics/perspective-lives-disagree), naming each context, table and side,
and the instance does not become ready. A table the database does not hold is left out, since a context maps every
perspective its assembly declares and a database holds only the tables of those it serves. A table midway through its
[key migration](#perspective-life-key-steps) already has the life columns, so it agrees with a model that maps them at
every stage, and a read and a write narrow alike throughout. The model's live filter is built by the same function the
writes use, so the two narrow with one text.

**Cost.** One catalog read per perspective table, once per start; nothing is written.

## Collective stamping {#collective-stamping}

{verified: CollectiveStampingGateTests.AnUpgradedDatabase_WithAnEarlierReleaseLive_StaysClosedAsync, CollectiveStampingGateTests.AnUpgradedDatabase_OnceEveryLiveInstanceStamps_Opens_AndRecordsStampingOnceAsync, CollectiveStampingGateTests.AnUpgradedDatabase_WithNoLiveInstance_StaysClosedAsync, CollectiveStampingGateTests.OnceOpen_AnEarlierReleaseThatStartsLater_IsReportedAsync, CollectiveStampingGateTests.AFreshDatabase_IsRecordedOnTheGatesFirstCallAsync, CollectiveStampingGateTests.AnApplyCreatedBeforeTheGateOpened_StaysLegacy_AfterItOpensAsync, CollectiveStampingSqlTests.AFreshDatabase_StartsWithStampingInForceAsync}

From this release a collective apply [stamps every record it
reaches](../../fundamentals/messaging/collective-events#stamped-applies-on-replay)
([#3028](https://github.com/whizbang-lib/whizbang/issues/3028)). **Migration 1352** adds the stamp table
(`wh_collective_stamps`, keyed by model, record, life and apply), its `CACHE 1` sequence, the model registry
(`wh_collective_models`), the columns that record each apply's options and fingerprints on
`wh_collective_apply_progress`, the snapshots' `stamp_mark`, and the cursors' `history_changed_at`.

An apply stamps only if every instance that runs its batches stamps: an earlier release's batch would update records
and leave no stamp, and a replay would then read "not reached" for a record live did reach. So stamping starts by a
gate of the same shape as [the lives gate](#perspective-lives-gate):

- Each heartbeat of this release writes `collective_stamping_level` 1 in the instance's registry metadata.
- The `collective-stamping-gate` maintenance step calls `wh_open_collective_stamping_gate()` each cycle, which latches
  `wh_settings` `collective_stamping` once at least one instance is live and every live instance stamps. One-way.
- A new database starts with the gate open.
- **Each apply decides once, when its progress record is created**, whether it stamps. An apply created before the gate
  opened stays unstamped for good, and so does an apply one of whose batches an earlier release ran: a replay folds
  those by [the rule before stamping](../../fundamentals/messaging/collective-events#surviving-a-rebuild).

| Gate status | Meaning | Logged at |
|---|---|---|
| `closed (r of l live instances stamp collective applies)` | An earlier release is live, or none is live yet | Debug |
| `opened` | This call latched the gate | Information |
| `open` | Stamping is in force and every live instance stamps | Debug |
| `open (n live instance(s) of an earlier release do not stamp collective applies)` | An earlier release started after the gate opened | Debug |

```text{title="The stamping gate opens" description="Logged once, by the cycle that latched the gate." tests=["CollectiveStampingGateTests.TheMaintenanceStep_ResolvedFromTheHost_OpensTheGate_ThroughAConnectionThatNamesNoSchemaAsync"]}
Every live instance stamps collective applies: applies created from now on stamp the records they reach (#3028). This is one-way
```

{verified: HeartbeatRequestStoredFormLevelTests.CollectiveStampingLevel_IsOne_TheLevelThatStampsCollectiveAppliesAsync, CollectiveStampingGateTests.TheMaintenanceStep_ResolvedFromTheHost_OpensTheGate_ThroughAConnectionThatNamesNoSchemaAsync, CollectiveStampingGateTests.TheMaintenanceStep_IsMadeForAHostWithNoLogging_AndRefusesNoServicesOrNoPassAsync, CollectiveStampingSqlTests.ABatchAnEarlierReleaseRan_MarksTheApplyUnstamped_AndItStopsStampingAsync}

### Rolling back before stamping {#rolling-back-before-stamping}

{verified: CollectiveStampingGateTests.OnceStampingIsInForce_TheReleaseBeforeIt_StandsDown_NamingItself_AndTheWaysOutAsync}

Once stamping is in force, a release before it stands down at startup, as a release before [lives](#rolling-back-before-lives)
does. The gate records stamping in the migration ledger once, as a lossy change whose reverse clears the latch, and the
release before it names the record:

```text{title="A release before stamping stands down" description="The ledger record a release before stamping names when it stands down." tests=["CollectiveStampingGateTests.OnceStampingIsInForce_TheReleaseBeforeIt_StandsDown_NamingItself_AndTheWaysOutAsync"]}
0000_collective applies stamp since <time>Z: deploy the release that stamps them or newer, or start this image once with Whizbang:Startup:Platform:AllowLossyRollback=true (applied by library <version>, application <version>)
```

The ways out are the same: deploy the release that stamps, or start the earlier image once with
`Whizbang:Startup:Platform:AllowLossyRollback=true`, which clears the stamping latch and runs migration 1352's reverse
script. Stamps written before the rollback are no longer read by that release.

### The later collective migrations {#collective-stamping-migrations}

The rest of collective stamping adds no gate of its own: each migration is written for a fleet where the gate above
decides who stamps, and each has a reverse script.

| Migration | What it adds |
|---|---|
| `1353_ACollectiveApplyCatchesUpARecordThatWasAway.sql` | `wh_collective_absences`, the departure and return functions, and `wh_perspective_cursors.catch_up_pending` ([absences](../../fundamentals/messaging/collective-events#absences)) |
| `1354_ACollectiveModelIsRegisteredWhenItsHostStarts.sql` | `wh_register_collective_models` and `wh_collective_models.retired_at` ([model registration](../../fundamentals/messaging/collective-events#collective-model-registration)) |
| `1355_CollectiveHistoryChangesReadTheSharedRules.sql` | Two functions 1352 redefined, written again to read their shared rules; behavior unchanged |
| `1360_ACollectiveStreamKeepsItsHistoryWhileStampsNeedIt.sql` | The stamps-by-apply index, `collective_stream_id` on the apply record, the collective-stream gate, the loss report, the stamp prune ([stamp retention](../../fundamentals/messaging/collective-events#stamp-retention)) |
| `1361_ACollectiveStampLeavesWithItsHistory.sql` | `wh_collective_stamps_archive` and its apply index: stamps archived with their history |
| `1362_AForcedCollectiveLossIsReportedByTheReplay.sql` | What a replay reads to report a collective an operator [forced away](../../fundamentals/messaging/collective-events#forcing-a-purge) |
| `1363_AnArchiveMovesItsStampsInItsOwnCall.sql` | `wh_archive_stream` moves the stamps itself, for every caller and either store |
| `1364_AnAbsenceKeepsTheCollectivesItsReturnNeeds.sql` | The absence probes the gate and the sweep ask, and the absence prune |
| `1370_ARecaptureDecidesRecordedCollectivesAgain.sql` | `wh_collective_recaptures` and the drift report's `wh_collective_handler_fingerprints` ([recapture](../../fundamentals/messaging/collective-events#recapturing-recorded-decisions)) |
| `1371_LegacyCollectiveAppliesAreSettledOnce.sql` | `wh_collective_legacy_settles` ([settling legacy applies](../../fundamentals/messaging/collective-events#settling-legacy-applies)) |

## Migrations in this release {#migrations-359-364}

| Migration | What it does | In the bootstrap region |
|---|---|---|
| `359_TheLedgerRecordsWhoAppliedEachChange.sql` | Adds `wh_schema_migrations.applied_version_id` and the trigger that keeps it ([who applied each change](#applied-version-id)), read by [the rollback gate](../startup/rolling-upgrades#the-rollback-gate). Rewrites no row | no |
| `360_TheInstanceRowRecordsAnOverriddenIncompatibility.sql` | Adds `wh_service_instances.incompatibility_override` ([the incompatibility override](../startup/rolling-upgrades#the-incompatibility-override)) | yes |
| `361_RecursiveDocumentsStoredWhole.sql` | Changes nothing; its ledger row marks a database migrated by a release that stores recursive perspective models whole, which [the rebuild notice](../../fundamentals/perspectives/rebuild#recursive-models-after-upgrade) reads | no |
| `362_TheHeartbeatStartsAtRegistration.sql` | `wh_record_startup_heartbeat`, [the startup beat](../startup/startup-status#the-startup-beat) | yes |
| `363_EveryExitIsRecorded.sql` | `wh_instance_exits` and `wh_record_instance_exit` ([the exit record](../startup/instance-exits#the-exit-record)); `last_heartbeat_at` and `liveness_window_seconds` on `wh_instance_evictions`; `record_heartbeat` and `cleanup_stale_instances` record the reaper | yes |
| `364_InstanceExitRetentionIsASetting.sql` | `wh_record_instance_exit` reads `wh_settings.instance_exit_retention_days` (30 days when unset) instead of a fixed 30 days | yes |
| `385_StoredFormConversionsRecordWhoAppliedThem.sql` | Adds `applied_library_version` and `applied_application_version` to `wh_stored_form_migrations` and `wh_perspective_forms`, so [the rollback gate](../startup/rolling-upgrades#the-rollback-gate) counts stored-form conversions. Rewrites no row. Irreversible | yes |
| `386_TheLedgerRecordsHowToReverseEachChange.sql` | Adds `wh_schema_migrations.reversal` and `down_sql` ([how a migration is reversed](#how-a-migration-is-reversed)), and redefines 359's trigger so a re-apply that records no reversal clears the old one. Irreversible | no |
| `404_AnsweredRowsAreRecheckedFirst.sql` | Redefines `wh_integrity_claim_ledger_recheck` so rows whose repair was answered are re-checked first, and adds the partial index `idx_integrity_ledger_answered_unrechecked` ([answered rows are re-checked first](../../resilience/stream-integrity#answered-rows-are-rechecked-first)). Reversible | no |
| `405_TheLedgerCountsWhatItOpensAndCloses.sql` | Gives each integrity ledger function a counting form and keeps the existing names as wrappers that answer as before, adds `wh_integrity_ledger_backlog`, and heals unscoped buckets in the batch heal ([repair backlog and ETA](../../resilience/stream-integrity#repair-backlog-and-eta)). Reversible | no |
| `406_LedgerGaugesSplitBucketsByKind.sql` | Adds four columns at the end of `wh_integrity_ledger_gauges`, the unhealed buckets by kind ([unhealed buckets by kind](../../resilience/stream-integrity#unhealed-buckets-by-kind)). Reversible | no |
| `407_IntegrityCompletionIsReportedDirectly.sql` | Adds `wh_integrity_known_origins.last_commit_sequence`, the per-minute tally `wh_integrity_ledger_tally` and its two functions ([derived completion meters](../../resilience/stream-integrity#derived-completion-meters)). Lossy: the reverse drops the tally's minutes and the kept watermarks, which the next ticks and checkpoints rebuild | no |
| `408_ASealFallsOnlyAsFarAsARewriteReached.sql` | Adds the origin rewrite log `wh_integrity_origin_rewrites`, its two settings and `wh_integrity_seal_guard`; the generation moves only after a rewrite of the origin's own lane ([a rewrite lowers a seal only as far as it reached](../../resilience/stream-integrity#rewrite-floor)). Lossy: the log, its settings and the new guard are dropped, seals are kept, and the next generation change resets them as before | no |
| `409_RepairedEventsRunOnlyReceptorsThatNeverRan.sql` | Adds the handled ledger `wh_receptor_handled` (partitioned by event id), its coverage, lookup and sweep, and records each processed event in `process_inbox_completions` ([repaired events and receptors](../../resilience/stream-integrity#repaired-events-and-receptors)). Lossy: the ledger and its coverage are dropped, and a later forward run starts coverage afresh, so nothing reads the lost records as complete | no |
| `430_BloatIsMeasuredWithItsToast.sql` | Adds `wh_estimate_table_bloat` (the worse of the heap and its TOAST relation, null-weighted widths) and `wh_table_rewrite_queue_status`; `wh_tables_needing_rewrite` applies [the post-rewrite floor](storage-maintenance#post-rewrite-floor), and `wh_measure_table_bloat_approx` measures the TOAST relation too ([how bloat is measured](storage-maintenance#bloat-heap-and-toast)) | no |
| `440_LedgerSweepsAreBoundedAndReturnDrainedDefaults.sql` | Redefines `reap_unbounded_ledgers`: each looping task stops after `ledger_sweep_max_batches` batches and says `capped`, and a drained default partition is truncated ([drained default partitions](../../fundamentals/workers/maintenance-steps#drained-default-partitions)) | no |
| `441_MetadataHistoryConversionReportsWhatIsLeft.sql` | Adds `wh_metadata_history_remaining` and the `convert_metadata_history` task of `wh_pending_reclamation` ([what is left](../../data/event-store#history-conversion-remaining)) | no |
| `442_EphemeralPointerPruneDrainsItsBacklog.sql` | Redefines `prune_ancient_ephemeral_pointers` to prune at most `ephemeral_pointer_prune_batch_size` a call and stay due while a backlog remains, and adds its pending task ([pruning ancient pointers](../../fundamentals/events/ephemeral-events#pruning-ancient-pointers)) | no |
| `443_TheLifecycleLedgerLetsGoOfEphemeralStreams.sql` | Adds `_wh_stream_lifecycle_settle`, the one-time release `wh_stream_lifecycle_release_ephemeral_batch` and its two settings, and settles the streams `wh_ephemeral_history_apply` reclassifies ([ephemeral streams leave the ledger](../../fundamentals/events/stream-end-of-life#ephemeral-streams)) | no |
| `444_HistoricalAuditRecordsBecomePointers.sql` | Adds `wh_audit_body_apply` and the `convert_audit_record_bodies` pending task ([records written before the pointer default](../../fundamentals/events/system-events#audit-body-conversion)); lossy to reverse, since removed bodies are not restored | no |
| `445_RowCapsPartitionByAModelProperty.sql` | Adds `_wh_row_cap_partition` and routes the row-cap target collection and sweep through it ([per-property caps](../../fundamentals/perspectives/row-retention#per-property-caps)) | no |
| `544_DictionaryMembersStoredAsPairs.sql` | Adds `_wh_dictionary_pairs` and `wh_dictionary_pairs_at`, which the stored-form phase calls to rewrite a dictionary stored as a JSON object to an array of key/value objects ([rows written by an earlier release](../../fundamentals/perspectives/dictionary-members.md#stored-form-rewrite)). Reversible: the functions are dropped, and rows already converted stay converted | yes |

## Upgrade notes {#upgrade-notes}

Notes for upgrading a running deployment to this release. Each links to the page with the details.

- **Upgrades from releases before #1681 no longer re-run every older migration.** The first start recognizes the hashes
  those releases recorded and rewrites them without running anything; only a file whose content really changed runs.
  A database that already went through the re-run needs nothing. See
  [Upgrading from a release before #1681](#upgrading-from-before-1681).
- **Perspectives whose models are recursive must be rebuilt after upgrading; the startup log names them.** Earlier
  releases kept only the first level of a recursive member (a tree node's `Children`, for example) on the Entity
  Framework driver, and dropped every level below it on write with no error. This release stores such a model whole,
  so new writes keep every level, but rows written before the fix hold only the first level and nothing in the database
  can restore the rest. Nothing is rebuilt automatically. On the first start against a database an earlier release
  migrated, the instance doing the schema work logs one Warning per such perspective whose table holds rows (EventId
  2112, `RecursivePerspectiveNeedsRebuild`), naming the perspective and its table; [rebuild](../../fundamentals/perspectives/rebuild#recursive-models-after-upgrade)
  each one it names.
- **A rollback with nothing migrated since now serves**, and one after a newer version applied a change stands down
  naming the change. See [the rollback gate](../startup/rolling-upgrades#the-rollback-gate).
- **A rollback after a newer version applied only reversible changes now rolls the schema back** at start, on the
  instance doing the schema work; a change that would discard data needs `Whizbang:Startup:AllowLossyRollback=true`,
  and an irreversible one (every migration before this release, every stored-form conversion, every Dapper perspective
  change) still stands down. See [rolling back](../startup/rolling-upgrades#rolling-back).
- **A migrator that reports no progress for longer than its stall limit lets its role lapse**, so another instance
  takes the schema work over. The default (the schema command budget plus the progress window, 12 minutes) needs no
  setting. See [a stuck migrator loses its role](#a-stuck-migrator-loses-its-role).
- **A new database reads as current on its second start**, where it used to run a pass it did not need until its
  third. See [Current](../startup/rolling-upgrades#current).
- **An evicted instance exits with code 3**, a capability that is not ready exits with code 4 (it was 1), and the
  killswitch's stop ends the process. See [Instance Exits](../startup/instance-exits).
- **A repaired event no longer runs every receptor.** Stream-integrity repair now delivers a repaired event state only
  unless the receptor is declared `[RunOnRepair]` and the handled ledger (migration 397) proves this service never
  handled it. A receptor that should converge state from repaired events, and is idempotent, adds `[RunOnRepair]`. See
  [repaired events and receptors](../../resilience/stream-integrity#repaired-events-and-receptors).
- **Repair answers bundle across streams.** Finish the rollout of a requesting service before its next repair cycle:
  an instance on an earlier release that receives a stream-spanning answer requested by an upgraded instance files its
  children under the answer's session key. See
  [only a requester that asks gets the new shape](../../resilience/stream-integrity#accepts-stream-spanning-bundles).
- **Dictionaries in perspective documents are stored as arrays of key/value objects** (migration 544). The first
  start rewrites each dictionary an earlier release stored as a JSON object, in an opaque document or a promoted
  jsonb column. SQL, views or indexes of your own that read a dictionary with an object path
  (`data->'Tags'->>'x'`) must read the pairs instead (`data->'Tags' @> '[{"Key":"x"}]'`). WHIZ810 is retired. See
  [upgrading](../../fundamentals/perspectives/dictionary-members.md#upgrading).
- **An app signal published inside a transaction is delivered on commit.** A custom `ISignalTopicTransport`
  implements the new `PublishTopicAsync` overload. See [transactional publish](../../fundamentals/work-coordinator/app-signals#transactional-publish).

## Pre-v1.0 Note

During pre-v1.0 development, migrations are **mutable** -- edit SQL files in place rather than creating new migration files. The hash tracking system handles re-execution automatically when content changes.

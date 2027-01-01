---
title: Writing SQL migrations
order: 9
---

# Writing SQL migrations

The PostgreSQL migrations in `src/Whizbang.Data.Postgres/Migrations/` are the single source of truth for the
framework schema. Both drivers run the same embedded files on every startup: the Dapper driver through
`PostgresSchemaInitializer`, and the EF Core driver through the generated `EnsureWhizbangDatabaseInitializedAsync`.
Each file is tracked by its content hash, so an unchanged file is skipped and a changed file runs again (see
[Migration Tracking](../../v1.0.0/operations/infrastructure/migrations.md)). The full list of authoring rules is kept
next to the files, in `Migrations/README.md`. This page describes how a migration names the schema it works in,
because that is where the two drivers differ.

## How each driver substitutes the schema

A migration writes the service schema as the placeholder `__SCHEMA__` and qualifies every framework object with
it (`__SCHEMA__.wh_inbox`). The drivers replace the placeholder differently:

| Driver | `__SCHEMA__` becomes | Other rewriting |
|---|---|---|
| Dapper | the bare schema name, for example `api` | none |
| EF Core | the quoted identifier, for example `"api"` | qualifies a fixed list of legacy framework names that a migration wrote bare |

The EF Core driver's qualification (`MigrationSchemaQualifier`) exists for the oldest migrations, which
referenced some framework tables without the placeholder. It is a safety net, not the contract: a new migration
qualifies every name itself.

## The qualification rewrites code only

`MigrationSchemaQualifier` qualifies a framework name only where SQL names an object. It walks the migration
the way the PostgreSQL lexer does and leaves the following exactly as written:

- string literals, including escape strings (`E'...'`) and doubled quotes (`'it''s'`);
- quoted identifiers (`"wh_inbox"`);
- line comments (`-- ...`) and block comments, including nested ones (`/* ... /* ... */ ... */`).

The body of a dollar-quoted string (`$$ ... $$` or `$tag$ ... $tag$`) is treated as code, because a function or
`DO` body holds real table references that must be qualified. The literals and comments inside that body are
protected in turn. A positional parameter such as `$1` is not a dollar quote.

Before this rule, the EF Core driver also rewrote literals. A guard written `table_name = 'wh_inbox'` became
`table_name = '"api".wh_inbox'`, a value that no catalog row holds. Comparisons against stored values, such as
the dead-letter `source_table`, and advisory-lock keys derived from table names changed in the same way.

## A catalog lookup names its own schema

A guard that asks `information_schema` or a `pg_*` catalog whether a table, column or index already exists must
ask about the schema that its DDL alters. A function that finds tables at run time must do the same. The schema
is written as:

```sql
replace('__SCHEMA__', '"', '')
```

This expression produces the bare schema name under both drivers, so it compares equal to
`information_schema.table_schema`. A table can also be reached through `to_regclass('__SCHEMA__.wh_x')`.

Three forms are not permitted:

- **`current_schema()`.** It returns the first schema on the caller's `search_path`. On the EF Core driver's
  connection, and on any pooled runtime connection, that is `public`, whatever schema the service owns.
- **`'__SCHEMA__'` compared as text.** The EF Core driver substitutes the quoted form (`'"api"'`), which no
  catalog row equals.
- **A lookup by table name alone.** In a shared database it can answer for another service's table.

```sql{
title: "A guard that names its own schema"
description: "The catalog guard compares against the substituted schema, so it finds the column on a re-run under either driver; ADD COLUMN IF NOT EXISTS needs no guard."
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["migrations", "schema", "guards", "ef-core"]
}
-- Correct: the guard asks about the schema the DDL alters.
IF NOT EXISTS (
  SELECT 1 FROM information_schema.columns
  WHERE table_schema = replace('__SCHEMA__', '"', '')
    AND table_name = 'wh_inbox'
    AND column_name = 'source_service_id') THEN
  ALTER TABLE __SCHEMA__.wh_inbox ADD COLUMN source_service_id UUID;
END IF;

-- Simpler where it applies: no catalog guard at all.
ALTER TABLE __SCHEMA__.wh_inbox ADD COLUMN IF NOT EXISTS source_service_id UUID;
```

Where `ADD COLUMN IF NOT EXISTS` or another idempotent statement can express the change, it is preferred to a
catalog guard.

### Why the rule matters

Each of the forbidden forms makes a guard read "not there yet" for a service whose EF Core context has a schema of
its own. On an empty database that answer is true, so every first run passes, and every test that migrates into
`public` passes as well. The failure appears when a migration runs again over a database that already holds what
its earlier text created. The ledger re-runs a file whose content hash changed, so this happens on upgrade
whenever a shipped file differs between the two releases. The guarded DDL then fails, for example with
`42701: column "source_service_id" of relation "wh_inbox" already exists`, or a repair silently does nothing. A
run-time function that asks `current_schema()` looks for its tables in `public`.

## Catalog existence checks inside a transaction {#catalog-existence-checks}

A name lookup (`to_regclass`, `to_regprocedure`, a `'x'::regclass` cast) is answered from the session's catalog cache,
and a session takes in other sessions' catalog changes only when a transaction starts, when a statement opens a
relation, or when the parser fails to resolve a name. So inside one transaction, a lookup can keep a stale answer when
all three of these hold:

- the same name was looked up earlier in the same transaction;
- another session then committed a create, drop or rename of it;
- no statement between that commit and the second lookup opened a relation (an advisory lock, a sleep or a client
  round trip does not count).

Measured on PostgreSQL 17, `to_regclass` kept answering "missing" for a table another session had created, and
"present" for one it had dropped. A read of `pg_class`, `pg_proc` or `pg_namespace` uses the statement's snapshot
instead, which a read committed statement takes fresh, so it sees the commit.

The rule for a new check, in C# or SQL:

| Situation | Check with | Reason |
|---|---|---|
| A method takes its caller's connection, which may carry an open transaction, and turns the answer into a decision. | A catalog read: `CatalogPresence.RelationExistsAsync` for a relation, a `pg_proc` join for a function. | A stale answer here skips or repeats DDL, or names the wrong tables for a schema pass, with nothing to say it happened. |
| The lookup is the first of its name in a transaction of its own: an autocommit statement, a single-command `DO` block, a function one statement calls, a migration step. | A name lookup is fine. | Nothing earlier in the transaction cached the name, so the answer is fresh. |
| A stale answer can only fail toward the safe side: it runs an idempotent statement, refuses and retries next cycle, or raises. | A name lookup is fine; say so in a comment. | The worst outcome is a repeat of work that is safe to repeat. |
| A statement of the same call that opens a relation always runs before the lookup. | A name lookup is fine, with a test that locks the ordering. | Opening the relation refreshes the cache first. |

A test of a site that reads the catalog opens a transaction, looks once, commits the change from a second connection,
and looks again. It fails with the name lookup and passes with the catalog read.
{verified: SchemaBootstrapPhaseTests.InsideATransaction_ToRegclassMissesATableAnotherSessionCommitted_WhereAPgClassReadSeesItAsync, ManagedSchemaReconcilerTests.InsideATransactionThatBeganBeforeTheLedgerWasCommitted_NamesTheTableForRebuildingAsync, MigratorWatchTests.InsideATransactionThatBeganBeforeTheRoleObjectsWereCommitted_SeesTheMigratorAsync}

- [`SchemaBootstrapPhaseTests.InsideATransaction_ToRegclassMissesATableAnotherSessionCommitted_WhereAPgClassReadSeesItAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/SchemaBootstrapPhaseTests.cs)
  is the control: it fails if a server release stops showing the stale answer, which would make the rule unnecessary.
- [`ManagedSchemaReconcilerTests.InsideATransactionThatBeganBeforeTheLedgerWasCommitted_NamesTheTableForRebuildingAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/ManagedSchemaReconcilerTests.cs)
  locks the managed-object ledger check, which now reads `pg_class` (#2038). The check is public, takes its caller's
  connection, and decides whether a start can skip the schema pass.
- [`MigratorWatchTests.InsideATransactionThatBeganBeforeTheRoleObjectsWereCommitted_SeesTheMigratorAsync`](https://github.com/whizbang-lib/whizbang/blob/develop/tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/MigratorWatchTests.cs)
  locks the migrator watch, which now reads `pg_proc` for the role functions it calls. It was kept as a name lookup
  while a session-lock probe read `pg_locks` before it; with no duty held by a lock that probe is gone, and the test
  fails on a `to_regprocedure` check.

Every other `to_regclass` and `::regclass` site in the library, generated SQL and migration functions was audited in
#2038 and kept for one of the reasons above. The per-site verdicts are in
[`ai-docs/catalog-existence-checks.md`](https://github.com/whizbang-lib/whizbang/blob/develop/ai-docs/catalog-existence-checks.md). No migration changed.

## Numbering and order {#numbering-and-order}
{verified: MigrationFileOrderTests.AFourDigitNumber_SortsAfterEveryThreeDigitNumberAsync, MigrationFileOrderTests.NamesSharingANumber_KeepTheirNameOrderAsync, MigrationFileOrderTests.ANumberWrittenWithMoreLeadingZeros_IsTheSameNumberAsync, MigrationFileOrderTests.EveryShippedMigration_KeepsThePositionItAlreadyHadAsync, MigrationFileOrderParityTests.BothDrivers_OrderEveryPairOfNamesTheSameWayAsync, MigrationOrderSourceGuardTests.EveryListOfMigrations_IsOrderedByTheOneRuleAsync, MigrationOrderSourceGuardTests.NothingReadsAMigrationNumberAsThreeDigitsAsync, MigrationOrderSourceGuardTests.NoMigrationNameIsComparedOrSortedAsTextAsync}

Migrations run **in the order of the number their file name starts with, then by the whole file name**. A number past
999 simply has four digits: `1006_APendingCountReadsAtMostItsCap.sql` runs after `993_...`, and `1016_...` after
`1008_...`.

- **Below 1000, keep the number zero-padded to three digits** (`045_`, not `45_`). A number written with more leading
  zeros is the same number, so it would collide.
- **Keep each number unique.** Ten numbers that shipped before the guard are shared (`040`, `042`, `106`, `200`, `213`,
  `410`, `411`, `557`, `906`, `994`); those keep their file-name order, as they always ran. A guard fails on any other
  number two files share, and on a listed one that no longer is
  {verified: MigrationNumberUniquenessGuardTests.EveryMigrationNumber_NamesOneMigration_SaveTheCollisionsThatShippedBeforeTheGuardAsync}.
  Two branches that each take the next number collide when both merge, so check the number again after merging.
- **Do not renumber** a shipped migration, except to resolve such a collision, and then only through
  `MigrationFileRenames`, which carries a database's ledger row over to the new name so the file is not applied again
  ([a renumbered migration](/v1.0.0/operations/infrastructure/migrations#a-renumbered-migration)). The second `1176`
  became `1177` that way.
- **A reverse script stays beside its forward script**: `1007_X.down.sql` orders with `1007_X.sql`.

Ordering was lexicographic on the whole file name until four-digit numbers arrived, which would have put `1006_`
between `099_` and `100_`. Every shipped three-digit number is zero-padded, so for them the two orders are the same and
no database sees a shipped migration move; a test holds every shipped file to the position it already had.

There is **one rule**, in two copies: `MigrationFileOrder` orders migrations at run time, and the EF Core generator,
which runs as an analyzer and cannot reference the runtime assembly, uses `MigrationResourceOrder`. A parity test
fails when the two disagree on any pair of names, and a source guard fails when anything lists migrations in another
order, compares migration names as text, or reads a number as exactly three digits (match it as `(\d{3,})_`, never
`(\d{3})_` or the first three characters).

## Shipped migrations, new migrations and run-time functions

A migration that has shipped is not edited; a change goes in the next-numbered file. The rule above is therefore
applied in three ways:

- **Shipped migrations.** Several shipped guards compare `table_schema = current_schema()`. The EF Core runner
  makes them correct without editing them: it runs each migration, and the bootstrap regions, with `search_path`
  set to the migrated schema for that migration only (`MigrationSearchPath`, transaction-local and restored
  afterwards). Inside a migration, `current_schema()` is then the schema the migration alters. The Dapper driver
  needs no setting, because it takes its schema from `current_schema()`.
- **New migrations.** A file written after the last shipped one names its schema in every catalog lookup, as
  shown above, and does not rely on the runner's `search_path`.
- **Run-time functions.** A function runs later, on a pooled connection that the runner's setting never reaches.
  When the latest definition of a function asks the caller's schema, the function is redefined whole in a new
  migration that names its schema. Migration 213 did this for the seven functions that needed it.

## A function's result never changes under its name {#a-functions-result-never-changes-under-its-name}

Earlier migrations run again over a schema the later ones already migrated: a replay of every file starts each
function's first definer against its latest definition, and an upgrade re-runs any file whose hash changed. PostgreSQL
refuses a `CREATE OR REPLACE FUNCTION` that changes an existing function's result (`42P13 cannot change return type of
existing function`), so an earlier definer that creates the function with another result, and does not drop it first,
fails that re-run.

A function that must return something new therefore gets a new name, named for what it returns, and the existing
function keeps its result and its behavior. Callers move to the new name. The old function keeps answering a service on
the previous release during a rolling deploy. Migration 454 did this for the two redelivery reconciles: the forms that
also count copies settled as satisfied are `wh_reconcile_redelivered_bundle_counting_satisfied` and
`wh_reconcile_redelivered_bundles_counting_satisfied`, and `wh_reconcile_redelivered_bundle_by_first_hop` and
`wh_reconcile_redelivered_bundles` are unchanged.

| Choice | Reason | Verified |
|---|---|---|
| A changed result is a new function name, not a widened row under the old one. | Every earlier definer of the old name was written without a drop, and shipped files are never edited, so only a new name keeps every replay and every re-run working; the old name also keeps the previous release working during a deploy. | {verified: MigrationResultTypeReRunGuardTests.EveryDefinerWhoseResultDiffersFromTheLatest_DropsTheFunctionFirstAsync, MigrationResultTypeReRunGuardTests.TheGuard_FindsResultsThatChanged_AndEveryReviewedEntryIsStillOneAsync, NamedSchemaMigrationReplayTests.EveryMigrationReRunsOverItsOwnEarlierRunAsync} |

## Instance and role tables, and functions in the bootstrap closure {#bootstrap-closure-rules}

Some migrations hold `-- @whizbang:bootstrap-begin` / `-- @whizbang:bootstrap-end` regions. The marked regions of
every migration, in order, are the
[bootstrap closure](../../v1.0.0/operations/infrastructure/migrations.md#what-the-closure-carries) that every instance of
the EF Core driver applies in Preflight, before the election and the main pass. Two authoring rules follow from it.

**A new column on an instance or role table goes in a bootstrap region.** Registration, the electors, the heartbeat
and the eviction fence use `wh_service_instances`, `wh_instance_evictions`, `wh_instance_capabilities`,
`wh_role_assignments` and `wh_role_candidates` in Preflight and Elect,
before the main pass, so a column only the main pass adds is missing there on every fresh database. That is how a
fresh database's instance row once recorded no startup stage until Converge; migration 277 moved every such column
into the closure. Inside the region the column is:

- **catalog-checked:** added only when `pg_attribute` says it is missing, because `ADD COLUMN IF NOT EXISTS` takes an
  ACCESS EXCLUSIVE lock even when the column exists, and running instances use these tables on every heartbeat;
- **described in the same block:** the closure is the only place that adds the column on a database it brought up,
  so a `COMMENT ON COLUMN` anywhere else may never run.

```sql{
title: "A column on an instance table, in a bootstrap region"
description: "The column is added only when the catalog says it is missing, so an existing database takes no table lock, and it is described in the block that adds it."
category: "Configuration"
difficulty: "ADVANCED"
tags: ["migrations", "bootstrap", "schema", "locking"]
}
-- @whizbang:bootstrap-begin
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_attribute
                 WHERE attrelid = to_regclass('__SCHEMA__.wh_service_instances')
                   AND attname = 'example_column'
                   AND NOT attisdropped) THEN
    ALTER TABLE __SCHEMA__.wh_service_instances ADD COLUMN IF NOT EXISTS example_column TEXT;

    COMMENT ON COLUMN __SCHEMA__.wh_service_instances.example_column IS
      'What the column holds and who writes it.';
  END IF;
END $$;
-- @whizbang:bootstrap-end
```

**A migration that redefines a closure function carries the new definition into a region of its own.** The closure
is applied again whenever its hash changes, before the main pass. When the latest definition of a function lives
outside a region, the closure puts the older body back on every database it reaches, while the ledger skips the file
that held the newer one. Migration 198 marked its redefinition of 184's `wh_end_lapsed_bridge` for this reason. The
same holds in the other direction: a function the closure creates early is copied from its latest migration word for
word, as 277 copies 231's `wh_record_startup_stage`, so the closure makes it exist earlier and never makes it do
something else.

## Declaring how a migration is reversed {#declaring-how-a-migration-is-reversed}

An older version that starts against a database a newer version migrated
[rolls back](../../v1.0.0/operations/startup/rolling-upgrades.md#rolling-back) only what the newer version recorded how
to reverse ([how a migration is reversed](../../v1.0.0/operations/infrastructure/migrations.md#how-a-migration-is-reversed)).
So every migration numbered after 384 declares its kind in its header:

```sql{
title: "A migration declares how it is reversed"
description: "One of three kinds, optionally followed by why, in the migration's header."
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["migrations", "rollback", "reversal"]
}
-- Reversal: reversible
-- Reversal: lossy (reversing it drops the column the newer version filled)
-- Reversal: irreversible (it rewrites stored rows, which nothing converts back)
```

| Kind | When | What ships beside it |
|---|---|---|
| `reversible` | Undoing it loses nothing: an added index, an added function, an added table no row has reached yet | `NNN_Name.down.sql` |
| `lossy` | Undoing it discards data the newer version wrote: dropping a column or a table it added. A rollback across it runs only when the operator sets `Whizbang:Startup:AllowLossyRollback` | `NNN_Name.down.sql` |
| `irreversible` | It cannot be undone: a data rewrite, for example | Nothing |

The reverse script sits in `Migrations/` beside its migration, named like it with `.down.sql`, and uses the same
placeholders (`__SCHEMA__` and the [constants](../../v1.0.0/operations/infrastructure/migrations.md#constants)), which
are substituted exactly as the forward text's are. It is embedded under `MigrationReversals`, so no forward-migration
reader ever applies it, and the version that applies the migration stores the rendered script in the ledger. The
script undoes the migration's effect and nothing else; it does not touch the ledger, which the rollback updates itself.
Write the newest-first order in mind: a rollback runs every newer version's reverses before this one.

Choose `irreversible` when in doubt. An irreversible migration costs an operator a stand-down with an error naming it;
a reverse that does not really undo its migration costs a schema that matches no version, silently.

Migrations 385 and 386 declare `irreversible`: they ship with the release that first runs reversals, so no rollback
ever crosses them. Every migration through 384 predates the declaration and counts as irreversible; adding a reverse
for one is optional follow-up work.

## Batch statements reach other tables by key {#batch-statements-reach-other-tables-by-key}

A run-time function given a batch of keys (an array of stream ids, a set of rows it just locked) must read in
proportion to that batch, never to the tables it consults. A join, an anti join, an `EXISTS`, a `NOT EXISTS` or an
`UPDATE ... FROM` written over a batch does not guarantee that: they are plan choices, and when the batch is a few
percent of a table the planner judges a full scan and a hash as cheap as one probe per key. The cost then grows with
the backlog or the history the table holds, and a cached generic plan may choose differently from the first one, so
what runs depends on the connection's history. No statistics fix it. The perspective work-queue calls read their whole
queue this way until migration 536 (see
[the claim loop](../../v1.0.0/fundamentals/work-coordinator/claim-loop.md#perspective-calls-priced-by-the-batch)).

A statement over a batch therefore reaches every other table through one of three constructions the planner cannot
turn into a scan of that table:

- **A `LATERAL` subquery with `LIMIT 1`.** The planner cannot flatten it into a join, so it runs as one index probe
  per row of the batch.
- **A scalar subquery with `LIMIT 1` in a `WHERE`.** It is never turned into a join and never hashed. Only `EXISTS`
  and `IN` sublinks get a hashed alternative, and a `LIMIT 1` inside `EXISTS` is simply removed, so write
  `(SELECT 1 FROM ... LIMIT 1) IS NULL`, not `NOT EXISTS (...)`.
- **The batch as an index condition, `key = ANY(ARRAY(SELECT ... FROM <cte>))`,** for the rows an `UPDATE`, a
  `DELETE` or a lock must reach. The planner estimates it at a handful of keys whatever the batch holds.

```sql{
title: "Reaching other tables one key at a time"
description: "A batch of work rows reaches the event store by a LATERAL probe, the pending check is a scalar subquery, and the update reaches the locked rows as an index condition."
category: "Configuration"
difficulty: "ADVANCED"
tags: ["migrations", "performance", "query-plans", "batch"]
}
WITH eligible AS (
  SELECT pe.event_work_id
  FROM __SCHEMA__.wh_perspective_events pe
  CROSS JOIN LATERAL (
    SELECT es.commit_sequence
    FROM __SCHEMA__.wh_event_store es
    WHERE es.event_id = pe.event_id
    LIMIT 1
  ) es
  WHERE pe.stream_id = ANY(p_stream_ids)
    AND (pe.instance_id IS NULL OR pe.lease_expiry < p_now) IS TRUE
    AND (
      SELECT 1 FROM __SCHEMA__.wh_outbox o
      WHERE o.stream_id = pe.stream_id AND o.processed_at IS NULL
      LIMIT 1
    ) IS NULL
  FOR UPDATE OF pe SKIP LOCKED
)
UPDATE __SCHEMA__.wh_perspective_events pe
SET lease_expiry = p_lease_expiry
WHERE pe.event_work_id = ANY(ARRAY(SELECT e.event_work_id FROM eligible e));
```

**A test that must not drive the plan is written `(...) IS TRUE`.** A lease test such as
`pe.instance_id = p_instance_id AND pe.lease_expiry > p_now` is otherwise eligible as an index condition, and as a
range over a lease index it reads every row the instance holds or every lapsed row, which during a fan-out is the whole
backlog. Wrapped in `IS TRUE` it stays a filter on the rows the batch's own keys found, with the same result.

**A cost test measures growth, at two depths, on a database the test owns.** One measurement proves nothing about
growth, so the test measures the call over a backlog and a history of one size and again over four times both, with a
batch the size the worker hands it, under the plan made for the call's arguments and under the generic plan. It fails
when the deeper call reads more than the shallower one plus one row per key of the batch, and when either reads more
than a stated number of rows per key. It counts rows read by its own backend, not shared buffers (see
[Cost tests count rows, not buffers](testing-a-new-engine.md#cost-tests-count-rows-not-buffers)), and runs alone
(`[NotInParallel]`) on its own database, so it measures the statement and nothing else.

| Choice | Reason | Verified |
|---|---|---|
| A batch statement reaches other tables only by `LATERAL ... LIMIT 1`, a scalar subquery with `LIMIT 1`, or `= ANY(ARRAY(...))`. | Joins, anti joins, `EXISTS` and `UPDATE ... FROM` over a batch let the planner choose a scan and a hash whose cost grows with the table, not the batch. | {verified: PerspectiveWorkQueueBacklogCostSqlTests.AcquireOrphanedPerspectiveWork_ReadsWhatItLeases_NotTheBacklogAsync, PerspectiveWorkQueueBacklogCostSqlTests.LeaseClaimedStreams_ReadsWhatItsBatchHolds_NotTheLedgerAsync, PerspectiveWorkQueueBacklogCostSqlTests.GetStreamEvents_ReadsWhatItsBatchHolds_NotTheBacklogAsync, PerspectiveWorkQueueBacklogCostSqlTests.CompletePerspective_ReadsWhatItsBatchHolds_NotTheBacklogAsync, PerspectiveWorkQueueBacklogCostSqlTests.CleanupCompletedStreams_ReadsWhatItsBatchHolds_NotTheBacklogAsync} |

## A rule written once is an inlinable STABLE helper {#inlinable-stable-helpers}

When a rule is read by several functions, and some of them are on a hot path, write it once as a small SQL helper the
planner inlines, and have every caller ask it (#3154, #3156 to #3158: `wh_collective_apply_passed`, `wh_unsettled_from`,
`wh_arrived_unsettled`, `wh_epoch_of`, `wh_epoch_start`, `wh_collective_follows_start`). The last was first declared
`IMMUTABLE` and changed to `STABLE` for the reason below. An inlined helper costs its callers nothing: the planner
writes its expression into each caller's plan, so each plan is the plan the inline text had, and nothing calls the
helper at run time. A helper is inlined only when it is:

- `LANGUAGE sql`, with one expression (a single `SELECT` of an expression, no `FROM`);
- **`STABLE`, not `IMMUTABLE`**;
- not `STRICT`, and with no `SET` clause.

Change any of these and every caller calls it, once per row.

**Why `STABLE` and not `IMMUTABLE`.** A pure helper looks `IMMUTABLE`, but PostgreSQL treats an `IMMUTABLE` function
whose arguments are all constants as something to evaluate at plan time: it calls the function to fold it, reading its
SQL anew each time, instead of inlining it. PL/pgSQL's first plans of a statement bind its variables as constants, so a
caller in PL/pgSQL calls an `IMMUTABLE` helper during planning on every first execution. The first version of the epoch
grid helpers was `IMMUTABLE` and measured six calls in one closure and re-check; declared `STABLE`, they are always
inlined and their arithmetic then folds with no call. A `STABLE` helper may also depend on session settings, which an
interval subtracted from a `timestamptz` does (the settle instant depends on the time zone).

**Prove it with a call count, through every path.** Each helper has a test that runs every caller with
`track_functions = 'all'` for its own transaction (`InlinedFunctionCalls`) and asserts the helper was called zero times
while its callers were called. A test that checks only that the answers agree would pass while every row paid for a
call.

| Choice | Reason | Verified |
|---|---|---|
| A rule several functions read is one helper, with a guard that fails on the rule written inline elsewhere. | Copies agree only by luck: nothing keeps them so, and the next change edits one. | {verified: CollectiveApplyPassedGuardTests.NoSqlFunction_DecidesWhetherAnApplyPassedARecordInline_OutsideTheOneImplementationAsync, UnsettledEpochGuardTests.NoSqlFunction_DecidesAnArrivalsSettlednessInline_OutsideTheOneRuleAsync, EpochGridGuardTests.NoSqlFunction_ComputesTheEpochGridInline_OutsideTheOneImplementationAsync} |
| `STABLE`, not `IMMUTABLE`. | An `IMMUTABLE` function with constant arguments is called by the planner to fold it, not inlined: six extra calls were measured. | {verified: EpochGridAgreementTests.TheGridFunctions_AreInlined_NeverCalledByTheEpochPathsAsync} |
| Every caller is counted, not one. | A helper inlined in one plan can still be called from another, a PL/pgSQL first plan for one. | {verified: CollectiveApplyPassedAgreementTests.TheRule_IsInlined_NeverCalledByTheDepartureOrTheCatchUpAsync, UnsettledEpochAgreementTests.TheRule_IsInlined_NeverCalledByTheClosureTheReadOrTheRecheckAsync, EpochGridAgreementTests.TheGridFunctions_AreInlined_NeverCalledByTheEpochPathsAsync} |
| The plan is checked where it matters. | Inlining can still change a plan (`NOT` of a rule is planned as its negation); the closure's settled maximum is held to the plan its inline text had. | {verified: UnsettledEpochAgreementTests.TheClosuresSettledMaximum_HasThePlanTheInlineTextHadAsync} |

When a rule has a C# side too, write it once there as well and hold the two to one answer with a property test over
generated inputs chosen where the two could plausibly differ (byte order against uuid order, flooring against
truncating division): `CollectiveApplyReach.Passed` and `IntegrityEpochGrid.EpochOf` / `EpochStart` are the C# sides.

## A new column never relies on a default PostgreSQL does not write {#a-new-column-never-relies-on-an-unwritten-default}
{verified: MigrationAddedColumnGuardTests.NoNewMigration_AddsAColumnWithItsDefaultAsync, MigrationAddedColumnGuardTests.TheRule_ReadsWhichColumnsAreAddedWithADefaultAsync}

`ADD COLUMN ... DEFAULT <constant>` is fast because PostgreSQL does not write the value into the rows already there. It
keeps the default in its catalog (`pg_attribute.atthasmissing`) and fills it in on read. pg_squeeze
[indexed such rows as empty](../../v1.0.0/operations/infrastructure/storage-maintenance.md#blank-index-entries), so lookups
missed them and upserts stored them twice. This is rule 15 of `Migrations/README.md`. Add the column in these steps
instead:

1. **Add the column empty**, without a default.
2. **Set the default for new rows** with `ALTER COLUMN ... SET DEFAULT`.
3. **Fill the older rows in small batches**, each in its own transaction. Use a maintenance step when the table can be
   large. Until this is done, code reads an empty value as the default.
4. **Only then require a value**, in a later migration: validate a `CHECK (... IS NOT NULL)`, then `SET NOT NULL`. With
   the validated check PostgreSQL does not scan the table under the exclusive lock.

```sql{title="Add a column without an unwritten default" description="The column is added empty and gets its default for new rows only; a later migration requires it once the older rows are filled." category="Data" difficulty="INTERMEDIATE" tags=["migrations", "postgres", "sql", "columns"] tests=["MigrationAddedColumnGuardTests.TheRule_ReadsWhichColumnsAreAddedWithADefaultAsync"]}
-- This migration: new rows get the default, older rows stay empty.
ALTER TABLE __SCHEMA__.wh_example ADD COLUMN IF NOT EXISTS attempts INT;
ALTER TABLE __SCHEMA__.wh_example ALTER COLUMN attempts SET DEFAULT 0;

-- A later migration, once a maintenance step has filled the older rows.
ALTER TABLE __SCHEMA__.wh_example ADD CONSTRAINT wh_example_attempts_set CHECK (attempts IS NOT NULL) NOT VALID;
ALTER TABLE __SCHEMA__.wh_example VALIDATE CONSTRAINT wh_example_attempts_set;
ALTER TABLE __SCHEMA__.wh_example ALTER COLUMN attempts SET NOT NULL;
```

A `CREATE TABLE` may declare a default as before, because a new table has no older rows.

## Enforcement

- `MigrationAddedColumnGuardTests` fails the build's tests when a migration after 1836 adds a column together with a
  default.
  {verified: MigrationAddedColumnGuardTests.NoNewMigration_AddsAColumnWithItsDefaultAsync}

- `MigrationSchemaQualificationTests` fails the build if a new migration calls `current_schema()` in code,
  compares `'__SCHEMA__'` as text, or looks up `information_schema` or `pg_indexes` without naming the schema, and
  if the latest definition of any function asks the caller's schema.
- `NamedSchemaMigrationReplayTests` applies every migration into a named schema with the default `search_path`,
  runs each migration again over the result (including the upgrade that re-runs a changed 046), and checks that
  the run-time functions work on the named schema's own tables.
- `MigrationSearchPathTests` and `MigrationSearchPathGenerationTests` check that the runner sets the migrated
  schema as `current_schema()` for each migration and restores the previous setting afterwards.
- `PreflightInstanceColumnsTests` fails if a column a migration adds to an instance or role table is not also added
  by the bootstrap closure (the list is derived from the shipped SQL), if the closure's stage recorder is not
  231's definition, or if any function the closure defines differs from its latest migration definition.
  {verified: PreflightInstanceColumnsTests.EveryColumnAMigrationAddsToAnInstanceOrRoleTable_IsAddedByTheBootstrapClosureAsync, PreflightInstanceColumnsTests.TheBootstrapsStageRecorder_IsMigration231sDefinitionAsync, PreflightInstanceColumnsTests.EveryFunctionTheBootstrapDefines_IsDefinedAsItsLastWordAsync}
- `SchemaBootstrapPhaseTests` checks that every column the closure adds carries its description, and that an empty
  database records its stage at registration after the bootstrap alone.
  {verified: SchemaBootstrapPhaseTests.TheColumnsTheBootstrapAdds_AreDescribedAsync, SchemaBootstrapPhaseTests.AnEmptyDatabaseRecordsItsStageAtRegistrationAfterTheBootstrapAsync}
- `MigrationAgainstRunningWorkersTests` re-applies the closure and every file that alters these tables while a worker
  holds them, and fails if any of it waits for the worker.
  {verified: MigrationAgainstRunningWorkersTests.ARerun_WhileAWorkerHoldsTheInstanceAndRoleTables_CompletesWithoutWaitingForItAsync}
- `MigrationReversalDeclarationGuardTests` fails the build's tests when a migration after 384 declares no
  `-- Reversal:` kind, when a reversible or lossy one ships no `.down.sql`, when an irreversible one ships one, when a
  `.down.sql` has no migration declaring it, and when a reverse script would be applied as a forward migration. A
  header that names a kind other than the three fails at apply time, naming it.
  {verified: MigrationReversalDeclarationGuardTests.EveryNewMigration_DeclaresHowItIsReversedAsync, MigrationReversalDeclarationGuardTests.AReversibleOrLossyMigration_ShipsItsReverse_AndAnIrreversibleOneShipsNoneAsync, MigrationReversalDeclarationGuardTests.AReverseScript_IsNeverAppliedAsAForwardMigrationAsync, MigrationReversalDeclarationGuardTests.TheGuard_ReadsTheRealMigrationsAsync, MigrationReversalTests.AKindThatIsNotOneOfTheThree_IsRefusedAsync, MigrationReversalTests.AReversibleMigrationWithoutItsReverseScript_IsRefusedNamingTheFileAsync}
- `MigrationResultTypeReRunGuardTests` fails the build's tests when a migration creates a function with a result that
  differs from the function's latest definition without dropping it first, since re-running that migration over the
  migrated schema fails with 42P13. One shipped definer (078) is reviewed and listed with its reason.
  {verified: MigrationResultTypeReRunGuardTests.EveryDefinerWhoseResultDiffersFromTheLatest_DropsTheFunctionFirstAsync, MigrationResultTypeReRunGuardTests.TheGuard_FindsResultsThatChanged_AndEveryReviewedEntryIsStillOneAsync}
- `MigrationSchemaQualifierTests` covers each case of the qualification: literals, escape strings, doubled quotes,
  quoted identifiers, comments, dollar quotes and positional parameters.
- `PerspectiveWorkQueueBacklogCostSqlTests` measures each perspective work-queue call at a backlog and at four times
  it, in custom and generic plans, and fails when a call reads more than its batch accounts for.
  {verified: PerspectiveWorkQueueBacklogCostSqlTests.GetStreamEvents_ReadsWhatItsBatchHolds_NotTheBacklogAsync, PerspectiveWorkQueueBacklogCostSqlTests.CleanupCompletedStreams_ReadsWhatItsBatchHolds_NotTheBacklogAsync}

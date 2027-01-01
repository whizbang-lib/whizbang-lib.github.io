---
title: Perspective Rebuild
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Perspectives
order: 10
description: >-
  Rebuild perspective read models using blue-green, in-place, or
  stream-level replay modes with progress tracking and cancellation
tags: >-
  perspectives, rebuild, blue-green, event-replay, migration,
  read-models, operational
codeReferences:
  - src/Whizbang.Core/Perspectives/IPerspectiveRewriteSettlement.cs
  - src/Whizbang.Data.Postgres/DataProtection/PerspectiveProtectedForms.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveRebuilder.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRowUnchanged.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveRowDigest.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/EFCorePostgresPerspectiveRowDigest.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRebuilder.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveTableSwapper.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRunnerBase.cs
  - src/Whizbang.Core/Workers/TransientDatabaseFailure.cs
  - src/Whizbang.Core/Perspectives/PerspectiveTableRedirect.cs
  - src/Whizbang.Data.Postgres/Perspectives/PostgresPerspectiveTableSwapper.cs
  - src/Whizbang.Core/Perspectives/PerspectiveStagingLoad.cs
  - src/Whizbang.Data.Postgres/Perspectives/PostgresPerspectiveCopyLoader.cs
  - src/Whizbang.Data.EFCore.Postgres/EFCorePostgresPerspectiveWriteSink.cs
  - src/Whizbang.Data.EFCore.Postgres/EFCorePostgresPerspectiveStore.cs
  - src/Whizbang.Core/Perspectives/System/PerspectiveStatusModel.cs
  - src/Whizbang.Core/Workers/PerspectiveMigrationWorker.cs
  - src/Whizbang.Core/Commands/System/SystemCommands.cs
  - src/Whizbang.Core/Events/System/SystemEvents.cs
  - src/Whizbang.Core/Perspectives/RebuildArchivedData.cs
  - src/Whizbang.Core/Archival/IArchivedStreamExtents.cs
  - src/Whizbang.Core/Archival/ArchiveAwareEventStoreDecorator.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveRunner.cs
  - src/Whizbang.Data.Postgres/PostgresArchivedStreamExtents.cs
  - src/Whizbang.Data.Postgres/Migrations/273_RebuildParksTheCursorOfAStreamArchivedWhole.sql
  - src/Whizbang.Data.Postgres/Migrations/274_DeletedArchiveIsRecordedInTheLedger.sql
  - src/Whizbang.Data.EFCore.Postgres/EFCorePostgresPerspectiveCheckpointCompleter.cs
  - src/Whizbang.Data.Dapper.Postgres/DapperPostgresPerspectiveCheckpointCompleter.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRebuildOptions.cs
  - src/Whizbang.Data.Postgres/Migrations/556_RebuildWritesABatchOfCursorsInOneStatement.sql
  - src/Whizbang.Data.Postgres/RebuildPerspectiveCommandReceptor.cs
  - src/Whizbang.Data.Postgres/RebuildCommandReceptorRegistrar.cs
  - src/Whizbang.Data.Postgres/PerspectiveRebuildRequestHandler.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveRebuildRequestHandler.cs
  - src/Whizbang.Core/Workers/IntegrityAuditWorker.cs
  - src/Whizbang.Core/Workers/PerspectiveApplyBatch.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveWriteSink.cs
  - src/Whizbang.Core/Operations/IOperationLedger.cs
  - src/Whizbang.Data.Postgres/Operations/PgOperationLedger.cs
  - src/Whizbang.Data.Postgres/RebuildBackgroundQueue.cs
  - src/Whizbang.Data.Postgres/Migrations/870_EachServiceKeepsALedgerOfItsOperations.sql
  - src/Whizbang.Core/Perspectives/CollectiveReplayLosses.cs
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderBlueGreenTests.Settlement.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/RebuildCreatedAtIntegrationTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveSnapshotFloorTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderUnchangedReasonTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRowUnchangedTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/RebuildAlreadyCorrectRowTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/RebuildProvenanceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveRowDigestIntegrationTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderBlueGreenTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderBlueGreenTests.FailedStreams.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/BlueGreenRebuildIntegrationTests.FailedStreams.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveTableSwapperDefaultsTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/RunnerBase/RunnerBaseLiveApplyTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/BlueGreenRebuildIntegrationTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Perspectives/PostgresPerspectiveTableSwapperTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Perspectives/PostgresPerspectiveTableSwapperTests.Staging.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveStagingLoadTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderBlueGreenTests.Staging.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/BlueGreenRebuildIntegrationTests.Staging.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/BlueGreenRebuildIntegrationTests.Measure.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/SetBasedPerspectiveWriteSinkTests.Load.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveRebuilderIntegrationTests.cs
  - tests/Whizbang.Core.Tests/Commands/System/SystemCommandsTests.cs
  - tests/Whizbang.Core.Tests/Commands/System/RebuildPerspectiveCommandSplitTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/ArchiveReadThroughIntegrationTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderArchivedDataTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ArchiveAwareEventStoreDecoratorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedStreamRebuildSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperArchivedStreamRebuildTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RebuildPerspectiveCommandReceptorCoverageTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperRebuildCommandTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StartupParity/StartupParityTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveReplayOrderingTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRewindWriteCheckTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/CollectiveReplayRebuildIntegrationTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/RewindDeletedArchiveTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveRebuilderIntegrationTests.AuditRepair.cs
  - tests/Whizbang.Core.Component.Tests/Workers/IntegrityAuditWorkerTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderBatchedReadTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/BlueGreenRebuildIntegrationTests.BatchedReads.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EventStoreReadManyCostTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderBatchedWriteTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/RunnerBase/RunnerBaseEntryPointTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/IPerspectiveRunnerDefaultsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Operations/OperationLedgerSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Operations/RebuildRequestsAreRecordedTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/MultiStream/RebuildBackgroundWorkerTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Operations/OperationLedgerTypesTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RebuildOnAHostWithoutPerspectivesTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderWithoutRegistryTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/CollectiveReplayLossesTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectivePayloadLossTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveRowDigestIntegrationTests.cs
lastMaintainedCommit: 'df5b9701c'
---

# Perspective Rebuild

When a perspective's schema changes or data becomes stale, Whizbang provides multiple **rebuild modes** to reconstruct read models from event history.

## IPerspectiveRebuilder

```csharp{title="IPerspectiveRebuilder" description="IPerspectiveRebuilder" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "IPerspectiveRebuilder"] tests=["PerspectiveRebuilderTests.RebuildBlueGreenAsync_CompletesSuccessfullyAsync", "PerspectiveRebuilderTests.RebuildInPlaceAsync_WithRegisteredPerspective_ProcessesAllStreamsAsync", "PerspectiveRebuilderTests.RebuildStreamsAsync_WithSpecificStreams_OnlyProcessesThoseAsync", "PerspectiveRebuilderTests.GetRebuildStatusAsync_WithNoActiveRebuild_ReturnsNullAsync"]}
public interface IPerspectiveRebuilder {
  Task<RebuildResult> RebuildBlueGreenAsync(string perspectiveName, CancellationToken ct = default);
  Task<RebuildResult> RebuildInPlaceAsync(string perspectiveName, CancellationToken ct = default);
  Task<RebuildResult> RebuildStreamsAsync(string perspectiveName, IEnumerable<Guid> streamIds, CancellationToken ct = default);
  Task<RebuildStatus?> GetRebuildStatusAsync(string perspectiveName, CancellationToken ct = default);

  // Same three, recording who asked. Default implementations forward to the above, so an existing
  // implementation keeps compiling and simply records no origin.
  Task<RebuildResult> RebuildBlueGreenAsync(string perspectiveName, RebuildOrigin origin, CancellationToken ct = default);
  Task<RebuildResult> RebuildInPlaceAsync(string perspectiveName, RebuildOrigin origin, CancellationToken ct = default);
  Task<RebuildResult> RebuildStreamsAsync(string perspectiveName, IEnumerable<Guid> streamIds, RebuildOrigin origin, CancellationToken ct = default);
}
```

## Rebuild Modes

### Blue-Green {#blue-green}

{verified: PerspectiveRebuilderBlueGreenTests.BlueGreen_ReplaysIntoTheShadowTable_ThenSwapsItInAsync, PerspectiveRebuilderBlueGreenTests.BlueGreen_CatchesUpTheStreamsWrittenWhileItRan_AndTheLastOnesUnderTheWriteLockAsync, BlueGreenRebuildIntegrationTests.BlueGreen_ReadersSeeTheCompleteLiveTableThroughout_AndTheSwapInstallsTheRebuiltRowsAsync, PostgresPerspectiveTableSwapperTests.Swap_ReadersAreNotBlocked_AndAHeldWriterContinuesAgainstTheNewTableAsync}

Replays every stream into a **shadow table** while readers keep the live table, then swaps the shadow in
atomically. Use it when a consumer re-projects to fill a new column and must keep serving consistent reads
while it does: a reader sees the complete previous projection until the swap, and the complete rebuilt one
after it, never anything in between.

```csharp{title="Blue-Green" description="Replay into a shadow table, catch up, and swap it in atomically." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Blue-Green"] tests=["PerspectiveRebuilderBlueGreenTests.BlueGreen_ReplaysIntoTheShadowTable_ThenSwapsItInAsync"]}
var result = await rebuilder.RebuildBlueGreenAsync("OrderPerspective");
// Reads are served from the live table throughout; the swap is one transaction.
```

How it runs:

1. **Shadow table.** `wh_per_order_bg` is created with the live table's columns, defaults, constraints and
   indexes (a shadow left by a failed rebuild is replaced), and is then given the live table's
   [storage settings](#blue-green-storage-settings) before anything is written to it.
2. **Replay.** Every stream is replayed into the shadow table. The perspective store of the rebuild's own flow
   is redirected there (`PerspectiveTableRedirect`); every other flow, including the live perspective worker,
   keeps reading and writing the live table. By default this first pass goes through a
   [staging load](#staging-load): its rows are copied in with `COPY`, and the shadow's plain indexes are built
   after the load.
3. **Catch-up.** Writers keep writing the live table meanwhile, so the rebuild replays again the streams whose
   events were committed after it read them, judged by commit sequence: up to `MaxCatchUpPasses` times with the
   live table open. A collective event committed meanwhile can change any row, so it makes every stream count as
   changed.
4. **Swap.** One transaction closes the live table to writers (readers carry on), catches up the last streams,
   copies the live row of each stream that [failed to replay](#blue-green-failed-streams) into the shadow table,
   then renames: the live table to `wh_per_order_bg_old` (or drops it), the shadow table to the live name, and
   each index to the name it had on the live table, so the schema pass finds its indexes in place. A writer that
   was held back continues against the new table once the swap commits. The rename waits for readers in flight
   for at most `SwapLockTimeout`.

A rebuild that fails, or a swap that cannot get its locks in time, drops the shadow table and leaves the live
table exactly as it was.

#### Streams that fail to replay {#blue-green-failed-streams}

{verified: PerspectiveRebuilderBlueGreenTests.Swap_WithAFailedStream_KeepsThatStreamsLiveRowAsync, BlueGreenRebuildIntegrationTests.Swap_WithAFailedStream_KeepsThatStreamsLiveRowAsync, PerspectiveRebuilderBlueGreenTests.Swap_WithAFailedStream_AndNoWayToRequestARebuild_KeepsTheRow_AndSaysHowToRebuildItAsync, PerspectiveRebuilderBlueGreenTests.Swap_WithAFailedStream_WhoseRebuildRequestFails_KeepsTheRow_AndSaysSoAsync, PerspectiveRebuilderBlueGreenTests.Swap_WithMoreFailedStreamsThanTheRequestBound_RequestsTheBound_AndSaysSoAsync, PerspectiveTableSwapperDefaultsTests.CopyRows_OnASwapperThatCannotCopy_RefusesAndTouchesNoTableAsync, PostgresPerspectiveTableSwapperTests.CopyRows_PutsTheNamedStreamsLiveRowsIntoTheShadow_ReplacingWhatItHeldAsync}

A stream that fails to replay has no row in the shadow table. Before #3103 the rebuild swapped the shadow in anyway,
so the swap removed that stream's live row, while the outcome said the streams that rebuilt "are kept". A rebuild
that set out to repair a read model could delete part of it.

Now the swap never drops a row it could not rebuild:

1. **Inside the swap**, with the live table closed to writers, the live row of each stream that still failed is
   copied into the shadow table (`IPerspectiveTableSwapper.CopyRowsAsync`), replacing anything the shadow holds for
   it. The row swapped in is exactly the row that was live, since no writer can change it meanwhile.
2. **After the swap**, a rebuild of those streams alone is requested through the service's rebuild request handling
   (`IPerspectiveRebuildRequestHandler`, a `RebuildPerspectiveCommand` in `SelectedStreams` mode), for at most
   **1,000** of them. A request that fails never fails the rebuild, whose rows are kept.
3. **The outcome is still a failure** (`Success = false`), and its `Error` says exactly what became of the failed
   streams' rows and of their rebuild. A stream that a catch-up pass replays again and that fails again is one failed stream,
   not one per pass.

```mermaid{caption="A blue-green rebuild with a stream that failed to replay: the failed stream's live row is copied into the shadow inside the swap, so the swap keeps it, and a rebuild of the failed streams is requested afterwards." tests=["PerspectiveRebuilderBlueGreenTests.Swap_WithAFailedStream_KeepsThatStreamsLiveRowAsync","BlueGreenRebuildIntegrationTests.Swap_WithAFailedStream_KeepsThatStreamsLiveRowAsync","PerspectiveTableSwapperDefaultsTests.CopyRows_OnASwapperThatCannotCopy_RefusesAndTouchesNoTableAsync"]}
sequenceDiagram
  participant R as Rebuilder
  participant S as Shadow table
  participant L as Live table
  participant Q as Rebuild requests
  R->>S: replay every stream (stream F fails, no row for F)
  R->>S: catch-up passes
  R->>L: swap transaction: close to writers
  R->>S: catch up the last streams
  R->>S: copy F's live row from L (CopyRowsAsync)
  R->>L: rename: shadow becomes live, F's row unchanged
  R->>Q: request a rebuild of F alone (at most 1,000 streams)
  Note over R: Success = false, Error says F's row was kept and its rebuild requested
```

The `Error` ends in one of these, after the count and the first five failed ids:

| What happened | `Error` says |
|---|---|
| Rows kept, rebuild requested | `Their live rows were kept unchanged in the rebuilt table, and a rebuild of them was requested.` |
| Rows kept, more than 1,000 failed streams | `Their live rows were kept unchanged in the rebuilt table, and a rebuild of the first 1000 of them was requested; rebuild the rest with RebuildStreamsAsync.` |
| Rows kept, no rebuild request handler in this service | `Their live rows were kept unchanged in the rebuilt table; this service has no rebuild request handler, so rebuild them with RebuildStreamsAsync.` |
| Rows kept, the request failed | `Their live rows were kept unchanged in the rebuilt table; requesting their rebuild failed ({reason}), so rebuild them with RebuildStreamsAsync.` |

```text{title="A blue-green rebuild's outcome with one failed stream" description="The exact Error of a blue-green rebuild of three streams in which one failed to replay: its live row was kept and a rebuild of it was requested." category="Perspectives" difficulty="BEGINNER" tags=["perspectives", "rebuild", "blue-green", "RebuildResult"] tests=["PerspectiveRebuilderBlueGreenTests.Swap_WithAFailedStream_KeepsThatStreamsLiveRowAsync"]}
1 of 3 stream(s) failed to replay: 0199.... Their live rows were kept unchanged in the rebuilt table, and a rebuild of them was requested. The 2 stream(s) that rebuilt are kept; each failure is logged with its exception.
```

A failed request is also logged at Warning:
`Rebuild {Perspective}: the live rows of {Count} stream(s) it failed to replay were kept, but requesting their rebuild failed; rebuild them with RebuildStreamsAsync (#3103)`.

| Choice | Reason | Verified |
|---|---|---|
| The live rows are copied inside the swap, under its write lock, not before it. | A row copied earlier could be changed by a writer before the swap; under the lock the row swapped in is the row that was live. | {verified: PerspectiveRebuilderBlueGreenTests.Swap_WithAFailedStream_KeepsThatStreamsLiveRowAsync, BlueGreenRebuildIntegrationTests.Swap_WithAFailedStream_KeepsThatStreamsLiveRowAsync} |
| A swapper that cannot copy (the default `CopyRowsAsync`, which throws `NotSupportedException`) makes the rebuild fail before its swap. | Swapping without the copy would drop the failed streams' rows; failing leaves the live table as it was. Both PostgreSQL drivers' swappers copy. See [the error reference](../../operations/diagnostics/error-reference#table-swapper-cannot-copy-rows). | {verified: PerspectiveTableSwapperDefaultsTests.CopyRows_OnASwapperThatCannotCopy_RefusesAndTouchesNoTableAsync, PostgresPerspectiveTableSwapperTests.CopyRows_PutsTheNamedStreamsLiveRowsIntoTheShadow_ReplacingWhatItHeldAsync} |
| The follow-up rebuild is requested, at most 1,000 streams, and a failed request does not fail the rebuild. | The rows are already safe; the request only saves the operator a step, and one bounded request keeps a mass failure from becoming a mass request. | {verified: PerspectiveRebuilderBlueGreenTests.Swap_WithMoreFailedStreamsThanTheRequestBound_RequestsTheBound_AndSaysSoAsync, PerspectiveRebuilderBlueGreenTests.Swap_WithAFailedStream_WhoseRebuildRequestFails_KeepsTheRow_AndSaysSoAsync} |

A rebuild **in place**, or of **named streams**, writes a stream's row only once its fold succeeds, so a failed stream
keeps the row it had there too.
{verified: BlueGreenRebuildIntegrationTests.InPlace_WithAFailedStream_KeepsThatStreamsRowAsync}

```csharp{title="Blue-green options" description="Keep or drop the previous table, catch-up passes, and the swap's lock timeout." category="Configuration" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Blue-Green"] unverified="Options registration — configuration, asserted through PerspectiveRebuilderBlueGreenTests.BlueGreen_WithNoCatchUpPasses_LeavesEveryChangeToTheSwapAsync"}
services.Configure<BlueGreenRebuildOptions>(o => {
  o.KeepPreviousTable = true;                       // default: keep wh_per_order_bg_old as the way back
  o.MaxCatchUpPasses = 3;                           // default
  o.SwapLockTimeout = TimeSpan.FromSeconds(10);     // default
  o.StagingLoad = true;                             // default: see Staging load; can only be switched off
  o.StagingChunkRows = 1_000;                       // default: rows held before each COPY
});
```

A kept previous table is replaced by the next blue-green rebuild of the same perspective; drop it yourself once
the rebuilt table is confirmed.

**Progress.** `GetRebuildStatusAsync` reports the phase (`Replaying`, `CatchingUp`, `Swapping`) and the streams
processed out of the phase's total while the rebuild runs.

**Drivers.** Both PostgreSQL drivers (EF Core and Dapper) register the swapper. A driver without one rebuilds
blue-green in place, as every driver did before, and logs a warning that it did.

**Best for**: Production re-projections where reads must stay consistent.

#### The rebuilt table keeps the live table's storage settings {#blue-green-storage-settings}

{verified: PostgresPerspectiveTableSwapperTests.CreateShadow_CopiesTheLiveTablesStorageSettings_AndItsToastTablesAsync, PostgresPerspectiveTableSwapperTests.CreateShadow_OfATableWithNoStorageSettings_GivesTheShadowNoneAsync, PostgresPerspectiveTableSwapperTests.Swap_OfATableRebuiltAtItsFillFactor_LeavesRoomForAHotUpdateAsync, BlueGreenRebuildIntegrationTests.BlueGreen_TheSwappedTable_KeepsTheLiveTablesStorageSettingsAsync, JsonbColumnStorageIntegrationTests.ABlueGreenSwap_KeepsTheDeclaredStorageSettingsAsync, JsonbColumnStorageIntegrationTests.ABlueGreenSwap_OfAManuallyManagedTable_KeepsItsLiveSettingsAsync}

PostgreSQL's `CREATE TABLE … (LIKE live INCLUDING ALL)` copies columns, defaults, constraints and indexes, but not
the table's storage parameters. So after creating the shadow table, and before the replay writes a single page, the
swapper copies the live table's `reloptions` onto it, and its TOAST relation's (`toast.*`) onto the shadow's TOAST
relation. The swapped-in table therefore has the same `fillfactor` and autovacuum settings the live one had, and a table
with none keeps none.

- **Before the replay, not after.** A fillfactor applies only to the pages written while it is set. Copied after the
  replay, it would arrive on a table whose every page the replay had already packed full, so updates to the rebuilt
  rows could not be HOT until each row moved to a new page (see
  [Free space for updates](physical-fields#perspective-fillfactor)). Copied first, the replay fills each page to the
  declared fillfactor, which is the free space `[PerspectiveTableStorage(FillFactor = …)]` exists to reserve. Before
  this, the next start's schema pass set the values again, but only after the rebuild had packed the pages.
- **What is live, not what the model declares.** The swapper copies the values the live table holds rather than
  recomputing them from the attribute. A table listed as [managed by hand](physical-fields#manually-managed-tables)
  therefore keeps the values its operator set, and a table that follows its model already holds the model's values,
  because every start brings it in line.
- **Quoted by the server.** The `ALTER TABLE … SET (…)` statement is built by PostgreSQL itself with `format('%I = %L')`
  from the catalog, so no option name or value is spliced into SQL text by the library.

Both PostgreSQL drivers use the same swapper, so both keep the settings. After the swap the installed table is
analyzed, outside the swap's transaction, so the planner reads its real size rather than that of a table never analyzed.

#### The rebuilt table keeps the live table's owner and grants {#blue-green-owner-and-grants}

{verified: PostgresPerspectiveTableSwapperTests.Swap_GivesTheInstalledTableTheLiveTablesOwnerAndGrants_AndNoneItDidNotHaveAsync}

`LIKE … INCLUDING ALL` copies neither a table's owner nor its grants, so before #2248 the installed table belonged to
the role that ran the rebuild and every `GRANT` on the live table was gone after the swap: a reporting role granted
`SELECT` on a perspective table lost it at the next rebuild. The swap now carries both, inside its own transaction and
under its locks, so a grant made while the rebuild ran is carried too:

- **Owner.** When the shadow's owner differs from the live table's, the shadow is given the live table's owner. The
  role that runs a swap must already own the live table (or be a member of its owning role) to rename it, so this
  never asks for more than the swap already needs.
- **Exactly the live grants.** Every grant the shadow holds is revoked, including any a default privilege added when
  it was created, and every grant the live table holds is made again, with `WITH GRANT OPTION` where the live grant
  had it and `PUBLIC` where it was granted to `PUBLIC`. The statements are built by PostgreSQL from the catalog with
  `format('%I')` and `regclass`, so no role or table name is spliced into SQL text by the library.

#### What the swap does not carry {#blue-green-not-carried}

The swap installs a different table under the live name. Anything PostgreSQL attaches to the table itself, rather
than to its name, stays with the old table or is lost. The framework creates none of these on a perspective table,
but a service that added one by hand should know:

| Attached to the live table | After the swap |
|---|---|
| Row-level security (`ENABLE ROW LEVEL SECURITY`, policies) | not on the installed table |
| Triggers | not on the installed table |
| Foreign keys from the table to another | not on the installed table |
| Foreign keys from another table to this one | still reference the previous table |
| Views and materialized views that select from it | follow the previous table when it is kept; with `KeepPreviousTable = false` the drop fails and the swap rolls back |
| Publication membership (logical replication) | stays with the previous table |
| Index comments and per-column statistics targets | not carried |

Carried: columns, defaults, `CHECK` and `NOT NULL` constraints, the primary key, every index (under its live name),
[storage settings](#blue-green-storage-settings), and the owner and grants above.

#### Plan disk space {#blue-green-disk-space}

While a blue-green rebuild runs, the table exists twice: the live one and the shadow, which grows to the rebuilt
size before the swap. With `KeepPreviousTable` (the default) both copies remain after it, until the previous table
is dropped or the next rebuild replaces it. Before a rebuild, make sure the database has free space for at least one
more copy of the table and its indexes; `pg_total_relation_size('wh_per_order')` is the size to plan for. The
framework does not check free space itself: PostgreSQL does not report it from SQL, and managed servers do not expose
it.

#### Staging load {#staging-load}

{verified: PerspectiveRebuilderBlueGreenTests.Staging_ByDefault_LoadsTheFirstPass_WithItsIndexesDeferred_AndBuildsThemBeforeTheCatchUpAsync, PerspectiveRebuilderBlueGreenTests.Staging_LoadsTheHeldRowsInChunks_EachBeforeItsCursorsAreCompletedAsync, PerspectiveRebuilderBlueGreenTests.Staging_ARowTheTableRefuses_FailsItsStreamOnly_AndItsCursorIsNeverCompletedAsync, PerspectiveRebuilderBlueGreenTests.Staging_SwitchedOff_WritesRowByRow_AndDefersNoIndexesAsync, BlueGreenRebuildIntegrationTests.Staging_CopiesTheFirstPassIntoTheShadow_WithItsPlainIndexesBuiltAfter_AndInstallsEveryIndexAsync, BlueGreenRebuildIntegrationTests.Staging_AShadowLeftByACrashMidLoad_IsReplaced_AndTheRebuildInstallsEveryIndexAsync, BlueGreenRebuildIntegrationTests.Staging_AnAbandonedRebuild_DropsTheShadow_AndLeavesTheLiveTableAsItWasAsync, BlueGreenRebuildIntegrationTests.Staging_ARowTheTableRefuses_FailsOnlyItsStream_AndTheOthersAreInstalledAsync, SetBasedPerspectiveWriteSinkTests.Load_CopiesNewRows_WithTheValuesTheInsertWrites_AndIssuesNoInsertAsync, PostgresPerspectiveTableSwapperTests.DeferIndexes_DropsOnlyThePlainIndexes_AndTheBuildRestoresThem_UnderTheLiveNamesAfterTheSwapAsync}

The first pass of a blue-green rebuild writes a table that starts empty and that only the rebuild writes. A row-by-row
upsert pays for things that cannot happen there: a read of a row that cannot exist yet, an ordering guard with nothing
to guard against, and every index kept up to date one row at a time. So by default the first pass goes through a
**staging load** ([#2248](https://github.com/whizbang-lib/whizbang/issues/2248)):

1. **Plain indexes are dropped.** Before the replay, the shadow's indexes that nothing but lookups depends on are
   dropped: not the primary key, not a unique index, not one that backs a constraint. Those stay, so the load refuses
   exactly the rows the per-row write would refuse.
2. **New rows are held, not written.** The perspective store holds each row the replay writes. A row the load has not
   written is read as absent without a query, because the table holds nothing else. A row the store reads, or writes a
   second time, while it is held is written first, so that read and that write see it as the per-row path always does.
3. **Chunks are copied in.** Every `StagingChunkRows` rows (1,000 by default), the held rows are written with
   `COPY … FROM STDIN (FORMAT BINARY)`, into exactly the columns and with exactly the values the insert writes (one
   writer rule). A chunk `COPY` cannot take is written instead by the [set-based statements](write-modes#failure-isolation),
   which isolate the row the database refuses. Held rows are always written before the cursors that name them.
4. **Indexes are built after the load.** Once every row is in, the dropped indexes are built, each with its original
   definition, so the swap matches it to the live index and gives it the live name.
5. **Catch-up and swap are unchanged.** They rewrite rows the load already wrote, so they take the per-row write and
   its ordering guard, with every index in place.

| What happens | Result |
|---|---|
| A row the table refuses (a `CHECK`, a value its column cannot take) | only that row's stream fails: it is reported in `RebuildResult.Error` like any [failed stream](#failed-streams), its cursor is not written, and the other rows are installed. A row re-keyed onto another stream fails the stream the rebuild read it from |
| The process dies mid-load | the half-loaded shadow, missing its plain indexes, is dropped by the next rebuild, which builds a new one |
| The rebuild is canceled or fails mid-load | the held rows are discarded with the shadow table, which is dropped; the live table is untouched |
| An index build fails | the shadow is dropped and nothing is swapped |
| A write is committed to the live table during the load | caught up as before, after the indexes are built |

**Automatic, not a choice.** Every blue-green rebuild uses it; a service can only switch it off, with
`BlueGreenRebuildOptions.StagingLoad = false`, which writes the first pass row by row as before. Rebuilds of
[selected streams](#selected-streams) and in-place rebuilds write the live table, which is not empty, so they never use
it.

**Drivers.** The EF Core driver stages and copies. The Dapper driver keeps writing row by row; its shadow's plain
indexes are still built after the load.

**Measured.** 20,000 single-event streams with one plain index: 45.3 s with the staging load against 53.4 s without
(441 against 374 rows per second), and 38 statements against the shadow table against 40,010. The writes are no longer
what a rebuild waits on: what remained was reading each stream's events, one stream at a time, which
[batched reads](#batched-reads) now do a batch of streams at a time.

#### One blue-green rebuild per table {#one-blue-green-rebuild-per-table}

{verified: PerspectiveRebuilderBlueGreenTests.BlueGreen_HoldsTheTablesDuty_FromBeforeTheShadowUntilAfterTheSwapAsync, PerspectiveRebuilderBlueGreenTests.BlueGreen_WhenAnotherInstanceHoldsTheTablesDuty_FailsWithoutTouchingTheShadowAsync, PerspectiveRebuilderBlueGreenTests.BlueGreen_WhenTheDutyCannotBeVotedFor_FailsClosedAsync, PerspectiveRebuilderBlueGreenTests.BlueGreen_WithNoElector_Rebuilds_AndSaysOnceThatOnlyThisInstanceIsGuardedAsync, PerspectiveRebuilderBlueGreenTests.BlueGreen_ASecondRebuildOfTheTableOnThisInstance_IsRefusedBeforeItVotesAsync, PerspectiveRebuilderBlueGreenTests.BlueGreen_KeepsTheTablesDutyAliveWhileItRunsAsync, BlueGreenRebuildIntegrationTests.ARebuild_WhileAnotherInstanceHoldsTheTablesDuty_Fails_AndRunsOnceItIsReleasedAsync, BlueGreenRebuildIntegrationTests.TwoRebuildsOfOneTable_TheSecondFails_AndTheFirstCompletesAsync}

Two blue-green rebuilds of the same table would share its shadow table, and creating the shadow drops one left behind,
so a second rebuild started while the first replays would destroy the first one's work. Each blue-green rebuild
therefore holds its table's **duty**, `perspective-rebuild:<table>` (for example `perspective-rebuild:wh_per_order`),
from before it creates the shadow until the swap is done. The duty is won through the service's duty elector, the same
role assignment every exclusive duty uses (see [capabilities and duties](../../operations/startup/capabilities-and-duties)),
so it holds across every instance of the service, on the EF Core and the Dapper driver alike, and a keepalive renews its
lease for as long as the rebuild runs. {verified: DapperCoordinationTests.TheRebuildGuardsDuty_IsHeldByOneInstanceAtATimeAsync}
The bare table name is enough: the role assignments are kept in the service's own schema.

| When the rebuild asks for the duty | What happens, and why |
|---|---|
| it is granted | the rebuild runs, and releases the duty when the swap is done, or when it fails |
| another instance holds it | the rebuild fails at once, touching nothing, with `another blue-green rebuild of wh_per_order is in flight` in `RebuildResult.Error`, as any rebuild that cannot start fails: run it again once the other has finished |
| this instance is already rebuilding the table | the same failure, before anything is voted for: an elector grants a duty this instance already holds again, so the duty alone cannot keep two rebuilds on one instance apart |
| the elector cannot answer, this instance is evicted, or it is paused, standing down or stopping | the rebuild fails closed, naming the refusal and its detail: the elector cannot confirm that no other instance is rebuilding the table |
| no elector is registered | the rebuild runs, guarded on this instance alone, and the host logs once that this is so: with no elector there is no fleet to coordinate with. Both Postgres drivers register the elector ([#2559](https://github.com/whizbang-lib/whizbang/issues/2559)), so this is a host composed without one |

It is a duty and not an advisory lock on purpose: a session lock held across the many transactions of a rebuild can,
behind a transaction-mode connection pooler, be taken on one server backend and released on another, and the framework
holds every exclusive duty as a role assignment (#2044). The maintenance cycle's
[blue-green rewrite](../../operations/infrastructure/storage-maintenance#blue-green-rewrite) reads the same duty and
passes the table over while another instance holds it.

#### The kept table has a time limit {#the-kept-table-has-a-time-limit}

{verified: KeptPerspectiveTableRetentionTests.AKeptTableOlderThanTheRetention_IsDropped_AndANewerOneIsNotAsync, KeptPerspectiveTableRetentionTests.AKeptTableWithNoRecordedAge_IsGivenOne_AndIsNotDroppedAtOnceAsync, KeptPerspectiveTableRetentionTests.ATableThatMerelyEndsInTheSuffix_IsNeverDropped_HoweverOldAsync, KeptPerspectiveTableRetentionTests.ADropThatCannotGetItsLock_GivesUp_AndTheNextCallDropsItAsync}

A blue-green rebuild keeps the table it replaced as the way back, with the suffix `_bg_old`. Maintenance drops it once
`Whizbang:Workers:Maintenance:KeptPerspectiveTableRetention` (default 14 days) has passed since the swap. The drop waits at
most `KeptPerspectiveTableDropLockTimeout` (default 2 seconds) for its lock and is tried again on a later cycle.

See what is kept, and until when:

```sql{title="Kept perspective tables" description="Lists the tables blue-green rebuilds kept and when each is dropped." category="Operations" unverified="operator query over the view's columns; the drop itself is verified in KeptPerspectiveTableRetentionTests"}
SELECT table_name, live_table, kept_at, drop_after, proven, note, pg_size_pretty(pg_total_relation_size(table_oid))
FROM wh_kept_perspective_tables ORDER BY kept_at;
```

Only a table the swap made is ever dropped. The swap records each one by its identity, so another table that takes the name
is not it. A table from before this release is accepted when the swap's renames show on it: it has the previous name of a
registered perspective table, its primary key has the previous name of that table's, and so has every other index. It gets
the whole retention from the first cycle that finds it. Any other table with the suffix is recorded with `proven = false` and
the reason, warned about once, and never dropped. Drop it by hand if nothing needs it.

To keep a replaced table for good, rename it. To keep none, set `BlueGreenRebuildOptions.KeepPreviousTable` to false.

### In-Place

Truncate the active table and replay all events directly. Faster but causes temporary data unavailability during replay.

```csharp{title="In-Place" description="Truncate the active table and replay all events directly." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "In-Place"] tests=["PerspectiveRebuilderTests.RebuildInPlaceAsync_WithRegisteredPerspective_ProcessesAllStreamsAsync"]}
var result = await rebuilder.RebuildInPlaceAsync("OrderPerspective");
```

**Best for**: Development, staging, or maintenance windows.

A rebuild keeps a row's `CreatedAt`: in place it updates rows that exist and never moves it; a row it inserts (every row,
blue-green) is dated at its first folded event, or at the stream's recorded start once the stream's first event was
removed. See [What a rebuild keeps](../events/superseding-events#what-a-rebuild-keeps).

{verified: RebuildCreatedAtIntegrationTests.RebuildInPlace_AnExistingRow_KeepsItsCreatedAtAsync, RebuildCreatedAtIntegrationTests.RebuildBlueGreen_AFullHistoryStream_DatesTheRowAtItsFirstEvent_AndUpdatedAtAtItsLastAsync}

### Selected Streams {#selected-streams}

Replay events for specific streams only. Useful for fixing individual corrupted or stale projections without rebuilding everything.

```csharp{title="Selected Streams" description="Replay events for specific streams only." category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "Selected", "Streams"] tests=["PerspectiveRebuilderTests.RebuildStreamsAsync_WithSpecificStreams_OnlyProcessesThoseAsync"]}
var corruptedStreams = new[] { orderId1, orderId2 };
var result = await rebuilder.RebuildStreamsAsync("OrderPerspective", corruptedStreams);
```

**Best for**: Targeted fixes for specific aggregates.

### Coverage catch-up {#coverage-catch-up}

{verified: PerspectiveRebuilderIntegrationTests.ABacklogPastTheCatchUpThreshold_IsRepairedInBulk_ThroughTheRebuildQueueAsync, PerspectiveCoverageCatchUpTests.ACatchUp_RebuildsThePerspectivesGapStreams_InBatchesOfTheConfiguredSize_UntilTheWalkEndsAsync}

`RebuildMode.CoverageCatchUp` rebuilds only the streams the perspective has a
[coverage gap](../../resilience/stream-integrity#phase-l-local-perspective-coverage-audit) on: settled history it
should fold and holds no cursor for. It is handed to the background queue as one operation, which walks the store for
the perspective's gap streams and rebuilds them in batches of `Whizbang:StreamIntegrity:CoverageCatchUpBatchStreams`,
each batch a recorded rebuild of selected streams admitted as heavy work. The integrity audit queues one for a
perspective whose backlog passes `CoverageCatchUpThreshold`
([a large backlog is caught up in bulk](../../resilience/stream-integrity#a-large-backlog-is-caught-up-in-bulk)); an
operator can send the rebuild command in this mode too. A command in this mode that names streams rebuilds those streams.

**Best for**: A perspective added to, or fixed in, a service with a long history, where most rows exist and only some
streams were never folded.

### Write-behind models are flushed first {#write-behind-flush}

Every rebuild, in any mode, first flushes the models a [write-behind](write-modes#write-behind) perspective holds for
it: every held model of the perspective for a rebuild of every stream, only the named streams' models for a rebuild of
selected streams. A model held before the rebuild is then written before the rebuild reads its row, not over it
afterwards. See [Writers outside the runner](write-modes#write-behind-outside-writers).
{verified: PerspectiveWorkerDrainModeTests.WriteBehind_ARebuildOfAHeldStream_FlushesItsModelBeforeTheRebuildReadsItsRowAsync, PerspectiveWorkerDrainModeTests.WriteBehind_ARebuildOfEveryStream_FlushesEveryModelOfThePerspectiveBeforeItReadsARowAsync}

### Fold order and the recorded position {#fold-order}

{verified: PerspectiveRebuilderIntegrationTests.RebuildStreamsAsync_WhenCommitSequencesRunBackwardAgainstVersions_FoldsInVersionOrderAndWritesItAsync, PerspectiveRebuilderIntegrationTests.RebuildStreamsAsync_StampsRunBackward_EveryFieldEndsOnItsLastVersionAsync, PerspectiveRebuilderIntegrationTests.RebuildStreamsAsync_StampsRunBackward_RebuildingTwiceLeavesTheSameRowAsync, PerspectiveRebuilderIntegrationTests.RebuildStreamsAsync_StampsRunBackwardAndNoRowExists_CreatesTheVersionOrderRowAsync}

A rebuild folds each stream in the order it was written: its versions, as the [rewind](rewind) does. Folding by commit sequence was wrong for streams whose rows were stamped after the fact, because their sequences can run backward against their versions. Such a rebuild applied the last write first and left every field that a later event overwrote holding an older value, not only the field the rebuild was run to repair.

The rebuilt row records the **highest commit sequence among the events it folded** as its position, as the rewind's frontier does, not the sequence of the last event it applied. In stream order the last event can carry the lowest sequence on the stream. The perspective store refuses a write whose position sits below the stored one, so recording that sequence would fold the right value and then fail to write it, which matters most when repairing a row a commit-order rebuild left behind.

### Rows another stream fans out to {#fan-out-rows}

A row a perspective [fans out to](multi-stream#fan-out-on-rebuild-and-rewind) folds the foreign events of each stream
its fan-out key held, from the event that set the key, merged with its own events in commit order, so the rebuilt row
is the live one. A foreign stream is read under the rebuild's [archived data](#archived-data) choice like any other.
{verified: FanOutReplayIntegrationTests.Rebuild_ARenameCommittedAfterOrderPlaced_FoldsIntoTheOrder_AsLiveAsync, FanOutReplayIntegrationTests.Rebuild_IncludeAll_FoldsTheRenamesOfACustomerStreamArchivedWholeAsync, FanOutReplayIntegrationTests.Rebuild_ByDefault_LeavesOutTheRenamesOfACustomerStreamArchivedWholeAsync}

### Batched reads {#batched-reads}

{verified: PerspectiveRebuilderBatchedReadTests.Rebuild_ReadsEachBatchOfStreamsWithOneRead_NotOneReadPerStreamAsync, PerspectiveRebuilderBatchedReadTests.Rebuild_FromBatchedReads_FoldsEveryStreamAsThePerStreamRebuildDoesAsync, BlueGreenRebuildIntegrationTests.BlueGreen_ReadsEachBatchOfStreamsWithOneStatement_AndRebuildsTheRowsThePerStreamReadsDoAsync, BlueGreenRebuildIntegrationTests.Rebuild_SendsTheSameStatementsForTheSameBatches_WhateverTheirStreamCountAsync}

Every rebuild mode (blue-green and its catch-up passes, in place, and selected streams) reads its streams **a batch
at a time** ([#2513](https://github.com/whizbang-lib/whizbang/issues/2513)). A rebuild used to read each stream's
events with a statement of its own, so after the [staging load](#staging-load) took the writes off the critical path,
the reads were what a rebuild of many small streams waited on. Now each batch of up to
`Whizbang:Perspectives:Rebuild:StreamReadBatchSize` streams (default 100) is read with one read of the event store,
and each stream is then folded from that read exactly as the per-stream rebuild folds it.

```mermaid{caption="One batch of a rebuild: one read of the batch's events, one planned read each of its rows, purge markers and commit sequences, then each stream folded on its own; the cursors of a flush are written with one call of wh_complete_rebuilt_cursors." tests=["PerspectiveRebuilderBatchedReadTests.Rebuild_ReadsEachBatchOfStreamsWithOneRead_NotOneReadPerStreamAsync", "PerspectiveRebuilderBatchedReadTests.Rebuild_ReadsEachBatchsRowsPurgeMarkersAndCommitSequences_WithOneReadEach_NotOnePerStreamAsync", "BlueGreenRebuildIntegrationTests.Rebuild_SendsTheSameStatementsForTheSameBatches_WhateverTheirStreamCountAsync"]}
flowchart LR
    S[Streams to rebuild] --> B[Batch of up to<br/>StreamReadBatchSize]
    B --> R[One read of the<br/>batch's events]
    R --> P[State source plans the batch:<br/>rows, purge markers,<br/>commit sequences]
    P --> F[Fold each stream<br/>in its own order]
    F --> C[Cursor flush:<br/>wh_complete_rebuilt_cursors]
    B -. archived data, or<br/>no batched read .-> O[Stream reads<br/>its own events]
    O --> F
```

**Each stream keeps its own order.** The batched read returns each stream's events in the order the stream was written,
and the fold orders them as every replay does: [stream version, then the origin's order](rewind#replay-ordering) for
events received from another service. Event ids never order a stream. Checkpoints, counts, progress and
[`RebuildResult`](#reading-the-result) are the same as a per-stream rebuild's.
{verified: PerspectiveRebuilderBatchedReadTests.Rebuild_FromBatchedReads_FoldsEveryStreamAsThePerStreamRebuildDoesAsync, RunnerBaseEntryPointTests.ReadRebuildEventsAsync_ReadsEveryStreamFromItsStart_WithOneReadOfTheTypesThePerspectiveFoldsAsync, RunnerBaseEntryPointTests.RunRebuildWithEventsAsync_FoldsTheEventsItIsGiven_AndReadsNothingOfTheStreamAsync}

**A batched read costs what its events cost.** The work grows with the number of events it returns, not with the size of
the event store, whatever PostgreSQL's statistics say about the length of a stream. Each event's body, and whether the
event is the first in its stream, is one index lookup. A read that starts after a known event of each stream finds that
event once per stream. Before [#3414](https://github.com/whizbang-lib/whizbang/issues/3414), a store whose events are
mostly in long streams could lead PostgreSQL to read the whole event store once per batch.
{verified: EventStoreReadManyCostTests.ReadPolymorphicManyAsync_OfWholeStreams_TouchesBuffersInProportionToTheEventsReturnedAsync, EventStoreReadManyCostTests.ReadPolymorphicManyAsync_AfterEachStreamsFirstEvent_TouchesBuffersInProportionToTheEventsReturnedAsync}

**The reads beside the events are made once per batch.** A fold reads the row it re-derives, the purge marker of a row
that is missing, and the commit sequences of its events. A rebuild plans those reads for the whole batch through the
registered [state source](write-modes#state-source) (`IPerspectiveStateSource`), the same seam a set-based live batch
uses, so each is one read per batch rather than one per stream. No stream is planned as new: the row a rebuild
re-derives may already exist. In a blue-green first pass, the [staging load](#staging-load) answers the row read
without a statement while it holds none of the batch's rows.
{verified: PerspectiveRebuilderBatchedReadTests.Rebuild_ReadsEachBatchsRowsPurgeMarkersAndCommitSequences_WithOneReadEach_NotOnePerStreamAsync, BlueGreenRebuildIntegrationTests.Store_InARedirectedFlow_AnswersABatchedRowRead_FromTheStagingLoadOnly_WhileItHoldsNoneOfTheRowsAsync}

**A flush of cursors is one statement.** Both drivers' rebuild cursor completers write every cursor of a flush with one
call of `wh_complete_rebuilt_cursors` (migration 556). It writes each cursor exactly as
[`wh_complete_rebuilt_cursor`](#archived-data-parked-cursor) (migration 273) writes one: parked for a stream archived
whole, upserted into `wh_perspective_cursors` for any other. A pair named twice in one flush takes its last entry, and
rows are written in key order, so two flushes never wait on each other in opposite orders. The one-cursor function
stays for a caller that writes one cursor.
{verified: ArchivedStreamRebuildSqlTests.Completer_WritesEveryCursorOfAFlush_WithOneStatement_ParkedAndLiveAlikeAsync, DapperArchivedStreamRebuildTests.Completer_WritesEveryCursorOfAFlush_WithOneStatement_ParkedAndLiveAlikeAsync}

**What it costs.** A blue-green rebuild's statements grow with its batches, not its streams: two batches send the same
statements whether they hold 4, 8 or 12 streams. A rebuild in place, or of selected streams, writes each batch's rows
together too; see [batched writes](#batched-writes).
{verified: BlueGreenRebuildIntegrationTests.Rebuild_SendsTheSameStatementsForTheSameBatches_WhateverTheirStreamCountAsync}

| Situation | What the rebuild does | Verified |
|---|---|---|
| A stream with [archived data](#archived-data) | Left out of the batched read, which reads the hot store only; it reads its own events through the archive, as before. A batch of such streams makes no batched read. | {verified: PerspectiveRebuilderBatchedReadTests.Rebuild_LeavesAStreamWithArchivedData_ToItsOwnRead_ThroughTheArchiveAsync, PerspectiveRebuilderBatchedReadTests.Rebuild_OfStreamsThatAllHaveArchivedData_MakesNoBatchedReadAsync} |
| The event store cannot read the batch (it reads no streams in batches, as the Dapper driver's does not, or an upcaster changes an event's type, or a stream's gap needs the archive) | Each stream of the batch reads its own events | {verified: PerspectiveRebuilderBatchedReadTests.Rebuild_WhenTheStoreReadsNoStreamsInBatches_ReadsEachStreamOnItsOwnAsync, RunnerBaseEntryPointTests.ReadRebuildEventsAsync_OverAStoreThatReadsNoStreamsInBatches_ReturnsNullAsync} |
| The batched read leaves a stream out | That stream reads its own events | {verified: PerspectiveRebuilderBatchedReadTests.Rebuild_WhenTheBatchedReadLeavesAStreamOut_ReadsThatStreamOnItsOwnAsync} |
| The batched read throws | Logged at Warning, naming the perspective and the batch's size; each stream of the batch reads its own events. A failed read costs the batch its round trips, never its streams. | {verified: PerspectiveRebuilderBatchedReadTests.Rebuild_WhenABatchedReadFails_LogsIt_AndReadsThatBatchsStreamsOnTheirOwnAsync} |
| The rebuild is canceled during a batched read | The rebuild ends; no stream of that batch or after it is folded, and the streams are not read one by one instead | {verified: PerspectiveRebuilderBatchedReadTests.Rebuild_CanceledDuringABatchedRead_FoldsNoStreamOfThatBatchOrAfterAsync, PerspectiveRebuilderBatchedReadTests.Rebuild_CanceledInsideABatchedRead_EndsTheRebuild_RatherThanReadingEachStreamAsync} |
| A row moves under its write (another writer changed it after the batch read it) | The retry reads the row again on its own, not from the batch's older read | {verified: PerspectiveRebuilderBatchedReadTests.Rebuild_ARowThatMovesUnderItsWrite_IsReadAgainOnItsOwn_NotFromTheBatchsReadAsync} |
| `StreamReadBatchSize` is 1 or below | Each stream reads its own events, as a rebuild did before | {verified: PerspectiveRebuilderBatchedReadTests.Rebuild_WithABatchSizeBelowOne_ReadsEachStreamOnItsOwnAsync} |
| No rebuild options registered | 100 streams per batch | {verified: PerspectiveRebuilderBatchedReadTests.Rebuild_WithNoRebuildOptionsRegistered_ReadsAHundredStreamsPerBatchAsync, PerspectiveRebuilderBatchedReadTests.PerspectiveRebuildOptions_ReadsAHundredStreamsPerBatch_ByDefaultAsync} |

**Setting the batch size.** `Whizbang:Perspectives:Rebuild:StreamReadBatchSize` (`PerspectiveRebuildOptions`, bound
automatically; see the [configuration reference](../../operations/configuration/configuration-reference#perspectiverebuildoptions)).
A larger batch makes fewer, larger reads and holds more streams' events in memory at once; set it to 1 to read each
stream on its own.

```json{title="Rebuild batch size" description="Reads the events of 250 streams with each read of a rebuild, instead of the default 100." category="Configuration" difficulty="BEGINNER" tags=["Perspectives", "Rebuild", "Configuration"] tests=["ProcessWideOptionsBindingTests.PerspectiveRebuildOptions_EveryKeyBindsAsync"]}
{
  "Whizbang": {
    "Perspectives": {
      "Rebuild": {
        "StreamReadBatchSize": 250
      }
    }
  }
}
```

**A hand-written runner.** `IPerspectiveRunner` gains `ReadRebuildEventsAsync` (read a batch's events, or return
`null`) and `RunRebuildWithEventsAsync` (fold one stream from events already read). Both have defaults: the first
returns `null` and the second calls `RunRebuildAsync`, so a hand-written runner keeps compiling and reads each stream
on its own. Runners built on `PerspectiveRunnerBase`, which every generated runner is, implement both.
{verified: IPerspectiveRunnerDefaultsTests.ReadRebuildEventsAsync_Default_ReturnsNullAsync, IPerspectiveRunnerDefaultsTests.RunRebuildWithEventsAsync_Default_RunsTheRebuildThatReadsItsOwnEventsAsync}

### Batched writes {#batched-writes}

{verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_WritesEachBatchsRowsThroughTheSinkWithOneWrite_NotOneWritePerRowAsync, PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_ReadsEachBatchsRowsOnce_AndNoRowOnItsOwnAsync, BlueGreenRebuildIntegrationTests.Rebuild_SendsTheSameStatementsForTheSameBatches_WhateverTheirStreamCountAsync}

A rebuild in place, and a rebuild of [selected streams](#selected-streams), writes the rows of each batch it
[read together](#batched-reads) **together** ([#2522](https://github.com/whizbang-lib/whizbang/issues/2522)). It used to
write each row with a statement of its own, so once the reads were batched, the writes were what a rebuild of many
small streams paid for. Each batch now goes through the same set-based write the
[perspective worker](write-modes#the-batch) uses:

1. **Prepare.** Each stream of the batch is folded onto its own row from the batch's read, exactly as the per-stream
   rebuild folds it, and its row is prepared for the write.
2. **Write.** The prepared rows go to the host's write sink (`IPerspectiveWriteSink`) through its flush policy, which
   writes them with [one statement per table and shape](write-modes#grouped-statements).
3. **Complete.** Each stream is completed with the outcome of its own row, and its cursor, counts and progress are
   recorded as before.

```mermaid{caption="One batch of a rebuild in place: one read, every stream prepared from it, one write per table and shape through the write sink, then each stream completed with its own outcome. A row the batch write does not take is written on its own." tests=["PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_WritesEachBatchsRowsThroughTheSinkWithOneWrite_NotOneWritePerRowAsync", "PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_ARowThatMovesUnderTheBatchsWrite_IsReadAgainAndWrittenOnItsOwnAsync", "PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_ARowTheSinkRejects_IsWrittenOnItsOwn_AndAFailureThereFailsOnlyItsStreamAsync"]}
flowchart LR
    R[One read of the<br/>batch's events and rows] --> P[Prepare each stream:<br/>fold onto its own row]
    P --> W[Write sink:<br/>one statement per<br/>table and shape]
    W --> C[Complete each stream:<br/>cursor, counts, progress]
    W -. row moved under the write,<br/>or rejected by the database .-> O[That row read again<br/>and written on its own]
    O --> C
```

**What a batch holds is bounded.** Each folded row holds its stream's events, and the
[collectives folded among them](../messaging/collective-events#replays-hold-one-copy-of-each-collective), until it is
written. So once the rows folded so far hold `Whizbang:Perspectives:Rebuild:MaxFoldedEventsHeld` events (default 20,000)
they are written, and the batch goes on with the rest. A row that alone folds more is written on its own. Zero or less
writes every batch's rows together. The rows, cursors and counts are the same either way.
{verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_WritesTheRowsItFolded_OnceTheyHoldTheMostEventsAsync, PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_InAHostWithNoRebuildOptions_WritesItsRowsTogetherUnderTheDefaultsAsync}

```json{title="Bound the folded events a rebuild holds" description="Writes the rows a rebuild in place has folded once they hold 5,000 events, instead of the default 20,000." category="Configuration" difficulty="INTERMEDIATE" tags=["Perspectives", "Rebuild", "Memory", "Configuration"] tests=["PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_WritesTheRowsItFolded_OnceTheyHoldTheMostEventsAsync"]}
{
  "Whizbang": {
    "Perspectives": {
      "Rebuild": {
        "MaxFoldedEventsHeld": 5000
      }
    }
  }
}
```

**Each row ends as the per-row write left it.** The fold, the stamp, the cursor, the counts and the progress are the
same as a rebuild that writes each row on its own:

| Situation | What the rebuild does | Verified |
|---|---|---|
| The ordering guard refuses a row's write | Counted [already correct](#already-correct) or refused, as the per-row write counts it ([#2252](https://github.com/whizbang-lib/whizbang/issues/2252)). A rebuild never rewinds the stream, as a refused live write does. | {verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_AWriteTheGuardRefuses_IsCountedAlreadyCorrectOrRefused_AsThePerRowWriteCountsItAsync, PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_AWriteTheGuardRefuses_NeverRewindsTheStream_AsALiveRefusalDoesAsync} |
| A row moves under the batch's write (another writer changed it after the batch read it) | That row is read again and written on its own | {verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_ARowThatMovesUnderTheBatchsWrite_IsReadAgainAndWrittenOnItsOwnAsync} |
| The database rejects a row | That row is written on its own; if it fails there, only its stream fails, and the batch's other rows are written | {verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_ARowTheSinkRejects_IsWrittenOnItsOwn_AndAFailureThereFailsOnlyItsStreamAsync} |
| A stream that [ends in a purge](#terminal-purges) | The purge marker is recorded before the batch removes the row, and the purge is counted as the per-row purge is | {verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_APurge_IsWrittenWithTheBatch_AndCountedAsThePerRowPurgeIsAsync} |
| An upcaster re-keyed some of a stream's events onto another row | Those events are handed over to be folded with that row after the batch, in the stream's own order, as the stream's own rebuild hands them over; the ones after its own row only when its own row's write did not fail | {verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_AStreamWhoseEventsWereRekeyed_FoldsEveryRowAsThePerRowRebuildDoesAsync, PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_AStreamWhoseOwnRowFails_HandsOverTheEventsRekeyedAfterIt_AsItsOwnRebuildDoesAsync} |
| The batch cannot take its locks | Logged at Warning, naming the perspective and the batch's size; each stream of the batch is rebuilt on its own | {verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_WhenTheBatchCannotTakeItsLocks_LogsIt_AndRebuildsEachStreamOnItsOwnAsync} |
| The rebuild is canceled while the batch takes its locks | The rebuild ends; its streams are not rebuilt one by one instead | {verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_CanceledWhileTheBatchTakesItsLocks_EndsTheRebuild_RatherThanRebuildingEachStreamAsync} |
| The batched read left a stream out | That stream is rebuilt on its own | {verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_AStreamTheBatchedReadLeftOut_IsRebuiltOnItsOwnAsync} |
| The host registers its own flush policy (`IApplyBatchStrategy`) | The batch is written through it, as a live batch is | {verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_WritesThroughTheHostsFlushPolicy_WhenItRegistersOneAsync} |

**When each row is still written on its own.** The batched write follows the perspective's
[write mode](write-modes#selection), and needs a write sink and a batch read:

| Case | Why | Verified |
|---|---|---|
| The service or the perspective writes per stream (`PerspectiveWorkerOptions.WriteMode`, or `[PerspectiveWriteMode(PerspectiveWriteMode.PerStream)]`) | A rebuild in place writes the way the live worker writes | {verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_OfAServiceThatWritesPerStream_WritesEachRowOnItsOwnAsync} |
| A perspective with no generated runner | Only a generated runner prepares a write | {verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_OfAPerspectiveWithNoGeneratedRunner_WritesEachRowOnItsOwnAsync} |
| The Dapper driver, or any host that registers no write sink | There is nothing to write a batch through | {verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_WritesEachBatchsRowsThroughTheSinkWithOneWrite_NotOneWritePerRowAsync} |
| A container that cannot say whether a write sink is registered (no `IServiceProviderIsService`) | The rebuild cannot tell a sink is there | {verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_InAContainerThatCannotSayWhatItRegisters_WritesEachRowOnItsOwnAsync} |
| A stream read on its own (`StreamReadBatchSize` 1 or below, or a stream with [archived data](#archived-data)) | Its batch read did not hold it | {verified: PerspectiveRebuilderBatchedWriteTests.Rebuild_InPlace_ReadingEachStreamOnItsOwn_WritesEachRowOnItsOwnAsync} |

A [blue-green rebuild](#blue-green) is unchanged: its first pass writes the empty shadow table through the
[staging load](#staging-load), and a prepared write names the live table, not the shadow.

**What it costs.** Measured with `Rebuild_SendsTheSameStatementsForTheSameBatches_WhateverTheirStreamCountAsync`: a rebuild
of 4, 8 and 12 selected streams, each in two batches, counting every statement the rebuild sends:

| Streams | Statements before | Statements after |
|---|---|---|
| 4 | 13 | 11 |
| 8 | 17 | 11 |
| 12 | 22 (calculated) | 13 |

Before, every stream added a write of its own. Now each batch writes its rows with one statement per write shape (one
for the batch's new rows and one for its existing ones), at most two per batch unless its rows fold more than
`MaxFoldedEventsHeld` events between them, so a rebuild's
statements grow with its batches, not its streams, as a blue-green rebuild's already do.

## Archived data {#archived-data}

{verified: PerspectiveRebuilderArchivedDataTests.RebuildArchivedData_DefaultsToSkip_OnTheEnumAndOnARebuildRequestAsync, PerspectiveRebuilderArchivedDataTests.Rebuild_ByDefault_SkipsAStreamArchivedWhole_AndReportsItSkippedNotFailedAsync, PerspectiveRebuilderArchivedDataTests.Rebuild_IncludeWhileLive_ReplaysAPrefixArchivedStreamFromItsStart_AndStillSkipsOneArchivedWholeAsync, PerspectiveRebuilderArchivedDataTests.Rebuild_IncludeAll_ReplaysAStreamArchivedWhole_AndOneArchivedThroughAPrefix_FromTheirStartAsync}

A rebuild re-derives rows from events, and some of a stream's events may be in the
[archive](../events/archive-store). Whether a rebuild reaches into the archive is chosen per rebuild, with
`RebuildArchivedData`. By default it does not.

| Value | What the rebuild may read |
|---|---|
| `Skip` (0, the default) | Nothing archived. A stream archived through a prefix starts from its newest live snapshot; a stream archived whole is skipped. |
| `IncludeWhileLive` (1) | The archived prefix of a stream that is still alive, read through the archive from the stream's start. A stream archived whole is still skipped. |
| `IncludeAll` (2) | Every archived event, a stream archived whole included. |

A stream is **alive** while it still has live (not archived) events, so only a prefix of it is archived. A stream
archived whole is not alive. How much of each stream is archived comes from the stream lifecycle ledger, which the
rebuild asks once per phase for the streams it is about to replay.

Set the choice on the operator's command, or on the `RebuildOrigin` you pass to the rebuilder:

```csharp{title="Choosing what a rebuild reads of the archive" description="A rebuild command and a direct rebuilder call that opt in to archived data; with neither set, the rebuild reads none." category="Perspectives" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Rebuild", "Archive"] tests=["RebuildPerspectiveCommandReceptorCoverageTests.HandleAsync_CarriesTheCommandsArchivedDataChoice_OnTheOriginAsync", "PerspectiveRebuilderArchivedDataTests.Rebuild_IncludeWhileLive_ReplaysAPrefixArchivedStreamFromItsStart_AndStillSkipsOneArchivedWholeAsync", "PerspectiveRebuilderArchivedDataTests.Rebuild_IncludeAll_ReplaysAStreamArchivedWhole_AndOneArchivedThroughAPrefix_FromTheirStartAsync"]}
// Through the system command: the receptor carries the choice onto the rebuild's origin.
await dispatcher.SendAsync(new RebuildPerspectiveCommand(
    PerspectiveNames: ["OrderPerspective"],
    IncludeStreamIds: [orderId]) {
  ArchivedData = RebuildArchivedData.IncludeWhileLive
});

// Directly on the rebuilder.
var result = await rebuilder.RebuildStreamsAsync(
    "OrderPerspective",
    [orderId],
    new RebuildOrigin(RequestedBy: "ops: incident 1234") { ArchivedData = RebuildArchivedData.IncludeAll });
```

### What each stream does {#archived-data-per-stream}

| Stream | `Skip` (default) | `IncludeWhileLive` | `IncludeAll` |
|---|---|---|---|
| Nothing archived | Replays from its start | Same | Same |
| Archived through a prefix (alive) | Restores its newest live snapshot and replays the hot events after it, folding the [collectives the snapshot does not hold](../messaging/collective-events#collective-replay-from-a-start) (past its [mark](snapshots#collectives)); **skipped** when it has no live snapshot | Replays from its start through the archive | Same as `IncludeWhileLive` |
| Archived whole (not alive) | **Skipped** | **Skipped** | Replays from its start through the archive; its cursor is [parked](#archived-data-parked-cursor) |
| Prefix archive [deleted](#archived-data-deleted) (alive) | Same as a prefix still archived: restores its newest live snapshot, **skipped** with none | **Skipped**, with a warning | **Skipped**, with a warning |
| Whole archive [deleted](#archived-data-deleted) | **Skipped**, with a warning | **Skipped**, with a warning | **Skipped**, with a warning |

A skipped stream's row is left as it is. It is counted in [`RebuildResult.StreamsSkipped`](#reading-the-result),
never as a failure, and the rebuild logs how many streams it skipped and which choice skipped them. A host with no
archive registered rebuilds every stream from its start, as before.

### Why each choice {#archived-data-reasons}

| Choice | Reason | Verified |
|---|---|---|
| The default is `Skip`, and `Skip` is 0. | Reading the archive costs a restore-sized read per stream and may reach cold storage, so a rebuild does not do it unasked. An unset value (a command or origin built before the option existed, or no origin at all) is the safe one. | {verified: PerspectiveRebuilderArchivedDataTests.RebuildArchivedData_DefaultsToSkip_OnTheEnumAndOnARebuildRequestAsync, PerspectiveRebuilderArchivedDataTests.Rebuild_WithNoOrigin_ReadsNoArchivedDataAsync} |
| By default a stream archived whole is skipped and reported as skipped. | Its events are all archived, so rebuilding it would read only the archive. Skipping it also removes the cursor failure it used to cause. A rebuild of named streams that skipped them all succeeds, because nothing went wrong. | {verified: PerspectiveRebuilderArchivedDataTests.Rebuild_ByDefault_SkipsAStreamArchivedWhole_AndReportsItSkippedNotFailedAsync, ArchiveReadThroughIntegrationTests.Rebuild_WithoutIncludeAll_SkipsAStreamArchivedWhole_AndReportsItSkippedAsync} |
| By default a stream archived through a prefix starts from its newest live snapshot and reads no archived event. | After a prefix archive the newest snapshot is live: an archive refuses a prefix that reaches the newest snapshot any perspective holds for the stream. The snapshot plus the hot events after it is the whole stream without the archive. It runs the rewind's replay from a model, under the apply lock. | {verified: PerspectiveRebuilderArchivedDataTests.Rebuild_ByDefault_StartsAStreamArchivedThroughAPrefix_FromItsNewestLiveSnapshotAsync, ArchiveReadThroughIntegrationTests.Rebuild_ByDefault_StartsAStreamArchivedThroughAPrefix_FromItsNewestLiveSnapshot_AndReadsNoArchivedEventAsync} |
| A snapshot is live when no archived event lies after it: no archive covers it, or it was taken at the archive's last version (`PerspectiveSnapshotFloor.IsLive`). After a [NewGeneration](../events/archive-store#new-generation) append the final snapshot sits exactly at that boundary, so the default rebuild starts from it and replays only the live tail; a newest snapshot strictly inside the archive, or one that records no version, is not live and the stream is **skipped** (#1734). | The boundary snapshot is the base the new generation continues from, with every later event hot; a snapshot strictly inside would leave archived events unfolded, and the default never reads the archive. | {verified: ArchiveReadThroughIntegrationTests.Rebuild_ByDefault_AfterANewGeneration_StartsFromTheSnapshotAtTheArchiveBoundary_AndReplaysOnlyTheLiveTailAsync, ArchiveReadThroughIntegrationTests.Rebuild_ByDefault_AfterANewGeneration_SkipsAStreamWhoseNewestSnapshotIsStrictlyInsideTheArchiveAsync, PerspectiveSnapshotFloorTests.IsLive_NoArchive_AtTheBoundary_AndPastIt_StrictlyInside_OrWithNoVersion_IsNotAsync} |
| That replay folds the row's collectives committed after the snapshot's event, in commit order among the hot events, even when no stream event follows the snapshot. | The snapshot holds the collectives committed before its event and none after; the rest are the row's news, as in a [rewind from a snapshot](../messaging/collective-events#collective-replay-from-a-start). | {verified: CollectiveReplayRebuildIntegrationTests.Rebuild_ByDefault_FromTheNewestLiveSnapshot_FoldsACollectiveCommittedAfterItAsync, CollectiveReplayRebuildIntegrationTests.Rebuild_ByDefault_FromASnapshotAtTheStreamsLastEvent_StillFoldsTheCollectivesCommittedAfterItAsync} |
| When the snapshot records a [collectives mark](snapshots#collectives) H, that replay starts from H: it folds the row's collectives stamped past H and every unstamped one, and none at or below H, whatever their position against the snapshot's event. A snapshot with no mark (written before migration 275) keeps the rule above. | A live snapshot is the row as the live apply read it, while the collective sink applies collectives on its own, so its event alone cannot say which collectives it holds. H is taken only when no collective of the row is in flight, so every collective at or below it is in the snapshot and none past it is. A rewind starts from the same mark. | {verified: CollectiveReplayRunnerTests.ADefaultRebuildFromTheNewestSnapshot_StartsFromItsMarkAsync, CollectiveReplayRunnerTests.ARewindFromASnapshotThatRecordsItsCollectives_StartsFromItsMarkAsync} |
| A prefix stream with no live snapshot is skipped, not failed. | Without a snapshot the only start is the stream's start, which is archived. A hand-written runner that cannot start from a snapshot (the interface's default) skips such a stream the same way and keeps compiling. | {verified: PerspectiveRebuilderArchivedDataTests.Rebuild_ByDefault_SkipsAStreamArchivedThroughAPrefix_ThatHasNoLiveSnapshotAsync, PerspectiveRebuilderArchivedDataTests.Rebuild_ByDefault_WithARunnerThatCannotStartFromASnapshot_SkipsAPrefixArchivedStreamAsync, ArchiveReadThroughIntegrationTests.Rebuild_ByDefault_SkipsAStreamArchivedThroughAPrefix_WithNoLiveSnapshot_AndReportsItSkippedAsync} |
| Under `Skip` the event store's archive seam returns only hot events, on every read from the start. | `Skip` means no archived event is read at all, whichever reader the rebuild calls. | {verified: ArchiveAwareEventStoreDecoratorTests.ARebuildThatSkipsArchivedData_ReadsOnlyTheHotEvents_OnEveryReadPathAsync} |
| `IncludeWhileLive` replays a live stream from its start through the archive, and still skips a stream archived whole. | It is the rebuild an operator expects of a stream that is still in use: the same row as the stream never archived. A stream archived whole stays out, because rebuilding it means parking its cursor, which is a separate decision. | {verified: PerspectiveRebuilderArchivedDataTests.Rebuild_IncludeWhileLive_ReplaysAPrefixArchivedStreamFromItsStart_AndStillSkipsOneArchivedWholeAsync, ArchiveReadThroughIntegrationTests.Rebuild_ThatReadsArchivedData_AHotStream_AndOneArchivedThroughAPrefix_FoldToTheSameRowAsync, ArchiveReadThroughIntegrationTests.Rebuild_WithoutIncludeAll_SkipsAStreamArchivedWhole_AndReportsItSkippedAsync, ArchiveAwareEventStoreDecoratorTests.ARebuildThatIncludesArchivedData_ReadsThroughTheGapAsync} |
| `IncludeAll` also replays a stream archived whole, from its start through the archive. | For a rebuild that must cover every row a perspective holds, archived or not. | {verified: PerspectiveRebuilderArchivedDataTests.Rebuild_IncludeAll_ReplaysAStreamArchivedWhole_AndOneArchivedThroughAPrefix_FromTheirStartAsync, ArchiveReadThroughIntegrationTests.Rebuild_IncludeAll_RebuildsAStreamArchivedWhole_ParksItsCursor_AndTheRestoreBringsTheCursorBackAsync} |
| The choice travels on the request (`RebuildOrigin.ArchivedData`, `RebuildPerspectiveCommand.ArchivedData`) and is held ambient while the rebuild replays (`RebuildArchivedDataAccessor.Current`). | `RebuildOrigin` already goes everywhere a rebuild does: the rebuilder overloads, a run recorded for the streams' owners, the background queue and the rebuild events. Holding it ambient lets the readers the rebuild calls (the archive seam, the collective replay) honor it with no new parameter on every read. It applies only while the processing mode is `Rebuild`, and the previous value is put back afterwards. | {verified: RebuildPerspectiveCommandReceptorCoverageTests.HandleAsync_CarriesTheCommandsArchivedDataChoice_OnTheOriginAsync, PerspectiveRebuilderArchivedDataTests.Rebuild_HoldsItsArchivedDataChoice_AmbientForItsReaders_AndRestoresItAfterwardsAsync} |
| Both Postgres drivers register the ledger lookup (`IArchivedStreamExtents`). | The rebuild decides per stream from one lookup per phase, the same way on either driver. | {verified: ArchivedStreamRebuildSqlTests.TheDriver_RegistersTheArchivedStreamExtents_OnItsArchiveConnectionAsync, DapperArchivedStreamRebuildTests.AddWhizbangPostgres_RegistersTheArchivedStreamExtents_ThatNameTheStreamsArchivedWholeAndThroughAPrefixAsync} |

The tests live in `tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderArchivedDataTests.cs`,
`tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ArchiveAwareEventStoreDecoratorTests.cs`,
`tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/ArchiveReadThroughIntegrationTests.cs`,
`tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedStreamRebuildSqlTests.cs`,
`tests/Whizbang.Data.EFCore.Postgres.Tests/RebuildPerspectiveCommandReceptorCoverageTests.cs` and
`tests/Whizbang.Data.Dapper.Postgres.Tests/DapperArchivedStreamRebuildTests.cs`. Each fails if its choice flips.

### A deleted archive {#archived-data-deleted}

{verified: ArchivedStreamRebuildSqlTests.Extents_TellAStreamWhoseArchiveWasDeleted_FromOneThatNeverHadAnArchiveAsync, PerspectiveRebuilderArchivedDataTests.Rebuild_ThatReadsArchivedData_SkipsAStreamWhosePrefixArchiveWasDeleted_AndReportsItSkippedAsync, PerspectiveRebuilderArchivedDataTests.Rebuild_ByDefault_StartsAStreamWhosePrefixArchiveWasDeleted_FromItsNewestLiveSnapshotAsync, PerspectiveRebuilderArchivedDataTests.Rebuild_SkipsAStreamWhoseWholeArchiveWasDeleted_WhateverItsChoiceAsync, ArchivedStreamRebuildSqlTests.Extents_AnArchivedRowWithNoLocator_ReadsWholeDeleted_EvenWithoutTheDeletionStampAsync, ArchivedStreamRebuildSqlTests.Extents_AStreamRestoredFromALaterArchive_AfterItsEarlierArchiveWasDeleted_StillReadsPrefixDeletedAsync}

[Deleting an archive](../events/archive-store#deleting-an-archive) removes the archived events for good. A stream
archived through a prefix stays alive, so once its archive was deleted, its hot events are only part of its history.
Before migration 274 the ledger kept no record of the deletion, and a rebuild read such a stream as one never
archived: it replayed it from its first hot event and wrote that partial history as the row
([#1958](https://github.com/whizbang-lib/whizbang/issues/1958)).

The ledger now records the deletion (`archive_deleted_at` on `wh_stream_lifecycle`), and the extents lookup reports
two more values of `ArchivedStreamExtent`:

| Extent | The stream |
|---|---|
| `PrefixDeleted` (3) | Was archived through a prefix, and that archive was deleted. It is alive, and the history its archive held is gone. |
| `WholeDeleted` (4) | Was archived whole, and that archive was deleted. Nothing of it remains to replay. |

A stream skipped for a deleted archive is logged at Warning, naming the stream and the deleted extent, and counted in
[`RebuildResult.StreamsSkipped`](#reading-the-result), never as a failure. Its row is left as it is.

| Choice | Reason | Verified |
|---|---|---|
| The ledger tells a deleted archive from no archive, and keeps telling it. A stream archived again after its archive was deleted still reads `PrefixDeleted`, and so does one then restored from that later archive. A stream restored in full before its archive was deleted lost nothing and has no entry. | The deleted events are gone for good, whatever is archived or restored afterwards. | {verified: ArchivedStreamRebuildSqlTests.Extents_TellAStreamWhoseArchiveWasDeleted_FromOneThatNeverHadAnArchiveAsync, ArchivedStreamRebuildSqlTests.Extents_AStreamRestoredFromALaterArchive_AfterItsEarlierArchiveWasDeleted_StillReadsPrefixDeletedAsync} |
| Under `IncludeWhileLive` and `IncludeAll` a stream whose prefix archive was deleted is skipped with a warning. | The caller asked for the stream's history from its start through the archive, and part of it no longer exists. A replay from the start would fold the hot events alone, and starting from the newest snapshot instead would silently change what the choice means. | {verified: PerspectiveRebuilderArchivedDataTests.Rebuild_ThatReadsArchivedData_SkipsAStreamWhosePrefixArchiveWasDeleted_AndReportsItSkippedAsync, ArchiveReadThroughIntegrationTests.Rebuild_ThatReadsArchivedData_SkipsAStreamWhosePrefixArchiveWasDeleted_AndReportsItSkippedAsync} |
| Under `Skip` such a stream still starts from its newest live snapshot, and is skipped with none. | `Skip` never reads the archive, so the deletion changes nothing it reads: the snapshot plus the hot events after it is still the stream. | {verified: PerspectiveRebuilderArchivedDataTests.Rebuild_ByDefault_StartsAStreamWhosePrefixArchiveWasDeleted_FromItsNewestLiveSnapshotAsync, ArchiveReadThroughIntegrationTests.Rebuild_ByDefault_StartsAStreamWhosePrefixArchiveWasDeleted_FromItsNewestLiveSnapshotAsync} |
| A stream whose whole archive was deleted is skipped under every choice, with the warning. | There is nothing left to replay. Under `IncludeAll` it used to replay nothing and fail the rebuild. | {verified: PerspectiveRebuilderArchivedDataTests.Rebuild_SkipsAStreamWhoseWholeArchiveWasDeleted_WhateverItsChoiceAsync, ArchiveReadThroughIntegrationTests.Rebuild_IncludeAll_SkipsAStreamWhoseWholeArchiveWasDeleted_AndReportsItSkippedAsync} |

**Known limit.** A prefix archive deleted before migration 274 left no record in the ledger, so it is not detected: a
rebuild, and a rewind, still read that stream as one never archived. A whole-stream archive deleted before 274 is
detected, because its row stays `Archived` with no locator, which the lookup reads as `WholeDeleted` {verified: ArchivedStreamRebuildSqlTests.Extents_AnArchivedRowWithNoLocator_ReadsWholeDeleted_EvenWithoutTheDeletionStampAsync}.

### The parked cursor {#archived-data-parked-cursor}

{verified: ArchivedStreamRebuildSqlTests.Completer_TheCursorOfAStreamArchivedWhole_IsParked_AndTheRestoreBringsItBackAsync, ArchivedStreamRebuildSqlTests.Completer_TheCursorOfAHotStream_IsWrittenLive_AndNothingIsParkedAsync, DapperArchivedStreamRebuildTests.Completer_TheCursorOfAStreamArchivedWhole_IsParked_AndTheRestoreBringsItBackAsync, DapperArchivedStreamRebuildTests.Completer_TheCursorOfAHotStream_IsWrittenLiveAsync}

A stream rebuilt under `IncludeAll` while it is archived whole ends on an archived event, which the live cursor table
must not name: the EF Core schema's cursor foreign key refuses it, and on any schema the cursor would point at an
event no read finds. An archive of the whole stream already parks the stream's cursors in
`wh_event_archive_cursors`, and a restore puts them back, so the rebuilt cursor is written there.

Both drivers' rebuild cursor completers call `wh_complete_rebuilt_cursor` (migration 273):

- while the stream's lifecycle row is `Archived`, the rebuilt cursor moves the parked one to the rebuilt event, or
  parks a new one;
- for any other stream, it is upserted into `wh_perspective_cursors`, exactly as the completers wrote it before.

Since migration 556 the completers write a whole flush with `wh_complete_rebuilt_cursors`, which makes the same
choice for every cursor of the flush in one statement ([batched reads](#batched-reads)).

Parking keeps the exact position, so a restore brings back the cursor the rebuild recorded, with the events it
names, rather than one to work out again.

The rebuilt row itself is written to the perspective's table, whatever the perspective's
[policy for rows of archived streams](../events/archive-store#perspective-rows): `IncludeAll` is an explicit request to
cover every row. Under `Archive`, a later restore keeps that row and discards the archived copy, as it keeps a cursor
made since over its parked one. The default rebuild skips a stream archived whole, so a row an archive dropped or moved
stays out of its table. {verified: ArchivedStreamRowsSqlTests.Archive_ARowWrittenSinceTheArchive_IsKeptByTheRestore_AndTheArchivedCopyGoesAsync, PerspectiveRebuilderArchivedDataTests.Rebuild_ByDefault_SkipsAStreamArchivedWhole_AndReportsItSkippedNotFailedAsync}

### Rewinds are unchanged {#archived-data-rewinds}

{verified: ArchiveAwareEventStoreDecoratorTests.ARewind_AndALiveRead_ReadThroughTheGap_WhateverARebuildWouldChooseAsync, CollectiveReplayOrderingTests.Interleave_InAReplay_ListsTheCollectiveStreamsArchivedWhole_WhateverARebuildWouldChooseAsync, ArchiveReadThroughIntegrationTests.Rewind_WithoutASnapshot_OfAStreamArchivedWhole_FoldsToTheSameRowAsTheHotCopyAsync, PerspectiveRewindWriteCheckTests.ARewindFromASnapshotTheArchiveCovers_ReadsThroughTheArchive_AboveTheSnapshotsVersionAsync}

The choice applies to rebuilds only. A [rewind](rewind) and a live read still read through the archive, and a rewind
past an archived snapshot still reads the archived events above it
([rewind past an archived snapshot](../events/archive-store#rewind-past-an-archived-snapshot)). A rewind repairs a
row the live path has already built, so it must fold every event the row was built from. A rewind also folds the
row's [collective events](../messaging/collective-events#collective-replay-from-a-start), as a rebuild does.

A rewind whose replay needs archived history (from the stream's start, or from a snapshot an archive covers) treats a
[deleted archive](#archived-data-deleted) as a rebuild that opts in to archived data does: it refuses, leaves the row
and the cursor as they are, and reports its late event dropped. It cannot start from the newest live snapshot as `Skip`
does, because that snapshot sits after the late event. See [a deleted archive](rewind#deleted-archive).
{verified: RewindDeletedArchiveTests.ARewindFromTheStreamsStart_OfAStreamWhoseArchiveWasDeleted_IsRefused_AndNamesTheLateEventDroppedAsync, ArchiveReadThroughIntegrationTests.Rewind_WithoutASnapshot_OfAStreamWhosePrefixArchiveWasDeleted_IsRefused_AndLeavesTheRowAsItWasAsync}

With `Whizbang:Archive:ReadThrough` set to `false`, nothing reads through the archive, so a rebuild that opts in folds
only what is hot.

## RebuildResult {#reading-the-result}

```csharp{title="RebuildResult" description="What a rebuild did: streams requested, refused, rebuilt and purged" category="Architecture" difficulty="BEGINNER" tags=["Fundamentals", "Perspectives", "RebuildResult"] tests=["PerspectiveRebuilderTests.RebuildInPlaceAsync_WithRegisteredPerspective_ProcessesAllStreamsAsync", "PerspectiveRebuilderTests.RebuildStreamsAsync_WhenEveryNamedStreamIsRefused_ReportsTheRefusalsAsAFailureAsync", "PerspectiveRebuilderIntegrationTests.RebuildStreamsAsync_ReportsHowManyRequestedStreamsItActuallyFoundAsync", "PerspectiveRebuilderArchivedDataTests.Rebuild_ByDefault_SkipsAStreamArchivedWhole_AndReportsItSkippedNotFailedAsync"]}
public record RebuildResult(
    string PerspectiveName,
    int StreamsProcessed,
    int EventsReplayed,
    TimeSpan Duration,
    bool Success,
    string? Error) {
  public int StreamsRequested { get; init; }
  public int StreamsRefused { get; init; }
  public int StreamsPurged { get; init; }
  public int StreamsSkipped { get; init; }
  public int StreamsAlreadyCorrect { get; init; }
  public int StreamsWriteRefused { get; init; }
  public int StreamsWithoutModel { get; init; }
  public int StreamsWithoutEvents { get; init; }
  public int StreamsFailed { get; init; }
  public IReadOnlyList<CollectiveLoss> RecordedLosses { get; init; } = [];
  public RebuildOutcome Outcome { get; }   // Failed, Completed or CompletedWithRecordedLosses
}

public enum RebuildOutcome { Completed = 0, CompletedWithRecordedLosses = 1, Failed = 2 }

public sealed record CollectiveLoss(long ApplyId, Guid CollectiveId, string EntryKey, string? Tenant, string ModelName);
```

| Property | Meaning |
|---|---|
| `StreamsRequested` | How many stream ids you named, for a rebuild of selected streams. Zero for a whole-perspective rebuild. |
| `StreamsRefused` | Streams left alone because they are state-based (ephemeral or compacted), so not a rebuildable source of truth. |
| `StreamsProcessed` | Streams where events for this perspective were found and replayed. A named stream with no events does not count. |
| `StreamsPurged` | Rebuilt rows that ended purged. See [terminal purges](#terminal-purges). |
| `StreamsSkipped` | Streams left alone for their [archived data](#archived-data): under the default `Skip`, a stream archived whole or one archived through a prefix with no live snapshot; under `IncludeWhileLive`, a stream archived whole; under every choice, a stream whose whole archive was [deleted](#archived-data-deleted), and under `IncludeWhileLive` and `IncludeAll`, one whose prefix archive was deleted. Their rows are left as they are. |
| `StreamsAlreadyCorrect` | Streams whose fold equals the row already stored, or whose fold produces no model and that had no row, so the store wrote nothing: the read model was already right. Counted in `StreamsProcessed` as rebuilt and verified, so the rows the rebuild actually rewrote are `StreamsProcessed - StreamsAlreadyCorrect` |
| `StreamsWriteRefused` | Streams whose fold differs from the stored row, and whose write the row's ordering guard refused. Their rows keep what they hold, and they are not rebuilt; each is logged at Warning |
| `StreamsWithoutModel` | Streams whose events were folded but none produced a model, and that had no stored row: the perspective owes them no row. Also counted in `StreamsProcessed` and `StreamsAlreadyCorrect`, never a failure. See [a fold that yields no model](#no-model) |
| `StreamsWithoutEvents` | Streams with no events for this perspective |
| `StreamsFailed` | Streams (and rows folded from re-keyed events) that threw while replaying. See [failed streams](#failed-streams). |
| `RecordedLosses` | Collectives applied before stamping that the rebuild could not fold because their payload is gone. See [recorded losses](#recorded-losses). |
| `Outcome` | How the rebuild ended: `Failed` when `Success` is false, `Completed` when it left nothing out, `CompletedWithRecordedLosses` when `RecordedLosses` is not empty. |

**Naming streams and rebuilding none of them is a failure.** A rebuild of selected streams that refuses every one,
or finds no events for any, returns `Success = false` with an `Error` that says which. Read as a success, it hid 32
unrepaired rows behind a run that looked clean (#1162). A stream skipped for its archived data is the exception: it is
reported in `StreamsSkipped`, so a rebuild of named streams that skipped them all succeeds.

### A stream that fails to replay {#failed-streams}
{verified: PerspectiveRebuilderFailedStreamsTests.RebuildStreamsAsync_OneOfThreeStreamsFails_IsNotASuccess_AndKeepsTheOtherTwoAsync, PerspectiveRebuilderFailedStreamsTests.RebuildInPlaceAsync_OneOfThreeStreamsFails_IsNotASuccess_AndKeepsTheOtherTwoAsync, PerspectiveRebuilderFailedStreamsTests.RebuildStreamsAsync_EveryStreamSucceeds_ReportsNoFailure_AndCompletesAsync, PerspectiveRebuilderFailedStreamsTests.RebuildStreamsAsync_ManyFailedStreams_NamesTheFirstFewAndCountsTheRestAsync, PerspectiveRebuilderFailedStreamsTests.RebuildStreamsAsync_EveryNamedStreamFails_SaysTheyFailedRatherThanThatNothingWasThereAsync}

`StreamsFailed` counts the streams (and rows folded from re-keyed events) that threw while replaying. The rebuild
carries on with the rest and keeps every stream that rebuilt, but a rebuild with any failed stream reports
`Success = false`. Its `Error` names the count and the first five ids:

```text
2 of 40 stream(s) failed to replay: 0199..., 0199.... The 38 stream(s) that rebuilt are kept; each failure is logged with its exception.
```

With more than five failures the list ends with "and K more". The rebuild emits `PerspectiveRebuildFailed` instead of
`PerspectiveRebuildCompleted`, and each failure is logged with its exception. Before #2376 a failed stream was logged
and the run still reported success, so a rebuild that left streams unrebuilt read as clean.

A caller checking whether anything was rebuilt should read `StreamsProcessed`, not `Success`. A failed stream keeps
the row it had in every mode: in a [blue-green](#blue-green) rebuild its live row is copied into the rebuilt table
before the swap, and the `Error` says so ([streams that fail to replay](#blue-green-failed-streams)).

#### A transient database failure is retried {#transient-retry}

{verified: PerspectiveRebuilderTests.Rebuild_StreamHitsTransientDatabaseFailureOnce_RetriesAndRebuildsItAsync, PerspectiveRebuilderTests.Rebuild_AStreamWhoseTransientFailureOutlastsItsRetries_FailsAfterItsAttemptsAsync}

One transient database failure used to be enough to fail a stream: a pooler's query wait timeout, a lost connection, a
deadlock. A stream's replay now retries a
[transient database failure](../workers/transient-database-failures#what-counts-as-transient) with bounded backoff, as
the outbox and inbox batchers do: up to **four attempts**, the first included, waiting 250 ms, 500 ms and then 1 s
between them (doubling, capped at 5 s). Before each retry it forgets what the failed attempt queued (its pending cursor
completions and staged rows) and reads the stream again on its own. Each retry is logged at Information:

```text{title="A rebuild retrying a transient database failure" description="Logged before a stream's replay is retried after a transient database failure, with the reason, the attempt and the wait." category="Perspectives" difficulty="BEGINNER" tags=["perspectives", "rebuild", "transient", "retry", "logging"] tests=["PerspectiveRebuilderTests.Rebuild_StreamHitsTransientDatabaseFailureOnce_RetriesAndRebuildsItAsync"]}
Rebuild {Perspective}: stream {StreamId} hit a transient database failure ({Reason}) on attempt {Attempt} of {Attempts}; replaying it again in {DelayMs} ms (#3103)
```

Any other failure, or a transient one that outlasts the four attempts, fails the stream as before.

### Completed with recorded losses {#recorded-losses}

{verified: CollectiveReplayLossesTests.ARebuildResult_SaysHowItEnded_LossesNeverAPlainSuccessAsync, CollectiveReplayLossesTests.Losses_AreCollectedOnlyWhileACollectionIsBegun_EachApplyOnce_AndANestedOneReportsOutwardAsync, CollectivePayloadLossTests.ACollectiveAppliedBeforeStamping_WhosePayloadIsGone_IsLeftOut_RecordedOnceNamingIt_AlertedAndCounted_AndTheRebuildReportsItAsync}

A rebuild can complete and still leave something out: a [collective applied before
stamping](../messaging/collective-events#a-collective-whose-payload-is-gone) whose payload is gone (its stream archived
and the archive deleted, or purged). No record says which rows such a collective reached, so the rebuild folds it
nowhere, records the loss on its apply, and reports it ([#3031](https://github.com/whizbang-lib/whizbang/issues/3031)).
`Success` stays `true`, since every stream rebuilt, but the run is never a plain success:

| `Outcome` | When | Read |
|---|---|---|
| `Completed` | `Success`, and nothing left out | The rows are what the events say |
| `CompletedWithRecordedLosses` | `Success`, and `RecordedLosses` names at least one collective | The rebuilt rows lack those collectives. Each `CollectiveLoss` names the apply, the collective, its handler (`EntryKey`), tenant and model |
| `Failed` | `Success` is false | See `Error` and [failed streams](#failed-streams) |

The rebuilder logs the losses once at Warning:

```text{title="A rebuild completed with recorded losses" description="The Warning a rebuild logs when it left out collectives whose payload is gone." tests=["CollectivePayloadLossTests.ACollectiveAppliedBeforeStamping_WhosePayloadIsGone_IsLeftOut_RecordedOnceNamingIt_AlertedAndCounted_AndTheRebuildReportsItAsync"]}
{Mode} rebuild of perspective {Perspective} completed with recorded losses: {Count} collective(s) applied before stamping could not be read and are not in the rebuilt rows (#3031): {CollectiveIds}
```

A caller that treats `Success` as "nothing left out" reads `Outcome` instead. A stamped collective cannot be lost this
way: a replay that needs one and cannot read it [fails and names it](../messaging/collective-events#stamped-applies-on-replay).

### A fold equal to the stored row {#already-correct}

{verified: RebuildAlreadyCorrectRowTests.RebuildStreamsAsync_AFoldEqualToTheStoredRowTheGuardRefused_IsRebuiltAndVerifiedAsync, RebuildAlreadyCorrectRowTests.RebuildStreamsAsync_AFoldThatDiffersFromTheStoredRowTheGuardRefused_FailsAsRefusedAsync, PerspectiveRebuilderUnchangedReasonTests.RebuildStreamsAsync_AFoldThatEqualsTheStoredRow_IsRebuiltAndVerified_NotFailedAsync, PerspectiveRebuilderUnchangedReasonTests.RebuildStreamOfRunAsync_AFoldThatEqualsTheStoredRow_SucceedsSoTheRunDoesNotRetryItAsync, PerspectiveRebuilderUnchangedReasonTests.RebuildStreamsAsync_AWriteTheOrderingGuardRefused_FailsAndSaysSoAsync, PerspectiveRebuilderUnchangedReasonTests.RebuildOfAStreamWhoseFoldYieldsNoModel_SucceedsAsNoRowOwedAsync, PerspectiveRebuilderUnchangedReasonTests.RebuildStreamsAsync_AMixedRun_SeparatesRewrittenAlreadyCorrectRefusedNoModelAndNoEventsAsync, PerspectiveRowUnchangedTests.OfRefusedWrite_AFoldEqualToTheStoredRow_IsAlreadyCorrectAsync, PerspectiveRowUnchangedTests.OfRefusedWrite_AFoldThatDiffersFromTheStoredRow_IsAWriteRefusedAsync}

A correction rebuild (re-deriving rows after duplicate events were removed, for example) often folds a stream to
exactly the row it already has. The row's ordering guard then refuses the write, since nothing newer is being
written, and the rebuild used to report the stream as "folded but left the row unchanged". A multi-stream run retried
it three times and counted it failed (#2252).

When the guard refuses a write, the generated runner now compares the fold with the stored row, both serialized by
the same serializer and compared as JSON with property order aside (`PerspectiveRowUnchanged.OfRefusedWrite`), and
says why the row was left untouched on the cursor completion (`PerspectiveCursorCompletion.UnchangedReason`):

| `PerspectiveRowUnchangedReason` | When | Counted as |
|---|---|---|
| `AlreadyCorrect` | The fold equals the stored row | Rebuilt and verified (`StreamsProcessed` and `StreamsAlreadyCorrect`); a stream of a multi-stream run succeeds and is not retried |
| `WriteRefused` | The fold differs from the stored row (or either is missing) | Not rebuilt (`StreamsWriteRefused`); the row keeps what it holds |
| `NoModel` | Every event declined to produce a model, and no row was stored | Rebuilt and verified: no row is owed (`StreamsProcessed`, `StreamsAlreadyCorrect` and `StreamsWithoutModel`); see [a fold that yields no model](#no-model) |
| `Unreported` | The run wrote the row, folded nothing, or does not say (a hand-written runner) | Folded but unchanged, as before |

The completion log line splits the run the same way:

```text{title="A rebuild's completion line" description="The completion log splits the streams into rewritten, already correct, write refused, without a model and without events" category="Perspectives" difficulty="BEGINNER" tags=["perspectives", "rebuild", "logging", "RebuildResult"] tests=["PerspectiveRebuilderUnchangedReasonTests.RebuildStreamsAsync_AMixedRun_SeparatesRewrittenAlreadyCorrectRefusedNoModelAndNoEventsAsync"]}
Completed SelectedStreams rebuild of perspective OrderView: 40 streams in 812ms (25 rewritten, 15 already correct, 2 write refused, 1 without a model, 3 without events)
```

`Streams` there is `StreamsProcessed`: the rewritten and the already-correct streams together. A stream without a
model is among the already-correct ones and is also counted on its own.

### A fold that yields no model {#no-model}

{verified: PerspectiveRebuilderUnchangedReasonTests.RebuildOfAStreamWhoseFoldYieldsNoModel_SucceedsAsNoRowOwedAsync, PerspectiveRebuilderUnchangedReasonTests.RebuildStreamOfRunAsync_AFoldThatYieldsNoModel_SucceedsSoTheRunDoesNotRetryItAsync, PerspectiveRebuilderUnchangedReasonTests.RebuildStreamsAsync_AMixedRun_SeparatesRewrittenAlreadyCorrectRefusedNoModelAndNoEventsAsync, RunnerBaseLiveApplyTests.ARebuildWhoseFoldYieldsNoModel_OverAStaleStoredRow_RemovesTheRow_AsARepairAsync, RunnerBaseLiveApplyTests.ARebuildWhoseFoldYieldsNoModel_WithNoStoredRow_IsAlreadyCorrectAsync, RunnerBaseLiveApplyTests.ALiveBatchWhoseFoldYieldsNoModel_OverAStoredRow_KeepsTheRowAsync, PerspectiveRebuilderIntegrationTests.RebuildStreamsAsync_WhenItWritesNoRow_CountsTheStreamAlreadyCorrect_NotRewrittenAsync}

A perspective is fed every stream that holds an event it handles, but its `Apply` methods may decline to produce a model
for some of them. A perspective whose fold of a stream yields no model **owes that stream no row**, and a rebuild that
writes none has produced the correct read model. The integrity coverage audit asks for rebuilds of exactly such streams
(each holds an associated event and had no cursor), and until #3081 each one was reported as a failed
`perspective-rebuild` operation, and a multi-stream run retried it.

| The stream | What the rebuild does | Counted as |
|---|---|---|
| No model, and no stored row | Writes the cursor and nothing else | Succeeded and already correct: `StreamsProcessed`, `StreamsAlreadyCorrect` and `StreamsWithoutModel` |
| No model, over a stored row | Removes the stale row: the rebuild folds the whole stream and is the truth | Rebuilt (a repair): `StreamsProcessed`, not `StreamsWithoutModel` |

The removal writes **no purge marker**, because no event deleted the record: a later event that produces a model writes
the row again. Only a rebuild judges the stored row this way. A live batch folds onto the row it loaded, so a batch in
which no event produced a model leaves the stored row as it is.

### Streams that end in a purge {#terminal-purges}

When a stream's last event always purges the row, the rebuild deletes the row without folding the events before it:
whatever they fold, the last apply throws away. One perspective carried 1,206 such streams and 126,947 events; none of
them is folded now. A rewind does the same for a batch that ends in one.

"Always purges" is decided at build time, and conservatively. Only an `Apply` whose whole body is the purge counts:

```csharp{title="An Apply that always purges" description="Only an unconditional purge lets a rebuild skip the fold" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Rebuild", "Purge"] tests=["PerspectiveRunnerTerminalPurgeTests.AnApplyThatCanOnlyPurge_IsATerminalPurgeAsync", "PerspectiveRunnerTerminalPurgeTests.AnApplyThatMightNotPurge_IsReplayedAsync"]}
// Always purges: a stream that ends here is deleted without folding.
public ApplyResult<Account> Apply(Account current, AccountClosed e) => ApplyResult<Account>.Purge();

// Purges only sometimes: replayed in full, because skipping it could delete a row that should survive.
public ApplyResult<Account> Apply(Account current, AccountRetired e) =>
  e.Hard ? ApplyResult<Account>.Purge() : ApplyResult<Account>.Update(current);
```

`ModelAction.Purge` and `(null, ModelAction.Purge)` count too. A body with any other statement, or a condition, is
replayed as before.

"Last" means last for the row. The list a rebuild replays already has the row's collective events interleaved and its
re-keyed events gathered in, so a collective that lands after the purge, or any event that does, means the purge is not
the last word and the stream is replayed. Each purged row is logged with the event that ended it
(`Rebuild of perspective {Perspective} left stream {StreamId} purged: terminal event {PurgedBy}`), and the cursor
completion carries it as `PurgedBy`.

{verified: PerspectiveRebuilderIntegrationTests.RebuildStreamsAsync_WhenTheLastEventAlwaysPurges_DeletesTheRowWithoutFoldingTheStreamAsync, PerspectiveRebuilderIntegrationTests.RebuildStreamsAsync_WhenAnEventFollowsThePurge_ReplaysTheStreamAsync, PerspectiveRebuilderIntegrationTests.RebuildStreamsAsync_WhenItFindsNoneOfTheRequestedStreams_DoesNotReportSuccessAsync}

## System Commands

Trigger rebuilds across distributed services via messaging:

```csharp{title="System Commands" description="Trigger rebuilds across distributed services via messaging:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "System", "Commands"] unverified="Dispatcher command-send illustration; RebuildPerspectiveCommand and CancelPerspectiveRebuildCommand are covered by SystemCommandsTests, outside this page's PerspectiveRebuilderTests candidate set"}
// Rebuild specific perspectives
await dispatcher.SendAsync(new RebuildPerspectiveCommand(
    PerspectiveNames: ["OrderPerspective", "InventoryPerspective"],
    Mode: RebuildMode.BlueGreen));

// Rebuild all perspectives in-place
await dispatcher.SendAsync(new RebuildPerspectiveCommand(
    Mode: RebuildMode.InPlace));

// Rebuild specific streams only
await dispatcher.SendAsync(new RebuildPerspectiveCommand(
    PerspectiveNames: ["OrderPerspective"],
    IncludeStreamIds: [orderId1, orderId2]));

// Rebuild specific streams, replaying an archived prefix through the archive
await dispatcher.SendAsync(new RebuildPerspectiveCommand(
    PerspectiveNames: ["OrderPerspective"],
    IncludeStreamIds: [orderId1, orderId2]) {
  ArchivedData = RebuildArchivedData.IncludeWhileLive
});

// Cancel an in-progress rebuild
await dispatcher.SendAsync(new CancelPerspectiveRebuildCommand("OrderPerspective"));
```

`ArchivedData` (default `Skip`) says what the rebuild may read of archived streams; see
[archived data](#archived-data).

### On every data layer {#on-every-data-layer}

Both Postgres data layers handle `RebuildPerspectiveCommand` the same way. `AddWhizbangPostgres` (Dapper) and the
EF Core driver both register the command's receptor at the same three lifecycle stages (local dispatch, the sender's
outbox copy, and a copy arriving from another service). Both also register the background rebuild worker that a
whole-perspective blue-green rebuild is queued to. The receptor lives in `Whizbang.Data.Postgres`, which both drivers
reference.

| Choice | Why | |
|---|---|---|
| One shared registration, called by both drivers, rather than a copy in each. | The handler only needs Core abstractions. Before #1959 it lived in the EF Core driver, so a Dapper host that sent the command rebuilt nothing and could rebuild only by calling `IPerspectiveRebuilder` itself. A parity test fails if either driver stops registering it. | {verified: StartupParityTests.EachDriver_HandlesTheRebuildCommand_AndRunsItsBackgroundRebuildsAsync, DapperRebuildCommandTests.ABlueGreenRebuildCommand_OnADapperHost_IsHandedToTheBackgroundWorkerAsync} |

Code that constructs the receptor directly imports `Whizbang.Data.Postgres` (it was in
`Whizbang.Data.EFCore.Postgres` before #1959). Hosts that only send the command change nothing.

### The integrity audit repairs in its own service {#auto-repair-is-local}

The integrity audit finds coverage gaps: settled history a perspective of **this** service never folded. At
`IntegrityRepairMode.AutoRepairCapped` it repairs each one (up to `MaxAutoRebuildsPerAudit` per cycle) by running a
rebuild of that stream **in its own service**, through the same handling the command's receptor runs:
`IPerspectiveRebuildRequestHandler`, which both data layers register. The routing is the receptor's: with a multi-stream
store the stream is rebuilt by the instance that owns it, a whole-perspective blue-green rebuild goes to the background
queue, otherwise it runs where it was asked. Nothing is put on the transport.

An operator's `RebuildPerspectiveCommand` is unchanged: it is a system command, broadcast to every service, and each
service rebuilds what it hosts.

| Choice | Why | |
|---|---|---|
| The audit's repair runs in-process, through the shared handler, and is never sent. | The audit found the gap in its own perspective, so it always owns what it repairs. A command sent through the dispatcher is broadcast, so every other service hosting a perspective of that name rebuilt a stream it never found missing, and each one's own audit then did the same again (#2344). | {verified: PerspectiveRebuilderIntegrationTests.TheAuditsRepair_RebuildsItsOwnGap_AndPutsNothingOnTheWireAsync, IntegrityAuditWorkerTests.LocalGaps_ReportAndRepairCappedInThisServiceAsync} |
| An operator's command stays broadcast. | An operator names a perspective without knowing which service hosts it, asks for every perspective with `null`, or names one that two services host. Only a broadcast reaches all of them. | {verified: RebuildCommandReceptorRegistrarTests} |
| One handler type, used by the receptor and the audit. | The selection, the stream filter and the routing to owners or the queue are written once, so the two paths cannot drift apart. | {verified: PerspectiveRebuilderIntegrationTests.TheAuditsRepair_RebuildsItsOwnGap_AndPutsNothingOnTheWireAsync} |
| A host with no rebuild handling reports the gap and repairs nothing. | Sending the command instead would hand the repair to other services, the very thing the first row rules out. The report says no rebuild was asked for, and a warning names the missing registration. | {verified: IntegrityAuditWorkerTests.AutoRepair_WithNoRebuildHandling_ReportsTheGapAsNotRepairedAndSendsNothingAsync} |

### A service with no perspectives {#a-service-with-no-perspectives}

An operator's `RebuildPerspectiveCommand` reaches every service, including one that hosts no perspectives at all. Such
a service has no generated perspective registry, and it answers the command the way a service answers a perspective it
does not host: it logs, at Warning, that the command has nothing to rebuild on this service, and returns. The rebuilder
on such a service answers a direct rebuild with a failed result that says no runner was found, and lists no streams to
replay.

| Choice | Why | |
|---|---|---|
| No registry is read as no perspectives, not as a missing service. | The rebuild receptor is registered on every service and the command is broadcast, so a service with no perspectives receives every operator's rebuild. Resolving the registry as required made each delivery throw (#2718). | {verified: RebuildOnAHostWithoutPerspectivesTests.ABroadcastRebuild_OnAHostWithNoPerspectives_LogsNothingToRebuild_AndDoesNotThrowAsync, PerspectiveRebuilderWithoutRegistryTests.RebuildStreamsAsync_OnAHostWithNoRegistry_ReportsNoRunner_NotAMissingServiceAsync} |

## The operations ledger {#operations-ledger}

Each service keeps a durable ledger of the long-running operations it was asked to run, starting with perspective
rebuilds: one row per requested operation in the framework table `wh_operations`, on the service's own database. A row
says what was asked for (the perspective, the mode, the streams or all of them), who asked, where it stands, how many
times it was started, the counts its last attempt reported, why it failed, and when it was requested, started, finished
and is next due.

The rebuild request handler records every rebuild it accepts, whichever way the rebuild runs. An operator's
`RebuildPerspectiveCommand` and the integrity audit's coverage-gap repair both go through it, so both get a row without
opting in. The audit's rows are recorded as requested by `integrity-audit` (`OperationRequesters.INTEGRITY_AUDIT`); a
command that names no `RequestedBy` is recorded as `operator`. The one rebuild the framework queues by itself, after a
protected member's storage changed, goes onto the same background queue and is recorded as requested by
`protected-storage` ([below](#protected-storage-rebuilds)).

```mermaid{caption="The states of a rebuild in the operations ledger: a queued rebuild is claimed by a live instance, handed back when its host stops, retried after a failed attempt, and reaped once finished and past the retention." tests=["OperationLedgerSqlTests.RequestAsync_Queued_IsRecordedRequested_AndOnceAsync", "OperationLedgerSqlTests.ClaimAsync_TakesTheOldestQueuedOperation_AndLeasesItAsync", "OperationLedgerSqlTests.ReleaseAsync_HandsTheOperationBack_WithoutCountingTheAttemptAsync", "OperationLedgerSqlTests.FinishAsync_WithARetry_QueuesItAgain_AndItIsNotClaimedBeforeItIsDueAsync", "OperationLedgerSqlTests.ClaimAsync_AnOperationThatLostItsHolderOnItsLastAttempt_IsAbandonedAsync", "RebuildRequestsAreRecordedTests.ARebuildRunHereThatRefusesItsStreams_IsFinishedRefused_WithTheRebuildsErrorAsync", "OperationLedgerSqlTests.ReapAsync_DeletesOnlyFinishedOperationsPastTheRetention_UpToTheLimitAsync"]}
stateDiagram-v2
    [*] --> requested: queued (whole-perspective blue-green)
    [*] --> running: run here, or recorded as a multi-stream run
    requested --> running: claimed by an instance
    running --> requested: the host stops (attempt not counted), or an attempt throws and is retried later
    running --> succeeded: the rebuild reported success
    running --> refused: streams refused, none failed
    running --> failed: the rebuild failed, or threw on its last attempt
    running --> abandoned: its instance stopped on the last attempt, or its run is no longer recorded
    succeeded --> [*]: reaped after the retention
    refused --> [*]: reaped after the retention
    failed --> [*]: reaped after the retention
    abandoned --> [*]: reaped after the retention
```

### Operation states {#operation-states}

| State | Meaning |
|---|---|
| `Requested` | Recorded and waiting to be claimed: a queued blue-green rebuild, one handed back by a stopping host, or one waiting out the retry delay (`NextAttemptAt`). |
| `Running` | Claimed by an instance and running there, or recorded as a multi-stream run that each stream's owner works. |
| `Succeeded` | The rebuild reported success. |
| `Refused` | The rebuild refused streams (state-based streams, or writes the ordering guard refused) and none failed. |
| `Failed` | The rebuild reported failure, or threw on its last attempt. |
| `Abandoned` | Given up: the instance running it stopped without finishing it on its last attempt, or the multi-stream run it was recorded as is no longer recorded. |

### Claimed by lease {#claimed-by-lease}

A whole-perspective blue-green rebuild is queued as a ledger row, not in memory. The background rebuild worker claims
rows from the ledger, one at a time, so a rebuild survives the host stopping:

- A host that stops while running a rebuild hands it back to the queue without counting the attempt. A blue-green
  rebuild swaps nothing until it completes, so the live table stands. The worker's stop log says the queued rebuilds
  stay queued in the operations ledger.
- A row left `Requested`, or `Running` on an instance that is no longer live, is claimed by the next pass of any
  instance: after a restart, or by a sibling. A lease is the instance that claimed the row, and holds while that
  instance is live by the [one liveness rule](../workers/instance-liveness).
- Each claim takes one row `FOR UPDATE SKIP LOCKED`, so two instances never run the same operation.
- An attempt that throws is tried again after a minute, up to three attempts; a rebuild that returns a failed result is
  finished, since running it again would fail the same way. A row whose instance stopped on its last attempt is
  abandoned rather than started again, so a rebuild that takes its host down cannot take down every host in turn.

A rebuild run where it was received (no multi-stream store) is recorded `Running` on that instance and finished with its
outcome. If the host stops during it, it is handed back too, and the background worker runs it again from the ledger in
the mode it was asked for.

A request whose operation is already recorded (a redelivered command with the same `RequestId`) is not run again.

| Choice | Why | |
|---|---|---|
| The background queue is the ledger, not an in-memory channel. | An in-memory queue dropped every pending rebuild when its host stopped, so each deploy lost the repair work in flight (#2721). | {verified: RebuildBackgroundWorkerTests.AHostStoppedWithQueuedRebuilds_CompletesThemAfterRestartAsync} |
| A lease holds while its instance is live, not for a fixed time. | A blue-green rebuild of a large perspective can run for hours; a timed lease would need renewing or would expire under a healthy rebuild and let a second instance start the same one. | {verified: RebuildBackgroundWorkerTests.TwoInstances_NeverRunTheSameOperationAsync, OperationLedgerSqlTests.ClaimAsync_ARunningOperationWhoseHolderIsNoLongerLive_IsClaimedByAnotherAsync} |
| The request handler is the one way in. | Every caller gets a row without opting in, so the ledger answers for operator commands and the integrity audit alike. | {verified: RebuildRequestsAreRecordedTests.ABlueGreenRebuild_IsRecordedQueued_UnderTheIdDerivedFromTheRequestAsync, RebuildRequestsAreRecordedTests.ARebuildRunHere_IsRecordedRunning_AndFinishedWithItsOutcomeAsync} |

### Rebuilds recorded as a multi-stream run {#routed-rebuilds}

With a multi-stream store, a rebuild of named streams, or an in-place rebuild, is worked per stream by each stream's
owner. Its row is recorded under the run's own id and stays `Running` while the run's streams are worked; each pass of
the background worker settles a row whose run has completed: `Succeeded` when no stream failed, otherwise `Failed`
with the first stream's error. Such a row reports only how many streams were rebuilt and how many failed, since each
stream succeeds or fails on its owner. A row whose run is no longer recorded is abandoned.

### Rebuilds a protected member's storage change queues {#protected-storage-rebuilds}

{verified: PerspectiveProtectedFormsTests.Reconcile_ADefaultChangedToPlaintext_ConvertsTheMember_QueuesItsRebuild_AndIsGuardedAsCiphertextAsync, PerspectiveProtectedFormsTests.Registration_QueuesOnTheServicesRebuildQueue_AndReadsItsPerspectivesAsync, ProtectedFormsSqlTests.Reconcile_QueuesARebuildAgain_OnlyOnceTheLastIsNoLongerActiveAndTheRetryDelayPassedAsync}

When the stored form of a `[Protected]` member of a perspective model changes, the rows written before still hold the
old form, and the member is queried as ciphertext until every row is rewritten
([changing a member's storage](../security/subject-data-protection#changing-a-members-storage)). The service queues
that rewrite itself: a whole blue-green rebuild of each perspective over the table, on the background rebuild queue a
`RebuildPerspectiveCommand`'s blue-green rebuild is handed to, recorded in `wh_operations` with `requested_by`
`protected-storage` (`OperationRequesters.PROTECTED_STORAGE`). Like any queued rebuild it survives a restart and is run
by one instance.

- **One per change.** However many instances reconcile at once, one rebuild is queued: the reconcile is serialized
  across the fleet by a transaction lock.
- **Retried after 5 minutes.** A rebuild that ends without settling the member (it failed, or another instance still
  wrote the old form) is queued again only once it is no longer active and 5 minutes have passed since it was
  requested.
- **Held for a mixed fleet.** It is not queued while a live instance writes another form, or runs a release that does
  not declare its forms; the reconcile that runs every 30 seconds queues it once that instance is gone.

#### Settlement after a whole rebuild {#rewrite-settlement}

{verified: PerspectiveRebuilderBlueGreenTests.Settlement_AWholeBlueGreenRebuild_BeginsBeforeItReplays_AndSettlesAfterItsSwapAsync, PerspectiveRebuilderBlueGreenTests.Settlement_ABlueGreenRebuildThatRefusedAStream_StillSettles_ForTheSwapDropsItsRowAsync, PerspectiveRebuilderBlueGreenTests.Settlement_AWholeInPlaceRebuild_SettlesOnlyWhenItRefusedNoStreamAsync, PerspectiveRebuilderBlueGreenTests.Settlement_ARebuildOfNamedStreams_OrOneThatFails_SettlesNothingAsync, PerspectiveRebuilderBlueGreenTests.Settlement_ThatFails_IsLogged_AndNeverFailsTheRebuildAsync}

Any whole rebuild settles a converting member, not only the one the service queued: an operator's rebuild of the
perspective does too. The rebuilder asks what waits on a rewrite of every row (`IPerspectiveRewriteSettlement`) before
it replays anything, so a change made during the rebuild is never taken as rewritten, and settles it once the rebuild
has rewritten every row:

| Rebuild | Settles |
|---|---|
| Blue-green, of every stream | After its swap, even when it refused a stream: the swapped-in table holds only the rows it replayed |
| In place, of every stream | Only when it refused no stream, since a refused (state-based) stream's row is left as it was |
| Of named streams, or one that fails | Nothing |

A settlement that fails is logged as a Warning and never fails the rebuild; the member stays converting until the next
whole rebuild.

### Reading an operation {#reading-an-operation}

`IOperationLedger.ReadOperationAsync` reads one operation by id. A rebuild's id is the run id derived from the caller's
`RequestId` and the perspective name (`OperationIds.ForRebuild`), so an operator who sent a command with a request id
reads its outcome on each service under the same id. `LastOutcome` carries the counts the last attempt reported:
rebuilt, already correct, refused as state-based, purged, write refused, skipped for archived data, and failed.

```csharp{title="Reading how a rebuild ended" description="Sends a rebuild with a request id, then reads the operation this service recorded for it." category="Operations" difficulty="INTERMEDIATE" tags=["rebuild", "operations-ledger"] unverified="Composition of a dispatcher send and the ledger read; the read itself is covered by OperationLedgerSqlTests.ReadOperationAsync_ReturnsTheRecordedOutcomeAsync"}
var requestId = Guid.CreateVersion7();
await dispatcher.SendAsync(new RebuildPerspectiveCommand(
    PerspectiveNames: ["OrderPerspective"],
    Mode: RebuildMode.BlueGreen,
    RequestId: requestId));

// Later, on the service that hosts OrderPerspective:
var ledger = services.GetRequiredService<IOperationLedger>();
var operation = await ledger.ReadOperationAsync(
    OperationIds.ForRebuild(requestId, "OrderPerspective"), cancellationToken);
// operation?.State: Requested, Running, Succeeded, Failed, Refused or Abandoned
// operation?.LastOutcome: the counts the last attempt reported
```

A host with no Postgres data layer has `NullOperationLedger`, which reports `IsConfigured` false and knows no
operation.

### The last rebuild of a stream {#the-last-rebuild-of-a-stream}

`IOperationLedger.ReadLastStreamRebuildAsync(perspectiveName, streamId)` returns the most recently requested rebuild of
the perspective that covered the stream (named it, or rebuilt every stream), whatever its state, and `EventsSince`:
whether the stream has events stored after that rebuild started (or, unstarted, after it was requested). A reader such
as the integrity audit can tell a repair still pending, a repair that ended refused or purged with nothing new since,
and a stream whose history moved on.

### Retention {#ledger-retention}

Finished operations are reaped after `Whizbang:Operations:FinishedRetention` (default 7 days; see
[OperationLedgerOptions](../../operations/configuration/configuration-reference#operation-ledger-options)), at most
1,000 per reap, at most once an hour per instance. Unfinished operations are never reaped.

### Large stream selections {#large-stream-selections}

`IncludeStreamIds` travels with the command, whole, to every hop: the outbox row, the broadcast transport
message, each receiving service's inbox, and (when [command auditing](../security/audit-logging#command-auditing)
is on) its audit record. Each id is about 39 bytes of JSON, so 100,000 ids is about 4 MB per hop, and on Azure
Service Bus Standard a list of more than about 6,500 ids exceeds the 256 KB message limit unless large-message
offloading is configured.

Keep one command to **500 streams or fewer**, the same bound an operator's stream redelivery request uses
(`RebuildPerspectiveCommand.DEFAULT_STREAMS_PER_COMMAND`, about 20 KB of ids). `SplitByStreams` turns a larger
selection into several such commands:

```csharp{
title: "Rebuilding a large stream selection in bounded commands"
description: "Splits one rebuild of many named streams into commands of at most 500 streams each, every one with its own request id derived from the caller's, and sends them."
framework: "NET10"
category: "Perspectives"
difficulty: "INTERMEDIATE"
tags: ["rebuild", "system-commands", "stream-selection", "message-size"]
tests: ["RebuildPerspectiveCommandSplitTests.SplitByStreams_ALargeSelection_BecomesCommandsOfAtMostTheChunkSize_InOrderAsync", "RebuildPerspectiveCommandSplitTests.SplitByStreams_DerivesEachRequestIdFromTheCallersAndTheChunkIndexAsync", "RebuildPerspectiveCommandSplitTests.SplitByStreams_ByDefault_NamesAtMostTheRedeliveryBoundPerCommandAsync"]
}
var requestId = Guid.CreateVersion7();
var rebuild = new RebuildPerspectiveCommand(
    PerspectiveNames: ["OrderPerspective"],
    Mode: RebuildMode.SelectedStreams,
    IncludeStreamIds: affectedOrderIds,   // 100,000 ids
    RequestId: requestId,
    RequestedBy: "ops: incident 1234");

foreach (var command in rebuild.SplitByStreams()) {
  // command.RequestId == RebuildPerspectiveCommand.ChunkRequestId(requestId, chunkIndex)
  await dispatcher.SendAsync(command);
}
```

- Each command names at most the chunk size (default 500; pass another to `SplitByStreams`) of the streams,
  in the order given; a stream named twice is rebuilt once.
- Each command's `RequestId` is `ChunkRequestId(requestId, chunkIndex)`: a name-based id of the chunk index
  within your request id, so it is the same every time the same request is split. Each chunk is its own run,
  and a chunk delivered twice finds its own run already recorded. Look for the rebuild events of every chunk id;
  a command with no `RequestId` splits into commands with none.
- `ExcludeStreamIds` is dropped from the chunks: a command that names streams ignores its exclusions anyway.
- A command that names no streams (a whole-perspective rebuild, or an empty list) is returned unchanged.
{verified: RebuildPerspectiveCommandSplitTests.SplitByStreams_AStreamNamedTwice_IsRebuiltOnceAsync, RebuildPerspectiveCommandSplitTests.ChunkRequestId_IsTheNameBasedIdOfTheChunkIndexWithinTheRequestAsync, RebuildPerspectiveCommandSplitTests.SplitByStreams_WithoutARequestId_LeavesEachChunkWithoutOneAsync, RebuildPerspectiveCommandSplitTests.SplitByStreams_KeepsEveryOtherField_AndDropsTheExclusionsTheIncludeListOverridesAsync, RebuildPerspectiveCommandSplitTests.SplitByStreams_NoStreamSelection_ReturnsTheCommandUnchangedAsync}

Command auditing records the **length** of `IncludeStreamIds` and `ExcludeStreamIds`, never the ids, so the
audit record stays small whatever the selection.

## System Events {#rebuild-events}

Every rebuild leaves a durable record. These are ordinary events, so they are queryable long after the
run, which matters because a rebuild is usually an operational action someone checks on later:

| Event | When |
|-------|------|
| `PerspectiveRebuildStarted` | Once the stream set is final, carrying `TotalStreams` |
| `PerspectiveRebuildProgress` | Every hundredth stream, and once when the last one is done |
| `PerspectiveRebuildCompleted` | Success, carrying `StreamsProcessed`, `EventsReplayed` and `Duration` |
| `PerspectiveRebuildFailed` | Failure, carrying the error and how far it got, including a run in which any stream [failed to replay](#failed-streams) |

All four share one **rebuild stream id** per run, so a reader can group a single rebuild's events, and a
failure that happened before any work publishes `Failed` without a `Started` — a rebuild that never ran
cannot be mistaken for one that did. Subscribe via standard receptors for logging, alerting, or dashboards.

### Knowing whether your rebuild ran {#rebuild-provenance}

`RebuildPerspectiveCommand` is **broadcast to every service**, and each one rebuilds only the perspectives
it hosts: a requested name it does not host is skipped, which is normal and correct. The consequence is
that the acknowledgement cannot tell you whether *any* service owned the name you asked for. A name that
no service hosts is accepted and nothing happens.

Supply a `RequestId` and that becomes answerable. It is stamped onto every event the rebuild emits, so:

```csharp{title="Knowing whether your rebuild ran" description="Stamp a RequestId onto a broadcast rebuild so its events can be found afterwards; no PerspectiveRebuildStarted carrying that id means nothing ran." category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "Rebuild", "Observability"] tests=["PerspectiveRebuilderIntegrationTests.RebuildStreamsAsync_PublishesStartedAndCompleted_CarryingTheOriginAsync", "RebuildProvenanceTests.RebuildStarted_CarriesTheOriginItWasGivenAsync"]}
var requestId = Guid.CreateVersion7();
await dispatcher.SendAsync(new RebuildPerspectiveCommand(
    PerspectiveNames: ["OrderPerspective"],
    IncludeStreamIds: [orderId1, orderId2],
    RequestId: requestId,
    RequestedBy: "ops: incident 1234"));

// Afterwards: no PerspectiveRebuildStarted carrying this id means nothing ran, anywhere.
```

`RebuildOrigin` also carries a `RebuildTrigger`, which separates an operator's repair from the framework's
own background work (`Requested`, `Migration`, `StartupScan`, `IndexRepair` when the maintenance cycle resolved two rows of one record that a [damaged index](../../operations/infrastructure/storage-maintenance#blank-index-entries) had let in, or `TableRewrite` when the maintenance cycle rewrote the perspective's table by a [blue-green rebuild](../../operations/infrastructure/storage-maintenance#blue-green-rewrite)). `Unknown` is the zero value, so an event
stored before provenance existed does not claim somebody asked for it.

### Did it change anything? {#rebuild-row-digest}

Those events tell you a rebuild **ran**. They do not tell you whether anything **changed** — and a rebuild
that replays and writes back identical rows is indistinguishable, from the outside, from one that correctly
found nothing to do. For a rebuild of **named streams**, `IPerspectiveRowDigest` records the targeted rows
before and after, onto `PerspectiveRebuildCompleted.RowDigestBefore` / `RowDigestAfter`:

| Outcome | Record | Digest |
|---------|--------|--------|
| Never ran | absent | — |
| Ran, changed nothing | present | equal |
| Ran, changed rows | present | differs |

Scoped to selected streams deliberately: the targeted set is known and small, so the digest costs in
proportion to the repair. A whole-perspective rebuild would have to hash the table it is about to replace.

Two things worth knowing about what it measures. It digests the projected **content** and excludes the
per-write bookkeeping, so a moved digest means the data moved — whether the row was written at all is
already answered by its cursor. And on Postgres it leans on `jsonb` being stored normalized, so the same
content digests identically however the serializer happened to write it; nothing defines a canonical form
of its own. An empty targeted set yields no digest rather than a digest of nothing, which would otherwise
compare equal to another empty one and read as "changed nothing".

A digest is evidence about a rebuild, not part of it: if it cannot be computed the rebuild still succeeds
and the fields are simply absent, which reads as "not known".

A stream of a perspective that [soft-deletes](perspectives-with-actions#soft-delete) can have several records: its live
record and its deleted ones. The digest hashes each record with its life (`deleted_id` and `deleted_at`), so a record
moved from the live life to a deleted one digests differently even when its content is the same, and the same lives
digest the same.
{verified: PerspectiveRowDigestIntegrationTests.ARecordMovedToADeletedLife_DigestsDifferently_AndTheSameLivesDigestTheSameAsync}

## Recursive models after an upgrade {#recursive-models-after-upgrade}

Releases before [#2112](https://github.com/whizbang-lib/whizbang/issues/2112) stored a perspective model that holds a
[recursive type](perspectives.md#recursive-models) (a tree node holding its children, or two types holding each other)
on Entity Framework's mapped path, which kept only the first level of the recursion and dropped every level below it
on write, with no error. This release stores such a model whole, so new writes keep every level. A row an earlier
release wrote still reads, but holds only the first level: the rest was never written, and nothing in the database
can restore it. **Rebuilding the perspective (re-projecting it from its events) writes the whole tree.**

**Nothing is rebuilt automatically.** Instead, on the first start against a database an earlier release migrated, the
instance doing the schema work logs one Warning per recursive perspective whose table holds rows, with a stable event
id for alerting:

```text{title="The upgrade rebuild notice" description="One Warning per recursive perspective with rows, on the first start after upgrading from a release before the fix" category="Operations" difficulty="BEGINNER" tags=["Perspectives","Rebuild","Upgrade","Logging"] tests=["RecursivePerspectiveRebuildNoticeTests.AnUpgradeFromAReleaseBeforeTheFix_NamesEachRecursivePerspectiveOnceAsync"]}
Perspective 'CatalogPerspective' (table wh_per_catalog) must be rebuilt from its events: its model is recursive, and
rows written before the #2112 fix may have kept only the first level of its recursive members. Nothing is rebuilt
automatically; until it is, those rows read back without the levels that were dropped
```

EventId **2112**, name `RecursivePerspectiveNeedsRebuild`. The perspective is named the way a rebuild takes it, so
pass that name to [`IPerspectiveRebuilder`](#iperspectiverebuilder) or a
[`RebuildPerspectiveCommand`](#system-commands).

**How it knows.** It reads the migration ledger before the start's migrations apply. Migration
`361_RecursiveDocumentsStoredWhole` changes nothing; its ledger row marks a database migrated by this release. A
ledger without that row was last migrated by a release before the fix. A fresh database (no ledger) and every start
after the upgrade (the row is there) are silent, and so is a perspective whose table is empty, since nothing in it was
truncated. The generator lists each perspective whose model is recursive, with its table, so a host with none opens no
connection for the check.

| Behavior | Why | Verified by |
|---|---|---|
| An upgrade from a release before the fix names each recursive perspective with rows, once. | Rows written before the fix may be truncated; an operator must know which perspectives to rebuild, and the reason (owner decision: document it, do not rebuild automatically). | {verified: RecursivePerspectiveRebuildNoticeTests.AnUpgradeFromAReleaseBeforeTheFix_NamesEachRecursivePerspectiveOnceAsync, RecursivePerspectiveRebuildNoticeTests.APreFixLedger_ReportsPerspectivesWithRowsOnlyAsync} |
| The start after the upgrade, a fresh database, a database already at the fix, and an upgrade over empty tables are silent. | A notice repeated on every start would be ignored; one on a database with nothing truncated would send someone to rebuild for nothing. | {verified: RecursivePerspectiveRebuildNoticeTests.TheStartAfterTheUpgrade_IsSilentAsync, RecursivePerspectiveRebuildNoticeTests.AFreshDatabase_IsSilentAsync, RecursivePerspectiveRebuildNoticeTests.ADatabaseAlreadyAtTheFix_IsSilentAsync, RecursivePerspectiveRebuildNoticeTests.AnUpgradeOverEmptyTables_IsSilentAsync, RecursivePerspectiveRebuildNoticeTests.NoLedger_ReportsNothingAsync} |
| No recursive perspective, no database read. | The check costs nothing on a host it cannot concern. | {verified: RecursivePerspectiveRebuildNoticeTests.NoRecursivePerspective_DoesNotOpenTheDatabaseAsync, RecursivePerspectiveRebuildNoticeGenerationTests.AContextWithNoRecursiveModel_ListsNothingAsync, RecursivePerspectiveRebuildNoticeGenerationTests.EveryPerspectiveOverARecursiveModel_IsListedWithItsTableAsync} |
| Nothing is rebuilt automatically. | A rebuild of a large perspective is an operational decision (when, which mode); starting one unasked on upgrade could hold a service for hours. | {verified: RecursivePerspectiveRebuildNoticeTests.AnUpgradeFromAReleaseBeforeTheFix_NamesEachRecursivePerspectiveOnceAsync} |

## Migration-Triggered Rebuilds

When the migration system detects a **destructive schema change** (column type changed or removed), it records the perspective with status 4 (`MigratingInBackground`). The `PerspectiveMigrationWorker` background service picks this up on startup and automatically triggers a blue-green rebuild.

See [Migration Tracking](../../operations/infrastructure/migrations.md) for details.

## PerspectiveStatusModel

A built-in read model tracks all perspective health:

```csharp{title="PerspectiveStatusModel" description="A built-in read model tracks all perspective health:" category="Architecture" difficulty="INTERMEDIATE" tags=["Fundamentals", "Perspectives", "PerspectiveStatusModel"] unverified="PerspectiveStatusModel read-model definition has no mapped test and is outside this page's PerspectiveRebuilderTests candidate set"}
public sealed record PerspectiveStatusModel {
  [StreamId]
  public Guid Id { get; init; }

  [PhysicalField] [Indexed]
  public string PerspectiveName { get; init; } = "";

  [PhysicalField]
  public PerspectiveState State { get; init; }   // Active, Rebuilding, MigratingBlueGreen, Failed, Stale

  public string? SchemaHash { get; init; }
  public DateTimeOffset? LastRebuildStartedAt { get; init; }
  public DateTimeOffset? LastRebuildCompletedAt { get; init; }
  public TimeSpan? LastRebuildDuration { get; init; }
  public RebuildMode? LastRebuildMode { get; init; }
  public string? LastError { get; init; }
  public DateTimeOffset LastUpdatedAt { get; init; }
}
```

Query via Lens for operational dashboards.

---
title: Archive Store
pageType: concept
version: 1.0.0
category: Core Concepts
order: 17
description: >-
  IArchiveStore moves a stream's events out of the hot event store and back: copy then truncate in one
  transaction, a byte-identical read in version order, a tombstone that refuses version reuse, and an exact restore.
  The Postgres-table store is built in; in production the driver's archive coordinator writes objects to Azure Blob
  Storage through an IArchiveObjectStore, so the storage provider never touches the database.
tags: 'archive, run-stream, archive-store, stream-end-of-life, tombstone, origin-generation, wh_event_archive, azure-blob, brotli, wh_archive_manifest, read-through, restore-request, append-to-archived, perspective-rows, wh_event_archive_rows, archive-locations, wh_archive_locations, repoint, disaster-recovery, location-mismatch, normalized-location, archive-replicas, quorum, backfill, wh_archive_object_copies, redundancy'
codeReferences:
  - src/Whizbang.Core/Archival/IArchiveStore.cs
  - src/Whizbang.Core/Archival/ArchiveBatch.cs
  - src/Whizbang.Core/Archival/ArchiveLocator.cs
  - src/Whizbang.Core/Archival/ArchiveResults.cs
  - src/Whizbang.Core/Lifecycle/StreamPrefixTruncator.cs
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Data.Postgres/PostgresTableArchiveStore.cs
  - src/Whizbang.Data.Postgres/Migrations/262_ArchiveStoreKeepsATombstone.sql
  - src/Whizbang.Data.EFCore.Postgres/PostgresDriverExtensions.cs
  - src/Whizbang.Data.Dapper.Postgres/ServiceCollectionExtensions.cs
  - src/Whizbang.Data.Postgres/PostgresArchiveConnection.cs
  - src/Whizbang.Data.Postgres/Migrations/268_ArchiveManifest.sql
  - src/Whizbang.Data.Postgres/Migrations/269_ArchiveObjectDeletionQueue.sql
  - src/Whizbang.Data.Postgres/PostgresObjectArchiveStore.cs
  - src/Whizbang.Data.Postgres/PostgresArchiveStores.cs
  - src/Whizbang.Data.Postgres/ArchiveSweepMetrics.cs
  - src/Whizbang.Core/Archival/IArchiveObjectStore.cs
  - src/Whizbang.Core/Archival/IArchiveObjectCoordinator.cs
  - src/Whizbang.Core/Archival/ArchiveObjectStoreSelection.cs
  - src/Whizbang.Core/Archival/ArchiveObjectStoreSettings.cs
  - src/Whizbang.Core/Archival/ArchiveObjectStoreException.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobArchiveObjectStore.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobStorageServiceCollectionExtensions.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobStorageConfiguration.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobArchiveOptions.cs
  - src/Whizbang.Archive.AzureBlob/AzureBlobArchiveServiceCollectionExtensions.cs
  - src/Whizbang.Core/Archival/ArchiveChunk.cs
  - src/Whizbang.Core/Archival/ArchiveObjectCorruptedException.cs
  - src/Whizbang.Core/Archival/ArchiveObjectDeletionStep.cs
  - src/Whizbang.Core/Archival/ArchiveLocation.cs
  - src/Whizbang.Core/Archival/ArchiveLocationMismatchException.cs
  - src/Whizbang.Data.Postgres/Migrations/353_ArchiveLocations.sql
  - src/Whizbang.Core/Archival/ArchiveLocationMismatchHandling.cs
  - src/Whizbang.Data.Postgres/Migrations/553_ArchiveLocationPinIsNormalized.sql
  - src/Whizbang.Data.Postgres/Migrations/970_ArchiveReplicas.sql
  - src/Whizbang.Core/Archival/ArchiveReplica.cs
  - src/Whizbang.Core/Archival/IArchiveReplicaCoordinator.cs
  - src/Whizbang.Core/Archival/ArchiveReplicaRepairStep.cs
  - src/Whizbang.Core/Commands/System/ArchiveReplicaBackfillCommand.cs
  - src/Whizbang.Data.Postgres/PostgresObjectArchiveStore.Replicas.cs
  - src/Whizbang.Data.Postgres/ArchiveReplicaBackfillReceptor.cs
  - src/Whizbang.Data.Postgres/Migrations/271_ArchiveReadThroughAndAppendPolicy.sql
  - src/Whizbang.Core/Archival/ArchiveAwareEventStoreDecorator.cs
  - src/Whizbang.Core/Archival/ArchivedStreamAutoRestore.cs
  - src/Whizbang.Core/Archival/AppendToArchivedPolicy.cs
  - src/Whizbang.Core/Archival/StreamArchivedException.cs
  - src/Whizbang.Core/Archival/ArchiveOptions.cs
  - src/Whizbang.Core/Archival/StreamLifecycleOptions.cs
  - src/Whizbang.Core/Archival/ArchiveOptionsBinder.cs
  - src/Whizbang.Core/Archival/StreamTypePolicy.cs
  - src/Whizbang.Data.Postgres/StreamArchivedRefusal.cs
  - src/Whizbang.Data.Postgres/StreamTypePolicyWriter.cs
  - src/Whizbang.Data.Postgres/ArchiveRestoreRequestStep.cs
  - src/Whizbang.Data.Postgres/SnapshotStreamOrderLookup.cs
  - src/Whizbang.Core/Perspectives/RebuildArchivedData.cs
  - src/Whizbang.Data.Postgres/Migrations/272_ArchivedStreamTypeIndex.sql
  - src/Whizbang.Data.Postgres/Migrations/273_RebuildParksTheCursorOfAStreamArchivedWhole.sql
  - src/Whizbang.Data.Postgres/Migrations/274_DeletedArchiveIsRecordedInTheLedger.sql
  - src/Whizbang.Data.Postgres/PostgresArchivedStreamExtents.cs
  - src/Whizbang.Data.Postgres/Collective/ArchivedCollectiveStreams.cs
  - src/Whizbang.Data.Postgres/Collective/CollectiveReplayApplier.cs
  - src/Whizbang.Data.Postgres/PostgresDeadLetterRecoveryService.cs
  - src/Whizbang.Data.Postgres/ArchivedStreamHistorySql.cs
  - src/Whizbang.Data.Postgres/Migrations/280_FinalSnapshotAndScheduledDisposition.sql
  - src/Whizbang.Data.Postgres/Migrations/296_NewGenerationWritePaths.sql
  - src/Whizbang.Data.EFCore.Postgres/EFCoreEventStore.cs
  - src/Whizbang.Data.Dapper.Postgres/DapperPostgresEventStore.cs
  - src/Whizbang.Data.Postgres/Migrations/299_ArchivedStreamRows.sql
  - src/Whizbang.Core/Archival/ArchivedStreamRowPolicy.cs
  - src/Whizbang.Core/Archival/ArchivedStreamRowPolicies.cs
  - src/Whizbang.Core/Archival/ArchivedStreamRowsOptions.cs
  - src/Whizbang.Core/Archival/ArchivedStreamRowsConfigurator.cs
  - src/Whizbang.Core/Attributes/ArchivedStreamRowsAttribute.cs
  - src/Whizbang.Generators/PerspectiveRunnerGenerator.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRunnerBase.cs
  - src/Whizbang.Core/Archival/RunStreamDeclarations.cs
  - src/Whizbang.Data.Postgres/Migrations/895_AnOpenRunIsNotEndedAndItsRefusedWritesRestore.sql
  - src/Whizbang.Data.Postgres/Migrations/900_ARestoredStreamWaitsForItsReplay.sql
  - src/Whizbang.Data.Postgres/Migrations/1330_ARecoveredMessageSettlesItsOlderDeadLetters.sql
  - src/Whizbang.Data.Postgres/Migrations/911_ClosingTheBooksWaitsForARestoredStreamsReplay.sql
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EventCommitSequenceLookupTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperEventCommitSequenceLookupTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Convergence/CollectiveCoverageAbsenceTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveStampArchiveTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveRetentionGateTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamSealingSqlTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ArchiveBatchTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ArchiveLocatorTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Lifecycle/StreamPrefixTruncatorArchiveStoreTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchiveStoreSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperArchiveStoreTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/ObjectArchiveCoordinatorTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ArchiveObjectStoreContractTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/PostgresArchiveStoresTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ObjectArchiveOrphanAgeTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobStorageConfigurationTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ArchiveChunkTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobArchiveRegistrationTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ArchiveObjectCorruptedExceptionTests.cs
  - tests/Whizbang.Archive.AzureBlob.Integration.Tests/AzureBlobArchiveStoreTests.cs
  - tests/Whizbang.Archive.AzureBlob.Integration.Tests/AzureBlobArchiveStoreImmutabilityTests.cs
  - tests/Whizbang.Archive.AzureBlob.Integration.Tests/AzureBlobArchiveStoreDeleteAfterTests.cs
  - tests/Whizbang.Archive.AzureBlob.Integration.Tests/AzureBlobArchiveStoreOwnerMarkerTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobArchiveLocationTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ArchiveLocationMismatchExceptionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchiveLocationSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchiveAppendPolicySqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchiveRulesSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchiveRestoreRequestSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/ArchiveReadThroughIntegrationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Performance/ArchivedStreamEmitCostScenarioTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperArchiveAppendPolicyTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperArchiveReadThroughTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ArchiveAwareEventStoreDecoratorTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/RewindDeletedArchiveTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ArchiveReadThroughRegistrationTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/StreamArchivedRefusalTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/StreamLifecycleOptionsBinderTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceWorkerStreamTypePolicySyncTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRewindWriteCheckTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderArchivedDataTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedStreamRebuildSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperArchivedStreamRebuildTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperArchiveRestoreRedriveTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Collective/DapperArchivedCollectiveReplayTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/CollectiveReplayOrderingTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Collective/ArchivedCollectiveStreamsQueryPlanTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedStreamHistoryProbeSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperArchivedStreamHistoryProbeTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchiveNewGenerationSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperStreamDispositionTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedStreamRowsSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperArchivedStreamRowsTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ArchivedStreamRowPoliciesTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ArchivedStreamRowsOptionsBinderTests.cs
  - tests/Whizbang.Core.Component.Tests/Archival/ArchivedStreamRowsConfiguratorTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/MaintenanceWorkerArchivedStreamRowsSyncTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/EvictedRowRebuildTests.cs
  - tests/Whizbang.Generators.Tests/PerspectiveRunnerGeneratorArchivedStreamRowsTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/RunStreamDeclarationsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/ArchivedRunStreamSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperArchivedRunStreamTests.cs
  - tests/Whizbang.Sagas.Tests/Generators/SagaRunStreamGeneratorTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RestoredStreamAwaitingReplaySqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/RestoreWaitGuardTests.cs
---

# Archive Store

A finished or long-idle stream costs the same bytes, index entries and vacuum work in the hot event store as a
stream written today. `IArchiveStore` moves a stream's events out of the hot store and keeps them readable, so hot
storage holds only streams someone still reads. It is the storage half of
[stream end-of-life](stream-end-of-life): the lifecycle decides *when* a stream is archived, the archive store
decides *where its events go and how they come back*.

The framework ships two stores. The **Postgres-table store** (`wh_event_archive` in the service's own database) is
registered by both Postgres drivers, so archiving works with no setup. The **[Azure Blob store](#the-azure-blob-store)**
(package `Whizbang.Storage.AzureBlob`) is the production default: the Postgres driver's
[archive coordinator](#object-stores-and-the-coordinator) moves archived events out of the database into
Brotli-compressed objects it writes through the package's object store, and a host opts in by referencing the package
and configuring the archive's section.

## The contract

```csharp{
title: "IArchiveStore"
description: "The four operations every archive store implements: write a batch, read it back, restore it, delete it."
framework: "NET10"
category: "Core Concepts"
difficulty: "INTERMEDIATE"
tags: ["archive", "archive-store", "event-store", "stream-end-of-life"]
unverified: "interface declaration; each member is verified in its own section below"
}
public interface IArchiveStore {
  Task<ArchiveWriteResult> WriteAsync(ArchiveBatch batch, CancellationToken cancellationToken = default);
  IAsyncEnumerable<ArchivedEvent> ReadAsync(Guid streamId, long fromVersion = 0, CancellationToken cancellationToken = default);
  Task<ArchiveRestoreResult> RestoreAsync(Guid streamId, CancellationToken cancellationToken = default);
  Task<long> DeleteAsync(Guid streamId, CancellationToken cancellationToken = default);
}
```

Every store keeps four promises:

| Promise | Why | Verified |
|---|---|---|
| A write copies, then truncates, and either both happen or neither does. | A failure must never lose an event or leave it half-archived; the stream stays fully hot. | {verified: ArchiveStoreSqlTests.Write_AFailureBetweenCopyAndTruncate_LeavesTheStreamFullyHotAsync} |
| A write carries the digest of what it moves and leaves the origin generation alone (#2363). | The stream's buckets keep their digest and every seal stays, so integrity sees nothing to re-verify and nothing to alarm on ([cuts carry their digest](../../resilience/stream-integrity#cuts-carry-their-digest)). | {verified: ArchiveStoreSqlTests.Write_WholeStream_LeavesATombstone_AndBumpsTheOriginGenerationAsync, CutsCarryTheirDigestSqlTests.ArchiveWhole_KeepsTheBucketCarried_AndARestoreTakesItBack_NothingBumpedAsync} |
| A whole-stream write leaves a tombstone, and no append reuses a version at or below its last version. | Downstream consumers saw those versions; a second event at the same version would make every reader of the stream wrong. | {verified: ArchiveStoreSqlTests.Tombstone_AnAppendAtOrBelowTheArchivedVersion_IsRefused_AboveItIsStoredAsync, ArchiveAppendPolicySqlTests.OutboxAppend_Refuse_DeadLettersThatEvent_AndTheRestOfTheBatchCommitsAsync} |
| A read returns each event exactly as the hot store held it, in version order. | Read-through, rewind and rebuild must produce the same model from an archived stream as from a hot one. | {verified: ArchiveStoreSqlTests.Write_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync} |

## Batches

{verified: ArchiveBatchTests.Prefix_CarriesItsVersion_AndIsNotAWholeStreamBatchAsync, ArchiveBatchTests.WholeStream_HasNoVersion_AndSaysSoAsync}

An `ArchiveBatch` is **one stream**, and either a **prefix** through a version or the **whole stream**:

```csharp{
title: "Archive a prefix, or a whole stream"
description: "ArchiveBatch.Prefix keeps the truncate's carry-forward guard; ArchiveBatch.WholeStream archives every event and leaves a tombstone."
framework: "NET10"
category: "Core Concepts"
difficulty: "INTERMEDIATE"
tags: ["archive", "archive-batch", "tombstone", "prefix-truncate"]
tests: ["ArchiveStoreSqlTests.Write_ARefusedPrefix_KeepsTheTruncatesStatus_AndCopiesNothingAsync", "ArchiveStoreSqlTests.Write_WholeStream_LeavesATombstone_AndBumpsTheOriginGenerationAsync"]
}
var prefix = await archive.WriteAsync(ArchiveBatch.Prefix(streamId, throughVersion: 120));
var whole = await archive.WriteAsync(ArchiveBatch.WholeStream(streamId));

if (!whole.Archived) {
  logger.LogInformation("Stream {StreamId} kept hot: {Status}", streamId, whole.Status);
}
```

| Choice | Reason | Verified |
|---|---|---|
| A batch never spans streams. | The stream is the unit the archive keeps atomic and the unit a tombstone describes; a sweep sends one batch per stream, so one stream's refusal never holds back another's. | {verified: ArchiveBatchTests.Prefix_CarriesItsVersion_AndIsNotAWholeStreamBatchAsync} |
| Prefix and whole stream are separate requests, not "through the last version". | A prefix keeps the truncate's carry-forward guard, so it can never empty a stream by accident; only an explicit whole-stream request leaves a tombstone. | {verified: ArchiveStoreSqlTests.Write_ARefusedPrefix_KeepsTheTruncatesStatus_AndCopiesNothingAsync} |
| A prefix version of 0 is accepted by the batch, a negative one refused; the store then refuses any prefix below version 1 with `not_past_first_version`. | A negative version names nothing. A version of 0 is a real position (a stream a direct append created before migration 267 started there; see [Stream versions](event-store#stream-versions)), but a prefix through it would keep version 1 hot, and [read-through](#read-through) relies on every prefix archive removing version 1 (see [the archive rules](#the-archive-rules)). | {verified: ArchiveBatchTests.Prefix_AcceptsVersionZero_RefusesANegativeVersionAsync, ArchiveRulesSqlTests.Prefix_ThroughAVersionBelowOne_IsRefused_ThroughOneIsArchivedAsync} |
| The empty stream id is refused. | It is the store's "no stream" row (commands, unstreamed events); archiving it would sweep unrelated events. | {verified: ArchiveBatchTests.TheEmptyStreamId_IsRefusedByBothFormsAsync} |
| Chunking is the store's concern. | The Postgres store copies a batch in one statement; a blob store writes as many chunks as it needs before it truncates. The batch stays the same for both. | {verified: ArchiveStoreSqlTests.Write_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync} |

## Writing an archive

{verified: ArchiveStoreSqlTests.Write_WholeStream_LeavesATombstone_AndBumpsTheOriginGenerationAsync}

`WriteAsync` returns an `ArchiveWriteResult`: the status, how many events moved, the tombstone's last version (whole
stream only), the locator and the origin generation after the write.

### A prefix

The prefix is copied into the archive, then the [gated prefix truncate](event-streams#truncating-a-stream-prefix)
runs with every guard it has: the consumption gate, the carry-forward guard, the hold guard and the cursor guard. If
the truncate refuses, the copy is undone in the same call and the truncate's own status is returned (`blocked`,
`no_carry_forward`, `held`, `cursor_behind`), so a caller reads one vocabulary whether it truncates or archives.
Cursors move onto the first surviving event and stranded snapshots go, exactly as the truncate does them. The stream
stays active; its lifecycle row records the locator so a reader can find the archived prefix.
{verified: ArchiveStoreSqlTests.Write_ARefusedPrefix_KeepsTheTruncatesStatus_AndCopiesNothingAsync}

### The whole stream

There is no surviving event for cursors to move onto, so a whole-stream write keeps two guards and handles the rest
itself:

| Choice | Reason | Verified |
|---|---|---|
| Refused with `blocked` while any perspective owes an event of the stream. | An archived event cannot be applied; unfinished work would be lost. | {verified: ArchiveStoreSqlTests.Write_WholeStream_UnprocessedWorkOrAnActiveHold_RefusesAndMovesNothingAsync} |
| Refused with `held` while an active destruction hold covers an event; a lapsed hold does not block and is removed. | A hold is a recorded decision to keep that event hot until its time passes. | {verified: ArchiveStoreSqlTests.Write_WholeStream_UnprocessedWorkOrAnActiveHold_RefusesAndMovesNothingAsync} |
| No carry-forward guard. | Emptying the stream is the point of a whole-stream request; the tombstone carries the stream's identity and last version instead. | {verified: ArchiveStoreSqlTests.Write_WholeStream_LeavesATombstone_AndBumpsTheOriginGenerationAsync} |
| Perspective cursors are parked in `wh_event_archive_cursors` as whole rows, and a restore puts them back. | No event is left for a cursor to point at (the EF Core schema's `fk_perspective_cursors_event` would refuse the delete), and dropping the cursor would make a restored perspective re-apply everything. | {verified: ArchiveStoreSqlTests.Write_WholeStream_LeavesATombstone_AndBumpsTheOriginGenerationAsync, DapperArchiveStoreTests.WholeStream_OnADapperMigratedDatabase_ArchivesAndRestoresAsync} |
| A rebuild of the stream while it is archived (only under `RebuildArchivedData.IncludeAll`) writes its cursor to the parked row, not to `wh_perspective_cursors`: `wh_complete_rebuilt_cursor` (migration 273) moves the parked cursor to the rebuilt event, or parks a new one, on both drivers; since migration 556 the rebuild writes a whole flush of cursors with `wh_complete_rebuilt_cursors`, which makes the same choice for each. | The rebuilt cursor names an archived event, which the live table must not name; parked, it keeps its exact position and the restore brings it back with the events it names. See [the parked cursor](../perspectives/rebuild#archived-data-parked-cursor). | {verified: ArchivedStreamRebuildSqlTests.Completer_TheCursorOfAStreamArchivedWhole_IsParked_AndTheRestoreBringsItBackAsync, DapperArchivedStreamRebuildTests.Completer_TheCursorOfAStreamArchivedWhole_IsParked_AndTheRestoreBringsItBackAsync, ArchiveReadThroughIntegrationTests.Rebuild_IncludeAll_RebuildsAStreamArchivedWhole_ParksItsCursor_AndTheRestoreBringsTheCursorBackAsync} |
| Snapshots are kept. | They still describe the stream, and a later generation of it can start from the final snapshot. | {verified: ArchiveStoreSqlTests.Write_WholeStream_LeavesATombstone_AndBumpsTheOriginGenerationAsync} |
| The stream's digest buckets are removed outright, not subtracted. | Every event of the stream leaves, so every bucket is empty; subtracting would have to repeat each fold rule exactly, and a restore folds them back. | {verified: ArchiveStoreSqlTests.Write_WholeStream_LeavesATombstone_AndBumpsTheOriginGenerationAsync} |
| Finished work rows and lapsed holds of the stream are removed. | Finished work is history, and the guards above proved nothing unfinished is left. | {verified: ArchiveStoreSqlTests.Write_WholeStream_UnprocessedWorkOrAnActiveHold_RefusesAndMovesNothingAsync} |

### Outcomes every write shares

| Choice | Reason | Verified |
|---|---|---|
| The write takes the stream's append lock (the one the emit chains and the direct append take). | Nothing may be appended to the stream while it moves, or an event appended mid-archive could be left hot under a tombstone. | {verified: ArchiveStoreSqlTests.Write_WaitsForTheStreamsAppendLock_SoNothingIsAppendedWhileItMovesAsync} |
| No archive bumps the origin generation (before #2363 every archive did). | What it moves is carried, so nothing a consumer verified changed, and a bump would only make every consumer re-verify. | {verified: ArchiveStoreSqlTests.Write_WholeStream_LeavesATombstone_AndBumpsTheOriginGenerationAsync} |
| A batch that names no hot event returns `nothing_to_archive` and bumps nothing. | Nothing moved, so integrity has nothing to re-verify; archiving twice is harmless. | {verified: ArchiveStoreSqlTests.Write_NothingHot_ReportsNothingToArchive_AndBumpsNothingAsync} |
| Under `debug_mode` every write returns `debug_skipped`. | Debug mode keeps forensic history, as it does for the truncate and the reaper. | {verified: ArchiveStoreSqlTests.Write_DebugMode_KeepsEverythingHotAsync} |
| A failure anywhere between the copy and the truncate rolls back both, and the generation is unchanged. | The copy and the truncate run in one transaction, so the detail is never lost and never half-archived. | {verified: ArchiveStoreSqlTests.Write_AFailureBetweenCopyAndTruncate_LeavesTheStreamFullyHotAsync} |
| The [collective stamps](../messaging/collective-events#stamp-retention) anchored in what the write archived move into `wh_collective_stamps_archive` in the archive's own call (`wh_archive_stream`, migration 1363), once, for either store; a whole-stream write also records the [departure](../messaging/collective-events#absences) of each record its row policy drops or archives (`Keep` records never leave). | The hot stamps table holds only the stamps of hot history, and every replay reads both tables, so a replay through the archive folds them where they belong. An apply that passed a departed record catches it up when it returns. | {verified: CollectiveStampArchiveTests.AnArchiveThroughEitherStore_MovesTheStampsOnce_InTheArchivesOwnCallAsync, CollectiveStampArchiveTests.TheArchiveFunctionItself_MovesTheStampsAnchoredInWhatItArchivedAsync, CollectiveCoverageAbsenceTests.AnArchivedWholeStream_RecordsItsRecordsAbsence_WithTheCollectivesInFlight_AndDeletingTheArchiveClosesItAsync} |

## The archive rules {#the-archive-rules}

{verified: ArchiveRulesSqlTests.Prefix_ThroughAVersionBelowOne_IsRefused_ThroughOneIsArchivedAsync, ArchiveRulesSqlTests.Prefix_ReachingAPerspectivesNewestSnapshot_IsRefused_StoppingBelowItIsArchivedAsync}

Two rules make [read-through](#read-through) cheap and a rewind to the latest snapshot independent of the archive. Both
are enforced by `wh_archive_stream` (migration 271), so every store that writes through it, the Postgres-table store
and the Azure Blob store alike, keeps them.

| Choice | Reason | Verified |
|---|---|---|
| A prefix always removes version 1: a prefix through a version below 1 is refused with `not_past_first_version`, and a prefix through version 1 takes version 1, and version 0 too on a stream numbered from 0. | A stream's first version is 1 on every write path, or 0 on a stream a direct append created before that change. With version 1 always archived, an archived stream always shows a gap at its start (its first hot version is above 1, or it has none), so a read from the start can tell it is archived from what it already read, without asking the archive. | {verified: ArchiveRulesSqlTests.Prefix_ThroughAVersionBelowOne_IsRefused_OnAStreamThatStartsAtOneAsync, ArchiveRulesSqlTests.Prefix_ThroughAVersionBelowOne_IsRefused_ThroughOneIsArchivedAsync, ArchiveAwareEventStoreDecoratorTests.AReadFromTheStart_OfALegacyStreamThatStartsAtZero_ArchivedThroughOne_ReadsThroughTheGapAsync} |
| A prefix never includes the newest snapshot any perspective holds for the stream: one that reaches it is refused with `snapshot_in_range` and moves nothing. | The snapshot's event and everything after it stay hot, so a rewind to a perspective's latest snapshot never needs the archive. | {verified: ArchiveRulesSqlTests.Prefix_ReachingAPerspectivesNewestSnapshot_IsRefused_StoppingBelowItIsArchivedAsync} |
| Refused, not shortened. | The caller gets exactly the archive it asked for or none, and chooses a cut below the snapshot itself; an archive that quietly moved less than asked would make the caller's own bookkeeping (and a later lifecycle policy's) wrong. | {verified: ArchiveRulesSqlTests.Prefix_ReachingAPerspectivesNewestSnapshot_IsRefused_StoppingBelowItIsArchivedAsync} |
| Only each perspective's newest snapshot counts; an older one in the range may go. | An older snapshot is not where a rewind starts; the prefix truncate removes the ones below the cut as it always has. | {verified: ArchiveRulesSqlTests.Prefix_AnOlderSnapshotInTheRange_DoesNotBlockTheCut_OnlyTheNewestPerPerspectiveDoesAsync} |
| A snapshot that records no version does not block a cut. | It cannot be placed in the stream, so no rewind selects it by version. | {verified: ArchiveRulesSqlTests.Prefix_ReachingAPerspectivesNewestSnapshot_IsRefused_StoppingBelowItIsArchivedAsync} |
| A whole-stream archive takes every event, snapshots or not. | It is the stream's end, not a cut with a hot tail; a rewind of it reads through the archive. | {verified: ArchiveRulesSqlTests.WholeStream_MarksEverySnapshotWithItsLastVersionAsync} |

### Snapshots record what an archive covers {#snapshots-record-what-an-archive-covers}

{verified: ArchiveRulesSqlTests.Prefix_MarksTheSnapshotsAtOrBelowItsCut_AndLeavesTheNewestUnmarkedAsync, ArchiveRulesSqlTests.WholeStream_MarksEverySnapshotWithItsLastVersionAsync, ArchiveRulesSqlTests.Restore_ClearsEverySnapshotsArchiveMarkAsync}

Every archive writes how far it reaches on the stream's snapshots it covers, in
`wh_perspective_snapshots.archived_through_version`, so the engine knows a rewind from one of them must read through
the archive.

| Choice | Reason | Verified |
|---|---|---|
| A prefix marks the snapshots at or below its cut with the cut; a whole stream marks all of them with its last version. | The events after a marked snapshot may be archived; after an unmarked one they are all hot. | {verified: ArchiveRulesSqlTests.Prefix_MarksTheSnapshotsAtOrBelowItsCut_AndLeavesTheNewestUnmarkedAsync, ArchiveRulesSqlTests.WholeStream_MarksEverySnapshotWithItsLastVersionAsync} |
| A restore clears the stream's marks, and only that stream's. | Everything the snapshots need is hot again. | {verified: ArchiveRulesSqlTests.Restore_ClearsEverySnapshotsArchiveMarkAsync} |
| The column is nullable with no default, added by migration 271 where the table exists and by the schema definition where it is created. | No row is rewritten, and a fresh database gets it from the start. | {verified: ArchiveRulesSqlTests.WholeStream_MarksEverySnapshotWithItsLastVersionAsync} |

## Statuses

| Status | Meaning |
|---|---|
| `archived` | The batch moved. |
| `nothing_to_archive` | The batch named no hot event. |
| `blocked`, `held`, `debug_skipped` | Refused; nothing moved. |
| `no_carry_forward`, `cursor_behind` | A prefix the truncate refused; nothing moved. |
| `not_past_first_version` | A prefix through a version below 1; nothing moved ([the archive rules](#the-archive-rules)). |
| `snapshot_in_range` | A prefix that reaches the newest snapshot a perspective holds for the stream; nothing moved ([the archive rules](#the-archive-rules)). |
| `awaiting_seal` | The batch reaches history this service has not sealed yet, or a received event whose origin position this service is still waiting for (an event placed by verification waits only for its epoch); nothing moved, and the caller asks again once the epochs close or the position arrives ([a cut waits for the seal](../../resilience/stream-integrity#a-cut-waits-for-the-seal), [a cut waits for a received event's position](../../resilience/stream-integrity#a-cut-waits-for-a-received-events-position)). |
| `awaiting_replay` | The stream waits for the replay of appends it was restored for: its restore request is open, or an append it refused while archived is due or being replayed. Nothing moved; the stream stays hot until those appends land, then its policy applies again ([a restored stream waits for its replay](#a-restored-stream-waits-for-its-replay)). A whole-stream batch returns it, and a prefix batch returns it through the prefix truncate. |
| `restored`, `nothing_archived`, `version_conflict` | A restore's outcomes (below). |

## Tombstones

A whole-stream archive leaves the stream's [lifecycle](stream-end-of-life) row as its tombstone:
`state = 'Archived'`, `last_version`, `archive_locator` and `origin_generation`.
{verified: ArchiveStoreSqlTests.Write_WholeStream_LeavesATombstone_AndBumpsTheOriginGenerationAsync}

### Version reuse is refused

{verified: ArchiveStoreSqlTests.Tombstone_AnAppendAtOrBelowTheArchivedVersion_IsRefused_AboveItIsStoredAsync, ArchiveStoreSqlTests.Tombstone_TheEmitChainCannotReuseAnArchivedVersion_EitherAsync}

The emit chains and the direct append number a stream from its newest hot version. With nothing hot, the next
append would start again at the bottom and reuse a version the archive holds. Every write path therefore refuses an
append to a stream archived whole, per event, under the [policy its type declares](#appending-to-an-archived-stream).
Migration 262 refused it with a statement trigger on `wh_event_store` that failed the whole batch; migration 271
replaced the trigger with the per-event refusal below, so one archived stream never takes the other streams of a batch
down with it.

| Choice | Reason | Verified |
|---|---|---|
| A direct append to a stream archived through version N raises SQLSTATE `WHA01` naming N; once the stream is restored, the next append takes N + 1. | The archive holds the versions through N; anything above them is new history. | {verified: ArchiveStoreSqlTests.Tombstone_AnAppendAtOrBelowTheArchivedVersion_IsRefused_AboveItIsStoredAsync} |
| The emit chain dead-letters the refused event alone and stores the rest of the batch. | A batch carries events of many streams; refusing the batch for one archived stream would stall unrelated ones (262's trigger did). | {verified: ArchiveStoreSqlTests.Tombstone_TheEmitChainCannotReuseAnArchivedVersion_EitherAsync, ArchiveAppendPolicySqlTests.OutboxAppend_Refuse_DeadLettersThatEvent_AndTheRestOfTheBatchCommitsAsync} |
| A prefix-archived stream takes appends as before. | It stays `Active` with a hot tail, so it numbers from the tail and reuses nothing. | {verified: ArchiveAppendPolicySqlTests.PrefixArchivedStream_TakesAppendsAsUsual_OnEveryPathAsync} |
| The tombstone outlives a deleted archive. | The versions were seen downstream whether or not the archived copy still exists. | {verified: ArchiveStoreSqlTests.Delete_RemovesTheArchivedCopy_TheTombstoneStillBlocksReuseAsync} |

### The ledger row {#the-ledger-row}

{verified: ArchiveStoreSqlTests.Write_WholeStream_WithNoLedgerRowYet_BuildsTheTombstoneFromTheEventsAsync, ArchiveStoreSqlTests.ApproxBytes_ArchiveSubtractsWhatLeft_RestoreAddsItBackAsync}

The archive store keeps the stream's [lifecycle ledger](stream-end-of-life#the-stream-lifecycle-ledger) row true to
the hot store:

| Choice | Reason | Verified |
|---|---|---|
| A stream with no ledger row yet (the backfill has not reached it) gets one built from its events by the ledger's own rules: the first event's type, tenant and time, the UTC hour of the newest event. A stream of only ephemeral events uses its first event. | The tombstone is what refuses version reuse, so it must exist whether or not the backfill got there first; reading the same rules as the ledger keeps the row identical to the one the backfill would have written. | {verified: ArchiveStoreSqlTests.Write_WholeStream_WithNoLedgerRowYet_BuildsTheTombstoneFromTheEventsAsync} |
| A prefix archive subtracts the bytes it moved from `approx_bytes` (never below 0); a whole-stream archive sets it to 0; a restore adds the restored bytes back. | `approx_bytes` measures the hot store, which the per-tenant size policy reads; archived bytes no longer cost hot storage. Bytes are counted as stored, as the backfill counts them, so the figure stays approximate. | {verified: ArchiveStoreSqlTests.ApproxBytes_ArchiveSubtractsWhatLeft_RestoreAddsItBackAsync} |
| A restore marks the stream `Active` (`Sealed` when it was sealed) and leaves the row with the stream's newest version. | The write paths refuse an append only while the state reads `Archived`, so appends resume above the last version as soon as the restore commits. | {verified: ArchiveStoreSqlTests.Restore_PutsTheStreamBackExactly_CursorsDigestsAndPositionsIncludedAsync, ArchiveStoreSqlTests.Write_WholeStream_WithNoLedgerRowYet_BuildsTheTombstoneFromTheEventsAsync} |
| A [stream purge](../../operations/infrastructure/purging-streams) removes the archive, the parked cursors and the tombstone. | A purged stream never existed; nothing of it is left to restore or to guard. | {verified: ArchiveStoreSqlTests.Purge_AnArchivedStream_TakesItsArchiveParkedCursorsAndTombstoneAsync} |

## Locator format

{verified: ArchiveLocatorTests.ToString_WritesStoreAddressCodecAndFormat_InThatShapeAsync}

The tombstone records where an archive lives and how to read it as text:

```text
{store}://{address}?codec={codec}&format={format}
postgres-table://svc.wh_event_archive?codec=none&format=1
azure-blob://0199a1b2-7c4e-7d10-9a3f-5b2c8e1d4f60?codec=brotli&format=1
```

| Part | Meaning | Reason |
|---|---|---|
| `store` | The store that wrote the archive (`postgres-table`). Lowercase letters, digits and hyphens. | Once a blob store and the table store have both existed in one database, a reader must tell their archives apart. |
| `address` | Where in that store: a table for the Postgres store, the stream for the Azure Blob store. Anything without `?`. | Each store owns its address space. It may itself contain `://`, which is why the text is not parsed as a URI (a URI parser would normalize it). The Azure Blob store's address names no account or container: where its objects live is the [archive location](#archive-locations), which configuration decides. |
| `codec` | How the archive's bytes are compressed: `none` or `brotli`. | Recorded per archive, so a store can change codec later without rewriting older archives. |
| `format` | The layout of the archived events, 1 or more; this release writes `1`. | The layout can change the same way. |

A locator that names an unknown codec, misses a part, or has a malformed store name is refused by
`ArchiveLocator.TryParse` rather than read as some default.
{verified: ArchiveLocatorTests.TryParse_RefusesWhatItCannotRead_RatherThanGuessingAsync, ArchiveLocatorTests.Codec_IsRecordedPerArchive_AndReadBackAsync, ArchiveLocatorTests.Address_KeepsSchemeLikeText_BecauseOnlyTheFirstSeparatorSplitsTheStoreAsync}

## Compression

| Choice | Reason | Verified |
|---|---|---|
| The Postgres-table store records `codec=none`. | Its rows keep their `jsonb` columns, which Postgres already compresses (TOAST); the copy never leaves the database; and the archive stays queryable in place by the existing readers (`GetArchivedEventsAsync`, the stream purge). | {verified: ArchiveStoreSqlTests.Write_WholeStream_LeavesATombstone_AndBumpsTheOriginGenerationAsync} |
| Brotli is the first codec for a byte-stream store, zstd later. | Brotli is in the base class library; zstd needs a new dependency. | {verified: ArchiveLocatorTests.Codec_IsRecordedPerArchive_AndReadBackAsync} |
| The Azure Blob store writes Brotli at quality 4 by default. | The measured point where more time stops buying bytes; see [its configuration](#azure-blob-configuration). | {verified: ArchiveChunkTests.Quality_IsPassedToTheEncoder_HigherQualityWritesFewerBytesAsync} |

## Encryption at rest {#encryption-at-rest}

Whizbang does not encrypt archive objects at the application layer. An archive chunk is written as its codec
produced it (Brotli for the Azure Blob store, the rows themselves for the Postgres-table store), and its
confidentiality at rest is the storage's: Azure Storage service-side encryption, which is always on, optionally
with a customer-managed key in your key vault; and the database's own encryption at rest for the Postgres-table
store. The same holds for the event and perspective stores. Offloaded message bodies are different: they can be
sealed by the [body cipher](../offloads/message-body-store#sealing-bodies) before they leave the process.

For long-retained, sensitive history, the controls are the storage account's or the server's: who can read the
container or the tables, a customer-managed key you can rotate and revoke, and retention you can prove. Whether
the archive should also offer application-layer encryption, reusing the body cipher's descriptor and keyring, is an
open design question; see [Cryptography and post-quantum readiness](../security/cryptography#what-whizbang-inherits).

## Reading an archive

```csharp{
title: "Read an archived stream from a version"
description: "ReadAsync streams the archived events in version order, each exactly as the hot store held it."
framework: "NET10"
category: "Core Concepts"
difficulty: "INTERMEDIATE"
tags: ["archive", "read", "byte-identical", "version-order"]
tests: ["ArchiveStoreSqlTests.Write_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync"]
}
await foreach (var archived in archive.ReadAsync(streamId, fromVersion: 2)) {
  Console.WriteLine($"{archived.Version} {archived.EventType} {archived.EventDataJson}");
}
```

| Choice | Reason | Verified |
|---|---|---|
| Events come back in version order; `fromVersion` is inclusive. | Read-through serves load, rewind and rebuild, which all replay in order from a point. | {verified: ArchiveStoreSqlTests.Write_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync} |
| Body, metadata and scope come back as the exact text the hot store returned. | The copy stays `jsonb` to `jsonb`, so a byte comparison between a hot read and an archived read is equal. | {verified: ArchiveStoreSqlTests.Write_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync, DapperArchiveStoreTests.WholeStream_OnADapperMigratedDatabase_ArchivesAndRestoresAsync} |
| The read streams (`IAsyncEnumerable`). | A blob store reads chunk by chunk; a long stream is never held in memory whole. | {verified: ArchiveStoreSqlTests.Write_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync} |
| Every pointer column comes back on `ArchivedEvent` (scope, aggregate id and type, created at, flags). | A rebuild needs them to make the same envelope the hot store would. | {verified: ArchiveStoreSqlTests.Write_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync} |
| A row archived before the store kept every column reads its missing columns as null. | Rows copied by the earlier archiving truncate have no flags, and a reaped body was archived as null; a reader must see that, not a default. | {verified: ArchiveStoreSqlTests.Read_ARowArchivedBeforeTheStoreKeptEveryColumn_ReadsTheMissingOnesAsNullAsync} |

## Restoring an archive

{verified: ArchiveStoreSqlTests.Restore_PutsTheStreamBackExactly_CursorsDigestsAndPositionsIncludedAsync}

`RestoreAsync` puts the stream back as it was and deletes the archived copy.

| Choice | Reason | Verified |
|---|---|---|
| Each event returns at its original version and commit position, with its body. | A restored row keeps its commit sequence, so the commit-order stamper never stamps it again and nothing that follows the lanes reads it as new. | {verified: ArchiveStoreSqlTests.Restore_PutsTheStreamBackExactly_CursorsDigestsAndPositionsIncludedAsync} |
| The restored events are taken back out of what the archive carried; a stream archived before #2363 carried nothing and folds them back in with the emit chain's own rules. | The digest table and every seal must equal what they were before the archive, or integrity reports drift. | {verified: ArchiveStoreSqlTests.Restore_PutsTheStreamBackExactly_CursorsDigestsAndPositionsIncludedAsync} |
| Parked cursors return as they were; a cursor a perspective made since is kept. | The perspective resumes exactly where it stopped. | {verified: ArchiveStoreSqlTests.Restore_PutsTheStreamBackExactly_CursorsDigestsAndPositionsIncludedAsync} |
| The stream becomes `Active` and its locator is cleared; the generation is bumped only for a stream archived before #2363. A [sealed](stream-end-of-life.md#sealing-a-stream) stream becomes `Sealed` instead. | Appends continue above the last version, and the digests already counted the history that came back; a restore brings back a stream's events, not its life, so a stream that had ended stays ended. | {verified: ArchiveStoreSqlTests.Restore_PutsTheStreamBackExactly_CursorsDigestsAndPositionsIncludedAsync, StreamSealingSqlTests.Finalize_AnArchivedStream_StaysArchived_AndARestoreReturnsItSealedAsync} |
| A restored prefix goes back under its surviving tail. | A prefix archive and its restore are each other's inverse. | {verified: ArchiveStoreSqlTests.Restore_APrefix_UnderItsSurvivingTailAsync} |
| A second restore returns `nothing_archived` and bumps nothing. | Restore is idempotent. | {verified: ArchiveStoreSqlTests.Restore_IsIdempotent_TheSecondCallFindsNothingArchivedAsync} |
| A hot event at an archived version refuses the restore with `version_conflict`, and the archive is kept. | Two events at one version would break every reader; an operator decides which history is right. | {verified: ArchiveStoreSqlTests.Restore_AHotEventAtAnArchivedVersion_IsAVersionConflict_AndRestoresNothingAsync} |
| A row archived before the store kept commit positions is restored unflagged and stamped again. | Its original position was never recorded; the stamper gives it a new one. | {verified: ArchiveStoreSqlTests.Restore_ARowArchivedBeforeTheStoreKeptPositions_IsStoredUnflaggedForTheStamperAsync} |
| A record the archive moved out returns as a [collective return](../messaging/collective-events#absence-catch-up), whether the `Archive` row policy kept it or the `Drop` policy deleted it: its cursor is flagged (a dropped record's cursor, which `Drop` deleted, is made again at the return point), and the rewind decides each collective apply that passed it while it was away, at the event it left on, before any later event. A record moved out before absences were recorded returns as having left at the stamping floor. The collective stamps archived with the stream come back to the hot table, as they also do when the stream starts a new generation. | A collective applies to its whole dataset: a restored record that missed an apply under `ArchivedRows = Defer` takes it, decided where it left, so live, rewind and rebuild agree. A caller waiting for the perspective waits for that catch-up. | {verified: CollectiveCoverageAbsenceTests.H31_ArchivedRowRestoredAfterThreeApplies_CaughtUpAtTheDepartureAnchorAsync, CollectiveStampingRetentionTests.H27_RowArchivedAndRestored_UnderArchiveOrDrop_BothCatchUpAsync, CollectiveCoverageAbsenceTests.H45_RestoreStorm_SpreadOverCycles_AndAWaiterWaitsForTheCatchUpAsync, CollectiveCoverageAbsenceTests.ARestoreUnderDrop_ReturnsTheDroppedRecord_WithACursorFlaggedForItsCatchUpAsync, CollectiveCoverageAbsenceTests.ARestoredRecordWithNoAbsence_ReturnsAsHavingLeftAtTheStampingFloorAsync, CollectiveStampArchiveTests.ARestore_ReturnsTheRecordsTheArchiveMovedOut_AndBringsTheirStampsBackHotAsync, CollectiveStampArchiveTests.ANewGeneration_BringsTheArchivedStampsBackHotAsync} |

## Deleting an archive {#deleting-an-archive}

`DeleteAsync` removes the archived events and parked cursors for good and returns how many events it deleted. The
tombstone stays, with its locator cleared, so the stream's versions are still never reused. It is an explicit
request, so `debug_mode` does not skip it.
{verified: ArchiveStoreSqlTests.Delete_RemovesTheArchivedCopy_TheTombstoneStillBlocksReuseAsync}

The delete is recorded on the stream's [ledger row](#the-ledger-row): `wh_delete_stream_archive` (migration 274) stamps
`archive_deleted_at` whenever the row named an archive. Both stores delete through it, so the record is the same for a
table archive and a blob archive.
{verified: AzureBlobArchiveStoreTests.Delete_OfAPrefixArchive_StampsTheLedgersArchiveDeletedAtAsync}

| Choice | Reason | Verified |
|---|---|---|
| A deleted archive is recorded, not just forgotten. | Clearing the locator alone left a stream archived through a prefix reading exactly like one never archived, because it stays `Active`. A rebuild then replayed it from its first hot event and wrote a partial history as the row (#1958). With the record, a rebuild [reports the stream instead](../perspectives/rebuild#archived-data-deleted). | {verified: ArchivedStreamRebuildSqlTests.Extents_TellAStreamWhoseArchiveWasDeleted_FromOneThatNeverHadAnArchiveAsync} |
| `archive_deleted_at` is never cleared: nothing in the archive store writes it back to null, and a stream archived again after the delete still reads as deleted. | The deleted events are gone for good, so a stream archived again afterwards, or restored from that later archive, still lacks them. | {verified: ArchivedStreamRebuildSqlTests.Extents_TellAStreamWhoseArchiveWasDeleted_FromOneThatNeverHadAnArchiveAsync, ArchivedStreamRebuildSqlTests.Extents_AStreamRestoredFromALaterArchive_AfterItsEarlierArchiveWasDeleted_StillReadsPrefixDeletedAsync} |
| A delete of a stream with no archive (never archived, or restored in full) deletes nothing and stamps nothing. | Nothing was lost, so the stream still reads as one never archived. | {verified: ArchivedStreamRebuildSqlTests.Extents_TellAStreamWhoseArchiveWasDeleted_FromOneThatNeverHadAnArchiveAsync} |
| A [rewind](../perspectives/rewind#deleted-archive) whose replay needs the deleted history (from the stream's start, or from a snapshot an archive covers) refuses: the row and the cursor stay as they are, one warning names the stream, the late event and the deleted extent, and the late event is reported dropped. A rewind from a snapshot no archive covers replays as before. | A rewind always reads through the archive, so it behaves like a rebuild that opts in to archived data, which skips the stream. It cannot fall back to the newest live snapshot as a default rebuild does, because that snapshot sits after the late event it must fold. | {verified: RewindDeletedArchiveTests.ARewindFromTheStreamsStart_OfAStreamWhoseArchiveWasDeleted_IsRefused_AndNamesTheLateEventDroppedAsync, RewindDeletedArchiveTests.ARewindFromASnapshotAnArchiveCovers_OfAStreamWhoseArchiveWasDeleted_IsRefusedAsync, RewindDeletedArchiveTests.ARewindFromASnapshotNoArchiveCovers_ReplaysTheHotEvents_EvenWhenThePrefixArchiveWasDeleted_AndAsksTheLedgerNothingAsync, ArchiveReadThroughIntegrationTests.Rewind_WithoutASnapshot_OfAStreamWhosePrefixArchiveWasDeleted_IsRefused_AndLeavesTheRowAsItWasAsync} |

The column is nullable with no default, and migration 274 adds no index: no row is rewritten, the rebuild looks the
ledger up by its key, and an append never writes the column, so the ledger's updates on the append path stay
heap-only.
{verified: StreamLifecycleLedgerSqlTests.TheLedger_IndexesOnlyItsKeyStateAndDueTime_AndLeavesRoomOnEachPageAsync}

A prefix archive deleted before migration 274 left no trace in the ledger and is not stamped by it, so it cannot be
detected. A whole-stream archive deleted before 274 left its row `Archived` with no locator, which the lookup a rebuild
and a rewind make reads as deleted too.
{verified: ArchivedStreamRebuildSqlTests.Extents_AnArchivedRowWithNoLocator_ReadsWholeDeleted_EvenWithoutTheDeletionStampAsync}

### A collective's stream keeps its archive while it is needed {#deleting-a-collective-stream-archive}

{verified: CollectiveRetentionGateTests.AnArchiveDeletion_OfACollectiveStreamAnApplyNeeds_IsRefused_NamingTheAppliesAsync, CollectiveRetentionGateTests.AnObjectArchiveDeletion_OfACollectiveStreamAnApplyNeeds_IsRefused_AndKeepsItsObjectsAsync, CollectiveRetentionGateTests.AnArchiveDeletion_RemovesItsArchivedStamps_OnlyWhenTheGatesAllowAsync, CollectiveCoverageAbsenceTests.H47_APendingAppliesCollectiveStreamArchivedWhole_ReadThroughTheArchive_DeletionRefusedAsync}

`DeleteAsync` of a [collective event](../messaging/collective-events)'s stream is **refused** while an apply of the
collective still needs the payload: it holds a stamp, it is stamped and unfinished, or a record away from its table
awaits it ([a collective stream keeps its history](../messaging/collective-events#a-collective-stream-keeps-its-history)).
Nothing is deleted, the call returns 0, and one warning names the applies; a blob archive keeps its objects. Both stores
ask through `wh_delete_stream_archive`, so the answer is the same.

```text{title="A refused archive deletion" description="The warning each store logs when DeleteAsync of a collective's stream is refused." tests=["CollectiveRetentionGateTests.AnArchiveDeletion_OfACollectiveStreamAnApplyNeeds_IsRefused_NamingTheAppliesAsync", "CollectiveRetentionGateTests.AnObjectArchiveDeletion_OfACollectiveStreamAnApplyNeeds_IsRefused_AndKeepsItsObjectsAsync"]}
Deleting the archived copy of stream {StreamId} was refused: {Count} apply(ies) of collectives stored on it still need it (#3028 D8): {Dependents}. Purge the stream with ForceCollectiveLoss to remove it anyway and record a loss report
Deleting the object archive of stream {StreamId} was refused: {Count} apply(ies) of collectives stored on it still need it (#3028 D8): {Dependents}. Purge the stream with ForceCollectiveLoss to remove it anyway and record a loss report
```

A deletion the gate lets through also takes the archived collective stamps the stream's new
[replay floor](../messaging/collective-events#stamp-retention) has passed, closes the open absences of the stream's
archived records (they can never come back from it), and lets the `collective-stamp-prune` step take the hot stamps
below the floor. To remove a needed collective stream regardless, purge it with
[`ForceCollectiveLoss`](../messaging/collective-events#forcing-a-purge), which records the loss.

## Read-through {#read-through}

{verified: ArchiveReadThroughIntegrationTests.Load_AHotStream_AStreamArchivedWhole_AndOneArchivedThroughAPrefix_ReadTheSameEventsAsync, ArchiveReadThroughIntegrationTests.Rebuild_ThatReadsArchivedData_AHotStream_AndOneArchivedThroughAPrefix_FoldToTheSameRowAsync, ArchiveAwareEventStoreDecoratorTests.ARebuildThatSkipsArchivedData_ReadsOnlyTheHotEvents_OnEveryReadPathAsync, DapperArchiveReadThroughTests.Load_AHotStream_AStreamArchivedWhole_AndOneArchivedThroughAPrefix_ReadTheSameEventsAsync}

A load and a rewind of an archived stream return the same model as for the same stream never archived. A rebuild
reads the archive only when it opts in, with
[`RebuildArchivedData`](../perspectives/rebuild#archived-data). By default (`Skip`) it reads no archived event: a
stream archived through a prefix starts from its newest live snapshot, and a stream archived whole is skipped and
reported in `StreamsSkipped`. Under `IncludeWhileLive` a stream archived through a prefix replays from its start
through the archive and folds to the same row as the stream never archived; under `IncludeAll` a stream archived
whole does too, and its rebuilt cursor is parked with the stream.
The event store every driver registers wraps the driver's store in an archive seam (`ArchiveAwareEventStoreDecorator`)
whenever an `IArchiveStore` is registered, innermost in its decorator chain, so upcasters and every other decorator see
archived events exactly as they see hot ones, and every reader that goes through `IEventStore` (the perspective
runner, the replay reader, the collective replay applier, lifecycle receptors) reads through the archive with no
change of its own.

```mermaid{caption="Read-through by gap detection: only a read from the start that sees a gap asks the archive." tests=["ArchiveAwareEventStoreDecoratorTests.AReadFromTheStart_PastAGap_ReturnsTheArchivedEventsFirst_ThenTheHotOnes_OnEveryReadPathAsync","ArchiveAwareEventStoreDecoratorTests.AReadThatResumesAfterAnEvent_NeverReadsTheArchive_OnAnyReadPathAsync"]}
flowchart TD
  R[Read] --> S{From the start of the stream?}
  S -- "no: resumes after an event" --> H[Hot read only]
  S -- yes --> H2[Hot read]
  H2 --> G{Gap? no hot event, or first hot version above 1}
  G -- no --> D[Hot events]
  G -- yes --> A[Archived events below the first hot version] --> D2[then the hot events]
```

| Choice | Reason | Verified |
|---|---|---|
| A read from the start (a sequence read from version 0 or 1, an id read or a between-read with no starting event, a rebuild that opts in to archived data) asks the archive only when the hot read shows a gap: no hot event, or a first hot version above 1. | Zero added cost on a stream never archived: the gap is seen in what the hot read already returned. Every prefix archive removes version 1 ([the archive rules](#the-archive-rules)), so an archived stream always shows one. | {verified: ArchiveAwareEventStoreDecoratorTests.AReadFromTheStart_OfAStreamWithNoGap_NeverReadsTheArchiveAsync, ArchiveAwareEventStoreDecoratorTests.AReadFromTheStart_PastAGap_ReturnsTheArchivedEventsFirst_ThenTheHotOnes_OnEveryReadPathAsync} |
| A read that resumes after an event never asks the archive. | Perspective catch-up resumes after an event it applied, and archiving refuses while any perspective owes an event of the range, so a resume point is never inside the archive. | {verified: ArchiveAwareEventStoreDecoratorTests.AReadThatResumesAfterAnEvent_NeverReadsTheArchive_OnAnyReadPathAsync} |
| Measured: a resumed read and a from-the-start read of a stream never archived issue exactly the statements the undecorated store issues; a from-the-start read of an archived stream issues one more. | The promise is checked by counting the statements the driver runs, not inferred. | {verified: ArchiveReadThroughIntegrationTests.AResumedRead_IssuesNoStatementBeyondTheHotRead_AndAReadFromTheStartOfAnArchivedStreamIssuesOneMoreAsync} |
| Archived events come first, then the hot ones; an archived event at or above the first hot version is never returned. | Every archive takes a stream's lowest versions, and a restore in flight may hold an event both places for a moment. | {verified: ArchiveAwareEventStoreDecoratorTests.ArchivedEvents_AtOrAboveTheFirstHotVersion_AreNeverReturnedTwiceAsync} |
| Archived rows are decoded by the driver's own `DeserializeStreamEvents` (the drain's decoder) and carry their stream version and commit positions. | An archived event comes back exactly as a hot read returns it, and a replay orders archived and hot events together the way it ordered them before the archive. | {verified: ArchiveAwareEventStoreDecoratorTests.AnArchivedEvent_CarriesItsStreamPosition_SoAReplayOrdersItWithTheHotOnesAsync, DapperArchiveReadThroughTests.DeserializeStreamEvents_DecodesAStoredRow_AndSkipsATypeTheReaderDoesNotFoldAsync} |
| Every driver read now carries the event's stream version (`LocalStreamVersion`). | The seam sees a gap from the versions the hot read returns; a store that returns no versions never triggers a read-through. | {verified: ArchiveAwareEventStoreDecoratorTests.AHotReadThatCarriesNoVersions_NeverReadsTheArchiveAsync, DapperArchiveReadThroughTests.Load_TypedReads_OfAnArchivedStream_ReturnItsEventsAsync} |
| A read whose first event the reader skips (a type it does not fold, a reaped ephemeral body) asks the archive once and gets nothing back for a stream never archived. | The gap is judged on what the read returns; an extra probe on that rare read is cheaper than a probe on every read. | {verified: ArchiveAwareEventStoreDecoratorTests.AnArchivedRowWithoutABody_OrOfATypeTheReadDoesNotFold_IsSkippedAsync} |
| A typed read (`ReadAsync<T>`, `GetEventsBetweenAsync<T>`) returns the archived events stored as `T`. | The archive is decoded by type like the drain; a typed read over a stream of mixed types fails on the hot side too. | {verified: ArchiveReadThroughIntegrationTests.Load_TypedReads_OfAnArchivedStream_ReturnItsEventsAsync, DapperArchiveReadThroughTests.Load_TypedReads_OfAnArchivedStream_ReturnItsEventsAsync} |
| In a rebuild that reads no archived data (`RebuildArchivedData.Skip`, the default), every read from the start returns only the hot events. A rewind and a live read read through whatever a rebuild would choose. | The choice belongs to rebuilds; a rewind must fold every event its row was built from. | {verified: ArchiveAwareEventStoreDecoratorTests.ARebuildThatSkipsArchivedData_ReadsOnlyTheHotEvents_OnEveryReadPathAsync, ArchiveAwareEventStoreDecoratorTests.ARebuildThatIncludesArchivedData_ReadsThroughTheGapAsync, ArchiveAwareEventStoreDecoratorTests.ARewind_AndALiveRead_ReadThroughTheGap_WhateverARebuildWouldChooseAsync} |
| A collective replay also lists the tenant's collective streams archived whole, from the stream lifecycle ledger (`state = 'Archived'`, a registered collective type, the tenant), and reads them through the archive, on a rewind and on every rebuild, whatever it chose for archived data ([#3028](https://github.com/whizbang-lib/whizbang/issues/3028)). | A stream archived whole has no hot row, so the hot event store cannot name it, and its collectives would be lost. Every registered collective type is asked, because collectives sharing an ordering key share a stream whose ledger type is its first event's. See [collective events](../messaging/collective-events#archived-collective-streams). | {verified: CollectiveReplayOrderingTests.Interleave_InAReplay_ListsTheCollectiveStreamsArchivedWhole_WhateverARebuildWouldChooseAsync, CollectiveReplayOrderingTests.Interleave_InARebuild_ListsTheCollectiveStreamsArchivedWhole_WhateverItChoseForArchivedDataAsync, DapperArchivedCollectiveReplayTests.AddCollectiveEventsDapper_TheReplayReadsTheTenantsArchivedCollectiveStreams_ListedFromTheLedgerAsync} |
| The lookup reads `idx_stream_lifecycle_archived_type` (migration 272): the archived streams by stream type, then tenant, partial on `state = 'Archived'`. | The ledger has a row per stream, and the only index that served the lookup before visited every archived row (8,571 to return 38 in the plan test). No append changes a row's type, tenant or state, so an append's ledger update stays heap-only. | {verified: ArchivedCollectiveStreamsQueryPlanTests.ArchivedCollectiveStreams_OnALargeLedger_ReadTheArchivedStreamIndex_WithAndWithoutATenantAsync} |
| With no archive store registered, the store is not decorated. | A host without an archive pays nothing. | {verified: ArchiveReadThroughRegistrationTests.WithoutAnArchiveStore_TheStore_IsNotDecoratedAsync} |
| `Whizbang:Archive:ReadThrough` (default `true`) turns reads through the archive off; appends still restore under AutoRestore. | Off returns only what is hot, for a host that reads archived streams some other way; the append policy belongs to the stream type, not to the read setting. | {verified: ArchiveReadThroughRegistrationTests.WithReadThroughOff_TheDecoratedStore_ReadsOnlyHotEvents_ButStillRestoresOnAppendAsync, ArchiveReadThroughIntegrationTests.Load_WithReadThroughOff_ReturnsOnlyTheHotEventsAsync} |

### Rewind past an archived snapshot {#rewind-past-an-archived-snapshot}

{verified: PerspectiveRewindWriteCheckTests.ARewindFromASnapshotTheArchiveCovers_ReadsThroughTheArchive_AboveTheSnapshotsVersionAsync, ArchiveReadThroughIntegrationTests.Rewind_WithoutASnapshot_OfAStreamArchivedWhole_FoldsToTheSameRowAsTheHotCopyAsync}

A rewind restores a snapshot and replays the events after it, which is a read that resumes after an event. When an
archive covers that snapshot (its `archived_through_version` is set), the events after it may be archived, so the
rewind asks for them explicitly: `IEventStore.ReadPolymorphicThroughArchiveAsync` reads the archived events above the
snapshot's version, then the hot events after its event. This is the rare, explicit path that does look the archive up.

| Choice | Reason | Verified |
|---|---|---|
| The rewind's snapshot floor carries the archive mark (`IPerspectiveSnapshotStore.GetSnapshotFloorAsync`), on both drivers. | The runner decides from the snapshot it restores, with no second lookup. | {verified: SnapshotSelectionFollowsStreamOrderTests.GetSnapshotFloor_CarriesTheArchiveMark_WhenAnArchiveCoversTheSnapshotAsync, DapperPerspectiveSnapshotStoreTests.GetSnapshotFloor_CarriesTheArchiveMark_WhenAnArchiveCoversTheSnapshotAsync} |
| Only the first replay pass reads through; a later pass resumes after the last event applied, which is hot. | The catch-up loop picks up appends made during the replay, never archived ones. | {verified: PerspectiveRewindWriteCheckTests.ARewindFromASnapshotTheArchiveCovers_ReadsThroughTheArchive_AboveTheSnapshotsVersionAsync} |
| An unmarked snapshot reads only hot events. | The control: the archive is looked up only when it can matter. | {verified: PerspectiveRewindWriteCheckTests.ARewindFromASnapshotNoArchiveCovers_ReadsOnlyTheHotEventsAfterItAsync} |
| A marked snapshot that records no version is not used; the rewind replays from the start, which reads through the archive by its gap. | Without a version there is no telling where the archived events after it begin, and folding events the snapshot already holds would count them twice. | {verified: PerspectiveRewindWriteCheckTests.AMarkedSnapshotWithNoVersion_IsNotUsed_TheRewindReplaysFromTheStartAsync} |
| A rewind with no snapshot, and a rebuild that opts in to archived data, read from the start through the gap. | They are reads from the start. A rebuild reads the archive only under `IncludeWhileLive` or `IncludeAll`, and parks the cursor of a stream archived whole; see [archived data](../perspectives/rebuild#archived-data). | {verified: ArchiveReadThroughIntegrationTests.Rewind_WithoutASnapshot_OfAStreamArchivedWhole_FoldsToTheSameRowAsTheHotCopyAsync, ArchiveReadThroughIntegrationTests.Rebuild_ThatReadsArchivedData_AHotStream_AndOneArchivedThroughAPrefix_FoldToTheSameRowAsync} |
| The upcasters apply to the explicit read as to the ordinary one. | An archived event is the likeliest to need an upcaster. | {verified: UpcastingEventStoreDecoratorTests.ReadPolymorphicThroughArchive_UpcastsLikeTheOrdinaryReadAsync} |

### Version questions {#version-questions}

{verified: ArchivedStreamHistoryProbeSqlTests.LastSequence_OfAStreamArchivedWhole_IsTheTombstonesLastVersion_AndTheSameAfterARestoreAsync, ArchivedStreamHistoryProbeSqlTests.Probe_AStreamArchivedThroughAPrefix_HasHistoryBeforeItsFirstHotEvent_OnBothFormsAsync, DapperArchivedStreamHistoryProbeTests.LastSequence_OfAStreamArchivedWhole_IsTheTombstonesLastVersionAsync}

Two event store questions are answered from versions rather than by reading events: `GetLastSequenceAsync` (the
stream's last version) and `HasStreamEventsBeforeAsync` (whether the stream holds history before an event, which a
perspective whose rows can be evicted asks to tell a woken stream from a new one, see
[row retention](../perspectives/row-retention)). Both read the stream's [lifecycle ledger](stream-end-of-life#the-stream-lifecycle-ledger)
row in the same statement as the hot store (#1933), on both drivers, through one shared statement per question
(`ArchivedStreamHistorySql`).

| Choice | Reason | Verified |
|---|---|---|
| The last version of a stream archived whole is the last version its tombstone records, also after its archive is deleted; a prefix-archived stream answers its newest hot version; a stream that holds nothing anywhere answers -1. | The archived versions are taken: an answer of -1 would tell a caller the stream does not exist, and a numbering that trusted it would reuse versions the archive holds. | {verified: ArchivedStreamHistoryProbeSqlTests.LastSequence_OfAStreamArchivedWhole_IsTheTombstonesLastVersion_AndTheSameAfterARestoreAsync, ArchivedStreamHistoryProbeSqlTests.LastSequence_OfAStreamArchivedThroughAPrefix_IsItsNewestHotVersion_AndOfNoStreamMinusOneAsync, DapperArchivedStreamHistoryProbeTests.LastSequence_OfAStreamArchivedWhole_IsTheTombstonesLastVersionAsync} |
| A stream has history before an event when a hot event precedes it, or when its ledger row is `Archived`, names an archive, or records a deleted one. | Every archive takes a stream's lowest versions, so archived history always precedes the hot events. A deleted archive counts: the history existed, and answering "no" would fold a woken row from its new events alone; answering "yes" sends it to the rewind, which [refuses and reports a deleted archive](../perspectives/rewind#deleted-archive). | {verified: ArchivedStreamHistoryProbeSqlTests.Probe_AStreamArchivedThroughAPrefix_HasHistoryBeforeItsFirstHotEvent_OnBothFormsAsync, ArchivedStreamHistoryProbeSqlTests.Probe_AStreamArchivedWhole_AndAfterItsArchiveIsDeleted_HasHistory_AndAfterARestoreOnlyItsHotEventsCountAsync} |
| The typed probe (the event types a perspective folds) counts archived history for every perspective. | The ledger records that an archive exists, not the types it holds, and reading them would mean reading the archive (a blob download) on the apply path. A wrong "yes" costs one re-fold that reads through the archive and builds the right row; a wrong "no" builds a wrong one. | {verified: ArchivedStreamHistoryProbeSqlTests.Probe_AStreamArchivedThroughAPrefix_HasHistoryBeforeItsFirstHotEvent_OnBothFormsAsync, DapperArchivedStreamHistoryProbeTests.Probe_AStreamArchivedThroughAPrefix_HasHistoryBeforeItsFirstHotEvent_AndOneNeverArchivedDoesNotAsync} |
| A restored stream answers from the hot store alone, and a stream never archived answers as it always did. | A restore puts every event back hot and clears the locator. The control tests show the probe still answers "no" before a stream's first event. | {verified: ArchivedStreamHistoryProbeSqlTests.Probe_AStreamNeverArchived_BeforeItsFirstEvent_HasNoHistory_OnBothFormsAsync, ArchivedStreamHistoryProbeSqlTests.Probe_AStreamArchivedWhole_AndAfterItsArchiveIsDeleted_HasHistory_AndAfterARestoreOnlyItsHotEventsCountAsync} |
| Each question is one statement, so a stream never archived pays no extra round trip; the last-version question reads the ledger only when nothing is hot (`EXPLAIN ANALYZE` shows the ledger lookup "never executed" otherwise). | The probe runs on the apply path of every first contact; one statement per question is what it cost before. | {verified: ArchivedStreamHistoryProbeSqlTests.NeverArchived_EachQuestionIsOneStatement_AndTheLastSequenceReadsTheLedgerOnlyWhenNothingIsHotAsync} |
| On the EF Core driver the questions run on the context's connection, in its current transaction. | As the append does, so a caller inside a transaction sees its own uncommitted archive or append. | {verified: ArchivedStreamHistoryProbeSqlTests.Questions_InsideTheContextsTransaction_SeeWhatItHasNotCommittedAsync} |

**An event's commit sequence, wherever it lives** (#3193). `GetCommitSequenceAsync` answers the commit sequence of
one event through one statement (`ArchivedStreamHistorySql.CommitSequenceOf`), on both drivers: the hot store's (null
while the event is not stamped yet), else the one the table archive kept, else the one an object archive's
[position index](../../resilience/stream-integrity#events-archived-to-an-object-store-keep-their-position) kept; null for an event the store never held.
A replay from a snapshot reads where it starts this way, and decides which collectives follow by commit sequences alone
([the follows rule](../messaging/collective-events#collective-replay-from-a-start)), so an archived snapshot event read
as unstamped would leave out every stamped collective committed after it. Before, the read looked at the hot store
alone, and the Dapper driver answered no sequence at all. The Dapper driver now answers it, and its event reads carry
each event's commit sequence (`LocalCommitSequence`) as the EF Core driver's do, so a replay start or a fan-out key on
that driver is no longer read as unstamped. No migration: each lookup is a probe by the event id, and the archives are
read only for an event the hot store does not hold.
{verified: EventCommitSequenceLookupTests.AHotEvent_AnswersItsStamp_OrNoneWhileUnstampedAsync, EventCommitSequenceLookupTests.AnEventInTheTableArchive_AnswersTheStampItWasArchivedWithAsync, EventCommitSequenceLookupTests.AnEventInAnObjectArchive_AnswersTheStampItsPositionIndexKeepsAsync, DapperEventCommitSequenceLookupTests.AHotEvent_AnswersItsStamp_OrNoneWhileUnstampedAsync, DapperEventCommitSequenceLookupTests.AnEventInTheTableArchive_AnswersTheStampItWasArchivedWithAsync, DapperEventCommitSequenceLookupTests.AnEventInAnObjectArchive_AnswersTheStampItsPositionIndexKeepsAsync, DapperPostgresEventStoreEdgeCaseTests.ReadPolymorphicAsync_CarriesEachEventsCommitSequence_AndNoneForAnUnstampedOneAsync, CollectiveReplayRebuildIntegrationTests.Rebuild_FromASnapshotWithNoMark_WhoseEventIsArchived_FoldsAStampedCollectiveCommittedAfterItAsync}

## Appending to an archived stream {#appending-to-an-archived-stream}

{verified: ArchiveAppendPolicySqlTests.DirectAppend_Refuse_ThrowsStreamArchivedException_AndStoresNothingAsync, ArchiveAppendPolicySqlTests.OutboxAppend_Refuse_DeadLettersThatEvent_AndTheRestOfTheBatchCommitsAsync, ArchiveAppendPolicySqlTests.OutboxAppend_AutoRestore_DeadLettersAwaitingRestore_AndQueuesOneRequestPerStreamAsync}

What an append to a stream archived whole does is declared per stream type
(`Whizbang:StreamLifecycle:Types:<StreamType>:AppendToArchived`). Every write path applies it per event, under the
stream lock it already holds, the way a [sealed stream refuses](stream-end-of-life#a-sealed-stream-refuses-appends):

| Write | `Refuse` (default) | `AutoRestore` | `NewGeneration` |
|---|---|---|---|
| A direct append (`IEventStore.AppendAsync`) | `StreamArchivedException` (SQLSTATE `WHA01`), nothing stored | Restored inline through `IArchiveStore.RestoreAsync`, then retried once (SQLSTATE `WHA02` tells the driver) | Stored at the tombstone's last version plus one; the stream starts a [new generation](#new-generation) |
| An awaited outbox write (immediate and scoped strategies) | `StreamArchivedException`, the whole write rolls back and is withdrawn | Restored inline, then the same write is stored once more | Stored, as a new generation |
| An outbox or inbox write nobody awaits | The refused event alone is dead-lettered (`StreamArchived`, 26, held for review); the rest of the batch is stored | The refused event is dead-lettered (`AwaitingRestore`, 27) and the stream's [restore request](#restore-requests) is queued in the same transaction | Stored, as a new generation |

`NewGeneration` needs a snapshot at the event every parked cursor names; without one it acts as `AutoRestore` (see
[a new generation](#new-generation)).

A repair redelivery of history an archived stream never had restores the stream whatever its type's policy: it waits
`AwaitingRestore` and is stored once the stream is back
([a repair into an archived stream waits for its restore](../../resilience/stream-integrity#a-repair-into-an-archived-stream-waits-for-its-restore)).
A repair of an event the database archive already holds is settled with `repair refused: stream archived`, not
dead-lettered ([an archived stream is healed by its stored digest](../../resilience/stream-integrity#an-archived-stream-is-healed-by-its-stored-digest)).

```csharp{
title: "Declare the append-to-archived policy of a stream type"
description: "appsettings for a service whose order streams restore themselves when a late event arrives; every other type refuses."
framework: "NET10"
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["archive", "append-to-archived", "auto-restore", "configuration"]
unverified: "configuration shape; the binding is verified in StreamLifecycleOptionsBinderTests"
}
// appsettings.json
// "Whizbang": {
//   "StreamLifecycle": {
//     "Types": {
//       "Shop.Orders.OrderPlaced": { "AppendToArchived": "AutoRestore" }
//     }
//   }
// }
try {
  await eventStore.AppendAsync(streamId, new CartAbandoned(streamId));
} catch (StreamArchivedException ex) when (ex.Policy == AppendToArchivedPolicy.Refuse) {
  logger.LogWarning("Stream {StreamId} is archived through version {Version}", ex.StreamId, ex.ArchivedThroughVersion);
}
```

| Choice | Reason | Verified |
|---|---|---|
| The refusal is per event, never per batch. | A batch carries many streams; one archived stream must not stall the others. | {verified: ArchiveAppendPolicySqlTests.OutboxAppend_Refuse_DeadLettersThatEvent_AndTheRestOfTheBatchCommitsAsync, ArchiveAppendPolicySqlTests.InboxAppend_Refuse_DeadLettersTheRow_AndStoresTheRestAsync} |
| The default is `Refuse`, except for a [run stream](#run-streams), whose default is `AutoRestore`. | Restoring a whole stream is real work; a host opts a type into it knowingly. A run's own events (its completion, its closing) must land whenever they come, so the framework that owns the run opts its type in. | {verified: ArchiveAppendPolicySqlTests.DirectAppend_Refuse_ThrowsStreamArchivedException_AndStoresNothingAsync, StreamLifecycleOptionsBinderTests.AppendToArchived_IsReadPerStreamType_IgnoringCase_AndAnUnlistedTypeRefusesAsync, RunStreamDeclarationsTests.ApplyRuns_DefaultsAppendToArchivedToAutoRestore_AndConfigurationStillWinsAsync} |
| The stream type is the ledger's `stream_type`: the type name of the stream's first event, without its assembly. | It is what every write path already reads under the stream lock, so no lookup is added. | {verified: ArchiveAppendPolicySqlTests.OutboxAppend_AutoRestore_DeadLettersAwaitingRestore_AndQueuesOneRequestPerStreamAsync} |
| The policy is read from the SQLSTATE (`WHA01` Refuse, `WHA02` AutoRestore), never from the message text. | A rewording of the message can never flip what the caller does. | {verified: StreamArchivedRefusalTests.ToException_ThePolicyComesFromTheSqlState_NeverFromTheWordingAsync} |
| An inline AutoRestore is retried once; a second refusal reaches the caller. | A restore that could not put the stream back (the archive was deleted, a version conflict) would refuse again; retrying in a loop would hide it. | {verified: ArchiveAwareEventStoreDecoratorTests.AnAppend_AutoRestore_WhoseRestoreDoesNotHelp_RaisesTheSecondRefusal_AfterOneRetryAsync} |
| An awaited outbox flush restores through the archive store its scope reaches; with no scope factory the refusal reaches the caller. | The strategy has no other way to the archive store, and adding one would be a new optional dependency. | {verified: ScopedWorkCoordinatorStrategyTests.FlushAsync_AnAutoRestoreRefusal_RestoresThroughTheScopesArchiveStore_OrReachesTheCallerWithoutOneAsync, ImmediateWorkCoordinatorStrategyTests.FlushAsync_AnAutoRestoreRefusal_RestoresTheStream_AndStoresTheWriteOnceMoreAsync} |
| A refused awaited write is withdrawn from the strategy, as a sealed one is. | The same write is refused until someone restores the stream; offering it to a later flush would fail that flush too. | {verified: ImmediateWorkCoordinatorStrategyTests.FlushAsync_RefusedForAnArchivedStream_TheNextFlushDoesNotWriteTheRefusedWorkAsync, ScopedWorkCoordinatorStrategyTests.FlushAsync_RefusedForAnArchivedStream_DisposalDoesNotWriteTheRefusedWorkAsync} |
| A sealed stream that is archived is refused as sealed. | A stream that ended stays ended; restoring it would not let the append in. | {verified: ArchiveAppendPolicySqlTests.SealedAndArchived_TheSealsRefusalWinsAsync} |
| `NewGeneration` is a policy since #1734, bound by its name like the other two. | It needs the final snapshot the [scheduled disposition](stream-end-of-life#the-final-snapshot) takes, which shipped with it. | {verified: StreamLifecycleOptionsBinderTests.AppendToArchived_NewGeneration_IsAPolicy_AndIsStoredByItsNameAsync, StreamLifecycleOptionsBinderTests.Registration_APolicyThatCannotBeRead_FailsTheHostsStartupValidationAsync} |

### A new generation {#new-generation}

{verified: ArchiveNewGenerationSqlTests.DirectAppend_EveryParkedCursorHasItsSnapshot_StoresAtTheNextVersion_AndTheArchiveBecomesAPrefixAsync, ArchiveNewGenerationSqlTests.OutboxAppend_StoresTheEventAtTheNextVersion_AndDeadLettersNothingAsync, ArchiveNewGenerationSqlTests.InboxAppend_StoresTheReceivedEventAtTheNextVersionAsync, DapperStreamDispositionTests.AppendAsync_NewGeneration_ContinuesAtTheNextVersion_AndTheCoordinatorResumesFromTheParkedCursorAsync}

Under `NewGeneration` (#1734, owner decision of 2026-11-01) an append to a stream archived whole does not wait for a
restore: the stream lives on above its archive. The append is stored at the tombstone's last version plus one, the
stream becomes `Active` with its archive kept as a prefix (the locator stays, so [read-through](#read-through) still
reads the earlier generation from the start), and each perspective resumes where its cursor was parked.

```mermaid{caption="NewGeneration: an archived stream takes an append above its archive when every parked cursor has its snapshot; otherwise the append waits for a restore." tests=["ArchiveNewGenerationSqlTests.DirectAppend_EveryParkedCursorHasItsSnapshot_StoresAtTheNextVersion_AndTheArchiveBecomesAPrefixAsync", "ArchiveNewGenerationSqlTests.DirectAppend_AParkedCursorWithoutASnapshotAtIt_FallsBackToAutoRestoreAsync"]}
flowchart TD
  A[Append to a stream archived whole, type declares NewGeneration] --> S{Sealed?}
  S -- yes --> R[Refused as sealed]
  S -- no --> C{Every parked cursor has a snapshot at its event?}
  C -- yes --> G[Stream Active, archive kept as a prefix; append stored at last version + 1]
  C -- no --> AR[Treated as AutoRestore]
```

| Choice | Reason | Verified |
|---|---|---|
| The append continues at the tombstone's last version plus one, and nothing archived is restored or reused. | The archived versions were seen downstream; the earlier generation stays archived and readable. | {verified: ArchiveNewGenerationSqlTests.DirectAppend_EveryParkedCursorHasItsSnapshot_StoresAtTheNextVersion_AndTheArchiveBecomesAPrefixAsync, ArchiveNewGenerationSqlTests.OutboxAppend_StoresTheEventAtTheNextVersion_AndDeadLettersNothingAsync, ArchiveNewGenerationSqlTests.StoreOutboxMessages_AnAwaitedWrite_IsStoredAtTheNextVersionAsync, ArchiveNewGenerationSqlTests.InboxAppend_StoresTheReceivedEventAtTheNextVersionAsync} |
| The stream becomes `Active` with its locator kept, so its archive reads as a prefix. | Every reader already knows a prefix-archived stream: read-through, rebuilds and the version questions treat it as they treat any other. | {verified: ArchiveNewGenerationSqlTests.DirectAppend_EveryParkedCursorHasItsSnapshot_StoresAtTheNextVersion_AndTheArchiveBecomesAPrefixAsync} |
| The parked cursors stay parked. A perspective with no live cursor resumes after the event its parked cursor names (`wh_perspective_resume_cursors`, read by both coordinators); once it applies the new event it has a live cursor, which wins. | A live cursor cannot point at an archived event (the EF Core schema's `fk_perspective_cursors_event` refuses it), and the perspective's row is already its state at that event, so it applies the new generation onto it. | {verified: ArchiveNewGenerationSqlTests.GetPerspectiveCursor_WithNoLiveCursor_ReadsTheParkedOne_AndALiveOneWinsAsync, DapperStreamDispositionTests.AppendAsync_NewGeneration_ContinuesAtTheNextVersion_AndTheCoordinatorResumesFromTheParkedCursorAsync} |
| It needs a snapshot at the event every parked cursor names (the [final snapshot](stream-end-of-life#the-final-snapshot)); a perspective without one makes the append act as `AutoRestore`. | A snapshot at the cursor is the perspective's exact state where it stopped, so a rewind or an evicted row can start from it without the archive; a snapshot behind the cursor is not. Restoring loses nothing, so it is the safe fallback. | {verified: ArchiveNewGenerationSqlTests.DirectAppend_AParkedCursorWithoutASnapshotAtIt_FallsBackToAutoRestoreAsync, ArchiveNewGenerationSqlTests.OutboxAppend_AParkedCursorWithoutASnapshotAtIt_IsDeadLetteredAwaitingRestoreAsync} |
| A stream no perspective ever consumed starts a new generation. | No parked cursor means nothing to resume. | {verified: ArchiveNewGenerationSqlTests.DirectAppend_NoPerspectiveEverConsumedTheStream_StartsANewGenerationAsync} |
| The final snapshot at the archive's last version is live: a default rebuild starts from it and replays only the new generation's events; a newest snapshot strictly inside the archive makes the default rebuild skip the stream. | The snapshot at the boundary has nothing archived after it; see [archived data](../perspectives/rebuild#archived-data-reasons). | {verified: ArchiveReadThroughIntegrationTests.Rebuild_ByDefault_AfterANewGeneration_StartsFromTheSnapshotAtTheArchiveBoundary_AndReplaysOnlyTheLiveTailAsync, ArchiveReadThroughIntegrationTests.Rebuild_ByDefault_AfterANewGeneration_SkipsAStreamWhoseNewestSnapshotIsStrictlyInsideTheArchiveAsync} |
| A sealed stream that is archived is still refused as sealed. | A stream that ended stays ended, whatever its type's policy. | {verified: ArchiveNewGenerationSqlTests.DirectAppend_SealedAndArchived_TheSealStillRefusesAsync} |
| The policy is decided in one place for every write path (`_wh_archived_stream_refusals`, migration 280; the write paths that start the generation are redefined in migration 296), and the write reads the ledger's last version only for a stream with nothing hot in a write that held an archived stream. | One decision cannot drift between paths, and every other write costs what it did. | {verified: ArchiveNewGenerationSqlTests.OutboxAppend_StoresTheEventAtTheNextVersion_AndDeadLettersNothingAsync, ArchiveAppendPolicySqlTests.PrefixArchivedStream_TakesAppendsAsUsual_OnEveryPathAsync} |
| A whole-stream archive written straight through `IArchiveStore` takes no final snapshot; only the [scheduled disposition](stream-end-of-life#scheduled-disposition) takes one before it archives. | The archive store is the storage contract, below the perspective runners that write snapshots. Without the snapshots a NewGeneration append falls back to `AutoRestore`, so nothing is lost. | {verified: StreamDispositionStepTests.AReadyStream_GetsItsFinalSnapshot_ThenTheHook_ThenIsArchivedWhole_ThenItsScheduleIsClearedAsync, ArchiveNewGenerationSqlTests.DirectAppend_AParkedCursorWithoutASnapshotAtIt_FallsBackToAutoRestoreAsync} |

An inline restore and its one retry need the write to own its transaction. Inside a transaction the caller opened, the
refusal has already aborted that transaction, so the retry cannot succeed in it; the restore itself runs on its own
connection and commits, and the caller's retry of its whole transaction then succeeds.

### The policy per stream type {#the-policy-per-stream-type}

{verified: ArchiveRestoreRequestSqlTests.SyncPolicies_ReplacesTheStoredSetWhole_AndIsIdempotentAsync, MaintenanceWorkerStreamTypePolicySyncTests.EveryTick_StoresTheConfiguredPolicies_EvenWhenTheSweepIsDeferredAsync}

A background write is refused inside the store, which cannot read this process's options, so the configured policies
are stored in `wh_stream_type_policies` (`wh_sync_stream_type_policies`), as retention windows are stored in
`wh_settings`.

| Choice | Reason | Verified |
|---|---|---|
| The maintenance worker stores them on every tick, before the sweep's idle gate, under the maintainer duty. | A policy must be in force soon after a start even on a service too busy for the sweep; a configuration change lands without a restart. | {verified: MaintenanceWorkerStreamTypePolicySyncTests.EveryTick_StoresTheConfiguredPolicies_EvenWhenTheSweepIsDeferredAsync} |
| Each write replaces the stored set whole; an empty configuration removes every row. | A type someone removed from configuration must stop restoring. | {verified: ArchiveRestoreRequestSqlTests.SyncPolicies_ReplacesTheStoredSetWhole_AndIsIdempotentAsync, MaintenanceWorkerStreamTypePolicySyncTests.NoTypesConfigured_StoresAnEmptySet_SoAStaleRowIsRemovedAsync} |
| A failed write is logged with the policies it left unstored, and the tick goes on; cancellation propagates. | The stored set stays in force until a later tick succeeds. | {verified: MaintenanceWorkerStreamTypePolicySyncTests.AFailedWrite_IsLogged_AndTheCycleRunsOnAsync} |
| The table admits only `Refuse` and `AutoRestore`. | A value the write paths do not know is refused where it is written. | {verified: ArchiveRestoreRequestSqlTests.SyncPolicies_ReplacesTheStoredSetWhole_AndIsIdempotentAsync} |
| Both coordinators store through the same writer. | The two drivers store the same rows. | {verified: ArchiveRestoreRequestSqlTests.SyncPolicies_ThroughTheCoordinator_StoresTheConfiguredSetAsync, DapperArchiveAppendPolicyTests.SyncStreamTypePolicies_ThroughTheCoordinator_StoresTheConfiguredSetAsync} |

### Restore requests {#restore-requests}

{verified: ArchiveRestoreRequestSqlTests.Step_RestoresEachQueuedStream_AndItsDeadLettersBecomeDueAsync, ArchiveRestoreRequestSqlTests.AwaitingRestore_AfterTheRestore_TheRecoveryServiceRedrivesTheEventIntoTheStreamAsync, DapperArchiveRestoreRedriveTests.AddWhizbangPostgres_AnAwaitingRestoreDeadLetter_IsRedrivenThroughTheOutbox_OnceItsRestoreCompletesAsync}

A background write under `AutoRestore` has no caller to wait for a restore, so it goes through the dead-letter queue
with deterministic state, never text matching:

```mermaid{caption="A restore request moves Pending, Restoring, then Restored or Failed; Restored makes its dead letters due, and a request restored its limit of times for the same waiting appends fails." tests=["ArchiveRestoreRequestSqlTests.Claim_TakesTheOldestOpenRequests_AndALeftoverRestoringOneAsync","ArchiveRestoreRequestSqlTests.Restore_MarksTheRequestRestored_AndMakesItsDeadLettersDueAsync","ArchiveRestoreRequestSqlTests.Fail_MarksTheRequestFailed_AndLeavesItsDeadLettersHeldForReviewAsync","RestoredStreamAwaitingReplaySqlTests.AStreamRestoredItsLimitOfTimesForTheSameWaitingAppend_IsHeldForReview_NotRestoredAgainAsync"]}
stateDiagram-v2
  [*] --> Pending: background append refused (same transaction)
  Pending --> Restoring: maintenance step claims it
  Restoring --> Restored: any restore of the stream
  Restoring --> Failed: restore did not put the stream back
  Restored --> Pending: the stream is archived and refused again
  Pending --> Failed: restored its limit of times for the same waiting appends
  Failed --> Restored: a later restore of the stream
```

| Choice | Reason | Verified |
|---|---|---|
| The refused event is dead-lettered with `AwaitingRestore` (27) and held by its request: `recovery_status` HoldForReview and `operator_disposition` HoldIndefinitely while the request is Pending or Restoring. | Neither the recovery scan, the generation replay nor a canary campaign may redrive it before the stream is back; it would only be refused again. | {verified: ArchiveAppendPolicySqlTests.OutboxAppend_AutoRestore_DeadLettersAwaitingRestore_AndQueuesOneRequestPerStreamAsync, ArchiveAppendPolicySqlTests.InboxAppend_AutoRestore_DeadLettersAwaitingRestore_AndQueuesTheRequestAsync} |
| One request per stream (`wh_archive_restore_requests`, keyed by stream), queued in the transaction that dead-lettered the event. | A burst of writes to one archived stream restores it once; the request and the dead letter commit or roll back together. | {verified: ArchiveAppendPolicySqlTests.OutboxAppend_AutoRestore_DeadLettersAwaitingRestore_AndQueuesOneRequestPerStreamAsync} |
| A Restored request starts over as Pending; a Pending or Restoring one keeps its place; a Failed one stays Failed until a restore of the stream succeeds. | The stream was archived again since its last restore; an open request is already queued; a failed restore waits for a person rather than being retried blind on every write. | {verified: ArchiveRestoreRequestSqlTests.Queue_ARestoredRequestStartsOver_AFailedOneStaysFailedAsync} |
| A maintenance step (`ArchiveRestoreRequestStep`, registered by both drivers, maintainer duty) claims up to 20 open requests per cycle, oldest first, and restores each through `IArchiveStore`. | A table archive and a blob archive restore the same way; a restore copies a whole stream back, so a burst drains over a few cycles. | {verified: ArchiveRestoreRequestSqlTests.Step_RestoresEachQueuedStream_AndItsDeadLettersBecomeDueAsync, DapperArchiveAppendPolicyTests.AddWhizbangPostgres_RegistersTheRestoreRequestStep_AsAMaintenanceStepAsync} |
| Before it claims, the step moves up to 100 held `StreamArchived` dead letters whose stream's type now restores onto the restore path (`wh_requeue_archived_dead_letters`, #2765). | A type that starts restoring (a [run stream](#run-streams) after an upgrade, or a policy changed in configuration) takes its earlier refusals with it, with no operator step. | {verified: ArchivedRunStreamSqlTests.Step_MovesTheHeldWrite_RestoresItsStream_AndTheRecoveryServiceRedrivesItIntoTheStreamAsync} |
| A Restoring request is claimed again by the next pass. | The step runs one pass at a time under the maintainer duty, so a Restoring request a pass finds was left by one that stopped, and a restore is idempotent. | {verified: ArchiveRestoreRequestSqlTests.Claim_TakesTheOldestOpenRequests_AndALeftoverRestoringOneAsync} |
| Any restore of the stream completes its request (the step's, an inline one, an operator's): Restored, its AwaitingRestore dead letters due now for the recovery worker, its snapshots' marks cleared. A second restore of a stream already back completes it the same way. | The outcome is decided by the stream's state, whoever restored it. | {verified: ArchiveRestoreRequestSqlTests.Restore_MarksTheRequestRestored_AndMakesItsDeadLettersDueAsync, ArchiveRestoreRequestSqlTests.Restore_ASecondRestoreOfAStreamAlreadyBack_CompletesItsRequestAsync} |
| The dead letters are redriven by the existing recovery worker (policy `AfterRestore`: 3 attempts, 1 minute apart, then held for review), on both drivers. | Recovery re-enters each message through its own store, so the event takes the next version of the restored stream. Both drivers register the [recovery service](../../operations/dead-letter-queue/recovery#recovery-drivers); before, the Dapper driver registered none, and its dead letters became due and stayed put. | {verified: ArchiveRestoreRequestSqlTests.AwaitingRestore_AfterTheRestore_TheRecoveryServiceRedrivesTheEventIntoTheStreamAsync, DapperArchiveRestoreRedriveTests.AddWhizbangPostgres_AnAwaitingRestoreDeadLetter_IsRedrivenThroughTheOutbox_OnceItsRestoreCompletesAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_AwaitingRestore_RedrivesSoonAfterTheRestore_ThenHoldsAsync} |
| A restore that does not put the stream back marks the request Failed with the store's status (`nothing_archived`, `version_conflict`) or the exception's type and message, and its dead letters become ordinary held-for-review dead letters. | A person decides; the request records why. One stream's failure never holds back another's restore. | {verified: ArchiveRestoreRequestSqlTests.Fail_MarksTheRequestFailed_AndLeavesItsDeadLettersHeldForReviewAsync, ArchiveRestoreRequestSqlTests.Step_AnArchiveThatIsGone_FailsTheRequest_WithTheStoresStatusAsync, ArchiveRestoreRequestSqlTests.Step_ARestoreThatThrows_FailsThatRequest_AndStillRestoresTheNextAsync} |
| A purge removes the stream's request with its lifecycle row (`ON DELETE CASCADE`). | A purged stream is never restored. | {verified: ArchiveRestoreRequestSqlTests.Purge_RemovesTheStreamsRestoreRequest_WithItsLifecycleRowAsync} |

#### A restored stream waits for its replay {#a-restored-stream-waits-for-its-replay}

{verified: RestoredStreamAwaitingReplaySqlTests.ARestoredStream_IsNotArchivedAgainInTheSamePass_AndItsWaitingAppendLandsOnTheNextRecoveryAsync, RestoredStreamAwaitingReplaySqlTests.ARestoredStream_StaysWhileItsReplayIsInFlight_AndIsArchivedAgainUnderItsPolicyOnceNothingWaitsAsync, RestoreWaitGuardTests.EveryPathThatArchivesCutsOrEndsAStream_ReadsTheRestoreWaitRuleAsync}

A restore brings a stream back so the appends waiting on it can land, and the dead-letter recovery replays them on its
own schedule. Until migration 900 (#2802) nothing kept the stream hot in between: the end-of-life step of the same
maintenance pass could find it idle and old again and archive it before the replay, the replay was refused, a new
restore was queued, and the loop never closed. Each turn also added a dead letter for the same append.

One rule now decides it (`_wh_stream_awaits_replay`). A stream may not be archived, cut or ended while:

- its restore request is open (`Pending` or `Restoring`), or
- an `AwaitingRestore` (27) dead letter of it is due or being replayed (`recovery_status` Pending or Recovering, not
  recovered).

The second half is the hand-off. A restore marks the request `Restored` and makes its waiting dead letters due in the
same transaction, so there is no new request state and no completion path gains a write: the dead letters themselves
keep the stream hot until each has landed (Recovered) or failed for another reason (settled for review). Then the
stream's policy applies again.

```mermaid{caption="From the refused append to its replay, the stream stays hot: the open request covers it until the restore, and the waiting dead letters cover it from the restore until they land." tests=["RestoredStreamAwaitingReplaySqlTests.ARestoredStream_IsNotArchivedAgainInTheSamePass_AndItsWaitingAppendLandsOnTheNextRecoveryAsync", "RestoredStreamAwaitingReplaySqlTests.ARestoredStream_StaysWhileItsReplayIsInFlight_AndIsArchivedAgainUnderItsPolicyOnceNothingWaitsAsync"]}
sequenceDiagram
  participant W as Background write
  participant R as Restore step
  participant E as End-of-life step
  participant D as Dead-letter recovery
  W->>W: append refused, dead letter AwaitingRestore (27), request Pending
  R->>R: restore: request Restored, dead letter due
  E->>E: stream idle and old, but awaits its replay: awaiting_replay / AwaitingReplay, nothing moved
  D->>D: replay lands in the restored stream (Recovered)
  E->>E: nothing waits: the stream's policy applies again
```

Every path that removes a stream's events, or seals it, reads the rule:

| Path | What it answers while the stream waits |
|---|---|
| Whole-stream archive (`wh_archive_stream`) | `awaiting_replay` ([statuses](#statuses)) |
| Prefix truncate (`wh_truncate_stream_prefix`), and so every prefix archive and version-cap cut | `awaiting_replay` |
| Readiness of a due or policy-picked stream (`wh_stream_disposition_readiness`, `wh_due_stream_dispositions`) | `StreamDispositionReadiness.AwaitingReplay` ([scheduled disposition](stream-end-of-life#scheduled-disposition)) |
| Reclaim of a closed saga run's item streams (`wh_reclaim_closed_saga_run`) | `ClosedRunReclaimStatus.AwaitingReplay`, a deferral ([reclaiming progress](../sagas/closing-the-books#reclaiming-progress)) |
| Closing the books (`wh_close_books`) | `BookCloseStatus.AwaitingReplay`; nothing is appended or sealed, and a later cycle closes them ([closing the books](closing-the-books)) |
| An end-of-life policy's seal before a purge or compaction (`wh_seal_stream_if_unchanged`) | Not sealed (false), as for a stream appended since the policy picked it; read under the stream's lock |

| Choice | Reason | Verified |
|---|---|---|
| One rule, read by every path that archives, cuts, ends or seals a stream; a test derives those paths from the migrations themselves (every function that deletes from the event store, applies the destruction gates, writes a stream's `sealed_at`, or calls a function that does) and fails when one skips the rule or an exemption goes stale. | A path added later that forgets the rule would reopen the loop; a seal refuses the waiting appends as sealed rather than as waiting for their restore, so they would not fold into their dead letter ([#2808](https://github.com/whizbang-lib/whizbang/issues/2808)). Finding the paths by machine means nobody has to remember the list. | {verified: RestoreWaitGuardTests.EveryPathThatArchivesCutsOrEndsAStream_ReadsTheRestoreWaitRuleAsync, RestoreWaitGuardTests.TheGuard_FlagsAPathThatSkipsTheRule_AndAStaleExemption_AndPassesOneThatReadsItAsync} |
| Closing the books, and a policy's seal, of a stream whose appends wait for their replay change nothing (`awaiting_replay`, `AwaitingReplay`). | Sealing first would refuse the appends the stream was restored for (#2808). | {verified: RestoredStreamAwaitingReplaySqlTests.ClosingTheBooks_OrASealByPolicy_OfAStreamWhoseRestoreRequestIsOpen_WaitsAwaitingReplay_AndSealsNothingAsync, CloseBooksSqlTests.CloseBooks_OfAStreamWhoseRestoredAppendsWait_ReportsAwaitingReplay_AndChangesNothingAsync} |
| An application's explicit finalize (`IStreamFinalizer`, `wh_finalize_stream`) does not read the rule. | It is the application's own decision that the stream is done, as an explicit purge is the operator's; every framework path that calls it (closing the books, a closed saga run's reclaim) reads the rule first. The guard names it as exempt with this reason. | {verified: RestoreWaitGuardTests.EveryPathThatArchivesCutsOrEndsAStream_ReadsTheRestoreWaitRuleAsync} |
| An archive or a cut of a stream whose restore request is open is refused with `awaiting_replay`, and nothing moves. | The restore is about to bring the stream back for appends that are waiting; archiving it first is the loop. | {verified: RestoredStreamAwaitingReplaySqlTests.AnArchiveOrACut_OfAStreamWhoseRestoreRequestIsOpen_IsRefusedAwaitingReplayAsync} |
| The hand-off is carried by the waiting dead letters, not a new request state. | A restore already makes them due in its own transaction; reading them adds no write to any completion path, and the stream is released exactly when the last of them lands or settles. | {verified: RestoredStreamAwaitingReplaySqlTests.ARestoredStream_StaysWhileItsReplayIsInFlight_AndIsArchivedAgainUnderItsPolicyOnceNothingWaitsAsync} |
| The readiness of a stream waiting for its replay is `AwaitingReplay` (4); it is disposed of on a later cycle once nothing waits. | The scheduled disposition and the policy triggers defer it as they defer a blocked stream. | {verified: RestoredStreamAwaitingReplaySqlTests.Readiness_OfAStreamWithAReplayDue_IsAwaitingReplay_AndOfAStreamWithNoneIsReadyAsync} |
| An append refused again for its restore while it was being replayed from an `AwaitingRestore` dead letter updates that dead letter (`failure_count` + 1, `last_failed_at`, the new error, held again) instead of adding a row. Only reason 27 folds. | A loop no longer grows the dead-letter table. Other reasons keep a row per refusal, because canary campaigns and trickle waves read a new row as "the release came back". | {verified: RestoredStreamAwaitingReplaySqlTests.ARecoveryRefusedAgainForItsRestore_UpdatesItsDeadLetter_AndAddsNoRowAsync} |
| A restore makes due only the newest dead letter of each waiting append; older copies stay held. | An earlier version added a dead letter each time the append was refused again; replaying every copy would store the append twice. | {verified: RestoredStreamAwaitingReplaySqlTests.ARestore_MakesDueOnlyTheNewestDeadLetterOfEachWaitingAppendAsync} |
| When the newest copy recovers, each older copy of the same message (Pending or held for review, not an operator's hold) is settled as Recovered, with a note naming the copy whose recovery superseded it (#3082, migration 1330). | The older copy's message is already stored; left held it counted as held work forever, and a release of its cohort would re-drive a message that had landed. See [a recovery settles the older copies of its message](../../operations/dead-letter-queue/recovery#a-recovery-settles-older-copies). | {verified: RestoredStreamAwaitingReplaySqlTests.ARecoveredAppend_SettlesItsOlderHeldDeadLettersAsync, RestoredStreamAwaitingReplaySqlTests.AnOlderCopyAnOperatorHeld_StaysHeld_WhenANewerCopyRecoversAsync} |
| Before it claims, the restore step settles up to 100 dead letters a cycle that an earlier version left held although their message is stored (`wh_settle_superseded_dead_letters`): older copies whose newer copy recovered, and appends refused for their archive whose event is already in the event store. | An upgrade finds such rows; bounded, they drain over a few cycles with no operator step, and an append whose event is not stored stays held. | {verified: RestoredStreamAwaitingReplaySqlTests.AHeldCopyWhoseNewerCopyRecoveredBeforeThisVersion_IsSettledByTheRestoreStepAsync, RestoredStreamAwaitingReplaySqlTests.AHeldWaitingAppendWhoseEventIsStored_IsSettledByTheRestoreStep_AndOneWhoseEventIsNotStaysHeldAsync} |
| Before it claims, the restore step fails each `Pending` request whose stream was restored `Whizbang:StreamLifecycle:MaxRestoresForWaitingAppends` times (default 3) for the same waiting appends, refused again each time, and holds those dead letters for review with the reason in their operator notes ([the loop guard](#the-restore-loop-guard)). | If something else still archives the stream before its appends land, restoring it again forever would hide that; a person finds the cause. | {verified: RestoredStreamAwaitingReplaySqlTests.AStreamRestoredItsLimitOfTimesForTheSameWaitingAppend_IsHeldForReview_NotRestoredAgainAsync, RestoredStreamAwaitingReplaySqlTests.WithNoLifecycleOptionsRegistered_TheLimitIsThreeRestoresAsync} |
| The rule costs one primary-key probe of the restore requests and one index probe of the dead letters per stream, on maintenance and reclaim paths only. | Claim, inbox and outbox paths gain no statement; only a refused waiting append pays one extra index probe, and when it folds that probe replaces the insert. | {verified: RestoredStreamAwaitingReplaySqlTests.ARestoredStream_IsNotArchivedAgainInTheSamePass_AndItsWaitingAppendLandsOnTheNextRecoveryAsync} |

During a rolling deploy an instance before migration 900 reads readiness 4 as not Ready and `awaiting_replay` as a
refused archive or cut, and defers either way; the two new dead-letter columns have defaults, so its inserts are
unchanged. Rolling the migration back is lossy: its down script drops `failure_count` and `last_failed_at`. An instance
before migration 911 reads closing the books' `awaiting_replay` answer as `NothingToClose`, changes nothing, and closes
the books on a later cycle.

#### The restore loop guard {#the-restore-loop-guard}

{verified: RestoredStreamAwaitingReplaySqlTests.AStreamRestoredItsLimitOfTimesForTheSameWaitingAppend_IsHeldForReview_NotRestoredAgainAsync}

The rule closes the loop the end-of-life step caused; the guard is the backstop for any cause the rule does not
cover. Should the stream still be archived again before its waiting appends land, each refusal adds one to the dead
letter's `failure_count`. When a `Pending` request's held dead letters show the stream was restored
`MaxRestoresForWaitingAppends` times (`failure_count` - 1, since each refusal after the first followed a restore), the
restore step (`wh_hold_looping_restore_requests`) fails the request instead of restoring again. The request's `error`,
each held dead letter's operator notes and a warning log all carry the same message:

```text
Held for review: the stream was restored 3 times for the same waiting appends, and each time they were refused again
before they landed (AppendToArchived AutoRestore). Find why the stream is archived again before its waiting appends
replay, then restore it and retry them.
```

To recover, find what archives the stream before its replay and stop it, restore the stream (any restore completes the
request), then retry the held dead letters ([recovery](../../operations/dead-letter-queue/recovery)). See the
[error reference](../../operations/diagnostics/error-reference#restore-loop-held-for-review).

#### A restore starts the waiting append's recovery budget again {#a-restore-starts-the-recovery-budget-again}

{verified: RestoredStreamAwaitingReplaySqlTests.ARestore_StartsTheRecoveryBudgetOfTheDeadLetterItMakesDue_AndItsAppendLandsAsync, RestoredStreamAwaitingReplaySqlTests.ARestoreThatStartsTheBudgetAgain_LeavesTheLoopGuardItsCount_AndAHeldAppendKeepsItsAttemptsAsync, RestoredStreamAwaitingReplaySqlTests.AWaitingAppendHeldBecauseItsBudgetWasSpentBeforeItsRestore_IsDueAgainOnTheNextCycle_AndLandsAsync, RestoredStreamAwaitingReplaySqlTests.OnlyAWaitingAppendHeldByABudgetSpentBeforeItsRestore_IsDueAgain_OnceAsync, RestoredStreamAwaitingReplaySqlTests.WithTheHostsRecoveryOptions_TheBudgetTheWorkerAppliesDecidesWhatIsHeldByTheBudgetAsync, RestoredStreamAwaitingReplaySqlTests.AWaitingAppendWhoseRestoreRequestRolledOff_IsStillRevived_FromItsStreamsRestoreAsync, RestoredStreamAwaitingReplaySqlTests.AWaitingAppendRestoredBeforeTheLedgerKeptTheRestoreTime_IsRevivedFromItsRestoreRequestAsync}

The dead-letter retry budget belongs to the message: a new dead letter of the same message starts from the attempts its
earlier copies spent. A restore is what a waiting append was waiting for, so the dead letter a restore makes due starts
its `AwaitingRestore` budget (`AfterRestore`, 3 attempts by default) from zero, and the recovery worker tries it against
the restored stream instead of holding it for review because of attempts spent while the stream was archived (#2860,
migration 971).

The loop guard keeps counting. It counts the times an append was refused again after a restore (the dead letter's
`failure_count`), which the reset does not touch, so a stream restored `MaxRestoresForWaitingAppends` times for the same
appends is still held for review. Each restore gives at most the budget's attempts, and the guard bounds the restores.

**After an upgrade.** A dead letter an earlier version held for review because its budget was spent before its restore
(its stream's request `Restored` and its stream `Active`, no operator disposition, attempts at or above the budget, not
tried since the restore, and under the loop guard's limit) is made due again with a fresh budget by the restore step,
once per restore, oldest first, up to 100 a cycle. A dead letter tried against the restored stream and held again, one
held with budget to spare, an older copy of the same append, and one whose stream is not back stay held. When the stream
was restored is read from the stream ledger (`restored_at`, written by every restore), so a restore request rolled off
under the `Queues` retention does not stop it; for a restore made by an earlier version, which left no time on the
ledger, the `Restored` request says when while it lasts.

| Choice | Reason | Verified |
|---|---|---|
| The budget is reset when the restore makes the dead letter due, not counted as "attempts since the last restore". | The restore already updates that one row, so the reset costs nothing; counting since the restore would put the restore's time on every row and a read of it on the worker's exhaustion check. | {verified: RestoredStreamAwaitingReplaySqlTests.ARestore_StartsTheRecoveryBudgetOfTheDeadLetterItMakesDue_AndItsAppendLandsAsync, RestoredStreamAwaitingReplaySqlTests.ARestoreThatStartsTheBudgetAgain_LeavesTheLoopGuardItsCount_AndAHeldAppendKeepsItsAttemptsAsync} |

#### An operator's hold is the operator's {#an-operators-hold-is-the-operators}

{verified: RestoredStreamAwaitingReplaySqlTests.AWaitingAppendAnOperatorHeld_IsNeverRevived_AndOneTheWorkerHeldIsAsync, RestoredStreamAwaitingReplaySqlTests.ARestore_LeavesAWaitingAppendAnOperatorHeld_Held_AndTheOperatorsRetryLandsAsync, DeadLetterOperatorEndpointsTests.PostHold_MarksHoldForReviewAsync}

The hold endpoint (`POST /whizbang/dlq/{id}/hold`, [operator API](../../operations/dead-letter-queue/operator-api)) records
the hold as an operator's (`IDeadLetterRecoveryService.MarkHeldByOperatorAsync`), and nothing automatic makes such a dead
letter due again: neither the revival above nor its stream's restore, which releases it from the request's hold and
starts its budget but leaves it held for review. Retry it to replay it. A dead letter held for review does not keep its
stream hot, so the stream may be archived again before the retry, which then queues its restore like any refused
append.

### Run streams {#run-streams}

{verified: RunStreamDeclarationsTests.ApplyRuns_DefaultsAppendToArchivedToAutoRestore_AndConfigurationStillWinsAsync, ArchivedRunStreamSqlTests.AWholeStreamTrigger_LeavesAnOpenRun_AndPicksItOnceItsClosedClaimExistsAsync, DapperArchivedRunStreamTests.ACompletionPublishedToAnArchivedRunStream_IsStoredInItAfterTheRestoreAndRedrive_WithNothingConfiguredAsync, RunStreamDeclarationsTests.Register_KeepsEveryDistinctPrefixOfAStreamType_OrderedByTypeThenPrefix_AndRefusesNullOrBlankAsync}

A **run stream** is a stream that stays open until the framework that owns it takes a retained closed claim: a
[saga run's stream](../sagas/closing-the-books#archived-runs) is one, closed once `saga-closed:{sagaName}:{sagaId}`
exists. The owner registers the stream type with one run's closed claim prefix (`RunStreamDeclarations`): the saga
generator emits the registration for every `[Saga]` (#2765), and `AddSagaService` makes it for a hand-written saga
(#2772), so no host configures it.

Several runs can share one stream type: sagas that share an initiated event open streams of the same type, each saga
with its own closed claim. The type keeps every registered prefix, deduplicated and ordered, and a run of it is closed
once **any** of them followed by its stream id exists.

| Choice | Reason | Verified |
|---|---|---|
| A run stream type appends to an archived stream with `AutoRestore` unless `Whizbang:StreamLifecycle:Types:<StreamType>:AppendToArchived` names another policy. | A run's own lifecycle events are published once, under a once-only claim. Refused under `Refuse`, the event was held for review while its claim stayed taken, so every later attempt lost the claim and the run could never complete. Restored, the event lands after the restore. | {verified: RunStreamDeclarationsTests.ApplyRuns_DefaultsAppendToArchivedToAutoRestore_AndConfigurationStillWinsAsync, SagaRunStreamGeneratorTests.AHostThatConfiguresNothing_RestoresAnArchivedRunStream_AndConfigurationStillWinsAsync, DapperArchivedRunStreamTests.ACompletionPublishedToAnArchivedRunStream_IsStoredInItAfterTheRestoreAndRedrive_WithNothingConfiguredAsync} |
| The default is applied after the `[StreamEndOfLife]` declarations and before configuration, and adds to the type's settings rather than replacing them. | A trigger declared on the type still applies; only configuration is above the run's default. | {verified: RunStreamDeclarationsTests.ApplyRuns_KeepsTheTriggersTheTypeDeclares_AndItsPolicyCarriesTheClosedClaimPrefixAsync, RunStreamDeclarationsTests.Registration_StartsFromTheRegisteredRuns_EvenWithNoConfigurationAsync} |
| An open run (no closed claim) is never picked by `IdleTtl`, `MaxAge` or `TenantByteCap`; `KeepTailVersions` still cuts its prefix. | Those three end the whole stream, and a quiet open run is a stall its watchdog and abandon deadline resolve, not the end of its life. A prefix cut leaves the stream active and appendable. A closed run is ended like any other stream. | {verified: ArchivedRunStreamSqlTests.AWholeStreamTrigger_LeavesAnOpenRun_AndPicksItOnceItsClosedClaimExistsAsync, ArchivedRunStreamSqlTests.TheVersionCap_StillCutsAnOpenRunsPrefix_WhichLeavesItAppendableAsync} |
| A stream type registered by several runs keeps the closed claim prefix of each (`StreamTypeLifecycleOptions.ClosedClaimKeyPrefixes`, `StreamEndOfLifePolicy.ClosedClaimKeyPrefixes`), deduplicated and ordered by ordinal comparison; a run is closed once any of them exists for it. | Sagas sharing one initiated event share its stream type while each takes its own closed claim. Keeping only the first registration left every other saga's closed runs looking open forever, so a whole-stream trigger never picked them. The order is fixed so the policy, and what it passes to the database, does not depend on assembly load order. | {verified: RunStreamDeclarationsTests.Register_KeepsEveryDistinctPrefixOfAStreamType_OrderedByTypeThenPrefix_AndRefusesNullOrBlankAsync, RunStreamDeclarationsTests.ApplyRuns_ARunTypeSharedBySeveralRuns_CarriesEachPrefixOnce_OrderedByPrefixAsync, ArchivedRunStreamSqlTests.ARunTypeSharedBySeveralRuns_PicksEachRunOnlyOnceOneOfTheirClosedClaimsExistsAsync} |
| `StreamEndOfLifePolicy` compares its prefixes by value. | A record holding a list compares the list by reference by default, so two identical policies would read as different. | {verified: RunStreamDeclarationsTests.EndOfLifePolicies_AreEqualByValue_IncludingTheirClosedClaimPrefixesAsync} |
| The closed check is one primary-key probe of `wh_unique_emission_claims` for all of a stream's keys (`claim_key = ANY` of its type's prefixes followed by the stream id), made only for a stream of a run type that a whole-stream trigger would otherwise pick. With no run type the candidates read the lifecycle ledger alone. | The candidate query is a maintenance path that must not cost a read of the event store. | {verified: ArchivedRunStreamSqlTests.WithNoRunType_TheCandidatesReadOnlyTheLifecycleLedger_AndARunTypeAddsOnlyTheClaimsAsync} |
| A write an archived stream refused under `Refuse`, still pending or held for review with no operator disposition, is moved onto the restore path once its stream's type restores: `AwaitingRestore`, its restore queued, held by the request; due at once when the stream is already back. The [restore step](#restore-requests) does it each cycle, up to 100, before it claims requests. | Runs an earlier version left stuck recover after the upgrade in every environment with no operator step. Bounded, so a large backlog drains over a few cycles; idempotent, because a moved dead letter is no longer `StreamArchived`. | {verified: ArchivedRunStreamSqlTests.Requeue_AHeldStreamArchivedDeadLetter_WhoseTypeNowRestores_AwaitsItsQueuedRestoreAsync, ArchivedRunStreamSqlTests.Requeue_IsBoundedPerCall_AndIdempotentAsync, ArchivedRunStreamSqlTests.Requeue_AStreamAlreadyBack_MakesTheDeadLetterDueAtOnceAsync, ArchivedRunStreamSqlTests.Step_MovesTheHeldWrite_RestoresItsStream_AndTheRecoveryServiceRedrivesItIntoTheStreamAsync, DapperArchivedRunStreamTests.AWriteRefusedBeforeTheTypeWasARunStream_RecoversAfterTheUpgrade_ThroughTheRestoreStepAsync} |
| An operator's hold, a sealed stream and a type that still refuses are left alone. | An operator who held a dead letter decides when it moves; a sealed stream refuses whatever its type's policy; a type that refuses has nothing to restore for. | {verified: ArchivedRunStreamSqlTests.Requeue_LeavesATypeThatStillRefuses_AnOperatorsHold_AndASealedStreamAloneAsync} |

Migration 895 redefines `wh_stream_policy_candidates` with an 8th argument, `p_closed_claim_prefixes`, that defaults to
NULL, and adds `wh_requeue_archived_dead_letters`. Migration 896 (#2772) adds a 9th, `p_closed_claim_types`, also
NULL by default, naming the stream type of each prefix, so the prefixes arrive as (type, prefix) pairs and one type can
carry several. With `p_closed_claim_types` NULL the prefixes pair with the policies by position, exactly as 895 read
them. The function keeps a single overload, as every framework function does: an instance of 895 calls it with 8
arguments and one before that with 7, and each gets the candidates it always got; no startup finds a duplicate
overload to sweep.

{verified: ArchivedRunStreamSqlTests.TheCandidateFunction_HasOneOverload_AndAnInstanceBeforeThisVersion_StillCallsItWithSevenArgumentsAsync, ArchivedRunStreamSqlTests.AnInstanceOfTheVersionBefore_StillCallsTheCandidatesWithOnePrefixPerPolicy_AndGetsWhatItAlwaysGotAsync}

### A run that ended before closed claims {#a-run-that-ended-before-closed-claims}

{verified: EndedRunWithoutClaimSqlTests.ARunWhoseStreamShowsItEnded_WithNoClosedClaim_IsArchivedOncePastItsIdleTime_AndNotBeforeAsync, EndedRunWithoutClaimSqlTests.ARunWithNoEnding_OrOpenedAgainSince_IsOpenAsync, EndedRunWithoutClaimSqlTests.ARunThatEnded_WithAMessageStillWaiting_IsNotEndedEarly_AndIsOnceItLandedAsync, EndedRunWithoutClaimSqlTests.AnOldMisfiledRun_ThatEndedWithNoClaim_IsCorrected_HeldADay_ThenArchivedByItsOwnPolicy_NeverPurgedAsync, EndedRunWithoutClaimSqlTests.HoweverManyRunsAreUnclosed_OneCallReadsNoMoreStreamsThanItsLimitAsync}

This is about the service that runs the saga. A service that only receives a run's stream registers no closed claim prefix
for it, and its policy ends the stream with no claim, as before.

A run stream is ended by its policy once the run's closed claim exists. A run that finished before the framework took closed
claims has none. Its stream answers instead. The run is ended when all of these hold:

- the newest deciding event on the stream ends the run (completed, canceled, abandoned or closed), and nothing opened the run
  again after it (initiated, or an item reset);
- the stream has been quiet for `Whizbang:StreamLifecycle:EndedRunGrace` (default 7 days, above zero);
- no message of the stream waits in the outbox or the inbox;
- the policy's own trigger (`IdleTtl`, `MaxAge`, `TenantByteCap`) picks it, and the usual readiness checks pass.

A run that never ended stays, however old, and is asked about once a day. A stall or an outcome signal alone does not end a
run. A run that the ledger recorded under another event's type is first
[corrected and held for a day](stream-end-of-life#runs-typed-as-something-else), then ended this way. The check is part of the
disposition step's batch, so one cycle still takes at most `SweepBatchSize` streams.

Design choice, with its lock: no closed claim is written for such a run. A closed claim also arms the run's reclaim, by an
event appended to its stream, and refuses new work on the run. Locked by
`EndedRunWithoutClaimSqlTests.ARunWhoseStreamShowsItEnded_WithNoClosedClaim_IsArchivedOncePastItsIdleTime_AndNotBeforeAsync`.

### What the append policy costs {#what-the-append-policy-costs}

{verified: ArchivedStreamEmitCostScenarioTests.EmitChain_With266sProbeAndWith271s_ReportAsync}

Every write path decides on one probe per batch of a partial index holding only the sealed and the archived streams
(`idx_stream_lifecycle_closed`), which replaces the seal's own probe, so the common case (no stream of the batch sealed
or archived) costs what the seal's check cost. Measured on a 500-event outbox batch against a ledger holding 2,000
sealed and 2,000 archived streams, the chain as migration 271 defines it against the chain as 266 defined it,
alternating three rounds, medians:

| Batch | Blocks, 266 | Blocks, 271 | The probe | Execution, 266 | Execution, 271 |
|---|---|---|---|---|---|
| 50 existing streams, 10 events each | 32,211 | 32,237 | 2 blocks | 64.4 ms | 61.8 ms |
| 500 new streams, one event each | 36,578 | 36,306 | 2 blocks | 68.4 ms | 67.3 ms |

The whole-chain differences are within the spread between rounds; the probe is the only added read. A batch that does
hold an archived stream pays for the refusal (a dead letter per refused event, and under AutoRestore one request row
per stream).

## Perspective rows {#perspective-rows}

{verified: ArchivedStreamRowsSqlTests.Drop_RemovesTheRow_ItsParkedCursors_AndAllButTheLatestSnapshot_AndLeavesAnotherModelAloneAsync, ArchivedStreamRowsSqlTests.Archive_MovesTheRowBesideTheEvents_AndARestoreBringsItBackExactlyAsync, DapperArchivedStreamRowsTests.Drop_OnADapperMigratedDatabase_RemovesTheRowAndItsParkedCursorAsync, DapperArchivedStreamRowsTests.Archive_OnADapperMigratedDatabase_MovesTheRow_AndARestoreBringsItBackAsync}

Archiving a stream whole moves its events out of the hot store; its rows in the perspective tables stay where they are
unless the perspective says otherwise (#1739). Each perspective declares what happens to its row of a stream archived
whole:

| Policy | What a whole-stream archive does to the row | What brings it back |
|---|---|---|
| `Keep` (the default) | Nothing: the row stays in its table, readable as it was. | Nothing is needed. |
| `Drop` | Deletes the row with the companions a [row eviction](../perspectives/row-retention#what-an-eviction-removes) removes: every snapshot but the latest, per perspective of the model, and the cursors the archive parked for those perspectives. | When the stream comes back (a restore or a [new generation](#new-generation)), its next event rebuilds the row from the latest snapshot and the history, as for an evicted row. |
| `Archive` | Moves the row, as a whole row, into `wh_event_archive_rows` beside the archived events. Its cursors stay parked and every snapshot stays. | A [restore](#restoring-an-archive) or a new generation puts the row back exactly as it was. |

```csharp{title="Declare what happens to a perspective's rows of archived streams" description="Order summaries leave their table with an archived order stream and come back with it; the audit view keeps its rows; a cache drops them." category="Core Concepts" difficulty="INTERMEDIATE" tags=["archive", "perspectives", "perspective-rows", "attributes"] tests=["PerspectiveRunnerGeneratorArchivedStreamRowsTests.ADeclaredPolicy_IsRegisteredUnderThePerspectivesClrTypeNameAsync", "ArchivedStreamRowsSqlTests.Archive_MovesTheRowBesideTheEvents_AndARestoreBringsItBackExactlyAsync"]}
[ArchivedStreamRows(ArchivedStreamRowPolicy.Archive)]
public sealed class OrderSummaryPerspective : IPerspectiveFor<OrderSummary, OrderPlaced, OrderShipped> {
  // Apply methods...
}

[ArchivedStreamRows(ArchivedStreamRowPolicy.Drop)]
public sealed class OrderLookupCachePerspective : IPerspectiveFor<OrderLookup, OrderPlaced> {
  // Apply methods...
}
```

Configuration overrides the attribute, per perspective, by its CLR type name (the form its cursors are keyed by; a
nested type is written `Outer+Inner`):

```csharp{title="Override a perspective's policy for rows of archived streams" description="appsettings: keep the order summaries in place after all, without a redeploy." category="Configuration" difficulty="BEGINNER" tags=["archive", "perspectives", "perspective-rows", "configuration"] unverified="configuration shape; the binding is verified in ArchivedStreamRowsOptionsBinderTests"}
// appsettings.json
// "Whizbang": {
//   "Perspectives": {
//     "ArchivedStreamRows": { "MyApp.Orders.OrderSummaryPerspective": "Keep" }
//   }
// }
// Environment: Whizbang__Perspectives__ArchivedStreamRows__MyApp.Orders.OrderSummaryPerspective=Keep
```

```mermaid{caption="A whole-stream archive disposes of each perspective table's row by the policy its perspectives declare; a restore or a new generation brings an archived row back." tests=["ArchivedStreamRowsSqlTests.Drop_RemovesTheRow_ItsParkedCursors_AndAllButTheLatestSnapshot_AndLeavesAnotherModelAloneAsync", "ArchivedStreamRowsSqlTests.Archive_MovesTheRowBesideTheEvents_AndARestoreBringsItBackExactlyAsync", "ArchivedStreamRowsSqlTests.Archive_ANewGeneration_BringsTheArchivedRowBackAsync"]}
flowchart TD
  W[Whole-stream archive commits the tombstone] --> P{Policy of the table's perspectives}
  P -- Keep --> K[Row stays in its table]
  P -- Drop --> D[Row deleted; parked cursors and all but the latest snapshot go]
  P -- Archive --> A[Row moved to wh_event_archive_rows]
  D --> B[Stream back: next event rebuilds the row from the latest snapshot]
  A --> R[Restore or new generation: row put back]
```

| Choice | Reason | Verified |
|---|---|---|
| `Keep` is the default, and an archive that names no policy changes no row. | Archiving is about the event store's size; a read model nobody chose to remove must not disappear with it. | {verified: ArchivedStreamRowsSqlTests.Keep_TheRowStaysInItsTable_WithItsCursorsAndSnapshotsParkedAsBeforeAsync, ArchivedStreamRowPoliciesTests.Resolve_APerspectiveThatDeclaresNothing_KeepsItsRowsAsync} |
| Only a whole-stream archive applies the policy; a prefix archive leaves every row where it is. | A stream archived through a prefix is still alive, and its row is its current read model. | {verified: ArchivedStreamRowsSqlTests.APrefixArchive_LeavesTheRowWhereItIs_WhateverThePolicyAsync} |
| `Drop` reuses the row eviction's cleanup (`_wh_evict_perspective_row_companions`) and also deletes the cursors the archive parked for the model's perspectives; the latest snapshot stays. | A dropped row is an evicted row whose stream happens to be archived: without its cursor the stream's return is not read as the continuation of a row that no longer exists, and the latest snapshot (the [final snapshot](stream-end-of-life#the-final-snapshot) when the scheduled disposition archived the stream) is the floor the rebuild restores from. Other models' cursors and snapshots on the stream are untouched. | {verified: ArchivedStreamRowsSqlTests.Drop_RemovesTheRow_ItsParkedCursors_AndAllButTheLatestSnapshot_AndLeavesAnotherModelAloneAsync, ArchivedStreamRowsSqlTests.Drop_ARestore_BringsTheEventsBack_ButNotTheRowAsync, DapperArchivedStreamRowsTests.Drop_OnADapperMigratedDatabase_RemovesTheRowAndItsParkedCursorAsync} |
| A perspective whose policy is `Drop` or `Archive` probes a missing row for history and rebuilds it from the latest snapshot and the events after it, as a perspective with [row retention](../perspectives/row-retention#the-next-event-rebuilds-the-row) does. A perspective whose policy is `Keep` and that declares no retention never probes. | A dropped row is missing when its stream comes back, and an archived row can be missing if its table was replaced meanwhile; folding the next event onto an empty model would build a partial row nothing repairs. The probe costs a query on a missing row, so only a perspective whose rows an archive can remove pays it. | {verified: EvictedRowRebuildTests.DroppedRowsPerspective_ARowDroppedWithItsArchivedStream_IsRebuiltFromHistoryAsync, EvictedRowRebuildTests.ArchivedRowsPerspective_AMissingRow_IsRebuiltFromHistoryAsync, EvictedRowRebuildTests.AConfiguredPolicy_OnAPerspectiveThatDeclaresNone_TurnsTheProbeOn_AndWithoutItTheRowStartsFreshAsync} |
| `Archive` keeps the row as a whole row (`to_jsonb`) in `wh_event_archive_rows`, in the service's database, whichever archive store holds the events; a restore writes it back over the table's current shape (`jsonb_populate_record`). | The cursors a whole-stream archive parks already live there for the same reason: the restore that brings the events back runs in the database, in one transaction, so the row returns with them or not at all. | {verified: ArchivedStreamRowsSqlTests.Archive_MovesTheRowBesideTheEvents_AndARestoreBringsItBackExactlyAsync, DapperArchivedStreamRowsTests.Archive_OnADapperMigratedDatabase_MovesTheRow_AndARestoreBringsItBackAsync} |
| A new generation puts the archived rows back. | The stream continues from where its perspectives stopped, so their rows are live again; the parked cursors stay parked, as for any [new generation](#new-generation). | {verified: ArchivedStreamRowsSqlTests.Archive_ANewGeneration_BringsTheArchivedRowBackAsync} |
| A row already in the table at the restore (one a rebuild that opts in to archived data wrote since) is kept, and the archived copy goes. | The row written since is the newer; the restore treats it as it treats a cursor a perspective made since. | {verified: ArchivedStreamRowsSqlTests.Archive_ARowWrittenSinceTheArchive_IsKeptByTheRestore_AndTheArchivedCopyGoesAsync} |
| An archived row whose table no longer exists by the restore is discarded, and the restore still runs. | A removed model has nowhere to take its row, and that must never keep a stream's events archived. | {verified: ArchivedStreamRowsSqlTests.Archive_ARowWhoseTableIsGoneByTheRestore_IsDiscarded_AndTheRestoreStillRunsAsync} |
| The policy belongs to the model: a table's policy is decided by the perspectives that fold its model and declare one, and when they disagree the least destructive wins (`Keep`, then `Archive`, then `Drop`). A perspective that declares nothing does not vote. | The row is one per model, shared by every perspective that folds it: no perspective loses a row another asked to keep, and a perspective with no opinion must not cancel one that has. | {verified: ArchivedStreamRowsSqlTests.PerspectivesOfOneModelThatDisagree_TheLeastDestructiveWinsAsync} |
| An active [row hold](../perspectives/pre-destruction-holds) keeps the row in its table under `Drop` and `Archive`; a lapsed one does not. | A hold is a recorded decision to keep that row where it is until its time passes. | {verified: ArchivedStreamRowsSqlTests.AnActiveRowHold_KeepsTheRowInItsTable_AndALapsedOneDoesNotAsync} |
| Deleting the archive deletes its archived rows; a purge removes them with the stream's lifecycle row. | An archived row is part of the archive: once the events are gone nothing can bring it back, and a purged stream never existed. | {verified: ArchivedStreamRowsSqlTests.DeletingTheArchive_DeletesTheArchivedRowWithItAsync, ArchivedStreamRowsSqlTests.PurgingTheStream_RemovesTheArchivedRowAsync} |
| The attribute is registered by the perspective-runner generator under the perspective's CLR type name; configuration (`Whizbang:Perspectives:ArchivedStreamRows:<Perspective>`) outranks it, and an explicit `Keep` is a declaration. | No reflection, and the same name form the cursors, snapshots and registry use; configuration changes a policy without a redeploy; an explicit `Keep` must be able to outvote another perspective of the model. | {verified: PerspectiveRunnerGeneratorArchivedStreamRowsTests.ADeclaredPolicy_IsRegisteredUnderThePerspectivesClrTypeNameAsync, PerspectiveRunnerGeneratorArchivedStreamRowsTests.APerspectiveThatDeclaresNothing_RegistersNothing_ButItsProbeStillAsksTheRegistryAsync, ArchivedStreamRowPoliciesTests.ApplyRuntimeConfiguration_AnOverride_OutranksTheDeclaration_AndNullRestoresItAsync, ArchivedStreamRowsConfiguratorTests.StartAsync_AppliesTheConfiguredOverrides_AndStopAsyncDoesNothingAsync} |
| The maintenance worker publishes the effective policies to `wh_settings` (`archived_stream_rows`, one `name=policy` per line) on every tick, before the sweep's idle gate, rewriting the whole value each time. A line that names no policy is ignored. | The archive runs inside the database, where this process's options cannot reach; rewriting the whole value makes a removed policy stop applying, and a hand edit can never fail an archive. Until the first tick of a new deployment an archive reads the policies stored before. | {verified: MaintenanceWorkerArchivedStreamRowsSyncTests.EveryTick_PublishesThePolicies_EvenWhenTheSweepIsDeferredAsync, ArchivedStreamRowPoliciesTests.SettingFor_WritesOneNameAndPolicyPerLine_UnderItsKeyAsync, ArchivedStreamRowsSqlTests.AHandEditedSetting_ThatNamesNoPolicy_KeepsTheRowAsync} |
| A policy value is bound by its name only, ignoring case; a number, an unknown name, a nested section or a perspective name holding `=` or a line break fails the start naming the key. | A misread policy must fail where it is configured, not at the first archive. | {verified: ArchivedStreamRowsOptionsBinderTests.Bind_AValueThatNamesNoPolicy_IsRefusedNamingTheKeyAsync, ArchivedStreamRowsOptionsBinderTests.Bind_ASectionInPlaceOfAValue_IsRefusedNamingTheKeyAsync, ArchivedStreamRowsOptionsBinderTests.Bind_ANameTheStoredSettingCannotCarry_IsRefusedNamingTheKeyAsync} |

### Every life of a stream {#perspective-rows-lives}

{verified: SoftDeleteStoreSqlTests.ArchivingAStream_TakesEveryLife_AndARestoreBringsThemAllBackAsync, ArchivedLivesStreamPathsSqlTests.UnderKeep_AStreamArchivedWhole_LeavesItsArchivedDeletedRecordsWhereTheyAreAsync, ArchivedLivesStreamPathsSqlTests.UnderDrop_AStreamArchivedWhole_DropsItsArchivedDeletedRecords_AndAHeldStreamKeepsThemAsync, ArchivedLivesStreamPathsSqlTests.UnderArchive_AStreamArchivedWhole_TakesItsArchivedDeletedRecords_AndARestoreBringsThemBackArchivedAsync, ArchivedLivesStreamPathsSqlTests.UnderArchive_DeletingTheArchive_DeletesTheArchivedDeletedRecordsItTookAsync, ArchivedLivesStreamPathsSqlTests.UnderArchive_PurgingTheArchivedStream_RemovesTheArchivedDeletedRecordsItTookAsync, DapperArchivedLivesTests.AStreamArchivedWhole_TakesItsArchivedRecords_AndItsRestoreBringsThemBackArchived_NotIntoTheTableAsync}

A perspective that [soft-deletes](../perspectives/perspectives-with-actions#soft-delete) keeps a stream's deleted records
beside its live one. A whole-stream archive under `Archive` takes **every life** of the stream into
`wh_event_archive_rows`: a stream with one record is stored as that record, a stream with several as an array of them,
and a restore puts every one back.

A deleted record can also have left the table on its own before the stream is archived
([`ArchiveSeparately`](../perspectives/perspectives-with-actions#retention-of-deleted-records), migration 1351). Those
records follow the stream's policy too:

| Policy | A whole-stream archive does to the stream's separately archived deleted records |
|---|---|
| `Keep` | Leaves them where they are, in `wh_perspective_archived_lives` |
| `Drop` | Drops them, unless an active row hold keeps the stream |
| `Archive` | Takes them with the stream (`wh_event_archive_rows.archived_lives`); a restore brings them back still archived, not into the table. Deleting the archive or purging the stream removes them |

A [lossy rollback](../../operations/infrastructure/migrations#perspective-record-lives) to a release before lives turns
each archived array of lives back into its live record, the form that release restores.

**Known limits.** A row is written back over its table's current shape: a column added since the archive takes `NULL`,
so a `NOT NULL` column added without a default makes the restore fail, and nothing is lost (the restore rolls back
whole). Under the [Azure Blob store](#the-azure-blob-store) the archived rows stay in the service's database, as the
parked cursors do; only the events move to objects.

## Configuration {#configuration}

{verified: StreamLifecycleOptionsBinderTests.ReadThrough_DefaultsToTrue_AndBindsFalseAsync, StreamLifecycleOptionsBinderTests.AppendToArchived_IsReadPerStreamType_IgnoringCase_AndAnUnlistedTypeRefusesAsync, StreamLifecycleOptionsBinderTests.MaxRestoresForWaitingAppends_DefaultsToThree_AndBindsAWholeNumberOfOneOrMoreAsync}

| Key | Default | Environment variable | Purpose |
|---|---|---|---|
| `Whizbang:Archive:ReadThrough` | `true` | `Whizbang__Archive__ReadThrough` | A read from the start of a stream reads archived events back through its gap. |
| `Whizbang:StreamLifecycle:Types:<StreamType>:AppendToArchived` | `Refuse` | `Whizbang__StreamLifecycle__Types__<StreamType>__AppendToArchived` | `Refuse`, `AutoRestore` or `NewGeneration`. |
| `Whizbang:StreamLifecycle:MaxRestoresForWaitingAppends` | `3` | `Whizbang__StreamLifecycle__MaxRestoresForWaitingAppends` | The most times a stream is restored for the same waiting appends, refused again each time, before its restore request fails and the appends are held for review ([the loop guard](#the-restore-loop-guard)); a whole number of 1 or more. |
| `Whizbang:Perspectives:ArchivedStreamRows:<Perspective>` | the perspective's `[ArchivedStreamRows]`, else `Keep` | `Whizbang__Perspectives__ArchivedStreamRows__<Perspective>` | `Keep`, `Drop` or `Archive`: what a whole-stream archive does to the perspective's rows ([perspective rows](#perspective-rows)). |

| Choice | Reason | Verified |
|---|---|---|
| They are bound by hand and validated when the host starts; a value that is not a boolean, or not a policy name, fails the start naming the key. | A misread setting must fail where it is configured, not at the first archived write. | {verified: StreamLifecycleOptionsBinderTests.ReadThrough_AValueThatIsNotABoolean_IsRefusedNamingTheKeyAsync, StreamLifecycleOptionsBinderTests.Registration_APolicyThatCannotBeRead_FailsTheHostsStartupValidationAsync} |
| `MaxRestoresForWaitingAppends` is a whole number of 1 or more; zero, a negative number or anything else fails the start naming the key. With no lifecycle options registered the restore step uses 3. | A limit of zero would fail every request before its first restore. The step must guard the loop on a host that configures nothing. | {verified: StreamLifecycleOptionsBinderTests.MaxRestoresForWaitingAppends_DefaultsToThree_AndBindsAWholeNumberOfOneOrMoreAsync, StreamLifecycleOptionsBinderTests.MaxRestoresForWaitingAppends_ThatCannotBeUsed_IsRefusedNamingTheKeyAsync, RestoredStreamAwaitingReplaySqlTests.WithNoLifecycleOptionsRegistered_TheLimitIsThreeRestoresAsync} |
| Policy names are matched ignoring case; a number is refused. | A number would bind a policy by its position, which nobody reading the configuration can check. | {verified: StreamLifecycleOptionsBinderTests.AppendToArchived_AnUnknownValueOrANumber_IsRefusedNamingTheKeyAndTheValuesAsync} |

## The Postgres-table store

`PostgresTableArchiveStore` keeps archived events in `wh_event_archive` (migration 085, extended by 262 with the
flags, commit position, origin lane and insert order a restore needs). Both drivers register it with `TryAdd`, so a
store registered first wins; the EF Core driver qualifies the table with the context's schema, the Dapper driver
resolves it through the connection's search path.
{verified: ArchiveStoreSqlTests.PrefixTruncate_ThroughTheDriversRegistration_ArchivesThroughTheStoreAsync, DapperArchiveStoreTests.AddWhizbangPostgres_RegistersTheTableArchiveStore_AndTheTruncateWritesThroughItAsync, ArchiveStoreSqlTests.Store_LogsEachOutcome_AndNamesItsSchemaInTheLocatorAsync}

### The prefix truncate archives through the store

{verified: StreamPrefixTruncatorArchiveStoreTests.ArchivingTruncate_WritesAPrefixBatchThroughTheStore_NotTheCoordinatorAsync}

`IStreamPrefixTruncator.TruncateAsync(streamId, throughVersion, archive: true)` writes a prefix batch through the
registered store. The truncator's destruction hook and destruction-stage receptors run around it as before.

| Choice | Reason | Verified |
|---|---|---|
| A store's `archived` reads as `truncated`, and the PostDestruction hook fires. | Callers of the truncate read one vocabulary: an archive that moved events is a truncate that happened. | {verified: StreamPrefixTruncatorArchiveStoreTests.ArchivingTruncate_WritesAPrefixBatchThroughTheStore_NotTheCoordinatorAsync} |
| A refusal keeps its name, and no PostDestruction hook fires. | Nothing was destroyed, so nothing is announced as destroyed. | {verified: StreamPrefixTruncatorArchiveStoreTests.ArchivingTruncate_TheStoreRefuses_TheRefusalKeepsItsName_AndNoPostHookFiresAsync} |
| A discarding truncate still goes to the coordinator. | It keeps nothing, so it never reaches the archive. | {verified: StreamPrefixTruncatorArchiveStoreTests.DiscardingTruncate_GoesToTheCoordinator_EvenWithAStoreRegisteredAsync} |
| With no store registered, an archiving truncate copies through the coordinator as it did before. | An engine without a store keeps working. | {verified: StreamPrefixTruncatorArchiveStoreTests.ArchivingTruncate_WithNoStoreRegistered_KeepsTheCoordinatorsCopyAsync} |
| On the Dapper driver an archiving truncate works. | The store is shared SQL, so the Dapper driver archives through it; its coordinator also runs the discarding truncate since #2043 (see [every data layer](event-streams#prefix-truncate-on-every-data-layer)). | {verified: DapperArchiveStoreTests.AddWhizbangPostgres_RegistersTheTableArchiveStore_AndTheTruncateWritesThroughItAsync} |

## Object stores and the coordinator {#object-stores-and-the-coordinator}

{verified: ObjectArchiveCoordinatorTests.Write_WholeStream_ThenRead_IsByteIdentical_InChunks_AndTheTombstoneNamesTheProviderAsync, AzureBlobArchiveStoreTests.Write_WholeStream_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync}

An archive that leaves the database has two halves. The **database half** locks the stream, moves its events into
`wh_event_archive`, records one manifest row per object and the location they live in, and commits. The **storage
half** puts, reads, lists and deletes objects. The database driver owns the first; a storage provider owns only the
second.

- `IArchiveObjectStore` (Whizbang.Core) is the storage half: `PutAsync` (create only: it returns `false` and leaves the
  object when the path is taken), `GetAsync`, `DeleteAsync` (an object already gone counts), `ListAsync`, `PrepareAsync`
  (create the container), the `Location` it reaches, and the `Settings` the coordinator writes with (Brotli quality,
  chunk size, the location check, the deletion delay). A storage failure is an `ArchiveObjectStoreException` with the
  provider's own error inside. It knows no database.
- `IArchiveObjectCoordinator` (an `IArchiveStore`) is the database half. For Postgres it is `PostgresObjectArchiveStore`
  in `Whizbang.Data.Postgres`: both drivers register it as the `IArchiveStore` whenever an object store is selected, and
  the table store otherwise. It also carries `RepointLocationAsync`, `DeleteQueuedObjectsAsync` and the orphan sweep.

```mermaid{caption="The coordinator in the Postgres driver writes through an object store; the storage package moves objects only." tests=["ObjectArchiveCoordinatorTests.Registration_TheDriverRegistersTheCoordinator_WhenAnObjectStoreIsSelected_ElseTheTableStoreAsync", "AzureBlobArchiveRegistrationTests.Registration_TheDriverArchivesThroughBlob_WhetherItComesBeforeOrAfterTheDriverAsync"]}
flowchart LR
  A[IArchiveStore callers: prefix truncate, disposition step, read-through] --> C[PostgresObjectArchiveStore<br/>Whizbang.Data.Postgres]
  C -->|lock, stage, manifest, locations, commit| D[(Service database)]
  C -->|put, get, delete, list| O[IArchiveObjectStore]
  O --> B[AzureBlobArchiveObjectStore<br/>Whizbang.Storage.AzureBlob]
  B --> S[(Blob container)]
```

| Choice | Reason | Verified |
|---|---|---|
| The database transaction belongs to the driver; the provider moves objects only. | The Azure Blob package used to run raw Postgres SQL itself, so a storage provider was tied to one database, which contradicts the driver model. Offload providers already had this shape. A future driver brings its own coordinator, and any provider works with it. | {verified: ObjectArchiveCoordinatorTests.Registration_TheDriverRegistersTheCoordinator_WhenAnObjectStoreIsSelected_ElseTheTableStoreAsync, PostgresArchiveStoresTests.Create_WithNoObjectStore_IsTheTableStoreAsync} |
| Crash safety is proven twice: against Azurite and against an in-memory object store. | The guarantees (the put happens before the commit, a retry after a crash leaves no duplicate, an object is never replaced, a stream never spans two locations) are the coordinator's, so they must hold whatever provider moves the bytes. | {verified: ObjectArchiveCoordinatorTests.Write_ThePutFails_TheStreamStaysFullyHot_AndNothingIsListedAsync, ObjectArchiveCoordinatorTests.Write_ACrashAfterThePutBeforeTheCommit_IsRetriedWithoutADuplicateAsync, ObjectArchiveCoordinatorTests.Write_NeverReplacesAnObject_WithDifferentBytesUnderItsName_TheStreamStaysHotAsync, ObjectArchiveCoordinatorTests.Write_OfAStreamWhoseObjectsAreInAnotherLocation_IsRefused_UntilRepointedAsync, AzureBlobArchiveStoreTests.Write_TheUploadFails_TheStreamStaysFullyHot_AndNothingIsListedAsync, AzureBlobArchiveStoreTests.Write_ACrashAfterTheUploadBeforeTheCommit_IsRetriedWithoutADuplicateAsync} |
| Nothing stored changed with the split. | The locator (`azure-blob://{stream}`), object names, manifest and location rows and every SQL function are what the Azure Blob store wrote, so archives already written stay readable and a rolling deploy beside the previous release works. | {verified: AzureBlobArchiveRegistrationTests.Locator_NamesTheStoreAndTheStream_NeverTheContainer_WithBrotliAndFormat1Async, AzureBlobArchiveStoreTests.Write_WholeStream_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync} |
| A storage failure is an `ArchiveObjectStoreException`, never the provider's own type. | The coordinator keeps a failed deletion queued and refuses an unprovable orphan sweep without knowing which SDK failed. | {verified: ArchiveObjectStoreContractTests.StoreException_NamesTheOperationTheObjectAndTheLocation_AndKeepsTheCauseAsync, ObjectArchiveCoordinatorTests.Restore_PutsTheStreamBack_AndDeletesItsObjects_ADeleteThatFails_StaysQueuedAsync} |
| The coordinator refuses settings and locations it cannot run with when it is built. | A quality outside 0 to 11, a chunk below one, a location without an endpoint, or a connection name shaped like a connection string would otherwise fail at the first archive. | {verified: ObjectArchiveCoordinatorTests.Coordinator_RefusesSettingsAndLocationsItCannotRunWithAsync, ArchiveObjectStoreContractTests.Settings_RefuseWhatTheCoordinatorCannotRunWith_AndAcceptTheBoundariesAsync} |

### Registering an object store {#registering-an-object-store}

{verified: ArchiveObjectStoreContractTests.Registration_ExplicitReplaces_TryAddKeepsTheFirst_AndTheStepIsAddedOnceAsync}

A provider selects the archive's object store with an `ArchiveObjectStoreSelection` (the store, or none, and the
reason the startup log writes). `AddWhizbangArchiveObjectStore` replaces any selection made before it;
`TryAddWhizbangArchiveObjectStore`, which a provider activated from its settings uses, only fills a gap, so an
explicit registration wins in either order. Both add the maintenance step that drains the deletion queue
(`ArchiveObjectDeletionStep`, once). The selection is built when the container is built, so a provider can decide from
configuration without a registration call; a selection with no store keeps the driver's table store.

```csharp{
title: "Select a custom archive object store"
description: "Registers a provider's object store; the Postgres driver's coordinator writes through it."
framework: "NET10"
category: "Core Concepts"
difficulty: "ADVANCED"
tags: ["archive", "object-store", "registration", "provider"]
tests: ["ArchiveObjectStoreContractTests.Registration_ExplicitReplaces_TryAddKeepsTheFirst_AndTheStepIsAddedOnceAsync", "ObjectArchiveCoordinatorTests.Registration_TheDriverRegistersTheCoordinator_WhenAnObjectStoreIsSelected_ElseTheTableStoreAsync"]
}
services.AddWhizbangArchiveObjectStore(sp =>
  new ArchiveObjectStoreSelection(sp.GetRequiredService<MyObjectStore>(), "registered in code"));
```

### Archiving needs a coordinator {#archiving-needs-a-coordinator}

{verified: StreamLifecycleOptionsBinderTests.Registration_AnArchivingPolicy_WithNoArchiveStore_OrAnObjectStoreNothingWritesThrough_FailsTheStartAsync}

When a stream lifecycle policy archives (a type with an end-of-life trigger whose action is `Archive`, or a
`CloseBooks` type, whose sealed predecessor is archived), the host's start fails, naming the types and the missing
piece, when:

- no `IArchiveStore` is registered: the driver has no archive coordinator (the SQLite driver has none); or
- an archive object store is configured, and the driver's archive store is not an `IArchiveObjectCoordinator`, so
  archives would never reach it.

| Choice | Reason | Verified |
|---|---|---|
| The check runs at start, not at the first archive. | The first archive runs in a maintenance sweep hours or days later; a deployment that cannot archive should not start. | {verified: StreamLifecycleOptionsBinderTests.Registration_AnArchivingPolicy_WithNoArchiveStore_OrAnObjectStoreNothingWritesThrough_FailsTheStartAsync} |
| A type that purges, compacts, or sets no trigger does not count. | It never archives, so nothing is missing. | {verified: StreamLifecycleOptionsBinderTests.Registration_AnArchivingPolicy_WithNoArchiveStore_OrAnObjectStoreNothingWritesThrough_FailsTheStartAsync} |

## The Azure Blob store {#the-azure-blob-store}

{verified: AzureBlobArchiveStoreTests.Write_WholeStream_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync}

`AzureBlobArchiveObjectStore` (package `Whizbang.Storage.AzureBlob`) is the production object store, written through by
the Postgres driver's [coordinator](#object-stores-and-the-coordinator). Archived events leave the database: each
archive becomes one or more **objects** in an Azure Blob container, Brotli-compressed JSON lines, and the service
database keeps only a small **manifest** row per object (`wh_archive_manifest`, migration 268) and the stream's
tombstone. The guards, the tombstone, the cursor parking, the origin generation and the restore are the table store's
own SQL, run by the coordinator, so both stores behave the same; only where the events rest differs. Where the objects
live is configuration, never a database record: every record is checked against the configured
[archive location](#archive-locations) before the coordinator touches storage.

```mermaid{caption="An Azure Blob archive write: the coordinator moves the events in the database and puts them through the object store inside one transaction; the manifest rows commit with the truncate, so an object is part of an archive only once everything committed." tests=["AzureBlobArchiveStoreTests.Write_WholeStream_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync", "AzureBlobArchiveStoreTests.Write_TheUploadFails_TheStreamStaysFullyHot_AndNothingIsListedAsync", "AzureBlobArchiveStoreTests.Write_ACrashAfterTheUploadBeforeTheCommit_IsRetriedWithoutADuplicateAsync"]}
sequenceDiagram
  participant S as PostgresObjectArchiveStore (coordinator)
  participant D as Service database
  participant B as Blob container (AzureBlobArchiveObjectStore)
  S->>D: BEGIN; wh_archive_stream (guards, copy into wh_event_archive, truncate, tombstone)
  D-->>S: archived (or a refusal: nothing moved, nothing uploaded)
  S->>D: read the staged rows in version order
  loop one object per MaxEventsPerChunk events
    S->>B: PUT {stream}/{first}-{last}-{sha256}.jsonl.br (Brotli, MD5 checked by the service)
  end
  S->>D: INSERT one wh_archive_manifest row per object; DELETE the staged rows
  S->>D: COMMIT
  Note over S,D: any failure before COMMIT rolls back: every event is hot again, and an uploaded object is named by no manifest row
```

### Registering the Azure Blob store {#registering-the-azure-blob-store}

{verified: AzureBlobStorageTurnkeyTests.Turnkey_APackageThatIsReferencedAndConfigured_ArchivesAndOffloadsThroughBlob_WithoutACallAsync, AzureBlobArchiveStoreTests.Registration_TheDriversPrefixTruncate_ArchivesThroughTheBlobStore_ActivatedByConfigurationAloneAsync}

Reference `Whizbang.Storage.AzureBlob` and name an account and the archive's section; `AddWhizbang()` does the rest
([turnkey activation](../storage/azure-blob#turnkey-activation)). The package selects its object store, and the
Postgres driver's coordinator writes through it.

```csharp{
title: "Archive to Azure Blob Storage with no registration call"
description: "A reference to Whizbang.Storage.AzureBlob and two settings move archives to blob; the identity comes from the TokenCredential the host registers."
framework: "NET10"
category: "Core Concepts"
difficulty: "BEGINNER"
tags: ["archive", "azure-blob", "turnkey", "managed-identity"]
nugetPackages: ["SoftwareExtravaganza.Whizbang.Storage.AzureBlob", "Azure.Identity"]
tests: ["AzureBlobStorageConfigurationTests.AFeature_ItsOwnAccount_WinsOverTheShared_AndAServiceUriUsesTheRegisteredCredentialAsync", "AzureBlobArchiveStoreTests.Registration_TheDriversPrefixTruncate_ArchivesThroughTheBlobStore_ActivatedByConfigurationAloneAsync"]
}
// appsettings: "Whizbang": { "Storage": { "AzureBlob": {
//   "ServiceUri": "https://account.blob.core.windows.net",
//   "Archive": { "ContainerName": "whizbang-archive" } } } }
builder.Services.AddSingleton<TokenCredential>(new ManagedIdentityCredential());
builder.Services.AddWhizbang();
```

| Choice | Reason | Verified |
|---|---|---|
| The archive moves to blob when the archive's section is set and an account is named for it; the package's registration is automatic. | A reference plus configuration is the whole setup, and the archive still moves only when its own section asks for it, so a stray account setting for offload never moves archives ([why](../storage/azure-blob#why-a-feature-needs-its-section)). | {verified: AzureBlobStorageConfigurationTests.AConnectionName_WithNoConnectionStringsEntry_NamesNoAccount_AndTheFeatureStaysOff_WithAWarningAsync, AzureBlobStorageTurnkeyTests.Turnkey_APackageThatIsReferencedAndConfigured_ArchivesAndOffloadsThroughBlob_WithoutACallAsync} |
| The object store is selected in either order with the driver, and the driver's archive store is the coordinator over it. | The drivers build their archive store from the selection when the container is built. | {verified: AzureBlobArchiveRegistrationTests.Registration_TheDriverArchivesThroughBlob_WhetherItComesBeforeOrAfterTheDriverAsync} |
| An archive section with no account leaves the table store and warns at start. | A feature without an account cannot run; the warning names the keys to set. | {verified: AzureBlobArchiveRegistrationTests.Registration_WithAnArchiveConfiguredButNoAccount_KeepsTheTableStore_AndSaysWhyAsync} |
| A driver with no archive coordinator fails the start when a policy archives. | See [archiving needs a coordinator](#archiving-needs-a-coordinator). | {verified: StreamLifecycleOptionsBinderTests.Registration_AnArchivingPolicy_WithNoArchiveStore_OrAnObjectStoreNothingWritesThrough_FailsTheStartAsync} |
| `ServiceUri` authenticates with the `Azure.Core.TokenCredential` the host registers; there is no key setting for it, and a `ServiceUri` with no credential registered fails naming the credential. | No secret belongs in configuration or code: the host picks the identity (managed identity, workload identity) and the package takes no dependency on `Azure.Identity`. The store never falls back to anonymous access. | {verified: AzureBlobArchiveRegistrationTests.ServiceUri_AuthenticatesWithTheRegisteredCredential_AndNoSecretInConfigurationAsync, AzureBlobArchiveRegistrationTests.CreateContainerClient_ServiceUriWithNoCredential_IsRefused_NamingWhatIsMissingAsync} |
| `ConnectionString` is the other form, for the Azurite emulator or a key the host keeps in its own secret store; setting both or neither is refused. | Two accounts are ambiguous and none is a misconfiguration; the store never picks one silently. | {verified: AzureBlobArchiveRegistrationTests.CreateContainerClient_ConnectionString_UsesItAndTheContainerAsync, AzureBlobArchiveRegistrationTests.CreateContainerClient_NeitherOrBothEndpoints_IsRefusedAsync} |
| A setting that cannot be read (a quality that is not a number, a `ServiceUri` that is not absolute) fails naming the key; a blank one keeps the default. | A misread value would otherwise fall back to a default nobody chose. | {verified: AzureBlobArchiveRegistrationTests.Configuration_AValueThatCannotBeRead_IsRefused_NamingTheKeyAsync, AzureBlobArchiveRegistrationTests.Configuration_BindsEverySetting_AndKeepsTheDefaultsForWhatIsAbsentAsync} |

The earlier package's call, `AddWhizbangAzureBlobArchive(...)` from `Whizbang.Archive.AzureBlob`, still compiles and
works this release, marked `[Obsolete]`; see [migrating from the earlier packages](../storage/azure-blob#migrating-from-the-earlier-packages).

### Configuration {#azure-blob-configuration}

{verified: AzureBlobArchiveRegistrationTests.Configuration_BindsEverySetting_AndKeepsTheDefaultsForWhatIsAbsentAsync, AzureBlobStorageConfigurationTests.TheNewKeys_NameOneAccount_AndEachFeatureTakesItAsync}

The account is shared with body offload under `Whizbang:Storage:AzureBlob` (`ServiceUri`, `ConnectionString`, or
`ConnectionName` naming a `ConnectionStrings` entry); the archive's own settings sit under
`Whizbang:Storage:AzureBlob:Archive`, and the archive may name its own account there. The full key list is on the
[Azure Blob storage page](../storage/azure-blob#configuration). The earlier section, `Whizbang:Archive:AzureBlob`, is
still read with a startup warning; a key set in both takes the new value.

| Key | Type | Default | Environment variable | Purpose |
|-----|------|---------|----------------------|---------|
| `Whizbang:Storage:AzureBlob:Archive:ServiceUri` | `Uri?` | the shared account | `Whizbang__Storage__AzureBlob__Archive__ServiceUri` | The archive's own Blob service endpoint; authenticates with the registered `TokenCredential` |
| `Whizbang:Storage:AzureBlob:Archive:ConnectionString` | `string?` | the shared account | `Whizbang__Storage__AzureBlob__Archive__ConnectionString` | The archive's own storage connection string (Azurite, or an account key from the host's secret store); set this or `ServiceUri` |
| `Whizbang:Storage:AzureBlob:Archive:ContainerName` | `string` | `whizbang-archive` | `Whizbang__Storage__AzureBlob__Archive__ContainerName` | The container the objects are written to; created on the first write |
| `Whizbang:Storage:AzureBlob:Archive:ConnectionName` | `string` | the shared `ConnectionName`, else `default` | `Whizbang__Storage__AzureBlob__Archive__ConnectionName` | The logical name of the storage connection, recorded in the [archive location](#archive-locations); a name, never a connection string: a value with `;` or `=` is refused |
| `Whizbang:Storage:AzureBlob:Archive:LocationMismatch` | `ArchiveLocationMismatchHandling` | `Error` | `Whizbang__Storage__AzureBlob__Archive__LocationMismatch` | What a record whose location is not the configured one does: `Error` stops the operation, `Warning` or `Info` go ahead in the configured location and log, `Ignore` goes ahead without comparing; in any case ([location mismatch handling](#location-mismatch)) |
| `Whizbang:Storage:AzureBlob:Archive:CompressionLevel` | `int` | `4` | `Whizbang__Storage__AzureBlob__Archive__CompressionLevel` | The Brotli quality, 0 (fastest) to 11 (smallest); a value outside the range fails at start |
| `Whizbang:Storage:AzureBlob:Archive:MaxEventsPerChunk` | `int` | `10000` | `Whizbang__Storage__AzureBlob__Archive__MaxEventsPerChunk` | The most events one object holds; 1 or more |
| `Whizbang:Storage:AzureBlob:Archive:AccessTier` | `AccessTier?` | `null` (the account's default tier) | `Whizbang__Storage__AzureBlob__Archive__AccessTier` | The tier every object is written at: `Hot`, `Cool` or `Cold`, in any case ([access tier](#access-tier)) |
| `Whizbang:Storage:AzureBlob:Archive:DeleteAfter` | `TimeSpan?` | `null` (deletions run at once) | `Whizbang__Storage__AzureBlob__Archive__DeleteAfter` | How long a queued object deletion waits, for storage without soft delete; above zero when set. Also turns on the daily orphan sweep ([a deletion delay](../../operations/deployment/restoring-an-environment-with-an-archive#a-deletion-delay)) |

| Choice | Reason | Verified |
|---|---|---|
| Brotli quality 4 by default. | Measured on 10,000 event rows (13.3 MB of JSON lines): quality 4 wrote 1.90 MB in about 0.25 s; qualities 5 to 9 saved under 1% more for two to seven times the time; 11 saved 15% more but took 38 s per object. An archive is written by a maintenance sweep and read rarely, so the point where more time stops buying bytes is the right default. | {verified: ArchiveChunkTests.Quality_IsPassedToTheEncoder_HigherQualityWritesFewerBytesAsync, AzureBlobArchiveRegistrationTests.Configuration_BindsEverySetting_AndKeepsTheDefaultsForWhatIsAbsentAsync} |
| The quality range is Brotli's own, 0 to 11; 0 and 11 are accepted, -1 and 12 refused. | Anything else is not a Brotli quality. | {verified: AzureBlobArchiveRegistrationTests.Store_RefusesAQualityOrAChunkSizeOutOfRangeAsync, AzureBlobArchiveRegistrationTests.Store_AcceptsTheEdgesOfTheRange_AndHandsThemToTheCoordinatorAsync} |
| At most 10,000 events per object by default; one is the smallest chunk. | Neither a write nor a read holds more than one object's events in memory (about 13 MB of JSON at the measured row size), and a long stream becomes several objects that read in order. | {verified: AzureBlobArchiveStoreTests.Write_WholeStream_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync, AzureBlobArchiveRegistrationTests.Store_AcceptsTheEdgesOfTheRange_AndHandsThemToTheCoordinatorAsync} |
| `ConnectionName` is a logical name, and a value containing `;` or `=` is refused when it is bound and when the store is built, without echoing it. | It is stored in the database as part of the location, which must never hold a secret; a value shaped like a connection string may be one, so it is neither stored nor written to a log. | {verified: AzureBlobArchiveLocationTests.ConnectionName_ThatLooksLikeAConnectionString_IsRefused_WhenBoundAndWhenBuiltAsync, AzureBlobArchiveLocationTests.ConnectionName_Empty_IsRefused_WhenBuiltAsync} |
| `ConnectionName` is compared without surrounding whitespace and without case, and a name that is only whitespace is refused when the store is built. | The location is stored [normalized](#normalized-locations), so `Archive` and ` archive ` name the same connection; a name that normalizes to nothing names none. | {verified: AzureBlobArchiveLocationTests.ConfiguredLocation_IsStoredNormalized_WhateverCaseAndWhitespaceTheConfigurationUsesAsync, AzureBlobArchiveLocationTests.ConnectionName_Whitespace_IsRefused_WhenBuiltAsync} |
| `ConnectionName` defaults to `default`. | A service with one storage connection needs no setting; environments that share a storage account tell their locations apart by giving each its own name or container. | {verified: AzureBlobArchiveLocationTests.ConnectionName_DefaultsToDefault_AndIsBoundFromConfigurationAsync} |
| The container is created on the first write when it does not exist. | A fresh account or emulator starts without it, as the offload provider assumes too; the identity therefore needs the right to create the container (the Storage Blob Data Contributor role has it). | {verified: AzureBlobArchiveStoreTests.Write_WholeStream_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync} |

### Access tier {#access-tier}

{verified: AzureBlobArchiveStoreTests.Write_WithAnAccessTier_StoresEveryObjectAtIt_WithoutOne_TheAccountDefaultAsync}

Archives are written once and rarely read, so a colder tier usually stores them for less. Set `AccessTier` and every
object the store writes is uploaded at that tier; leave it unset and objects take the storage account's default tier.

```csharp{
title: "Write archive objects at the Cool tier"
description: "Every archive object is uploaded at Cool; a restore reads it back like any other object."
framework: "NET10"
category: "Core Concepts"
difficulty: "BEGINNER"
tags: ["archive", "azure-blob", "access-tier", "storage-cost"]
nugetPackages: ["SoftwareExtravaganza.Whizbang.Storage.AzureBlob"]
tests: ["AzureBlobArchiveStoreTests.Write_WithAnAccessTier_StoresEveryObjectAtIt_WithoutOne_TheAccountDefaultAsync", "AzureBlobArchiveRegistrationTests.Configuration_AccessTier_BindsHotCoolOrCold_InAnyCaseAsync"]
}
// appsettings: "Whizbang": { "Storage": { "AzureBlob": { "ServiceUri": "https://account.blob.core.windows.net",
//   "Archive": { "AccessTier": "Cool" } } } }
builder.Services.AddWhizbang();
```

What the tiers cost, so the choice is deliberate:

| Tier | Storage | Reading | Deleting early |
|---|---|---|---|
| Hot | Highest per gigabyte | Lowest per read | No charge |
| Cool | Lower | Higher per read | Charged for the rest of 30 days |
| Cold | Lower still | Higher again | Charged for the rest of 90 days |
| Archive | Lowest | Offline: the object must be rehydrated first, which takes hours | Charged for the rest of 180 days |

A restore and a purge delete objects, and a restore reads them, so a stream restored soon after it was archived pays
the colder tier's read price and its early-deletion charge.

| Choice | Reason | Verified |
|---|---|---|
| Unset by default, so objects take the storage account's default tier. | Behavior is unchanged for a host that does not choose, and an account whose default is already Cool needs no setting. | {verified: AzureBlobArchiveStoreTests.Write_WithAnAccessTier_StoresEveryObjectAtIt_WithoutOne_TheAccountDefaultAsync, AzureBlobArchiveRegistrationTests.Configuration_BindsEverySetting_AndKeepsTheDefaultsForWhatIsAbsentAsync} |
| `Hot`, `Cool` and `Cold` are accepted, in any case, and stored in the SDK's own spelling. | These are the tiers an object can be read from as soon as it is written. | {verified: AzureBlobArchiveRegistrationTests.Configuration_AccessTier_BindsHotCoolOrCold_InAnyCaseAsync, AzureBlobArchiveRegistrationTests.Store_AcceptsHotCoolColdOrTheAccountDefaultAsync} |
| `Archive` is refused, with the reason in the message. | An object in the Archive tier cannot be read until it is rehydrated, which takes hours, so a read-through restore or a rebuild that reads the archive would fail. Move objects to Archive with a storage lifecycle rule only where those reads may wait. | {verified: AzureBlobArchiveRegistrationTests.Configuration_AnAccessTierTheStoreCannotWriteAt_IsRefused_NamingTheKeyAndWhyAsync, AzureBlobArchiveRegistrationTests.Store_RefusesATierItCannotReadBackFromAsync} |
| Any other value (`Premium`, a page-blob tier such as `P10`, a misspelling) is refused naming the key. | A misread tier would otherwise fall back to a default nobody chose. | {verified: AzureBlobArchiveRegistrationTests.Configuration_AnAccessTierTheStoreCannotWriteAt_IsRefused_NamingTheKeyAndWhyAsync} |
| The tier is validated three times: when the setting is bound, when the store is built, and when the host starts. | A tier set in code reaches no binder, so `ValidateOnStart` fails the host as it starts instead of on the first archive write hours later; a store built by hand is held to the same tiers. | {verified: AzureBlobArchiveRegistrationTests.Startup_AnArchiveTierSetInCode_FailsTheHostAtStart_ACoolTierDoesNotAsync, AzureBlobArchiveRegistrationTests.Store_RefusesATierItCannotReadBackFromAsync} |
| The setting is named `AccessTier`, not `DefaultAccessTier` as on the body-offload provider. | Every archive object is written at it; there is no per-object override for it to be the default of. | {verified: AzureBlobArchiveRegistrationTests.Configuration_BindsEverySetting_AndKeepsTheDefaultsForWhatIsAbsentAsync} |

### How a write works {#azure-blob-writes}

{verified: AzureBlobArchiveStoreTests.Write_TheUploadFails_TheStreamStaysFullyHot_AndNothingIsListedAsync, AzureBlobArchiveStoreTests.Write_ACrashAfterTheUploadBeforeTheCommit_IsRetriedWithoutADuplicateAsync}

| Choice | Reason | Verified |
|---|---|---|
| The write is one database transaction: `wh_archive_stream` moves the batch into `wh_event_archive` (every guard and the tombstone included), the objects are uploaded, the manifest rows are written and the staged rows removed, and only then does it commit. | The archive is all or nothing like the table store's: an upload that fails, or a process that dies before the commit, rolls the truncate back, so every event is hot again with every column, no tombstone is left and the generation is unchanged. | {verified: AzureBlobArchiveStoreTests.Write_TheUploadFails_TheStreamStaysFullyHot_AndNothingIsListedAsync} |
| An object becomes part of an archive only through its manifest row, and readers, restores and deletes never list the container. | The manifest commits with the truncate, so an object a failed attempt uploaded is named by nothing and can never be read as archived. | {verified: AzureBlobArchiveStoreTests.Write_ACrashAfterTheUploadBeforeTheCommit_IsRetriedWithoutADuplicateAsync} |
| An object's name carries the SHA-256 of its bytes, and an upload only ever creates: it never overwrites an object of the same name. | The encoding is deterministic, so a retry of the same events writes the same name: the container still holds one object, not two, and the object already there is kept and checked like a read checks it. An object is never updated after it is written, which is what lets a database and its storage be [restored to the same point in time](../../operations/deployment/restoring-an-environment-with-an-archive#never-updated). | {verified: AzureBlobArchiveStoreTests.Write_ACrashAfterTheUploadBeforeTheCommit_IsRetriedWithoutADuplicateAsync, AzureBlobArchiveStoreTests.Write_NeverReplacesAnObject_WithDifferentBytesUnderItsName_TheStreamStaysHotAsync} |
| Each upload sends an MD5 of its bytes, which the service checks before it stores them. | An object is stored exactly as it was sent, or the upload fails and the write rolls back. A single upload is atomic, so a partial object is never visible. | {verified: AzureBlobArchiveStoreTests.Write_WholeStream_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync} |
| The transaction stays open, holding the stream's append lock, while the objects upload. | It is what makes the archive atomic. An append to that one stream waits for the upload; archived streams are cold, so nothing normally waits. Keep a database's `idle_in_transaction_session_timeout`, if set, above the time an upload of one stream can take. | {verified: AzureBlobArchiveStoreTests.Write_TheUploadFails_TheStreamStaysFullyHot_AndNothingIsListedAsync} |
| A refusal (`blocked`, `held`, a prefix the truncate refused, `nothing_to_archive`, `debug_skipped`) uploads nothing and keeps its status. | Nothing moved, so nothing is written. | {verified: AzureBlobArchiveStoreTests.Write_ARefusal_KeepsItsStatus_AndUploadsNothingAsync} |
| A prefix archive adds its own objects; a later prefix adds more. | Each archive is one batch, and the manifest lists every object of the stream in version order. | {verified: AzureBlobArchiveStoreTests.Write_TwoPrefixes_EachAddsItsObjects_AndAReadSpansThemAsync} |
| A write also moves any rows the table store archived for the stream into its objects. | After a service switches stores, its older archives move out of the database the next time each stream is archived, and the stream's archive ends in one place. | {verified: AzureBlobArchiveStoreTests.Read_EventsTheTableStoreArchived_ComeBackInVersionOrderWithTheObjectsAsync} |
| The tombstone records the stream's locator, `azure-blob://{stream}?codec=brotli&format=1`. It is informational only: no operation reads a container or an account from it. | A reader can tell this store's archives from the table store's, as the [locator format](#locator-format) intends. Naming no container means it never goes stale when a location is [repointed](#repointing-an-environment), and it can never redirect an operation. | {verified: AzureBlobArchiveRegistrationTests.Locator_NamesTheStoreAndTheStream_NeverTheContainer_WithBrotliAndFormat1Async} |
| A write records the configured location's id and, for each object, only its path from the stream. | The account and container belong to the location row, so moving an environment is one row's update rather than a rewrite of every record. | {verified: AzureBlobArchiveStoreTests.Write_RecordsTheConfiguredLocation_AndOnlyAPathFromTheStreamOnEachObject_NeverASecretAsync} |
| The first write to a container claims it for the database with a create-only owner marker, `whizbang-archive-owner`, that holds the database's `archive_database_id` and is never updated. A write never depends on the marker; a container another database claimed is logged and the write goes on. | Only the orphan sweep needs to know a container is one database's alone, and it is [refused anywhere else](../../operations/deployment/restoring-an-environment-with-an-archive#one-database-per-container). | {verified: AzureBlobArchiveStoreTests.Write_ClaimsTheContainer_WithAMarkerNamingTheDatabase_AndTheOwnerSweepsAsync, AzureBlobArchiveStoreTests.Sweep_ASecondDatabaseOnTheSameContainer_Refuses_AndBothEnvironmentsObjectsSurviveAsync} |

### Object format {#azure-blob-object-format}

{verified: ArchiveChunkTests.Brotli_RoundTrip_ReturnsEveryLineExactly_NullsAndEscapesIncludedAsync, ArchiveChunkTests.None_RoundTrip_IsPlainJsonLines_OnePerEventAsync}

An object is **format 1**: one JSON object per line, in version order, compressed by the codec its name's extension names, and
named `{stream}/{first version}-{last version}-{sha256}.jsonl.br` (versions zero-padded to ten digits, so a stream's
objects list in version order). Each line holds every column of `wh_event_archive` a restore needs:

```json{
title: "One line of an archive object (format 1)"
description: "Every stored column of one event; the body, metadata and scope are the exact jsonb text the hot store returned."
tags: ["archive", "azure-blob", "object-format", "json-lines"]
tests: ["ArchiveChunkTests.None_RoundTrip_IsPlainJsonLines_OnePerEventAsync"]
}
{"event_id":"0199a1b2-...","stream_id":"0199a1b2-...","version":1,"event_type":"Orders.LineAdded, Orders","event_data":"{\"Lines\": [3, 1, 2]}","metadata":"{\"a\": \"two\"}","scope":"{\"t\": \"tenant-1\"}","aggregate_id":"0199a1b2-...","aggregate_type":"Order","created_at":"2026-01-02T03:04:05+00:00","flags":0,"commit_sequence":101,"origin_service_id":null,"origin_commit_sequence":null,"insert_order":1001}
```

| Choice | Reason | Verified |
|---|---|---|
| The body, metadata and scope are stored as text, not re-serialized JSON. | They are the exact `jsonb` text the hot store returned, so a read compares byte for byte with a hot read, and a restore puts the same `jsonb` back. | {verified: ArchiveChunkTests.Brotli_RoundTrip_ReturnsEveryLineExactly_NullsAndEscapesIncludedAsync, AzureBlobArchiveStoreTests.Write_WholeStream_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync} |
| Every column is written, a missing one as `null`. | A row the earlier archiving truncate copied has no flags or commit position; a reader must see null, not a default, and a restore must leave it for the stamper. | {verified: ArchiveChunkTests.None_RoundTrip_IsPlainJsonLines_OnePerEventAsync} |
| An object's codec is read from the extension of its name (`.jsonl.br` Brotli, `.jsonl` none), and an object is decoded by that codec. | The record holds only a location and a path from the stream, and the name the store wrote already says how it was encoded; the codec can change later without rewriting older objects, and decoding by any other codec is an error, never data. | {verified: ArchiveChunkTests.TryReadCompression_ReadsTheCodecFromTheObjectNamesExtensionAsync, ArchiveChunkTests.Decode_WithTheWrongCodec_FailsRatherThanReturningEventsAsync, AzureBlobArchiveStoreTests.Write_WholeStream_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync} |
| A manifest row whose object name this store did not write is refused, not guessed at. | The manifest is shared database state; a row that is not one of this store's objects is a fault to report. | {verified: ArchiveChunkTests.TryReadCompression_RefusesANameThisStoreDidNotWrite_RatherThanGuessingAsync, AzureBlobArchiveStoreTests.Read_AnObjectNameThisStoreDidNotWrite_IsRefusedAsync} |
| A superseding copy's key, group and inherited place, and the [locator](./body-locator#archive-and-restore) of a copy that gave up its body, are fields of their own (`supersede_key`, `supersede_group`, `supersede_slot_at`, `supersede_slot_type`, `locator_kind`, `locator_target`), each left out when the event has none. | A restore puts a superseding copy back with its key and a marker back as a marker. A line without them encodes to the bytes an earlier release wrote, and a line an earlier release wrote reads with none. | {verified: ArchiveChunkTests.TheLocatorAndTheSupersedingKey_RoundTrip_AndAnOlderLineReadsWithNoneAsync} |
| The JSON is written by a source-generated serializer. | No reflection (AOT), and the same bytes every time. | {verified: ArchiveChunkTests.Encode_IsDeterministic_SoARetryWritesTheSameObjectName_AndOtherEventsAnotherAsync} |

### Integrity {#azure-blob-integrity}

{verified: AzureBlobArchiveStoreTests.Read_ACorruptedObject_IsDetectedByItsHash_AndNothingIsDecodedAsync}

Every object is checked against the byte length and SHA-256 its manifest row recorded **before** a byte of it is
decoded. A mismatch throws `ArchiveObjectCorruptedException`, which names the stream, the object (its path from the
stream inside the configured location) and both hashes.

| Choice | Reason | Verified |
|---|---|---|
| The hash is of the stored (compressed) bytes, and the length is checked too. | A changed byte is caught by the hash, a truncated object by its length, without decompressing anything first. | {verified: AzureBlobArchiveStoreTests.Read_ACorruptedObject_IsDetectedByItsHash_AndNothingIsDecodedAsync} |
| A read stops at the corrupted object and throws; it never skips it. | A replay that silently missed events would build a wrong model. | {verified: AzureBlobArchiveStoreTests.Read_ACorruptedObject_IsDetectedByItsHash_AndNothingIsDecodedAsync} |
| A restore that meets a corrupted object changes nothing: the stream stays archived and the manifest keeps the object. | An operator can repair the object (from storage redundancy or a backup) and restore again. | {verified: AzureBlobArchiveStoreTests.Read_ACorruptedObject_IsDetectedByItsHash_AndNothingIsDecodedAsync} |
| The exception is its own type, not the storage client's `RequestFailedException`. | It is a data fault, not a transient one: a retry policy that retries storage errors must not retry it, because the same read cannot succeed. | {verified: ArchiveObjectCorruptedExceptionTests.TheObjectsConstructor_NamesTheStreamTheObjectAndBothHashesAsync} |

### Reading, restoring and deleting {#azure-blob-reading-restoring-deleting}

{verified: AzureBlobArchiveStoreTests.Restore_PutsTheStreamBackExactly_AndRemovesItsObjectsAsync, AzureBlobArchiveStoreTests.Delete_RemovesTheObjectsAndTheManifest_TheTombstoneStaysAsync}

| Choice | Reason | Verified |
|---|---|---|
| A read downloads only the objects whose range reaches `fromVersion`, one at a time, and filters inside the first. | A read from a late version does not download the whole archive, and memory holds one object. | {verified: AzureBlobArchiveStoreTests.Write_WholeStream_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync} |
| A read returns the objects, then any rows the table store still holds for the stream. | Every archive takes a stream's lowest hot versions and every write of this store moves the table rows into an object, so a table row is either the whole archive (written before the switch) or above every object: this order is version order. Archives written before the switch stay readable, restorable and deletable. | {verified: AzureBlobArchiveStoreTests.Read_EventsTheTableStoreArchived_ComeBackInVersionOrderWithTheObjectsAsync} |
| An object is read, restored and deleted only in the configured location. A record of another location (another container, endpoint or connection name) throws `ArchiveLocationMismatchException` before any request reaches storage. | A record never redirects an operation: before 353 a record naming another container sent the read there, so a database copied to another environment read and deleted the source environment's objects. Changing `ContainerName` now needs the objects copied and the location [repointed](#repointing-an-environment). | {verified: AzureBlobArchiveStoreTests.Read_Restore_Delete_InAnotherContainer_ThrowTheMismatch_AndTouchNoObjectAsync} |
| A restore downloads and checks every object, stages its events back into `wh_event_archive`, removes the manifest rows and runs the table store's restore, all in one transaction under the stream's append lock. | The restore is the table store's own (exact versions and commit positions, digests, epochs, cursors, the tombstone back to `Active`), and it is all or nothing. | {verified: AzureBlobArchiveStoreTests.Restore_PutsTheStreamBackExactly_AndRemovesItsObjectsAsync} |
| A `version_conflict` (or `nothing_archived`) restore keeps the manifest and the objects and leaves nothing staged. | A refused restore must leave the archive exactly as it was. | {verified: AzureBlobArchiveStoreTests.Restore_AVersionConflict_KeepsTheArchiveAndItsObjectsAsync} |
| A restored or deleted archive's objects are queued for deletion in its transaction and deleted right after the commit; one that cannot be deleted is logged and stays queued for the [maintenance step](#purging-a-stream-archived-to-blob), and the call still succeeds. | Deleting objects before the commit could leave a manifest naming objects that are gone; queuing them in the transaction means none is ever left unreachable. | {verified: AzureBlobArchiveStoreTests.Delete_AnObjectThatCannotBeRemoved_IsLogged_AndTheDeleteStillCompletesAsync, AzureBlobArchiveStoreTests.Restore_PutsTheStreamBackExactly_AndRemovesItsObjectsAsync} |
| A delete returns the events its objects held plus any the table store held, and the tombstone stays without a locator. | Same contract as the table store's delete: the versions were seen downstream and are never reused. | {verified: AzureBlobArchiveStoreTests.Delete_RemovesTheObjectsAndTheManifest_TheTombstoneStaysAsync} |

### The manifest {#the-archive-manifest}

{verified: ArchiveStoreSqlTests.Purge_AStreamArchivedOutsideTheDatabase_TakesItsManifestRows_AndLeavesOthersAsync, ArchiveStoreSqlTests.Manifest_ARowForAStreamWithNoLifecycleRow_IsRefusedAsync}

`wh_archive_manifest` (migration 268) holds one row per object: the stream, the first and last version and the event
count, the object's location (`location_id`, a row of `wh_archive_locations`) and its path from the stream
(`relative_path`, `{stream}/{object}`), its byte length and SHA-256, the origin generation of the archive that wrote it
and when. The key is `(stream_id, first_version)`. The `locator` column of rows written before migration 353 is kept
readable but is never used to find an object; new rows write none ([archive locations](#archive-locations)).

| Choice | Reason | Verified |
|---|---|---|
| The table is store-neutral: the location row names the provider. | Another byte-stream store can list its objects the same way. | {verified: AzureBlobArchiveStoreTests.Write_WholeStream_ThenRead_ReturnsTheEventsByteIdenticalInVersionOrderAsync} |
| Each row references its stream's lifecycle row, `ON DELETE CASCADE`; a row for a stream with no lifecycle row is refused. | Every archive writes the lifecycle row first, so an orphan row is a bug. A [stream purge](../../operations/infrastructure/purging-streams) deletes the lifecycle row, which takes the manifest rows with it, so a purged stream can never be restored from an object that outlived it. The purge report does not count the cascaded rows. The key of a lifecycle row never changes, so the append path's updates to it queue no check. | {verified: ArchiveStoreSqlTests.Purge_AStreamArchivedOutsideTheDatabase_TakesItsManifestRows_AndLeavesOthersAsync, ArchiveStoreSqlTests.Manifest_ARowForAStreamWithNoLifecycleRow_IsRefusedAsync, AzureBlobArchiveStoreTests.Purge_QueuesTheObjects_AndTheStepDeletesThemAsync} |
| A purge queues the stream's objects for deletion in its own transaction, and a maintenance step deletes them. | The purge is one SQL transaction and cannot reach blob storage, so it records what to delete and the step does it; see [Purging a stream archived to blob](#purging-a-stream-archived-to-blob). | {verified: AzureBlobArchiveStoreTests.Purge_QueuesTheObjects_AndTheStepDeletesThemAsync} |

### Purging a stream archived to blob {#purging-a-stream-archived-to-blob}

{verified: AzureBlobArchiveStoreTests.Purge_QueuesTheObjects_AndTheStepDeletesThemAsync, ArchiveStoreSqlTests.Purge_QueuesTheObjectsItsManifestRowsNamed_InItsOwnTransactionAsync}

A [stream purge](../../operations/infrastructure/purging-streams) removes every byte of the stream, its archive objects
included. Every object a manifest row stops naming is queued in `wh_archive_object_deletions` (migration 269), and the
`archive-object-deletion` maintenance step that the package registers deletes the queued objects.

The purge also removes, with the manifest rows, the commit positions the archive kept for the stream's events
(`wh_archived_event_positions`), which let the service answer a consumer's
[origin-position request](/v1.0.0/resilience/stream-integrity#events-archived-to-an-object-store-keep-their-position)
for an event it archived to an object store. A restore and an archive delete remove them the same way.

| Choice | Reason | Verified |
|---|---|---|
| The queue is written by a trigger on `wh_archive_manifest`, in the transaction that removes the rows: a purge (by the cascade from the lifecycle row), a restore or a delete. A purge that rolls back queues nothing. | The objects to delete are recorded atomically with the rows that named them, so a committed purge always has them queued and a rolled-back one never does. The trigger covers every way a row can go without redefining `wh_purge_streams`. | {verified: ArchiveStoreSqlTests.Purge_QueuesTheObjectsItsManifestRowsNamed_InItsOwnTransactionAsync} |
| Each queued row keeps the object's location id and its path from the stream; the step drains only the rows of the configured location, and every other row stays queued, untouched. | Deleting is the one operation that cannot be undone: a database copied from another environment queues the source environment's objects, and draining them by what the row says would delete that environment's archive. | {verified: AzureBlobArchiveStoreTests.CopiedDatabase_CannotDeleteTheSourceEnvironmentsObjectsAsync, ArchiveLocationSqlTests.Purge_QueuesEachObjectsLocationAndRelativePathAsync, AzureBlobArchiveStoreTests.Purge_QueuesTheObjects_AndTheStepDeletesThemAsync} |
| The step runs in the maintenance cycle, so under the maintainer duty when role assignment manages it, and deletes at most 100 due objects per cycle. | Deleting is fleet-wide work on shared state, done by one instance; a purge of many streams drains over several cycles instead of holding one cycle for a long run of storage calls. | {verified: AzureBlobArchiveRegistrationTests.Registration_AddsTheObjectDeletionStep_OnlyWithThePackageAsync, AzureBlobArchiveStoreTests.Purge_QueuesTheObjects_AndTheStepDeletesThemAsync} |
| A row is removed only once storage confirms the delete; an object that is already gone (404) counts as deleted. | Nothing is forgotten before it is really gone, and a delete that succeeded on a run whose confirmation was lost is not retried forever. | {verified: AzureBlobArchiveStoreTests.Step_AnObjectAlreadyGone_CountsAsDeletedAsync} |
| A failed delete stays queued: the attempt is counted, the error kept and logged as a warning naming the object, and the next try waits one minute, doubling each failure, at most one hour. | A storage outage is retried without hammering the service, and an object that keeps failing is visible in the log and in `last_error`. An hour caps the wait so a recovered account is cleaned up the same day. | {verified: AzureBlobArchiveStoreTests.Step_AFailingDelete_StaysQueued_AndIsRetriedAfterItsBackoffAsync} |
| An object whose stream's append lock is held (a write is archiving the stream) is left for a later cycle, without counting an attempt. | That write may be uploading an object of the same name: names follow content, so archiving the same events again after a restore writes the same name. | {verified: AzureBlobArchiveStoreTests.Step_AnObjectWhoseStreamIsBeingArchived_IsLeftForALaterRun_WithoutCountingAnAttemptAsync} |
| A write takes the names it uploads back out of the queue, in its transaction and under the stream's lock. | An object that is live again must never be deleted. | {verified: AzureBlobArchiveStoreTests.Restore_ThenArchiveTheSameEventsAgain_KeepsTheLiveObject_OutOfTheQueueAsync} |
| A service with only the Postgres-table store queues nothing and has no such step. | Its archive never leaves the database, so a purge already removed every byte. | {verified: ArchiveStoreSqlTests.Purge_OfATableStoreArchive_QueuesNothingAsync, AzureBlobArchiveRegistrationTests.Registration_AddsTheObjectDeletionStep_OnlyWithThePackageAsync} |

### Archive locations {#archive-locations}

{verified: AzureBlobArchiveStoreTests.Read_Restore_Delete_InAnotherContainer_ThrowTheMismatch_AndTouchNoObjectAsync, AzureBlobArchiveStoreTests.CopiedDatabase_CannotDeleteTheSourceEnvironmentsObjectsAsync, AzureBlobArchiveStoreTests.Write_OfAStreamWhoseObjectsAreElsewhere_ThrowsTheMismatch_AndWritesNothing_UntilRepointedAsync}

Configuration drives every read, restore, delete and write of the Azure Blob store. The database records where each
archive's objects were written, and the store uses that record only to check it against its configuration, never to
decide where to go.

A **location** is one row of `wh_archive_locations` (migration 353): an id, the provider (`azure-blob`), the storage
account endpoint (for example `https://account.blob.core.windows.net`), the logical connection name
(`Whizbang:Storage:AzureBlob:Archive:ConnectionName`, or the shared `Whizbang:Storage:AzureBlob:ConnectionName`) and the container. Each archive record, a manifest row or a queued
deletion, holds its location id plus a relative path that starts at the stream (`{stream}/{object}`). The configured
location is the object store's `Location`: the endpoint of its container client, its connection name and its container
(`IArchiveObjectCoordinator.ConfiguredLocation`), in [normalized form](#normalized-locations).

The database stores this pin; infrastructure controls where the objects actually are, and configuration points the
store there. Before any operation reaches storage, the store compares every record of the stream with the configured
location, and a difference is handled as
[`Whizbang:Storage:AzureBlob:Archive:LocationMismatch`](#location-mismatch) says. Under the default, `Error`, it throws
[`ArchiveLocationMismatchException`](../../operations/diagnostics/error-reference#archive-location-mismatch),
naming the stream, the operation, the record's location and its id, and the configured location, and no object is
read, written or deleted. The tables below describe that default.

```mermaid{caption="A database copied to another environment: its records name the source location, so every read, restore and delete is refused before a request reaches storage, and the deletion queue drains nothing; the source environment's objects stay untouched." tests=["AzureBlobArchiveStoreTests.CopiedDatabase_CannotDeleteTheSourceEnvironmentsObjectsAsync", "AzureBlobArchiveStoreTests.Read_Restore_Delete_InAnotherContainer_ThrowTheMismatch_AndTouchNoObjectAsync"]}
sequenceDiagram
  participant S as Store (configured: container B)
  participant D as Copied database
  participant A as Container A (source environment)
  participant B as Container B
  S->>D: read the stream's manifest rows
  D-->>S: rows at location 1 (container A)
  S->>D: look up the configured location (never created by a read)
  D-->>S: none, or location 2
  Note over S: location 1 is not the configured one
  S--xS: throw ArchiveLocationMismatchException (read, restore or delete)
  Note over S,A: no request reaches container A or container B
  S->>D: drain the deletion queue for the configured location only
  D-->>S: no rows (every queued row names location 1)
  Note over A: the source environment's objects are never deleted
```

| Choice | Reason | Verified |
|---|---|---|
| Configuration decides where every operation goes; a record never redirects one. | Before 353 a manifest row naming another container sent the read there, so a database copied to another environment read, restored and, through retention and purge, deleted the source environment's objects. Configuration is per environment; a database can be copied, restored or failed over without it. | {verified: AzureBlobArchiveStoreTests.Read_Restore_Delete_InAnotherContainer_ThrowTheMismatch_AndTouchNoObjectAsync, AzureBlobArchiveStoreTests.CopiedDatabase_CannotDeleteTheSourceEnvironmentsObjectsAsync} |
| Locations are normalized into their own table, and each record holds an id plus a path from its stream. | Repointing an environment is then one row's update, not a rewrite of every record, and the account and container are stated once where an operator can read them. | {verified: AzureBlobArchiveStoreTests.Write_RecordsTheConfiguredLocation_AndOnlyAPathFromTheStreamOnEachObject_NeverASecretAsync, ArchiveLocationSqlTests.Repoint_UpdatesTheOneRow_OrMergesItIntoTheConfiguredLocationAsync} |
| A location holds logical information only, and a check constraint refuses anything else: an endpoint with a query, fragment, `;` or `@`, a connection name with `;` or `=`, a container with a separator. | The database is copied, backed up and read by more people than the secret store; a key, a signature or a connection string must never reach it, even by mistake. | {verified: ArchiveLocationSqlTests.Locations_RefuseAnythingThatIsNotLogicalInformationAsync, AzureBlobArchiveLocationTests.ConfiguredLocation_FromAnAccountKeyConnectionString_IsTheEndpoint_NeverTheKeyAsync, AzureBlobArchiveLocationTests.ConfiguredLocation_FromASharedAccessSignature_DropsTheSignatureAsync} |
| The endpoint keeps an emulator's account path segment. | The emulator serves every account on one host, so the path is what tells two accounts apart. | {verified: AzureBlobArchiveLocationTests.ConfiguredLocation_ForTheEmulator_KeepsTheAccountInThePathAsync} |
| The same container and connection name at another account endpoint is another location. | Disaster recovery to a second account keeps the names; reading it without an acknowledgement would read whatever that account holds at the path. | {verified: AzureBlobArchiveStoreTests.Read_AtAnotherAccountEndpoint_ThrowsTheMismatch_UntilTheLocationRowIsUpdatedAsync} |
| A record with no location at all is refused like a mismatch. | It cannot be shown to be in the configured location, and guessing is how the wrong objects get deleted. | {verified: AzureBlobArchiveStoreTests.Read_ARecordWithNoLocation_IsRefused_AndTouchesNoObjectAsync} |
| A read, restore or delete only looks the configured location up; only a write creates it. | A database that never knew the configured location (a fresh copy) then has no row that could match, so every record is refused rather than one being created to fit. | {verified: ArchiveLocationSqlTests.LocationId_AdoptsItsContainersLegacyLocation_ThenFindsIt_AndALookupNeverCreatesOneAsync} |
| A write of a stream whose earlier objects are recorded only in locations that are not configured is refused (operation `write`) before anything moves, under the stream's lock, and writes nothing. | A stream's objects are always recorded in the configured locations: a later restore or delete would otherwise find half its objects refused, and repointing one location could not make the stream whole. With [replicas](#archive-replicas), every configured location counts, and an object is in place when any of them holds it. | {verified: AzureBlobArchiveStoreTests.Write_OfAStreamWhoseObjectsAreElsewhere_ThrowsTheMismatch_AndWritesNothing_UntilRepointedAsync} |
| The deletion queue is drained only for the configured location; a row of any other location stays queued, untouched. | Deleting cannot be undone, so it is the operation that most needs the check; a row left queued costs nothing and drains once its location is repointed. | {verified: AzureBlobArchiveStoreTests.CopiedDatabase_CannotDeleteTheSourceEnvironmentsObjectsAsync} |
| The exception names both locations and the record's location id. | The operator's next step is either to repoint that id or to fix the configuration, and the message holds what both need. | {verified: ArchiveLocationMismatchExceptionTests.TheLocationsConstructor_NamesTheStreamTheOperationBothLocationsAndTheRowAsync, ArchiveLocationMismatchExceptionTests.ARecordWithNoLocation_SaysSo_RatherThanNamingOneAsync} |

The [body-offload store](../offloads/providers/azure-blob) records no locations: its claim names a provider and a key,
and the provider always uses its configured container, so a record there already cannot redirect anything.

Whether the database should pin locations at all was settled in
[#2141](https://github.com/whizbang-lib/whizbang/issues/2141): the database stores the normalized pin and records
reference it, infrastructure controls the actual location, and a [setting](#location-mismatch) decides what a mismatch
does.

#### Normalized locations {#normalized-locations}

{verified: ArchiveLocationNormalizationTests.NormalizeEndpoint_DropsWhatOnlyChangesHowTheEndpointIsWrittenAsync, ArchiveLocationNormalizationTests.NormalizeEndpoint_KeepsEveryDifferenceThatIsAnotherPlaceAsync, ArchiveLocationSqlTests.Normalize_InSql_IsTheLibrarysNormalization_ForEveryCaseAsync}

A location is stored and compared in normalized form (`ArchiveLocation.Normalize`, and the same rules in SQL since
migration 553), so a location written another way is the same location and never a mismatch.

| Written | Normalized | Why it is the same place |
|---|---|---|
| ` https://account.blob.core.windows.net ` | `https://account.blob.core.windows.net` | Surrounding spaces, tabs, carriage returns and line feeds are removed from every part. |
| `HTTPS://Account.Blob.Core.Windows.NET` | `https://account.blob.core.windows.net` | Every part is compared in lower case: host names, storage account names and container names are case-insensitive or lower case only, and a connection name is compared without case. |
| `https://account.blob.core.windows.net/` | `https://account.blob.core.windows.net` | Trailing slashes are removed from the endpoint. |
| `https://account.blob.core.windows.net:443` | `https://account.blob.core.windows.net` | The scheme's default port written out is removed: `:443` for https, `:80` for http. |
| `http://127.0.0.1:10000/DevStoreAccount1/` | `http://127.0.0.1:10000/devstoreaccount1` | Case and the trailing slash; the emulator's port and account path stay. |
| ` Archive ` (connection name or container) | `archive` | Whitespace and case. |

Every other difference is another location:

| Written | Compared with `https://account.blob.core.windows.net` |
|---|---|
| `http://account.blob.core.windows.net` | Another scheme. |
| `https://account.blob.core.windows.net:4430` | Another port; only the scheme's default is dropped, and `:443` is not http's default. |
| `https://account-secondary.blob.core.windows.net` | The account's secondary endpoint is another host. |
| `https://other.blob.core.windows.net`, `https://archive.example.com` | Another account, or a custom domain. |
| `https://account.blob.core.windows.net/account2` | Another path. |
| Another connection name or container | Another location, as before. |

| Choice | Reason | Verified |
|---|---|---|
| The same rules run in the library and in SQL, and a test runs both over the same cases. | The store compares location ids the database found from what it was given; a rule that differed between the two would make a location match in one place and not the other. | {verified: ArchiveLocationSqlTests.Normalize_InSql_IsTheLibrarysNormalization_ForEveryCaseAsync} |
| The lookups and the repoint normalize what they are given. | An instance of an older release passes its configuration as written; during a rolling deploy it must find the same row. | {verified: ArchiveLocationSqlTests.LocationId_FindsALocationWrittenAnotherWay_AndRepointStoresItNormalizedAsync} |
| A trigger stores every row of `wh_archive_locations` normalized, whatever writes it. | An operator's own insert or update, the documented [repoint by hand](#repointing-an-environment), is stored as the pin it means. | {verified: ArchiveLocationSqlTests.Locations_AreStoredNormalized_WhateverWritesThemAsync, AzureBlobArchiveStoreTests.Failover_RecordedByHandInAnotherForm_IsTheSameLocation_UnderEveryHandlingAsync} |
| Migration 553 normalizes the rows already stored once, merging rows that turn out to be one location, with their records and queued deletions. | Every record written before the change keeps naming the location it meant; no record's path changes and no object is moved or deleted. A re-run changes nothing. | {verified: ArchiveLocationSqlTests.NormalizeLocations_MergesTheRowsThatAreOneLocation_AndKeepsEveryRecordAsync} |

Lower case is applied to ASCII the same way in both places; storage endpoints and container names are ASCII. A
connection name with non-ASCII letters may compare differently in the library and in the database, so keep connection
names ASCII.

#### Records written before migration 353 {#legacy-archive-locations}

{verified: ArchiveLocationSqlTests.Backfill_SplitsEveryLegacyLocator_IntoALocationPerContainerAndARelativePath_AndRunsOnceAsync, AzureBlobArchiveStoreTests.Read_ALegacyRecord_IsReadByTheStoreConfiguredForItsContainer_AndRefusedByAnyOtherAsync}

Before 353 each record held a full locator, `azure-blob://{container}/{stream}/{object}?codec=brotli&format=1`.
Migration 353 splits each one: the container becomes a location row (one per distinct container, with no endpoint and
no connection name, which the database never knew) and the rest becomes the record's relative path. No object is moved
or deleted.

| Choice | Reason | Verified |
|---|---|---|
| A legacy location is adopted by the first store configured for its container: its endpoint and connection name are filled in from that store's configuration. When both a legacy and a configured location exist for the container, the legacy one is merged into it. | An upgrade needs no operator step, and the database never recorded another endpoint to contradict it. | {verified: ArchiveLocationSqlTests.LocationId_AdoptsItsContainersLegacyLocation_ThenFindsIt_AndALookupNeverCreatesOneAsync, ArchiveLocationSqlTests.LocationId_ALegacyLocationBesideTheConfiguredOne_IsMergedIntoItAsync} |
| The container is still checked: a store configured for any other container refuses the legacy records. | The container is the one fact the legacy locator did record, and it is exactly what a copied database gets wrong. | {verified: AzureBlobArchiveStoreTests.Read_ALegacyRecord_IsReadByTheStoreConfiguredForItsContainer_AndRefusedByAnyOtherAsync} |
| The backfill changes only rows with no location yet, so a re-run changes none. | Migrations must be safe to re-apply. | {verified: ArchiveLocationSqlTests.Backfill_SplitsEveryLegacyLocator_IntoALocationPerContainerAndARelativePath_AndRunsOnceAsync} |
| A manifest row an older instance writes with only a locator is given its container's legacy location and path by a trigger. | During a rolling deploy older instances keep archiving; their records must be checkable like any other. | {verified: ArchiveLocationSqlTests.OlderInstanceWrite_WithOnlyALocator_IsGivenALocationAndPathAsync} |

#### Upgrading during a rolling deploy {#upgrading-to-archive-locations}

While a deploy rolls, older instances keep the old behavior. A read on an older instance of a stream archived by a new
instance, or an older instance's drain of a deletion a new instance queued, finds no locator and fails safe: nothing is
read from or deleted in another container. The operation succeeds once the deploy completes. Rows an older instance
writes are given a location by the trigger above, so they need nothing once the deploy completes.

### Repointing an environment {#repointing-an-environment}

{verified: AzureBlobArchiveStoreTests.RepointLocation_MakesAMismatchedDatabaseConsistent_ForAnotherContainerAsync, AzureBlobArchiveStoreTests.RepointLocation_AfterTheCopyArchivedItsOwnStreams_MergesTheSourceLocationAsync, AzureBlobArchiveStoreTests.Read_AtAnotherAccountEndpoint_ThrowsTheMismatch_UntilTheLocationRowIsUpdatedAsync}

When a database is restored from a backup, failed over for disaster recovery, or copied to another environment, its
records still name the location they were written to. Under the default [`LocationMismatch`](#location-mismatch)
(`Error`) the store refuses them until an operator says where the objects now are; under `Warning` or `Info` it goes
ahead in the configured location and logs each mismatch until the location is repointed, and under `Ignore` it goes
ahead silently, so repointing is what stops the log entries and lets the setting go back to `Error`.

Repointing covers the object store only. The rest of a restored or copied environment (relaying the restored outbox,
consuming from a broker, firing overdue schedules, reaching the outside world) is governed by the
[operating mode](../../operations/operating-mode/operating-mode) and its [environment fence](../../operations/operating-mode/environment-fence),
which detects the same restore from the database's side and isolates the copy until it is
[rebound](../../operations/operating-mode/changing-the-mode#rebind-environment).

The procedure:

1. Make sure the objects are in the configured location. If they are not there yet, copy them first (for example with
   AzCopy), keeping each object's path from the stream unchanged.
2. Update the configuration of the target environment, if it is not already right (`ServiceUri` or `ConnectionString`,
   `ContainerName`, `ConnectionName`).
3. Update the one location row to the configured location. No record is rewritten: every manifest row and queued
   deletion of the location follows the row. The row is stored [normalized](#normalized-locations), so the endpoint,
   connection name and container may be written in any case, with or without a trailing slash or the default port.

```sql{
title: "Repoint an archive location after a database restore or copy"
description: "Find the location the refusal named and update its one row to the configured endpoint, connection name and container; every record of it follows."
tags: ["archive", "azure-blob", "archive-locations", "repoint", "disaster-recovery"]
tests: ["AzureBlobArchiveStoreTests.Read_AtAnotherAccountEndpoint_ThrowsTheMismatch_UntilTheLocationRowIsUpdatedAsync", "ArchiveLocationSqlTests.Repoint_UpdatesTheOneRow_OrMergesItIntoTheConfiguredLocationAsync"]
}
-- The locations this database knows; ArchiveLocationMismatchException.RecordedLocationId names the one to repoint.
SELECT location_id, provider, account_endpoint, connection_name, container FROM wh_archive_locations;

-- Usual case: the configured location has no row of its own yet, so the one row changes.
UPDATE wh_archive_locations
SET account_endpoint = 'https://target.blob.core.windows.net', connection_name = 'default', container = 'whizbang-archive'
WHERE location_id = 1;

-- When the configured location already has a row (the service archived since the move), merge into it instead.
SELECT wh_repoint_archive_location(1, 'azure-blob', 'https://target.blob.core.windows.net', 'default', 'whizbang-archive');
```

Or call the coordinator, which repoints to its own configured location and merges into it when it already exists:

```csharp{
title: "Repoint an archive location from the service"
description: "After the objects are in the configured location, acknowledge it: the location the refusal named now names the configured one."
framework: "NET10"
category: "Core Concepts"
difficulty: "ADVANCED"
tags: ["archive", "azure-blob", "archive-locations", "repoint"]
nugetPackages: ["SoftwareExtravaganza.Whizbang.Storage.AzureBlob"]
tests: ["AzureBlobArchiveStoreTests.RepointLocation_MakesAMismatchedDatabaseConsistent_ForAnotherContainerAsync", "AzureBlobArchiveStoreTests.RepointLocation_AfterTheCopyArchivedItsOwnStreams_MergesTheSourceLocationAsync"]
}
// The driver's archive store is the coordinator whenever an archive object store is configured (#2503).
var store = (IArchiveObjectCoordinator)services.GetRequiredService<IArchiveStore>();
try {
  await foreach (var archived in store.ReadAsync(streamId)) {
    // ...
  }
} catch (ArchiveLocationMismatchException ex) when (ex.RecordedLocationId is { } locationId) {
  // Only once the objects are known to be in the configured location.
  var now = await store.RepointLocationAsync(locationId);
}
```

| Choice | Reason | Verified |
|---|---|---|
| Repointing is an explicit operator step, never automatic. | Whether the objects really are in the configured location is something only the operator knows; doing it automatically would bring back the redirect the check exists to stop. | {verified: AzureBlobArchiveStoreTests.Read_AtAnotherAccountEndpoint_ThrowsTheMismatch_UntilTheLocationRowIsUpdatedAsync} |
| The location row is updated; no record is rewritten and no object is moved or deleted. | One row for any number of records keeps the step small and atomic, and the objects are the operator's to copy. | {verified: ArchiveLocationSqlTests.Repoint_UpdatesTheOneRow_OrMergesItIntoTheConfiguredLocationAsync, AzureBlobArchiveStoreTests.RepointLocation_MakesAMismatchedDatabaseConsistent_ForAnotherContainerAsync} |
| When the configured location already exists, `RepointLocationAsync` merges the old location's records into it and removes the old row. | A service that archived after the move already has a row for its location, and two rows for one location would break the unique key. | {verified: AzureBlobArchiveStoreTests.RepointLocation_AfterTheCopyArchivedItsOwnStreams_MergesTheSourceLocationAsync} |
| `RepointLocationAsync` refuses an id below 1, and one that names no row. | Repointing nothing silently would look like success. | {verified: ObjectArchiveCoordinatorTests.RepointLocation_RefusesAnIdThatCannotNameARow_AndOneNoRowHasAsync, ArchiveLocationSqlTests.Repoint_UpdatesTheOneRow_OrMergesItIntoTheConfiguredLocationAsync} |

### Location mismatch handling {#location-mismatch}

{verified: AzureBlobArchiveStoreTests.Move_ARecordPinnedToTheOldLocation_IsHandledAsConfiguredAsync, AzureBlobArchiveLocationTests.LocationMismatch_DefaultsToError_SoAMismatchStopsTheArchiveAsync, AzureBlobArchiveLocationTests.LocationMismatch_BindsEveryHandling_InAnyCaseAsync}

`Whizbang:Storage:AzureBlob:Archive:LocationMismatch` (`AzureBlobArchiveOptions.LocationMismatch`, an
`ArchiveLocationMismatchHandling`; the earlier `Whizbang:Archive:AzureBlob:LocationMismatch` is still read, and the new key wins) decides what a record whose location is not the configured one does. Whatever the
setting, the store reads, restores, deletes and writes in its configured location only: a record never redirects an
operation. The setting decides only whether a mismatch stops the operation and how it is reported.

| Setting | Read, restore, delete, write | Deletion queue | Reported |
|---|---|---|---|
| `Error` (default) | Refused before any request reaches storage; the archive stops until the location is repointed or the configuration corrected. | Deletes only objects queued in the configured location; other rows stay queued. | [`ArchiveLocationMismatchException`](../../operations/diagnostics/error-reference#archive-location-mismatch) |
| `Warning` | Goes ahead in the configured location. | Deletes every queued object from the configured container. | One warning per operation, and one per drain with the count queued elsewhere. |
| `Info` | Goes ahead in the configured location. | Deletes every queued object from the configured container. | As `Warning`, at information level. |
| `Ignore` | Goes ahead in the configured location; no location is compared. | Deletes every queued object from the configured container. | Nothing. |

The three moves that cause a mismatch, under each setting. In each, infrastructure has put the objects in the
configured place and the records still name the old one:

| Move | What differs | `Error` | `Warning` / `Info` | `Ignore` |
|---|---|---|---|---|
| Restore: the storage restored into another container | Container | Read and write refused, nothing requested from storage | Read and write go ahead in the new container, each logged | Go ahead, no log |
| Failover: the storage failed over to another account | Account endpoint | Refused | Go ahead at the new endpoint, logged | Go ahead, no log |
| Copy: the database copied to another environment | Connection name and container | Refused; the copy's deletion queue deletes nothing | Go ahead in the copy's container, logged; queued deletions run there | Go ahead, no log; queued deletions run there |
| Any move, with the location written another way | Case, whitespace, a trailing slash or a default port only | Not a mismatch: goes ahead, no log | Not a mismatch | Not a mismatch |

An account failover that keeps the account's endpoint (the account's DNS name moves to the secondary region) is not a
mismatch at all: the location is the same.

| Choice | Reason | Verified |
|---|---|---|
| `Error` by default. | The check is what stops a copied or restored database, or a configuration pointed at another account or container, from reading the wrong objects or deleting another environment's; a safety net should not need opting into. | {verified: AzureBlobArchiveLocationTests.LocationMismatch_DefaultsToError_SoAMismatchStopsTheArchiveAsync, AzureBlobArchiveStoreTests.Move_ARecordPinnedToTheOldLocation_IsHandledAsConfiguredAsync} |
| Under every setting the configured location is the only place the store goes. | Infrastructure controls where the objects are; a record pointing elsewhere never brings back the redirect. | {verified: AzureBlobArchiveStoreTests.LocationMismatchAllowed_AMismatchedRecord_IsRead_Restored_AndDeleted_InTheConfiguredLocationOnlyAsync} |
| `Warning` and `Info` log once per operation, naming the stream, the operation, the configured location, how many records name another and the first of them; a record that names no location is reported as such. | One entry per operation says what went ahead and what to repoint, without one per object. | {verified: AzureBlobArchiveStoreTests.Move_ARecordPinnedToTheOldLocation_IsHandledAsConfiguredAsync, AzureBlobArchiveStoreTests.Info_ARecordWithNoLocation_IsReadInTheConfiguredLocation_AndLoggedAsNamingNoneAsync} |
| A record in the configured location is never reported. | A log entry for every normal read would hide the real ones. | {verified: AzureBlobArchiveStoreTests.NoMove_TheConfiguredLocation_IsNeverReportedAsAMismatchAsync} |
| Under `Warning`, `Info` and `Ignore` the deletion queue deletes every queued object from the configured container, and `Warning` and `Info` log how many were queued under another location. | The configured container is where infrastructure put the objects, so that is where the queued objects are; under `Error` only rows of the configured location are deleted, since deleting cannot be undone. | {verified: AzureBlobArchiveStoreTests.Copy_QueuedDeletionsPinnedToTheSource_AreHandledAsConfiguredAsync} |
| Location rows are written whatever the setting. | The setting can go back to `Error` later without a backfill. | {verified: AzureBlobArchiveStoreTests.LocationMismatchAllowed_AMismatchedRecord_IsRead_Restored_AndDeleted_InTheConfiguredLocationOnlyAsync} |
| The value is read in any case and with surrounding whitespace; anything else (`warn`, `Information`, a number, a boolean) is refused naming the key and the values, and an undefined value set in code fails the host at start. | A misread value would otherwise fall back to a handling nobody chose. | {verified: AzureBlobArchiveLocationTests.LocationMismatch_AValueThatIsNotAHandling_IsRefused_NamingTheKeyAndTheValuesAsync, AzureBlobArchiveRegistrationTests.Startup_AnUndefinedLocationMismatchSetInCode_FailsTheHostAtStartAsync, AzureBlobArchiveLocationTests.Store_RefusesAHandlingThatIsNotDefinedAsync} |

What every setting but `Error` gives up: a configuration pointed at the wrong account or container is no longer
refused. Reads may return objects that are not this database's, a restore or a delete may remove the objects at the
same path in the configured container even when they are another environment's, and a write no longer keeps a stream
in one location.

The [orphan sweep](../../operations/deployment/restoring-an-environment-with-an-archive#the-orphan-sweep) does not
follow this setting. It deletes objects no record names, so it still refuses to run in a database that has never
written to the configured location (`unknown_location`): a copy running under `Warning`, `Info` or `Ignore` sweeps only
after its first archive write there, or after the location is repointed.

#### Upgrading from VerifyLocation {#upgrading-from-verify-location}

{verified: AzureBlobArchiveLocationTests.VerifyLocation_IsRefused_NamingTheSettingThatReplacedItAsync}

`Whizbang:Storage:AzureBlob:Archive:VerifyLocation`, the earlier `Whizbang:Archive:AzureBlob:VerifyLocation`, and
`AzureBlobArchiveOptions.VerifyLocation` are removed. A configuration
that still sets the key is refused when the options are bound, with a message naming its replacement, rather than
silently ignored. Remove the key: `VerifyLocation = true` is the default `LocationMismatch = Error`, and
`VerifyLocation = false` is `LocationMismatch = Ignore`.

## Archive replicas {#archive-replicas}

{verified: ObjectArchiveReplicaTests.Write_PutsEveryObjectOnThePrimaryAndEveryRequiredReplica_RecordsEachCopy_AndLeavesOptionalOnesToRepairAsync, ArchiveReplicaContractTests.Replica_IsRequiredByDefault_AndNamesItsStoresLocationAsync}

An archive can be written to several locations as **replicas** of each other (#2870): every archived object is copied
to each one, and reads, restores, deletes and purges work across them. The archive's own store is the **primary**:
reads try it first and it is always required. Each other location is an `ArchiveReplica`, **Required** (the default)
or optional. The live rows went with the archive, so without a replica the archive's single location is the only copy
of that history; storage-level replication (for example geo-redundant storage) covers one provider, checks no content,
and cannot fill a location added later from the archive's own records.

For Azure Blob Storage, list the replicas under
[`Whizbang:Storage:AzureBlob:Archive:Replicas`](../storage/azure-blob#archive-replicas); nothing else is registered:
the selection carries them, both Postgres drivers hand them to the coordinator and register the repair step and the
backfill command. A provider that selects its store in code sets `ArchiveObjectStoreSelection.Replicas`. No replicas is
one location, and behaves exactly as before.

### The records {#replica-records}

{verified: ArchiveReplicaSqlTests.OlderInstanceWrite_AManifestRowWithALocation_RecordsItsHomeCopy_VerifiedAsync, ArchiveReplicaSqlTests.Backfill_RecordsEveryExistingObjectsHomeCopy_FromItsArchiveTime_AndRunsOnceAsync, ArchiveReplicaSqlTests.AnObjectWhoseHomeChanges_MovesItsHomeCopy_AndHasNoneWithoutALocation_QueuingNothingAsync}

Migration 970 records each object's **copy** per location in `wh_archive_object_copies`: the object (its manifest
row), the location, the path, the checksum it was checked against, and when it was copied and last verified. A copy
whose `verified_at` is null failed a check and is re-copied by the repair step. The manifest row's own location is the
object's **home**; a trigger records the home copy of every row written, so an instance of the previous release that
writes manifest rows during a rolling deploy leaves records this release reads. When a row's location changes (a merge,
353's backfill of a record written before locations existed, a repair by hand), its home copy follows it, and a row with
no location has no home copy: the record alone says where the object's home is. Existing manifest rows became their home
location's copies when the migration ran, verified at the time they were archived; no object moved.

Each location row carries its replica state: `backfilling` (still being filled), `backfill_paused`, and when the state
last changed.

### The quorum {#the-quorum}

{verified: ObjectArchiveReplicaTests.Write_ARequiredReplicaDown_KeepsTheStreamLive_AndARetryArchivesItEverywhereAsync, ObjectArchiveReplicaTests.Write_AnOptionalReplicaDown_ArchivesAnyway_AndRepairCatchesItUpOnceItIsBack_VerifyingTheChecksumAsync}

A write puts each object on the primary and on every Required replica that is in sync, create-only and checked, before
it records the manifest and the copies and commits. Only then are the live rows gone. A Required replica that is down
fails the put, the transaction rolls back, and the stream stays live; the next archive pass retries it.

```mermaid{caption="One archive write with a Required replica in sync, a Required replica still backfilling, and an optional replica." tests=["ObjectArchiveReplicaTests.Write_PutsEveryObjectOnThePrimaryAndEveryRequiredReplica_RecordsEachCopy_AndLeavesOptionalOnesToRepairAsync", "ObjectArchiveReplicaTests.Write_ABackfillingRequiredReplicaThatIsDown_DoesNotHoldTheArchiveUp_AndIsFilledLaterAsync"]}
sequenceDiagram
  participant C as Coordinator (one transaction)
  participant P as Primary
  participant R as Required, in sync
  participant B as Required, backfilling
  participant O as Optional
  C->>C: lock the stream, move its events to staging
  C->>P: put each object (must succeed)
  C->>R: put each object (must succeed)
  C->>B: put each object (when it can)
  Note over O: not written: the repair step copies it
  C->>C: record the manifest and each copy, commit
  Note over C: the live rows are gone only now
```

| Location | During a write | Counted toward the quorum |
|---|---|---|
| Primary | Must take every object. | Always. |
| Required, in sync | Must take every object; a failure rolls the archive back. | Yes. |
| Required, backfilling | Takes new objects when it can; a failure is logged and left to the repair step. | No, until it is in sync. |
| Optional | Not written; the repair step copies the objects afterwards. | No. |

### Reading across replicas {#reading-across-replicas}

{verified: ObjectArchiveReplicaTests.Read_AnObjectMissingFromThePrimary_FallsBackToAReplica_CountsIt_AndRepairPutsItBackAsync, ObjectArchiveReplicaTests.Restore_WithACorruptObjectOnThePrimary_RestoresFromAReplica_AndRemovesTheObjectsEverywhereAsync}

A read, a restore and the position read-back try the primary first, then each replica in sync that holds a copy, in
configured order. An object that is missing, or whose length and SHA-256 do not match its manifest row, is not decoded:
the copy is marked (its `verified_at` cleared), the fallback is logged and counted on
`whizbang.archive.replica.read_fallbacks`, and the next location is tried. When every location fails, the last failure
is thrown, as it would be with one location. A replica still backfilling is never read from, and a copy that failed
its check is tried last.

### Repairing replicas {#repairing-replicas}

{verified: ObjectArchiveReplicaTests.Repair_ACorruptCopy_IsReplacedFromAVerifiedOne_AndEveryCopyEndsIdenticalAsync, ObjectArchiveReplicaTests.Write_AnOptionalReplicaDown_ArchivesAnyway_AndRepairCatchesItUpOnceItIsBack_VerifyingTheChecksumAsync}

The `archive-replica-repair` maintenance step runs once per maintenance cycle, under the maintainer duty. For each
configured location that is not paused, it walks the manifest from where its last run stopped and, for every object
the location has no verified copy of, reads a verified copy from another configured location, checks it, puts it, and
records the copy, under the stream's lock and only while the object is still listed. An object already there with
the same bytes is verified, not copied; one with other bytes failed its check and is deleted and put again with the
bytes its name's hash names. An object no configured location holds a verified copy of is logged and tried again on a
later run. A location that is down stops its walk until the next run.

Each run first checks every configured location's owner marker. A location whose container was emptied or replaced
while the database kept its records, as a restore that empties a replica does, has its copies marked unverified, and a
replica goes back to backfilling, so this walk copies every object back. See
[an emptied location is refilled](../../operations/deployment/restoring-an-environment-with-an-archive#an-emptied-location-is-refilled).

### Backfilling a replica added later {#backfilling-a-replica-added-later}

{verified: ObjectArchiveReplicaTests.ReplicaAddedLater_IsBackfilledWithEveryEarlierObject_NotReadOrCountedUntilInSync_ThenIsAsync, ObjectArchiveReplicaTests.Backfill_IsRateLimited_AndResumesAfterARestart_WithNoObjectCopiedTwiceAsync, ArchiveReplicaSqlTests.FinishBackfill_OnlyOnceEveryObjectHasAVerifiedCopy_AndAfterAWriteHoldingTheLocationCommitsAsync}

A replica the database has no records for is registered the first time the service writes, repairs or reports, and is
marked **backfilling** when the archive already holds objects (in sync when it holds none). The repair step then fills
it like any other location, within its budget:
`RepairMaxObjectsPerRun` (default 100) and `RepairMaxBytesPerRun` (default 256 MiB) per run, across every location. Each
copy is recorded as it lands, so a restart resumes with no object copied twice. A backfilling replica is never read from
and never counted toward the quorum; new objects are put on it as soon as it is reachable. Once the walk ends with every
object handled, `wh_finish_archive_replica_backfill` takes the location's row lock, which waits for every write that
holds it, checks that every object has a verified copy there, and marks it **in sync**; the change is logged.

Progress is visible three ways: the repair step's first run in a process logs each location's objects and bytes held
and still to copy; the gauges `whizbang.archive.replica.objects_remaining`, `bytes_remaining`, `objects_done` and
`bytes_done` report the same after every run, tagged `container` and `endpoint`; and
`IArchiveReplicaCoordinator.ReplicaProgressAsync` returns it. To pause or start a backfill on demand, send
`ArchiveReplicaBackfillCommand` (a control-plane system command): `Pause` or `Start`, for every location or the one its
`Container` (and `Endpoint`) names. The paused state is kept in the database, so it holds on every instance and across
restarts. On a start, the instance holding the maintainer duty runs one repair at once; any other instance leaves it to
the holder's next cycle.

```json{
title: "Pause, then start, the backfill of one replica"
description: "A system command, broadcast to every service; a service whose archive has replicas acts on the one it names."
category: "Operations"
difficulty: "INTERMEDIATE"
tags: ["archive", "replicas", "backfill", "system-command"]
tests: ["ObjectArchiveReplicaTests.BackfillCommand_PausesAndStartsTheNamedReplica_AndAStartRepairsAtOnceAsync"]
}
{ "Action": "Pause", "Container": "whizbang-archive-cold-copy", "Endpoint": null }
```

### Deleting and purging across replicas {#deleting-across-replicas}

{verified: ObjectArchiveReplicaTests.DeleteAndPurge_RemoveTheObjectsFromEveryReplica_AndNothingOutsideAConfiguredLocationAsync, ArchiveReplicaSqlTests.RemovingAnObject_QueuesItsDeletionInEveryLocationThatHoldsACopy_InTheSameTransactionAsync, ObjectArchiveReplicaTests.Sweep_RunsForEveryConfiguredLocation_ClaimingEachAsync}

A restore, a delete and a purge remove the manifest rows; the copies go with them, and a trigger queues each copy's
deletion in its own location, in the same transaction. The deletion queue is drained per location, through that
location's store; a row of a location that is not configured stays queued, untouched. The location-mismatch check, the
owner marker and the orphan sweep run for every configured location. Nothing is ever deleted outside a configured
location.

### Why it works this way {#why-replicas-work-this-way}

| Choice | Reason | Verified |
|---|---|---|
| Live rows go only once the primary and every Required replica in sync hold a verified copy. | The archive deletes the only other copy of the history, so a location the service relies on must hold it first; a Required replica that is down keeps the stream live and archiving retries. | {verified: ObjectArchiveReplicaTests.Write_ARequiredReplicaDown_KeepsTheStreamLive_AndARetryArchivesItEverywhereAsync} |
| An optional replica is never written during an archive; the repair step catches it up. | A slow or remote replica must never hold archiving up, and the repair step copies with the checksum checked. | {verified: ObjectArchiveReplicaTests.Write_AnOptionalReplicaDown_ArchivesAnyway_AndRepairCatchesItUpOnceItIsBack_VerifyingTheChecksumAsync} |
| An object already on a Required replica with other bytes refuses the archive. | Create-only writes (#2367) never replace an object during an archive; the stream stays live rather than recording a copy that does not match. | {verified: ObjectArchiveReplicaTests.Write_ACorruptObjectAlreadyOnARequiredReplica_RefusesTheArchive_TheStreamStaysLiveAsync} |
| A backfilling replica takes new objects when it can, is never counted toward the quorum and never read from. | It does not hold every object yet: counting it, or reading from it, would trust a location that is known to be incomplete. Writing new objects to it shortens its backfill. | {verified: ObjectArchiveReplicaTests.Write_ABackfillingRequiredReplicaThatIsDown_DoesNotHoldTheArchiveUp_AndIsFilledLaterAsync, ObjectArchiveReplicaTests.ReplicaAddedLater_IsBackfilledWithEveryEarlierObject_NotReadOrCountedUntilInSync_ThenIsAsync} |
| A backfill is marked in sync under the location's row lock, after every write that holds the row commits. | A write that skipped the replica while it was backfilling could otherwise commit an object it lacks after the check said it held everything. | {verified: ArchiveReplicaSqlTests.FinishBackfill_OnlyOnceEveryObjectHasAVerifiedCopy_AndAfterAWriteHoldingTheLocationCommitsAsync} |
| Reads fall back on a missing or corrupt copy, mark it, and throw only when every location fails. | Redundancy is only worth having when a read survives a lost copy; the mark is how the repair step learns of it. With one location the failure is thrown as before. | {verified: ObjectArchiveReplicaTests.Read_AnObjectMissingFromThePrimary_FallsBackToAReplica_CountsIt_AndRepairPutsItBackAsync, ObjectArchiveReplicaTests.Read_WithEveryCopyBad_ThrowsTheCorruption_AsASingleLocationDoesAsync} |
| A copy that failed its check is deleted and put again: the one case an object name is written twice. | The name carries the content hash, so the bytes put are the ones the name always meant; leaving the bad copy would leave a replica that cannot serve the object. | {verified: ObjectArchiveReplicaTests.Repair_ACorruptCopy_IsReplacedFromAVerifiedOne_AndEveryCopyEndsIdenticalAsync} |
| The repair step is budgeted in objects and bytes per run and records each copy as it lands. | A backfill of a large archive must not compete with live archiving and reads, and a restart must not repeat work. | {verified: ObjectArchiveReplicaTests.Backfill_IsRateLimited_AndResumesAfterARestart_WithNoObjectCopiedTwiceAsync} |
| Each object's home copy is recorded by a trigger, not by the writer. | An instance of the previous release keeps writing manifest rows during a rolling deploy; the trigger records their copies for it. | {verified: ArchiveReplicaSqlTests.OlderInstanceWrite_AManifestRowWithALocation_RecordsItsHomeCopy_VerifiedAsync, ArchiveReplicaSqlTests.OlderInstanceWrite_ALocatorOnlyRow_RecordsItsHomeCopyAtItsContainersLegacyLocationAsync} |
| An object's home copy follows its record's location, and a record with no location has none. | The location check reads the record and the copies together; a copy left behind would make a record repaired by hand, or one with no location, look held where it is not. | {verified: ArchiveReplicaSqlTests.AnObjectWhoseHomeChanges_MovesItsHomeCopy_AndHasNoneWithoutALocation_QueuingNothingAsync, AzureBlobArchiveStoreTests.Read_ARecordWithNoLocation_IsRefused_AndTouchesNoObjectAsync} |
| A copy dropped while its object is still listed is never queued for deletion. | A merge of two locations drops the second copy of an object that is now one location's; deleting it would delete the live one. | {verified: ArchiveReplicaSqlTests.Merge_MovesEveryCopy_KeepsOneOfAnObjectHeldInBoth_QueuesNothing_AndTheSurvivorIsInSyncUnlessBothBackfillAsync} |
| Deletion is queued per copy, drained per location, and never outside a configured location. | A purge must remove every copy, and deleting cannot be undone. | {verified: ObjectArchiveReplicaTests.DeleteAndPurge_RemoveTheObjectsFromEveryReplica_AndNothingOutsideAConfiguredLocationAsync, ArchiveReplicaSqlTests.Purge_QueuesEveryReplicasCopy_ByTheCascadeFromTheLifecycleRowAsync} |
| A location row is repointed to any configured location, primary or replica, and still only that one row changes. | Disaster recovery moves replicas as well as primaries; the rule of #2137 holds for each. | {verified: ObjectArchiveReplicaTests.AStreamRecordedOnlyOutsideTheConfiguredLocations_IsStillRefused_AndARepointToAReplicaMakesItReadableAsync} |
| Only the instance holding the maintainer duty repairs, whether in the maintenance cycle or on a start command. | The repair is fleet-wide work on shared locations, owned by role assignment like every maintenance step, so two instances never copy onto the same location at once. Each copy also takes its stream's own exclusion, which writes, restores and deletes hold, so a copy never races the removal of the same object. | {verified: ObjectArchiveReplicaTests.BackfillCommand_OnAnInstanceWhoseTurnItIsNot_StartsTheReplica_AndLeavesTheRepairToTheMaintainerAsync, ObjectArchiveReplicaTests.Repair_AStreamBusyUnderItsLock_IsLeftForALaterRun_AndAReplaceThatDoesNotTakeIsUnavailableAsync} |
| Pausing is kept in the database, and the command acts on every service whose archive has replicas. | An operator pauses a backfill for the fleet, not for one instance, and the pause must survive a restart. | {verified: ObjectArchiveReplicaTests.Pause_SkipsTheNamedReplica_AndStartResumesItAsync, ObjectArchiveReplicaTests.BackfillCommand_PausesAndStartsTheNamedReplica_AndAStartRepairsAtOnceAsync} |

A copy is trusted until a read or the repair step finds it bad: the repair step re-copies what it finds missing or
failed, and does not re-read every recorded copy on a schedule.

## Related

- [Stream end-of-life](stream-end-of-life): when a stream is sealed, archived, compacted or purged.
- [Event streams](event-streams#truncating-a-stream-prefix): the gated prefix truncate a prefix archive runs.
- [Stream integrity](../../resilience/stream-integrity): the origin generation every archive bumps.
- [Azure Blob offload provider](../offloads/providers/azure-blob): the same storage account conventions for message bodies.
- [Restoring an Environment with an Archive](../../operations/deployment/restoring-an-environment-with-an-archive): point-in-time restore of a database and its archive storage, and the deletion delay

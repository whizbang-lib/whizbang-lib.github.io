---
title: "Runtime Error Reference"
pageType: reference
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
description: >-
  Alphabetical catalog of Whizbang runtime error messages — what triggers each
  one, what the framework does next, and how to fix it. Every entry has a
  stable heading anchor for deep-linking from incident notes and runbooks.
order: 1
tags: 'errors, error-reference, troubleshooting, runtime, logs, dead-letter-queue, transport, perspectives, rebuild, serialization'
codeReferences:
  - src/Whizbang.Core/Messaging/CollectiveStreamRetainedException.cs
  - src/Whizbang.Core/Messaging/EventBodyResolver.cs
  - src/Whizbang.Core/Lifecycle/SupersedeLayouts.cs
  - src/Whizbang.Core/Messaging/IntegrityPairGuard.cs
  - src/Whizbang.Core/Startup/StartupAssessmentSource.cs
  - src/Whizbang.Data.Postgres/StartupVerdictBinding.cs
  - src/Whizbang.Core/ReceptorNotFoundException.cs
  - src/Whizbang.Core/CommandRefusedException.cs
  - src/Whizbang.Sagas/SagaRunClosedException.cs
  - src/Whizbang.Sagas/SagaRunOpenException.cs
  - src/Whizbang.Core/Messaging/StreamSealedException.cs
  - src/Whizbang.Core/Archival/StreamArchivedException.cs
  - src/Whizbang.Core/Archival/ArchiveLocationMismatchException.cs
  - src/Whizbang.Data.Postgres/PostgresObjectArchiveStore.cs
  - src/Whizbang.Core/Dispatcher.cs
  - src/Whizbang.Core/Messaging/LifecycleInvocationHelper.cs
  - src/Whizbang.Core/Workers/TransportPublishStrategy.cs
  - src/Whizbang.Core/Workers/PerspectiveWorker.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRebuilder.cs
  - src/Whizbang.Core/Perspectives/IPerspectiveTableSwapper.cs
  - src/Whizbang.Core/Security/Exceptions/SecurityContextRequiredException.cs
  - src/Whizbang.Core/Workers/InboxDispatchWorker.cs
  - src/Whizbang.Core/Transports/JsonMessageSerializer.cs
  - src/Whizbang.Transports.AzureServiceBus/AzureServiceBusTransport.cs
  - src/Whizbang.Data.Postgres/RebuildPerspectiveCommandReceptor.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobMessageBodyStore.cs
  - src/Whizbang.Data.Postgres/SchemaBootstrapException.cs
  - src/Whizbang.Data.Postgres/SchemaBootstrapPhase.cs
  - src/Whizbang.Core/Messaging/StreamIntegrityOptionsValidator.cs
  - src/Whizbang.Core/Messaging/IntegrityHealthLogOptions.cs
  - src/Whizbang.Core/Messaging/LegacyCompositeChildren.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/PerspectiveLivesAgreement.cs
  - src/Whizbang.Core/Workers/OperationalRetentionOptions.cs
  - src/Whizbang.Core/Workers/DamagedIndexRepairStep.cs
  - src/Whizbang.Core/Workers/MaintenanceWorkerOptionsValidator.cs
  - src/Whizbang.Transports.AzureServiceBus/ReceiveLivenessWatchdog.cs
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/EventBodyResolverTests.cs
  - tests/Whizbang.Core.Tests/Configuration/ProcessWideOptionsBindingTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/DamagedIndexRepairStepTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/PgSqueezeTableRewriterTests.cs
  - tests/Whizbang.Transports.AzureServiceBus.Component.Tests/ReceiveLivenessWatchdogTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Perspectives/PerspectiveLivesAgreementTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LegacyCompositeChildOptionsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityHealthLogOptionsTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CollectiveStreamRetainedExceptionTests.cs
  - tests/Whizbang.Core.Component.Tests/Dispatcher/RemoteSendSecurityComponentTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/InboxDispatchWorkerSecurityContextRequiredTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderBlueGreenTests.FailedStreams.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveTableSwapperDefaultsTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRebuilderTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/LifecycleStageFailureIsolationTests.cs
  - tests/Whizbang.Core.Component.Tests/Dispatcher/DispatcherTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/CommandRefusalTests.cs
  - tests/Whizbang.Sagas.Tests/SagaRefusalTests.cs
  - tests/Whizbang.Sagas.Tests/SagaStartOverTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StreamSealingSqlTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ArchiveLocationMismatchExceptionTests.cs
  - tests/Whizbang.Archive.AzureBlob.Integration.Tests/AzureBlobArchiveStoreTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobMessageBodyStoreValidationTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/SchemaBootstrapPhaseTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Schema/SchemaBootstrapRetryTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/IntegrityCheckOptionsTests.cs
  - tests/Whizbang.Core.Unit.Workers.Tests/Workers/OperationalRetentionOptionsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/RestoredStreamAwaitingReplaySqlTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/StreamLifecycleOptionsBinderTests.cs
---

# Runtime Error Reference

This page catalogs the **runtime** error messages Whizbang emits — in exceptions, log entries, and publish-result records — with the trigger condition, what the framework does next, and the remedy. Every error has its own heading, so you can deep-link directly to an entry (each heading gets a stable anchor with a copy-link icon).

Looking for **build-time** errors instead? Compile-time diagnostics (`WHIZ###`) have their own pages in this section — see [Build-time diagnostics](#build-time-diagnostics-whiz) at the bottom. For guided debugging workflows, see the [Troubleshooting Guide](../deployment/troubleshooting.md).

---

## Transport & Publishing

### exceeds maximum batch message size

```text
Message {MessageId} exceeds maximum batch message size
```

**Source**: `AzureServiceBusTransport.PublishBatchAsync`

**Trigger**: While filling a `ServiceBusMessageBatch`, a message failed `TryAddMessage` on a full batch, the batch was flushed, and the message failed again on a **fresh empty batch**. That means the single serialized message *by itself* exceeds the Azure Service Bus per-message size limit — 256 KB on Standard tier, 1 MB by default on Premium (raisable per entity via `MaxMessageSizeInKilobytes`). The limit includes system properties and Whizbang's envelope wrapper, so the effective payload budget is smaller than the raw tier number.

**What happens next**: The item is recorded as a failed `BulkPublishItemResult`; the outbox routes it to the failure channel and retries it on subsequent drain passes. On versions with dead-lettering (`MaxOutboxAttempts` configured, v0.645+), it is promoted to `wh_dead_letters` once the attempt cap is reached. On earlier versions it retries indefinitely — a poison outbox row.

**Fix**:
- Shrink the event payload — don't embed large blobs or documents in events. Use the claim-check pattern via body offload (see below).
- Or move to a Premium namespace and raise the entity's max message size.

```csharp{
title: "Enable body offload so oversized payloads claim-check to blob storage"
description: "Registers the Azure Blob body-offload provider and selects it as the active provider, so envelopes above the transport ceiling are stored in blob storage and replaced with a claim reference."
framework: "NET10"
category: "Offloads"
difficulty: "INTERMEDIATE"
tags: ["body-offload", "claim-check", "azure-blob", "message-size"]
unverified: "illustrative DI registration — not exercised by a mapped test"
}
// With Whizbang.Storage.AzureBlob referenced, configuration alone does this (#2502):
// Whizbang:Storage:AzureBlob:ConnectionString (or :ServiceUri) and Whizbang:Storage:AzureBlob:Offloads:ContainerName.
services.AddWhizbangAzureBlobStorage(storage => {
  storage.ConnectionString = builder.Configuration.GetConnectionString("Storage");
  storage.Offloads = new AzureBlobOffloadOptions { ProviderName = "azure-blob" };
});
```

### Serialized envelope is N bytes; transport ceiling is M bytes

```text
Serialized envelope is {N} bytes; transport ceiling is {M} bytes. Register a
body-offload provider (services.AddWhizbangBodyOffload() + AddWhizbang*Offload(name)
+ Configure<MessageBodyOffloadOptions>(opts => opts.ProviderName = name)), raise
the transport tier, or trim the payload.
```

**Source**: `TransportPublishStrategy`

**Trigger**: Whizbang's own pre-flight size gate — the serialized envelope exceeds the configured transport ceiling *before* the message is handed to the broker. This is the framework-level guard that fires ahead of the broker's own rejection.

**What happens next**: The message is marked failed and routed to the failure channel (same retry/DLQ semantics as above).

**Fix**: Exactly as the message says — register a body-offload provider, raise the transport tier, or trim the payload. The offload registration snippet above applies here too.

### Broker throttle on publish

```text
Broker throttle on publish ({Transport}) — message {MessageId} attempt
{Attempt}/{MaxAttempts}; sleeping {DelayMs}ms before retry
```

**Source**: `TransportPublishStrategy` (also emitted in a batch variant)

**Trigger**: The broker reported throttling (rate/quota exceeded). This is a **warning**, not a failure — Whizbang retries automatically with backoff.

**What happens next**: Retries up to the attempt budget. If it recovers, no action needed.

**Fix if frequent**: Reduce publish concurrency, spread bursts, or raise the broker tier/quota.

### Broker throttle budget exhausted

```text
Broker throttle budget exhausted ({Transport}) after {Attempts} attempts for
message {MessageId} — returning Throttled to failure channel
```

**Source**: `TransportPublishStrategy`

**Trigger**: Every retry in the throttle budget was itself throttled.

**What happens next**: The message returns to the failure channel with reason `Throttled` and will be retried on a later drain pass — it is not lost.

**Fix**: This signals sustained broker saturation, not a transient blip. Check broker metrics; raise the tier, lower `PublishMaxConcurrency`, or reduce throughput.

---

## Event Store

### Stream was sealed and refuses appends

```text
Stream {streamId} was sealed at {sealedAt} and refuses appends. Reason: {reason}
```

**Source**: `StreamSealedException` (thrown by `IEventStore.AppendAsync` and by an awaited outbox flush on both Postgres drivers, from SQLSTATE `WHS01`); the same text is the error of a `StreamSealed` (25) dead letter.

**Trigger**: An event was appended to a stream that was sealed, either finalized with `IStreamFinalizer.FinalizeAsync` or ended by a `[TerminalEvent]`. A direct append, or an outbox write its caller awaits (the immediate and scoped strategies), throws and stores nothing; an event written by a background flush or received through the inbox is dead-lettered, and the rest of its batch is stored.

**Fix**: A sealed stream has ended; append to a new stream. If the seal was a mistake, the dead letter keeps the whole message for an operator to decide. See [Stream End of Life](../../fundamentals/events/stream-end-of-life.md#a-sealed-stream-refuses-appends).

### Stream is archived and refuses appends

```text
Stream {streamId} is archived through version {lastVersion} and refuses appends (AppendToArchived Refuse).
Stream {streamId} is archived through version {lastVersion}; the append waits for its restore (AppendToArchived AutoRestore).
```

**Source**: `StreamArchivedException` (thrown by `IEventStore.AppendAsync` and by an awaited outbox flush on both Postgres drivers, from SQLSTATE `WHA01` under `Refuse` or `WHA02` under `AutoRestore`; `Policy` says which); the same text is the error of a `StreamArchived` (26) or `AwaitingRestore` (27) dead letter.

**Trigger**: An event was appended to a stream archived whole. Under `Refuse` (the default) a direct append or an awaited outbox write throws and stores nothing, and a background write is dead-lettered alone. Under `AutoRestore` the framework restores the stream and retries an awaited write once, so the exception reaches a caller only when that restore did not put the stream back; a background write is dead-lettered awaiting the restore it queues.

**Fix**: Restore the stream (`IArchiveStore.RestoreAsync`) and recover the dead letters, or declare `AppendToArchived: AutoRestore` for the stream's type. See [Archive Store](../../fundamentals/events/archive-store.md#appending-to-an-archived-stream).

### Restore request held for review: restored its limit of times for the same waiting appends {#restore-loop-held-for-review}

{verified: RestoredStreamAwaitingReplaySqlTests.AStreamRestoredItsLimitOfTimesForTheSameWaitingAppend_IsHeldForReview_NotRestoredAgainAsync, RestoredStreamAwaitingReplaySqlTests.WithNoLifecycleOptionsRegistered_TheLimitIsThreeRestoresAsync}

```text
Held for review: the stream was restored {restores} times for the same waiting appends, and each time they were refused again before they landed (AppendToArchived AutoRestore). Find why the stream is archived again before its waiting appends replay, then restore it and retry them.
Restore request for archived stream {StreamId} held for review: it was restored {Restores} times for the same waiting appends, and each time they were refused again before they landed (AppendToArchived AutoRestore). Find why the stream is archived again before its waiting appends replay, then restore it and retry them
```

**Source**: The archive restore step (`ArchiveRestoreRequestStep`, through `wh_hold_looping_restore_requests`, migration 900). The first form is written to the restore request's `error` (`wh_archive_restore_requests`) and appended to the `operator_notes` of each held `AwaitingRestore` (27) dead letter of the stream; the second is the step's Warning log.

**Trigger**: A stream of a type whose `AppendToArchived` policy is `AutoRestore` was restored `Whizbang:StreamLifecycle:MaxRestoresForWaitingAppends` times (3 by default) for the same waiting appends, and each time they were refused again because the stream was archived before they replayed (the dead letter's `failure_count` minus one reached the limit).

**What happens next**: The restore request is `Failed` instead of restored again, and its waiting dead letters are released from the request's hold and held for review. Nothing is restored, and no other stream's restore is held back.

**Fix**: Find what archives the stream before its waiting appends replay and stop it: the framework's own end-of-life paths wait for the replay ([a restored stream waits for its replay](../../fundamentals/events/archive-store.md#a-restored-stream-waits-for-its-replay)), so look for an archive outside them. Then restore the stream (any restore completes the request) and retry the held dead letters ([recovery](../dead-letter-queue/recovery.md#awaiting-restore-updates-in-place)). Raise the limit only if a stream legitimately needs more restores. See [the restore loop guard](../../fundamentals/events/archive-store.md#the-restore-loop-guard).

### The archive of a stream was refused: its location is not the configured one {#archive-location-mismatch}

{verified: ArchiveLocationMismatchExceptionTests.TheLocationsConstructor_NamesTheStreamTheOperationBothLocationsAndTheRowAsync, ArchiveLocationMismatchExceptionTests.ARecordWithNoLocation_SaysSo_RatherThanNamingOneAsync, AzureBlobArchiveStoreTests.Read_Restore_Delete_InAnotherContainer_ThrowTheMismatch_AndTouchNoObjectAsync}

```text
The {operation} of the archive of stream {streamId} was refused: its objects are recorded at location {locationId} ({recorded}), and this service is configured for {configured}. Nothing was read, restored, written or deleted. If the objects are expected in the configured location (the database was copied or restored, or the storage moved), repoint the record's location row in wh_archive_locations (or call the store's repoint operation); otherwise correct the configuration.
The {operation} of the archive of stream {streamId} was refused: an archive record of it records no location, and this service is configured for {configured}. ...
```

Each location reads `{provider}, endpoint {endpoint}, connection '{name}', container '{container}'`; a location written before migration 353 shows its endpoint and connection as `(not recorded)`.

**Source**: `ArchiveLocationMismatchException` (namespace `Whizbang.Core.Archival`), thrown by the archive coordinator (`PostgresObjectArchiveStore`) from `ReadAsync`, `RestoreAsync`, `DeleteAsync` and `WriteAsync`. Its properties carry `StreamId`, `Operation`, `RecordedLocationId`, `Recorded` and `Configured`.

**Trigger**: Under the default `Whizbang:Storage:AzureBlob:Archive:LocationMismatch = Error`, a record of the stream names an [archive location](../../fundamentals/events/archive-store.md#archive-locations) other than the one the store is configured for (another account endpoint, logical connection name or container), or no location at all. The usual cause is a database that moved without its configuration: a copy to another environment, a restore from a backup, or disaster recovery to another storage account; or a configuration pointed at another account or container. `Operation` is `read`, `restore`, `delete` or `write`; a `write` is refused when the stream's earlier objects are recorded elsewhere, so a stream never spans two locations.

**What happens next**: Nothing. The store throws before any request reaches storage: no object is read, written or deleted, the manifest is unchanged and the stream stays as it was. The deletion queue likewise leaves rows of other locations queued, untouched.

**Fix**:
- If the objects are (or should be) in the configured location, copy them there first if needed, then repoint the location: update its row in `wh_archive_locations`, or call `RepointLocationAsync(ex.RecordedLocationId)` on the coordinator (`IArchiveStore` resolved as `IArchiveObjectCoordinator`). See [Repointing an environment](../../fundamentals/events/archive-store.md#repointing-an-environment).
- If the configuration is wrong, correct `Whizbang:Storage:AzureBlob` (`ServiceUri` or `ConnectionString`, `ConnectionName`) or its `Archive` section (`ContainerName`, `ConnectionName`); the earlier `Whizbang:Archive:AzureBlob` is still read, and the new keys win.
- Or, where infrastructure alone decides where the objects are, set `Whizbang:Storage:AzureBlob:Archive:LocationMismatch` to `Warning` or `Info` (go ahead in the configured location and log the mismatch) or `Ignore`, accepting what that gives up. See [Location mismatch handling](../../fundamentals/events/archive-store.md#location-mismatch).

A location written only in another case, with surrounding whitespace, a trailing slash or the scheme's default port is the same location and is never refused ([normalized locations](../../fundamentals/events/archive-store.md#normalized-locations)).

### Events the owner disowned went to their first hop {#disowned-events-returned-to-their-first-hop}

{verified: WriterAnsweredOriginSqlTests.TheAnswerReceptor_ReturnsWhatTheOriginDisowned_ToItsAnswererAsync, WriterAnsweredOriginSqlTests.ReturnDisowned_MovesWhatTheOwnerDisowned_ToItsAnswerer_AndNothingElseAsync}

```text
{Count} event(s) '{OriginServiceName}' ({OriginServiceId}) answered unknown went to the known origin their first hop names, the service that wrote or answered them, which is asked for their position next (#2867)
```

**Source**: The origin-position answer receptor (`OriginPositionReceptors`), log event 7, a Warning.

**Trigger**: The owner of the events' namespace answered *unknown* for received events recorded under it whose first hop names another known service: the service that answered an older redelivery bundle they came in. Only that service can have written them, so they move to it ([the first hop names the origin](../../resilience/stream-integrity#the-first-hop-names-the-origin)).

**What happens next**: The position fill asks the named service for their positions on its next cycle, and their windows decide once it answers.

**Fix**: Nothing. The line records a correction the framework made; it stops once the history an earlier release moved to the owner has gone back to its writers.

### This service's own events refused {#returned-own-events-refused}

{verified: InboxDispatchWorkerCompositeCommitTests.Redelivery_FromAConsumer_RefusesThisServicesOwnEvents_AChildUnderTheConsumersIdAndAPlainEventUnderItsOwnAsync, TransportConsumerWorkerStoresBeforeSkippingTests.AnOwnEventAttributedToAnotherService_IsStoredSettled_AsReturned_AndLoggedNamingTheSenderAsync}

```text
Composite {CompositeMessageId} carried {Count} event(s) of this service's own types attributed to origin {Origin}, which only received them (first {EventId}, {EventType}); they were refused and not stored: this service's own events are never stored as another service's (#3246)
Received message {MessageId} ({MessageType}) is this service's own event attributed to origin {Origin}, sent by {SenderService}, which only received it; it was refused and stored settled, never handled or copied into the event store: this service's own events are never stored as another service's (#3246)
```

**Source**: The first form is the inbox dispatch worker (`InboxDispatchWorker`, log event 91) expanding a composite or a redelivery bundle; the second is the transport consumer (`TransportConsumerWorker`) receiving a single event. Both are Warnings.

**Trigger**: An event of a type in this service's owned domains arrived attributed to another service: that service received the event from this one and sent it back, in a repair answer or a re-publish, naming itself as its origin ([an event this service wrote comes back](../../resilience/stream-integrity#an-event-this-service-wrote-comes-back)).

**What happens next**: Nothing is stored for a composite's refused children; a single event is stored settled with the reason `returned_own_event` and never handled. This service's own lane is unchanged.

**Fix**: Find why the named service sends this service's events back: a release of it that answers repairs with events it only received (before #2032), or a receptor that re-publishes received events. Copies stored before this release are cleared with `IReturnedOwnEventCleanup`.

### Derived id is already stored for another emission {#derived-id-collision}

{verified: DerivedIdCollisionSqlTests.Outbox_AnAwaitedCollision_RaisesNamingBothEmissions_AndStoresNothingOfTheWriteAsync, DerivedIdCollisionSqlTests.Outbox_ACollisionNobodyAwaits_IsDeadLettered_AndTheRestOfTheWriteIsStoredAsync, DerivedIdCollisionRefusalTests.RunAsync_TheStoreRefusesACollision_ThrowsWithTheIdBothTypesAndBothFingerprintsAsync, DapperDerivedIdCollisionTests.StoreOutboxMessagesAsync_AnAwaitedCollision_ThrowsNamingBothEmissionsAsync}

```text
Derived id {id} is already stored for another emission: stored {type} (derivation {fingerprint}), refused {type} (derivation {fingerprint}).
A derived-id collision was refused at {Store}, not deduplicated: {Refusal}
```

**Source**: The stores (`store_outbox_messages`, `store_inbox_messages` and the two emit chains, migrations 927 and 928), with SQLSTATE `WHD01`. Both drivers surface an awaited refusal as `DerivedIdCollisionException` (namespace `Whizbang.Core.Messaging`), whose properties carry `MessageId`, `StoredMessageType`, `RefusedMessageType`, `StoredFingerprint` and `RefusedFingerprint`. The second form is the driver's Warning log, written for every refusal, awaited or not.

**Trigger**: A write named a derived message id the store already holds, and the two copies carry different [derivation fingerprints](../../fundamentals/dispatcher/message-cascade#a-collision-is-refused): two different emissions derived the same id. A retry of the same emission (the same fingerprint) and a copy without a fingerprint are never refused.

**What happens next**: A caller that awaits the write receives the exception, and nothing of that write is stored. A write nobody awaits (a background flush, a delivery to the inbox, the inbox's copy into the event store) dead-letters the refused message with `MessageFailureReason.DerivedIdCollision` (34), held for review and never redriven automatically, and stores the rest. Each refusal is counted once on `whizbang.derived_ids.collisions`, tagged by `store`.

**Fix**: Treat it as a defect in id derivation, not a transient fault: the two messages named are different emissions that derived one id. Compare the two message types and the handlings that produced them, then recover the held dead letter by hand once the cause is understood. A sustained count on `whizbang.derived_ids.collisions` is worth an issue against the framework.

### Events answered unknown by their origin wait for an operator {#unknown-answers-await-an-operator}

{verified: OriginPositionFillSqlTests.AnEventAnsweredUnknownPastTheBound_WithNoOriginCopyInItsStream_WaitsForAnOperatorAsync, OriginPositionFillSqlTests.AnswerReceptor_EscalatesAnEventOnce_WithOneWarningAndOneCount_HoweverOftenItIsAnsweredAsync}

```text
{Count} event(s) received from '{OriginServiceName}' ({OriginServiceId}) were answered unknown by it {Answers} times and their stream holds no copy of theirs from it: their windows stay undecided until an operator excludes them (selection: OriginServiceId = {OriginServiceId}, Unresolved = UnknownAnswers). Each event is reported once; the origin is asked about it again only on a backoff (#2818, #3015)
```

**Source**: The origin-position answer receptor (`OriginPositionReceptors`), a Warning.

**Trigger**: The origin answered *unknown* for these received events `OriginPositionFill:UnknownAnswersBeforeResolution` times (3 by default), and their streams hold no positioned copy from that origin with the same type and body, so the framework cannot exclude them by rule ([an event the origin never stored is resolved](../../resilience/stream-integrity#an-event-the-origin-never-stored-is-resolved)).

**What happens next**: The windows that hold the events stay undecided, so the origin's seal on this service does not advance past them. Each event is reported once (and counted once on `whizbang.stream_integrity.origin_positions_escalated`); it stays on the `whizbang.stream_integrity.origin_positions_awaiting_operator` gauge until it is settled, and the origin is asked about it again on an [exponential backoff](../../resilience/stream-integrity#an-event-the-origin-keeps-answering-unknown-backs-off), in case it comes to know it.

**Fix**: Check whether the events are genuine (the origin lost them) or copies the origin never wrote. Then exclude them with the selection the message names ([integrity exclusions](../../resilience/integrity-exclusions#selections)), or repair the origin.

### Events an origin lost after delivering them {#events-the-origin-lost}

{verified: OriginPositionFillSqlTests.Fill_AnAnswerFromAnOriginThatCanSay_RecordsTheSurplusEventsItDoesNotHoldAsLost_AndChangesNothingElseAsync}

```text
{Count} event(s) this service holds at positions inside a sealed epoch were answered unknown by '{OriginServiceName}' ({OriginServiceId}): the origin no longer holds them, in its store, its archive or any record of a purge, so the epoch cannot match and the seal stays below it. Nothing excludes them on its own: wh_origin_surplus_checks names each one (answer 2), and an operator who accepts the loss excludes them through the reversible exclusion path (origin_lost_positioned_events, #3266)
```

**Source**: The origin-position answer receptor (`OriginPositionReceptors`), a Warning (EventId 12).

**Trigger**: This service holds more of a (tenant, type) bucket in one of the origin's sealed epochs than the origin folded, the audit recorded the bucket's events to ask about, and the origin, at the level that names composite children's ids, answered these unknown ([an event the origin lost](../../resilience/stream-integrity#an-event-the-origin-lost)).

**What happens next**: The seal stays at the epoch. The events are counted in the `origin_lost_positioned_events` health fact, and the pair's health line names the loss and the remedy. They are asked again every `OriginPositionFill:UnknownRecheckAfter`; an event the origin then holds leaves the count.

**Fix**: Decide whether the loss is accepted. If it is, list the events (the query in [an event the origin lost](../../resilience/stream-integrity#an-event-the-origin-lost)) and exclude them by id through [integrity exclusions](../../resilience/integrity-exclusions#the-api), a dry run first; the exclusion is reversed by its request id. Otherwise restore the events at the origin.

### A surplus too large to ask about {#a-surplus-too-large-to-ask-about}

{verified: IntegrityManifestReceptorTests.WindowedType_ASurplusInASealedEpoch_IsRecordedToAskTheOriginAbout_AndEachOutcomeIsLoggedAsync}

```text
Integrity vs origin '{OriginServiceName}': this service holds more {EventType} (tenant '{TenantScope}') in the sealed epoch [{Since}, {Through}) than the origin folded, but more of them than Whizbang:StreamIntegrity:OriginPositionFill:SurplusAskMaxEventsPerBucket ({MaxEvents}) allows to ask about; none is asked, and the seal stays at the epoch until a wider bound, the origin or an operator settles it (#3266)
```

**Source**: The integrity manifest receptor (`IntegrityManifestReceptor`), a Warning.

**Trigger**: The bucket holds more events in the epoch than `OriginPositionFill:SurplusAskMaxEventsPerBucket` (5,000 by default), so none of them is recorded to ask the origin about ([an event the origin lost](../../resilience/stream-integrity#an-event-the-origin-lost)).

**Fix**: Raise `SurplusAskMaxEventsPerBucket` past the count, and the next audit of the epoch asks about them within the fill's re-ask budget; or settle the bucket another way (redeliver from the origin, or exclude what the origin lost).

### A purge of a collective's stream was refused: an apply still needs it {#collective-stream-retained}

{verified: CollectiveStreamRetainedExceptionTests.TheRefusal_NamesEachApply_WhyItNeedsTheStream_AndHowToForceItAsync, CollectiveStreamRetainedExceptionTests.TheStandardConstructors_CarryTheirMessage_AndNameNoApplyAsync, CollectiveRetentionGateTests.APurge_WithLiveStampsOrOpenAbsences_IsRefusedAsync}

```text
The purge was refused: {Count} apply(ies) of collectives stored on the stream(s) still need them, and a replay of a record they reached reads the collective from there (#3028 D8). Set StreamPurgeRequest.ForceCollectiveLoss to purge anyway and record a loss report. apply {ApplyId} of collective {CollectiveId} ({EntryKey}, tenant {Tenant}) on stream {StreamId}: {Why}; ...
Stream purge {PurgeId} refused: {Count} apply(ies) of collectives stored on the stream(s) still need them (#3028 D8): {Dependents}. Set ForceCollectiveLoss to purge anyway and record a loss report
```

`{Why}` is one or more of `holds stamps`, `awaited by an absent record` and `unfinished`.

**Source**: `CollectiveStreamRetainedException` (namespace `Whizbang.Core.Messaging`, an `InvalidOperationException`), thrown by `IStreamPurger.PurgeAsync` (`PostgresStreamPurger`). Its `Dependents` list each `CollectiveStreamDependent`: `StreamId`, `ApplyId`, `CollectiveId`, `EntryKey`, `Tenant`, and the reasons `HoldsStamps`, `Awaited` and `Unfinished`. The second line is the purger's Warning.

**Trigger**: An operator [stream purge](../infrastructure/purging-streams.md#collective-streams) named a stream that stores a [collective event](../../fundamentals/messaging/collective-events.md) an apply still needs: the apply holds a stamp (hot or archived), it is stamped and has records still to reach, or a record away from its table will catch it up when it returns. A replay of any record it reached reads the collective's setters from that stream, and nothing else holds them.

**What happens next**: Nothing is purged: the check runs for every stream of the request before the first batch. `whizbang.collective.stream_purge_refused` counts the refusal; a dry run is refused the same way and not counted.

**Fix**: Usually, leave the stream: collective streams are kept while their stamps are needed, and the stamps go once their records' history is archived and the archive deleted ([stamp retention](../../fundamentals/messaging/collective-events.md#stamp-retention)). If losing the collective is the intent, purge with `ForceCollectiveLoss = true`: the purge records a loss report (`wh_collective_retention_losses`) and goes ahead, and every later replay of a record the collective reached leaves it out and reports the loss once ([forcing a purge](../../fundamentals/messaging/collective-events.md#forcing-a-purge)). Run that as a dry run first to count the losses.

### Unknown event body locator {#unknown-event-body-locator}

{verified: EventBodyResolverTests.Resolve_AKindThisReleaseDoesNotKnow_IsRefused_NamingTheEventAndTheKindAsync}

```text
Event {eventId} has a body locator of kind {locatorKind}, which this release of Whizbang does not know. A newer release wrote it; its content cannot be read here. Run the release that wrote it (see the error reference, 'Unknown event body locator').
```

**Source**: `UnknownEventBodyLocatorException` (`EventId` and `LocatorKind` name the event and the stored kind), thrown by `EventBodyResolver`, which sits under every read of a stored event: the event store reads of both Postgres drivers, the perspective drain's fetch, the fetch of events by id and the redelivery selection.

**Trigger**: A stored event's body row carries a [locator](../../fundamentals/events/body-locator#kinds) whose kind this release does not know. A newer release of Whizbang wrote it: each way of storing a body elsewhere is a new kind number, and this release knows Inline and Superseded (`3`) only. It happens when an instance of an older release reads a database a newer release has already written to, in a rolling deploy or after a rollback.

**What happens next**: The read stops. The event is never read as inline: that would return an event with no content as if it had some. Nothing is changed in the store, and the same read succeeds on a release that knows the kind.

**Fix**: Run the release that wrote the locator, on every instance. Do not edit the locator by hand: the event's content is where that release put it.

### A superseding layout that is not built {#superseding-layout-not-built}

{verified: ProcessWideOptionsBindingTests.SupersedingLayouts_BindPerType_AndALayoutThatIsNotBuiltStopsTheHostNamingTheSettingAsync}

```text
Whizbang:EventStore:Superseding:Types:MyApp.Foo:Layout is Layered, which this release of Whizbang does not build yet. Set it to EnvelopeOnly (keep the envelope, give up the body), RemoveOlder (remove the older copy) or Default (keep every copy whole).
MyApp.Foo declares [Superseding(Layout = SupersedeLayout.Layered)], which this release of Whizbang does not build yet. Change the attribute, or override it with Whizbang:EventStore:Superseding:Types:MyApp.Foo:Layout. Set it to EnvelopeOnly (keep the envelope, give up the body), RemoveOlder (remove the older copy) or Default (keep every copy whole).
Whizbang:EventStore:Superseding:Types holds 2 entries for MyApp.Foo: 'MyApp.Foo', 'MyApp.Foo, MyApp'. Keep one.
Whizbang:EventStore:Superseding:Types:MyApp.Foo:MarkerReplay is 7; it is Deliver or Skip.
```

**Source**: `SupersedingLayoutOptionsValidator`, which validates `Whizbang:EventStore:Superseding` when the host starts; the failures arrive in an `OptionsValidationException`.

**Trigger**: One of four things, each named by its own line:

- **A configuration entry names a layout this release does not build**: `Archive`, `Layered` or `ReplaceInPlace`.
- **A type's `[Superseding]` attribute declares one**, and no configuration entry overrides it.
- **Two configuration entries name one type**, one with its assembly and one without.
- **A `MarkerReplay` value is neither `Deliver` nor `Skip`.**

**What happens next**: The host does not start. Nothing was converted or removed: the layouts are validated before any of them reaches the reaper.

**Fix**: Set the named key to `EnvelopeOnly`, `RemoveOlder` or `Default`. For a layout declared on the attribute, the configuration key in the message overrides it without a build. Keep one entry per type. `Default` keeps every copy whole in this release. See [layouts](../../fundamentals/events/superseding-events#layouts).

## Dispatch & Receptors

### No receptor found for message type

```text
No receptor found for message type '{Type.FullName}'.
```

**Source**: `ReceptorNotFoundException` (thrown by the generated dispatcher)

**Trigger**: A message was dispatched but no `IReceptor<TMessage, TResponse>` implementation exists in the compilation for that type. The full exception text includes a fix-it example.

**Fix**: Create a receptor implementing `IReceptor<TMessage, TResponse>` in a project that references `Whizbang.Generators` — it is auto-discovered at compile time; no attribute or manual registration needed. If the receptor exists but isn't found, confirm its project is referenced by the host and check the build output for the `WHIZ002` diagnostic.

### Command refused {#command-refused}

```text
Command refused ({Code}): {Reason}
```

**Source**: `CommandRefusedException`, thrown by a receptor to refuse the command it is handling. On inbox delivery
the refusal is logged at `Information`: `Receptor {ReceptorId} refused message {MessageId} at {Stage} ({Code}):
{Reason}. It completes without a retry and the refusal is sent`.

**Trigger**: A receptor decided not to carry out a command (a business rule, a validation, a conflict) and threw
`new CommandRefusedException(code, reason)` or `new CommandRefusedException(myRefusalEvent)`.

**What happens next**: This is an outcome, not a failure. The command completes with no retry and no dead letter,
what the receptor queued before refusing is dropped, no later stage handles the command, and a refusal event
(`CommandRefused`, or the app's own `IRefusal`) is sent the way a returned event is. A local `SendAsync` caller
receives the exception. See [Command refusal](../../fundamentals/receptors/command-refusal.md).

**Fix**: Nothing to fix in the framework. If the command should have succeeded, the code and reason say which rule
refused it.

### A send to another service has no security context {#remote-send-without-context}

```text
Message type '{MessageType}' is sent to another service with no caller context, and this service's security policy
requires one (MessageSecurityOptions.AllowAnonymous is false), so every receiver would refuse it. Send it with a context
(AsSystem(), a tenant, or the caller's own), exempt the type, or set MessageSecurityOptions.RefuseRemoteSendsWithoutContext
to false when the receivers establish the context from the payload.
```

**Source**: `SecurityContextRequiredException` (its `MessageType` names the type), thrown by the dispatcher from
`SendAsync` or `SendManyAsync`.

**Trigger**: With message security registered and `AllowAnonymous` false, a send that is handled nowhere in this
process (it only goes to the outbox) was made with no caller context. In a `SendManyAsync` batch, any one such message
refuses the whole batch.

**What happens next**: Nothing is written and nothing runs: the batch is checked whole before any of it. Publishes are
never refused this way, and a send that is also handled in this process runs as before.

**Fix**: Send under a context: `dispatcher.AsSystem()`, a tenant, or the caller's own. If the type needs no context,
add it to `ExemptMessageTypes`. If your receivers read the context from the payload, set
`Whizbang:MessageSecurity:RefuseRemoteSendsWithoutContext` to `false`. See
[remote sends](../../fundamentals/security/message-security#remote-sends).
{verified: RemoteSendSecurityComponentTests.ARemoteOnlySend_WithoutACallerContext_IsRefusedBeforeAnythingIsWrittenAsync, RemoteSendSecurityComponentTests.ABatchWithARemoteOnlySend_WithoutACallerContext_IsRefusedWhole_BeforeAnythingRunsOrIsWrittenAsync}

### A received message is refused for a missing security context {#security-context-required-dead-letter}

```text
Inbox message {MessageId} ({MessageType}) was refused by this service's security policy: {Reason} Every attempt of
the same message is refused the same way, so it is held for review.
```

**Source**: `InboxDispatchWorker`, as the error of the dead letter it writes under
`MessageFailureReason.SecurityContextRequired` (35). `{Reason}` is the `SecurityContextRequiredException` message.

**Trigger**: This service's policy requires a security context (`AllowAnonymous` false) and the received message
carries none an extractor can establish one from: a publish, a send from a service that opted out of the remote-send
refusal, or a message from a sender on an earlier release.

**What happens next**: The row is dead-lettered at its first refusal, before any receptor runs, and held for review
with no recovery attempts. It is never filed as `MaxAttemptsExceeded` and never retried automatically, except as a
canary probe. `SecurityContextEstablishmentFailure` (10) is a different failure: a context lookup that timed out,
which is retried.

**Fix**: At the sender, send with a context; the copies already held will never succeed, so give their cohort up
([`POST /whizbang/dlq/cohorts/{fingerprint}/give-up`](../dead-letter-queue/operator-api#cohort-give-up)). Or, in
this service's policy, exempt the type, then retry the held rows. See
[the receiver holds a message with no context](../../fundamentals/security/message-security#missing-context-dead-letter).
{verified: InboxDispatchWorkerSecurityContextRequiredTests.AMissingRequiredContext_DeadLettersAsSecurityContextRequired_NotMaxAttemptsAsync, DefaultDeadLetterRecoveryPolicyTests.GetPolicy_SecurityContextRequired_HoldsForReviewWithoutRetryAsync}

### Saga run closed {#saga-run-closed}

```text
Command refused (saga-run-closed): Saga '{SagaName}' run {SagaId} is closed and accepts no new work; start a new run instead.
Command refused (saga-run-closed): Saga '{SagaName}' run {SagaId} has decided how it ends and accepts no new work.
```

**Source**: `SagaRunClosedException`, a `CommandRefusedException` with code `saga-run-closed`, thrown by the saga
service's `InitiateSagaAsync` (for a run id already final or closed), `UpdateItemAsync`, `FailItemAsync`,
`ResetItemAsync`, `ItemsDispatchedAsync` and `ReDriveStalledSagaAsync`, and by a `CancelSagaCommand` for a run another
ending won first. It carries `SagaName`, `SagaId` and
`IsClosed` (`false` while the run is final but its books are not yet closed). An item that reports after its run is
final is also logged at `Warning` and counted on `whizbang.sagas.items_after_final`.

**Trigger**: Work arrived for a run whose ending is already decided: an item started or finished after the run was
canceled, abandoned or completed, an operator reset an item of a finished run, or a re-drive was asked for a final run.

**What happens next**: A refusal, not a failure. Inside a receptor the command completes with no retry and no dead
letter, what the receptor queued before it is dropped, and the sender receives `CommandRefused` with code
`saga-run-closed`. A local caller gets the exception. See
[Closing the books: refusing new work](../../fundamentals/sagas/closing-the-books.md#refusing-new-work).

**Fix**: Nothing to fix when the run was canceled or finished on purpose. To try the work again, start a new run with
`StartOverAsync` once the run is closed ([starting over](../../fundamentals/sagas/closing-the-books.md#starting-over)).

### Saga run not closed {#saga-run-open}

```text
Command refused (saga-run-open): Saga '{SagaName}' run {SagaId} is {State}, not closed; it can be started over only once its books are closed.
```

**Source**: `SagaRunOpenException`, a `CommandRefusedException` with code `saga-run-open`, thrown by
`StartOverAsync`. It carries `SagaName`, `SagaId` and the run's `State` (`Open`, `Stalled` or `Final`).

**Trigger**: A start-over was asked for a run that is still open, stalled, or final with its books still to close.

**What happens next**: A refusal: nothing is started, so two runs of the same work never overlap. A local caller gets
the exception; a command receives `CommandRefused` with code `saga-run-open`.

**Fix**: Wait for the run's books to close (`SagaClosedEvent`), or cancel it first with `CancelSagaAsync`; then start
it over.

### No IWorkCoordinatorStrategy registered

```text
No IWorkCoordinatorStrategy registered. Cannot route messages to outbox.
```

**Source**: `Dispatcher`

**Trigger**: A dispatch path needed to route messages through the outbox, but the work-coordinator infrastructure isn't wired into DI.

**Fix**: Register the work coordinator during startup (part of the standard `AddWhizbang*` data-driver setup). If you see this in a test host, the fixture is missing the driver registration.

### Lifecycle receptor failed at a Distribute stage {#distribute-receptor-failed}

```text
Lifecycle receptor {ReceptorId} failed at {Stage} for {MessageType} message {MessageId}; every other receptor and message in the flush still ran
```

**Source**: `LifecycleInvocationHelper` (logged at `Error` under the flush's logger category, `Whizbang.Core.Workers.OutboxBatchFlush` for the outbox batch flush)

**Trigger**: A receptor registered at a Distribute stage (`PreDistributeInline`, `DistributeDetached`, `PostDistributeInline` and their detached counterparts) threw while a flush ran the stage. The entry carries the receptor's exception.

**What happens next**: Every other receptor of the message, and every other message in the flush, still runs. What the failure does to its own message depends on the flush and the stage: see [When a Distribute receptor fails](../../fundamentals/lifecycle/lifecycle-stages.md#distribute-failures). In the outbox batch flush the message is still stored and published.

**Fix**: Fix the receptor named in the entry; the exception says why it threw. If it should not fail the stage at all, catch and handle the error inside the receptor.

### Lifecycle stage failed for a message {#distribute-message-failed}

```text
Lifecycle stage {Stage} failed for {MessageType} message {MessageId}; every other message in the flush still ran
```

**Source**: `LifecycleInvocationHelper` (logged at `Error` under the flush's logger category)

**Trigger**: A Distribute stage failed for one message outside any receptor: its payload could not be read as `{MessageType}`, or the registered `IReceptorInvoker` does not isolate its receptors and one of them threw.

**What happens next**: The rest of the flush still runs, as for [a failing receptor](#distribute-receptor-failed).

**Fix**: For a payload that cannot be read, check that the message type is registered for serialization in the host that flushes it. For a custom `IReceptorInvoker`, implement `InvokeEveryReceptorAsync` so a failure names its receptor.

A `SecurityContextRequiredException` at every stage of a message that carries no scope, under a strict security policy, means the message was published with no ambient context. Saga triggers scheduled with no context (a reclaim, a deadline, a deferred reclaim) are published as the system for all tenants since #2864, so a run whose stream is archived no longer produces these ([the run's tenant, also for an archived run](../../fundamentals/sagas/closing-the-books#reclaim-trigger-tenant-of-an-archived-run)).

### IClaimedEmissionStore is not registered

```text
IClaimedEmissionStore is not registered. Call AddWhizbangClaimedEmissionStore()
(Postgres driver) or register an implementation before using PublishOnceAsync.
```

**Source**: `Dispatcher.PublishOnceAsync`

**Trigger**: `PublishOnceAsync` (exactly-once claimed emission) was called without the claim store registered.

**Fix**: Exactly as stated — `AddWhizbangClaimedEmissionStore()` with the Postgres driver, or register a custom `IClaimedEmissionStore`.

---

### Run request refused {#run-request-refused}
{verified: RunRequestIntakeTests.UnknownNames_AreRefusedByName_AndTheRefusalIsRecordedAsync, RunRequestIntakeTests.AHaltedInstance_RefusesWithWhyAsync, RunRequestIntakeTests.AnAuthorizerThatRejects_RecordsTheRequestRefused_WithItsReasonAsync, RunNowActionsTests.ATableRewrite_RunsOnlyInsideTheMaintenanceWindowAsync}

```text
Run request {RequestId} ({Kind}) refused: {Reason} (#3290)
```

Where `{Reason}` is one of:

```text
run requests are disabled in this service (Whizbang:RunRequests:Enabled)
processing is paused on this instance
this instance stands down for a newer version
this instance is stopping
unknown {kind} name(s): {names}; registered: {names}
a {kind} request names what to run; registered: {names}
it names {count} tasks, more than Whizbang:RunRequests:MaxTargets ({max})
no run request kind '{kind}' is registered in this service
cannot be limited to an origin service: {names}
a maintenance request cannot be limited to an origin service
refused by the run request authorizer: {reason}
```

A task the holder refuses while running the request is recorded on its result instead:

```text
a table rewrite runs only inside the maintenance window, and none is configured (Whizbang:RunRequests:MaintenanceWindowStart)
a table rewrite runs only inside the maintenance window, which opens daily at {start} UTC for {duration}
no {kind} named '{name}' is registered in this host
```

**Source**: `RunRequestIntake` on the instance that receives a `RunMaintenanceNowCommand`, `RunIntegrityNowCommand` or `RunWorkerNowCommand` (logged as a Warning), and the duty holder's executor for a task-level refusal.

**Trigger**: The request names something this service does not register, the service will not run requests now (disabled, paused, standing down, stopping), the authorizer rejects it, or a table rewrite is asked for outside the maintenance window.

**What happens next**: The request is recorded in `wh_run_requests` with status `Refused` and the reason in `error`, and nothing runs. With `ReportBack`, `RunRequestCompleted` is published with the refusal. A redelivered command finds the refused row and records nothing new.

**Fix**: Correct the names against the registered list the message gives (see [kinds and names](../infrastructure/run-on-demand#kinds-and-names)), resume the instance, configure the maintenance window, or send a new request with a new request id once the cause is gone.

## Perspectives & Rebuild

### No runner found for perspective

```text
No runner found for perspective '{name}'. Registered: {list}
```

**Source**: `PerspectiveRebuilder`

**Trigger**: A rebuild was requested for a perspective name that isn't in this service's runner registry. Perspective names must be the **full CLR type name** of the projection class (e.g. `MyApp.Projections.OrderPerspective`) — short names and typos don't match.

**What happens next**: The rebuild returns a failed `RebuildResult` with this text; nothing is modified.

**Fix**: Copy an exact name from the `Registered:` list in the message.

### Perspectives skipped (not locally owned by this service)

```text
Perspectives skipped (not locally owned by this service): [{Skipped}].
Locally registered: [{Registered}]
```

**Source**: `RebuildPerspectiveCommandReceptor`

**Trigger**: `RebuildPerspectiveCommand` is a system command that broadcasts to **every** service; each service intersects the requested names with its own registry and rebuilds only what it hosts. Services that don't own a requested perspective log this and skip it.

**Fix**: Usually nothing — this is expected fan-out behavior. It's only a problem if *every* service skipped a name (check for a matching "nothing to rebuild" entry, below), which means the name matched no registry anywhere — likely a typo or a short name instead of the full CLR type name.

### RebuildPerspectiveCommand has nothing to rebuild on this service

```text
RebuildPerspectiveCommand has nothing to rebuild on this service (fanout={FanOut}).
Locally registered perspectives: [{Registered}]
```

**Source**: `RebuildPerspectiveCommandReceptor`

**Trigger**: After intersecting the requested names with the local registry, nothing remained. With `fanout=True` (no names requested) this means the service hosts no perspectives at all; with explicit names it means none of them are hosted here.

**Fix**: Expected on services that don't own the target perspective. If the perspective's home service also logs this, fix the requested name.

### FromEventId is set but ignored

```text
RebuildPerspectiveCommand.FromEventId={FromEventId} is set but IPerspectiveRebuilder
has no partial-range replay API; the value is ignored and the rebuild replays from
event zero.
```

**Source**: `RebuildPerspectiveCommandReceptor`

**Trigger**: The command contract exposes `FromEventId`, but partial-range replay is not implemented. The rebuild always replays the full event history.

**Fix**: Drop `FromEventId` from the request; for targeted repair use `IncludeStreamIds` (per-stream replay) instead.

### Rebuild failed on stream

```text
Rebuild {Perspective}: failed on stream {StreamId} ({Processed}/{Total})
```

**Source**: `PerspectiveRebuilder`

**Trigger**: Replaying one stream threw an exception during a rebuild. The exception details are attached to this log entry.

**What happens next**: The rebuild carries on with the other streams and reports `Success = false`, with the failed streams counted in `StreamsFailed` and named in `Error` ([a stream that fails to replay](../../fundamentals/perspectives/rebuild#failed-streams)). A transient database failure (a pooler's wait timeout, a lost connection, a deadlock) is retried first, up to four attempts with backoff, and logged at Information: `Rebuild {Perspective}: stream {StreamId} hit a transient database failure ({Reason}) on attempt {Attempt} of {Attempts}; replaying it again in {DelayMs} ms (#3103)`; this entry means the stream still failed. The failed stream keeps the row it had: a rebuild in place or of named streams writes a row only once its fold succeeds, and a blue-green rebuild copies the stream's live row into the rebuilt table before its swap, then requests a rebuild of the failed streams.

**Fix**: Read the attached exception to find the root cause (deserialization, upcaster, or store failure), fix it, then rebuild just the failed streams (`RebuildStreamsAsync`, or `IncludeStreamIds`). A blue-green rebuild has already requested that rebuild unless its `Error` says otherwise.
{verified: PerspectiveRebuilderTests.Rebuild_StreamHitsTransientDatabaseFailureOnce_RetriesAndRebuildsItAsync, PerspectiveRebuilderTests.Rebuild_AStreamWhoseTransientFailureOutlastsItsRetries_FailsAfterItsAttemptsAsync, PerspectiveRebuilderBlueGreenTests.Swap_WithAFailedStream_KeepsThatStreamsLiveRowAsync}

### This table swapper cannot copy rows {#table-swapper-cannot-copy-rows}

```text
This table swapper cannot copy rows from {LiveTable} to {ShadowTable}, so a blue-green rebuild with streams it failed to
replay cannot keep their rows and is not swapped in.
```

**Source**: `NotSupportedException` from the default `IPerspectiveTableSwapper.CopyRowsAsync`, raised inside a
blue-green rebuild's swap.

**Trigger**: A blue-green rebuild had streams that failed to replay, and the registered table swapper is a custom one
written before `CopyRowsAsync` existed. Both PostgreSQL drivers' swappers implement it.

**What happens next**: The rebuild fails before its swap: the shadow table is dropped and the live table is left
exactly as it was, so no failed stream loses its row.

**Fix**: Implement `CopyRowsAsync` on the custom swapper (copy the named rows from the live table into the shadow,
replacing what the shadow holds for them), or fix the failing streams and rebuild again. See
[failed streams in a blue-green rebuild](../../fundamentals/perspectives/rebuild#blue-green-failed-streams).
{verified: PerspectiveTableSwapperDefaultsTests.CopyRows_OnASwapperThatCannotCopy_RefusesAndTouchesNoTableAsync}

### A strict perspective cannot be rebuilt in place without rebuild holds {#strict-perspective-rebuild-without-holds}

{verified: PerspectiveRebuilderStrictHoldTests.Rebuild_OfAStrictPerspective_WithNoHoldsRegistered_IsRefused_AndWritesNothingAsync}

```text
Perspective '{perspectiveName}' never shows a stale order (NeverShowsStaleOrder), and this host registers no rebuild holds (IPerspectiveRebuildHolds), so it is not rebuilt in place: its rows could interleave with a worker's. The storage driver registers them; rebuild it blue-green, or register the driver.
```

**Source**: `PerspectiveRebuilder`, as an `InvalidOperationException`, before anything is written.

**Trigger**: A rebuild in place of a perspective under the [strict order guarantee](../../fundamentals/perspectives/rewind#order-guarantee), declared or service-wide, in a host with no `IPerspectiveRebuildHolds` registered. Both storage drivers register it, so the usual cause is a host that rebuilds without a storage driver.

**What happens next**: Nothing is rebuilt or written.

**Fix**: Register the storage driver, or rebuild the perspective blue-green, which needs no hold ([under a rebuild](../../fundamentals/perspectives/rewind#order-guarantee-rebuild)).

### A strict perspective has a collective event applied to its model {#strict-perspective-with-a-collective-event}

{verified: StrictPerspectiveCollectiveValidatorTests.AServiceWideStrictGuarantee_RefusesTheHost_NamingThePerspectiveAndTheCollectiveEventAsync, StrictPerspectiveCollectiveValidatorTests.ADeclaredStrictPerspective_IsRefusedToo_WhateverTheServiceSetsAsync}

```text
These perspectives never show a stale order (NeverShowsStaleOrder), but a collective event is applied to their model: {perspective} (the collective {event} is applied to its model {model}); .... A collective is written by predicate over many rows, outside any stream's cursor, so it cannot keep that guarantee. Set Whizbang:Workers:Perspective:OrderGuarantee to RepairsAfter, or declare [PerspectiveOrderGuarantee(PerspectiveOrderGuarantee.RepairsAfter)] on each of these perspectives.
```

**Source**: `StrictPerspectiveCollectiveValidator`, a hosted service the collective registration adds, as an `InvalidOperationException` when the host starts.

**Trigger**: A perspective is strict (it declares `NeverShowsStaleOrder`, or declares nothing while `Whizbang:Workers:Perspective:OrderGuarantee` is `NeverShowsStaleOrder`) and a collective event is applied to its model. The build reports a declared pair as [WHIZ301](whiz301); only the service-wide option, which the build cannot see, reaches this check first.

**What happens next**: The host does not start.

**Fix**: See [WHIZ301](whiz301#how-to-fix): drop the strict guarantee from the perspectives named, or apply the change per stream with an ordinary event.

### No IPerspectiveRunner found for perspective

```text
No IPerspectiveRunner found for perspective '{PerspectiveName}' (stream: {StreamId}).
See startup log for registered perspectives.
```

**Source**: `PerspectiveWorker` (live event processing, not rebuild)

**Trigger**: Claimed perspective work references a perspective that has no generated runner in this service — typically after a perspective was renamed/removed while `wh_perspective_events` still holds rows for the old name, or when generated registrations are stale.

**Fix**: Rebuild the service so the source generators regenerate `PerspectiveRunnerRegistry`; verify the perspective class still exists under the recorded name. Stale rows for permanently removed perspectives can be cleaned from `wh_perspective_events`.

### Perspective sync timed out

**Source**: `PerspectiveSyncTimeoutException`

**Trigger**: A receptor marked `[AwaitPerspectiveSync]` (with `ThrowOnTimeout = true`) waited longer than the configured timeout for a perspective to catch up to an event.

**Fix**: Check whether the perspective worker is healthy and draining (look for claim/lease warnings); increase the sync timeout if the perspective is merely slow; or drop `ThrowOnTimeout` where eventual consistency is acceptable.

---

### The model of stream S could not be read as of its latest events {#stream-model-read-failed}

```text
The {Model} of stream {StreamId} could not be read as of its latest events: {reason} The read is transient; retry the message.
```

- **Source**: `StreamModelReadException`, thrown by `IStreamModel<TModel>.GetAsync` ([fold on read](../../fundamentals/perspectives/fold-on-read#when-the-read-fails)).
- **Trigger**: an Apply threw while a newer event of the stream was folded (the reason names the event), or the row
  changed under each of five reads.
- **What happens next**: the read never answers with the stored row. A message received through the inbox is retried
  like any receptor failure; a local `SendAsync` caller gets the exception.
- **Remedy**: an Apply that throws on a stored event throws on the live path too, where it is skipped and logged;
  fix the Apply. A row that keeps changing is a stream under heavy concurrent writes; the retry reads it again.

## Serialization

### No JsonTypeInfo found for type

```text
No JsonTypeInfo found for {Type}. Ensure the message type is registered in
WhizbangJsonContext.
```

**Source**: `JsonMessageSerializer`

**Trigger**: Whizbang is AOT-first — all serialization goes through source-generated `JsonSerializerContext`s, with no reflection fallback. This type wasn't found in any registered context.

**Fix**: Message types are auto-registered when they're visible to `Whizbang.Generators` at compile time (check the `WHIZ011` diagnostic). If the type lives in another assembly, that assembly must ship and register its own context — see the cross-assembly `JsonContextRegistry`. Rebuild after adding new message types; stale generated output is the most common cause in local dev.

---

## Body Offload (claim-check)

### Body not found at storage key

```text
Body not found at '{StorageKey}' in container '{ContainerName}'. TTL may have
removed it before the receiver downloaded.
```

**Source**: `AzureBlobMessageBodyStore`

**Trigger**: A receiver tried to download an offloaded message body but the blob is gone — most commonly the container's TTL/lifecycle policy deleted it before the consumer got to the message (e.g., a long outage backlog).

**What happens next**: Wrapped in `BodyClaimDownloadException` (transient) so the transport retries — but if the blob is truly gone, retries can't succeed and the message will eventually dead-letter.

**Fix**: Size the blob TTL to comfortably exceed your worst-case consumer lag (including outage recovery time). For already-lost bodies, the message must be re-published from the source.

### Claim size exceeds MaxBytes cap

```text
Claim '{StorageKey}' size {Size} exceeds MaxBytes cap {Max}; refusing download.
```

**Source**: `AzureBlobMessageBodyStore`

**Trigger**: The stored body is larger than the configured download cap — a safety guard against unbounded memory use on receivers.

**Fix**: Raise the provider's max-download setting if the size is legitimate; otherwise investigate why the payload grew beyond expectations.

### Offload provider configuration is missing

```text
AzureBlobOffloadOptions.ConnectionString is required for provider '{name}' ...
AzureBlobOffloadOptions.ContainerName is required for provider '{name}'.
```

**Source**: `AzureBlobMessageBodyStore` constructor

**Trigger**: The named offload provider was registered but its options weren't configured.

**Fix**: Configure the named options instance:

```csharp{
title: "Configure the named Azure Blob offload provider options"
description: "Supplies the connection string and container for a named offload provider registration — both are required at construction time."
framework: "NET10"
category: "Offloads"
difficulty: "BEGINNER"
tags: ["body-offload", "azure-blob", "configuration", "named-options"]
unverified: "config/registration — not exercised by a mapped test"
}
services.Configure<AzureBlobOffloadOptions>("azure-blob", opts => {
  opts.ConnectionString = configuration["Storage:ConnectionString"]!;
  opts.ContainerName = "whizbang-bodies";
});
```

---

## Startup & Schema

### Schema bootstrap failed at a step {#schema-bootstrap-exception}
{verified: SchemaBootstrapPhaseTests.ANonTransientFailure_FailsStartupLoudly_NamingWhatFailedAsync, SchemaBootstrapPhaseTests.AConnectionRefusedForGood_FailsTheBootstrap_NamingTheConnectionAsync, SchemaBootstrapPhaseTests.AFailedBootstrapLeavesTheLockFreeForTheDdlPhaseAsync, SchemaBootstrapRetryTests.TheException_NamesTheSchemaAndTheStep_AndCarriesTheCauseAsync, StartupPreflightHostTests.ABootstrapThatCannotBeApplied_FailsTheInitialization_NamingWhatFailedAsync, DataOnlyRoleE2ETests.UnderADataOnlyRole_WithNoInitConnection_StartupCannotMigrateAsync}

```text
The schema bootstrap for {schema} failed at {step}, and the failure is not transient, so it is not retried: {inner message}
Schema bootstrap for {Schema} failed at {Step} with an error that is not transient, so it is not retried: this initialization attempt fails in Preflight, before any election or migration
```

**Source**: `SchemaBootstrapException` (thrown by the EF Core driver's schema initialization; `Schema` and `Step` name what failed, and `InnerException` carries the database's own error). The second line is logged at Error just before it is thrown, and Preflight's stage message becomes `the bootstrap closure failed with an error that is not transient`.

**Trigger**: The [bootstrap closure](../infrastructure/migrations#bootstrap-failures), applied in Preflight before the migrator election, failed for a reason that would fail the same way on every attempt: a script the server rejects, a missing permission (an application role that cannot create the schema and no `-init` connection), a database that does not exist, a `wh_bootstrap_closure` table in a shape it cannot read. `Step` is a bootstrap script's name, or one of `<connect>`, `<closure record>`, `<schema lock>`, `<search path>` and `<election probe>`. A transient failure (a deadlock, a dropped connection, a timeout) never ends up here: the bootstrap retries it itself, 1 second doubling to a 30 second cap, with no limit on attempts.

**What happens next**: The initialization attempt fails in Preflight, before any election or migration, and the schema lock is left free. In the default background mode the initializer's next attempt starts after `InitRetryDelay`, and the schema-ready gate stays closed; in blocking mode the host's start fails. Earlier releases logged the same failure at Warning and carried on, migrating under the schema lock alone, so it surfaced only as an election that never happened.

**Fix**: Read the inner exception and `Step`. A `<connect>` failure is the connection string or the database; a script or `<closure record>` failure under a data-only role needs the [`-init` connection](../infrastructure/migrations#database-roles) with schema rights; a script the server rejects names the bootstrap region to look at.

---

### The schema version record could not be read {#startup-assessment-exception}
{verified: StartupAssessmentSourceTests.AnyOtherFailure_FailsStartupLoudly_AndIsNotLatchedAsync, StartupAssessmentSourceTests.ATemporaryFailure_IsRetriedWithinPreflight_UntilTheVerdictLandsAsync, StartupAssessmentSourceTests.TheRefusal_CarriesItsStandardShapesAsync, SchemaInitializationRunnersTests.AnUnreadableVersionRecord_FailsTheAttemptLoudly_BeforeAnyRunnerAsync, StartupAssessorTests.AVersionRecordThatCannotBeRead_IsNeverTakenForABrandNewDatabaseAsync}

```text
The schema version record could not be read, so this instance cannot tell whether the schema is newer than its binary; startup stops in Preflight and never migrates blind. See the inner exception for what failed.
The schema version record could not be read and the failure is not temporary; startup does not continue past Preflight on this attempt, because an instance that cannot tell whether the schema is newer than its binary must not migrate it
```

**Source**: `StartupAssessmentException` (namespace `Whizbang.Core.Startup`), thrown by `StartupAssessmentSource` when the [Assess](../startup/rolling-upgrades#unreadable-version-record) step reads the version record. `InnerException` carries the database's own error. The second line is logged at Error just before it is thrown, and Preflight's stage message becomes `the schema version record could not be read; this attempt stops here rather than migrate blind`.

**Trigger**: The migration ledger exists but reading it failed for a reason that would fail the same way on every attempt: a missing permission, a ledger or version table altered by hand, a column that is not where the reader expects it. A brand-new database (no ledger) and a ledger with no version table never end up here; both are read as `Migrate`. A temporary failure never ends up here either: Assess retries it within Preflight, 1 second doubling to a 30 second cap, and says `the schema version record could not be read for a moment (<reason>); retrying` on each retry.

**What happens next**: The initialization attempt fails in Preflight, before any runner starts, so nothing is bootstrapped, elected or migrated, and the schema-ready gate stays closed. The failure is never cached: in the default background mode the initializer's next attempt, after `InitRetryDelay`, reads the record again; in blocking mode the instance [exits](../startup/instance-exits) as a `StartupFailure`, exit code 4. **Why not migrate anyway**: an instance that cannot tell whether the schema is newer than its binary cannot tell whether migrating it is a downgrade.

**Fix**: Read the inner exception. Check that the application's database role can read `wh_schema_migrations` and `wh_schema_versions`, and that neither was altered by hand. Once the record can be read, the next attempt proceeds on its own.

---

### This instance stood down {#schema-stand-down-exception}
{verified: StartupParityTests.TheTurnkeyCall_OnAStoodDownInstance_IsRefused_AndAppliesNothingAsync, StartupVerdictBindingTests.AStandDown_IsRefused_NamingTheReasonAsync, StartupVerdictBindingTests.TheRefusal_CarriesItsStandardShapesAsync, AssessBindingSourceGuardTests.TheGeneratedPass_ReadsTheVerdict_BeforeItAppliesAnythingAsync}

```text
This instance stood down, so no schema initialization runs on it and nothing is applied: {reason}
```

**Source**: `SchemaStandDownException` (namespace `Whizbang.Data.Postgres`, an `InvalidOperationException`), thrown by `StartupVerdictBinding` when a schema pass reads a `StandDown` verdict. `{reason}` is the [Assess](../startup/rolling-upgrades#standing-down) reason: a newer version online and the instance it runs on ([cluster-wide stand-down](../startup/rolling-upgrades#cluster-wide-stand-down)), the changes applied since this version and who applied them ([the rollback gate](../startup/rolling-upgrades#the-rollback-gate)), or a missing or unreadable library version.

**Trigger**: A direct `EnsureWhizbangInitializedAsync()`, or a DbContext's `EnsureWhizbangDatabaseInitializedAsync()`, on a host whose binary is older than the schema. The hosted start never throws it: there, a stand-down runs no runner at all, and the instance stays visible in Preflight with the `StandingBy` phase instead (see [A stood-down instance stays in Preflight](../startup/startup-status#stood-down)).

**What happens next**: Nothing was applied: no bootstrap closure, no election, no stored-form rewrite, no pass. The verdict is the same one the hosted start acts on, so calling again gives the same answer until the binary is upgraded. **Why it throws rather than return**: code that called it expects the schema to be ready afterwards, and it is not, so it must not carry on as if it were.

**Fix**: Deploy a binary at or above the version that applied the changes the reason names. During a rolling deployment this is expected on the older instances: the orchestrator replaces them once the newer ones are ready. If no newer release should exist, `wh_schema_versions` lists every version recorded against this database and `wh_schema_migrations.applied_version_id` says [who applied each change](../infrastructure/migrations#applied-version-id); find the deployment that ran the newer one. To keep an older build serving a schema it did not create, see [the incompatibility override](../startup/rolling-upgrades#the-incompatibility-override). In blocking initialization (`NonBlockingSchemaInit = false`) this refusal [exits](../startup/instance-exits) as `SchemaIncompatible`, exit code 5.

---

### Perspective tables and their model disagree on record lives {#perspective-lives-disagree}
{verified: PerspectiveLivesAgreementTests.TheStartupStep_RefusesADisagreement_NamingTheTableAndEachSideAsync, PerspectiveLivesAgreementTests.AModelMappedBeforeTheSchemaPassRan_DisagreesWithTheCatalogAsync, PerspectiveLivesAgreementTests.AContextThatMapsNoLives_OverATableThatKeepsThem_DisagreesWithTheCatalog_InsideTheCallersTransactionAsync}

```text
Perspective tables whose catalog and Entity Framework model disagree on record lives, so a read and a write would disagree on which record is live: {one line per table};
```

**Source**: `PerspectiveLivesDisagreeException` (namespace `Whizbang.Data.EFCore.Postgres.Perspectives`, an `InvalidOperationException`), thrown by the blocking `PerspectiveLives` startup step the EF Core Postgres driver registers, after `Migrate`, and logged at Error.

**Trigger**: A perspective table keeps record lives (`deleted_id`) in its catalog where its context's model maps none, or the model maps lives the table does not have. Each line names the context, the table and which side keeps them. A table the database does not hold is never named.

**What happens next**: The step fails and the instance stays not ready; nothing is written. See [the full page](perspective-lives-disagree).

**Fix**: A model that maps lives the table lacks: let the schema pass run, or finish the table's [key migration](../infrastructure/migrations#perspective-life-key-steps) (or roll it back with the build, as [rolling back before lives](../infrastructure/migrations#rolling-back-before-lives) describes). A table that keeps lives the model does not map: fix the context's mapping to map the row's life, as the generated configuration does.

---

### Stored event bodies hold vectors this build no longer reads {#packed-vectors-no-longer-read}
{verified: PackedVectorReaderGuardSqlTests.Startup_APackedPathThisBuildNoLongerReads_FailsNamingTheTypeAndThePropertyAsync, PackedVectorReaderGuardSqlTests.Startup_ATypeTheCatalogNamesWithNoVectorLeft_IsCheckedTooAsync, DapperPackedVectorTests.AddWhizbangPostgres_RegistersTheStoredVectorReadersStep_WhichRefusesAPackedPathThisBuildNoLongerReadsAsync}

```text
Stored event bodies hold vectors packed at properties this build no longer reads as vectors, so they cannot be read: {event type}: {property path}[; ...]. Startup stops here rather than fail on each read. Restore each property as a vector (float[] or IReadOnlyList<float>, or a List<float> or ReadOnlyMemory<float> marked [VectorField], without [StoredAsJsonArray]), or unpack the stored bodies first (the unpack command, #2627), then start again.
```

**Source**: `PackedVectorsNoLongerReadException` (namespace `Whizbang.Data.Postgres`, an `InvalidOperationException`; `Paths` lists each `event type: property path`), thrown by the `StoredVectorReaders` startup step, which logs the same text at Error. The step is blocking, so the instance never becomes ready. Both drivers register it.

**Trigger**: An event type this service reads has a vector path recorded in `wh_packed_vector_paths` (registered while [packing](../../data/event-store.md#packing-gate) was on, so stored bodies may hold it packed) that this build no longer registers as a vector: the property was marked `[StoredAsJsonArray]`, retyped, unmarked (`[VectorField]` removed from a `List<float>` or `ReadOnlyMemory<float>`), renamed or removed.

**What happens next**: Startup stops after `Migrate`; nothing reads a stored body on this instance. **Why not start anyway**: every read of such a body would fail, one event at a time, in perspectives, replay and rebuilds.

**Fix**: Restore the property as a vector under the same JSON name, or unpack the stored bodies first (the unpack command, #2627) so they hold JSON numbers again, then deploy the change. See [a packed vector stays readable](../../data/event-store.md#packed-vectors-no-longer-read).

---

### Schema initialization found the database unavailable {#schema-initialization-found-the-database-unavailable}
{verified: SchemaInitializationRetryBackoffTests.Blocking_ADatabaseThatRefusesConnections_HoldsTheStartAndRetries_InsteadOfExitingAsync, SchemaInitializationRetryBackoffTests.Blocking_TooManyConnections_WaitsAtLeastTheRefusalFloorAsync, SchemaInitializationRetryBackoffTests.Blocking_ADeadlock_IsStillAStartupFailureExitAsync}

```text
Schema initialization attempt {Attempt} found the database unavailable; with NonBlockingSchemaInit = false the host holds its start and tries again in {DelaySeconds}s
```

**Source**: `WhizbangDatabaseInitializerService`, event id 6, at Warning, with the failure attached.

**Trigger**: A blocking schema initialization (`NonBlockingSchemaInit = false`) whose attempt met a lost or refused connection, too many connections (SQLSTATE `53300`), a server not accepting connections yet (`57P03`) or a server out of resources.

**What happens next**: The host holds its start and tries again after a [jittered wait](../../data/turnkey-initialization#retries-after-a-failure) that grows from `InitRetryDelay` to `InitRetryMaxDelay`, at least five seconds after a refused connection. It used to exit with code 4, and a fleet of instances exiting into a restart loop multiplied the attempts that kept the server down. Any other failure still exits as a `StartupFailure`.

**Fix**: Nothing on the service, if the database is restarting. If the attempts keep failing with `53300`, the server is out of connection slots: see [backend memory and connection sizing](../infrastructure/backend-memory#sizing-a-shared-server).

---

### The startup work record could not be reached {#startup-work-record-unreachable}
{verified: StartupWorkSessionFailClosedTests.APermitRequestTheServerRefuses_IsAskedAgainNotSkippedAsync, StartupWorkSessionFailClosedTests.AClaimThatFailsTransiently_IsAskedAgainNotRunWithoutTheRecordAsync, StartupWorkSessionFailClosedTests.AnAvailabilityReadThatFailsTransiently_IsAskedAgainNotRunUncappedAsync}

```text
The startup work record could not be reached; heavy startup work waits {Wait} and asks again rather than running uncapped
```

**Source**: `StartupWorkSession`, event id 10, at Warning.

**Trigger**: The heavy-start ledger's availability read, a claim or a permit request failed with a transient database failure (a refused or lost connection, too many connections, a server starting up).

**What happens next**: The start waits in Converge and asks again, on a [jittered backoff](../startup/startup-pipeline#fail-closed) up to one minute, until the database answers or the start is canceled. Heavy startup work never runs without a permit because the database refused the permit query; earlier releases ran it uncapped.

**Fix**: Nothing, while the database recovers. A wait that does not end means the database is not accepting this instance's connections: check the server's connection limit and memory ([backend memory](../infrastructure/backend-memory#sizing-a-shared-server)).

---

## Connections and shared-server load

### A session role resolves to a transaction pooler {#session-role-behind-a-transaction-pooler}
{verified: WhizbangConnectionStringsTests.ASessionRoleBehindAPooler_WarnsOnceAsync, WhizbangConnectionStringsTests.ARoleThatNeedsNoSession_DoesNotWarnBehindAPoolerAsync, ConnectionLaneRegistrationTests.ThePooledLanesOnAPoolerEntry_DoNotWarn_AndSkipTheSessionReset_WhileTheSignalLaneWarnsAsync}

```text
The {Role} connection resolves to ConnectionStrings:{Name}, which Whizbang:Postgres:{Name}:TransactionPooler=true marks as behind a transaction-mode pooler. This role needs a server session (LISTEN, a held connection, an advisory lock or a schema change), which such a pooler does not keep. Point ConnectionStrings:{Key}{Suffix} or ConnectionStrings:{Key}-direct at the server directly
```

**Source**: `WhizbangConnectionStrings`, at Warning, once per host configuration and role.

**Trigger**: A role that needs a server session (Signal, Maintenance, Init or Pinned) resolved, through the [one resolution order](../configuration/configuration-reference#connection-roles), to a `ConnectionStrings` entry that `Whizbang:Postgres:<name>:TransactionPooler=true` marks as behind a transaction-mode pooler. Usually no `-direct` (or role-suffixed) string is configured, so the role fell through to the pooled `<key>`.

**What happens next**: The connection is used as resolved. Through a transaction pooler a LISTEN loses its registration, a held connection's session state does not survive, and schema work can land on another backend, so the role misbehaves rather than fails.

**Fix**: Set the key the message names, `ConnectionStrings:<key>-direct` (or the role's own suffix such as `<key>-signal` or `<key>-maintenance`), to a string that reaches the server directly or through a session-mode pooler.

---

### A maintenance lane slot stays busy {#maintenance-lane-slot-wait}
{verified: MaintenanceLaneTests.ALongWait_IsLoggedOnce_AndAWaitPastTheBound_FailsNamingTheLaneAsync, MaintenanceLaneTests.AWaitServedAfterItWasLogged_SucceedsAsync, MaintenanceLaneScopeTests.AWaitThatTimesOut_DisposesTheScope_AndPropagatesAsync}

```text
A {Slot} borrower has waited {Seconds} s for a maintenance lane slot ({Size} slots); every slot it may use is busy
No {Slot} slot of the maintenance lane came free within 10 minutes; every slot it may use stayed busy. Raise Whizbang:ConnectionLanes:MaintenanceSize (now {Size}) or look for a step that does not end.
```

**Source**: `MaintenanceLane`. The first line is a Warning, logged once per wait after 60 seconds; the second is the message of the `TimeoutException` the wait fails with after 10 minutes, which the waiting worker logs as a failed tick.

**Trigger**: On the maintainer-role holder, a role-gated worker asked for a [maintenance lane](../configuration/configuration-reference#the-maintenance-lane) slot (`Heavy` or `Light`) while every slot it may use was held: a heavy step that runs long, or a lane of one slot shared by light and heavy work.

**What happens next**: The worker retries on its next tick; nothing is lost. A light loop never waits behind a heavy step while the lane has its reserved light slot.

**Fix**: Look for the step that holds the slot (its connection is `whizbang-<instance>-maintenance-<n>` in `pg_stat_activity`). If heavy work legitimately overlaps, raise `Whizbang:ConnectionLanes:MaintenanceSize` (up to 8).

---

### A context has no maintenance lane {#context-has-no-maintenance-lane}
{verified: MultiDatabaseMaintenanceLaneTests.AContextWhoseDatabaseHasNoLane_StaysPooled_AndIsNamedOnceAsync}

```text
The {Context} context has no maintenance lane: no credential-bearing ConnectionStrings:{Name}-maintenance, {Name}-direct or {Name} reaches its database ({Database}), so its maintenance and integrity work run on the pooled connections
```

**Source**: The EF Core driver's lane binding, at Information, once per context.

**Trigger**: A host registers several `DbContext`s, and one is on a database other than the service's lane's, with no credential-bearing `ConnectionStrings:<name>-maintenance`, `<name>-direct` or `<name>` that reaches that database ([a lane per database](../configuration/configuration-reference#a-lane-per-database)).

**What happens next**: That context's maintenance and integrity work run on the pooled connections, as before. It is never bound to a lane on another database.

**Fix**: None required. To give it a lane, set `ConnectionStrings:<name>-maintenance` (or `<name>-direct`) to a credential-bearing string that reaches its database.

---

### The Dapper driver's named connection entry is not configured {#dapper-named-connection-not-configured}
{verified: DapperMaintenanceLaneTests.ANamedConnection_ThatIsNotConfigured_IsRefusedAsync}

```text
No connection string is configured under ConnectionStrings:{name}, which the Whizbang Dapper driver was registered with.
```

**Source**: `AddWhizbangPostgres(configuration, "<name>", ...)`, as an `InvalidOperationException` at registration.

**Trigger**: The Dapper driver was registered over a named entry ([the Dapper lane](../configuration/configuration-reference#the-dapper-lane)) that is missing or blank.

**Fix**: Configure `ConnectionStrings:<name>`, or register with the name of an entry that exists.

---

### No maintenance lane {#no-maintenance-lane}
{verified: MaintenanceLaneIntegrationTests.WithNoCredentialBearingString_ThereIsNoLane_AndMaintenanceStaysOnThePooledPathAsync}

```text
No maintenance lane: no credential-bearing connection string resolves for the maintenance role (ConnectionStrings:<key>-maintenance, <key>-direct or <key>), so maintenance and integrity work run on the pooled connections
```

**Source**: The Postgres driver's lane registration, at Information, once.

**Trigger**: No connection string carrying credentials resolves for the maintenance role, for example a service that builds its data source in code with a token provider.

**What happens next**: Maintenance and integrity work run on the pooled connections, as before the lane, and leave their compiled functions in pooled backends ([backend memory](../infrastructure/backend-memory#recycling-a-lane-connection)).

**Fix**: None required. To get the lane, configure `ConnectionStrings:<key>-maintenance` (or `<key>-direct`) with a string that carries its credentials.

---

### Heavy work deferred {#heavy-work-deferred}
{verified: HeavyWorkAdmissionTests.ARequestThatCannotBeAdmittedWithinItsWait_IsDeferredWithoutWaitingPastItAsync, HeavyMaintenanceStepTests.ADeferredHeavyStep_IsSkippedForThePass_SaysSo_AndTheNextStepRunsAsync, IntegrityAuditWorkerBranchCoverageTests.RunAuditOnce_AServerTooBusyForHeavyWork_DefersTheCoverageWalkAsync, HeavyStepStartupDeferralTests.AHeavyStep_FirstRunsOnTheDrawnPass_AndEveryPassAfterAsync}

```text
Heavy work {Kind} deferred: the database server is busy ({Heavy} heavy connection(s) of {MaxConcurrent} allowed, {Backends} backend(s) of {Limit} allowed); it runs on a later cycle
Maintenance {Work} deferred to a later cycle: the database server is too busy for heavy work ({Kind})
Perspective coverage audit deferred to the next audit: the database server is too busy for heavy work
Heavy maintenance step {Step} put off on pass {Pass} after the start, so a fleet started together does not catch up at once
```

**Source**: The [server-wide admission of heavy work](../infrastructure/storage-maintenance#server-wide-admission-of-heavy-work) (Information), the maintenance worker (Information; the last line at Debug) and the integrity audit worker (Information, event id 101).

**Trigger**: The server already runs `Whizbang:HeavyWork:MaxConcurrent` pieces of heavy work across all its databases, or its backends are at `MaxBackendShare` of `max_connections`, for longer than `MaxWait`; or, for the last line, a heavy step on an early pass after a start.

**What happens next**: The work does not run this cycle and is asked for again on its next one. A deferred reap scan reads nothing, so the reap deletes nothing that cycle.

**Fix**: Nothing, if it clears. If heavy work is deferred cycle after cycle, the server is persistently busy: raise `MaxConcurrent` on every service that shares it (the number is server-wide), or add capacity.

---

### A heavy-work connection's name could not be reset {#heavy-work-name-reset-failed}
{verified: HeavyWorkAdmissionTests.ALeaseWhoseConnectionWasLost_IsStillReleased_AndTheFailureLoggedAsync}

```text
Resetting the name of the connection that held heavy work {Kind} failed; a connection the admission opened is closed, a maintenance lane slot's keeps the name until the slot recycles it
```

**Source**: The server-wide admission of heavy work, at Warning, with the failure attached.

**Trigger**: Releasing a heavy-work lease runs `RESET application_name` before the connection goes back to its pool, and that statement failed, usually because the connection was lost.

**What happens next**: A connection the admission opened is closed all the same, and its name goes with its backend. A maintenance lane slot's connection belongs to its slot, so it keeps the name until the slot recycles it (after the heavy cycle, or at its lifetime cap), and is counted as heavy work until then.

**Fix**: Nothing; look at why the connection was lost if it repeats.

---

### A handler of the partition handover worker's PassCompleted event threw {#handover-pass-handler-threw}
{verified: PartitionHandoverWorkerLoopTests.AHandlerOfThePassCompletedEventThatThrows_NeverStopsTheWorkerAsync}

```text
A handler of the partition handover worker's PassCompleted event threw; the worker carries on
```

**Source**: `PartitionHandoverWorker`, event id 5, at Warning, with the handler's exception attached.

**Trigger**: Code subscribed to the worker's [`PassCompleted` event](../../fundamentals/work-coordinator/partition-assignment#when-the-handover-worker-asks) threw.

**What happens next**: Nothing is lost: the worker goes on, and the handlers after the one that threw are still told.

**Fix**: Fix the handler. A handler runs on the worker's loop, so keep it quick and let it not throw.

---

### The partition handover backstop is not positive {#handover-backstop-not-positive}
{verified: PartitionAssignerTests.Validate_ANonPositiveHandoverBackstop_IsRefusedAsync, PartitionHandoverWorkerLoopTests.ABackstopThatIsNotPositive_IsRefusedAsync}

```text
PartitionAssigner.HandoverBackstop must be positive.
```

**Source**: `PartitionAssignerOptions` validation, as an `InvalidOperationException` when the host starts.

**Trigger**: [`Whizbang:Database:PartitionAssigner:HandoverBackstop`](../configuration/configuration-reference#partition-assigner) set to zero or less.

**What happens next**: The host fails at start.

**Fix**: Set a positive duration, or remove the key to take the default, one minute.

---

### A database's name could not be read for its reading windows {#sample-windows-database-name-unreadable}
{verified: PendingReclamationSamplerTests.ADatabaseNameThatCannotBeRead_IsLogged_AndTheReadingStillRunsAsync, EventTypeBytesSamplerTests.ADatabaseNameThatCannotBeRead_IsLogged_AndTheSampleStillRunsAsync}

```text
The database's name could not be read, so its sample windows are phased as an unnamed database's
```

**Source**: `PendingReclamationSampler` and `EventTypeBytesSampler`, at Warning, with the failure attached.

**Trigger**: The sampler could not read `current_database()` when it started, to [phase its windows](../observability/metrics#when-the-readings-run).

**What happens next**: The reading still runs, in windows phased as an unnamed database's; it may then share its windows with other such databases on the server.

**Fix**: Nothing, if it was a moment of unavailability. If it repeats, check that the service's connection reaches its database at start.

### A table was not rewritten, or its index is damaged {#squeeze-damaged-index}
{verified: UnwrittenDefaultIndexTests.ATableWhoseLockIsNotHad_IsLeftForALaterCycleAsync, UnwrittenDefaultIndexTests.AServerThatRefusesThePlugin_IsReportedWithWhatToSetAsync, UnwrittenDefaultIndexTests.ASqueezeThatDidNotRun_KeepsTheRequest_AndVouchesForNoIndexAsync, UnwrittenDefaultIndexTests.ASqueezeThatStillDamagesAnIndex_IsRepaired_AndNotRepeatedAsync, DamagedIndexRepairStepTests.RowsUnderOneKeyThatNoEventsCanResolve_AreReportedAndLeftAsync, DamagedIndexRepairStepTests.AStreamThatCannotBeReplayed_KeepsBothRowsAsync, DamagedIndexRepairStepTests.WhenTheRebuildThatConfirmsTheRowFails_ItWarnsAsync}

| Message (Warning) | What to do |
|---|---|
| `Table {Table} was not rewritten: it has a column default PostgreSQL never wrote into its older rows, and the brief exclusive lock that makes it safe to squeeze was not free within ...` | Nothing if it was a moment of load; a later cycle tries again. If it repeats, look for a transaction that stays open on the table |
| `Table {Table} was not rewritten: output_plugin_libraries is '{Value}', and the server lets pg_squeeze decode changes only when it lists pg_squeeze ...` (or `the server refused pg_squeeze as an output plugin ...`) | [Add pg_squeeze to the setting](../infrastructure/storage-maintenance#output-plugin-libraries) |
| `Table {Table} was not rewritten: pg_squeeze returned without rewriting it, as it does while another squeeze is running in this database ...` | Nothing; a later cycle tries again |
| `Table {Table} was not rewritten: pg_squeeze rewrote it and left blank index entries although it had been made safe first: ...`, then `... an earlier squeeze left blank entries in its index {Index} ...` | [Read the record and allow the table again](../infrastructure/storage-maintenance#squeeze-stops) |
| `Index repair: {Index} on {Table} was damaged by a table rewrite (...) and has been rebuilt` | Nothing; it is repaired |
| `Index repair: {Index} on {Table} is damaged (...) and was not rebuilt: lookups by its full key can miss rows. ...` | [Resolve the rows by hand](../infrastructure/storage-maintenance#damaged-index-by-hand) |
| `Index repair: stream {Stream} of {Perspective} holds two rows under one key in {Table} and could not be rebuilt from its events, so both rows are kept` | The same. An exception logged before it says why a rebuild failed |
| `Index repair: stream {Stream} of {Perspective} has one row in {Table} again, but the rebuild that confirms its content did not succeed; rebuild the stream` | [Rebuild the stream](../../fundamentals/perspectives/rebuild) |
| `Index repair: the rebuild of {Index} on {Table} gave up: a lock wait passed ...` (or `failed`) | Nothing at first; a later cycle tries again. The first names the sessions it waited on |

**Source**: The PostgreSQL work coordinators (`Table ... was not rewritten`) and `DamagedIndexRepairStep` (`Index repair: ...`), on the holder of the maintainer duty.

**Trigger**: A pg_squeeze rewrite that could not run, or an index that one left with [blank entries](../infrastructure/storage-maintenance#blank-index-entries).

**What happens next**: The table stays queued, or the index stays reported, until a later cycle succeeds. The `index-integrity` health component reads `Degraded` while a damaged index is left.

---

## Configuration

### A connection lane, availability, heavy-work or reading setting out of range {#shared-server-setting-out-of-range}
{verified: ConnectionLaneOptionsTests.ASizeOutsideItsRange_IsRefusedNamingItsKeyAsync, ConnectionLaneOptionsTests.ANegativeLifetime_IsRefusedNamingItsKeyAsync, DatabaseAvailabilityTests.Validator_RefusesValuesNoBackoffCouldHonor_NamingTheKeyAsync, HeavyWorkOptionsTests.ASettingNoAdmissionCouldHonor_IsRefusedNamingItsKeyAsync, DatabaseAvailabilityWiringTests.SchemaInitializationOptions_ACeilingBelowTheDelay_IsRefusedAsync, TableStatisticsRegistrationTests.AValueNoReadingCouldHonor_IsRefusedNamingItsKeyAsync, FirstPassJitterValidationTests.TheFirstPassJitter_IsAShareOfTheIntervalAsync, RetentionSettingsValidationTests.AnEphemeralReapScanBatchBelowOne_IsRejectedByNameAsync}

```text
Whizbang:ConnectionLanes:{Key} must be between {Min} and {Max}; it is {Value}.
Whizbang:ConnectionLanes:MaxLifetimeSeconds must be 0 (no cap) or more seconds; it is {Value}.
Whizbang:DatabaseAvailability:InitialBackoff must be greater than zero; it is {Value}.
Whizbang:DatabaseAvailability:MaxBackoff must be at least InitialBackoff; it is {Value}.
Whizbang:DatabaseAvailability:RefusalFloor must not be negative; it is {Value}.
Whizbang:HeavyWork:MaxConcurrent must be at least 1; it is {Value}.
Whizbang:HeavyWork:MaxBackendShare must be greater than 0 and at most 1; it is {Value}.
Whizbang:HeavyWork:RetryDelay must be greater than zero; it is {Value}.
Whizbang:HeavyWork:MaxWait must not be negative; 00:00:00 asks once; it is {Value}.
Whizbang:HeavyWork:StartupDeferralPasses must not be negative; 0 runs heavy steps from the first pass; it is {Value}.
Whizbang:SchemaInitialization:InitRetryDelay must not be negative; 00:00:00 retries at once; it is {Value}.
Whizbang:SchemaInitialization:InitRetryMaxDelay must be at least InitRetryDelay; it is {Value}.
Whizbang:TableStatistics:EventTypeSampleMaxRows must be at least 1; it is {Value}.
Whizbang:TableStatistics:SampleJitter must be from 0 to 0.5, a share of the interval; it is {Value}.
Whizbang:Workers:Maintenance:FirstPassJitter must be from 0 to 1 (a share of IntervalMinutes); it is {Value}.
Whizbang:Ephemeral:ReapScanBatchSize must be 1 or greater (was {Value}); it sets wh_settings.ephemeral_reap_scan_batch_size, and a batch below one reads no pointer, so the reap scans never offer a body.
```

**Source**: The options validators of [`Whizbang:ConnectionLanes`](../configuration/configuration-reference#connection-lanes), [`Whizbang:DatabaseAvailability`](../configuration/configuration-reference#databaseavailabilityoptions), [`Whizbang:HeavyWork`](../configuration/configuration-reference#heavyworkoptions), [`Whizbang:SchemaInitialization`](../configuration/configuration-reference#schemainitializationoptions), [`Whizbang:TableStatistics`](../configuration/configuration-reference#tablestatisticsoptions), [`Whizbang:Workers:Maintenance`](../configuration/configuration-reference#maintenanceworkeroptions) and [`Whizbang:Ephemeral`](../configuration/configuration-reference#ephemeraloptions), as an `OptionsValidationException`.

**Trigger**: A key set outside the range its configuration reference row gives.

**What happens next**: The host fails at start (`DatabaseAvailability` on its first read), and every failing key of the section is listed at once; nothing runs with the broken value.

**Fix**: Set the key inside its range, or remove it to take the default.

---

### The pair guard's alert threshold is not positive {#pair-guard-alert-threshold-not-positive}
{verified: IntegrityCheckOptionsTests.Validate_ALimitBelowItsFloor_FailsNamingTheKeyAsync}

```text
Whizbang:StreamIntegrity:PairGuard:HaltedAlertAfter must be positive (was 00:00:00); it is how long a service pair may stay halted before the guard alerts, and an empty threshold alerts on every halt, including the brief ones every rollout makes (#2362).
```

**Source**: `StreamIntegrityOptionsValidator`, through the options pipeline (`ValidateOnStart`), as an `OptionsValidationException`.

**Trigger**: [`PairGuard:HaltedAlertAfter`](../../resilience/stream-integrity#the-pair-guard) set to zero or less.

**Fix**: Set a positive duration, such as the default `02:00:00`. Choose one longer than a normal rollout of the services that exchange events, so only a rollout that did not finish raises the alert.

### An origin position fill setting below one {#origin-position-fill-setting-below-one}
{verified: OriginPositionFillOptionsTests.OriginPositionFill_BoundsBelowTheirFloor_FailNamingTheKeyAsync}

```text
Whizbang:StreamIntegrity:OriginPositionFill:UnknownAnswersBeforeResolution must be at least 1 (was 0); it is how many unknown answers resolve an event, and a bound below one would resolve an event no origin was asked about (#2818).
Whizbang:StreamIntegrity:OriginPositionFill:UnknownAnswersBeforePlacement must be at least 1 (was 0); it is how many unknown answers let a digest place an event, and a bound below one would place an event its origin may be about to position (#3343).
Whizbang:StreamIntegrity:OriginPositionFill:CatchUpBacklog must be at least 1 (was 0); it is the backlog of one origin at which a cycle catches up, and a mark below one catches up on every cycle (#2817).
Whizbang:StreamIntegrity:OriginPositionFill:CatchUpMaxBatchesPerCycle must be at least 1 (was 0); it bounds the position requests one catching-up cycle sends, and a bound below one sends none (#2817).
Whizbang:StreamIntegrity:OriginPositionFill:CatchUpTarget must be positive (was 00:00:00); it is the time a catching-up backlog is sized to drain in, and an empty target cannot size a cycle (#2862).
Whizbang:StreamIntegrity:OriginPositionFill:MaxRowsReadPerBatch must be at least 1 (was 0); it bounds the held rows one position request's batch reads, and a bound below one reads none (#2862).
Whizbang:StreamIntegrity:OriginPositionFill:MaxPlacementAsksPerCycle must be at least 1 (was 0); it bounds the verified-placement asks one maintenance cycle sends, and a bound below one sends none (#2979).
Whizbang:StreamIntegrity:OriginPositionFill:SurplusAskMaxEventsPerBucket must be at least 1 (was 0); it bounds the events of a sealed epoch's surplus bucket the origin is asked about, and a bound below one asks about none (#3266).
```

**Source**: `StreamIntegrityOptionsValidator`, through the options pipeline (`ValidateOnStart`), as an `OptionsValidationException`.

**Trigger**: [`OriginPositionFill:UnknownAnswersBeforeResolution`](../../resilience/stream-integrity#an-event-the-origin-never-stored-is-resolved), [`UnknownAnswersBeforePlacement`](../../resilience/stream-integrity#a-digest-places-a-held-event-after-one-unknown-answer), [`CatchUpBacklog` or `CatchUpMaxBatchesPerCycle`](../../resilience/stream-integrity#catching-up-a-large-backlog), [`MaxRowsReadPerBatch`](../../resilience/stream-integrity#filling-missing-origin-positions), [`MaxPlacementAsksPerCycle`](../../resilience/stream-integrity#an-event-purged-before-its-position-was-kept-is-placed-by-verification) or [`SurplusAskMaxEventsPerBucket`](../../resilience/stream-integrity#an-event-the-origin-lost) set below 1, or [`CatchUpTarget`](../../resilience/stream-integrity#catching-up-a-large-backlog) set to zero or less.

**Fix**: Set 1 or more (a positive time for `CatchUpTarget`), or remove the key to take the default (3, 1, 10,000, 400, 2,000, 10, 5,000 and `02:00:00`). To turn catching up off, set `CatchUpMaxBatchesPerCycle` to `MaxBatchesPerCycle` rather than below one.

### An origin position fill backoff factor that does not grow the wait {#origin-position-fill-backoff-factor-not-above-one}
{verified: OriginPositionFillOptionsTests.OriginPositionFill_ABackoffFactorThatDoesNotGrowTheWait_FailsNamingTheKeyAsync}

```text
Whizbang:StreamIntegrity:OriginPositionFill:UnknownRecheckBackoffFactor must be a finite number greater than 1 (was 1); it is how fast the wait grows between asks about an event its origin keeps answering unknown, and a factor of 1 or less asks it again every recheck interval without end (#3015).
```

**Source**: `StreamIntegrityOptionsValidator`, through the options pipeline (`ValidateOnStart`), as an `OptionsValidationException`.

**Trigger**: [`OriginPositionFill:UnknownRecheckBackoffFactor`](../../resilience/stream-integrity#an-event-the-origin-keeps-answering-unknown-backs-off) set to 1 or less, to `NaN`, or to infinity.

**Fix**: Set a finite number greater than 1, or remove the key to take the default of 2 (the wait doubles with each unknown answer past the bound).

### The integrity health report's interval is not positive {#integrity-health-log-interval-not-positive}
{verified: IntegrityHealthLogOptionsTests.HealthLog_AnIntervalThatIsNotPositive_FailsNamingTheKeyAsync}

```text
Whizbang:StreamIntegrity:HealthLog:Interval must be positive (was 00:00:00); it is how often the integrity health report is logged in full, and an empty interval logs it on every maintenance tick (#3164).
```

**Source**: `StreamIntegrityOptionsValidator`, through the options pipeline (`ValidateOnStart`), as an `OptionsValidationException`.

**Trigger**: [`HealthLog:Interval`](../../resilience/stream-integrity#health-report-configuration) set to zero or less.

**Fix**: Set a positive duration, or remove the key to take the default of `01:00:00`. To stop the report, set `HealthLog:Enabled` to `false` instead.

### A legacy composite child setting out of range {#legacy-composite-child-setting-out-of-range}
{verified: LegacyCompositeChildOptionsTests.LegacyCompositeChildren_ABoundOutsideItsRange_FailsNamingTheKeyAsync, LegacyCompositeChildOptionsTests.LegacyCompositeChildren_AtTheirBounds_AreValidAsync}

```text
Whizbang:StreamIntegrity:LegacyCompositeChildren:MaxRowsRead must be at least 1 (was 0); it is the rows one identification of legacy composite children reads of each source, and a bound below one reads none (#3184).
Whizbang:StreamIntegrity:LegacyCompositeChildren:SampleSize must be from 0 to 100 (was 101); it is the ids each group of legacy composite children names (#3184).
```

**Source**: `StreamIntegrityOptionsValidator`, through the options pipeline (`ValidateOnStart`), as an `OptionsValidationException`.

**Trigger**: [`LegacyCompositeChildren:MaxRowsRead`](../../resilience/legacy-composite-children#configuration) set below 1, or `SampleSize` set below 0 or above 100.

**Fix**: Set a value in range, or remove the key to take the default (10,000 and 5).

### An epoch's answer came in more than one chunk {#epoch-answer-over-one-chunk}
{verified: IntegrityManifestReceptorTests.ManifestReceptor_AnAnswerFromAnOriginThatPredatesAssembly_IsNotCertified_AndStopsTheSealForItsOwnReasonAsync, TwoServiceChunkedEpochTests.AnOriginThatPredatesAssembly_LeavesTheSealAtTheEpoch_AndTheStopSaysWhyAsync, IntegrityHealthLogTests.AnEpochAnswerOverOneChunkStop_IsNamedAsSuch_WithWhatToRaiseAsync}

```text
Integrity vs origin 'orders-svc': the window [100000, 200000) matched, but its answer came in 2 manifest chunks holding 640 digests (blank: the origin does not say) and cannot be certified from them: the origin predates answers assembled across chunks, a chunk was split further to fit the transport, or an earlier answer for the window never had every chunk compared. The seal stops there (epoch_answer_over_one_chunk); upgrade the origin, or raise Whizbang:StreamIntegrity:MaxDigestsPerManifest on it above the digest count while one answer still fits a transport message (#3293)
```

**Source**: `IntegrityManifestReceptor`, at Information, with the seal stop `epoch_answer_over_one_chunk` it records for the
[integrity health report](../../resilience/stream-integrity#health-report-reasons) (whose line 31640 then reads "The seal
stops because the window it stands at matched, but the origin's answer for it came in more than one manifest chunk ...").

**Trigger**: A type-level audit window the seal stands at, one sealed epoch richer than one manifest chunk, matched in a
chunk that cannot [complete its answer](../../resilience/stream-integrity#an-answer-in-several-chunks-is-assembled): the
origin runs a release before #3293 and names no answer, a chunk was split further to fit the transport limit, or an
earlier answer for the same window never had every chunk compared (declined at the compare gate, or compared by an
instance on an earlier release).

**Fix**: Upgrade the origin (and every instance of this service). Until then, raise
`Whizbang:StreamIntegrity:MaxDigestsPerManifest` on the origin above the digest count the line names, for every consumer
it answers; that helps only while one answer still fits a transport message. On two current releases a lasting stop
means chunks are declined at the compare gate: read the `compares_declined` counter.

### Integrity halted for a service pair {#integrity-pair-halted}
{verified: IntegrityPairGuardTests.Admit_ADifferentSharedType_HaltsWithOneErrorNamingBothSidesAndTheTypeAsync, TwoServicePairGuardTests.ASharedTypesRulesDiffer_ThePairIsHaltedOnBothSides_WithTheReason_AndResumesOnceTheyMatchAsync}

```text
Integrity halted for the pair with 'orders-svc' (this service is the Consumer): type_rules. This service runs rule semantics 1, eligibility SQL 1, fingerprint 3f9c0a7e1b2d4c58; the peer runs 1, 1, 8d21e6b04f7a9c13. Types whose rules differ: [Contracts.OrderPlaced]. Nothing is compared, repaired or redelivered for the pair until its rules match; it resumes on its own
```

**Source**: `IntegrityPairGuard`, logged at Error once per halt (and again only when the reason or the differing types change), beside the `pair_halts` counter and the `pair_state` gauge.

**Trigger**: Two services that exchange events apply different [eligibility rules](../../resilience/stream-integrity#rule-fingerprint) to a type they share, under the highest rules version both support (`type_rules`), or one of them runs a release that predates the fingerprint (`no_fingerprint`). Expected briefly during a rolling deployment. Two services that only run different rules versions are not halted: they compare under the highest version both support, and pause only when they share none ([integrity paused for a service pair](#integrity-pair-paused)).

**Fix**: Nothing, during a rollout: the pair resumes on its own once both run the same release. If it lasts, the Critical alert after [`PairGuard:HaltedAlertAfter`](../configuration/configuration-reference) follows: align the two services' releases, or the declarations of the named types (for example `[Ephemeral]` or `[Superseding]` on one side only).

### Integrity paused for a service pair {#integrity-pair-paused}
{verified: IntegrityPairGuardTests.Admit_APeerSharingNoRulesVersion_IsPausedWithAWarning_NotHaltedAsync, TwoServiceRuleNegotiationTests.APeerOnADroppedVersion_PausesThePairCleanly_AndItResumesOnceThePeerRunsTheFloorAsync, TwoServiceCutUnderPairGuardTests.AConsumerOnTheSemanticsBeforeCutsCarried_SharesNoVersion_PausesThePair_AndAPurgeThere_IsNeverRepairedAsync}

```text
Integrity paused for the pair with 'orders-svc' (this service is the Consumer): the two services share no rules version (no_shared_version). This service supports semantics 4, eligibility SQL 1..2; the peer supports semantics 2..3, eligibility SQL 1..2, so the peer must upgrade. Nothing is compared, repaired or redelivered for the pair until they share a version, and it resumes on its own
```

**Source**: `IntegrityPairGuard`, log event 6, at Warning once per pause, beside the `pair_rules_version_pauses` counter and the `paused` state of the `pair_state` gauge. Past `PairGuard:HaltedAlertAfter` it is followed by one "still paused" Warning (event 7) and `pair_rules_version_pause_alerts`, never the Critical halt alert.

**Trigger**: The two services' supported [rules versions](../../resilience/stream-integrity#rule-version-negotiation) share no version on an axis (one runs a release older than the other's floor; since rule semantics 4 every release that runs semantics 2 or 3 is below the floor, see [rule semantics 4 and the version floor](../../resilience/stream-integrity#rule-semantics-4-and-the-version-floor)), or the peer claims a version without the type hashes in its form. The message names both ranges and which side must upgrade. A service on a release from #2588 up to #2615 logs its older form of this line ("the two services run different rules versions") for the first ask a newer peer sends after the newer one starts, before that peer learns its version; the next ask resumes the pair, and nothing needs doing.

**Fix**: Upgrade the side the message names. The pair resumes on its own with the first message after the two share a version.

### A sealing or seal re-check setting below its floor {#sealing-setting-below-its-floor}
{verified: IntegrityCheckOptionsTests.Validate_ALimitBelowItsFloor_FailsNamingTheKeyAsync, IntegrityCheckOptionsTests.Validate_TheDefaults_SucceedAsync}

```text
Whizbang:StreamIntegrity:Sealing:EpochWidth must be at least 1 (was 0); it is how many sequence positions one sealed epoch covers, and an epoch below one position covers nothing (#2353).
Whizbang:StreamIntegrity:Sealing:MaxClosuresPerCycle must be at least 1 (was 0); it bounds the epochs one maintenance cycle seals, ...
Whizbang:StreamIntegrity:SealRecheck:MaxEpochsPerRun must be at least 1 (was 0); it bounds the epochs one re-check run recomputes, ...
Whizbang:StreamIntegrity:SealRecheck:Lookback must be positive (was 00:00:00); it is how far back, by seal time, the re-check reaches, ...
Whizbang:StreamIntegrity:SealRecheck:RecheckEvery must be positive (was 00:00:00); it is how often one epoch may be re-checked, ...
```

**Source**: `StreamIntegrityOptionsValidator`, through the options pipeline (`ValidateOnStart`), as an `OptionsValidationException`.

**Trigger**: A key under [`Sealing` or `SealRecheck`](../../resilience/stream-integrity#sealing-and-rechecks) set below its floor.

**What happens next**: The host fails at start; nothing runs with the broken value. Every failing key is listed at once.

**Fix**: Set the key to a value at or above its floor, or remove it to use the default.

---

### An operational retention setting below its floor {#operational-retention-setting-below-its-floor}
{verified: OperationalRetentionOptionsTests.Validate_AValueBelowItsFloor_FailsNamingTheKeyAsync, OperationalRetentionOptionsTests.TheValidator_IsCheckedAtHostStartAsync}

```text
Whizbang:OperationalRetention:Default must be positive (was 00:00:00); a record that rests for no time is removed as it is written.
Whizbang:OperationalRetention:<Category> must be positive when set (was -00:00:01); leave it unset to use Whizbang:OperationalRetention:Default.
Whizbang:OperationalRetention:BatchSize must be at least 1 (was 0); a batch below one removes nothing.
Whizbang:OperationalRetention:MaxBatchesPerCycle must be at least 1 (was 0); a cycle below one batch removes nothing.
```

**Source**: `OperationalRetentionOptionsValidator`, through the options pipeline (`ValidateOnStart`), as an `OptionsValidationException`.

**Trigger**: A key under [`Whizbang:OperationalRetention`](../infrastructure/operational-retention#configuration) set below its floor.

**What happens next**: The host fails at start; the operational retention sweep never runs with the broken value.

**Fix**: Set the key to a positive duration (or a count of at least 1), or remove a category override to use the default.

### A stream lifecycle count that is not a whole number of 1 or more {#stream-lifecycle-whole-number}

{verified: StreamLifecycleOptionsBinderTests.MaxRestoresForWaitingAppends_ThatCannotBeUsed_IsRefusedNamingTheKeyAsync}

```text
Whizbang:StreamLifecycle:MaxRestoresForWaitingAppends is '{value}'; it must be a whole number of 1 or more.
Whizbang:StreamLifecycle:SweepBatchSize is '{value}'; it must be a whole number of 1 or more.
```

**Source**: The stream lifecycle binder (`ArchiveOptionsBinder`), as an `InvalidOperationException` when the host starts.

**Trigger**: [`Whizbang:StreamLifecycle:MaxRestoresForWaitingAppends`](../configuration/configuration-reference.md#archive-and-stream-lifecycle-options) or `SweepBatchSize` set to zero, a negative number, a sign, a fraction or text.

**What happens next**: The host fails at start; no maintenance cycle runs with the unusable value.

**Fix**: Set the key to a whole number of 1 or more, or remove it to use the default (3 restores; 500 streams).

---

### A squeeze or damaged-index setting out of range {#squeeze-setting-out-of-range}
{verified: PgSqueezeTableRewriterTests.TheLockTimeout_IsValidatedAsync, DamagedIndexRepairStepTests.TheStreamsPerCycle_DefaultTo100_BindFromConfiguration_AndAreValidatedAsync}

```text
Whizbang:Workers:Maintenance:SqueezeLockTimeout must be positive and at most 2147483647 milliseconds (was {Value}); zero would let the lock wait, and every statement queued behind it, last as long as an open transaction does.
Whizbang:Workers:Maintenance:DamagedIndexStreamsPerCycle must be 0 (rebuild none) or more; it is {Value}.
```

**Source**: `MaintenanceWorkerOptionsValidator`, as an `OptionsValidationException`.

**Trigger**: [`SqueezeLockTimeout` or `DamagedIndexStreamsPerCycle`](../configuration/configuration-reference#maintenanceworkeroptions) set outside its range.

**What happens next**: The host fails at start; no maintenance cycle runs with the unusable value.

**Fix**: Set the key inside its range, or remove it to take the default (2 seconds; 100 streams).

### A receive-liveness time out of range {#receive-liveness-setting-out-of-range}
{verified: ReceiveLivenessWatchdogTests.Constructor_BusyCheckIntervalNotPositive_ThrowsNamingTheOptionAsync, ReceiveLivenessWatchdogTests.Constructor_MaxRecoveryDelayNotPositive_ThrowsNamingTheOptionAsync, ReceiveLivenessWatchdogTests.Constructor_RecoverySpreadNegative_ThrowsNamingTheOptionAsync}

```text
options.ReceiveLivenessBusyCheckInterval ('00:00:00') must be greater than '00:00:00'. (Parameter 'options.ReceiveLivenessBusyCheckInterval')
options.ReceiveLivenessMaxRecoveryDelay ('00:00:00') must be greater than '00:00:00'. (Parameter 'options.ReceiveLivenessMaxRecoveryDelay')
options.ReceiveLivenessRecoverySpread ('-00:00:01') must be greater than or equal to '00:00:00'. (Parameter 'options.ReceiveLivenessRecoverySpread')
```

**Source**: The [receive-liveness watchdog](../../messaging/transports/azure-service-bus.md#receive-liveness), as an `ArgumentOutOfRangeException` when the Azure Service Bus transport is created.

**Trigger**: `ReceiveLivenessBusyCheckInterval` or `ReceiveLivenessMaxRecoveryDelay` is zero or negative, or `ReceiveLivenessRecoverySpread` is negative. Nothing is checked while the watchdog is off.

**What happens next**: The transport is not created, so the service does not receive.

**Fix**: Set a longer `ReceiveLivenessBusyCheckInterval` to check less often. Set `ReceiveLivenessRecoverySpread` to `00:00:00` for no spread. Remove a key to take its default (5 minutes, 1 hour, 2 minutes).

---

## Build-time diagnostics (WHIZ###)

Compile-time errors, warnings and notices from Whizbang's source generators and analyzers use `WHIZ###` IDs and surface in build output and the IDE, not at runtime. Every ID has its own page; each ID means one thing. WHIZ060 to WHIZ063 are also covered together on the [Serializable Property Analyzer](serializable-property-analyzer.md) page. Thirteen IDs are **retired** and never reused. Ten (WHIZ003, WHIZ005, WHIZ020, WHIZ023, WHIZ042, WHIZ050, WHIZ051, WHIZ052, WHIZ057 and WHIZ803) were declared but never reported and are no longer in the generator package. WHIZ017 was reported until #1905 made the case it warned about impossible, and is no longer reported. WHIZ810 was reported until dictionary members became supported ([Dictionary Members](../../fundamentals/perspectives/dictionary-members.md)), and its analyzer is removed. WHIZ611, a repository check on channel waits raced in `Task.WhenAny`, was folded into WHIZ612, which covers every wait. Their pages explain what each described; delete any suppression of them.

WHIZ600 to WHIZ699 are checks on the Whizbang repository's own code and tests and never ship in a package; they have pages like every other ID and are listed together in [Repository Checks and Diagnostic IDs](../../../contributors/repository-checks.md), with the registry every new ID is taken from.

| ID | Severity | Page |
|---|---|---|
| WHIZ001 | Info | [Receptor Discovered](whiz001.md) |
| WHIZ002 | Info | [No Message Handlers Found](whiz002.md) |
| WHIZ003 | Retired | [Invalid Receptor Implementation](whiz003.md) (retired: never reported, ID never reused) |
| WHIZ004 | Info | [Command Stream ID Discovered](whiz004.md) |
| WHIZ005 | Retired | [Stream ID Must Be Guid](whiz005.md) (retired: never reported, ID never reused) |
| WHIZ006 | Warning | [Multiple Stream ID Attributes](whiz006.md) |
| WHIZ007 | Info | [Perspective Discovered](whiz007.md) |
| WHIZ008 | Warning | [Perspective Model Size Warning](whiz008.md) |
| WHIZ009 | Warning | [Missing StreamId Attribute](whiz009.md) |
| WHIZ010 | Info | [StreamId Discovered](whiz010.md) |
| WHIZ011 | Info | [JSON Serializable Type Discovered](whiz011.md) |
| WHIZ012 | Info | [Perspective Invoker Routing Generated](whiz012.md) |
| WHIZ013 | Error | [GenerateStreamId requires a settable StreamId](whiz013.md) |
| WHIZ014 | Warning | [Receptor May Not Be Constructible by Dependency Injection](whiz014.md) |
| WHIZ015 | Warning | [Generic Message Types Are Not Supported](whiz015.md) |
| WHIZ016 | Warning | [Stream ID Override Has Nothing to Override](whiz016.md) |
| WHIZ017 | Retired | [Stream ID Generation Opt-Out Cannot Hold Across Assemblies](whiz017.md) (retired in #1905: the opt-out now holds across assemblies, ID never reused) |
| WHIZ018 | Error | [Stream ID Inherits From A Type That Is Not A Strong ID](whiz018.md) |
| WHIZ019 | Error | [InheritFrom On A Stream ID That Is Not A Strong ID](whiz019.md) |
| WHIZ020 | Retired | [WhizbangId Discovered](whiz020.md) (retired: never reported, ID never reused) |
| WHIZ021 | Warning | [WhizbangId Must Be Partial](whiz021.md) |
| WHIZ022 | Info | [Topic Filter Discovered](whiz022.md) |
| WHIZ023 | Retired | [Enum Filter No Description](whiz023.md) (retired: never reported, ID never reused) |
| WHIZ024 | Warning | [Duplicate WhizbangId Type Name](whiz024.md) |
| WHIZ025 | Warning | [TopicFilter On Non-Command](whiz025.md) |
| WHIZ026 | Info | [No Topic Filters Found](whiz026.md) |
| WHIZ027 | Info | [Perspective Runner Generated](whiz027.md) |
| WHIZ028 | Info | [Perspective Runner Registry Generated](whiz028.md) |
| WHIZ029 | Warning | [WhizbangId AcceptAnyVersion Disagrees](whiz029.md) |
| WHIZ030 | Error | [Perspective Event Missing StreamId](whiz030.md) |
| WHIZ031 | Error | [Multiple StreamId Attributes](whiz031.md) |
| WHIZ032 | Error | [Perspective Name Collision](whiz032.md) |
| WHIZ033 | Warning | [Perspective Model Missing StreamId](whiz033.md) |
| WHIZ034 | Warning | [InheritFrom Lists The Stream ID's Own Type](whiz034.md) |
| WHIZ035 | Warning | [IHasStreamId Is Written Instead Of A Strong-ID Stream ID](whiz035.md) |
| WHIZ036 | Error | [Stream ID Is Ambiguous](whiz036.md) |
| WHIZ037 | Warning | [A Constructed Or Parsed Guid Flows Into An Id](whiz037.md) |
| WHIZ038 | Error | [Saga Declares No Abandon Timeframe](whiz038.md) |
| WHIZ039 | Error | [WhizbangId AcceptAnyVersion With Versions](whiz039.md) |
| WHIZ040 | Info | [User Service Discovered](whiz040.md) |
| WHIZ041 | Info | [Abstract Class Skipped](whiz041.md) |
| WHIZ042 | Retired | [No User Services Found](whiz042.md) (retired: never reported, ID never reused) |
| WHIZ043 | Error | [WhizbangId Accepts No Version](whiz043.md) |
| WHIZ044 | Error | [WhizbangId Versions Outside 1 To 8](whiz044.md) |
| WHIZ045 | Error | [WhizbangId Declares IsAccepted](whiz045.md) |
| WHIZ046 | Error | [DeriveFrom On A WhizbangId That Refuses UUIDv7](whiz046.md) |
| WHIZ047 | Warning | [Saga Projection Does Not Apply How A Run Ends](whiz047.md) |
| WHIZ048 | Warning | [WhizbangId Versions Narrowed](whiz048.md) |
| WHIZ049 | Error | [A Model Declares More Than One Soft-Delete Marker](whiz049.md) |
| WHIZ050 | Retired | [Public API Missing Tests](whiz050.md) (retired: never reported, ID never reused) |
| WHIZ051 | Retired | [Invalid Test Reference](whiz051.md) (retired: never reported, ID never reused) |
| WHIZ052 | Retired | [Test Link Discovered](whiz052.md) (retired: never reported, ID never reused) |
| WHIZ053 | Info | [Failed to Load Documentation Map](whiz053.md) |
| WHIZ054 | Info | [Failed to Load Tests Map](whiz054.md) |
| WHIZ055 | Warning | [Guid.NewGuid() Usage](whiz055.md) |
| WHIZ056 | Warning | [Guid.CreateVersion7() Usage](whiz056.md) |
| WHIZ057 | Retired | [Raw Guid Parameter](whiz057.md) (retired: never reported, ID never reused) |
| WHIZ058 | Info | [GUID Call Intercepted](whiz058.md) |
| WHIZ059 | Info | [GUID Interception Suppressed](whiz059.md) |
| WHIZ060 | Error | [Property uses non-serializable type 'object'](whiz060.md) |
| WHIZ061 | Error | [Property uses non-serializable type 'dynamic'](whiz061.md) |
| WHIZ062 | Error | [Property Uses Non-Serializable Interface Type](whiz062.md) |
| WHIZ063 | Error | [Nested type contains non-serializable property](whiz063.md) |
| WHIZ064 | Info | [Vector Stays a JSON Array in the Stored Event Body](whiz064.md) |
| WHIZ070 | Error | [Missing Pgvector.EntityFrameworkCore Package](whiz070.md) |
| WHIZ071 | Error | [Missing Pgvector Package](whiz071.md) |
| WHIZ072 | Info | [Polymorphic Base Type Discovered](whiz072.md) |
| WHIZ080 | Warning | [Multiple Handlers for RPC Message](whiz080.md) |
| WHIZ090 | Error | [MessageTag Parameter Naming](whiz090.md) |
| WHIZ099 | Info | [MessageJsonContextGenerator Running](whiz099.md) |
| WHIZ100 | Error | [Apply method must be synchronous](whiz100.md) |
| WHIZ101 | Error | [Apply method cannot use async/await](whiz101.md) |
| WHIZ102 | Error | [Apply method cannot call database I/O](whiz102.md) |
| WHIZ103 | Error | [Apply method cannot call HTTP/network operations](whiz103.md) |
| WHIZ104 | Warning | [Apply method should use event timestamps instead of reading the clock](whiz104.md) |
| WHIZ105 | Warning | [Perspective injects non-pure service](whiz105.md) |
| WHIZ106 | Error | [Set-based apply must depend only on the row and the event](whiz106.md) |
| WHIZ107 | Warning | [Apply never receives a null model](whiz107.md) |
| WHIZ108 | Warning | [An overwrite-only perspective's Apply must not read its current model](whiz108.md) |
| WHIZ109 | Error | [Apply handles an event no perspective interface lists](whiz109.md) |
| WHIZ110 | Warning | [Message Missing [PinnedId]](whiz110.md) |
| WHIZ111 | Warning | [Perspective Missing [PinnedId]](whiz111.md) |
| WHIZ112 | Error | [Invalid [PinnedId] GUID](whiz112.md) |
| WHIZ113 | Error | [Method looks like a misspelled Apply](whiz113.md) |
| WHIZ114 | Error | [Two Apply methods handle the same event](whiz114.md) |
| WHIZ115 | Error | [Apply returns a shape its interface does not declare](whiz115.md) |
| WHIZ116 | Error | [Collective Apply does not match the shape the framework binds](whiz116.md) |
| WHIZ117 | Error | [Event is listed only by an interface that declares no Apply for it](whiz117.md) |
| WHIZ118 | Error | [DeriveFrom on a strong id with no pinned id](whiz118.md) |
| WHIZ119 | Error | [A strong id's pinned id is gone from the compilation](whiz119.md) |
| WHIZ120 | Error | [Pinned Type Renamed Without Ledger Acknowledgment](whiz120.md) |
| WHIZ121 | Warning | [Pinned-Type Ledger Entry Has No Living Type](whiz121.md) |
| WHIZ122 | Warning | [Pinned-Type Ledger Could Not Be Parsed](whiz122.md) |
| WHIZ123 | Error | [A strong id is pinned two ways](whiz123.md) |
| WHIZ124 | Error | [Fan-out Targets does not name a key property](whiz124.md) |
| WHIZ125 | Error | [Fan-out key is not a physical field](whiz125.md) |
| WHIZ126 | Error | [Fan-out key is not indexed](whiz126.md) |
| WHIZ127 | Error | [Fan-out key cannot hold a stream id](whiz127.md) |
| WHIZ128 | Error | [Fan-out key is assigned by a set-based apply](whiz128.md) |
| WHIZ129 | Error | [Fan-out names a type the generated registry cannot reach](whiz129.md) |
| WHIZ130 | Warning | [Perspective mixes ephemeral and Sourced Apply methods](whiz130.md) |
| WHIZ131 | Error | [Rebuild or rewind of an ephemeral-only perspective](whiz131.md) |
| WHIZ132 | Warning | [Receptor turns an ephemeral message into a Sourced event](whiz132.md) |
| WHIZ133 | Error (runtime) | [Stream mixes ephemeral and Sourced events](whiz133.md) |
| WHIZ134 | Error | [Ambiguous ephemeral composition](whiz134.md) |
| WHIZ135 | Error | [Event type is both ephemeral and superseding](whiz135.md) |
| WHIZ136 | Error | [Superseding event type has more than one key](whiz136.md) |
| WHIZ137 | Error | [Destruction value has not shipped](whiz137.md) |
| WHIZ138 | Error | [Superseding group's types disagree on their key](whiz138.md) |
| WHIZ139 | Warning | [Read model keeps an allowed mixed-stream pair refused](whiz139.md) |
| WHIZ140 | Warning | [Perspective shares stream event types with a group but joins none](whiz140.md) |
| WHIZ141 | Warning | [Stream group has no announcing member with a row evictor](whiz141.md) |
| WHIZ142 | Warning | [Bridge on a sole stream-group membership](whiz142.md) |
| WHIZ143 | Error | [Fan-out of a collective event](whiz143.md) |
| WHIZ144 | Error | [Data subject id is protected](whiz144.md) |
| WHIZ145 | Error | [Protected value used as an identifier or key](whiz145.md) |
| WHIZ146 | Error | [Protected member's subject is ambiguous](whiz146.md) |
| WHIZ147 | Error | [Protected member outside a command, event or perspective model](whiz147.md) |
| WHIZ148 | Error | [Data subject id has an unsupported type](whiz148.md) |
| WHIZ149 | Error | [Protected member has no data subject](whiz149.md) |
| WHIZ150 | Warning | [Minted composite constructed outside the mint](whiz150.md) |
| WHIZ151 | Error | [Command type has more than one inbox receptor](whiz151.md) |
| WHIZ152 | Error | [Query over a protected member the database cannot answer](whiz152.md) |
| WHIZ153 | Error | [Protected model member cannot be stored sealed](whiz153.md) |
| WHIZ160 | Warning | [Type Name Composed By Hand](whiz160.md) |
| WHIZ161 | Warning | [Type Name Dissected By Hand](whiz161.md) |
| WHIZ162 | Warning | [Type Names Compared Without The Matching Helper](whiz162.md) |
| WHIZ163 | Warning | [Type-Name Key Assigned From A Hand-Built String](whiz163.md) |
| WHIZ170 | Warning | [[InheritScope] on a Perspective Class Has No Effect](whiz170.md) |
| WHIZ171 | Info | [[InheritScope] With All-None Flags Gives Rows No Scope](whiz171.md) |
| WHIZ180 | Warning | [Audit Settings Not Registered](whiz180.md) |
| WHIZ181 | Error | [A [RequiresCapability] Receptor Cannot Be Registered](whiz181.md) |
| WHIZ182 | Error | [An External-Effect Decorator Cannot Be Generated](whiz182.md) |
| WHIZ183 | Error | [A [LockDefinition] Class Must Be a Top-Level Partial Class](whiz183.md) |
| WHIZ184 | Error | [A Lock Definition Is Invalid](whiz184.md) |
| WHIZ185 | Error | [Two Lock Definitions Share a Name](whiz185.md) |
| WHIZ186 | Error | [Two Lock Definitions Share an Order](whiz186.md) |
| WHIZ187 | Error | [A Lock Use Cannot Be Registered](whiz187.md) |
| WHIZ188 | Error | [A Lock Use Waits Without a Timeout](whiz188.md) |
| WHIZ189 | Warning | [A Command's Locks Disagree About Contention](whiz189.md) |
| WHIZ190 | Error | [A Command Takes One Read-Write Lock Both Shared and Exclusive](whiz190.md) |
| WHIZ191 | Error | [A Fenced Step Takes a Lock Out of Order](whiz191.md) |
| WHIZ192 | Error | [A Saga's Lock Is Invalid](whiz192.md) |
| WHIZ193 | Error | [A Saga Takes a Step-Range Lock Out of Order](whiz193.md) |
| WHIZ200 | Warning | [An array of records stores the perspective model as one opaque document](whiz200.md) |
| WHIZ201 | Error | [A perspective model holds a circular reference and cannot be saved](whiz201.md) |
| WHIZ202 | Info | [A recursive type stores the perspective model as one opaque document](whiz202.md) |
| WHIZ300 | Error | [Inconsistent Perspective Model Types](whiz300.md) |
| WHIZ301 | Error | [A Strict Perspective Has A Collective Event Applied To Its Model](whiz301.md) |
| WHIZ302 | Warning | [Filtered Perspective Field Has No Index](whiz302.md) |
| WHIZ303 | Warning | [Declared Index Cannot Be Built For This Field''s Type](whiz303.md) |
| WHIZ304 | Warning | [Declared Index Cannot Be Reached For This Model''s Storage](whiz304.md) |
| WHIZ305 | Warning | [Declared Index Capability Does Not Apply To This Field''s Type](whiz305.md) |
| WHIZ306 | Warning | [Fields reachable by request-time sorting have no index](whiz306.md) |
| WHIZ307 | Warning | [Whole-document match has no index](whiz307.md) |
| WHIZ308 | Warning | [Whole-document match has no index by default](whiz308.md) |
| WHIZ309 | Warning | [Collective predicate filters an unindexed field](whiz309.md) |
| WHIZ400 | Error | [Invalid Type Argument for ILensQuery](whiz400.md) |
| WHIZ401 | Warning | [Multi-Model ILensQuery References Unknown Perspective Model](whiz401.md) |
| WHIZ402 | Info | [Multi-Model ILensQuery Auto-Detected](whiz402.md) |
| WHIZ403 | Error | [ILensQuery Requested for a Model No Perspective Produces](whiz403.md) |
| WHIZ500 | Warning | [Hand-Constructed Service Omits a Dependency](whiz500.md) |
| WHIZ501 | Info | [Optional Injected Dependency](whiz501.md) |
| WHIZ502 | Error | [Transport Consumer Worker Hosted Outside AddTransportConsumer](whiz502.md) |
| WHIZ600 | Error | [Test Project Declares No WhizbangTestTags](whiz600.md) (repository check) |
| WHIZ601 | Error | [Test Project Declares No WhizbangTestType](whiz601.md) (repository check) |
| WHIZ602 | Error | [Test Project Declares an Unknown WhizbangTestType](whiz602.md) (repository check) |
| WHIZ603 | Error | [IsNotNull() on a Nullable Value Cannot Fail](whiz603.md) (repository check) |
| WHIZ604 | Error | [JsonDocument Created and Dropped Without Being Disposed](whiz604.md) (repository check) |
| WHIZ605 | Error | [Test Class Without Exactly One Shard Category](whiz605.md) (repository check) |
| WHIZ606 | Error | [Credential-Named Settings Property Is a Plain String](whiz606.md) (repository check) |
| WHIZ607 | Error | [Type Name Read Outside the Shared Naming Code](whiz607.md) (repository check) |
| WHIZ608 | Error | [Type-Naming Exception Without a Reason](whiz608.md) (repository check) |
| WHIZ609 | Error | [Test Fixture Tears Down Twice](whiz609.md) (repository check) |
| WHIZ610 | Error | [Type Name Read Before the Log Level Is Checked](whiz610.md) (repository check) |
| WHIZ611 | Retired | [Channel Wait Raced in Task.WhenAny Is Never Released](whiz611.md) (retired in #2617: folded into WHIZ612, ID never reused) |
| WHIZ612 | Error | [Wait Raced in Task.WhenAny by Hand Instead of on a WakeSet](whiz612.md) (repository check) |
| WHIZ613 | Error | [A PeriodicTimer Tick's Answer Is Ignored, So a Stopped Timer Never Ends the Loop](whiz613.md) (repository check) |
| WHIZ614 | Error | [Dapper Is Handed an NpgsqlConnection, So Its Commands Skip the Framework's Command](whiz614.md) (repository check) |
| WHIZ615 | Error | [Testcontainers Resource Built Outside ReaperFreeContainers](whiz615.md) (repository check) |
| WHIZ616 | Error | [Test That Waits On a Container Start Has No ContainerStartTimeout](whiz616.md) (repository check) |
| WHIZ701 | Info | [EF Core Perspective Discovery](whiz701.md) |
| WHIZ702 | Info | [EF Core Migration Files Discovery](whiz702.md) |
| WHIZ703 | Info | [No DbContext Found](whiz703.md) |
| WHIZ711 | Error | [DbContext overrides OnConfiguring](whiz711.md) |
| WHIZ713 | Warning | [This .NET Runtime Can Lose a Local Variable Across an Await](../deployment/dotnet-11-quick-jit.md#startup-warning) (logged at startup) |
| WHIZ801 | Error | [VectorField Invalid Type](whiz801.md) |
| WHIZ802 | Error | [VectorField Invalid Dimensions](whiz802.md) |
| WHIZ803 | Retired | [PhysicalField Complex Type](whiz803.md) (retired: never reported, ID never reused) |
| WHIZ804 | Error | [Table Storage Value Out Of Range](whiz804.md) |
| WHIZ805 | Warning | [Split Mode No Physical Fields](whiz805.md) |
| WHIZ807 | Info | [Physical Fields Discovered](whiz807.md) |
| WHIZ808 | Error | [Split Class Model Cannot Be Copied](whiz808.md) |
| WHIZ810 | Retired | [Perspective Model Contained a Dictionary Property](whiz810.md) (retired: dictionaries are stored as key/value arrays, ID never reused) |
| WHIZ811 | Info | [Perspective Model Contains Polymorphic Type](whiz811.md) |
| WHIZ812 | Warning | [Perspective Model Declares a JSON Converter That Is Never Consulted](whiz812.md) |
| WHIZ820 | Error | [Table Name Exceeds Database Limit](whiz820.md) |
| WHIZ821 | Error | [Column Name Exceeds Database Limit](whiz821.md) |
| WHIZ822 | Error | [Index Name Exceeds Database Limit](whiz822.md) |
| WHIZ823 | Error | [Perspective Table Name Exceeds the Database Limit](whiz823.md) |
| WHIZ824 | Error | [Invalid Perspective Table Name](whiz824.md) |
| WHIZ825 | Error | [Two Perspective Models Share One Table Name](whiz825.md) |
| WHIZ830 | Error | [Stored-Form Migration Cannot Be Generated](whiz830.md) |
| WHIZ831 | Warning | [Stored-Form Migration Never Runs](whiz831.md) |
| WHIZ832 | Warning | [Stored-Form Declaration Inside a Collection Element](whiz832.md) |
| WHIZ833 | Warning | [Stored-Form Migrations Share an Order](whiz833.md) |
| WHIZ900 | Error | [Perspective Sync in Inline Receptor](whiz900.md) |
| WHIZ901 | Warning | [No Stream Model Exists for This Model](whiz901.md) |
| WHIZ902 | Warning | [Receptor Reads Its Own Stream Through a Lens](whiz902.md) |
| WHIZ903 | Warning | [[AwaitPerspectiveSync] on a Command Receptor](whiz903.md) |
| WHIZ904 | Error | [A Receptor's Long-Running Declaration Is Invalid](whiz904.md) |

---

## Contributing an entry

When you add a new user-facing error to the library, add it here in the same commit (documentation-first). Each entry needs: the exact message template in a `text` block, the source component, the trigger condition, what the framework does next (retry, DLQ, fallback, no-op), and the remedy.

A new build diagnostic gets an unused `WHIZ###` ID (the "Test · Pipeline scripts" job fails when one ID has two meanings), its own `whizNNN` page in this section, and a row in the table above, in the docs pull request that accompanies the library change.

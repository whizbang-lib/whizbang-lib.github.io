---
title: Upgrade Guide
pageType: guide
audience: [consumer]
version: 1.0.0
category: Upgrading
order: 1
verifiedAgainstCommit: 078dc17d1
verifiedDate: 2026-11-20
description: >-
  The behavior changes an application meets when it upgrades Whizbang, from the 0.95x line through
  0.262x to 0.4521.0: for each one, the first release that carries it, what changed, who is affected
  and what to do. Read every section newer than the release you run.
tags: >-
  upgrading, upgrade guide, breaking changes, behavior changes, release notes, migration, 0.2626.0,
  0.4457.0, 0.4521.0
codeReferences:
  - CHANGELOG.md
  - src/Whizbang.Data.Postgres/Migrations/077_FullBodySplit.sql
  - src/Whizbang.Data.Postgres/Migrations/078_DropInlineBodyColumns.sql
  - src/Whizbang.Core/Messaging/IStreamPurger.cs
  - src/Whizbang.Data.Postgres/Perspectives/DeclaredKeySpellingPass.cs
  - src/Whizbang.Data.Dapper.Custom/DbStatement.cs
  - src/Whizbang.Data.Dapper.Sqlite/SqliteSchemaInitializer.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRowForms.cs
  - src/Whizbang.Data.EFCore.Postgres/Perspectives/DocumentKeyAlignment.cs
  - src/Whizbang.Data.Postgres/Migrations/1396_DocumentKeysMoveToTheModelsKeys.sql
  - src/Whizbang.Transports.HotChocolate/buildTransitive/SoftwareExtravaganza.Whizbang.Transports.HotChocolate.targets
  - src/Whizbang.Transports.AzureServiceBus/ReceiveLivenessWatchdog.cs
  - src/Whizbang.Data.Postgres/Migrations/1800_TheInboxDrainDispatchesAStreamOnlyAsAPrefix.sql
  - src/Whizbang.Core/Lifecycle/SupersedeLayout.cs
testReferences:
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Operations/StreamPurgeTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperStreamPurgeTests.cs
  - tests/Whizbang.Generators.Tests/GeneratedSqlUtf8LiteralTests.cs
  - tests/Whizbang.Transports.AzureServiceBus.Component.Tests/ReceiveLivenessWatchdogTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/InboxDrainPrefixSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SupersedingEventReaperSqlTests.Layouts.cs
lastMaintainedCommit: '078dc17d1'
---

# Upgrade Guide

This page collects the changes an application meets when it upgrades Whizbang: anything that changes
what an existing application does, what it must change in code, configuration, SQL, alerts or
dashboards, or what happens to its data on the first start. Each entry names the first stable release
that carries it, what changed, who is affected and what to do, and links to the page that documents
the behavior in full, with the tests that verify it.

**How to read it.** Find the release you run now, then read every section for a newer release, oldest
first, which is the order you meet them in. A develop alpha carries a change from the first alpha
after its pull request merged; if you run an alpha, start at the newest stable release older than it.
Changes that need nothing from you (a fix that heals itself on the next start, a new opt-in feature)
are left to the [changelog](https://github.com/whizbang-lib/whizbang/blob/main/CHANGELOG.md), where the
changes up to 0.4457.0 are gathered under that release.

Moving the application from .NET 10 to .NET 11 is a separate step with its own page:
[Moving from .NET 10 to .NET 11](dotnet-10-to-11.md).

:::warning
Several changes below rewrite stored rows on the first start of the new release. Unless an entry says
otherwise, deploy such a release without a mixed fleet, or let a second start catch rows that an
older instance wrote meanwhile. [Rolling upgrades](../operations/startup/rolling-upgrades.md) explains
what one database shared by two versions allows.
:::

## 0.958.0

### Event payloads moved to `wh_event_body` {#event-body}

*Migrations 077 and 078.*

- **What changed:** every event's payload and metadata are stored in `wh_event_body`, keyed by
  `event_id`. `wh_event_store` is a narrow pointer table (`event_id`, `stream_id`, `version`,
  `commit_sequence`, `event_type`, `created_at`, `flags`, `scope`, origin columns), and its
  `event_data` and `metadata` columns are dropped. Existing bodies were moved by the migration.
- **Who is affected:** SQL that reads payloads from `wh_event_store` directly, and scripts that
  delete a stream's rows by hand.
- **What to do:** read events through the event store APIs. SQL that must read payloads joins
  `wh_event_body` on `event_id` (a `LEFT JOIN`, since a reaped ephemeral event has no body). Remove a
  stream with `IStreamPurger`, which deletes its events and bodies, every perspective's row,
  cursors, snapshots, outbox and inbox rows and integrity rows in one transaction per batch, records
  an audit entry, and marks the stream purged so a late event does not recreate a row. See
  [the event store](../data/event-store.md) and [purging streams](../operations/infrastructure/purging-streams.md).

## 0.2350.0

### Dates in perspective documents are stored as microseconds {#temporal-microseconds}

- **What changed:** every date, time and duration inside a perspective document is stored as a
  number of microseconds (an instant since 1970, a date at its midnight UTC, a time of day since
  midnight, a duration as is), on both storage paths, instead of an ISO string. Rows written by an
  earlier release are rewritten at startup (migration 153 records each table's conversion), and a
  row still holding a string reads as the value it renders. A date's index casts through `bigint`
  and is renamed for it.
- **Who is affected:** SQL or reports that read dates out of a perspective's `data` column, and
  indexes you created by hand over a date member.
- **What to do:** deploy without a mixed fleet. Change SQL that parses an ISO string out of a
  document to read the number; recreate hand-made date indexes over the `bigint` cast. See
  [dates, times and durations](../fundamentals/perspectives/jsonb-containment.md#dates-times-and-durations).

{verified: CanonicalTemporalFormatTests.ADateTimeIsMicrosecondsSinceTheEpochAsync, CanonicalTemporalFormatTests.ADateOnlyIsMicrosecondsAtMidnightUtcAsync, CanonicalTemporalRewriteIntegrationTests.OnePassConvertsEveryStoredFormAsync, CanonicalTemporalReaderToleranceTests.ARenderingIsReadAsTheValueItRendersAsync, OpaqueDocumentRoundTripTests.ARowHoldingRenderingsStillReadsAsync}

### Snapshots are versioned {#snapshot-versioning}

- **What changed:** perspective snapshots are stored as versioned envelopes. A snapshot written
  before, or one whose version does not match, is rebuilt from events on its first read
  (`SnapshotUpgradePolicy.RebuildFromEvents`, the default).
- **Who is affected:** services with many snapshotted streams; the first reads after the upgrade
  replay events instead of loading a snapshot.
- **What to do:** nothing, or choose another `SnapshotUpgradePolicy`. See
  [snapshots](../fundamentals/perspectives/snapshots.md).

## 0.2603.0

### Declared JSON names are honored on messages and events {#declared-json-names}

*[#920](https://github.com/whizbang-lib/whizbang/issues/920)*

- **What changed:** the generated message JSON context writes and reads the name in
  `[JsonPropertyName("...")]`. Before, it wrote the C# property name whatever the attribute said.
  A conditional `[JsonIgnore]` now skips the value only when writing, as System.Text.Json does.
- **Who is affected:** message and event types that carry `[JsonPropertyName]`: what they put on
  the wire and in new stored events changes to the declared name.
- **What to do:** upgrade every service that exchanges such a message together. Stored events are
  never rewritten; from 0.2626.0 they are read case-insensitively, so a name that differs only in
  case still reads (next section). A declared name that differs by more than case does not read old
  events: handle it with an upcaster or `[StoredForm(PreviousName = ...)]`. See
  [property names on the wire](../extending/source-generators/json-contexts.md#property-names).

## 0.2608.0

### Objects, lists and dictionaries promoted to a column are `jsonb` {#jsonb-physical-fields}

- **What changed:** a `[PhysicalField]` that holds an object, a record, a list, an array or a
  dictionary is a `jsonb` column, written under the persistence profile and kept out of the mapped
  document. Before, such a field with no `ColumnType` became a `TEXT` column holding the type's name,
  and a dictionary inside a model whose document is mapped as JSON was refused (WHIZ810). On the first
  start the schema pass renames each old text column to `<column>_text_legacy`, adds the `jsonb`
  column with its indexes and, on an Extracted model, fills it from the document.
- **Who is affected:** read models with such promoted fields, and models with dictionaries.
- **What to do:** on a Split model the document holds no copy, so the start logs a warning naming
  the column: rebuild the perspective to fill it. Drop each `_text_legacy` column yourself once
  satisfied. A dictionary that is not promoted still cannot live in a mapped document: promote it to
  a `[PhysicalField]` or replace it with a list of key/value records, as WHIZ810 says. See
  [jsonb columns](../fundamentals/perspectives/physical-fields.md#jsonb-columns) and
  [WHIZ810](../operations/diagnostics/whiz810.md). A later release stores every dictionary, promoted
  or not, as an array of key/value objects and retires WHIZ810; see
  [Dictionary Members](../fundamentals/perspectives/dictionary-members.md#upgrading).

{verified: PhysicalJsonbColumnGenerationTests.SchemaGenerator_NonScalarField_IsAJsonbColumnAsync, PhysicalJsonbColumnGenerationTests.EFCoreModel_JsonbField_IsLeftOutOfTheMappedDocumentAsync, PhysicalJsonbContainmentIntegrationTests.BothWritePaths_LeaveIdenticalRowsAsync}

## 0.2619.0

### Dapper driver: the schema is initialized at host start {#dapper-schema-at-start}

- **What changed:** `AddWhizbangPostgres` on the Dapper driver no longer initializes the schema
  while registering; it happens when the host starts.
- **Who is affected:** code that used the database between registration and host start.
- **What to do:** wait on `ISchemaReadyGate` first. With `initializeSchema: false` the gate opens at
  start. See [startup ordering](../fundamentals/work-coordinator/startup-ordering.md).

## 0.2622.0

### `[InheritScope]` is applied as documented {#inherit-scope}

- **What changed:** a model with `[InheritScope(Always = ...)]` and no `OnCreate` records every
  field at creation, and the attribute is read from the model, not the perspective class.
- **Who is affected:** read models that use `[InheritScope]`.
- **What to do:** add `OnCreate = ScopeFields.Tenant` to keep recording the tenant only; move an
  `[InheritScope]` from a perspective class to its model. See [scoping](../fundamentals/security/scoping.md).

### Four diagnostic IDs that meant two things now mean one {#diagnostic-ids-split}

- **What to do:** a `#pragma` or `.editorconfig` entry that suppressed one of the moved diagnostics
  names the new ID. See the [error reference](../operations/diagnostics/error-reference.md).

## 0.2624.0

### Every local receptor for a message runs {#all-local-receptors}

*[#1412](https://github.com/whizbang-lib/whizbang/issues/1412)*

- **What changed:** a local dispatch runs every receptor registered for the message, on every call.
- **Who is affected:** a command with more than one receptor, which used to run one of them.
- **What to do:** remove the receptor that should not run, or make both safe to run together. See
  [the dispatcher](../fundamentals/dispatcher/dispatcher.md).

### A returned value no receptor handles fails the call {#unhandled-returned-value}

*[#1418](https://github.com/whizbang-lib/whizbang/issues/1418)*

- **Who is affected:** receptors that return a message nothing handles, which used to be skipped.
- **What to do:** add a receptor for it, stop returning it, or set
  `WhizbangCoreOptions.RequireReceptorForReturnedResult = false` to keep skipping. See
  [message cascade](../fundamentals/dispatcher/message-cascade.md).

### The default local stage is `LocalImmediateInline` {#local-immediate-inline}

- **What changed:** `LocalImmediateInline` is the stage a receptor runs at by default, and a
  receptor at `LocalImmediateDetached` is a hook, not the message's handler.
- **Who is affected:** a receptor marked `[FireAt(LocalImmediateDetached)]` that is its message's
  only handler, and runtime registrations at that stage.
- **What to do:** remove the attribute or declare `LocalImmediateInline`. See
  [lifecycle stages](../fundamentals/lifecycle/lifecycle-stages.md).

### System events are stored by default {#system-events-default}

*[#1621](https://github.com/whizbang-lib/whizbang/issues/1621)*

- **What changed:** wherever an event store is registered, system events are stored.
- **What to do:** a service that wants none turns the kinds off in `SystemEventOptions` or registers
  `NullSystemEventEmitter`. See [system events](../fundamentals/events/system-events.md).

### No trace store is registered by default {#no-default-trace-store}

*[#1601](https://github.com/whizbang-lib/whizbang/issues/1601)*

- **What changed:** no `ITraceStore` is registered for you, and the in-memory store is bounded.
- **What to do:** a host that resolves `ITraceStore` registers one. See
  [persistence observability](../fundamentals/persistence/observability.md).

### System-event audit records are on the tenant's ledger {#system-audit-ledger}

*[#1555](https://github.com/whizbang-lib/whizbang/issues/1555)*

- **What to do:** a reader that looked for audit records on `$wb-system` reads the tenant's audit
  ledger instead. Perspectives that consume `EventAudited` by type are unaffected. See
  [audit logging](../fundamentals/security/audit-logging.md).

### The work-batch instruments are retired {#work-batch-instruments}

- **What to do:** move a dashboard or alert on a retired instrument to `flush.duration` (flush
  time), `perspective.claim.duration` (claim time) or `pg_stat_statements` (time per SQL function),
  and drop references to the removed properties. See [metrics](../operations/observability/metrics.md).

### Inbox batch settings moved {#inbox-batch-settings}

- **What changed:** `MessageProcessingOptions.InboxBatchSize` and its siblings are removed.
- **What to do:** set `Whizbang:Workers:InboxBatch:MaxSize`, `Whizbang:Workers:InboxBatch:SlidingWindow`
  and `Whizbang:Workers:InboxBatch:MaxWait` instead. The startup configuration check names these
  keys for a deployment that still sets the old ones. See the
  [configuration reference](../operations/configuration/configuration-reference.md).

### `TransientStorage.InMemory` is removed {#transient-storage-in-memory}

*[#1538](https://github.com/whizbang-lib/whizbang/issues/1538)*

- **What to do:** remove `Storage = TransientStorage.InMemory`; the default, `PersistedRow`, is what
  those types already got. See [ephemeral events](../fundamentals/events/ephemeral-events.md).

### No package depends on a non-open-source license {#packaging-licenses}

*[#1552](https://github.com/whizbang-lib/whizbang/issues/1552)*

- **What to do:** an application that serves GraphQL over HTTP (`AddGraphQLServer`, `MapGraphQL`)
  references `HotChocolate.AspNetCore` itself; one that used SQL Server through the transitive
  `Microsoft.Data.SqlClient` references it directly. See [GraphQL setup](../apis/graphql/setup.md).

### Ten never-reported diagnostic IDs are retired {#retired-diagnostics}

- **What to do:** remove suppressions of the retired IDs. See the
  [error reference](../operations/diagnostics/error-reference.md).

### The prefix truncate is named for what it does {#truncate-stream-prefix}

- **What changed:** `close_stream` is `wh_truncate_stream_prefix`, and the API, types and statuses
  were renamed with it.
- **What to do:** rename the calls and types; compare a result's `Status` with `"truncated"`
  instead of `"closed"`; change SQL that calls `close_stream(...)` or reads `close_status` to
  `wh_truncate_stream_prefix(...)` and `truncate_status`. A custom `IWorkCoordinator` overrides
  `TruncateStreamPrefixAsync` instead of `CloseStreamAsync`. See [event streams](../fundamentals/events/event-streams.md).

### The generators write nothing to disk by default {#generators-no-disk}

- **What changed:** the generators package writes no generated source to disk and embeds no
  message registry.
- **What to do:** for the VS Code extension's message registry, set
  `<WhizbangEmitMessageRegistry>true</WhizbangEmitMessageRegistry>`; to keep generated files on disk,
  set `<EmitCompilerGeneratedFiles>true</EmitCompilerGeneratedFiles>`. See
  [the message registry](../extending/source-generators/message-registry.md).

### Required capabilities are provisioned before the verdict {#capability-auto-provision}

*[#1750](https://github.com/whizbang-lib/whizbang/issues/1750)*

- **What changed:** at startup the `Capabilities` step creates every capability a requirement in
  force names, and upgrades a ready one when a newer version is available. On PostgreSQL that is
  `CREATE EXTENSION` or `ALTER EXTENSION ... UPDATE`, under the schema lock.
- **Who is affected:** databases where extensions are managed by an operator.
- **What to do:** to keep the library from creating or upgrading extensions, set
  `Whizbang:Capabilities:AutoProvision` to `false` (per provider or per capability as well);
  detection still uses an extension an operator created. See [capabilities](../operations/infrastructure/capabilities.md).

### Table statistics moved and widened {#table-statistics-moved}

*[#1488](https://github.com/whizbang-lib/whizbang/issues/1488)*

- **What to do:** a host that constructs `PostgresTableStatisticsProvider` itself takes it from
  `Whizbang.Data.Postgres.Observability`. Dashboards that sum `estimated_bytes` across tables now
  include every framework and perspective table. See [metrics](../operations/observability/metrics.md).

## 0.2626.0

### Stored keys that differ from a declared name only in case are rewritten {#declared-key-spelling}

*[#1874](https://github.com/whizbang-lib/whizbang/issues/1874)*

- **What changed:** perspective rows stored before 0.2603.0 hold a member under its C# name. Where
  that differs from the `[JsonPropertyName]` only in case, Entity Framework's mapped reader read the
  member's default with no error. The first start now moves such keys to the declared name, at any
  depth, on both drivers, and logs each table at Warning. Events are never rewritten; they are read
  case-insensitively.
- **Who is affected:** read models whose members carry `[JsonPropertyName]` and whose rows predate
  0.2603.0.
- **What to do:** deploy without a mixed fleet, or let a second start catch rows an older instance
  wrote meanwhile. A row holding both spellings with different values stops startup, naming the
  table, column, row and path, until one key is removed. A `required` non-nullable member missing
  from a stored row now fails that row's read: fill it with `[StoredForm(DefaultWhenMissing = ...)]`,
  rebuild, or drop `required`. Two members whose names differ only in case fail at first use; rename
  one. See [keys stored in another case](../fundamentals/perspectives/stored-form-migrations.md#declared-names).

{verified: DeclaredNameSpellingIntegrationTests.RowsStoredWithCSharpNames_AreRewrittenOnStartup_AndReadBackWithTheirValuesAsync, DapperDeclaredNameSpellingTests.RowsStoredWithCSharpNames_AreRewrittenAtHostStart_AndReadBackAsync, DeclaredNameSpellingIntegrationTests.ARowHoldingBothSpellings_StopsStartup_NamingItAsync, DeclaredNameReadTests.AnEventStoredWithCSharpNames_ReadsItsValues_UnderEitherProfileAsync}

### An array of records stores the model as one opaque document {#model-collections}

- **What changed:** on the Entity Framework driver, a read model holding an array of records (`T[]`
  of a non-primitive element, at any depth) failed to read back. Such a model is now stored as one
  opaque document, as a model holding a read-only collection interface of records or a recursive
  type already was: it reads and writes correctly, but nothing inside it is a mapped property, so its
  declared indexes are skipped and WHIZ200 and WHIZ304 say why. From 0.4457.0, an `ICollection<T>`,
  `IReadOnlyCollection<T>` or `IEnumerable<T>` of records on such a model can also be written (#2114).
- **Who is affected:** read models with arrays of records or collection interfaces, on the Entity
  Framework driver.
- **What to do:** for a mapped, indexable model, declare the member as `List<T>`, `IList<T>` or
  `ImmutableList<T>` of records. See
  [collections in read models](../fundamentals/perspectives/perspectives.md#model-collections).

{verified: MappedPathDiscoveryTests.AnArrayOfAComplexElementIsReportedAsync, MappedPathDiscoveryTests.ACollectionTheMappedPathCanFillIsNotReportedAsync, RecordArrayRoundTripTests.ArraysOfRecords_TopLevelAndNested_ReadBackAsWrittenAsync}

### A host with no broker starts {#no-broker}

*[#1876](https://github.com/whizbang-lib/whizbang/issues/1876)*

- **What changed:** with `AddTransportConsumer()` and no `ITransport` registered, the transport
  consumer is not started, readiness does not wait for subscriptions, and startup logs once that
  cross-service messaging is off. Startup used to fail validation.
- **Who is affected:** broker-less applications that registered `InProcessTransport` in production to
  get past validation.
- **What to do:** remove that registration. See [the transport consumer](../messaging/transports/transport-consumer.md).

{verified: TransportConsumerWithoutATransportTests.AddTransportConsumer_WithNoTransport_StartsNoConsumerAsync, TransportConsumerWithoutATransportTests.AddTransportConsumer_WithNoTransport_ReadinessDoesNotWaitForAConsumerAsync}

### A dispatch during the migration waits for it {#dispatch-during-migration}

*[#1877](https://github.com/whizbang-lib/whizbang/issues/1877)*

- **What changed:** a send, publish, local invoke or cascade made before the migration completes
  waits for it, instead of failing at once with `WhizbangNotReadyException`. The wait honors the
  caller's cancellation token and is bounded by `Whizbang:SchemaInitialization:DispatchMaxWait`
  (five minutes by default), after which it fails as before.
- **Who is affected:** startup seeds and requests served during the migration, and code that caught
  `WhizbangNotReadyException` to retry.
- **What to do:** remove such retry loops, or set `DispatchMaxWait` to `00:00:00` to keep the
  immediate refusal. See [dispatch waits for the migration](../operations/workers/database-readiness.md#dispatch-waits-for-the-migration).

{verified: DispatcherSchemaGateTests.Send_WithTheGateClosed_DefersUntilTheMigrationCompletesAsync, DispatcherSchemaGateTests.DeferredDispatch_ByDefault_WaitsAtMostFiveMinutesThenThrowsNotReadyAsync}

### First-event detection: `ApplyContext.Current.IsFirstEventInStream` {#first-event}

*[#1878](https://github.com/whizbang-lib/whizbang/issues/1878)*

- **What changed:** the runner never passes `Apply` a null model, so `current is null` never
  detected a stream's first event. The new fact is decided by the event's position in its stream, so
  a live apply, a rewind, a rebuild and a replay agree. The analyzer warning WHIZ107 reports an
  `Apply` that tests its current model for null.
- **Who is affected:** perspectives that test the current model for null to find a stream's first event.
- **What to do:** test `ApplyContext.Current.IsFirstEventInStream` instead. In a unit test that calls
  `Apply` directly, set it with `ApplyContext.Enter`. See [WHIZ107](../operations/diagnostics/whiz107.md).

{verified: PerspectiveCurrentModelAnalyzerTests.AnApplyThatTestsItsCurrentModelForNull_IsWarnedThatItNeverIsAsync, FirstEventInStreamReadTests.ReadPolymorphicAsync_MarksOnlyTheEventAtTheStreamsFirstPositionAsFirstAsync, ApplyContextTests.Enter_MakesTheFactCurrentUntilTheScopeIsDisposedAsync}

### A new stream starts at version 1 on every path {#stream-version-one}

*[#1913](https://github.com/whizbang-lib/whizbang/issues/1913)*

- **What changed:** a direct append (`IEventStore.AppendAsync`), and the in-memory and Sqlite stores,
  numbered a new stream from 0 while the outbox and inbox numbered from 1. Every path starts at 1.
  Existing streams keep their numbering.
- **Who is affected:** code that appends directly and reads by sequence: after three appends
  `GetLastSequenceAsync` returns 3, and `ReadAsync(fromSequence: 3)` returns the third event.
- **What to do:** adjust sequence arithmetic that assumed 0 for a new stream. See
  [event streams](../fundamentals/events/event-streams.md).

### Perspective tables follow their model's storage settings {#perspective-storage-parameters}

*[#1747](https://github.com/whizbang-lib/whizbang/issues/1747)*

- **What changed:** a perspective table's fillfactor and autovacuum settings are set from its model
  at every start.
- **Who is affected:** tables whose storage parameters were set by hand.
- **What to do:** list such a table in `perspective_storage_manual_tables` before upgrading, or its
  hand-set values are reset at the first start. See [physical fields](../fundamentals/perspectives/physical-fields.md).

## 0.4457.0

0.4457.0 gathers everything that merged after 0.2626.0. It is also the first release whose packages
carry both `net10.0` and `net11.0` builds; see [the .NET 11 page](dotnet-10-to-11.md).

### Dispatch, receptors and security

#### Receptor interceptors run before every receptor {#receptor-interceptors}

*[#1996](https://github.com/whizbang-lib/whizbang/issues/1996)*

- **What changed:** registered `IReceptorInterceptor`s are asked before every receptor invocation:
  local dispatch, cascades, runtime registrations, every lifecycle stage and inbox delivery.
- **Who is affected:** hosts that register `DefaultRequirePermissionInterceptor`, which now enforces
  every `[RequirePermission]` on every path where the attribute was inert before; interceptors that
  apply to an `ISyncReceptor`.
- **What to do:** grant the permissions those receptors declare before registering the interceptor;
  make an interceptor for a sync receptor complete synchronously. See [security](../fundamentals/security/security.md).

#### A repaired event runs a receptor only when it opts in {#run-on-repair}

*[#2273](https://github.com/whizbang-lib/whizbang/issues/2273)*

- **What changed:** an event delivered again by stream-integrity repair runs a receptor only when
  this service can prove it never handled the event.
- **What to do:** a receptor that should converge state from repaired events, and is idempotent,
  adds `[RunOnRepair]`. See [lifecycle receptors](../fundamentals/receptors/lifecycle-receptors.md).

#### The saga per-item stream namespace is first-registration-wins {#saga-namespace}

*[#2021](https://github.com/whizbang-lib/whizbang/issues/2021)*

- **What to do:** a process that relied on a later registration replacing the namespace injects
  `ISagaItemStreamIdDeriver` to derive under its own namespace. See [sagas](../fundamentals/sagas/whizbang-sagas.md).

#### Per-assembly registrations: the latest wins {#latest-registration-wins}

*[#2201](https://github.com/whizbang-lib/whizbang/issues/2201)*

- **What to do:** nothing unless a startup warning names a collision; then remove one of the two
  registrations, or keep the latest and set the mode to `Warn` explicitly.

#### A host gets only its own service's generated registrations {#own-registrations}

*[#2243](https://github.com/whizbang-lib/whizbang/issues/2243)*

- **What to do:** delete test helpers that removed other services' generated registrations; they are
  no longer needed. A second `AddWhizbang()` call no longer registers every generated callback again.

#### Collective apply handlers in several assemblies {#collective-handlers}

*[#2238](https://github.com/whizbang-lib/whizbang/issues/2238)*

- **What to do:** call `AddCollectiveEventsEFCore<TDbContext>()` or `AddCollectiveEventsDapper()` with
  no argument. The overloads that take `CollectiveApplyRegistry.Entries` are obsolete and fail a build
  under `TreatWarningsAsErrors`. See [collective events](../fundamentals/messaging/collective-events.md).

#### A composite's child gets one id on every path {#composite-child-ids}

*[#2266](https://github.com/whizbang-lib/whizbang/issues/2266)*

- **What changed:** a child named on the wire with a version derives a new id once this release runs.
- **Who is affected:** services that expand composites. A composite expanded before the upgrade and
  again after it stores its children a second time, and a publisher and a receiver on opposite sides
  of the upgrade derive different ids.
- **What to do:** roll the release out to publishers and receivers together where composites cross
  services. See [composite events](../fundamentals/messaging/composite-events.md).

#### Strong ids are GraphQL scalars {#graphql-strong-ids}

*[#2073](https://github.com/whizbang-lib/whizbang/issues/2073)*

- **What changed:** a strong-id field, argument or input field that was an object with a `value`
  field (`orderId { value }`) is the id's scalar (`orderId`), and the `OrderId` and `OrderIdInput`
  types are replaced by `scalar OrderId`. Filters compare the id itself.
- **Who is affected:** every GraphQL client of a strong-id field.
- **What to do:** update client queries, inputs and filters before or with the upgrade. See
  [GraphQL setup](../apis/graphql/setup.md).

### Perspectives and read models

#### An `Apply` outside its interface's shape fails the build {#apply-shapes}

*[#1936](https://github.com/whizbang-lib/whizbang/issues/1936)*

- **What changed:** an `Apply` that returns a shape its interface does not declare, or a second `Apply`
  for one event, is a build error.
- **What to do:** list each such event under `IPerspectiveWithActionsFor<TModel, ...>`, return
  `ApplyResult<TModel>` from its `Apply`, and delete the explicit implementation. `ApplyResult<TModel>`
  converts implicitly from the model, from `ModelAction` and from the tuple. See
  [perspectives with actions](../fundamentals/perspectives/perspectives-with-actions.md).

#### The perspective worker writes a batch set-based {#set-based-writes}

*[#2246](https://github.com/whizbang-lib/whizbang/issues/2246)*

- **What to do:** nothing by default. To keep the per-stream writes, set
  `PerspectiveWorkerOptions.WriteMode = PerspectiveWriteMode.PerStream`. Custom `IPerspectiveStore`,
  `IPerspectivePurgeMarkerStore` and `IEventStore` implementations keep compiling through default
  members. See [write modes](../fundamentals/perspectives/write-modes.md).

#### `updated_at` is indexed only with row retention {#updated-at-index}

*[#2087](https://github.com/whizbang-lib/whizbang/issues/2087)*

- **What to do:** a query that orders or filters on `UpdatedAt` against a table without row retention
  declares the index with `[PerspectiveIndex(PerspectiveRowColumns.UpdatedAt)]`, or pins it
  (`Whizbang:Schema:Reconcile:Pins`, or a `whizbang:pin` comment on the index). See
  [perspective indexes](../fundamentals/perspectives/perspective-indexes.md).

#### A read model of only ephemeral events takes no snapshots {#ephemeral-only-snapshots}

*[#2295](https://github.com/whizbang-lib/whizbang/issues/2295)*

- **What to do:** mark such a perspective `[KeepEphemeralRewindFloor]` if it needs rewinds after the
  rewind grace window. Snapshots taken before are left in place. See [snapshots](../fundamentals/perspectives/snapshots.md).

#### Recursive models keep every level; rebuild them {#recursive-models}

*[#2112](https://github.com/whizbang-lib/whizbang/issues/2112)*

- **What changed:** a recursive type in a perspective model is written whole. A row written earlier
  holds only the first level, and nothing in the database can restore the rest.
- **What to do:** rebuild every perspective whose model is recursive after upgrading. See
  [rebuild](../fundamentals/perspectives/rebuild.md).

#### A rebuild reads archived data only when it opts in {#rebuild-archived}

*[#1931](https://github.com/whizbang-lib/whizbang/issues/1931)*

- **What to do:** a rebuild that relied on reading an archived prefix sets
  `RebuildArchivedData.IncludeWhileLive`. See [rebuild](../fundamentals/perspectives/rebuild.md).

### Storage, archiving and stream end of life

#### Sealed streams are archived after their grace {#sealed-stream-archive}

*[#1734](https://github.com/whizbang-lib/whizbang/issues/1734), [#1740](https://github.com/whizbang-lib/whizbang/issues/1740)*

- **What changed:** every sealed stream is archived once its grace has passed after this release
  starts, after a final snapshot. A stream type that sets an end-of-life `Action` is disposed of by
  that action instead.
- **What to do:** set `FinalizeGrace` to keep streams hot longer, or return
  `DestructionResult.Defer` from a hook. See [stream end of life](../fundamentals/events/stream-end-of-life.md).

#### Superseding history is reclaimed by default {#superseding-reconcile}

*[#2110](https://github.com/whizbang-lib/whizbang/issues/2110)*

- **What changed:** a type already declared `[Superseding]` has the history stored before its
  declaration reclaimed down to the newest event of each key once consumed, and registers one new
  type definition on its first boot (logged as drift once).
- **What to do:** set `Whizbang:Superseding:ReconcileHistory` to `false` to keep that history. See
  [superseding events](../fundamentals/events/superseding-events.md).

#### Stored event metadata is slim {#slim-metadata}

*[#1725](https://github.com/whizbang-lib/whizbang/issues/1725), [#1727](https://github.com/whizbang-lib/whizbang/issues/1727)*

- **What changed:** stored events carry one slim hop and a route id. An envelope read back from the
  event store has no caller information, topic or service instance on its hops (the trace store has
  them), and `PerspectiveMetadata.Timestamp` is the first hop's time. Older rows are converted in the
  background, which leaves a dead tuple per converted row until vacuum.
- **Who is affected:** code that reads hop details from stored events.
- **What to do:** read them from the trace store; to keep a type's rows full, use
  `[StoredMetadata(StoredMetadataForm.Full)]`. See [stored metadata](../data/event-store.md#stored-metadata).

#### Audit changes {#audit}

*[#1724](https://github.com/whizbang-lib/whizbang/issues/1724), [#1730](https://github.com/whizbang-lib/whizbang/issues/1730), [#2040](https://github.com/whizbang-lib/whizbang/issues/2040)*

- Audit record ids are derived from the event, not random: a reader that treated two records of one
  event as two entries now sees one.
- An ephemeral event type is no longer audited by default; add `[AuditEvent(IncludeBody = true)]` to
  keep auditing it.
- An event type missing from the generated message-type catalog is audited under `OptOut`, whatever
  attribute it carries.

See [audit logging](../fundamentals/security/audit-logging.md).

#### The archive no longer bumps the origin generation {#archive-generation}

*[#2363](https://github.com/whizbang-lib/whizbang/issues/2363)*

- **What to do:** code that read the generation an archive returned as proof that something moved
  reads `ArchiveWriteResult.Archived`. See [the archive store](../fundamentals/events/archive-store.md).

#### Storage settings belong in configuration {#rewrite-settings}

*[#2319](https://github.com/whizbang-lib/whizbang/issues/2319)*

- **What to do:** a rewrite threshold or row floor set by hand in `wh_settings` is overwritten on the
  next start; set it in configuration. See the
  [configuration reference](../operations/configuration/configuration-reference.md).

#### Operational records roll off {#operational-retention}

*[#2354](https://github.com/whizbang-lib/whizbang/issues/2354)*

- **What changed:** rewrite-log generations older than 14 days are removed; a consumer that far
  behind resets its seal and re-verifies once. See
  [operational retention](../operations/infrastructure/operational-retention.md).

#### Pinned-type ledgers record the assembly {#pinned-ledger-assembly}

*[#2264](https://github.com/whizbang-lib/whizbang/issues/2264)*

- **What to do:** the next build adds `"assembly"` to every entry of each committed ledger; commit
  that change. When you move a pinned type to another assembly, move its ledger entry with it. See
  [the pinned type ledger](../fundamentals/identity/pinned-type-ledger.md).

#### Generic type names are stored version-free {#version-free-names}

*[#2267](https://github.com/whizbang-lib/whizbang/issues/2267)*

- **What changed:** a generic event type stored under a name carrying type-argument versions is
  stored under the version-free name from now on; the framework's comparisons match both.
- **Who is affected:** SQL that matches `event_type` text exactly. See
  [type formatting](../fundamentals/identity/type-formatting.md).

### Startup, migrations and process exit

#### Older instances stand down when a newer version is online {#newer-version-stand-down}

*[#2022](https://github.com/whizbang-lib/whizbang/issues/2022), [#2122](https://github.com/whizbang-lib/whizbang/issues/2122)*

- **What changed:** a newer instance that serves signals older running instances to stand down. An
  instance serves a database a newer version touched only when nothing was applied after its own
  version; an older version rolls back what can be reversed, needs
  `Whizbang:Startup:AllowLossyRollback=true` for a lossy reversal, and stands down for an
  irreversible one. A rollback with nothing migrated since now serves normally.
- **What to do:** plan rollbacks around it. See [rolling upgrades](../operations/startup/rolling-upgrades.md).

#### `StartupVerdict` has a fourth value {#startup-verdict-current}

- **What to do:** an exhaustive `switch` over `StartupVerdict` needs a `Current` arm, which behaves
  like `Serve` for readiness. See [rolling upgrades](../operations/startup/rolling-upgrades.md#current).

#### Workers are hosted through `AddWhizbangWorker` {#add-whizbang-worker}

- **What changed:** the `ISchemaReadyGate` constructor parameter is removed from every worker that had one.
- **What to do:** a host that registers `ServiceBusConsumerWorker`, `PerspectiveMigrationWorker` or its
  own worker with `AddHostedService` uses `AddWhizbangWorker` instead, or the worker starts before the
  schema is migrated. See [startup ordering](../fundamentals/work-coordinator/startup-ordering.md).

#### Every exit goes through one path, with defined exit codes {#exit-codes}

*[#2126](https://github.com/whizbang-lib/whizbang/issues/2126)*

- **What changed:** exits carry one code per cause: 0 for a host shutdown, an operator stop or an
  upgrade stand-down, 1 crash, 2 unknown, 3 cluster eviction, 4 startup failure, 5 schema
  incompatible. An evicted instance exits with 3 so its host restarts it. A capability that is not
  ready exits with 4 (it was 1), and a blocking schema initialization that fails exits with 4 (5 for
  a schema newer than the binary) instead of throwing out of host start.
- **What to do:** let the orchestrator restart on a non-zero exit, and update alerts keyed on the old
  codes. See [instance liveness](../fundamentals/workers/instance-liveness.md).

#### Settings with credentials are `SensitiveString` {#sensitive-strings}

*[#2251](https://github.com/whizbang-lib/whizbang/issues/2251)*

- **What changed:** `AzureBlobArchiveOptions.ConnectionString`, `AzureBlobOffloadOptions.ConnectionString`,
  `WhizbangNotificationOptions.DirectConnectionString` and `WhizbangPinnedPoolOptions.ConnectionString`
  are `SensitiveString?`.
- **What to do:** assigning a string still compiles; code that reads one as a string calls
  `.Reveal()`. See [sensitive settings](../operations/configuration/sensitive-settings.md).

#### Namespaces that moved {#moved-namespaces}

- `ScheduledPrefixTruncateReceptor` and `RebuildPerspectiveCommandReceptor` moved from
  `Whizbang.Data.EFCore.Postgres` to `Whizbang.Data.Postgres` (both now run on the Dapper driver as
  well). Hosts that only send the commands change nothing.
- The types of the unused tables are removed from the public API, with no replacement.

### Messaging and delivery

#### Outbox writes are coalesced across streams {#outbox-coalesced}

*[#2220](https://github.com/whizbang-lib/whizbang/issues/2220)*

- **What to do:** nothing by default. To keep the per-stream batcher, register
  `AddWhizbangOutboxStrategy<SlidingWindowOutboxBatchStrategy>()`. See
  [the outbox batch strategy](../extending/internals/outbox-batch-strategy.md).

#### App signals in a transaction are delivered on commit {#app-signals-commit}

*[#2076](https://github.com/whizbang-lib/whizbang/issues/2076)*

- **What to do:** a custom `ISignalTopicTransport` implements
  `PublishTopicAsync(topic, payload, DbTransaction? transaction, ...)`. A payload PostgreSQL rejects
  (over 8000 bytes) published inside a caller's DbContext transaction now fails that transaction.
  See [app signals](../fundamentals/work-coordinator/app-signals.md).

### Logging, alerts and dashboards

#### Log levels changed for retries, dead letters and database failures {#log-levels}

*[#1901](https://github.com/whizbang-lib/whizbang/issues/1901), [#1983](https://github.com/whizbang-lib/whizbang/issues/1983)*

- A failed attempt that will be retried logs at Warning on every path. Alerts keyed on those lines
  at Error, or on EventIds 5, 58 or 73 at Error, stop firing.
- A dead-lettered message is logged at Error, once, as EventId 1901 `MessageDeadLettered`, so an alert
  keyed on Error may start firing for dead letters. Set `Whizbang:DeadLetterLogging:Level` to
  `Warning` to keep the old severity; queries on the retired EventIds 5, 6 or 10 read 1901.
- A transient database failure in a worker loop logs at Warning. Alert on EventId 1986
  `DatabaseFailurePersisting`, logged once per worker when the database keeps failing, instead of
  EventIds 7, 53 or 67 at Error.
- Four failures that were retried with no bound now end in a dead letter.

See [logging categories](../operations/observability/logging-categories.md) and
[transient database failures](../fundamentals/workers/transient-database-failures.md).

#### A failing receptor's span records an `exception` event {#receptor-span-exception}

*[#1902](https://github.com/whizbang-lib/whizbang/issues/1902)*

- **What to do:** a trace query that read the error tags on a receptor span reads the event's
  attributes of the same names. See [tracing](../operations/observability/tracing.md).

#### The table-statistics probe reads every five minutes {#table-statistics-interval}

*[#2349](https://github.com/whizbang-lib/whizbang/issues/2349)*

- **What to do:** a dashboard that relied on 30-second freshness sets `CollectionInterval` back to
  `00:00:30`. See [metrics](../operations/observability/metrics.md).

### Stream integrity

These matter to services that run [stream integrity](../resilience/stream-integrity.md).

- **Dapper hosts:** every `Whizbang:StreamIntegrity` switch now defaults to off, and a configuration
  that turns one on, or sets `RepairMode` to `AutoRepairCapped`, fails at start naming the feature
  (#2051).
- **Seal re-check and full-history compare are off by default** (#2353). Set
  `Whizbang:StreamIntegrity:SealRecheck:Enabled` and `Whizbang:StreamIntegrity:FullHistoryCompare:Enabled`
  to `true` to keep them.
- **Mixed fleets pause integrity** (#2362): a service on an earlier release sends no rule
  fingerprint, so integrity between it and an upgraded service pauses until both run this release,
  and nothing is repaired across the pair meanwhile.
- **Idle origins send checkpoints as heartbeats** (#2348). During a mixed fleet an older consumer may
  log a stale-origin warning; set `CheckpointHeartbeatMinutes` to 0 to keep sending every interval.
- **Superseding types count their key** (#2364): the first start recounts digests once
  and bumps the origin generation once, so consumers re-verify once.
- **API changes:** `IsOwnedByAnother(type, origin)` is `IsNotAuthoritative(type, origin, ownedDomains)`
  (pass this service's owned domains; an empty list keeps the old answer), and a direct caller of
  `RedeliveryPump.BeginAnswer` passes `answersWholeType`.

## 0.4521.0

### Runtime async on the .NET 11 build {#runtime-async}

*[#2241](https://github.com/whizbang-lib/whizbang/issues/2241)*

- **What changed:** the `net11.0` build of every package is compiled with .NET 11's runtime async.
  Live stack traces show Whizbang's real call chain; exception stack traces look as before.
  Benchmarks showed no measurable difference in time or allocations. The `net10.0` build is unchanged.
- **Who is affected:** anyone who reads live stacks of Whizbang frames in a profiler or debugger on
  .NET 11.
- **What to do:** on .NET 11.0.0 or 11.0.1, set `DOTNET_TC_QuickJit=0` for the process, or go straight to
  a release that carries [the change that turned it off](#runtime-async-off). Those two runtimes can lose a
  local variable across an `await` in code compiled with runtime async. On .NET 10, nothing.

## Unreleased

### A superseding type that names no layout keeps its older copies {#superseding-layouts}

*[#2435](https://github.com/whizbang-lib/whizbang/issues/2435), migration 2020 (lossy to reverse).*

- **What changed:** what happens to the older copy of a `[Superseding]` event is now the type's layout. Before, every
  superseding type removed its older copies, row and body, once they were consumed. Now a type that names no layout
  keeps them whole, and saves no space. `EnvelopeOnly` keeps an older copy's envelope (its id, version, time,
  metadata and position) and gives up its body; a read returns the newest value of the key at the older position,
  with `MessageEnvelope<T>.BodyMarker` set. `RemoveOlder` is the previous behavior. `Archive`, `Layered` and
  `ReplaceInPlace` are not in this release, and naming one stops the host.
- **Who is affected:** every service that declares a `[Superseding]` event type. Its store stops shrinking for those
  types until each is given a layout.
- **What to do:** choose per type, on the attribute (`[Superseding(Layout = SupersedeLayout.EnvelopeOnly)]`) or in
  configuration (`Whizbang:EventStore:Superseding:Types:<Type>:Layout`): `EnvelopeOnly` to save the body and keep every
  position, or `RemoveOlder` for the previous behavior. Upgrade every instance before setting a type to
  `EnvelopeOnly`: an instance of an earlier release reads a converted copy as an event with no body. Copies already
  queued when you upgrade are treated by the layout you choose; the startup log names each type's layout. See
  [layouts](../fundamentals/events/superseding-events.md#layouts) and the
  [event body locator](../fundamentals/events/body-locator.md).

{verified: SupersedingEventReaperSqlTests.Reap_ATypeWithNoLayout_KeepsTheOlderCopyWholeAndQueued_AndConvertsItOnceItsTypeHasOneAsync, SupersedingEventReaperSqlTests.Reap_EnvelopeOnly_KeepsTheEnvelopeWithItsVersionTimestampAndCausation_AndPointsAtTheNewerCopyAsync, SupersedingEventReaperSqlTests.Reap_RemoveOlder_DeletesTheOlderCopy_RowAndBodyAsync}

### A receptor with no `[FireAt]` is delivered at least once for a received message {#default-receptor-at-least-once}

*[#3427](https://github.com/whizbang-lib/whizbang/issues/3427), [#3364](https://github.com/whizbang-lib/whizbang/issues/3364)*

- **What changed:** for a message another service sent, a receptor with no `[FireAt]` now runs with the inline PostInbox
  stage, before the inbox row is completed, where it ran detached after the completion. A receptor at `PreInboxInline`
  or `PostInboxInline`, or with no `[FireAt]`, that throws leaves the row uncompleted: the message is retried after its
  backoff and dead-lettered past `MaxInboxAttempts`. A stage that threw is run again on the retry, where it was once
  skipped as already fired. A receptor with no `[FireAt]` also handles a received composite, before it is split.
- **Who is affected:** every service that receives messages. The default guarantee for a received message changes from
  at most once to at least once: such a receptor can run more than once for one message, it delays its row's
  completion and holds the row's lease while it runs, and its exception retries the message where it was once only
  logged.
- **What to do:** make those receptors safe to run again for the same message. Attribute a receptor that must not
  delay or fail its message `[FireAt(LifecycleStage.PostInboxDetached)]`, which keeps the earlier behavior. Declare a
  receptor that runs longer than about 20 minutes with
  [`[LongRunning]`](../fundamentals/receptors/long-running-receptors.md). See
  [when a receptor throws](../messaging/inbox-pattern.md#when-a-receptor-throws).

### The channel-based outbox publisher is removed; `IWorkChannelWriter` is `INewWorkSignal` {#outbox-publish-worker-removed}

*[#3397](https://github.com/whizbang-lib/whizbang/issues/3397), [#3429](https://github.com/whizbang-lib/whizbang/issues/3429)*

- **What changed:** `OutboxPublishWorker`, `OutboxPublishWorkerOptions` and `WorkBatch.OutboxWork` are removed; the
  per-stream outbox drain was already the only path that published. `IWorkChannelWriter` and `WorkChannelWriter` are
  renamed `INewWorkSignal` and `NewWorkSignal`, and keep one wake signal (`OnNewWorkAvailable` /
  `SignalNewWorkAvailable`). Removed because nothing used them: the perspective new-work signal
  (`OnNewPerspectiveWorkAvailable` / `SignalNewPerspectiveWorkAvailable`), `PerspectiveWorker.RequestImmediatePoll()`,
  `IMessageDiscardPolicy.EvaluateOutbox` and `MessageDiscardGate.Outbox`, and the counters
  `whizbang.publisher.lease_renewals` and `whizbang.publisher.buffered_messages`.
- **Who is affected:** hosts that set a `Whizbang:Workers:OutboxPublish` key; code that names the renamed types, builds a
  `PerspectiveWorker` or a `ClaimWorker` by hand, or implements `IWorkCoordinator`, `IWorkChannelWriter` or
  `IMessageDiscardPolicy`; dashboards on either `whizbang.publisher.*` counter or on `gate="outbox"` of
  `whizbang.message.skipped`.
- **What to do:** delete the settings; each is reported at startup as a
  [removed key](../operations/configuration/configuration-reference.md#removed-keys) with its replacement, where it has
  one. Rename the types, and the named arguments `workChannelWriter:` and `ClaimWorker`'s `outboxChannel:` to
  `newWorkSignal:`. Code that constructs a `ClaimWorker` by hand also passes the host's `IMessagePublishStrategy`, a
  new required constructor parameter after the signal bus
  ([#3426](https://github.com/whizbang-lib/whizbang/issues/3426)): the claim reads from it whether the instance has a
  transport, and a null is refused. A host that registers its workers with `AddWhizbang` changes nothing, since the
  defaults register a strategy on every host. Delete `OutboxWork = []` from a `WorkBatch` you build, the removed members from a custom
  implementation, and any call to the removed methods: each woke nothing. Delete the dashboard panels: the series were
  always zero.

### Unfinished lifecycle stages are replayed for a day {#lifecycle-replay-window}

*[#3335](https://github.com/whizbang-lib/whizbang/issues/3335)*

- **What changed:** a start runs the `PostAllPerspectives` and `PostLifecycle` stages that an earlier stop left unfinished.
  It looked back 30 minutes and at most 2,000 events. It now looks back 24 hours with no limit, beside normal work.
  See the [lifecycle replay](../operations/workers/perspective-worker#lifecycle-replay).
- **Who is affected:** a service with receptors or hooks at those stages, and code that implements
  `IWorkCoordinator.GetOrphanedLifecycleEventsAsync`, which now takes a time window and a position and returns a page.
- **What to do:** nothing in most services. Set `Whizbang:Workers:Perspective:LifecycleReplay:Lookback` lower to replay
  less, or to zero to turn the replay off.

### A saga model's `Id` is its stream id {#saga-model-stream-id}

*[#2746](https://github.com/whizbang-lib/whizbang/issues/2746)*

- **What changed:** `BaseSagaModel.Id` carries `[StreamId]`, and a perspective model may inherit its stream id.
- **Who is affected:** a saga model that declares its own `[StreamId]` under another name. It keeps working and gets
  warning [WHIZ006](../operations/diagnostics/whiz006), which stops a build that treats warnings as errors.
- **What to do:** remove that property and use `Id`, or write `[StreamId(Override = true)]` on it.

### The .NET 11 build no longer uses runtime async {#runtime-async-off}

*[#3384](https://github.com/whizbang-lib/whizbang/issues/3384)*

- **What changed:** the `net11.0` build of every package is compiled to ordinary async state machines again,
  as the `net10.0` build always was. From 0.4521.0 until this change it used .NET 11's runtime async, and
  .NET 11.0.0 and 11.0.1 can miscompile such code: a local variable is null or zero after an `await`, and
  nothing throws at that point ([dotnet/runtime#137356](https://github.com/dotnet/runtime/issues/137356)).
  The API, the measured cost and exception stack traces do not change. Live stacks of Whizbang frames show
  `MoveNext` frames again.
- **Who is affected:** applications that target `net11.0`. An application on `net10.0` never ran runtime async.
- **What to do:** upgrade, and remove `DOTNET_TC_QuickJit=0` if you set it only for this. If you cannot
  upgrade yet, set it until you do; the start is slower. If you turned runtime async on in your own projects,
  turn it off until every host has a .NET 11 runtime with the fix (expected in 11.0.2): the fault applies to
  [your code](../operations/performance/profiling.md#runtime-async-your-code) too.

### An exclusion on an absorbed namespace is no longer applied at the broker {#absorbed-namespace-exclusion}

*[#2835](https://github.com/whizbang-lib/whizbang/issues/2835)*

- **What changed:** on Azure Service Bus, an [excluded event type](../fundamentals/dispatcher/routing.md#excluded-event-types)
  on a topic in an [absorbed namespace](../fundamentals/dispatcher/routing.md#absorbed-namespaces) used to be excluded at
  the broker, so it was neither delivered nor stored. An absorbed namespace stores every event on it, so that subscription now
  receives every event and the type is delivered and stored. Startup still allows the exclusion, with a Warning. The
  subscription shows Degraded in the new `whizbang_broker_filtering` health check with the reason `AbsorbedNamespace`
  and is counted in `whizbang.transport.exclusion_not_applied`. The `ExcludedEventTypes` rule an earlier version wrote
  on that subscription is replaced in place by a match-all filter. RabbitMQ never excluded at the broker, so nothing
  changes there; it reports the subscription as `TransportHasNoBrokerExclusion` (Healthy).
- **Who is affected:** services on Azure Service Bus that both absorb a namespace and exclude event types published to
  it.
- **What to do:** nothing, if storing those events is acceptable. To stop them, stop absorbing the namespace. To fail
  startup on any exclusion the broker cannot apply, set
  `Whizbang:Transports:AzureServiceBus:BrokerFiltering:FailStartupWhenExclusionCannotApply` to `true`
  ([broker filtering](../messaging/transports/transport-consumer.md#broker-filtering)).

### A hand-written saga service names its run stream {#saga-run-stream-owner}

*[#2772](https://github.com/whizbang-lib/whizbang/issues/2772)*

- **What changed:** `AddSagaService<TService>(sagaName, abandonAfter)` registers the stream each run opens as a
  [run stream](../fundamentals/sagas/closing-the-books.md#archived-runs), so `TService` must now implement
  `ISagaRunStreamOwner` as well as `ISagaWatchdogParticipant`. A run stream type shared by several sagas keeps each
  saga's closed claim, so `StreamTypeLifecycleOptions.ClosedClaimKeyPrefix` and
  `StreamEndOfLifePolicy.ClosedClaimKeyPrefix` became `ClosedClaimKeyPrefixes`.
- **Who is affected:** hand-written saga services whose `BuildInitiatedEvent` returns a type derived from their `TInit`;
  participants that implement `ISagaWatchdogParticipant` directly; code that read `ClosedClaimKeyPrefix`.
- **What to do:** a `BaseSagaService` subclass that opens runs with its own `TInit` needs no change. A service that opens
  them with a derived type re-implements `ISagaRunStreamOwner` naming that type
  (`static void ISagaRunStreamOwner.RegisterRunStream(string sagaName) => SagaRunStreams.Register<TDerived>(sagaName);`);
  a direct participant implements it the same way, or with an empty body when it opens no runs. Read
  `ClosedClaimKeyPrefixes` where you read `ClosedClaimKeyPrefix`.

### One Azure Blob package; the driver owns the archive transaction {#storage-azure-blob}

*[#2502](https://github.com/whizbang-lib/whizbang/issues/2502), [#2503](https://github.com/whizbang-lib/whizbang/issues/2503)*

- **What changed:** `Whizbang.Storage.AzureBlob` replaces `Whizbang.Offloads.AzureBlob` and
  `Whizbang.Archive.AzureBlob`, which ship this release as shims over it. It activates from
  `Whizbang:Storage:AzureBlob` with no registration call. The archive's database transaction moved
  into the Postgres driver (`PostgresObjectArchiveStore`); nothing stored changed, so a rolling deploy
  beside the previous release works.
- **Who is affected:** hosts that archive or offload to Azure Blob Storage; code that resolved
  `AzureBlobArchiveStore`, caught `Whizbang.Archive.AzureBlob.ArchiveObjectCorruptedException`, or names
  the options types; hosts on SQLite whose lifecycle policies archive (the start now fails).
- **What to do:** nothing is required this release: the earlier calls (now `[Obsolete]`) and keys
  (now with a startup warning) keep working. To move, follow
  [migrating from the earlier packages](../fundamentals/storage/azure-blob.md#migrating-from-the-earlier-packages).

### Event and message ids that are not UUIDv7 are refused {#time-ordering-checks}

*[#2528](https://github.com/whizbang-lib/whizbang/issues/2528)*

- **What changed:** event and message ids are checked for UUIDv7 where they enter the framework: every
  work coordinator strategy, every outbox and inbox write (including dead letters), every event store
  append, and the ids a caller supplies to the dispatcher. A non-v7 id throws `GuidOrderingException`
  before any SQL runs, and nothing of its batch is written. `GuidOrderingViolationSeverity` now
  defaults to `Error` (it was `Warning`, and nothing called the check). `Guid.Empty` is refused at every
  severity. A stream id that is not UUIDv7 is logged once and counted, not refused; the new
  `StreamIdOrderingViolationSeverity` (default `Warning`) can raise it to `Error`.
- **Who is affected:** applications that build event or message ids from `new Guid(...)`, `Guid.Parse`,
  a v4 or v5 generator, or a value from another system. Ids minted with `TrackedGuid.New()`,
  `MessageId.New()` or a `[WhizbangId]` type's `New()` are UUIDv7 and are unaffected. The new warning
  [WHIZ037](../operations/diagnostics/whiz037.md) points at most of these flows at compile time.
- **What to do:** mint those ids with `TrackedGuid.New()` or a `[WhizbangId]` type. To find offenders
  without refusing them, set `Whizbang:GuidOrderingViolationSeverity` to `Warning`, watch
  `whizbang.guid_ordering.non_v7_message_ids` (meter `Whizbang.GuidOrdering`) until it stays at zero,
  then return to `Error`. See
  [Time-ordering checks](../fundamentals/identity/whizbang-ids.md#time-ordering-checks).

### Guid interception is on by default and returns UUIDv7 {#guid-interception-default}

*[#2528](https://github.com/whizbang-lib/whizbang/issues/2528)*

- **What changed:** the Guid interceptor is on by default, and an intercepted `Guid.NewGuid()` or
  `Guid.CreateVersion7()` now returns `TrackedGuid.New()`, a UUIDv7. Before, interception was opt-in
  and wrapped the original call. Calls into Marten, UUIDNext and Medo.Uuid7 are no longer intercepted.
- **Who is affected:** every project that references the generator. Code that relied on
  `Guid.NewGuid()` returning a random v4, for example to spread keys across a range, now gets
  time-ordered ids.
- **What to do:** nothing for a project that references the NuGet package; its props allows the
  interceptors namespace. A project that references the generator as a project adds
  `<InterceptorsNamespaces>$(InterceptorsNamespaces);Whizbang.Generators.Generated</InterceptorsNamespaces>`.
  Where a random v4 is genuinely needed, mark the code `[SuppressGuidInterception]`.
  `WhizbangGuidInterceptionEnabled=false` turns interception off, which is strongly advised against. See
  [Guid interception](../fundamentals/identity/whizbang-ids.md#guid-interception).

### A `[GenerateStreamId]` message keeps its stream when sent again {#generated-stream-per-instance}

*[#2539](https://github.com/whizbang-lib/whizbang/issues/2539)*

- **What changed:** sending the same message instance twice now keeps its generated stream instead of minting a
  second one.
- **What to do:** create a new message instance for each new stream. See
  [GenerateStreamId](../extending/attributes/generatestreamid.md#derived-stream-ids).

### Every dispatch inside a handling derives its message ids {#every-dispatch-derives}

*[#2543](https://github.com/whizbang-lib/whizbang/issues/2543)*

- **What changed:** inside a receptor's handling, `SendAsync`, every `LocalInvokeAsync` and
  `LocalInvokeWithReceiptAsync` overload, the batch methods (`SendManyAsync`, `LocalSendManyAsync`,
  `PublishManyAsync`, `LocalInvokeManyAsync`), a publish routed to local receptors only, and `CascadeMessageAsync`
  with no source envelope now derive their message ids from the handling, as explicit publishes already did. A
  redelivered handling sends the same messages under the same ids. Outside a handling every id is still a fresh
  UUIDv7.
- **Who is affected:** nobody needs to change code. A handling first run before the upgrade and redelivered after it
  sends once more under new ids, as before. A handling that publishes to its local receptors only, or cascades with no
  source envelope, now spends an emission ordinal on that call, so the events it emits afterwards derive different ids
  than on the previous version for a handling redelivered across the deploy.
- **What to do:** nothing. See
  [Every dispatch path inside a handling derives](../fundamentals/dispatcher/message-cascade.md#every-dispatch-path-derives).

### The partition map moves about 1/N of the partitions, after membership settles {#incremental-partition-map}

*[#2558](https://github.com/whizbang-lib/whizbang/issues/2558)*

- **What changed:** the published partition assignment carries an explicit map of the 10,000 partitions to its
  members, and every claim reads it. A join takes about 1/(N+1) of the partitions evenly from the others, a leave
  spreads its share evenly over the rest, and nothing else moves; before, every join or leave moved nearly all
  partitions. Membership changes are collected for a settle window
  (`Whizbang:Database:PartitionAssigner:SettleWindow`, default 5 seconds) before one map is published, and an instance
  is given partitions only once its startup reports ready. `AssignmentLease` and `RepublishInterval` now bind from the
  same section. Migrations 564 and 566.
- **Who is affected (breaking for implementers):** code that implements `IPartitionAssignmentStore`, or calls
  `PartitionAssigner.Evaluate` itself. Hosts on the drivers' registrations change nothing. During a rolling deploy,
  instances of the previous release publish without a map, and the claims then rank by modulo exactly as before.
- **What to do:** an `IPartitionAssignmentStore` takes a `PartitionMap` in `PublishAsync` where it took the member list
  (`map.Members` is that list), and implements `OpenOwnershipByMapAsync`. A call to `PartitionAssigner.Evaluate` passes
  how long the membership has been unsettled (`unsettledFor`) before the options. See
  [The incremental map](../fundamentals/work-coordinator/partition-assignment.md#incremental-map).

### The Dapper driver elects its duties and runs the partition assigner; `Enabled` is removed {#dapper-coordination}

*[#2559](https://github.com/whizbang-lib/whizbang/issues/2559)*

- **What changed:** both Postgres drivers register role assignment and the elected partition assigner through one
  shared registration. On Dapper, the maintainer (the maintenance sweep and its steps, and the table rewrite at
  startup), each perspective table's blue-green rebuild guard and the partition assigner now run on one elected
  instance instead of on every instance, and a claim presents the published partition map. When the holder dies, a
  survivor takes the duty over once its lease lapses. Schema migration on Dapper is elected too
  ([below](#dapper-migrator-election)). `PartitionAssignerOptions.Enabled` is removed: the assigner always runs, in
  every driver.
- **Who is affected:** Dapper services that watched the maintainer's work on every instance now see it on the one
  instance holding the `maintainer` role (the `roles` health component names it). Code or configuration that set the
  assigner's `Enabled`.
- **What to do:** nothing in code for Dapper. Delete any `options.Enabled = ...` line from a
  `Configure<PartitionAssignerOptions>` call, and the `Whizbang:Database:PartitionAssigner:Enabled` key from
  configuration: it is reported once at startup as a removed key and changes nothing (it fails the start only when
  unknown keys are set to throw). See [Dapper coordination](../data/dapper-integration.md#coordination).

### The rollback gate judges by content, with one verdict for W! and one for the application {#two-verdicts}

*[#2553](https://github.com/whizbang-lib/whizbang/issues/2553)*

- **What changed:** a schema change the ledger records counts as applied since this version only when this build does
  not make the same change (the same name with the same content hash); a change this build defines identically is
  current, whatever version applied it. A database restored from another environment, whose ledger records a
  SemVer-higher application version, now migrates or serves instead of standing down forever. Stored-form and
  temporal-form conversions record a content hash too (migration 568); one recorded before that is identified by its
  name. The W! migrations and the application's schema are then judged apart, each with its own verdict, reason and log
  line: the W! migrations run first, an application stand-down never blocks them, and the instance serves only when
  both sides can. The incompatibility override and the lossy rollback switch can be scoped to one side with
  `Whizbang:Startup:Platform:OverrideIncompatibility`, `Whizbang:Startup:Application:OverrideIncompatibility`,
  `Whizbang:Startup:Platform:AllowLossyRollback` and `Whizbang:Startup:Application:AllowLossyRollback`; the shared keys
  keep meaning both sides. An override in use logs one Error per overridden side, naming that side, its own key and
  what still runs.
- **Who is affected:** hosts that set the shared `Whizbang:Startup:OverrideIncompatibility` for an incompatibility that
  is the application's alone: the application's schema is now served as it is **and the W! migrations still run** (the
  verdict is `Serve` or `Migrate`, where it was `Current` with nothing applied). That is the per-side decision, not a
  regression. Code that calls `EnsureWhizbangInitializedAsync` on an instance whose application schema stood down: it
  now applies the W! migrations, then throws `SchemaStandDownException` naming the side and its reason. Code that builds
  an `EFCorePostgresStartupAssessor`, a `SchemaRollbackRequest`, or calls `UpgradeOrder.AppliedSince` itself.
- **What to do:** nothing, for a host on the drivers' registrations. Code that builds an
  `EFCorePostgresStartupAssessor` passes a `SchemaGateOverrides` (`UpgradeOrder.ReadOverrides(configuration)`) in
  place of the two booleans. Code that builds a `SchemaRollbackRequest` passes the `RollbackPlan` in place of
  `AllowLossy`, and what this build defines (an `IReadOnlyDictionary<string, string>` of ledger name to content hash).
  `UpgradeOrder.AppliedSince` takes that dictionary too (`null` judges by version alone). See
  [Two verdicts](../operations/startup/rolling-upgrades.md#two-verdicts) and
  [a restored database](../operations/startup/rolling-upgrades.md#restored-database).

### Ownership by map is on by default, with handover and fencing {#ownership-by-map}

*[#2554](https://github.com/whizbang-lib/whizbang/issues/2554), [#2555](https://github.com/whizbang-lib/whizbang/issues/2555), [#2556](https://github.com/whizbang-lib/whizbang/issues/2556), [#2557](https://github.com/whizbang-lib/whizbang/issues/2557)*

- **What changed:** a partition ownership table (`wh_partition_ownership`, one row per partition) is written by the
  partition assigner with every map it publishes, and one predicate (`wh_i_own`) answers whether an instance may claim a
  partition. With the per-service switch on, every claim path decides through that table alone: a stream's first writer
  is no longer pinned as its owner, new perspective work is leased by partition, a live stored owner no longer keeps a
  stream the map has moved, and a claimer with no valid map claims nothing and waits instead of ranking itself (counted
  on `whizbang.work_coordinator.partition_map_unavailable` and warned once per streak). The wake-up notification goes to
  the instance the map names for each stream's partition, with the switch off as well. Every heartbeat records
  `partition_ownership_level` in the instance's registry metadata. A partition the map moves away from a live owner is
  **handed over**: nobody claims it while the old owner finishes its in-flight streams, saves its write-behind models
  (flush reason `handover`) and acknowledges, and it flips to the next owner at a raised epoch; past
  `Whizbang:Database:PartitionAssigner:HandoverDeadline` (default 30 seconds) the assigner flips it itself. A stopping
  instance hands its partitions over before it deregisters. Every write that commits a result names the partition epoch
  its work was claimed under, and a write under an epoch that has moved on is **fenced**: it changes nothing and is
  counted on `whizbang.work_coordinator.fenced_writes`. A perspective write holds its partition's epoch inside its own
  statement until it commits, so a flip waits for it (migration 577). Migrations 565 to 567, 570 to 572 and 577.
- **Who is affected:** every service on the PostgreSQL drivers, once every live instance of it runs this release:
  `PartitionAssignerOptions.OwnershipByMap` now defaults to `true` and binds from
  `Whizbang:Database:PartitionAssigner:OwnershipByMap`, and the switch is one-way. During a rolling deploy the switch
  waits for the last instance of the previous release to stop, so mixed releases keep the stored-owner rules.
  Implementers of `IPartitionAssignmentStore` (breaking): `PublishAsync` takes the handover deadline, and
  `CompleteExpiredHandoversAsync` is new. Implementers of `IWorkCoordinator` gain epoch-taking overloads of
  `CompleteOutboxPublishedAsync` and `CompletePerspectiveAsync`, and `GetPartitionsHandingOverAsync`,
  `AcknowledgeHandoverAsync` and `GetLeaveStatusAsync`, all with default implementations, so a custom coordinator
  compiles and hands nothing over. `HandlerBatchResult` gains an optional `Fenced`.
- **What to do:** nothing, for a host on the drivers' registrations. To keep the stored-owner rules, set
  `Whizbang:Database:PartitionAssigner:OwnershipByMap` to `false` **before** the switch turns on: it only stops the
  assigner asking, and a switch already on stays on. Watch `fenced_writes` during the first deploy; a trickle while
  partitions move is expected. See [Ownership by map](../fundamentals/work-coordinator/partition-assignment.md#ownership-by-map),
  [Handover](../fundamentals/work-coordinator/partition-assignment.md#handover) and
  [Fencing](../fundamentals/work-coordinator/partition-assignment.md#fencing).

### Streams are ordered by position, never by id; `MessageOrderingExtensions` is removed {#stream-order}

*[#2551](https://github.com/whizbang-lib/whizbang/issues/2551)*

- **What changed:** a stored batch is versioned in the order its events were emitted, and a received stream in its
  origin's order (each origin by the commit sequence it carries, dealt into the arrival slots it holds), never by id.
  The outbox strategies flush a stream in the order its messages were appended instead of sorting them by id. The
  perspective reads return a stream by version. The inbox fetch ranks a stream's received events by stored version and
  its commands by arrival (a new `wh_inbox.arrival_position`), and returns the rank as `InboxBatchRow.StreamPosition`;
  the perspective read returns each event's version (`StreamEventData.Version`, carried onto the envelope's
  `LocalStreamVersion`). The drivers call two new functions, `fetch_inbox_batch_in_stream_order` and
  `get_stream_events_in_stream_order`; `fetch_inbox_batch` and `get_stream_events` keep their results for a caller
  built before them. `store_perspective_events` judges a late event by stream version (migration 578). The outbox
  drains in emission order (migration 579): each row takes an emission position (`wh_outbox.emission_position`) as it
  is stored, the claim, fetch, continuation and failure release follow it, `OutboxBatchRow.StreamPosition` carries it,
  and the continuation cursor is `OutboxStreamCursor.LastPublishedPosition`, the last position published, not the
  largest id. The drivers call `fetch_outbox_batch_in_stream_order` and
  `wh_continue_outbox_streams_in_emission_order`; `fetch_outbox_batch` and `wh_continue_outbox_streams` keep their
  results for a binary mid-rollout. No worker or runner re-sorts a stream by id. Migrations 573 to 576, 578 and 579.
- **Who is affected (breaking):** code that calls `OrderByMessageId` from the public `MessageOrderingExtensions`, which
  is removed. A custom `IWorkCoordinator` that implements `ContinueOutboxStreamsAsync`. Code that reads
  `fetch_inbox_batch`, `get_stream_events`, `fetch_outbox_batch` or `wh_continue_outbox_streams` itself keeps working,
  in the same order as before.
- **What to do:** order a stream with `StreamOrder.InStreamOrder` (fetched inbox and outbox rows by `StreamPosition`,
  one stream's envelopes by `LocalStreamVersion`), or keep the order the read returned. A custom coordinator's
  `ContinueOutboxStreamsAsync` continues a stream after `OutboxStreamCursor.LastPublishedPosition` and fills
  `OutboxBatchRow.StreamPosition` on the rows it fetches; the drain publishes rows without one in the order they are
  returned. Outbox rows already queued take their positions during the migration, in the order they were drained in
  until now. Streams already stored keep their versions;
  a stream written after the upgrade by a producer still on the previous release is versioned in the order its batches
  are listed, and the inbox rows already queued keep the order they were dispatched in until now. See
  [Stream version ordering](../fundamentals/event-store/version-ordering.md) and the
  [stream order rule](../extending/internals/event-ordering-invariant.md).

### A locally invoked `[GenerateStreamId]` event derives its stream inside a handling {#local-invoke-generated-stream}

*[#2552](https://github.com/whizbang-lib/whizbang/issues/2552)*

- **What changed:** a `[GenerateStreamId]` event invoked with the void `LocalInvokeAsync` inside a receptor's handling
  starts a stream derived from the handling, so a redelivered handling starts the same stream; outside a receptor it
  still mints a fresh one. A published `[GenerateStreamId]` event's local receptors now see the stream derived from the
  event's id, the one its stored copy and delivery receipt carry, instead of a second minted stream.
- **Who is affected:** nobody needs to change code. A handling whose first run happened before the upgrade and is
  redelivered after it starts the invoked event's stream once more, as before.
- **What to do:** nothing. See [Derived stream ids](../extending/attributes/generatestreamid.md#derived-stream-ids).

### The Dapper driver elects one schema migrator and reports Elect and Converge {#dapper-migrator-election}

*[#2561](https://github.com/whizbang-lib/whizbang/issues/2561), [#2563](https://github.com/whizbang-lib/whizbang/issues/2563)*

- **What changed:** on a rolling start, one Dapper instance applies the bootstrap closure, registers, wins the
  migrator duty and migrates; every other instance registers, votes, waits on the migrator with its schema-ready gate
  shut, and then serves without taking the schema lock or running a pass of its own. A waiter whose migrator dies
  mid-migration votes for the duty and finishes the work. The election is shared runtime code (`MigratorElection`),
  which the EF Core driver's generated initializer now calls too. On either driver every start checks the stored
  perspective registry against what its build declares and reconciles it only when it differs, so a Dapper start on a
  current schema no longer rewrites a registry that already matches. A Dapper start now reports Elect (voting, then
  the outcome) instead of skipping it, enters Converge before it reconciles the managed schema objects, and reports
  each committed migration file to `ISchemaInitializationObserver.OnSchemaStepCommittedAsync`.
- **Who is affected:** Dapper hosts, which start faster on a rolling deploy (one pass, not one per instance), and
  anything that watched their stage lines: Elect is no longer `skipped: no election could be held` on every start.
- **What to do:** nothing. See [One migrator is elected](../data/dapper-integration.md#one-migrator),
  [Dapper's stages](../operations/startup/startup-status.md#dapper-stages) and
  [the registry check](../operations/infrastructure/migrations.md#registry-check).

### Services on different integrity rule versions keep comparing {#integrity-rule-negotiation}

*[#2615](https://github.com/whizbang-lib/whizbang/issues/2615)*

- **What changed:** two services on different [stream integrity](../resilience/stream-integrity.md) rules versions
  compare under the highest version both support, instead of pausing until both upgrade. Every integrity message
  advertises the versions its sender supports (rule semantics 2 to 3 and eligibility SQL 1 to 2 on this release). A
  pair pauses only when the two share no version, and the Warning names both ranges and which side must upgrade.
  Checkpoints are stamped under the oldest version a consumer was seen on within
  `Whizbang:StreamIntegrity:PairGuard:BroadcastVersionLookback` (default 1 day). Two new instruments report the
  version each pair compares under and its changes, and migration 906 adds the peer's version range to the kept pair
  halts. Nothing stored is recomputed.
- **Who is affected:** fleets whose services deploy separately; a custom `IRuleFingerprintSource`; code that called
  `IntegrityPairGuard.Stamp`. A service on a release before this one may log one pause (or, before integrity
  exclusions, one halt) for the first ask this release sends it after a start; the next ask resumes the pair.
- **What to do:** a custom `IRuleFingerprintSource` implements `Supported` and `RulesFor(eventTypes, semanticsVersion)`
  (the one-argument `RulesFor` is now an extension). Replace `IntegrityPairGuard.Stamp` with
  `StampFor(peer, side, eventTypes)` or, for a checkpoint, `StampBroadcast(eventTypes)`. Before rolling a consumer back
  to a release before integrity exclusions, unmark its exclusions. See
  [rule version negotiation](../resilience/stream-integrity.md#rule-version-negotiation).

### A due schedule on a stream no live instance holds fires, and an unfired one is reported {#schedules-without-a-live-owner}

*[#2575](https://github.com/whizbang-lib/whizbang/issues/2575)*

- **What changed:** with ownership by map off, the temporal engine claims a due schedule on any instance when no live
  instance holds its stream (no active-stream row, an unassigned one, or an owner the liveness rule calls dead).
  Before, a schedule fired only through its stream's pin, so one created on a fresh stream, such as the framework's
  integrity schedules, never fired. In map mode the claim already followed the partition's owner; the precise wake
  and the due poll now follow it too, instead of the stream's pin, which map mode never writes. Each drain pass also reports Active schedules overdue beyond `Whizbang:Temporal:OverdueWarningMilliseconds`
  with a warning and two gauges on the `Whizbang.Temporal` meter. `IScheduleClaimer` gains `GetOverdueSchedulesAsync`.
- **Who is affected:** a host with a schedule that had stopped firing this way: it fires once on the first pass after
  the upgrade, its missed window coalesced under the default misfire policy. A custom `IScheduleClaimer`
  implementation must add the new member.
- **What to do:** add `Whizbang.Temporal` to an explicit meter allow-list if the host keeps one (`WhizbangMeters.All`
  already lists it). Implement `GetOverdueSchedulesAsync` on a custom claimer: `ScheduleOverdueReading.None` when
  nothing is overdue, `null` when it cannot read. See
  [Temporal Engine](../fundamentals/temporal/temporal-engine.md#which-instance-fires-a-schedule).

### A Dapper event store that overrides `GetAppendSql` passes `@StreamId` for the aggregate id {#dapper-append-stream-id}

*[#3136](https://github.com/whizbang-lib/whizbang/issues/3136)*

- **What changed:** the Dapper PostgreSQL event store's append no longer binds an `@AggregateId` parameter. The
  aggregate id is the stream id, so its statement passes `@StreamId` for both the stream and the aggregate argument of
  `wh_append_event`, and binds the stream id once. What `wh_append_event` receives is unchanged. The driver's
  statements also run as plain Npgsql commands now, so it runs under [native AOT](../operations/deployment/native-aot.md#dapper).
- **Who is affected:** a subclass of `DapperPostgresEventStore` that overrides `GetAppendSql` and names `@AggregateId`.
  Nothing binds that parameter any more, so its append fails.
- **What to do:** replace `@AggregateId` with `@StreamId` in the overridden statement:

```sql{title="An overridden append statement after #3136" description="The aggregate argument of wh_append_event takes @StreamId; @AggregateId is no longer bound." category="Configuration" difficulty="INTERMEDIATE" tags=["Upgrading", "Dapper", "Event Store"] unverified="the shipped statement's shape; a subclass override is not exercised by a test"}
SELECT wh_append_event(
  @EventId, @StreamId, @StreamId, @AggregateType, @EventType,
  @EventData::jsonb, @Metadata::jsonb, @Scope::jsonb, @CreatedAt, @Flags)
```

### The transport consumer worker is hosted only by `AddTransportConsumer` (WHIZ502) {#transport-consumer-whiz502}

*[#3144](https://github.com/whizbang-lib/whizbang/issues/3144)*

- **What changed:** registering `TransportConsumerWorker` by hand (`AddWhizbangWorker<TransportConsumerWorker>()`,
  `AddHostedService<TransportConsumerWorker>()`, or a factory or `ServiceDescriptor` that names it) is a build error,
  [WHIZ502](../operations/diagnostics/whiz502.md). A new form, `AddTransportConsumer(destinations)`, consumes exactly the
  destinations a host names, derives nothing from routing and provisions no routed topology, and registers everything
  the worker depends on.
- **Who is affected:** a host that named its topics and subscriptions by hand and hosted the worker itself. Such a host
  failed container validation, or, with its dependencies registered by hand, ran without its health checks, readiness
  or broker filtering.
- **What to do:** replace `AddSingleton(new TransportConsumerOptions { ... })` plus the hand registration of the worker
  with `.AddTransportConsumer([destinations])`, and drop the hand registrations of its dependencies. See
  [Explicit destinations](../messaging/transports/transport-consumer.md#explicit-destinations).

### A lens query over a model no perspective produces is a build error (WHIZ403) {#lens-query-whiz403}

*[#3143](https://github.com/whizbang-lib/whizbang/issues/3143)*

- **What changed:** a constructor that asks for `ILensQuery<T>` when no perspective of the project's DbContexts
  produces `T` is reported as [WHIZ403](../operations/diagnostics/whiz403.md). Such a class compiled before and failed
  at startup, when the container could not build it. A project with no DbContext is not checked.
- **Who is affected:** a project on the EF Core driver with a lens that never resolved, and a project whose lens query
  is registered by a referenced project.
- **What to do:** add the perspective that produces the model, or, when a referenced project registers the lens query,
  suppress WHIZ403 at that parameter.

### The EF Core driver references EF Core Relational 10.0.16 {#efcore-relational-10-0-16}

*[#3139](https://github.com/whizbang-lib/whizbang/issues/3139)*

- **What changed:** `Whizbang.Data.EFCore.Postgres` references `Microsoft.EntityFrameworkCore.Relational` 10.0.16
  directly. Before, a service resolved Relational through the Npgsql provider's floor, 10.0.0, unless something else
  lifted it. On 10.0.0 a complex property nested inside a JSON-mapped document and renamed with `HasJsonPropertyName`
  was written under its declared name but read and queried under its C# name: it read back empty (a collection as
  null), and a containment query for it matched nothing. The framework's own scope document is one: its extensions are
  stored as `ex`, and a tracked save of such a row threw "null value when saving changes". 10.0.16 reads and queries
  the name it writes, so every consumer now uses the same keys. Rows written on 10.0.0 already hold the declared names,
  so nothing stored is rewritten.
- **Who is affected:** every service on the EF Core driver that resolved a Relational patch below 10.0.16; it is
  lifted to 10.0.16.
- **What to do:** nothing, unless the service pins `Microsoft.EntityFrameworkCore.Relational` below 10.0.16: lift the
  pin. See [EF Core version](../data/efcore-integration.md#efcore-version).

### `IDbExecutor` and `DapperDbExecutor` are removed; the Dapper stores run natively {#dapper-executor-removed}

*[#3150](https://github.com/whizbang-lib/whizbang/issues/3150)*

- **What changed:** the Dapper SQLite driver and the `Whizbang.Data.Dapper.Custom` base stores (`DapperEventStoreBase`,
  `DapperSequenceProviderBase`, `DapperRequestResponseStoreBase`) ran their statements through `IDbExecutor`, whose
  Dapper implementation builds code at run time and cannot run under native AOT. Every statement now runs as a
  [`DbStatement`](../extending/extensibility/custom-storage.md#dbstatement), a plain ADO.NET command, and SQLite rows are
  written in exactly the form they were before. `IDbExecutor` (`Whizbang.Core.Data`) and `DapperDbExecutor`
  (`Whizbang.Data.Dapper.Custom`) are removed, with the `IDbExecutor` parameter of every Dapper store and base class
  constructor, the base classes' `Executor` property, and the `IDbExecutor` registration `AddWhizbangPostgres` made. Each
  base class gains `protected virtual CreateStatement`, the one place a driver says which command its statements run as.
  The SQLite stores no longer need the `SqliteGuidHandler` and `SqliteDateTimeOffsetHandler` Dapper type handlers.
- **Who is affected (breaking):** code that constructs a Dapper store itself, a custom driver built on the base stores,
  and code that resolved `IDbExecutor` from the container or called it. Hosts on `AddWhizbangPostgres` change nothing.
- **What to do:** construct a store without the executor argument, for example
  `new DapperSqliteEventStore(connectionFactory, jsonOptions, policyEngine)` or
  `new DapperPostgresSequenceProvider(connectionFactory)`. A custom driver's base constructor call drops it the same way
  (`base(connectionFactory, jsonOptions)`). To change how a custom driver's statements run (its own command, a wrapper, a
  retry), override `CreateStatement`, or a single statement member (`QueryEventsBetweenAsync`,
  `ExecuteUpdateSequenceAsync`, `QueryRequestAsync` and the others). Code that ran SQL through `IDbExecutor` runs it as a
  `DbStatement` or through Dapper directly. A host that registered `SqliteGuidHandler` or `SqliteDateTimeOffsetHandler`
  only for the SQLite stores can stop registering them. See
  [Dapper base stores](../extending/extensibility/custom-storage.md#dapper-base-stores) and
  [Native AOT](../operations/deployment/native-aot.md#dapper).

### `Whizbang.Sagas` registers its messages from generated code {#sagas-generated-registration}

*[#3248](https://github.com/whizbang-lib/whizbang/issues/3248)*

- **What changed:** `Whizbang.Sagas` kept its message registration by hand (`SagasJsonContext` and a hand-written
  catalog). It is now built with the same message generators a consumer's assembly uses, so every message it declares
  is registered by its generated module initializer: its wire name, its envelope, its former names and its polymorphic
  routes. `SagasJsonContext` is removed. The former name of `SagaCompletionStalledEvent` is kept in the package's
  pinned-type ledger, so messages stored under it still resolve.
- **Who is affected:** code that named `SagasJsonContext` directly. Hosts resolve saga messages through the combined
  JSON options and are not affected.
- **What to do:** replace any direct use of `SagasJsonContext` with the combined options
  (`JsonContextRegistry.CreateCombinedOptions()`), which include every saga message.

### The SQLite stores apply their own schema, with the `wh_` table names {#sqlite-schema-initializer}

*[#3181](https://github.com/whizbang-lib/whizbang/issues/3181), [#3247](https://github.com/whizbang-lib/whizbang/issues/3247)*

- **What changed:** the schema file embedded in `Whizbang.Data.Dapper.Sqlite` created tables its stores never used,
  and nothing applied it. It now creates exactly the tables and indexes the stores use, and the new
  `SqliteSchemaInitializer` applies it. Every statement in it is idempotent. The SQLite tables also take the names every
  other driver uses: `wh_event_store`, `wh_request_response` and `wh_sequences`, in place of `whizbang_event_store`,
  `whizbang_request_response` and `whizbang_sequences`.
- **Who is affected:** hosts on the SQLite stores, which wrote their own DDL for those tables.
- **What to do:** call `await new SqliteSchemaInitializer(connectionFactory).InitializeSchemaAsync()` on every start,
  before the stores are used, in place of your own DDL. There is no upgrade step for the rename: a SQLite database
  created by an earlier release keeps its `whizbang_*` tables, which the stores no longer read, so create a new
  database or rename those tables yourself. There is no registration call for SQLite. See
  [The SQLite stores](../data/drivers.md#sqlite-driver).

### A perspective row written through the store fills its promoted columns {#store-writes-fill-promoted-columns}

*[#3179](https://github.com/whizbang-lib/whizbang/issues/3179)*

- **What changed:** `IPerspectiveStore<T>`'s `UpsertAsync`, `TryUpsertAsync` and `UpsertByPartitionKeyAsync` wrote the
  document only, so a row seeded, migrated or written by a test through the store left every `[PhysicalField]` column
  NULL, and a filter or index on one of them did not find it. Every write given no physical values now writes the row
  the model's runner writes, on the Dapper PostgreSQL store and the EF Core store alike: the promoted columns filled, and
  a Split model's document without its promoted fields. A model with no generated perspective is written as before.
- **Who is affected:** code that writes perspective rows through the store outside a perspective runner, and tests
  that relied on those columns being NULL.
- **What to do:** nothing. The upgrade does not rewrite rows written that way before it: a row's columns are filled
  the next time it is written, by its runner or through the store, or when the model is rebuilt. See [Rows written through the store](../fundamentals/perspectives/physical-fields.md#rows-written-through-the-store).

### A perspective document's two writers store every member under one key {#document-keys-aligned}

*[#3139](https://github.com/whizbang-lib/whizbang/issues/3139). Migration 1396.*

- **What changed:** a perspective document has two writers on the EF Core driver. Entity Framework reads, queries and
  saves it under its model's names (`HasJsonPropertyName`, and `[JsonPropertyName]` on a scalar); the fast write path
  (the atomic upsert) serializes the model, which honors `[JsonPropertyName]` everywhere and never sees a fluent rename.
  Two changes close the gap. The Whizbang options extension adds a convention that gives a nested object or collection
  its `[JsonPropertyName]`, so Entity Framework uses the key the serializer writes (an explicit `HasJsonPropertyName`
  still wins). A member the two still name differently (a fluent rename) is aligned by default
  (`DocumentKeyAlignment.AlignWithModel`): the fast write path writes Entity Framework's keys, with no change to its SQL
  or per-write work. A model that opts out with `modelBuilder.UseWhizbangDocumentKeyAlignment(DocumentKeyAlignment.Refuse)`
  fails when it is built with `DocumentKeyMismatchException`, naming the type, the member path and both keys. One member
  the model names two ways, or two members landing on one key, cannot be aligned and is refused either way.
- **Who is affected:** services on the EF Core driver whose perspective models rename a document member fluently with
  `HasJsonPropertyName`, or rename a nested object or collection with `[JsonPropertyName]`. A hand-configured context
  that maps `PerspectiveScope` with `ToJson("scope")` and carries the options extension now reads the scope's
  extensions under `ex` without mapping the key itself.
- **What happens on the first start:** a service moves the keys its stored documents hold to the keys its model now
  reads, in two cases: a member the model renames fluently (with `HasJsonPropertyName`) that the fast write path stored
  under the serializer's key, and a nested object or collection renamed only by `[JsonPropertyName]` that Entity
  Framework itself stored under its C# name on a tracked save. A member the context names with `HasJsonPropertyName`
  itself, such as the scope's extensions in the generated contexts, is not scanned. The move is a journaled stored-form
  rewrite (`document-key:<table>:<hash>`, migration 1396) that runs in batches under its own lock at startup and in the
  maintenance cycle, never overwrites a value (a row holding both keys keeps both), does nothing the second time, and
  waits while an instance of an earlier release is still running, so nothing writes an old key behind it. Until a table
  is settled, Entity Framework reads a document the rewrite has not reached yet without the moved member.
- **What to do:** nothing for the default. To keep the old refusal instead of alignment, call
  `UseWhizbangDocumentKeyAlignment(DocumentKeyAlignment.Refuse)` in `OnModelCreating`. If startup fails with
  `DocumentKeyMismatchException`, give the listed members one name each. Deploy without a mixed fleet, or expect the
  rewrite to wait until the last instance of the earlier release stops. See
  [Document Keys](../fundamentals/perspectives/document-keys.md).

### `Whizbang.Transports.HotChocolate` runs on HotChocolate 16 {#hotchocolate-16}

*[#3142](https://github.com/whizbang-lib/whizbang/issues/3142)*

- **What changed:** the transport moves from HotChocolate 15 to HotChocolate 16, and its GraphQL fields are written at
  compile time instead of bound by reflection: the transport's own query fields come from HotChocolate's source
  generator, and the fields Whizbang generates for `[GraphQLLens]` lenses and `[CommandEndpoint(GraphQLMutation = ...)]`
  commands are declared through the descriptor with resolver delegates. Generated mutations compile again (their
  dispatch call matched no `IDispatcher.LocalInvokeAsync` overload). `[UseRequirePermission]` applied where HotChocolate
  supplies no member now fails schema creation instead of letting every caller through. A trimmed or native AOT publish
  gets the HotChocolate trimming roots from the package.
- **Who is affected (breaking):** every application that references `Whizbang.Transports.HotChocolate`.
- **What to do:**
  - Move the application to HotChocolate 16 (16.8.2 or later) and add `HotChocolate.Types.Analyzers` for its own types;
    HotChocolate's 15 to 16 migration guide lists its renames (`ISchema` to `Schema`, `IOperationResult` to
    `OperationResult`, the scalar coercion methods, `...Definition` to `...Configuration`).
  - Register generated mutations with `.AddWhizbangMutations()` instead of `.AddTypeExtension<XCommandMutation>()` for
    each one. The mutation classes no longer carry `[ExtendObjectType]`; their hooks are unchanged.
  - Drop any `Query` class kept in a lens's namespace only for the generated lens fields: they extend the query type by
    name. `AddWhizbangLensQueries()` is still the registration.
  - Replace uses of `WhizbangStartupQueries` and `WhizbangApplyStackQueries`, which are no longer public, with
    `AddWhizbangStartupStatus()` and `AddWhizbangApplyStacks()`.
  - Replace `GraphQLLensScopeResolver.OPTIONS_CONTEXT_KEY`, which is removed, with
    `IDescriptorContext.Features.Get<WhizbangGraphQLOptions>()`.

  See [Moving to HotChocolate 16](../apis/graphql/setup.md#hotchocolate-16) and
  [GraphQL and native AOT](../apis/graphql/native-aot.md).

### `PerspectiveSchemas.Sql` is `static readonly`, not `const` {#perspective-schemas-sql-static-readonly}

*[#3238](https://github.com/whizbang-lib/whizbang/issues/3238)*

- **What changed:** the generated `Whizbang.Generated.PerspectiveSchemas.Sql` is now `static readonly` instead of
  `const`. The perspective DDL the generators emit (in `PerspectiveSchemas` and in every context's generated schema
  extensions) grew with every perspective and every context that maps it, and as ordinary string literals it filled the
  assembly's user-string heap (16,777,215 bytes), so a project with many perspectives failed to compile with CS8103 (the
  error pointed at a migration's file name, the literal emitted when the heap filled). Both generators now emit that DDL
  as UTF-8 literals, which the compiler keeps in the data section, decoded once to exactly the text they carried before,
  so every recorded perspective hash is unchanged.
- **Who is affected:** code that used `PerspectiveSchemas.Sql` where a constant is required: an attribute argument, a
  `case` label, or another `const`.
- **What to do:** read it at run time instead. Passing it, or `PerspectiveSchemas.Entries`, to a registration method
  ([the Dapper driver's schema initialization](../data/drivers.md#dapper-named-schema)) is unchanged.

{verified: GeneratedSqlUtf8LiteralTests.PerspectiveSchemas_CarryThePerspectiveDdlOnlyAsUtf8LiteralsAsync, GeneratedSqlUtf8LiteralTests.TheSchemaExtensions_CarryThePerspectiveDdlOnlyAsUtf8LiteralsAsync}

### `PerspectiveRow<TModel>` members are settable, and none is required {#perspective-row-settable}

*[#3176](https://github.com/whizbang-lib/whizbang/issues/3176)*

- **What changed:** every member of `PerspectiveRow<TModel>` (`Id`, `Data`, `Metadata`, `Scope`, `CreatedAt`,
  `UpdatedAt`, `Version`, `DeletedId`, `DeletedAt`) is `{ get; set; }`, and none is `required` or `init`. EF Core's
  query precompiler assigns each member after it builds a row, which an `init` or `required` member refuses. A new
  warning, [WHIZ206](../operations/diagnostics/whiz206.md), reports a get-only or init-only collection in a perspective
  model, only in a native AOT build of a project on the EF Core driver. A JIT build behaves as before.
- **Who is affected:** code that builds `PerspectiveRow<TModel>` itself (tests, fixtures, a hand-written store) and
  relied on the compiler to require a member in an object initializer; and, once it publishes as native AOT on the EF
  Core driver, a perspective model with a get-only or init-only collection.
- **What to do:** object initializers still compile; set every member your code relies on, since a member left out now
  keeps its default instead of failing the build. Give each collection WHIZ206 reports a public setter. See
  [Native AOT: models and queries](../operations/deployment/native-aot-models-and-queries.md).

{verified: PerspectiveRowSettableMembersTests.NoMember_IsRequiredAsync, PerspectiveRowSettableMembersTests.EveryMember_HasAPublicSetter_ThatIsNotInitOnlyAsync, PerspectiveModelCollectionSetterAnalyzerTests.AnInitOnlyList_IsReportedAtItsProperty_AdvisingASetterAsync}

### A `net11.0` application built with an early .NET 11 SDK runs without the quick JIT compile {#net11-quick-jit}

*[#3391](https://github.com/whizbang-lib/whizbang/issues/3391)*

- **What changed:** .NET 11.0.0 and 11.0.1 can lose a local variable across an `await` in a method the JIT compiled
  quickly. The packages now set `TieredCompilationQuickJit=false` for a `net11.0` application whose SDK bundles a runtime
  older than 11.0.2, and a process that runs exposed anyway logs one warning at startup, WHIZ713.
- **Who is affected:** applications that target `net11.0`, and any process that runs on .NET 11.0.0 or 11.0.1. Native AOT
  applications are not.
- **What to do:** nothing; the start is a little slower until you build with a fixed SDK. If WHIZ713 is logged, follow
  [what it says](../operations/deployment/dotnet-11-quick-jit.md#startup-warning). To keep the quick compile on, set
  `TieredCompilationQuickJit` yourself or [opt out](../operations/deployment/dotnet-11-quick-jit.md#opt-out).

{verified: RuntimeAsyncJitFaultTests.EveryCombinationOfTheFourConditions_IsExposedOnlyWhenAllHoldAsync, WhizbangStartupLoggerTests.HostStart_OnAnAffectedRuntime_WarnsOnceNamingTheCauseAndTheFixAsync}

### The `net11.0` build depends on EF Core 11 and Npgsql 11 {#net11-efcore-11}

*[#3167](https://github.com/whizbang-lib/whizbang/issues/3167)*

- **What changed:** each target framework's build now carries its own dependency floors. The `net11.0` build of the
  EF Core driver depends on EF Core and EF Core Relational 11.0.1, `Npgsql` 11.0.0 and
  `Npgsql.EntityFrameworkCore.PostgreSQL` 11.0.0, and every `net11.0` package on `Microsoft.Extensions.*` 11.0.1. The
  `net10.0` build is unchanged: EF Core 10.0.16, `Npgsql` 10.0.1, the provider 10.0.0. `Pgvector.EntityFrameworkCore`
  stays at 0.3.0 on both.
- **Who is affected:** applications that target `net11.0`. An application on `net10.0` gets nothing new.
- **What to do:** on `net11.0`, a direct reference to any of those packages must be on version 11 (lift a pin on
  EF Core 10 or the Npgsql provider 10, or remove it). Read [what differs between the
  lines](../data/efcore-integration.md#efcore-version): some generated SQL and two exception types. Nothing stored is
  rewritten.

{verified: EntityFrameworkCore10LineTests.LoadedPackages_AreTheEfCore10LineAsync, EntityFrameworkCore11LineTests.LoadedPackages_AreTheEfCore11LineAsync}

### Plaintext protected members are rebuilt once on upgrade {#protected-storage-record}

*[#3186](https://github.com/whizbang-lib/whizbang/issues/3186)*

- **What changed:** migration 1561 records the stored form (plaintext or ciphertext) of each `[Protected]` member of a
  perspective model, and a member whose storage changes is queried as ciphertext until a rebuild has rewritten its
  rows, which the service now queues itself. Nothing recorded the form before, so at the first start of this release
  every **plaintext** protected member on a table that already holds rows converts once: it is opened on read, and a
  filter or sort on it is refused with `ProtectedDataException`, until a blue-green rebuild of its perspective
  (requested by `protected-storage`) has rewritten the table. Ciphertext members, and plaintext members on empty
  tables, are settled at once. A member still converting is also erased like a plaintext one.
- **Who is affected:** services with perspective models that have a `Storage = ProtectedStorage.Plaintext` member, or
  run under `Whizbang:DataProtection:DefaultProjectionStorage` set to `Plaintext`, on tables with rows.
- **What to do:** plan for one blue-green rebuild of each such perspective after the upgrade (disk space and staging
  load as for any [blue-green rebuild](../fundamentals/perspectives/rebuild.md#blue-green)), and for queries that filter
  or sort on those members failing until it finishes. Deploy without a mixed fleet, or expect the rebuild to wait until
  the instances of the previous release are gone ([rolling upgrades](../operations/startup/rolling-upgrades.md#protected-member-storage)).
  See [changing a member's storage](../fundamentals/security/subject-data-protection.md#changing-a-members-storage).

{verified: ProtectedFormsSqlTests.Reconcile_AFirstRecord_OfAPlaintextMemberOnATableWithRows_IsConvertingAndQueuesItsRebuildAsync, ProtectedFormsSqlTests.Reconcile_AFirstRecord_OnAnEmptyTable_OrOfACiphertextMember_IsSettledAsync, ProtectedFormsSqlTests.Reconcile_ALiveInstanceOfAnEarlierRelease_HoldsTheRebuildUntilItIsGoneAsync}

### The canonical temporal JSON reader/writers are top-level types; regenerate a compiled model {#canonical-temporal-reader-writers}

*[#3320](https://github.com/whizbang-lib/whizbang/issues/3320), [#3327](https://github.com/whizbang-lib/whizbang/issues/3327)*

- **What changed:** a compiled model of a Whizbang context (`dotnet ef dbcontext optimize`) now compiles and loads. The
  canonical temporal JSON reader/writers of the EF Core driver were nested types, which the generated model could not
  construct (CS1729); they are now top-level types in the same namespace,
  `Whizbang.Data.EFCore.Postgres.Perspectives`:

  | Before | Now |
  |---|---|
  | `CanonicalTemporalJsonReaderWriters.Instant` | `CanonicalInstantJsonReaderWriter` |
  | `CanonicalTemporalJsonReaderWriters.OffsetInstant` | `CanonicalOffsetInstantJsonReaderWriter` |
  | `CanonicalTemporalJsonReaderWriters.Day` | `CanonicalDayJsonReaderWriter` |
  | `CanonicalTemporalJsonReaderWriters.TimeOfDay` | `CanonicalTimeOfDayJsonReaderWriter` |
  | `CanonicalTemporalJsonReaderWriters.Duration` | `CanonicalDurationJsonReaderWriter` |

  `CanonicalTemporalJsonReaderWriters.TypeFor` is unchanged. The event body's `EventData` also has a sentinel the
  Npgsql provider renders as valid JSON, so the compiled model no longer throws `JsonReaderException` while it
  initializes. The stored form of every date, time and duration, and every stored event body, is unchanged.
- **Who is affected:** code that names one of those reader/writers directly, and any application with a compiled model
  generated by an earlier release.
- **What to do:** rename the types as above, and regenerate the compiled model. See
  [compiled models compile and load](../operations/deployment/native-aot.md#compiled-model).

{verified: CompiledModelCompilationTests.GeneratedContext_CompiledModel_CompilesAsync, CompiledModelCompilationTests.GeneratedContext_CompiledModel_NamesTheReaderWriterByItsInstanceAsync, CompiledModelLoadTests.GeneratedContext_CompiledModel_LoadsInAProcessOfItsOwnAsync}

### `JsonbContainmentSql.TryBuild` takes the provider's expression factory {#jsonb-containment-trybuild}

*[#3317](https://github.com/whizbang-lib/whizbang/issues/3317)*

- **What changed:** every jsonb containment test a perspective filter compiles to is built by the Npgsql provider's
  public `NpgsqlSqlExpressionFactory.Contains`, so `JsonbContainmentSql.TryBuild` now takes that factory as its first
  argument. The SQL is the same statement with the same plan; the only textual change is that a containment test inside
  `AND` or `OR` is no longer wrapped in its own parentheses.
- **Who is affected:** code that calls `JsonbContainmentSql.TryBuild` directly, and tests that compare generated SQL
  text exactly.
- **What to do:** pass the factory first,
  `TryBuild((NpgsqlSqlExpressionFactory)sqlExpressionFactory, member, value)`, and drop the extra parentheses from
  expected SQL. See [JSONB containment](../fundamentals/perspectives/jsonb-containment.md#provider-versions).

{verified: ContainmentOperatorConstructionTests.EveryContainmentBuilder_CallsThePublicFactoryAsync}

### A stalled Azure Service Bus receiver is replaced later, and alone {#receive-liveness-confirmation}

*[#3331](https://github.com/whizbang-lib/whizbang/issues/3331), [#3462](https://github.com/whizbang-lib/whizbang/issues/3462)*

- **What changed:** the receive-liveness watchdog replaces a silent subscription only when the same message has stayed the
  oldest one waiting for `ReceiveLivenessStallConfirmation`, a new option. Before, one reading was enough, and every
  subscription of the instance was established again. Now only the stalled one is. With the defaults a stalled
  receiver is replaced 15 to 19 minutes after its last message, where it was 5 to 6. A subscription that keeps receiving
  is now checked too, every `ReceiveLivenessBusyCheckInterval`, so it can be replaced over one stuck message.
- **Who is affected:** services on Azure Service Bus that rely on a stall being recovered quickly, and any that set
  `MaxAutoLockRenewalDuration` to unlimited: their stalls are only logged until the option is set.
- **What to do:** to recover sooner, set
  `Whizbang:Transports:AzureServiceBus:ReceiveLivenessStallConfirmation` to a shorter time, no less than your longest
  message handling time. With unlimited lock renewal, set it. Code that subscribes to the transport directly should
  handle `ISubscription.OnDisconnected`, or a stall still establishes every subscription again. See
  [receive liveness](../messaging/transports/azure-service-bus.md#receive-liveness).

{verified: ReceiveLivenessWatchdogTests.ProbeAsync_BacklogStaysPastTheConfirmationTime_RecoversAtTheDocumentedDelayAsync, ReceiveLivenessWatchdogTests.StallConfirmation_NotSetWithUnlimitedRenewal_NeverConfirmsAsync, AzureServiceBusTransportLivenessWiringTests.StalledSubscription_WithADisconnectListener_IsTheOnlyOneReportedAsync}

### A failed inbox message holds back the later ones already leased {#inbox-stream-prefix}

*[#3346](https://github.com/whizbang-lib/whizbang/issues/3346), migration 1800.*

- **What changed:** when an inbox message fails, the inbox drain no longer fetches the later messages of its kind
  (commands or events) on its stream before its retry, even those its instance had already leased. They wait until the
  message succeeds or is dead-lettered, and the wait is charged no attempt. Messages one fetch had already handed to the
  dispatcher are still dispatched.
- **Who is affected:** services where a handler can keep failing on one message: the later messages of its kind on that
  stream now wait for it. Other streams, and the other kind on the same stream, go on.
- **What to do:** nothing for the order itself. If a stream stops moving, `wh_report_inbox_rows_awaiting_head()` names the
  failed message that holds it, with its last error; fix the cause. See
  [an inbox stream is dispatched only as a prefix](../fundamentals/work-coordinator/per-stream-drain.md#an-inbox-stream-is-dispatched-only-as-a-prefix)
  and [the report](../fundamentals/work-coordinator/claim-loop.md#a-row-waiting-for-its-stream-head).

{verified: InboxDrainPrefixSqlTests.Fetch_TheHeadOfALeasedRunFails_ReturnsNothingAheadOfItsRetryAsync, InboxDrainPrefixSqlTests.Fetch_OnceTheRetryIsClaimed_TheStreamIsOfferedAndDispatchedInOrder_UnchargedForTheWaitAsync, InboxDrainPrefixSqlTests.Fetch_AFailedRow_HoldsBackOnlyItsOwnKindAsync}

### A returned message names the message that produced it as its cause {#returned-message-causation}

*[#3501](https://github.com/whizbang-lib/whizbang/issues/3501)*

- **What changed:** the stored copy of a message a receptor returns carries the handled message's id as its causation
  id, and the flow's correlation id at every level of an in-process chain. Before, it carried the handled message's own
  causation id (its grandparent), and a message returned one level down an in-process chain carried a new correlation
  id. A constituent a service expands from its own composite at publish names the composite as its cause, as every
  receiver's copy already did. Message ids, stream order and deduplication are unchanged.
- **Who is affected:** anything that reads causation or correlation ids from stored messages: causal chain lookups,
  audit records and tracing tools. Messages stored before the upgrade keep the values they were written with, so a
  reader that follows stored chains sees both forms.
- **What to do:** nothing to deploy in order: services on the earlier and the later version exchange messages as
  before. A tool that compensated for the skipped level (reading a returned message's cause as a sibling) should stop
  doing so for messages written after the upgrade. See
  [returned message lineage](../fundamentals/messages/cascade-context.md#returned-message-lineage).

{verified: DispatcherCascadeCausationTests.LocalInvoke_ReturnedEvent_OutboxCopyIsCausedByTheHandledMessageAsync, DispatcherCascadeCausationTests.LocalChain_ThreeLevels_CorrelationIsTheRoots_AndEachCausationIsTheDirectParentAsync, DispatcherCompositePublishFanoutTests.OwnedComposite_StoredConstituents_AreCausedByTheComposite_AsEveryReceiversAreAsync}

### Three instruments that were never recorded are removed {#unrecorded-instruments-removed}

*[#3500](https://github.com/whizbang-lib/whizbang/issues/3500)*

- **What changed:** `whizbang.workers.pinned_pool.connection_recycles`, `whizbang.maintenance.task.duration` and
  `whizbang.maintenance.task.rows_affected` are removed, with `PinnedPoolMetrics.ConnectionRecycles`,
  `WorkCoordinatorMetrics.MaintenanceTaskDuration` and `WorkCoordinatorMetrics.MaintenanceTaskRowsAffected`. Nothing
  recorded them: the connection pool recycles a connection inside the database driver, where the library has no
  event to count, and maintenance task cost is recorded on the `Whizbang.Maintenance` meter.
  `whizbang.lifecycle_coordinator.stage_transitions`, which was also never recorded, now counts each lifecycle stage a
  tracked event enters.
- **Who is affected:** dashboards or alerts on one of the three removed series, and code that names one of the three
  properties.
- **What to do:** delete the panels: the series were always zero. For maintenance task cost use
  `whizbang.maintenance.task_duration` and `whizbang.maintenance.rows_affected`. See
  [every instrument is recorded](../operations/observability/metrics.md#every-instrument-is-recorded).

{verified: MetricsRecordingSiteGuardTests.EveryDeclaredInstrument_IsUsedSomewhere_OrIsAKnownGapAsync, LifecycleCoordinatorMetricsTests.AdvancingATrackedEvent_CountsEachStageItEnters_OnceAsync}

### Three dispatcher instruments are removed, and the rest of the unrecorded ones are recorded {#unrecorded-dispatcher-instruments-removed}

*[#3500](https://github.com/whizbang-lib/whizbang/issues/3500)*

- **What changed:** three `Whizbang.Dispatcher` instruments that nothing recorded are removed, with their properties
  on `DispatcherMetrics`:
  - `whizbang.dispatcher.cascade_extraction.duration` (`CascadeExtractionDuration`): a receptor's result is extracted
    one message at a time as each is dispatched, so extraction has no time of its own; timing it would mean building
    the whole list first, an allocation on every cascade.
  - `whizbang.dispatcher.duplicates_detected` (`DuplicatesDetected`): the dispatcher does not deduplicate; the inbox
    does.
  - `whizbang.dispatcher.tag_processing.duration` (`TagProcessingDuration`): the same measurement as
    `whizbang.lifecycle.tag_processing.duration`, which the tag processor now records for every caller.

  Every other instrument of `Whizbang.Dispatcher`, `Whizbang.Lifecycle` and `Whizbang.Sagas` that was declared but
  never recorded is now recorded, with the tags the
  [metrics reference](../operations/observability/metrics.md#dispatcher) lists.
- **Who is affected:** dashboards or alerts on one of the three removed series, code that names one of the three
  properties, and dashboards that treated the now recorded series as always zero.
- **What to do:** delete the panels on the removed series: they were always empty. For a cascade use
  `whizbang.dispatcher.cascade.duration` and `whizbang.dispatcher.cascade.event_count`; for tag processing use
  `whizbang.lifecycle.tag_processing.duration`. Alerts on `whizbang.dispatcher.perspective_sync_timeouts`,
  `whizbang.lifecycle.tag_hook.errors` and `whizbang.sagas.failed` can now fire: review their thresholds. See
  [which meter times a receptor](../operations/observability/metrics.md#which-meter-times-a-receptor).

{verified: DispatcherObservabilityTests.ReceptorInvoked_ItsTimeIsRecordedOnce_TaggedByMessageTypeAsync, MessageTagProcessorMetricsTests.HookThatRuns_IsCountedAndTimed_TaggedByHookTypeAndStageAsync, SagaMetricsRecordingTests.Completion_ThatWinsTheRun_IsCountedOnce_TaggedByItsFinalStatusAsync}

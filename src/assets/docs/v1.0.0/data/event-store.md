---
title: Event Store
pageType: concept
verifiedAgainstCommit: 0bc6065b
verifiedDate: 2026-08-05
version: 1.0.0
category: Data Access
order: 4
description: >-
  Event sourcing and stream storage - event streams, replay, checkpoints,
  snapshots, and temporal queries
tags: >-
  event-sourcing, event-store, streams, replay, checkpoints, snapshots,
  postgresql
codeReferences:
  - src/Whizbang.Core/Messaging/IEventStore.cs
  - src/Whizbang.Data.Postgres/MetadataHistoryConversionStep.cs
  - src/Whizbang.Core/Configuration/MetadataHistoryConversionOptions.cs
  - src/Whizbang.Data.Postgres/Migrations/441_MetadataHistoryConversionReportsWhatIsLeft.sql
  - src/Whizbang.Core/Messaging/IWorkCoordinator.cs
  - src/Whizbang.Core/Messaging/IEventUpcaster.cs
  - src/Whizbang.Data.Schema/Schemas/EventStoreSchema.cs
  - src/Whizbang.Data.EFCore.Postgres/EFCoreEventStore.cs
  - src/Whizbang.Data.Postgres/Migrations/077_FullBodySplit.sql
  - src/Whizbang.Data.Postgres/Migrations/078_DropInlineBodyColumns.sql
  - src/Whizbang.Data.Postgres/Migrations/285_StoredMetadataIsSlimAndStaged.sql
  - src/Whizbang.Data.Postgres/Migrations/286_RoutesAndTraces.sql
  - src/Whizbang.Core/Attributes/StoredMetadataAttribute.cs
  - src/Whizbang.Core/Messaging/EventStoreMetadataOptions.cs
  - src/Whizbang.Core/Messaging/EventStoreMetadataSettings.cs
  - src/Whizbang.Core/Messaging/StoredMetadataRegistry.cs
  - src/Whizbang.Core/Observability/RouteNormalizer.cs
  - src/Whizbang.Generators/StoredMetadataRegistryGenerator.cs
  - src/Whizbang.Data.Postgres/MetadataDistillationStep.cs
  - src/Whizbang.Data.Postgres/Migrations/298_ConvertHistoricalMetadata.sql
  - src/Whizbang.Data.Postgres/Migrations/537_StoredMetadataLeavesOutWhatTheRowHolds.sql
  - src/Whizbang.Core/Observability/EnvelopeMetadata.cs
  - src/Whizbang.Core/Data/IJsonbPersistenceAdapter.cs
  - src/Whizbang.Core/Messaging/HeartbeatRequest.cs
  - src/Whizbang.Data.Postgres/MetadataTrimGateStep.cs
  - src/Whizbang.Data.Postgres/MetadataHistoryConversionStep.cs
  - src/Whizbang.Data.Postgres/PostgresRouteTraceStore.cs
  - src/Whizbang.Core/Serialization/StoredVectorConverters.cs
  - src/Whizbang.Core/Attributes/StoredAsJsonArrayAttribute.cs
  - src/Whizbang.Generators/MessageJsonContextGenerator.StoredVectors.cs
  - src/Whizbang.Core/Serialization/StoredVectorPaths.cs
  - src/Whizbang.Data.Postgres/VectorPackingGateStep.cs
  - src/Whizbang.Data.Postgres/StoredVectorReadersStartupStep.cs
  - src/Whizbang.Data.Postgres/Migrations/720_VectorEventBodiesArePackedOnceEveryInstanceReadsThem.sql
  - src/Whizbang.Data.Postgres/Migrations/721_StoredBodiesLeaveInTheWireForm.sql
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/InMemoryEventStoreTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EFCoreEventStoreTests.cs
  - tests/Whizbang.Data.Schema.Tests/Schemas/EventStoreSchemaTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/MessageUpcasterPipelineTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperPostgresEventStore.RetryTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/MetadataHistoryConversionSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Performance/MetadataHistoryConversionCostScenarioTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperStoredMetadataTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StoredMetadataRowValuesSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StoredMetadataRowValuesReadTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperStoredMetadataRowValuesTests.cs
  - tests/Whizbang.Core.Tests/Observability/EnvelopeMetadataRowValuesTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StoredMetadataTrimGateSqlTests.cs
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/HeartbeatRequestStoredFormLevelTests.cs
  - tests/Whizbang.Core.Tests/Serialization/StoredVectorConvertersTests.cs
  - tests/Whizbang.Core.Tests/Serialization/StoredVectorEventReadTests.cs
  - tests/Whizbang.Generators.Tests/MessageJsonContextStoredVectorTests.cs
  - tests/Whizbang.Core.Tests/Serialization/StoredVectorPathsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PackedVectorStorageSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PackedVectorGateSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PackedVectorReaderGuardSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/PackedVectorExportSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/Migrations/PackedVectorExportInventoryTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperPackedVectorTests.cs
lastMaintainedCommit: '01f07906'
---

# Event Store

The **Event Store** is the append-only log of all domain events in your system. It provides event sourcing capabilities, stream-based processing, and time-travel queries for rebuilding read models from any point in history.

## Event Sourcing Fundamentals

**Event Sourcing** stores state changes as a sequence of events rather than current state:

```mermaid{caption="Event sourcing keeps the full event history (OrderCreated → OrderPaid → OrderShipped) rather than only the current-state row that traditional table storage keeps."}
flowchart RL
    subgraph EventSourcing["Event Sourcing"]
        Stream["Event Stream<br/>OrderCreated<br/>OrderPaid<br/>OrderShipped<br/>(full history)"]
    end

    subgraph Traditional["Traditional State Storage"]
        Table["Order Table<br/>order_id: abc<br/>status: Shipped<br/>total: $100<br/>(current state)"]
    end

    Stream --> Table
```

**Benefits**:
- **Complete Audit Trail**: Every state change recorded forever
- **Temporal Queries**: "What was the order status at 2PM yesterday?"
- **Replay**: Rebuild read models from events
- **Debugging**: Reproduce exact system state for troubleshooting
- **Analytics**: Mine event history for business insights

---

## Event Stream Schema

### Core Tables

```sql{title="Core Tables" description="Core Tables" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "Sql", "Core", "Tables"]}
-- Event stream (append-only). DDL is generated from the C# schema definition
-- (EventStoreSchema) by EnsureWhizbangDatabaseInitializedAsync().
CREATE TABLE IF NOT EXISTS wh_event_store (
    event_id UUID PRIMARY KEY,                -- UUIDv7 (time-ordered), assigned client-side
    stream_id UUID NOT NULL,                  -- Stream identifier
    aggregate_id UUID NOT NULL,               -- Aggregate/entity ID
    aggregate_type VARCHAR(500) NOT NULL,     -- 'Order', 'Customer', etc.

    event_type VARCHAR(500) NOT NULL,         -- 'OrderCreatedEvent', etc.
    event_data JSONB NOT NULL,                -- Event payload
    metadata JSONB NOT NULL,                  -- Envelope context (hops, correlation)
    scope JSONB,                              -- Security/tenant scope

    version INTEGER NOT NULL,                 -- Position in stream (1, 2, 3, ...)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    flags INTEGER NOT NULL DEFAULT 0          -- EventFlags bitmask (collective/composite)
);

-- Indexes (unique per-stream and per-aggregate versions)
CREATE UNIQUE INDEX idx_event_store_stream ON wh_event_store (stream_id, version);
CREATE UNIQUE INDEX idx_event_store_aggregate ON wh_event_store (aggregate_id, version);
CREATE INDEX idx_event_store_aggregate_type ON wh_event_store (aggregate_type, created_at);
```

:::updated
**Pointer/body split** (migrations `077_FullBodySplit` / `078_DropInlineBodyColumns`): the `event_data` and `metadata` columns above exist in the base CREATE for fresh databases, but the forward migrations move **every** event body into the uniform `wh_event_body` table and drop the inline columns. At HEAD, `wh_event_store` is a narrow append-only **pointer** table (`event_id`, `stream_id`, `version`, `commit_sequence`, `event_type`, `created_at`, `flags`, `scope`, origin columns); readers (`get_stream_events`, `fetch_events_by_ids`, and `EFCoreEventStore`) resolve bodies from `wh_event_body`. Use the framework read APIs rather than selecting `event_data` from `wh_event_store` directly.
:::

**Key Design Decisions**:
- **UUIDv7** for `event_id`: Time-ordered, insert-friendly - reads order by `event_id` directly
- **version**: Position within a single stream (1, 2, 3, ...), enforced by a unique index
- **commit_sequence** (added by migration `046_CommitSequenceSchema`): global commit ordering, stamped asynchronously after commit for deterministic cross-stream/cross-service ordering
- **JSONB** for `event_data`/`metadata`/`scope`: Flexible schema, queryable (bodies live in `wh_event_body` after the full body split)
- **aggregate_type**: Query/filter by aggregate type (Order, Customer, Product, etc.)

---

### Event Processing Tracking

```sql{title="Event Processing Tracking" description="Event Processing Tracking" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "Sql", "Event", "Processing", "Tracking"]}
-- Perspective cursors (stream-based projection tracking)
CREATE TABLE IF NOT EXISTS wh_perspective_cursors (
    stream_id UUID NOT NULL,
    perspective_name VARCHAR(500) NOT NULL,
    last_event_id UUID NOT NULL,        -- Cursor: last processed event (UUIDv7-ordered)
    status VARCHAR(50) NOT NULL,
    processed_at TIMESTAMPTZ,
    error TEXT,

    -- Rewind support (late-arriving events)
    rewind_trigger_event_id UUID,
    rewind_flagged_at TIMESTAMPTZ,
    rewind_first_flagged_at TIMESTAMPTZ,

    -- Per-stream lock (used during rebuild/rewind)
    stream_lock_instance_id UUID,
    stream_lock_expiry TIMESTAMPTZ,
    stream_lock_reason VARCHAR(100),

    PRIMARY KEY (stream_id, perspective_name)
);
```

**Receptors and perspectives**: a perspective keeps one cursor per stream and perspective, ordered within the stream
by the UUIDv7 event id, and advances or rewinds it. Receptors keep no per-event record: a receptor runs when its message
is dispatched, and its outcome is the inbox row's completion. (`wh_receptor_processing`, an earlier per-event log, had
no writer and is dropped by migration 464.)

---

## Appending Events

### Simple Event Storage (Recommended)

The simplest way to append events is to pass just the stream ID and event. Whizbang automatically captures tracing context from the `IEnvelopeRegistry`:

```csharp{title="Simple Event Storage (Recommended)" description="The simplest way to append events is to pass just the stream ID and event." category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Event", "Storage", "Recommended"] tests=["InMemoryEventStoreTests.AppendAsync_WithMessage_ShouldStoreEventAsync", "InMemoryEventStoreTests.AppendAsync_WithMessage_WhenEnvelopeRegistered_ShouldUseEnvelopeAsync", "InMemoryEventStoreTests.AppendAsync_WithMessage_WhenNoEnvelope_ShouldCreateMinimalEnvelopeAsync", "EFCoreEventStoreTests.AppendAsync_WithRawMessage_CreatesEnvelopeAndAppendsAsync"]}
public class OrderReceptor(IEventStore eventStore) : IReceptor<CreateOrder, OrderCreated> {
    public async ValueTask<OrderCreated> HandleAsync(
        CreateOrder command,
        CancellationToken ct = default) {

        Guid orderId = TrackedGuid.New();  // time-ordered UUIDv7

        var @event = new OrderCreated(orderId, command.CustomerId, command.Total);

        // Simple pattern - just pass stream ID and event
        await eventStore.AppendAsync(orderId, @event, ct);

        return @event;
    }
}
```

**How it works**: When the Dispatcher invokes your receptor, it registers the `MessageEnvelope` in the `IEnvelopeRegistry`. When you call `AppendAsync(streamId, message)`, the event store looks up the envelope to preserve:
- **MessageId** - Correlation across systems
- **Hops** - Service-to-service tracing
- **CorrelationId/CausationId** - Request chain tracking

If no envelope is found (e.g., in tests without Dispatcher), a minimal envelope is created automatically.

### Full Control with Envelope

For advanced scenarios where you need full control over the envelope:

```csharp{title="Full Control with Envelope" description="For advanced scenarios where you need full control over the envelope:" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Full", "Control", "Envelope"] tests=["EFCoreEventStoreTests.AppendAsync_WithValidEnvelope_AppendsEventToStreamAsync"]}
// Create explicit envelope with custom tracing
var envelope = new MessageEnvelope<OrderCreated> {
    MessageId = MessageId.New(),
    Payload = @event,
    Hops = [new MessageHop {
        ServiceInstance = serviceInstanceProvider.ToInfo(),
        Timestamp = DateTimeOffset.UtcNow
    }]
};

await eventStore.AppendAsync(orderId, envelope, ct);
```

### Batch Appends

When one wire message fans out into many inner events (composite events), use `AppendBatchAsync` so backends can bulk-insert in one round trip:

```csharp{title="Batch Appends" description="Append a batch of envelopes in a single operation:" category="Implementation" difficulty="ADVANCED" tags=["Data", "C#", "Batch", "Appends"] unverified="AppendBatchAsync is verified by EventStoreAppendBatchTests, which is outside the current coverage map"}
await eventStore.AppendBatchAsync(
    [
        (orderId, envelope1),
        (orderId, envelope2),
        (otherStreamId, envelope3)
    ],
    ct
);
```

Entries land in the supplied order. The default implementation loops over `AppendAsync`; the EF Core Postgres backend can bulk-insert.

### The IEventStore Surface

```csharp{title="The IEventStore Surface" description="Key members of the IEventStore interface:" category="Implementation" difficulty="ADVANCED" tags=["Data", "C#", "IEventStore", "Interface"] tests=["InMemoryEventStoreTests.AppendAsync_WithMessage_ShouldStoreEventAsync", "EFCoreEventStoreTests.ReadAsync_WithExistingEvents_ReturnsEventsInSequenceOrderAsync", "InMemoryEventStoreTests.ReadPolymorphicAsync_WithMatchingEventType_ShouldReturnEventsAsync", "EFCoreEventStoreTests.GetEventsBetweenPolymorphicAsync_WithMixedEventTypes_ReturnsAllEventsAsync", "EFCoreEventStoreTests.GetLastSequenceAsync_WithExistingEvents_ReturnsHighestSequenceAsync"]}
public interface IEventStore {
    // Appending
    Task AppendAsync<TMessage>(Guid streamId, MessageEnvelope<TMessage> envelope, CancellationToken ct = default);
    Task AppendAsync<TMessage>(Guid streamId, TMessage message, CancellationToken ct = default) where TMessage : notnull;
    Task AppendBatchAsync<TMessage>(IReadOnlyList<(Guid streamId, MessageEnvelope<TMessage> envelope)> entries, CancellationToken ct = default);

    // Reading (async streams, ordered by sequence / UUIDv7 event id)
    IAsyncEnumerable<MessageEnvelope<TMessage>> ReadAsync<TMessage>(Guid streamId, long fromSequence, CancellationToken ct = default);
    IAsyncEnumerable<MessageEnvelope<TMessage>> ReadAsync<TMessage>(Guid streamId, Guid? fromEventId, CancellationToken ct = default);
    IAsyncEnumerable<MessageEnvelope<IEvent>> ReadPolymorphicAsync(Guid streamId, Guid? fromEventId, IReadOnlyList<Type> eventTypes, CancellationToken ct = default);

    // Checkpoint-range reads (used by lifecycle receptors)
    Task<List<MessageEnvelope<TMessage>>> GetEventsBetweenAsync<TMessage>(Guid streamId, Guid? afterEventId, Guid upToEventId, CancellationToken ct = default);
    Task<List<MessageEnvelope<IEvent>>> GetEventsBetweenPolymorphicAsync(Guid streamId, Guid? afterEventId, Guid upToEventId, IReadOnlyList<Type> eventTypes, CancellationToken ct = default);

    // Positions
    Task<long> GetLastSequenceAsync(Guid streamId, CancellationToken ct = default);      // -1 if empty
    Task<long?> GetCommitSequenceAsync(Guid eventId, CancellationToken ct = default);    // null until stamped

    // Synchronous verification (request-response over event sourcing)
    Task<SyncResult> AppendAndWaitAsync<TMessage, TPerspective>(Guid streamId, TMessage message, TimeSpan? timeout = null, /* callbacks */ CancellationToken ct = default) where TMessage : notnull where TPerspective : class;
    Task<SyncResult> AppendAndWaitAsync<TMessage>(Guid streamId, TMessage message, TimeSpan? timeout = null, /* callbacks */ CancellationToken ct = default) where TMessage : notnull;
}
```

### Concurrency and Sequencing

You never pass an expected version. Sequencing and conflict handling are built in:

- Each append gets the next `version` for the stream from the database: on PostgreSQL both drivers call `wh_append_event`, which takes the stream's advisory lock (the lock `_emit_event_store_chain` takes for the same stream) and then inserts at the next version
- Concurrent writers to one stream therefore wait their turn and get consecutive versions; neither driver fails with a version conflict or retries. A duplicate event id fails at once with an `InvalidOperationException` saying the event is already stored
- The **unique index on `(stream_id, version)`** remains as the backstop. See [Appending and concurrency](../fundamentals/events/event-store#appending-and-concurrency) for the details, including transaction behavior
- Use `GetLastSequenceAsync(streamId)` if you need the current stream position (for example, to detect concurrent modification at the application level)
- A new stream starts at version 1 on every write path (outbox, inbox, direct append, in-memory, Sqlite); a stream with no events reports `-1`. Streams created at version 0 by a direct append before migration 267 keep their numbering. See [Stream versions](../fundamentals/events/event-store#stream-versions)

---

## Stored metadata {#stored-metadata}

{verified: StoredMetadataWriteSqlTests.OutboxChain_DefaultForm_StoresTheSlimRow_AndStagesTheFullFormAsync, StoredMetadataWriteSqlTests.InboxChain_DefaultForm_StoresTheSlimRow_AndStagesTheFullFormAsync, StoredMetadataWriteSqlTests.DirectAppend_DefaultForm_StoresTheSlimRow_AndStagesTheFullFormAsync}

Every event row keeps a metadata document next to its payload (`wh_event_body.metadata`). The envelope's hops, the
record of every service, receptor and policy a message passed through, made it about 600 bytes per event, and almost
nothing reads them back from a stored event. So each write path stores a **slim** form in the row by default, stamps the
event's **route id**, and **stages** the full form for a short while in a separate table, from which maintenance
distills [routes and traces](#routes-and-traces).

The write paths are SQL: the outbox and inbox emit chains, and `wh_append_event`, which both drivers' direct appends
call. They decide each event in the same statement that stores it, from settings read once per call, with no extra
lookup per event.

### The three write forms {#write-forms}

| `WriteForm` | The row keeps | Staged full form | Routes and traces | Verified |
|---|---|---|---|---|
| `Linked` (default) | slim form + `rid` | yes, in `wh_event_metadata_staging` | distilled by maintenance | {verified: StoredMetadataWriteSqlTests.OutboxChain_DefaultForm_StoresTheSlimRow_AndStagesTheFullFormAsync} |
| `Slim` | slim form + `rid` | no | none | {verified: StoredMetadataWriteSqlTests.WriteFormSlim_StoresSlimRows_AndStagesNothingAsync} |
| `Full` | every hop as written + `rid` | no (the row holds it) | none | {verified: StoredMetadataWriteSqlTests.WriteFormFull_KeepsFullRows_AndStagesNothingAsync} |

`Linked` is the default because it is the only form that saves the bytes without losing anything: the full form lives
on in a trace for its retention window, and the route for much longer.

### What the slim form keeps {#slim-form}

{verified: StoredMetadataRouteCorpusTests.SlimForm_InSql_ReadsLikeToSlim_ForEveryCorpusEntryAsync, StoredMetadataWriteSqlTests.DirectAppend_KeysTheSlimFormDoesNotReduce_AreKeptAsWrittenAsync}

The slim form is [`EnvelopeMetadata.ToSlim()`](../messaging/message-envelopes#stored-form), written in SQL
(`_wh_slim_event_metadata`), plus the route id. Only the hop list is reduced, to one hop:

| Kept | Why |
|---|---|
| Every top-level key except `dc` and `rin` (the message id only when it is not the row's event id, see [below](#row-values)) | Each store reads its own keys back: the EF Core store's `MessageId`, the Dapper store's `message_id`, `correlation_id`, `causation_id` and `pri`, the ephemeral expiry the TTL reapers and the retry midpoint read (`ephemeral_expires_at`), the ephemeral TTL (`ett`). |
| The first hop's timestamp, correlation id, causation id and stream id | Readers take the message time, correlation and causation from the first hop (`GetMessageTimestamp`, `GetCorrelationId`, `GetCausationId`). |
| The first hop's trace parent (`tp`) | Perspective spans and perspective-stage receptor spans keep joining the trace the event started in. It stays inside the hop, where those readers already look. |
| The scope, folded over every Current hop into one delta (`sc`), unless it is the row's scope column alone ([below](#row-values)) | Scope and security checks read it from the hops. One scoped hop (the usual case) is copied as it is; several are folded the way `ScopeDelta.ApplyTo` applies them. |
| `rid`, the route id | Says how the event got here for as long as its route is kept, with no rewrite of the row. |

Dropped: the dispatch context (`dc`), receptor invocations (`rin`), and from the hops every service instance, topic,
partition, sequence, execution strategy, caller, duration, policy trail, hop metadata dictionary and causation hop.
These matter while a message is delivered, and the outbox and inbox rows keep them for that. On a stored event, the
envelope accessors that read hop detail (`GetCallerInfo`, `GetCurrentTopic` and the like) return what the slim form
carries; the full picture comes from the [trace store](../fundamentals/persistence/observability#routes-and-traces).

The slim hop keeps a scope the row's `scope` column cannot rebuild: that column holds only the perspective scope
(tenant, user, customer, organization, allowed principals, extensions), while the hop's delta can also carry roles,
permissions, principals, claims, the actual and effective principal and the context type, and the EF Core direct
append writes no scope column at all. A hop scope that is the column and nothing more is left out, as the next section
says. {verified: StoredMetadataRouteCorpusTests.SlimForm_InSql_ReadsLikeToSlim_ForEveryCorpusEntryAsync, StoredMetadataRowValuesSqlTests.OutboxChain_KeepsWhatTheRowDoesNotHoldAsync}

### What the row already holds {#row-values}

{verified: StoredMetadataRowValuesSqlTests.OutboxChain_LeavesOutTheMessageIdAndTheHopScopeTheRowHolds_AndNothingElseAsync, StoredMetadataRowValuesReadTests.EveryReader_ReadsATrimmedRow_AsItReadTheSameRowInTheSlimFormAsync, DapperStoredMetadataRowValuesTests.EveryReader_ReadsATrimmedRow_AsItReadTheSameRowInTheSlimFormAsync}

The slim form still repeated two values the event row holds in its own columns: the message id, which is the row's
`event_id`, and the slim hop's scope, which is the row's `scope`. Once [the trim gate](#trim-gate) is open, every write
path leaves both out of the stored metadata (`_wh_trim_row_values`), and every reader rebuilds them from the row:

| Left out | When | Rebuilt by readers from | Verified |
|---|---|---|---|
| The message id (`MessageId`, or `message_id` in the Dapper store's form) | it equals the row's `event_id` | `event_id` (`EnvelopeMetadata.MessageIdOf`, and the Dapper store's readers) | {verified: StoredMetadataRowValuesSqlTests.DirectAppend_LeavesOutTheMessageIdInEitherDriversForm_AndTheScopeTheColumnHoldsAsync, EnvelopeMetadataRowValuesTests.Read_MetadataWithoutAMessageId_ReadsTheRest_AndTheMessageIdIsTheRowsEventIdAsync} |
| The slim hop's scope (`sc`) | it is the scope value alone (`{"v":{"Sc":...}}`), it names something a reader restores, and it equals the `scope` column | `scope`, restored onto the first hop as every reader already did for a hop without one | {verified: StoredMetadataRowValuesSqlTests.OutboxChain_AScopeColumnInItsWrittenForm_MatchesTheHopScopeItEqualsAsync} |

Everything else is kept, and so is either value whenever the row does not hold it: a message id other than the
row's event id, a hop scope that differs from the column, one carrying roles, claims or principals, one naming nothing
a reader restores (allowed principals alone), and every hop scope of a row stored without a scope column. Full rows
(debug mode, `Full`, a type kept full) are the metadata as written and keep both. The staged full form is unchanged.
{verified: StoredMetadataRowValuesSqlTests.OutboxChain_KeepsWhatTheRowDoesNotHoldAsync, StoredMetadataRowValuesSqlTests.FullRows_KeepEverythingAsync}

An event reads back the same whether its row was written before this or after: every read path of both stores is
checked against the same events in both forms. History conversion trims the slim rows written before it
([below](#history-conversion)), and [reconstruction](#reconstruction) puts both values back, so the trace store's
answer is the metadata as it was. No digest, epoch, fingerprint or route id reads a row's metadata, so none changes.
{verified: StoredMetadataRowValuesReadTests.EveryReader_ReadsATrimmedRow_AsItReadTheSameRowInTheSlimFormAsync, DapperStoredMetadataRowValuesTests.EveryReader_ReadsATrimmedRow_AsItReadTheSameRowInTheSlimFormAsync, StoredMetadataRowValuesSqlTests.TraceMetadata_PutsTheMessageIdAndTheScopeBack_FromTheRowAndFromItsTraceAsync}

What it saves, measured on a scratch database over 1,000 slim rows of a dispatched event's usual shape (two hops
before slimming, a trace parent, a tenant and user scope), stored size per row (`pg_column_size`):

| Scope values | Slim row | Trimmed row | Saved |
|---|---|---|---|
| GUID tenant and user | 514 B | 326 B | 188 B (37%) |
| Short tenant and user (`acme-tenant`, `user-42`) | 460 B | 326 B | 134 B (29%) |

The saving is the message id (about 56 bytes) plus the hop scope, which grows with the tenant and user values. Putting
the two values back from the row gave every measured row exactly its slim form again.

### When the write paths start trimming {#trim-gate}

{verified: StoredMetadataTrimGateSqlTests.Gate_StaysClosedWhileALiveInstanceLacksTheMarker_AndOpensOnceItIsGoneOrStaleAsync, StoredMetadataTrimGateSqlTests.Writes_BeforeTheGateOpens_AreUntrimmedAndReadByAnEarlierReader_AndAfterItAreTrimmedAsync}

A release before this one requires the message id when it reads an event row, and the write paths are SQL, so they
would trim on behalf of every instance as soon as the migration ran, including the instances of the earlier release
still running during a rolling update. So the change ships in two stages within this one release, and the second
starts by itself once the whole fleet can take it:

1. **Readers first.** From the moment the migration runs, every reader of this release reads both forms. The write
   paths keep writing the slim form an earlier release reads.
2. **Writers once every live instance reads.** Each heartbeat of this release records `stored_form_level` (1) in its
   instance row's metadata (`wh_service_instances.metadata`); an earlier release records none. The
   `metadata-trim-gate` maintenance step asks `wh_open_metadata_trim_gate` each cycle, and it latches the
   `wh_settings` row `metadata_trim_row_values` once at least one instance is live (by the
   [one liveness rule](../fundamentals/workers/instance-liveness)) and every live instance records level 1 or higher.
   From then on the write paths trim.

| Question | Answer | Verified |
|---|---|---|
| What does a write cost? | One primary-key read of `wh_settings` per call (`_wh_metadata_trim_on`), beside the settings read it already makes. The fleet is read by the maintenance step, never by a write | {verified: StoredMetadataTrimGateSqlTests.Writes_BeforeTheGateOpens_AreUntrimmedAndReadByAnEarlierReader_AndAfterItAreTrimmedAsync} |
| Can an earlier release read the rows written before the gate opened? | Yes: they keep the message id and hop scope | {verified: StoredMetadataTrimGateSqlTests.Writes_BeforeTheGateOpens_AreUntrimmedAndReadByAnEarlierReader_AndAfterItAreTrimmedAsync} |
| A new service, or a fresh database? | The registry is empty until the first heartbeat, and an empty registry keeps the gate closed; it opens on the first cycle after this instance has registered | {verified: StoredMetadataTrimGateSqlTests.Gate_AFreshService_OpensOnlyOnceThisInstanceHasRegisteredWithItsMarkerAsync} |
| An instance of an earlier release is still live? | Closed: the step reports `closed (n of m live instances read trimmed rows)`; it opens once that instance is gone or no longer live | {verified: StoredMetadataTrimGateSqlTests.Gate_StaysClosedWhileALiveInstanceLacksTheMarker_AndOpensOnceItIsGoneOrStaleAsync} |
| Can it close again? | No: the latch is one-way, so a flapping fleet never turns trimming on and off | {verified: StoredMetadataTrimGateSqlTests.Gate_OnceOpen_StaysOpen_WhenAnInstanceWithoutTheMarkerAppearsAsync} |
| History conversion? | It follows the gate: while closed it converts rows written before slim metadata to the slim form an earlier release reads and leaves slim rows alone; opening the gate starts its walk over, and the walk trims | {verified: StoredMetadataTrimGateSqlTests.Conversion_WaitsForTheGate_ThenTrimsWhatItWroteAndWhatWasSlimAsync} |

:::warning
**No rollback below this release once the gate has opened.** After the latch, rows are written without their message
id, and a release before this one cannot read them. Rolling the library back below this release, or starting an
instance of an earlier release against the same database, is not supported from then on. Before the latch it is: every
row is still in the form an earlier release reads.
:::

### Keeping an event type full {#keeping-an-event-type-full}

{verified: StoredMetadataWriteSqlTests.FullListedType_KeepsTheFullRow_ByTypeAndByNamespaceAsync, StoredMetadataWriteSqlTests.DebugMode_KeepsEveryRowFullAsync, StoredMetadataRegistryGeneratorTests.Generator_TheNearestDeclarationWins_AndAbstractOrInterfaceTypesAreNotListedAsync}

A row stays full, whatever the write form, in three cases. The first that applies wins:

1. **Debug mode** (`Whizbang:WorkCoordinator:DebugMode`): every row is full.
2. **Configuration**: the type, or a namespace or containing type of it, is listed in
   `Whizbang:EventStore:Metadata:FullFor`.
3. **The attribute**: the type, a base class or an interface carries `[StoredMetadata(StoredMetadataForm.Full)]`.

```csharp{title="Keep an event type's full metadata in its row" description="The attribute on an interface keeps every hop in the stored rows of its implementers; StoredMetadataForm.Default on a type takes it back to the write form." framework="NET10" category="Attributes" difficulty="INTERMEDIATE" tags=["event-store", "stored-metadata", "attributes", "source-generation"] tests=["StoredMetadataRegistryTests.TheGeneratedRegistration_ListsTheAttributedTestTypesAsync", "StoredMetadataRegistryGeneratorTests.Generator_ABaseOrInterfaceDeclaration_KeepsTheDerivedTypeFullAsync", "StoredMetadataRegistryGeneratorTests.Generator_TheNearestDeclarationWins_AndAbstractOrInterfaceTypesAreNotListedAsync"]}
[StoredMetadata(StoredMetadataForm.Full)]
public interface IPaymentEvent : IEvent;

public record PaymentCaptured(Guid PaymentId, decimal Amount) : IPaymentEvent;   // kept full

[StoredMetadata(StoredMetadataForm.Default)]
public record PaymentViewed(Guid PaymentId) : IPaymentEvent;                     // back to the write form
```

The nearest declaration wins: the type's own, then its base classes from the nearest, then its interfaces. A source
generator reads the attribute at build time and registers each kept type by name, so nothing is read by reflection and
a private nested type is kept as well as any other. An abstract type, an interface and an open generic are never a
stored event's type, so they are not listed themselves.

A list entry matches a type when it is the type's name, or when the type's name continues it with `.` (a namespace) or
`+` (a nested type): `MyApp.Payments` keeps `MyApp.Payments.Captured` and `MyApp.Payments.Refunds.Issued` full, but not
`MyApp.PaymentsArchive.Moved`. An entry is trimmed and cut at its first comma, so an assembly-qualified name means its
type.

The configured list and the attribute's types reach the SQL through `wh_settings` (below), so a type is kept full from
the first maintenance tick after a start. With maintenance disabled nothing is published, and the database defaults
apply: `Linked`, and no type kept full.

### How the settings reach the write paths {#metadata-settings}

{verified: MaintenanceWorkerEventStoreMetadataSyncTests.EveryTick_PublishesTheSettings_EvenWhenTheSweepIsDeferredAsync, StoredMetadataWriteSqlTests.MissingSettings_BehaveAsTheDefaultAsync, StoredMetadataWriteSqlTests.UnreadableSettings_BehaveAsTheDefault_AndNeverFailTheWriteAsync}

The maintenance worker publishes three `wh_settings` rows on every tick, ahead of its idle gate (a busy service still
gets them), on the instance holding the maintainer duty:

| Key | Value | Published | Verified |
|---|---|---|---|
| `metadata_write_form` | `Full`, `Slim` or `Linked` | always, so a form switched back takes effect | {verified: EventStoreMetadataSettingsTests.EachWriteForm_IsPublishedByNameAsync} |
| `metadata_full_for` | type names and namespaces, one per line, sorted, each once | always, so a type removed from the list stops being kept full | {verified: EventStoreMetadataSettingsTests.FullFor_JoinsConfigurationAndAttributes_SortedOnce_AndCutAtTheCommaAsync} |
| `metadata_staging_days` | whole days | only when `StagingDays` is set, so a window set in SQL stands | {verified: EventStoreMetadataSettingsTests.StagingDays_WhenSet_IsPublishedAsAnIntegerAsync} |

A write path never fails on a setting. A missing row reads as the default; the form is read without case or surrounding
spaces and anything else reads as `Linked`; a debug flag that is not a PostgreSQL boolean spelling reads as off. The list
is plain lines rather than JSON because splitting lines cannot fail, so a value an operator types by hand can never
fail an event's write.

### Routes and traces {#routes-and-traces}

{verified: RouteNormalizerTests.RouteId_IsStable_AcrossInstancesLinesAndPerMessageValuesAsync, RouteNormalizerTests.RouteId_Differs_WhenAServiceMemberTopicPolicyOrTypeDiffersAsync, StoredMetadataRouteCorpusTests.EveryCorpusEntry_HasTheSameRouteId_InSqlAndInCSharpAsync}

A **route** is the path events of one type take: which services, receptors, topics and policies they pass through,
stored once and counted. A **trace** is one event's trip along it, with only what varies per message. In a stable
system the set of routes stops growing; only traces and counters grow.

The **route id** is computed at write time from the event's type name (its name without the assembly) and its hops
reduced to their route form. Per hop, in order, the route form keeps:

| Kept | Never kept |
|---|---|
| the hop type (an event's own hop, or one carried from its cause) | instance ids, host names, process ids |
| the service name | timestamps and durations |
| the topic | partition and sequence |
| the execution strategy | trace parent, correlation and causation ids |
| the caller's class (its file's name, without folders or extension) and member | the caller's line and folder |
| each policy decision's policy, rule and whether it matched | a decision's reason, configuration and time; scope; the hop metadata dictionary |

So another pod, another release that moved a line, or another build folder is the same route, and another service,
receptor member, topic, policy outcome or event type is another. The caller's class is its file's name because a hop
records the member and the file, not the class.

The id is the first 16 bytes of the SHA-256 of the canonical text (the type and each hop joined by U+001E, a hop's
fields by U+001F, a decision's fields by U+001D, decisions by U+001C), read as a uuid. SHA-256 rather than PostgreSQL's
`hashtext`, which C# cannot reproduce, or MD5, a weak hash. The same function exists twice: `_wh_route_id` on every write
path, and `RouteNormalizer.RouteId` in C# (what the in-memory trace store answers `GetRouteIdAsync` with). One corpus of
real hops runs through both, and every entry must give the same id.

A row kept full carries its route id too, and under `Linked` it is still staged, so routes cover every event type.

### Distillation {#distillation}

{verified: MetadataDistillationSqlTests.Distill_WritesRoutesAndTraces_AndConsumesTheStagedRowsAsync, MetadataDistillationSqlTests.Distill_ARepeatedRoute_OnlyIncrementsItsCountersAsync, MetadataDistillationSqlTests.Distill_AddsDurationStatistics_InOneUpdatePerRouteAsync, MetadataDistillationSqlTests.Step_DistillsInBatches_UntilTheStagingIsEmptyAsync}

The `metadata-distillation` maintenance step (both drivers) runs in the maintenance cycle, so it waits for the service
to settle and runs only on the holder of the maintainer duty. It calls `wh_distill_event_metadata` in batches of 2,000
staged rows, each its own transaction, until a batch comes back short or 50 batches (100,000 events) have run; a larger
backlog drains over the next cycles. Each batch, in one statement:

1. takes the oldest staged rows by event id and removes them, so each staged row is distilled exactly once with no
   cursor to keep;
2. inserts each new route, building its normalized hops once;
3. adds the batch's occurrences, first and last seen, and duration statistics to each route with **one upsert per
   route**, never a write per event;
4. writes one trace per event.

No event row is touched: its route id was stamped when it was written. Under `Full` and `Slim` nothing is distilled, and
what was staged before ages out.

An occurrence's duration is the sum of its hops' durations; an occurrence with none counts as an occurrence but not as a
duration. The statistics are a count, sum, minimum and maximum, and six buckets: up to 1 ms, 10 ms, 100 ms, 1 s, 10 s,
and longer. A value that does not parse (a timestamp, an id, a duration) reads as nothing and never stops a batch.

A trace keeps each hop without what its route holds (the hop type, topic, execution strategy, caller member and service
name), the dispatch context and receptor invocations the slim row dropped, the event's occurrence time (its first
Current hop's), and its correlation and causation (its first hop's).

### Reconstruction {#reconstruction}

{verified: MetadataDistillationSqlTests.Reconstruct_WithinTheTraceWindow_IsLosslessAsync, MetadataDistillationSqlTests.Reconstruct_AfterTheTraceAgesOut_KeepsTheRouteAsync}

`wh_trace_metadata` rebuilds an event's full metadata from the first source it still has:

1. the staged form, before distillation;
2. the row, its trace and its route: **lossless**, the exact document that was written;
3. the row alone, once the trace has aged out: the slim form, whose route id still answers how the event got here.

The [Postgres trace store](../fundamentals/persistence/observability#the-postgres-stores) reads through it.

### Retention {#retention}

{verified: MetadataDistillationSqlTests.Retention_EachWindow_RemovesOnlyWhatIsPastItAsync, MetadataDistillationSqlTests.Retention_DebugMode_RemovesNothingAsync}

Each has its own window, read from `wh_settings` every cycle and skipped under debug mode:

| What | Setting (`wh_settings`) | Default | How it is removed |
|---|---|---|---|
| Staged full forms | `metadata_staging_days` (`Whizbang:EventStore:Metadata:StagingDays`) | 2 days | partition drop when [partitioning](../operations/infrastructure/partitioned-ledgers) is enabled, otherwise the row sweep |
| Traces | `trace_retention_days` (`Whizbang:Workers:Maintenance:Retention:TraceDays`) | 30 days | the same |
| Routes | `route_idle_days` (`Whizbang:Workers:Maintenance:Retention:RouteIdleDays`) | 365 days after last taken | row sweep |

Staging only has to outlast maintenance catching up. A route still taken is never removed, so only paths that left with
old code age out. Both partitioned tables are created partitioned by day on `recorded_at` with a default partition, so a
write never fails for want of a partition; the staging table's only index is its key, so the hot path writes one index
entry per event.

### History conversion {#history-conversion}

{verified: MetadataHistoryConversionSqlTests.Convert_ARowWithoutARouteId_BecomesSlimWithItsRouteId_AndARowWithOneIsUntouchedAsync, MetadataHistoryConversionSqlTests.Convert_TakesAtMostTheBatch_ResumesFromItsCursor_AndCompletesAsync, MetadataHistoryConversionSqlTests.Step_ConvertsInBatches_UntilTheTableIsCompleteAsync}

Rows written before slim metadata keep every hop in the row. Every row written since carries its route id (`rid`),
slim or full, so a row without one is a row written before it. The `metadata-history-conversion` maintenance step (both
drivers) converts those rows once: it rewrites each one to exactly what a write path stores for it now, the slim form
plus its route id, less [what the row already holds](#row-values). It also trims a row already in the slim form that
still holds its message id or hop scope where its columns hold them, without counting its route again. It is the only
place event rows are rewritten. {verified: StoredMetadataRowValuesSqlTests.Convert_ARowWrittenBeforeSlimMetadata_BecomesTheTrimmedFormAsync, StoredMetadataRowValuesSqlTests.Convert_ASlimRowWrittenBeforeTheTrim_IsTrimmed_AndItsRouteIsNotCountedAgainAsync}

It runs in the maintenance cycle, so it waits for the service to settle and runs only on the holder of the maintainer
duty. It calls `wh_convert_event_metadata_history` in batches, each batch its own transaction, until a batch comes back
short, a batch does not come back `ok`, the cycle's batch limit is reached, or its time budget has passed (see
[The cycle's budget](#history-conversion-budget)). Each batch:

1. reads the next rows past its cursor (`wh_metadata_history_conversion`) in event id order, through the key index;
2. leaves alone a row that already has a route id and holds nothing [its columns hold](#row-values), a full row with a
   route id (it is the metadata as written), a row of a type [kept full](#keeping-an-event-type-full), a row whose
   metadata is not a JSON object, and a body without its pointer (it has no type to compute a route from);
3. rewrites each row without a route id to the slim form plus its route id, computed from its type name and hops as
   every write path computes it, less what its row holds, and trims each slim row of what its row holds;
4. under `Linked`, counts each event converted from the full form on its route with **one upsert per route**, first and last seen at the
   time the event was stored, and writes its trace when the event is still inside the
   [trace window](#retention), so [reconstruction](#reconstruction) of a recent event stays lossless;
5. moves its cursor past what it read and reports `rows_affected`.

When a batch reads to the end of the table, the conversion is complete and later cycles read nothing. Opening [the trim gate](#trim-gate)
starts the walk over, in the statement that latches it, so it trims the slim rows written before; until then it trims
nothing. The rows already trimmed are passed over. On a database
created at this version every row already carries its route id, so the first cycles only read the table once, when it
is still small, and complete.

| Status | Meaning | Verified |
|---|---|---|
| `ok` | a batch ran | {verified: MetadataHistoryConversionSqlTests.Convert_TakesAtMostTheBatch_ResumesFromItsCursor_AndCompletesAsync} |
| `complete` | the table has been read to the end; nothing more to do | {verified: MetadataHistoryConversionSqlTests.Convert_TakesAtMostTheBatch_ResumesFromItsCursor_AndCompletesAsync} |
| `held (n locked row(s) left for the next batch)` | another transaction held rows this batch needed; the cursor stops before the first, and the cycle ends | {verified: MetadataHistoryConversionSqlTests.Convert_ARowAnotherTransactionHolds_IsLeftForTheNextBatch_WithoutWaitingAsync, MetadataHistoryConversionSqlTests.Step_AHeldBatch_EndsTheCycleAsync} |
| `skipped (another instance is converting)` | another instance holds the cursor | {verified: MetadataHistoryConversionSqlTests.Convert_WhileAnotherInstanceConverts_SkipsWithoutWaitingAsync} |
| `skipped (debug_mode=true)` | debug mode keeps every row full, history included | {verified: MetadataHistoryConversionSqlTests.Convert_UnderDebugMode_SkipsTheTask_AndRunsOnceItIsOffAsync} |
| `skipped (metadata_write_form=Full)` | under `Full` rows keep their full metadata | {verified: MetadataHistoryConversionSqlTests.Convert_UnderTheFullFormOrSwitchedOff_SkipsTheTaskAsync} |
| `skipped (metadata_convert_history=false)` | `ConvertHistory` is off | {verified: MetadataHistoryConversionSqlTests.Convert_UnderTheFullFormOrSwitchedOff_SkipsTheTaskAsync} |

`Whizbang:EventStore:Metadata:ConvertHistory` (default `true`) switches it, published as `metadata_convert_history` on
every tick in both directions, so a conversion switched off stops on the next tick and one switched back on resumes from
its cursor. Only an explicit off (`false`, `f`, `0`, `no`, `n`, `off`, in any case) turns it off; a missing or mistyped
value is the default. {verified: EventStoreMetadataSettingsTests.ConvertHistory_IsPublishedEveryTime_InBothDirectionsAsync, MetadataHistoryConversionSqlTests.Convert_AnyOtherConvertHistoryValue_RunsTheTaskAsync}

Under `Slim` the rows are converted and no route or trace is written, as `Slim` writes none for new events. An event
older than the trace window gets no trace: retention would remove it in the same cycle, so writing it would only cost
WAL; its row keeps its route id, which still says how it got here. {verified: MetadataHistoryConversionSqlTests.Convert_UnderSlim_WritesNoRoutesOrTracesAsync, MetadataHistoryConversionSqlTests.Convert_UnderLinked_CountsTheRoute_AndTracesOnlyWhatIsInsideTheTraceWindowAsync}

#### The cycle's budget {#history-conversion-budget}

A cycle used to convert a fixed 20,000 rows, so a database with millions of full-form rows took days. The budget is
configurable under `Whizbang:Workers:Maintenance:MetadataHistoryConversion`, validated at host start:

| Key | Default | What it sets |
|---|---|---|
| `BatchSize` | `1000` | rows one batch reads, one transaction (at least 1) |
| `MaxBatchesPerCycle` | `200` | batches one cycle runs at most, so 200,000 rows at the default batch (at least 1) |
| `TimeBudget` | `00:00:30` | no batch starts once this has passed since the cycle's first; a batch in progress is never cut short (greater than zero) |

The time budget is measured on the host's `TimeProvider`, so a slow database converts less per cycle instead of holding
maintenance longer. At the measured cost below (about a quarter of a second a batch of 1,000), the defaults convert
roughly 100,000 to 120,000 rows in a 30-second cycle.
{verified: MetadataHistoryConversionOptionsTests.Defaults_AreALargerBoundedBudgetAsync, MetadataHistoryConversionOptionsTests.Options_BindFromConfiguration_AndAreValidatedAtStartAsync, MetadataHistoryConversionOptionsTests.Validator_RejectsABudgetThatConvertsNothing_NamingTheKeyAsync, MetadataHistoryConversionSqlTests.Step_StopsStartingBatches_OnceTheTimeBudgetHasPassedAsync, MetadataHistoryConversionSqlTests.FromServices_TakesTheConfiguredBudget_AndTheHostsClockAsync}

```csharp{title="A smaller conversion budget" description="The step reads its budget from the bound options and measures the time budget on the host's clock; here one batch of two rows a cycle." framework="NET10" category="Configuration" difficulty="INTERMEDIATE" tags=["metadata", "history-conversion", "maintenance", "configuration"] tests=["MetadataHistoryConversionSqlTests.FromServices_TakesTheConfiguredBudget_AndTheHostsClockAsync"]}
var services = new ServiceCollection()
  .AddSingleton(Options.Create(new MetadataHistoryConversionOptions { BatchSize = 2, MaxBatchesPerCycle = 1 }))
  .AddSingleton<TimeProvider>(new FakeTimeProvider())
  .BuildServiceProvider();

// databaseServices: the maintenance cycle's services, carrying the PostgresArchiveConnection
var result = await MetadataHistoryConversionStep.FromServices(services).ConvertAsync(databaseServices, CancellationToken.None);
// result.Batches == 1, result.RowsAffected == 2
```

#### What is left {#history-conversion-remaining}

`wh_metadata_history_remaining(cap)` counts the rows past the conversion's cursor through the table's key, reading at
most `cap + 1` of them, so a reading costs the same however large the remainder is: no row while the conversion is
skipped, `0` once it is complete, otherwise the count (`capped` when it stopped at the cap). The rows past the cursor are
what the walk still reads, rows written since slim metadata included, so this is the work left in reads, which is what
each cycle spends. It reaches the metrics as the `convert_metadata_history` task of
[`whizbang.maintenance.pending_rows`](../operations/observability/metrics#pending-reclamation).
{verified: MetadataHistoryConversionSqlTests.Remaining_CountsTheRowsPastTheCursor_AndReachesZeroAsync, MetadataHistoryConversionSqlTests.Remaining_WhileSkipped_ReportsNothing_AndAPastTheCapCountSaysSoAsync}

Every cycle logs what it converted with what is left: `... ; 3 row(s) left to read, about 2 more cycle(s)`. A cycle
that converted nothing and ended on a status other than `ok` while rows remain (a held or skipped batch) logs a
warning that the conversion is not moving; converting nothing with status `ok` is reading rows that are already slim.
{verified: MetadataHistoryConversionSqlTests.Step_LogsWhatIsLeft_AndHowManyCyclesItWillTakeAsync, MetadataHistoryConversionSqlTests.Step_AHeldCycleWithRowsLeft_WarnsThatTheConversionIsNotMovingAsync}

**It never waits.** The cursor row is taken with `SKIP LOCKED`, so a second instance skips rather than queueing behind
the first. Each event row is locked with `SKIP LOCKED` too: a row another transaction holds (a reaper deleting it, for
example) is left, the cursor stops before it, and the next batch reads it again; the rows after it that this batch
converted are passed over then, because they now carry a route id. The function locks no work table, so it takes no
part in the work tables' lock order, and it upserts routes in route id order, as distillation does.

**Starting over.** Deleting the row of `wh_metadata_history_conversion` starts the conversion from the first event on
the next cycle; rows already converted are read and passed over. Do this after restoring archived streams that were
archived before slim metadata, or after removing a type from the full list, since a completed conversion does not look
at the table again. The row also shows the progress: `last_event_id`, `rows_converted` and `completed_at`.

### Design choices {#metadata-design-choices}

Each choice below is locked by the test beside it, which fails if the behavior flips.

| Choice | Why | Verified |
|---|---|---|
| `Linked` is the default form | It saves the row's bytes and keeps the full form as a trace and a route | {verified: ProcessWideOptionsBindingTests.EventStoreMetadata_Unconfigured_IsLinkedWithNothingKeptFullAsync, StoredMetadataWriteSqlTests.MissingSettings_BehaveAsTheDefaultAsync} |
| Debug mode, then the configured list, then the attribute keep a row full | An operator's switch outranks a developer's declaration | {verified: StoredMetadataWriteSqlTests.DebugMode_KeepsEveryRowFullAsync, StoredMetadataWriteSqlTests.FullListedType_KeepsTheFullRow_ByTypeAndByNamespaceAsync} |
| The nearest `[StoredMetadata]` declaration wins; `Default` opts a derived type back | A type can leave a family that is kept full | {verified: StoredMetadataRegistryGeneratorTests.Generator_TheNearestDeclarationWins_AndAbstractOrInterfaceTypesAreNotListedAsync, StoredMetadataRegistryTests.TheGeneratedRegistration_ListsTheAttributedTestTypesAsync} |
| Kept types are registered by name, private nested types included | The SQL matches names, so nothing has to be named from generated code | {verified: StoredMetadataRegistryGeneratorTests.Generator_APrivateNestedType_IsRegisteredByNameAsync} |
| A list entry matches a type, a namespace (`.`) or a containing type (`+`), never a bare prefix | `MyApp.Payments` must not keep `MyApp.PaymentsArchive` full | {verified: StoredMetadataWriteSqlTests.FullListedType_KeepsTheFullRow_ByTypeAndByNamespaceAsync} |
| List entries are trimmed, cut at a comma, sorted and published once | An assembly-qualified name means its type; the published value is stable | {verified: EventStoreMetadataSettingsTests.FullFor_JoinsConfigurationAndAttributes_SortedOnce_AndCutAtTheCommaAsync, EventStoreMetadataSettingsTests.FullFor_BlankAndNullEntries_AreSkippedAsync} |
| The list is stored as lines, not JSON | Splitting lines cannot fail, so a hand-typed value never fails a write | {verified: StoredMetadataWriteSqlTests.FullListedType_KeepsTheFullRow_ByTypeAndByNamespaceAsync} |
| Missing or unreadable settings read as the defaults; the form ignores case | A setting must never fail an event's write | {verified: StoredMetadataWriteSqlTests.UnreadableSettings_BehaveAsTheDefault_AndNeverFailTheWriteAsync} |
| Form and list are published every tick, both directions, ahead of the idle gate | Every write depends on them, even on a service too busy for the sweep; a stale value would outlive its configuration | {verified: MaintenanceWorkerEventStoreMetadataSyncTests.EveryTick_PublishesTheSettings_EvenWhenTheSweepIsDeferredAsync, EventStoreMetadataSettingsTests.Defaults_PublishLinkedAndAnEmptyList_ButNoStagingWindowAsync} |
| `StagingDays`, `TraceDays` and `RouteIdleDays` are published only when set | A window set in SQL stands, as for every retention window | {verified: EventStoreMetadataSettingsTests.Defaults_PublishLinkedAndAnEmptyList_ButNoStagingWindowAsync, RetentionSettingsBridgeTests.UnsetOptions_AreNotWritten_SoAValueSetInSqlStandsAsync} |
| The route id is computed in SQL on every write path; C# mirrors it | Both direct appends call `wh_append_event`, so one SQL function serves all four paths; the in-memory trace store needs the same id | {verified: StoredMetadataRouteCorpusTests.EveryCorpusEntry_HasTheSameRouteId_InSqlAndInCSharpAsync, InMemoryTraceStoreTests.GetRouteIdAsync_HeldMessage_IsItsRouteId_AndAnUnknownOneIsNullAsync} |
| The route includes the event type's name, not its assembly | "The routes a type takes" is a lookup; a renamed assembly is the same route | {verified: RouteNormalizerTests.RouteId_IsStable_AcrossInstancesLinesAndPerMessageValuesAsync, RouteNormalizerTests.RouteId_Differs_WhenAServiceMemberTopicPolicyOrTypeDiffersAsync} |
| The id is 16 bytes of SHA-256, as a uuid | Reproducible in C#, not a weak hash | {verified: RouteNormalizerTests.RouteId_IsTheFirstSixteenBytesOfTheSha256_AsAUuidAsync} |
| The caller's class is its file's name | A hop records the member and the file, not the class; a moved line or folder is the same route | {verified: RouteNormalizerTests.CallerClass_IsTheFileNameWithoutFoldersOrExtensionAsync} |
| A decision's reason, configuration and time are not part of the route | They vary per message | {verified: RouteNormalizerTests.RouteId_IgnoresAPolicyDecisionsReasonConfigurationAndTimeAsync} |
| The slim form reduces only the hop list and drops `dc` and `rin` | Each store's reader still finds its own keys (the Dapper store's `message_id`, `pri`) | {verified: StoredMetadataWriteSqlTests.DirectAppend_KeysTheSlimFormDoesNotReduce_AreKeptAsWrittenAsync} |
| The trace parent stays in the slim hop | Perspective spans keep the event's trace, read where they already look | {verified: StoredMetadataWriteSqlTests.OutboxChain_DefaultForm_StoresTheSlimRow_AndStagesTheFullFormAsync} |
| The slim hop keeps the folded scope, unless it is the scope column alone | The row's scope column holds less than a delta with roles or claims, and EF Core direct appends write none; a delta that is the column and nothing more is rebuilt from it exactly | {verified: StoredMetadataRouteCorpusTests.SlimForm_InSql_ReadsLikeToSlim_ForEveryCorpusEntryAsync, StoredMetadataRowValuesSqlTests.OutboxChain_KeepsWhatTheRowDoesNotHoldAsync} |
| The message id is left out only when it is the row's event id | A different one is not the row's to rebuild; readers return a kept one as written | {verified: StoredMetadataRowValuesSqlTests.OutboxChain_KeepsWhatTheRowDoesNotHoldAsync, EnvelopeMetadataRowValuesTests.MessageIdOf_AStoredMessageId_IsKept_EvenWhenItIsNotTheEventIdAsync} |
| A stored document reads without a message id | The row's event id is the message id; `EnvelopeMetadata.MessageId` is no longer required on read, and every reader asks `MessageIdOf` | {verified: EnvelopeMetadataRowValuesTests.Read_MetadataWithoutAMessageId_ReadsTheRest_AndTheMessageIdIsTheRowsEventIdAsync, StoredMetadataRowValuesReadTests.EveryReader_ReadsATrimmedRow_AsItReadTheSameRowInTheSlimFormAsync} |
| The hop scope is compared as a value, not as text | The column's written form carries empty lists and null values the hop's does not; text equality would never match | {verified: StoredMetadataRowValuesSqlTests.OutboxChain_AScopeColumnInItsWrittenForm_MatchesTheHopScopeItEqualsAsync} |
| A hop scope that names nothing a reader restores is kept | A reader restores a scope that names nothing as no scope at all, so leaving it out would lose it | {verified: StoredMetadataRowValuesSqlTests.OutboxChain_KeepsWhatTheRowDoesNotHoldAsync} |
| Full rows are not trimmed, at write or by conversion | A full row is the metadata as written, which is why it is kept full | {verified: StoredMetadataRowValuesSqlTests.FullRows_KeepEverythingAsync, StoredMetadataRowValuesSqlTests.Convert_AFullRowWithItsRouteId_IsNotTouchedAsync} |
| Reconstruction puts both values back | The trace store answers with the metadata as it was | {verified: StoredMetadataRowValuesSqlTests.TraceMetadata_PutsTheMessageIdAndTheScopeBack_FromTheRowAndFromItsTraceAsync} |
| A full row carries `rid` and is still staged under `Linked` | Routes cover every type | {verified: StoredMetadataWriteSqlTests.FullListedType_KeepsTheFullRow_ByTypeAndByNamespaceAsync, StoredMetadataWriteSqlTests.DebugMode_KeepsEveryRowFullAsync} |
| Distillation removes what it distills, oldest event id first | Each staged row counts once with no cursor; the key index serves the order | {verified: MetadataDistillationSqlTests.Distill_TakesAtMostTheBatch_OldestFirstAsync} |
| 2,000 rows a batch, 50 batches a cycle | A transaction holds one batch; a backlog drains over cycles | {verified: MetadataDistillationSqlTests.Step_StopsAtTheCycleLimit_AndTheNextCycleGoesOnAsync} |
| Nothing is distilled under `Full` or `Slim` | `Slim` drops the staged form without distilling it | {verified: MetadataDistillationSqlTests.Distill_UnderSlimOrFull_ConsumesNothingAsync} |
| A duration is the sum of the hops'; none is not zero | An occurrence without timing must not pull the minimum to zero | {verified: MetadataDistillationSqlTests.Distill_AddsDurationStatistics_InOneUpdatePerRouteAsync} |
| A malformed value reads as nothing | One bad hop must never stop maintenance | {verified: MetadataDistillationSqlTests.Distill_MalformedValues_ReadAsNothing_AndNeverStopTheBatchAsync} |
| The trace store's `StoreAsync` does nothing | The write paths already stage every event | {verified: RouteTraceStoreTests.GetByMessageId_ReadsStaging_ThenTraceAndRoute_ThenTheRowAsync} |
| Staging has one index | The hot path pays one index entry; the trace store scans staging for its non-key queries | {verified: RouteTraceStoreTests.TraceStore_AnswersEveryQuery_LikeTheInMemoryStore_OnTheSameCorpusAsync} |
| Each store registers on its own | Use either without the other | {verified: RouteTraceStoreTests.Registration_EitherStoreAlone_NeedsNotTheOtherAsync} |
| History is the rows without a route id | Every row written since slim metadata carries one, slim or full, so no marker is needed and a converted row is never chosen again | {verified: MetadataHistoryConversionSqlTests.Convert_ARowWithoutARouteId_BecomesSlimWithItsRouteId_AndARowWithOneIsUntouchedAsync, MetadataHistoryConversionSqlTests.Convert_AConvertedRow_IsNotTouchedAgain_EvenFromTheStartAsync} |
| A converted row is exactly what a write path stores for it now | One stored form, whenever the row was written | {verified: MetadataHistoryConversionSqlTests.Convert_ARowWithoutARouteId_BecomesSlimWithItsRouteId_AndARowWithOneIsUntouchedAsync, DapperStoredMetadataTests.AddWhizbangPostgres_RegistersTheHistoryConversionStep_ThatConvertsTheStoresOwnFormAsync, StoredMetadataRowValuesSqlTests.Convert_ARowWrittenBeforeSlimMetadata_BecomesTheTrimmedFormAsync} |
| Trimming a slim row counts no route | Its route was counted when it was written | {verified: StoredMetadataRowValuesSqlTests.Convert_ASlimRowWrittenBeforeTheTrim_IsTrimmed_AndItsRouteIsNotCountedAgainAsync} |
| Opening the trim gate restarts the conversion's walk, in the same statement | The slim rows written before lie behind a completed cursor; the latch is written once, so the walk restarts once | {verified: StoredMetadataTrimGateSqlTests.Conversion_WaitsForTheGate_ThenTrimsWhatItWroteAndWhatWasSlimAsync} |
| Writers trim only once every live instance reads trimmed rows | A customer may upgrade to any single release; a rolling update must never hand an earlier instance a row it cannot read | {verified: StoredMetadataTrimGateSqlTests.Gate_StaysClosedWhileALiveInstanceLacksTheMarker_AndOpensOnceItIsGoneOrStaleAsync, StoredMetadataTrimGateSqlTests.Writes_BeforeTheGateOpens_AreUntrimmedAndReadByAnEarlierReader_AndAfterItAreTrimmedAsync} |
| The marker is an explicit level in the heartbeat's metadata, not the library version | Prerelease and locally built versions do not compare reliably; a missing marker (an earlier release) means "cannot read" | {verified: HeartbeatRequestStoredFormLevelTests.MetadataJson_KeepsTheCallersKeys_AndTheMarkerIsAlwaysThisBuildsAsync, DapperStoredMetadataRowValuesTests.RecordHeartbeatAsync_WritesTheStoredFormLevel_TheTrimGateCountsAsync} |
| Every driver writes the marker through `HeartbeatRequest.MetadataJson` | No caller or driver can leave it out | {verified: StoredMetadataTrimGateSqlTests.Gate_AFreshService_OpensOnlyOnceThisInstanceHasRegisteredWithItsMarkerAsync, DapperStoredMetadataRowValuesTests.RecordHeartbeatAsync_WritesTheStoredFormLevel_TheTrimGateCountsAsync} |
| The fleet is judged by a maintenance step, the write paths read one flag | No write pays a fleet scan | {verified: StoredMetadataTrimGateSqlTests.Step_IsNamed_AndRunsTheGateAsync} |
| An empty registry keeps the gate closed | A fresh database opens it once this instance's own marker is in, never before any instance is known | {verified: StoredMetadataTrimGateSqlTests.Gate_AFreshService_OpensOnlyOnceThisInstanceHasRegisteredWithItsMarkerAsync} |
| The latch is one-way | Trimmed rows exist once it opens; closing it would only mix forms, never make them readable again | {verified: StoredMetadataTrimGateSqlTests.Gate_OnceOpen_StaysOpen_WhenAnInstanceWithoutTheMarkerAppearsAsync} |
| Only the value `true` opens it | A hand-written row must not open it by accident | {verified: StoredMetadataTrimGateSqlTests.Gate_ASettingWrittenByHandOtherThanTrue_IsNotOpenAsync} |
| `ConvertHistory` is on by default | An upgraded database reclaims the space without an opt-in; the full form survives as a trace for recent events and as a route for all | {verified: ProcessWideOptionsBindingTests.EventStoreMetadata_Unconfigured_IsLinkedWithNothingKeptFullAsync, EventStoreMetadataSettingsTests.ConvertHistory_IsPublishedEveryTime_InBothDirectionsAsync} |
| Only an explicit off turns the conversion off | A missing or mistyped value is the default, as every metadata setting reads | {verified: MetadataHistoryConversionSqlTests.Convert_AnyOtherConvertHistoryValue_RunsTheTaskAsync, MetadataHistoryConversionSqlTests.Convert_UnderTheFullFormOrSwitchedOff_SkipsTheTaskAsync} |
| Skipped under debug mode and under `Full` | Both keep every row full; converting history would contradict them | {verified: MetadataHistoryConversionSqlTests.Convert_UnderDebugMode_SkipsTheTask_AndRunsOnceItIsOffAsync, MetadataHistoryConversionSqlTests.Convert_UnderTheFullFormOrSwitchedOff_SkipsTheTaskAsync} |
| Rows of types kept full are left full | The full list says the row keeps every hop, whenever it was written | {verified: MetadataHistoryConversionSqlTests.Convert_ARowOfATypeKeptFull_IsSkipped_AndCountedAsKeptAsync} |
| A row it cannot read is left alone | One bad row must never stop the conversion; a body without its pointer has no type for its route | {verified: MetadataHistoryConversionSqlTests.Convert_RowsItCannotRead_AreLeftAlone_AndNeverStopTheBatchAsync} |
| A cursor in event id order, not a search for rows without a route id | A search re-reads every converted row on every batch, so the pass would be quadratic; the cursor reads each row once through the key index | {verified: MetadataHistoryConversionSqlTests.Convert_TakesAtMostTheBatch_ResumesFromItsCursor_AndCompletesAsync} |
| A batch bounds rows read, not rows converted | A stretch of rows that need nothing costs one bounded batch too | {verified: MetadataHistoryConversionSqlTests.Convert_TakesAtMostTheBatch_ResumesFromItsCursor_AndCompletesAsync, MetadataHistoryConversionSqlTests.Convert_AConvertedRow_IsNotTouchedAgain_EvenFromTheStartAsync} |
| 1,000 rows a batch, 20 batches a cycle | [Measured](#what-history-conversion-costs): the cost is per row, a batch is about a quarter of a second, and a cycle converts 20,000 rows in about five seconds with the WAL of storing as many events, so a large history spreads over idle cycles and autovacuum can reclaim between them | {verified: MetadataHistoryConversionSqlTests.Step_StopsAtTheCycleLimit_AndTheNextCycleGoesOnAsync, MetadataHistoryConversionCostScenarioTests.Conversion_OnACopiedHistory_ReportAsync} |
| It never waits: `SKIP LOCKED` on the cursor and on each row | A rewrite must never stall a reaper or a second instance, and a statement that never waits cannot be half of a deadlock | {verified: MetadataHistoryConversionSqlTests.Convert_ARowAnotherTransactionHolds_IsLeftForTheNextBatch_WithoutWaitingAsync, MetadataHistoryConversionSqlTests.Convert_WhileAnotherInstanceConverts_SkipsWithoutWaitingAsync} |
| The cursor stops before a held row, and a held batch ends the cycle | The held row is read again by the next batch; another batch this cycle would only read the same rows | {verified: MetadataHistoryConversionSqlTests.Convert_ARowAnotherTransactionHolds_IsLeftForTheNextBatch_WithoutWaitingAsync, MetadataHistoryConversionSqlTests.Step_AHeldBatch_EndsTheCycleAsync} |
| Routes and traces are written directly, not staged | Staging would add a copy and a delete per row, and a staged row stamped with an old time would be past `StagingDays` before distillation reached it | {verified: MetadataHistoryConversionSqlTests.Convert_UnderLinked_CountsTheRoute_AndTracesOnlyWhatIsInsideTheTraceWindowAsync} |
| First and last seen are the event's stored time | They say when the path was taken, not when the row was converted, so a path that left with old code still ages out | {verified: MetadataHistoryConversionSqlTests.Convert_UnderLinked_CountsTheRoute_AndTracesOnlyWhatIsInsideTheTraceWindowAsync, MetadataHistoryConversionSqlTests.Convert_AnExistingRoute_OnlyCountsAsync} |
| A trace only inside the trace window | An older one would be removed in the same cycle, so writing it would only cost WAL | {verified: MetadataHistoryConversionSqlTests.Convert_UnderLinked_CountsTheRoute_AndTracesOnlyWhatIsInsideTheTraceWindowAsync} |
| Under `Slim`, no routes or traces | `Slim` writes none for new events either | {verified: MetadataHistoryConversionSqlTests.Convert_UnderSlim_WritesNoRoutesOrTracesAsync} |
| Complete once read to the end; deleting the cursor row starts over | A finished conversion costs nothing; a restore or a shorter full list is the operator's call to convert again | {verified: MetadataHistoryConversionSqlTests.Convert_TakesAtMostTheBatch_ResumesFromItsCursor_AndCompletesAsync, MetadataHistoryConversionSqlTests.Convert_AConvertedRow_IsNotTouchedAgain_EvenFromTheStartAsync} |

### What slim metadata costs {#what-slim-metadata-costs}

{verified: StoredMetadataEmitCostScenarioTests.EmitChain_FullAgainstLinked_ReportAsync}

Measured on the outbox emit chain, the hottest write path, with 500-event batches whose events carry two hops each
(about 1.5 KB of metadata, a dispatched event's usual shape), on one database, alternating the variants round by round:
the chain before this change (the full metadata in the row), this chain under `Full` (the row plus the route id: what
the settings read and the route hash cost alone), and this chain under `Linked` (the slim row plus the staged copy).
Medians of five rounds on a shared build server:

| Batch | Variant | Shared blocks | WAL bytes | Metadata in the row | Staged | Execution time |
|---|---|---|---|---|---|---|
| 50 existing streams, 10 events each | before | 34,061 | 2,475,376 | 1,476 B/event | none | 87 ms |
| | `Full` | 33,925 | 2,502,464 | 1,520 B/event | none | 138 ms |
| | `Linked` | 35,784 (+5%) | 2,831,320 (+14%) | 490 B/event (-67%) | 1,476 B/event | 177 ms |
| 500 new streams, one event each | before | 38,245 | 2,727,464 | 1,476 B/event | none | 98 ms |
| | `Full` | 38,275 | 2,743,600 | 1,520 B/event | none | 148 ms |
| | `Linked` | 40,007 (+5%) | 3,085,184 (+13%) | 490 B/event (-67%) | 1,476 B/event | 203 ms |

Blocks, WAL and sizes are stable from round to round; the times are not, because the build server's database is shared
with other test runs (the before chain ranged from 80 to 178 ms over the same five rounds). On a quiet database, 500
route ids take 3 ms and 500 slim forms 8 ms (about 6 and 17 microseconds an event). The staged copy is the write the
`Linked` form adds: one heap tuple and one index entry per event, which the 13 to 14% more WAL is, until maintenance
distills and removes it. The row keeps a third of what it kept, for good.

An earlier version computed the route id in SQL functions with subqueries, which PostgreSQL does not inline, so each
call ran the executor, and it computed the id twice per event: the chain cost about 0.6 ms more per event even under
`Full`. The helpers are now loops and assignments that run no statement, and each event's route id is computed once.

### What history conversion costs {#what-history-conversion-costs}

{verified: MetadataHistoryConversionCostScenarioTests.Conversion_OnACopiedHistory_ReportAsync}

Measured on copies of one history: 30,000 events written before slim metadata, one per stream, ids in time order, each
with a 400-character payload and two hops (1,476 bytes of metadata a row, a dispatched event's usual shape), stored over
the last sixty days so half are inside the trace window. Each batch size converts its own fresh copy until the
conversion reports complete, after a checkpoint, so every batch pays the full-page images a long conversion pays. Under
`Linked`, on a shared build server:

| Batch | Batches | Execution time (median) | WAL a batch (median) | WAL a row | Shared blocks a batch |
|---|---|---|---|---|---|
| 500 rows | 60 | 124 ms | 2,080,248 B | 4,163 B | 10,866 |
| 1,000 rows | 30 | 237 ms | 4,164,680 B | 4,169 B | 21,863 |
| 2,000 rows | 15 | 487 ms | 8,326,280 B | 4,169 B | 42,923 |

| Body table | Autovacuum off for the run | A vacuum every 5,000 rows |
|---|---|---|
| Metadata a row | 1,476 B, then 490 B (-67%) | the same |
| Heap-only updates | 0% | 0% |
| Dead tuples at the end | 30,000 (one a row) | 0 |
| Table size | 61.5 MB, then 92.2 MB (+50%), and the same after `VACUUM` | 61.5 MB, then 66.6 MB (+8%) |

What the numbers say:

- **The cost is per row, so the batch size only sets the length of a transaction.** WAL and blocks grow linearly with
  the batch. 1,000 rows is about a quarter of a second, a short transaction; 20 batches convert 20,000 rows in about five
  seconds of idle time and write about 83 MB of WAL. A converted row costs about 4.2 KB of WAL here (5.8 KB
  on a second build server), about what storing one new event costs (the outbox emit chain wrote 5.7 KB an event in
  [the measurement above](#what-slim-metadata-costs)), so a cycle's WAL is that of storing 20,000 events.
- **No update is heap-only.** An event row's page is full when it is written, and the old version stays on it until a
  vacuum, so every new version goes to another page with a new key entry. Nothing in the conversion can change that.
- **The dead versions are reclaimed by vacuum, and later batches reuse the space.** With the table vacuumed between
  cycles, as autovacuum does while maintenance waits for its next cycle, the table grew 8% instead of 50%, and the space
  each row no longer needs (about 1 KB) is free for new rows. Returning it to the operating system takes a
  [table rewrite](../operations/infrastructure/storage-maintenance#table-rewrite-strategy).


---


## Reading Event Streams

### Read Full Stream

```csharp{title="Read Full Stream" description="Read Full Stream" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Read", "Full", "Stream"] tests=["EFCoreEventStoreTests.ReadAsync_WithExistingEvents_ReturnsEventsInSequenceOrderAsync"]}
// Strongly-typed read of the whole stream, in order (a new stream starts at sequence 1)
await foreach (var envelope in eventStore.ReadAsync<OrderCreated>(orderId, fromSequence: 0, ct)) {
    Console.WriteLine($"{envelope.MessageId}: {envelope.Payload}");
}
```

### Read Stream from a Checkpoint

```csharp{title="Read Stream from a Checkpoint" description="Read Stream from a Checkpoint" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Read", "Stream", "Checkpoint"] tests=["InMemoryEventStoreTests.ReadAsync_ByEventId_WithSpecificEventId_ShouldReturnEventsAfterItAsync", "EFCoreEventStoreTests.ReadAsync_ByEventId_WithFromEventId_ReturnsEventsAfterIdAsync"]}
// Events are UUIDv7-ordered - read everything after the last processed event id
Guid? lastProcessedEventId = /* from your cursor */;

await foreach (var envelope in eventStore.ReadAsync<OrderCreated>(orderId, lastProcessedEventId, ct)) {
    // process...
}
```

### Read Mixed Event Types (Polymorphic)

```csharp{title="Read Mixed Event Types (Polymorphic)" description="Read Mixed Event Types (Polymorphic)" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Read", "Polymorphic", "Events"] tests=["InMemoryEventStoreTests.ReadPolymorphicAsync_WithMatchingEventType_ShouldReturnEventsAsync", "EFCoreEventStoreTests.ReadPolymorphicAsync_WithUnknownEventType_SkipsUnknownEventsAsync"]}
// Deserializes each row to its concrete type via the event_type column.
// All event types must be listed for AOT compatibility.
IReadOnlyList<Type> eventTypes = [typeof(OrderCreated), typeof(OrderShipped), typeof(OrderCancelled)];

await foreach (var envelope in eventStore.ReadPolymorphicAsync(orderId, fromEventId: null, eventTypes, ct)) {
    switch (envelope.Payload) {
        case OrderCreated created: /* ... */ break;
        case OrderShipped shipped: /* ... */ break;
    }
}
```

### Read a Checkpoint Range

```csharp{title="Read a Checkpoint Range" description="Read events between two checkpoints (exclusive start, inclusive end):" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Read", "Range", "Events"] tests=["EFCoreEventStoreTests.GetEventsBetweenPolymorphicAsync_WithMixedEventTypes_ReturnsAllEventsAsync", "InMemoryEventStoreTests.GetEventsBetweenPolymorphicAsync_WithAfterEventId_ShouldFilterEventsAsync", "EFCoreEventStoreTests.GetEventsBetweenPolymorphicAsync_NullAfterEventId_ReturnsFromStartAsync"]}
// Used by lifecycle receptors at PostPerspective stages to load exactly
// the events a perspective just processed.
var events = await eventStore.GetEventsBetweenPolymorphicAsync(
    orderId,
    afterEventId: previousCheckpoint,   // exclusive; null = from beginning
    upToEventId: newCheckpoint,         // inclusive
    eventTypes,
    ct
);
```

---

## Rebuilding Perspectives from Events

Perspective replay is **built into the framework** — you do not write replay loops yourself. The `PerspectiveWorker` drives perspectives forward, and `wh_perspective_cursors` tracks progress per `(stream_id, perspective_name)`.

### How Cursor-Based Processing Works

1. Events land in `wh_event_store` (and matching rows in `wh_perspective_events` route work to perspectives)
2. The `PerspectiveWorker` claims a stream, reads events after the cursor's `last_event_id` (UUIDv7-ordered), and applies your pure `Apply` methods
3. The resulting model is upserted into the perspective's `wh_per_*` table and the cursor advances — atomically
4. **Late-arriving events** flag the cursor for rewind (`rewind_trigger_event_id`); the worker rewinds from the nearest snapshot and replays forward

### Rebuild Modes

Full and selective rebuilds (Blue-Green, In-Place, Selected Streams) are covered in [Perspective Rebuild](../fundamentals/perspectives/rebuild.md). Conceptually a rebuild:

1. Locks the affected streams (`stream_lock_*` columns on `wh_perspective_cursors`)
2. Resets the cursor(s) and clears or shadows the `wh_per_*` rows
3. Replays events through the same pure `Apply` functions the live path uses
4. Swaps/unlocks when the rebuilt model catches up

Because perspectives are **pure functions**, replaying the same events always produces the same model — there is no separate "rebuild codepath" to keep in sync.

---

## Snapshots (Performance Optimization)

**Problem**: Rewinding a perspective after a late-arriving event would mean replaying the stream from event zero.

**Solution**: Whizbang stores **perspective snapshots** — periodic captures of a perspective's model state — so rewinds replay only from the nearest snapshot.

### Snapshot Schema

```sql{title="Snapshot Schema" description="Snapshot Schema (generated from PerspectiveSnapshotsSchema)" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "Sql", "Snapshot", "Schema"]}
CREATE TABLE IF NOT EXISTS wh_perspective_snapshots (
    stream_id UUID NOT NULL,
    perspective_name VARCHAR(500) NOT NULL,
    snapshot_event_id UUID NOT NULL,       -- Event this snapshot was taken at
    snapshot_data JSONB NOT NULL,          -- Full model state
    sequence_number BIGINT NOT NULL,       -- Stream position at snapshot time
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    snapshot_commit_sequence BIGINT,       -- commit_sequence anchor (nullable)

    PRIMARY KEY (stream_id, perspective_name, snapshot_event_id)
);

CREATE INDEX idx_perspective_snapshots_lookup
    ON wh_perspective_snapshots (stream_id, perspective_name, sequence_number);
```

### How Snapshot-Based Rewind Works

1. Perspective runners periodically write a snapshot of the current model (with the event id and `commit_sequence` it corresponds to, resolved via `IEventStore.GetCommitSequenceAsync`)
2. When a late-arriving event flags a cursor for rewind, the worker locates the nearest snapshot **before** the late event
3. The model is restored from `snapshot_data` and events after the snapshot are replayed through the pure `Apply` functions
4. The cursor advances normally from there

**Snapshot Strategy**:
- Snapshots are per `(stream_id, perspective_name)` — each perspective rewinds independently
- More frequent snapshots = shorter rewinds, more storage
- Because `Apply` is pure, restoring a snapshot + replaying the tail is always equivalent to a full replay

---

## Temporal Queries (Time Travel)

### Query State at Specific Time

Because `event_id` is a UUIDv7, time-based cutoffs map naturally onto event ids. Read the stream and stop at the cutoff:

```csharp{title="Query State at Specific Time" description="Query State at Specific Time" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Query", "State", "Specific"] unverified="application-composed temporal query — the underlying ReadPolymorphicAsync read is verified above; the hop-timestamp cutoff and Apply loop are application logic"}
public async Task<OrderSummary> GetOrderAsOfAsync(
    IEventStore eventStore,
    Guid orderId,
    DateTimeOffset asOfTime,
    CancellationToken ct = default) {

    var perspective = new OrderSummaryPerspective();
    var model = new OrderSummary();

    IReadOnlyList<Type> eventTypes = [typeof(OrderCreated), typeof(OrderShipped)];

    await foreach (var envelope in eventStore.ReadPolymorphicAsync(orderId, null, eventTypes, ct)) {
        // Stop once we pass the cutoff (hop timestamps carry wall-clock time)
        if (envelope.Hops[0].Timestamp > asOfTime) {
            break;
        }

        model = envelope.Payload switch {
            OrderCreated e => perspective.Apply(model, e),
            OrderShipped e => perspective.Apply(model, e),
            _ => model
        };
    }

    return model;
}
```

For ad-hoc analysis you can also query `wh_event_store` directly - `created_at` records when each event was stored, and `version` orders events within a stream.

**Use Cases**:
- **Debugging**: "What did the order look like when the bug occurred?"
- **Compliance**: "Show me customer data as of December 31st for audit"
- **Analytics**: "How many active customers did we have at the end of Q3?"

---

## Event Versioning

:::updated
**Read-path upcasting is now first-class**: implement `IEventUpcaster` (pure, deterministic transform applied after deserialization and before routing/`Apply` on every read path) and register it with `services.AddEventUpcaster<T>()`. Upcasters can change type (`FooV1` → `FooV2`), backfill new fields, or re-key the stream — the stored log is never rewritten. See [Event Upcasting](../fundamentals/events/event-upcasting.md). Version attributes and multi-version `Apply` support remain planned; the hand-rolled patterns below still work as application code.
:::

### Problem: Event Schema Changes

```csharp{title="Problem: Event Schema Changes" description="Problem: Event Schema Changes" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Problem:", "Event", "Schema"] unverified="illustrative event-version record shapes with no behavior to assert — event versioning is a planned framework feature"}
// Version 1
public record OrderCreatedV1(
    Guid OrderId,
    Guid CustomerId,
    decimal Total
);

// Version 2 (added new field)
public record OrderCreatedV2(
    Guid OrderId,
    Guid CustomerId,
    decimal Total,
    string Currency  // ← New field!
);
```

### Strategy 1: Upcasting

```csharp{title="Strategy 1: Upcasting" description="Strategy 1: Upcasting" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Strategy", "Upcasting"] unverified="application-level upcasting pattern — event versioning is a planned framework feature, not yet verified by tests"}
public class EventUpcast {
    public object Upcast(StoredEvent storedEvent) {
        return storedEvent.EventType switch {
            "OrderCreatedV1" => UpcastV1ToV2(storedEvent),
            "OrderCreatedV2" => JsonSerializer.Deserialize<OrderCreatedV2>(storedEvent.EventData),
            _ => throw new UnknownEventTypeException(storedEvent.EventType)
        };
    }

    private OrderCreatedV2 UpcastV1ToV2(StoredEvent storedEvent) {
        var v1 = JsonSerializer.Deserialize<OrderCreatedV1>(storedEvent.EventData)!;

        return new OrderCreatedV2(
            OrderId: v1.OrderId,
            CustomerId: v1.CustomerId,
            Total: v1.Total,
            Currency: "USD"  // ← Default value for missing field
        );
    }
}
```

### Strategy 2: Copy-and-Transform (Migration)

```sql{title="Strategy 2: Transform-in-Place (Migration)" description="Strategy 2: Transform-in-Place (Migration)" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "Strategy", "Transform-in-Place", "Migration"]}
-- Rewrite stored payloads to the new shape (verify with a SELECT first!)
-- In-place UPDATE preserves event_id and the unique (stream_id, version) index.
-- Post-body-split (migrations 077/078): event_type lives on the wh_event_store
-- pointer; the payload lives in wh_event_body.
UPDATE wh_event_body b
SET event_data = jsonb_set(b.event_data, '{Currency}', '"USD"')  -- Add default Currency
FROM wh_event_store es
WHERE b.event_id = es.event_id
  AND es.event_type = 'OrderCreatedV1';

UPDATE wh_event_store
SET event_type = 'OrderCreatedV2'
WHERE event_type = 'OrderCreatedV1';
```

---

## Packed vectors {#packed-vectors}

A stored event body can hold a vector in either of two forms, and every reader accepts both:

| Form | In the stored JSON | Where it appears |
|---|---|---|
| Array | `"Embedding": [0.1, -0.25, ...]` | the wire, the outbox and inbox, every body leaving the database, and stored bodies written before the packing gate opened |
| Packed | `"Embedding": "PczMzb6AAAA..."` | stored bodies (`wh_event_body`) only, once the [packing gate](#packing-gate) is open |

The packed form is one JSON string: base64, without line breaks, of the big-endian IEEE-754 binary32 bits of each
element in order. It is lossless: the bits are exactly what a C# reader reads from the array the body held. A
3,072-dimension vector takes about 16 KB this way ([what packing saves](#what-packing-saves)).

**What is a vector.** On an event, at the top level or inside a nested object:

| Property type | A vector? |
|---|---|
| `float[]`, `IReadOnlyList<float>` | Yes |
| `List<float>`, `ReadOnlyMemory<float>` | Only when marked `[VectorField]`; unmarked, it is an ordinary collection |
| `double[]`, `float?[]`, every other type | Never: a `double` does not fit binary32 exactly |

On an event, `[VectorField]` marks a vector of the stored body, not a pgvector column, so it needs no pgvector package
and accepts the four types above (WHIZ070 and WHIZ801 apply to read models). The generated message JSON context
attaches a converter to each vector property that reads either form and always writes the array, so the bytes it
writes are unchanged.

**Opting out.** Mark a property `[StoredAsJsonArray]` when something outside the framework, such as a SQL query or a
report, reads it out of the stored body as numbers. It gets no packed-form reader, so it is never stored packed.

```csharp{title="A vector event with an opted-out property" description="Embedding reads either stored form; Centroid always stays JSON numbers" category="Implementation" difficulty="BEGINNER" tags=["Data", "Event Store", "Vectors"] testFile="tests/Whizbang.Core.Tests/Serialization/StoredVectorEventReadTests.cs" testMethod="ABodyWithPackedVectors_ReadsBackBitExactAsync"}
public sealed record PassageEmbedded(
    [property: StreamId] Guid PassageId,
    float[] Embedding,
    [property: VectorField(3072)] List<float> Summary,
    [property: StoredAsJsonArray] float[] Centroid) : IEvent;
```

**Which vectors are packed.** For each event type the generator registers the paths of its vector properties (the
JSON names from the payload's root) in `StoredVectorPaths`; packing applies at exactly those paths. A vector inside a
collection element (`List<Chunk>` where `Chunk` holds a `float[]`), behind a polymorphic member, or in a type that
refers back to itself has no fixed path, so it stays a JSON array. The generator reports each one as
[WHIZ064](../operations/diagnostics/whiz064.md) (Info), so nothing is skipped silently.

### How a body is packed {#how-a-body-is-packed}

{verified: PackedVectorStorageSqlTests.Pack_WritesTheBitsACSharpReaderReadsFromTheStoredArray_ForRandomAndEdgeValuesAsync, PackedVectorStorageSqlTests.WritePath_StoresJsonNumbersWhileTheGateIsClosed_AndPackedVectorsOnceItIsOpenAsync, PackedVectorStorageSqlTests.WirePath_TheOutboxAndInboxRowsKeepJsonNumbers_WhileTheStoredBodyIsPackedAsync}

Packing happens in SQL, where the body is written to `wh_event_body`: both emit chains and `wh_append_event`. The
outbox and inbox rows keep the wire form, so the transport and every other service see JSON numbers.

1. The packing gate's step writes each service's paths to `wh_event_vector_paths`, keyed by the stored event type.
2. While the gate is open, a write path looks up the event's type there and packs each array at its paths
   (`_wh_pack_vectors`): each number's stored text is parsed by `float4in`, which rounds correctly, and written by
   `float4send`, which is big-endian.
3. A value that is not a non-empty array of numbers that fit binary32 (a null, a string, a nested array, a number out
   of range) is left as it is.

| Question | Answer | Verified |
|---|---|---|
| What does an ordinary event cost? | Nothing new: its type has no paths, and the paths lookup only runs while the gate is open | {verified: PackedVectorStorageSqlTests.EmitChain_AnOrdinaryEvent_NeverRunsThePacking_EvenWithTheGateOpen_AndAVectorEventDoesAsync} |
| A type no service registered? | Stored as written | {verified: PackedVectorStorageSqlTests.WritePath_AnEventOfATypeWithNoRegisteredPath_IsStoredAsWrittenAsync} |
| Negative zero? | jsonb holds a JSON number as `numeric`, which has no negative zero, so an array body already stored `-0` as `0`; packing keeps what the body holds | {verified: PackedVectorStorageSqlTests.Pack_WritesTheBitsACSharpReaderReadsFromTheStoredArray_ForRandomAndEdgeValuesAsync} |
| Several services in one schema? | Each writes its own types' paths and replaces only its own rows; the latest registration of a type wins, and every service derives it from the same declaration | {verified: PackedVectorGateSqlTests.Paths_TheStepWritesThisServicesGeneratedPaths_AndReplacesOnlyItsOwnAsync} |

### When the write paths start packing {#packing-gate}

{verified: PackedVectorGateSqlTests.Gate_StaysClosedWhileALiveInstanceReadsNoPackedVectors_AndOpensOnceItIsGoneStaleOrRaisedAsync, PackedVectorGateSqlTests.Rollback_AnOlderLibrary_StandsDownAtAssess_NamingPackedVectorsAsync}

An instance of the release before this one cannot read a packed vector, and the write paths are SQL, so they would
pack on behalf of every instance during a rolling update. So packing waits for the whole fleet, the same way the
[trim gate](#trim-gate) does:

1. **The marker.** Each heartbeat of this release records `stored_form_level` 2 in its instance row's metadata, which
   reads packed vectors (level 1 reads trimmed rows only).
2. **The gate.** The `vector-packing-gate` maintenance step asks `wh_open_vector_packing_gate` each cycle. Once at
   least one instance is live and every live instance records level 2 or higher, it journals the conversion: a
   `wh_stored_form_migrations` row named `wh_event_body:packed-vectors`, applied by this instance's library version.
3. **The switch is the journal row.** The write paths pack while that row exists with a known applier, one
   primary-key read per write call. Nothing can pack without the record the rollback gate reads.
4. **The latch is one-way.** The rollback gate reads the row like any stored-form conversion, so an older library that
   starts afterward stands down at Assess with a reason that names
   `stored-form:wh_event_body:packed-vectors` ([the rollback gate](../operations/startup/rolling-upgrades.md#the-rollback-gate)).

| Question | Answer | Verified |
|---|---|---|
| A new service, or a fresh database? | Closed until this instance's first heartbeat is in, then it opens on the next cycle | {verified: PackedVectorGateSqlTests.Gate_AFreshService_OpensOnlyOnceThisInstanceHasRegisteredWithItsMarkerAsync} |
| An instance of the earlier release is live? | Closed: the step reports `closed (n of m live instances read packed vectors)` until it is gone, stale or upgraded | {verified: PackedVectorGateSqlTests.Gate_StaysClosedWhileALiveInstanceReadsNoPackedVectors_AndOpensOnceItIsGoneStaleOrRaisedAsync} |
| Can it close again? | Not by itself: packed bodies may exist. Only an operator's [unpack request](#unpacking-for-a-downgrade) closes it | {verified: PackedVectorGateSqlTests.Gate_OnceOpen_StaysOpen_WhenAnInstanceWithoutTheMarkerAppearsAsync} |
| The library version is unknown? | Closed: an unjournaled conversion could not stand an older library down | {verified: PackedVectorGateSqlTests.Gate_WithoutALibraryVersion_StaysClosed_SoNothingPacksUnjournaledAsync} |
| An application rolled back on the same library? | Not stood down: reading packed vectors is a library capability, so no application version is recorded | {verified: PackedVectorGateSqlTests.Rollback_AnOlderApplicationOnTheSameLibrary_IsNotStoodDownByPackingAsync} |

:::warning
**No rollback below this release once the gate has opened, until the bodies are unpacked.** An older library stands
down rather than meet a body it cannot read. A planned downgrade [unpacks every stored body first](#unpacking-for-a-downgrade).
:::

### A packed vector stays readable {#packed-vectors-no-longer-read}

{verified: PackedVectorReaderGuardSqlTests.Startup_APackedPathThisBuildNoLongerReads_FailsNamingTheTypeAndThePropertyAsync, PackedVectorReaderGuardSqlTests.Ledger_RecordsTheRegisteredPaths_OnlyOnceTheGateOpens_AndKeepsThemWhenARegistrationDropsThemAsync, DapperPackedVectorTests.AddWhizbangPostgres_RegistersTheStoredVectorReadersStep_WhichRefusesAPackedPathThisBuildNoLongerReadsAsync}

A body packed at a path is read only by a property that is still a vector. Mark that property `[StoredAsJsonArray]`,
change its type, drop its `[VectorField]` or remove it, and the bodies already packed there would fail to read. So
nothing is left to fail on a read:

1. **Every packed path is recorded.** Each path registered while the packing gate is open goes into
   `wh_packed_vector_paths`, at the open for the paths already registered and at each later registration for new
   ones, in the same transaction as anything that could pack it. A later registration that drops a path never drops
   its record.
2. **Startup checks it.** The blocking `StoredVectorReaders` startup step runs on every instance, after `Migrate` and
   before the instance is ready. For each event type the service reads (the events of its message type catalog, and
   every type that registers a vector path), it compares the recorded packed paths with the vector paths this build
   registers.
3. **A path this build no longer reads stops startup.** The step fails with
   [`PackedVectorsNoLongerReadException`](../operations/diagnostics/error-reference.md#packed-vectors-no-longer-read),
   naming each type and property, and the instance never becomes ready, on either driver.

| Question | Answer | Verified |
|---|---|---|
| A type whose every vector was removed? | Still checked: the catalog says the service reads it | {verified: PackedVectorReaderGuardSqlTests.Startup_ATypeTheCatalogNamesWithNoVectorLeft_IsCheckedTooAsync} |
| A packed path of a type this service does not read? | Not its concern: another service reads it, and checks it | {verified: PackedVectorReaderGuardSqlTests.Startup_EveryPackedPathStillRead_Completes_AndAPathOfATypeThisServiceDoesNotReadIsNotItsConcernAsync} |
| What does it cost? | One query at startup; nothing on a read or a write | {verified: PackedVectorReaderGuardSqlTests.Step_IsABlockingStepAfterMigrate_OnEveryInstanceAsync} |

**Fix:** restore the property as a vector, or [unpack the stored bodies](#unpacking-for-a-downgrade) from a build that
still reads them, then start again.

### What leaves the database {#what-leaves-the-database}

{verified: PackedVectorExportSqlTests.Redelivery_APackedEvent_IsSelectedInTheWireForm_WhichAPlainReaderReadsAsync, PackedVectorExportInventoryTests.EverySqlFunctionThatReadsAStoredBody_IsClassified_AndEveryExportReadsTheWireFormAsync}

A stored body that leaves the database carries JSON numbers, never the packed form, so another service, an older
build or a plain JSON reader reads it. Every such read goes through `wh_event_body_wire_form`, which writes each packed
vector back as the numbers it was packed from:

| Read | Where the body goes | Form |
|---|---|---|
| The redelivery selection | an integrity repair sends an origin's events to a peer; the audit rebuild re-records them; both over the transport | wire form |
| The trace store (`wh_trace_metadata`) | the payload, as a `JsonElement`, to consumer code | wire form |
| The transport's publish seam | reads the outbox, never a stored body | wire form by construction |
| The perspective worker, replay, rebuild, the event stores | typed, through the generated readers | either |
| The archive tier (`wh_event_archive`, object storage) | storage, read back through the typed readers | stored form |

The inventory is derived by machine: a test finds every SQL function and driver source that reads a stored body,
each must be classified with its reason, and an export that does not read the wire form fails.

### Packing the history {#packing-history}

{verified: PackedVectorHistorySqlTests.Pack_TheHistoryStoredBeforeTheGateOpened_InBatches_ResumesAfterOneBatch_AndPacksEachBodyOnceAsync, PackedVectorHistorySqlTests.Pack_KeepsABodyWhosePackedFormWouldStoreLarger_PacksOneThatStoresSmaller_AndFinishesOverTheMixAsync, PackedVectorHistorySqlTests.Pack_WhileTheGateIsClosed_DoesNothing_AndStartsNoWalkAsync}

The write paths pack only what they store once the gate is open. The vector events stored before it opened are packed
by the `stored-vector-conversion` maintenance step, which both drivers register after the gate's step, so the cycle
that opens the gate starts packing the history.

1. For each event type this service registers vector paths for, the step walks the type's events through the per-type
   history walker (operation `pack-vectors`): the type's stamped events in commit order, at most 1,000 a batch, each
   batch its own transaction, at most 20 batches a cycle, one instance per type.
2. Each batch packs a body in the window at those paths (`wh_vector_history_pack_apply`) **only when the packed body
   stores smaller**, judged as storage pays for it: each candidate is written to a transaction-local copy of
   `wh_event_body` with the same compression, and its stored size (`pg_column_size`, after lz4) is compared with the
   body's. A body that would store larger stays JSON numbers ([what packing saves](#what-packing-saves) says when).
   A body is written at most once.
3. A batch that packed a body records the type's paths in `wh_packed_vector_paths`, in the same transaction. A body
   kept as numbers is not packed, so it needs no reader and is not recorded; the step reports it as kept.
4. A crash resumes from the last committed batch. The walk moves past a kept body and completes, so a kept body is
   not read again every cycle; the type's paths are the walk's variant, so a build whose paths changed walks it again.

The write paths are unchanged: once the gate is open they pack every vector body they store.

| Question | Answer | Verified |
|---|---|---|
| The gate is closed? | Nothing is walked, and no walk starts | {verified: PackedVectorHistorySqlTests.Pack_WhileTheGateIsClosed_DoesNothing_AndStartsNoWalkAsync} |
| The gate closed between the step's look and a batch (an unpack request)? | The batch packs nothing | {verified: PackedVectorHistorySqlTests.Pack_ABatchWhoseGateClosedAfterTheStepLooked_IsSkipped_AndPacksNothingAsync} |
| A history body that would store larger packed? | Kept as JSON numbers, counted as kept, not recorded as packed; the walk still completes | {verified: PackedVectorHistorySqlTests.Pack_KeepsABodyWhosePackedFormWouldStoreLarger_PacksOneThatStoresSmaller_AndFinishesOverTheMixAsync} |
| An opted-out property, or a type with no vector? | Never touched | {verified: PackedVectorHistorySqlTests.Pack_TheHistoryStoredBeforeTheGateOpened_InBatches_ResumesAfterOneBatch_AndPacksEachBodyOnceAsync} |
| Ids, versions, digests? | Unchanged: only the body's bytes change, never its values, and the integrity digests fold ids, never bodies | {verified: PackedVectorHistorySqlTests.Pack_TheHistoryStoredBeforeTheGateOpened_InBatches_ResumesAfterOneBatch_AndPacksEachBodyOnceAsync} |

The space the old bodies held returns to the operating system only when the table is rewritten
([storage maintenance](../operations/infrastructure/storage-maintenance.md)).

### Unpacking for a downgrade {#unpacking-for-a-downgrade}

{verified: PackedVectorHistorySqlTests.Unpack_WritesEveryBodyBack_ByteEqualToItsJsonNumbers_AndClearsTheRecordAndTheLatchAsync, PackedVectorHistorySqlTests.Unpack_OnceComplete_AnOlderBuildIsNoLongerStoodDown_AndItsReaderGuardPassesAsync}

Before rolling back to a build that cannot read packed vectors (a release before packing, or a build that reads one of
the packed paths as numbers only), unpack every stored body. Run it against the service's database, from the release
that packed them, while that release is still running:

```sql{title="Request the unpack before a planned downgrade" description="Closes the packing gate, holds it closed, and lets maintenance unpack every stored body" category="Operations" difficulty="INTERMEDIATE" tags=["Data", "Event Store", "Vectors", "Operations"] testFile="tests/Whizbang.Data.EFCore.Postgres.Tests/PackedVectorHistorySqlTests.cs" testMethod="Unpack_OnceComplete_AnOlderBuildIsNoLongerStoodDown_AndItsReaderGuardPassesAsync"}
SELECT wh_request_vector_unpack('ops-oncall', 'roll back to the previous release');
-- Watch until completed_at is set, then deploy the older build.
SELECT requested_at, completed_at FROM wh_vector_unpack_request;
```

```mermaid{caption="What an unpack request does, from the request to the downgrade" tests=["PackedVectorHistorySqlTests.Unpack_OnceComplete_AnOlderBuildIsNoLongerStoodDown_AndItsReaderGuardPassesAsync", "PackedVectorHistorySqlTests.Request_WaitsForEveryWriterThatHoldsABody_SoNoneCanPackAfterItAsync", "PackedVectorHistorySqlTests.Unpack_HoldsTheGateClosed_UntilPackingIsResumed_ThenTheHistoryIsPackedAgainAsync"]}
flowchart TD
  R["wh_request_vector_unpack(who, why)"] --> H["Hold: wh_vector_unpack_request row; the gate answers held"]
  R --> S["Switch off: the journal row is renamed packed-vectors-unpacking"]
  R --> F["Fence: waits for every writer that holds a body"]
  S --> L["Latch kept: an older library is still stood down"]
  F --> W["stored-vector-conversion step: unpack walk per type, then the archive"]
  W --> C{"Every type and the archive done?"}
  C -- no --> W
  C -- yes --> X["Clear wh_packed_vector_paths and the journal row; completed_at set"]
  X --> D["Deploy the older build: not stood down, reader guard passes"]
  H --> P["wh_resume_vector_packing(who, why) ends the hold"]
```

1. **The hold.** The request writes one row to `wh_vector_unpack_request`. While it exists the gate answers
   `held (...)`, so a running instance of this release cannot pack again before the downgrade.
2. **The switch turns off, the latch stays.** The journal row is renamed `wh_event_body:packed-vectors-unpacking`.
   The write paths look for the old name, so they stop packing at once; the rollback gate still reads a conversion
   applied by this library, so an older library is stood down until nothing is packed.
3. **The fence.** The request takes `SHARE` on `wh_event_body` before it commits, so every writer that already holds a
   body, and may have read the open gate, commits first. A session with no `lock_timeout` of its own waits at most
   10 seconds; a request that times out changes nothing and can be run again.
4. **The unpack.** The step walks every type with a recorded packed path (operation `unpack-vectors`), then
   `wh_event_archive` in event id order, writing each packed vector back as the JSON numbers it was packed from:
   byte-equal to the body the writer stored.
5. **The finish.** Once every type and the archive are done, the step deletes the `wh_packed_vector_paths` rows and
   the renamed journal row, and sets `completed_at`. The older build is no longer stood down at Assess, and its
   [reader guard](#packed-vectors-no-longer-read) has nothing to refuse.

| Question | Answer | Verified |
|---|---|---|
| Is the unpack exact? | Yes: each value's binary32 bits become a `float4`, whose shortest text is the number the C# writer wrote | {verified: PackedVectorHistorySqlTests.Unpack_WritesEveryBodyBack_ByteEqualToItsJsonNumbers_AndClearsTheRecordAndTheLatchAsync} |
| Bodies in the archive table? | Unpacked too, in bounded batches | {verified: PackedVectorHistorySqlTests.Unpack_ArchivedBodies_InBatches_AndLeavesOtherTypesAsItFoundThemAsync} |
| Bodies in an object-storage archive tier? | Not reached: they keep the stored form. Restore such streams before the downgrade | |
| Asked twice? | The second request is absorbed and names the first | {verified: PackedVectorHistorySqlTests.Request_NamesWhoAndWhy_ASecondIsAbsorbed_AndResumeWithoutOneSaysSoAsync} |
| The downgrade is called off? | `SELECT wh_resume_vector_packing('<who>', '<why>')` ends the hold; the gate opens again once every live instance reads packed vectors, and the history is packed again | {verified: PackedVectorHistorySqlTests.Unpack_HoldsTheGateClosed_UntilPackingIsResumed_ThenTheHistoryIsPackedAgainAsync} |
| Resumed before the unpack finished? | The latch stays under the unpacking name, and the gate renames it back as it opens, keeping when packing began | {verified: PackedVectorHistorySqlTests.Unpack_ResumedBeforeItFinished_KeepsTheLatch_AndTheGateRenamesItBackAsync} |
| Upgrading again after the downgrade? | The hold is still there: run `wh_resume_vector_packing` once the new release is out | {verified: PackedVectorHistorySqlTests.Unpack_HoldsTheGateClosed_UntilPackingIsResumed_ThenTheHistoryIsPackedAgainAsync} |

### What packing saves {#what-packing-saves}

{verified: PackedVectorBodySizeScenarioTests.StoredBody_BeforeAndAfterPacking_ReportAsync}

Measured on 200 events of 3,072 floats each, per event, after the body column's lz4 compression (what the table pays):

| Vectors | JSON numbers, stored | Packed, stored | Change if packed | What the history pass does |
|---|---|---|---|---|
| Full precision (each value's shortest round-trip text, as a model writes it) | 26,613 B | 16,476 B | 38.1% smaller (the rows written also store smaller in total) | packs every body |
| Rounded to 4 decimals | 11,351 B | 12,960 B | 14.2% larger | keeps every body as numbers |

The saving depends on the vectors' digits, not on their dimension. jsonb holds each number as a `numeric`, which lz4
compresses in proportion to how few digits it has; the binary32 bits of a decimal value are close to random, so their
base64 barely compresses. The packed text is always shorter (16,472 characters against 41,218 or 25,850), and the raw
bits alone would store in 12,292 bytes. So the history pass compares the two stored sizes per body and packs only
when packing is smaller. The write paths pack every vector body once the gate is open; for vectors that are rounded
before they are written, mark the property `[StoredAsJsonArray]` so new bodies stay numbers too.

### Design choices {#packed-vector-design-choices}

| Choice | Why | Locked by |
|---|---|---|
| Lossless only: no half precision | Full fidelity is required (owner decision, 2026-11-21) | {verified: PackedVectorStorageSqlTests.Pack_WritesTheBitsACSharpReaderReadsFromTheStoredArray_ForRandomAndEdgeValuesAsync} |
| On by default, with a per-property opt-out | Most of a vector event's body is its vectors (owner decision, 2026-11-25) | {verified: PackedVectorStorageSqlTests.WritePath_StoresJsonNumbersWhileTheGateIsClosed_AndPackedVectorsOnceItIsOpenAsync} |
| `double[]` is never packed | A double does not fit binary32 exactly | {verified: StoredVectorEventReadTests.AnOptedOutOrDoubleVector_IsNeverReadAsPackedAsync} |
| `List<float>` and `ReadOnlyMemory<float>` only when marked `[VectorField]` | An unmarked list of floats is an ordinary collection (owner decision, 2026-11-27) | {verified: MessageJsonContextStoredVectorTests.Generator_AListOrMemoryOfFloat_NotMarkedAsAVectorField_IsLeftAloneAsync} |
| Packed in SQL at the stored body, never on the wire | Another service, on any version, never sees the packed form | {verified: PackedVectorStorageSqlTests.WirePath_TheOutboxAndInboxRowsKeepJsonNumbers_WhileTheStoredBodyIsPackedAsync} |
| Base64 inside the JSON body, not a `bytea` column | Every read of a body would otherwise reassemble it; [measured](#what-packing-saves), the raw bits would save a further 25% at full precision | {verified: PackedVectorStorageSqlTests.Pack_FollowsEveryPath_NestedAndMissing_AndLeavesTheRestOfTheBodyAsync} |
| The history is packed by default, a body only when packing stores it smaller | It follows the default-on packing decision; packing can store a rounded vector larger, so the pass compares stored sizes (owner decision, 2026-11-28); it changes bytes, never values or ids | {verified: PackedVectorHistorySqlTests.Pack_KeepsABodyWhosePackedFormWouldStoreLarger_PacksOneThatStoresSmaller_AndFinishesOverTheMixAsync} |
| An unpack holds the gate closed until an operator resumes packing | A running build of this release must not pack again between the unpack and the downgrade | {verified: PackedVectorHistorySqlTests.Unpack_HoldsTheGateClosed_UntilPackingIsResumed_ThenTheHistoryIsPackedAgainAsync} |
| An unpack keeps the latch until nothing is packed, then clears it and the record of packed paths | An older build is stood down while it could still meet a packed body, and starts once it cannot | {verified: PackedVectorHistorySqlTests.Unpack_OnceComplete_AnOlderBuildIsNoLongerStoodDown_AndItsReaderGuardPassesAsync} |
| The unpack request waits for every body writer in flight | A writer that read the open gate must commit before the unpack walks, so no packed body is written after it | {verified: PackedVectorHistorySqlTests.Request_WaitsForEveryWriterThatHoldsABody_SoNoneCanPackAfterItAsync} |
| The journal row is the switch | Nothing can pack without the record the rollback gate reads | {verified: PackedVectorGateSqlTests.Switch_IsTheJournalRow_ARowWithNoApplierDoesNotOpenItAsync} |
| The conversion records the library version, not the application version | An application rolled back on the same library reads packed vectors | {verified: PackedVectorGateSqlTests.Journal_RecordsTheLibraryThatStartedPacking_AndNoApplicationVersionAsync} |
| An instance refuses to start while it cannot read a packed path | A silent read failure on every body is worse than one loud startup error | {verified: PackedVectorReaderGuardSqlTests.Startup_APackedPathThisBuildNoLongerReads_FailsNamingTheTypeAndThePropertyAsync} |
| Exports read the wire form in SQL | One function every export reads through, found by a machine-derived inventory, rather than each caller re-serializing | {verified: PackedVectorExportInventoryTests.EveryDriverSourceThatNamesAStoredBodyTable_IsClassified_AndEveryExportReadsTheWireFormAsync} |

---

## Event Store Performance

The stock `wh_event_store` table is unpartitioned. For very large stores, standard PostgreSQL techniques apply (these are database-administration patterns, not framework features — validate them against your workload in isolation first):

### Partitioning by Aggregate Type

```sql{title="Partitioning by Aggregate Type" description="Partitioning by Aggregate Type" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "Sql", "Partitioning", "Aggregate", "Type"]}
CREATE TABLE event_store_partitioned (
    event_id UUID NOT NULL,
    stream_id UUID NOT NULL,
    aggregate_type VARCHAR(500) NOT NULL,
    -- ... remaining wh_event_store columns
) PARTITION BY LIST (aggregate_type);

CREATE TABLE event_store_orders PARTITION OF event_store_partitioned
FOR VALUES IN ('Order');

CREATE TABLE event_store_customers PARTITION OF event_store_partitioned
FOR VALUES IN ('Customer');
```

**Benefit**: Queries filtered by `aggregate_type` only scan the relevant partition.

### Partitioning by Time Range

```sql{title="Partitioning by Time Range" description="Partitioning by Time Range" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "Sql", "Partitioning", "Time", "Range"]}
CREATE TABLE event_store_partitioned (
    event_id UUID NOT NULL,
    stream_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    -- ... remaining wh_event_store columns
) PARTITION BY RANGE (created_at);

-- Monthly partitions
CREATE TABLE event_store_2026_06 PARTITION OF event_store_partitioned
FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');

CREATE TABLE event_store_2026_07 PARTITION OF event_store_partitioned
FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');
```

**Benefit**: Time-based queries automatically prune old partitions.

### Archiving Old Events

```sql{title="Archiving Old Events" description="Archiving Old Events" category="Implementation" difficulty="BEGINNER" tags=["Data", "Sql", "Archiving", "Old", "Events"]}
-- Archive events older than 1 year (verify replay/rewind windows first -
-- archived events are no longer available for perspective rewind)
INSERT INTO event_store_archive
SELECT * FROM wh_event_store
WHERE created_at < NOW() - INTERVAL '1 year';

DELETE FROM wh_event_store
WHERE created_at < NOW() - INTERVAL '1 year';
```

---

## Best Practices

### DO ✅

- ✅ **Append-only** - Never update or delete events
- ✅ **Use UUIDv7** (`TrackedGuid.New()`) for stream IDs - event ids are UUIDv7 automatically
- ✅ **Trust the built-in versioning** - `version` per stream is assigned and uniqueness-enforced by the store
- ✅ **Use commit_sequence** for deterministic cross-stream ordering (stamped asynchronously)
- ✅ **JSONB** for event_data (flexible, queryable)
- ✅ **Snapshots** happen automatically per perspective - tune cadence for long streams
- ✅ **Upcasting** for event versioning
- ✅ **Partition** by aggregate_type or created_at for very large stores
- ✅ **Archive** old events (> 1 year) once rewind windows allow
- ✅ **Cursor-based processing** for perspectives (built in via `wh_perspective_cursors`)

### DON'T ❌

- ❌ Update events (immutable!)
- ❌ Delete events (append-only!)
- ❌ Use random UUIDs (index fragmentation) - prefer `TrackedGuid.New()`
- ❌ Write your own replay loops (the `PerspectiveWorker` owns replay/rewind)
- ❌ Store large BLOBs in events (use object storage, store URL)
- ❌ Break event schemas (upcast instead)
- ❌ Query events for current state (use perspectives/lenses)

---

## Common Patterns

### Pattern 1: Event-Sourced Aggregate

```csharp{title="Pattern 1: Event-Sourced Aggregate" description="Pattern 1: Event-Sourced Aggregate" category="Implementation" difficulty="ADVANCED" tags=["Data", "Pattern", "Event-Sourced", "Aggregate"] unverified="application-level event-sourced aggregate pattern — not a framework API surface"}
public class Order {
    public Guid Id { get; private set; }
    public string Status { get; private set; } = "Created";
    public decimal Total { get; private set; }

    private readonly List<object> _uncommittedEvents = new();

    public IReadOnlyList<object> GetUncommittedEvents() => _uncommittedEvents.AsReadOnly();

    public void ClearUncommittedEvents() => _uncommittedEvents.Clear();

    // Apply event to mutate state
    public void Apply(object @event) {
        switch (@event) {
            case OrderCreated e:
                Id = e.OrderId;
                Status = "Created";
                Total = e.Total;
                break;

            case OrderShipped e:
                Status = "Shipped";
                break;

            default:
                throw new UnknownEventException(@event.GetType().Name);
        }
    }

    // Business logic produces events
    public void Ship() {
        if (Status != "Created") {
            throw new InvalidOperationException("Can only ship created orders");
        }

        var @event = new OrderShipped(Id, DateTimeOffset.UtcNow);

        Apply(@event);  // Mutate state
        _uncommittedEvents.Add(@event);  // Track for persistence
    }
}
```

### Pattern 2: Repository with Event Store

```csharp{title="Pattern 2: Repository with Event Store" description="Pattern 2: Repository with Event Store" category="Implementation" difficulty="INTERMEDIATE" tags=["Data", "C#", "Pattern", "Repository", "Event"] unverified="application-level repository pattern composing the verified ReadPolymorphicAsync + AppendAsync APIs"}
public class OrderRepository(IEventStore eventStore) {
    private static readonly IReadOnlyList<Type> EventTypes =
        [typeof(OrderCreated), typeof(OrderShipped)];

    public async Task<Order> GetByIdAsync(Guid orderId, CancellationToken ct = default) {
        var order = new Order();

        await foreach (var envelope in eventStore.ReadPolymorphicAsync(orderId, null, EventTypes, ct)) {
            order.Apply(envelope.Payload);
        }

        return order;
    }

    public async Task SaveAsync(Order order, CancellationToken ct = default) {
        var uncommittedEvents = order.GetUncommittedEvents();

        foreach (var @event in uncommittedEvents) {
            // Simple pattern - stream ID and event only
            await eventStore.AppendAsync(order.Id, @event, ct);
        }

        order.ClearUncommittedEvents();
    }
}
```

---

## Further Reading

**Workers**:
- [Perspective Worker](../operations/workers/perspective-worker.md) - Checkpoint processing lifecycle and runtime behavior
- [Execution Lifecycle](../operations/workers/execution-lifecycle.md) - Startup/shutdown coordination

**Core Concepts**:
- [Perspectives](../fundamentals/perspectives/perspectives.md) - Event-driven read models
- [Observability](../fundamentals/persistence/observability.md) - Message hops and tracing

**Data Access**:
- [Dapper Integration](dapper-integration.md) - Lightweight data access
- [EF Core Integration](efcore-integration.md) - Full-featured ORM
- [Perspectives Storage](perspectives-storage.md) - Read model schema design

**Messaging**:
- [Outbox Pattern](../messaging/outbox-pattern.md) - Reliable event publishing
- [Work Coordinator](../messaging/work-coordinator.md) - Atomic batch processing

**Examples**:
- ECommerce: Event Sourcing - Real-world event store usage

---

*Version 1.0.0 - Foundation Release | Last Updated: 2025-12-21*

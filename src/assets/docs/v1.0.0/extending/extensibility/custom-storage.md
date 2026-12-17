---
title: Custom Storage
pageType: guide
verifiedAgainstCommit: efafe12cd
verifiedDate: 2026-12-16
version: 1.0.0
category: Extensibility
order: 10
description: >-
  Implement custom storage backends - Redis, MongoDB, Elasticsearch, Cassandra,
  or custom databases - and custom Dapper drivers on the Dapper base stores
tags: 'storage, iperspectivestore, custom-backends, redis, mongodb, dapper, dbstatement, native-aot'
codeReferences:
  - src/Whizbang.Core/Perspectives/IPerspectiveStore.cs
  - src/Whizbang.Core/Perspectives/PerspectiveRowForms.cs
  - src/Whizbang.Data.Dapper.Custom/DbStatement.cs
  - src/Whizbang.Data.Dapper.Custom/DapperEventStoreBase.cs
  - src/Whizbang.Data.Dapper.Custom/DapperSequenceProviderBase.cs
  - src/Whizbang.Data.Dapper.Custom/DapperRequestResponseStoreBase.cs
testReferences:
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/IPerspectiveStoreTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/IPerspectiveStoreDefaultsTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/EFCorePostgresPerspectiveStoreTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/Perspectives/DapperPostgresPerspectiveStoreTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Perspectives/PerspectiveRowFormsTests.cs
  - tests/Whizbang.Data.Tests/DbStatementTests.cs
  - tests/Whizbang.Data.Tests/DapperEventStoreBaseTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/PostgresStatementTests.cs
lastMaintainedCommit: 'efafe12cd'
---

# Custom Storage

**Custom storage backends** enable alternative data stores beyond PostgreSQL. Implement Redis, MongoDB, Elasticsearch, Cassandra, or custom databases for perspective read models.

:::note
Whizbang ships PostgreSQL-backed stores (EF Core and Dapper implementations). Custom storage is for specialized scenarios requiring different persistence strategies.
:::

---

## Why Custom Storage?

| Backend | Use Case | Benefits |
|---------|----------|----------|
| **PostgreSQL** (default) | Relational data | ACID, SQL queries |
| **Redis** | High-speed cache | In-memory, fast reads |
| **MongoDB** | Document store | Schema flexibility |
| **Elasticsearch** | Search/analytics | Full-text search |
| **Cassandra** | Time-series | Horizontal scaling |

**When to use custom storage**:
- ✅ Specialized query patterns
- ✅ Extreme performance needs
- ✅ Existing infrastructure
- ✅ Multi-region replication

---

## IPerspectiveStore&lt;TModel&gt;

The storage abstraction is keyed by **`Guid` stream IDs** for single-stream perspectives and generic **partition keys** for multi-stream (global) perspectives. The core members:

```csharp{title="IPerspectiveStore<TModel>" description="The perspective storage abstraction (core members)" category="Extensibility" difficulty="INTERMEDIATE" tags=["Extending", "Extensibility", "IPerspectiveStore"] tests=["EFCorePostgresPerspectiveStoreTests.UpsertAsync_WhenRecordDoesNotExist_CreatesNewRecordAsync", "EFCorePostgresPerspectiveStoreTests.UpsertAsync_WhenRecordExists_UpdatesExistingRecordAsync", "EFCorePostgresPerspectiveStoreTests.UpsertAsync_IncrementsVersionNumber_OnEachUpdateAsync", "EFCorePostgresPerspectiveStoreTests.PurgeAsync_WhenRecordDoesNotExist_DoesNotThrowAsync", "EFCorePostgresPerspectiveStoreTests.UpsertAsync_WithMetadata_PersistsEventIdForIdempotencyAsync"]}
namespace Whizbang.Core.Perspectives;

public interface IPerspectiveStore<TModel> where TModel : class {
  // Single-stream perspectives (keyed by stream ID)
  Task<TModel?> GetByStreamIdAsync(Guid streamId, CancellationToken cancellationToken = default);
  Task UpsertAsync(Guid streamId, TModel model, CancellationToken cancellationToken = default);

  // [PhysicalField]/[VectorField] split-column support
  Task UpsertWithPhysicalFieldsAsync(
      Guid streamId, TModel model,
      IDictionary<string, object?> physicalFieldValues,
      PerspectiveScope? scope = null,
      CancellationToken cancellationToken = default);

  // Multi-stream (global) perspectives (keyed by partition key)
  Task<TModel?> GetByPartitionKeyAsync<TPartitionKey>(TPartitionKey partitionKey, CancellationToken cancellationToken = default)
    where TPartitionKey : notnull;
  Task UpsertByPartitionKeyAsync<TPartitionKey>(TPartitionKey partitionKey, TModel model, CancellationToken cancellationToken = default)
    where TPartitionKey : notnull;

  // Commit pending changes (SaveChangesAsync for EF Core; no-op if auto-committed)
  Task FlushAsync(CancellationToken cancellationToken = default);

  // Hard deletes (ModelAction.Purge) - idempotent
  Task PurgeAsync(Guid streamId, CancellationToken cancellationToken = default);
  Task PurgeByPartitionKeyAsync<TPartitionKey>(TPartitionKey partitionKey, CancellationToken cancellationToken = default)
    where TPartitionKey : notnull;

  // Plus default-implemented overloads: scope-aware upserts (PerspectiveScope,
  // forceUpdateScope), metadata-persisting upserts (PerspectiveMetadata - used by
  // generated runners for crash-safe idempotency), and GetMetadataByStreamIdAsync.
}
```

Key behavioral contracts (locked by the built-in stores' tests):

- **Upsert semantics**: create the row when missing, update when present, increment a version for optimistic concurrency
- **Purge is idempotent**: purging a non-existent model does not throw
- **`FlushAsync`** guarantees data is queryable before `PostPerspectiveInline` receptors fire
- **Metadata overloads** record the last-applied `EventId` per row so re-runs after a crash skip already-applied events
- **A write given no physical values writes the runner's row**: `UpsertAsync`, `TryUpsertAsync`,
  `UpsertByPartitionKeyAsync` and the other writes that take no physical values fill the model's promoted
  (`[PhysicalField]`) columns, so a filter on one finds a row a seed, a migration or a test wrote through the store
  ([whizbang#3179](https://github.com/whizbang-lib/whizbang/issues/3179)). A store takes that row from
  `PerspectiveRowForms.RowOf(model)`: the document (a Split model's without its promoted fields) and the physical values,
  from the same generated code the runner uses, or the model and no values when the model has no generated perspective.

---

## MongoDB Implementation

### Pattern 1: MongoDB Perspective Store

```csharp{title="Pattern 1: MongoDB Perspective Store" description="Pattern 1: MongoDB Perspective Store" category="Extensibility" difficulty="INTERMEDIATE" tags=["Extending", "Extensibility", "Pattern", "MongoDB"] unverified="user extension example — MongoDB IPerspectiveStore implementation"}
using MongoDB.Driver;
using Whizbang.Core.Perspectives;

public class MongoPerspectiveStore<TModel> : IPerspectiveStore<TModel>
  where TModel : class {

  private readonly IMongoCollection<TModel> _collection;

  public MongoPerspectiveStore(IMongoDatabase database, string collectionName) {
    _collection = database.GetCollection<TModel>(collectionName);
  }

  public async Task<TModel?> GetByStreamIdAsync(Guid streamId, CancellationToken cancellationToken = default) {
    var filter = Builders<TModel>.Filter.Eq("_id", streamId);
    return await _collection.Find(filter).FirstOrDefaultAsync(cancellationToken);
  }

  public async Task UpsertAsync(Guid streamId, TModel model, CancellationToken cancellationToken = default) {
    var filter = Builders<TModel>.Filter.Eq("_id", streamId);
    await _collection.ReplaceOneAsync(
      filter,
      model,
      new ReplaceOptions { IsUpsert = true },
      cancellationToken
    );
  }

  public Task UpsertWithPhysicalFieldsAsync(
      Guid streamId, TModel model,
      IDictionary<string, object?> physicalFieldValues,
      PerspectiveScope? scope = null,
      CancellationToken cancellationToken = default) =>
    UpsertAsync(streamId, model, cancellationToken);  // documents have no split columns

  public async Task<TModel?> GetByPartitionKeyAsync<TPartitionKey>(
      TPartitionKey partitionKey, CancellationToken cancellationToken = default)
      where TPartitionKey : notnull {
    var filter = Builders<TModel>.Filter.Eq("_id", partitionKey.ToString());
    return await _collection.Find(filter).FirstOrDefaultAsync(cancellationToken);
  }

  public async Task UpsertByPartitionKeyAsync<TPartitionKey>(
      TPartitionKey partitionKey, TModel model, CancellationToken cancellationToken = default)
      where TPartitionKey : notnull {
    var filter = Builders<TModel>.Filter.Eq("_id", partitionKey.ToString());
    await _collection.ReplaceOneAsync(
      filter, model, new ReplaceOptions { IsUpsert = true }, cancellationToken);
  }

  public Task FlushAsync(CancellationToken cancellationToken = default) =>
    Task.CompletedTask;  // MongoDB writes are committed per operation

  public async Task PurgeAsync(Guid streamId, CancellationToken cancellationToken = default) {
    var filter = Builders<TModel>.Filter.Eq("_id", streamId);
    await _collection.DeleteOneAsync(filter, cancellationToken);  // idempotent
  }

  public async Task PurgeByPartitionKeyAsync<TPartitionKey>(
      TPartitionKey partitionKey, CancellationToken cancellationToken = default)
      where TPartitionKey : notnull {
    var filter = Builders<TModel>.Filter.Eq("_id", partitionKey.ToString());
    await _collection.DeleteOneAsync(filter, cancellationToken);
  }
}
```

---

## Elasticsearch Implementation

### Pattern 2: Elasticsearch Perspective Store (Excerpt)

The same member set applies; here are the stream-keyed members with the Elasticsearch client:

```csharp{title="Pattern 2: Elasticsearch Perspective Store" description="Pattern 2: Elasticsearch Perspective Store" category="Extensibility" difficulty="INTERMEDIATE" tags=["Extending", "Extensibility", "Pattern", "Elasticsearch"] unverified="user extension example — Elasticsearch IPerspectiveStore implementation"}
using Elastic.Clients.Elasticsearch;
using Whizbang.Core.Perspectives;

public class ElasticsearchPerspectiveStore<TModel> : IPerspectiveStore<TModel>
  where TModel : class {

  private readonly ElasticsearchClient _client;
  private readonly string _indexName;

  public ElasticsearchPerspectiveStore(ElasticsearchClient client, string indexName) {
    _client = client;
    _indexName = indexName;
  }

  public async Task<TModel?> GetByStreamIdAsync(Guid streamId, CancellationToken cancellationToken = default) {
    var response = await _client.GetAsync<TModel>(
      streamId.ToString(), idx => idx.Index(_indexName), cancellationToken);
    return response.Found ? response.Source : null;
  }

  public async Task UpsertAsync(Guid streamId, TModel model, CancellationToken cancellationToken = default) {
    await _client.IndexAsync(
      model,
      idx => idx.Index(_indexName).Id(streamId.ToString()),
      cancellationToken
    );
  }

  public async Task PurgeAsync(Guid streamId, CancellationToken cancellationToken = default) {
    await _client.DeleteAsync<TModel>(
      streamId.ToString(), idx => idx.Index(_indexName), cancellationToken);
  }

  // ... implement the partition-key members, UpsertWithPhysicalFieldsAsync,
  // FlushAsync, and PurgeByPartitionKeyAsync following the MongoDB pattern.
}
```

---

## Dapper base stores {#dapper-base-stores}

`Whizbang.Data.Dapper.Custom` holds the base classes the Dapper drivers are built on: `DapperEventStoreBase`,
`DapperSequenceProviderBase` and `DapperRequestResponseStoreBase`. A driver for another database derives from them and
supplies its SQL (`GetUpdateSequenceSql`, `GetEventsBetweenSql` and the others); the base classes run it.

:::updated
The base stores run their statements as plain ADO.NET commands, so a custom driver built on them runs under
[native AOT](../../operations/deployment/native-aot.md#dapper) with no change
([whizbang#3150](https://github.com/whizbang-lib/whizbang/issues/3150)). `IDbExecutor` and `DapperDbExecutor` are
removed, with the executor parameter of every base class constructor and the `Executor` property; see the
[upgrade note](../../upgrading/upgrade-guide.md#dapper-executor-removed).
:::

### DbStatement {#dbstatement}

Every base-store statement runs as a `DbStatement`: one plain ADO.NET command, cancellable, with values bound by name and
rows read by column name. It needs no code generated at run time, which is why it runs natively, and it behaves the way
Dapper did:

- **Binding:** `Bind(name, value)` adds a value only when the SQL names it (`@Name`, ignoring case, and `@Id` is not
  named by `@Ids`), with the `DbType` Dapper gave its type, so a null still has a type. Identifiers, 32- and 64-bit
  integers, text and instants have overloads.
- **Reading:** `ExecuteAsync` returns the rows affected, `ScalarAsync` and `ScalarInt64Async` the first column of the
  first row (null for no row or NULL), and `QueryAsync(read, ...)` every row through a `DbStatementRow`, which reads
  a column by name, ignoring case; a missing column or a NULL gives the default you pass.
- **Stored forms:** values are bound by their own `DbType`, so each provider stores them in the form it always did.
  Microsoft.Data.Sqlite writes an identifier and an instant as its own text forms, with no type handler.

`DbStatement.On(connection, sql, transaction)` runs on a command the connection creates;
`DbStatement.On(command, sql, transaction)` runs on a command you made, which the statement then owns and disposes.
Code that ran its own SQL through `IDbExecutor` runs it the same way:

```csharp{title="Run a statement as a DbStatement" description="A plain ADO.NET command, bound by name and read by column name, that runs under native AOT" framework="NET10" category="Extensibility" difficulty="INTERMEDIATE" tags=["Extending", "Extensibility", "Dapper", "DbStatement", "AOT-Compatible"] tests=["DbStatementTests.Bind_EachType_RoundTripsAsync", "DbStatementTests.Bind_AValueTheStatementDoesNotName_IsNotBoundAsync", "DbStatementTests.Row_AColumnTheStatementDoesNotSelect_LeavesTheMemberAsItWasAsync"]}
await using var statement = DbStatement.On(connection, """
  SELECT sequence_key, current_value
  FROM whizbang_sequences
  WHERE sequence_key = @SequenceKey
  """)
  .Bind("SequenceKey", "orders");

var rows = await statement.QueryAsync(
  row => (Key: row.GetString("sequence_key"), Value: row.GetInt64("current_value")),
  cancellationToken);
```

### CreateStatement: the override point {#createstatement}

Each base class has `protected virtual DbStatement CreateStatement(IDbConnection connection, string sql,
IDbTransaction? transaction = null)`, the one place a driver says which command its statements run as. By default it is
`DbStatement.On(connection, sql, transaction)`, the provider's own command, which is right for most drivers. Override it
to run every statement on a command of your own: a wrapper, a command timeout, or an attributed command. The PostgreSQL
driver overrides it with the framework's attributed Npgsql command and overrides nothing else.

To change a single statement instead (a different read, a retry), override that statement's member:
`QueryEventsBetweenAsync`, `QueryLastSequenceAsync`, `ExecuteUpdateSequenceAsync`, `ExecuteInsertSequenceAsync`,
`QueryCurrentSequenceAsync`, `ExecuteResetSequenceAsync`, `ExecuteSaveRequestAsync`, `QueryRequestAsync`,
`ExecuteSaveResponseAsync` and `ExecuteCleanupExpiredAsync`. Either way, the driver stays native as long as the
override does not call Dapper's runtime mapper.

```csharp{title="A custom Dapper driver's sequence provider" description="Supplies its SQL and runs every statement on its own command; runs under native AOT" framework="NET10" category="Extensibility" difficulty="ADVANCED" tags=["Extending", "Extensibility", "Dapper", "CreateStatement", "AOT-Compatible"] tests=["DapperEventStoreBaseTests.GetEventsBetweenAsync_RunsAsTheStatementTheDerivedStoreCreatesAsync", "DbStatementTests.OnACommand_RunsThatCommandAsync"]}
public sealed class MySequenceProvider(IDbConnectionFactory connectionFactory)
    : DapperSequenceProviderBase(connectionFactory) {
  protected override string GetUpdateSequenceSql() => """
    UPDATE whizbang_sequences SET current_value = current_value + 1, last_updated_at = @Now
    WHERE sequence_key = @SequenceKey
    RETURNING current_value
    """;

  protected override string GetInsertOrUpdateSequenceSql() => """
    INSERT INTO whizbang_sequences (sequence_key, current_value, last_updated_at)
    VALUES (@SequenceKey, 0, @Now)
    ON CONFLICT (sequence_key) DO UPDATE
    SET current_value = whizbang_sequences.current_value + 1, last_updated_at = @Now
    RETURNING current_value
    """;

  protected override string GetCurrentSequenceSql() =>
    "SELECT current_value FROM whizbang_sequences WHERE sequence_key = @SequenceKey";

  protected override string GetResetSequenceSql() => """
    INSERT INTO whizbang_sequences (sequence_key, current_value, last_updated_at)
    VALUES (@SequenceKey, @NewValue - 1, @Now)
    ON CONFLICT (sequence_key) DO UPDATE SET current_value = @NewValue - 1, last_updated_at = @Now
    """;

  // Optional: every statement on a command of the driver's own, here with a short timeout.
  protected override DbStatement CreateStatement(
      IDbConnection connection, string sql, IDbTransaction? transaction = null) {
    var command = ((DbConnection)connection).CreateCommand();
    command.CommandTimeout = 5;
    return DbStatement.On(command, sql, transaction);
  }
}
```

The base constructors take no executor: `base(connectionFactory)` for the sequence provider,
`base(connectionFactory, jsonOptions)` for the event store and the request/response store.

---

## Registration

```csharp{title="Custom Store Registration" description="Register the custom store for all models" category="Extensibility" difficulty="BEGINNER" tags=["Extending", "Extensibility", "Registration", "DI"] unverified="user extension example — DI registration of a custom store"}
// Open-generic registration covers every perspective model type
builder.Services.AddSingleton(typeof(IPerspectiveStore<>), typeof(MongoPerspectiveStore<>));
```

---

## Further Reading

**Data Access**:
- [Perspectives Storage](../../data/perspectives-storage.md) - PostgreSQL schema

**Extensibility**:
- [Custom Perspectives](custom-perspectives.md) - Advanced perspective patterns

**Drivers**:
- [Drivers](../../data/drivers.md) - The shipped drivers and the SQLite stores
- [Native AOT](../../operations/deployment/native-aot.md#dapper) - How the Dapper drivers run natively

---

*Version 1.0.0 - Foundation Release | Last Updated: 2026-12-16*

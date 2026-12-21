---
title: Storage Change Events
pageType: reference
verifiedAgainstCommit: b50241bba
verifiedDate: 2026-12-21
version: 1.0.0
category: Fundamentals
order: 2
description: >-
  Whizbang delivers changes to stored objects (a file lands, is overwritten, has its metadata changed, is renamed or
  deleted) as ordinary events, defined once in Whizbang.Core and reported by every storage provider. Each provider's
  source declares what it can report, a watch that asks for more is refused at start, one instance of the fleet reads
  each source, and a change is dispatched once.
tags: 'storage, storage-changes, events, capabilities, watches, change-feed, event-grid, Whizbang:StorageChanges, deduplication, checkpoint'
codeReferences:
  - src/Whizbang.Core/StorageChanges/StorageChangeEvents.cs
  - src/Whizbang.Core/StorageChanges/StorageChangeCapabilities.cs
  - src/Whizbang.Core/StorageChanges/StorageObjectLocation.cs
  - src/Whizbang.Core/StorageChanges/StorageChange.cs
  - src/Whizbang.Core/StorageChanges/IStorageChangeSource.cs
  - src/Whizbang.Core/StorageChanges/StorageChangeOptions.cs
  - src/Whizbang.Core/StorageChanges/IStorageChangeLedger.cs
  - src/Whizbang.Core/StorageChanges/StorageChangeReader.cs
  - src/Whizbang.Core/StorageChanges/StorageChangeWorker.cs
  - src/Whizbang.Core/StorageChanges/StorageChangeServiceCollectionExtensions.cs
  - src/Whizbang.Data.Postgres/StorageChanges/PgStorageChangeLedger.cs
  - src/Whizbang.Testing/StorageChanges/InMemoryStorageChangeSource.cs
  - src/Whizbang.Testing/Contracts/StorageChangeSourceContractTests.cs
testReferences:
  - tests/Whizbang.Core.Tests/StorageChanges/StorageChangeEventsTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/StorageChangeCapabilitiesTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/StorageChangeWatchTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/StorageChangeOptionsTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/StorageChangeReaderTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/StorageChangeRegistrationTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/DispatcherStorageChangePublisherTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/InMemoryStorageChangeLedgerTests.cs
  - tests/Whizbang.Core.Component.Tests/StorageChanges/StorageChangeWorkerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StorageChangeLedgerSqlTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperStorageChangeLedgerTests.cs
  - tests/Whizbang.Testing.Tests/StorageChanges/InMemoryStorageChangeSourceTests.cs
  - tests/Whizbang.Testing.Tests/StorageChanges/InMemoryStorageChangeSourceContractTests.cs
---

# Storage Change Events

An application often needs to react when an object in its storage changes: a file lands in a container, is
overwritten, has its metadata changed, is renamed or is deleted. Whizbang delivers these changes as ordinary events. The
events are defined once, in `Whizbang.Core`, and every storage provider reports them through a **source**. A receptor, a
perspective or a route handles a storage change event like any other event the service publishes.

```mermaid{caption="A provider's source reports changes; the instance that holds the source's lock reads them, skips what it already dispatched, publishes one event per change on the object's stream, and saves its position." tests=["StorageChangeReaderTests.ReadNext_PublishesTheWatchedChangesInOrder_AcknowledgesAndSavesThePositionAsync", "StorageChangeWorkerTests.AnotherInstance_WaitsWhileTheLockIsHeld_AndTakesOverWhenTheReaderStopsAsync"]}
flowchart LR
  P[(Storage account)] --> S["IStorageChangeSource<br/>(change feed, Event Grid, in-memory)"]
  S -->|"read from the saved position"| R["StorageChangeReader<br/>(holds the source's lock)"]
  R -->|"provider id seen?"| L[(Ledger<br/>wh_storage_change_dispatched)]
  R -->|"one event per change"| D["IDispatcher.PublishAsync"]
  D --> E["StorageObjectCreated, ...<br/>on the object's stream"]
  R -->|"save position"| C[(Ledger<br/>wh_storage_change_cursors)]
```

## The events {#the-events}

There is one event per kind of change. Each carries where the change happened, the provider's own identity of the change
and what the provider knows of the object.

| Event | Kind flag | What happened |
|---|---|---|
| `StorageObjectCreated` | `ObjectCreated` | A new object was stored, told apart from an overwrite. |
| `StorageObjectContentUpdated` | `ObjectContentUpdated` | An existing object's content was replaced. |
| `StorageObjectPropertiesChanged` | `ObjectPropertiesChanged` | Its metadata, system properties, tags or access tier changed (`Change` says which). |
| `StorageObjectDeleted` | `ObjectDeleted` | The object was deleted. |
| `StorageObjectRenamed` | `ObjectRenamed` | The object was renamed or moved; `PreviousLocation` names where it was. |
| `StorageContainerCreated` | `ContainerCreated` | A container was created. |
| `StorageContainerDeleted` | `ContainerDeleted` | A container was deleted. |

Every event implements `IStorageChangeEvent`:

| Property | Meaning |
|---|---|
| `Location` | `StorageObjectLocation(Provider, Account, Container, Path)`; a container's own location has an empty `Path`. |
| `Source` | The name of the source that reported it. |
| `OccurredAt` | When it happened, on the provider's clock. |
| `ProviderEventId` | The provider's id of the change: the same change reported twice carries the same id. |
| `Position` | The provider's position among the object's changes, where it gives one (for Azure Blob Storage, the sequencer). |

Where the provider knows them, the object events also carry `ETag`, `VersionId`, `Size` and `ContentType`.

### One stream per object {#one-stream-per-object}

An event's stream is derived from its location (`StorageChangeStreams.For(location)`, a version 5 id of the provider,
account, container and path), so every instance appends one object's changes to the same stream and a perspective folds an
object's history. A container's own events are on the container's stream. A rename is on the stream of the object's new
location, as the providers report it. The events' own message ids are minted time-ordered like any event's.

## Capabilities {#capabilities}

Sources differ in what they can report. Each declares it on `IStorageChangeSource.Capabilities`, a
`[Flags] StorageChangeCapabilities`, following the `TransportCapabilities` convention: check a flag with `HasFlag` before
relying on it.

| Flag | Meaning |
|---|---|
| `ObjectCreated` ... `ContainerDeleted` | The source reports that kind of change. `AllKinds` is every kind. |
| `Ordered` | The changes of one object are reported in the order they happened. |
| `Replayable` | Reading resumes from a saved position, so a restart misses nothing. |
| `Push` | Changes are pushed as they happen (low latency) rather than found by polling. |

A source declares only what is true of it. A watch relies on every flag, so a watch that asks for a capability its source
does not declare is refused at start (see [the refusal](#a-watch-its-source-cannot-serve)).

## Watching for changes {#watching-for-changes}

A watch names which changes the service wants: which source, which containers, an optional path prefix and which kinds.
A change that any watch matches is dispatched once, however many watches match it.

{verified: StorageChangeOptionsTests.Bind_ReadsEveryKey_OverWhatCodeSetAsync, StorageChangeWatchTests.Matches_TakesTheAskedKinds_InTheListedContainers_UnderThePrefixAsync}

```json{
title: "Watch new and deleted invoices in one container"
description: "One watch: the uploads container, objects under invoices/, created and deleted objects only."
category: "Configuration"
difficulty: "BEGINNER"
tags: ["storage-changes", "watches", "configuration"]
tests: ["StorageChangeOptionsTests.Bind_ReadsEveryKey_OverWhatCodeSetAsync"]
}
{
  "Whizbang": {
    "StorageChanges": {
      "Watches": {
        "incoming": {
          "Containers": [ "uploads" ],
          "PathPrefix": "invoices/",
          "Kinds": "ObjectCreated, ObjectDeleted"
        }
      }
    }
  }
}
```

- **Kinds** is a comma-separated list of capability names, in any case. Left out, the watch takes every kind its source
  reports. A watch may also ask for `Ordered`, `Replayable` or `Push`, to require that its source has them.
- **Containers** left out watches every container of the account. **PathPrefix** is compared exactly, case included, and
  does not narrow a container's own changes.
- A rename is taken when either its new or its previous location is watched.
- **Source** names the source by its `Name`. It may be left out when the service has one source.

Watches can also be declared in code; code given to the registration runs after configuration is bound, and wins:

```csharp{
title: "A watch declared in code"
description: "Adds a watch for created objects in code, beside any configured ones."
category: "Configuration"
difficulty: "BEGINNER"
tags: ["storage-changes", "watches"]
testFile: "StorageChangeRegistrationTests.cs"
testMethod: "AWatchDeclaredInCode_IsCheckedAndReadLikeAConfiguredOneAsync"
}
services.AddWhizbangStorageChanges(options =>
  options.Watches["code"] = new StorageChangeWatch { Kinds = StorageChangeCapabilities.ObjectCreated });
```

Handle the events like any other:

```csharp{
title: "A receptor for new objects"
description: "A storage change event is handled like any other event; this sketch shows the shape."
category: "Receptors"
difficulty: "BEGINNER"
tags: ["storage-changes", "receptors"]
}
public sealed class InvoiceArrived : IReceptor<StorageObjectCreated> {
  public ValueTask HandleAsync(StorageObjectCreated created, CancellationToken cancellationToken) {
    // created.Location.Container, created.Location.Path, created.Size, created.ContentType ...
    return ValueTask.CompletedTask;
  }
}
```

## Configuration {#configuration}

`AddWhizbang()` registers storage change events (`AddWhizbangStorageChanges`). With no watch, nothing is read. A storage
provider package registers its sources (see [Azure Blob change events](azure-blob-change-events)).

| Key | Type | Default | Purpose |
|---|---|---|---|
| `Whizbang:StorageChanges:Watches:<name>:Source` | string | the only source | The source's `Name`; required when more than one source is registered. |
| `Whizbang:StorageChanges:Watches:<name>:Containers:<n>` | string | every container | The containers watched. |
| `Whizbang:StorageChanges:Watches:<name>:PathPrefix` | string | every object | Only objects whose path starts with this. |
| `Whizbang:StorageChanges:Watches:<name>:Kinds` | capability names | every kind the source reports | The kinds watched, and any delivery flags required. |
| `Whizbang:StorageChanges:BatchSize` | int | `100` | The most changes one read takes. |
| `Whizbang:StorageChanges:PollInterval` | time span | `00:00:10` | The wait after a read that found nothing, and between asks for a source's lock held by another instance. A push source is read again at once. |
| `Whizbang:StorageChanges:DeduplicationWindow` | time span | `7.00:00:00` | How long a dispatched change's provider id is remembered. |

### A watch its source cannot serve {#a-watch-its-source-cannot-serve}

When the host starts, every watch is checked against its source. A watch that asks for something its source does not
declare stops the start, naming the watch, what is missing, the source, its provider and account, and the fix the source
gives:

```text
Whizbang:StorageChanges:Watches:moves asks for ObjectRenamed, which the storage change source
'azure-blob:acct1:event-grid:blob-events' (provider azure-blob, account acct1) cannot report. Event Grid reports renames
only on an account with the hierarchical namespace: enable it and set Whizbang:Storage:AzureBlob:Changes:HierarchicalNamespace to true.
```

The start is also refused when a watch names no source and none, or several, are registered, or names one that is not
registered, and when a setting is out of range. See the [error reference](../../operations/diagnostics/error-reference#storage-change-watch-refused).

## One reader per source {#one-reader-per-source}

Every instance runs `StorageChangeWorker`, started once the service is running. For each watched source, the instance that
holds the source's session lock (`whizbang.storage-change-reader`, keyed by the source's name; see
[session locks](../locks/session-locks)) reads it, and the others ask again every poll interval. When the reader stops, or
loses its lock, another instance takes over from the saved position.

A read that fails (the provider cannot be reached, a publish fails) is logged and read again after the poll interval from
the saved position.

## Checkpoints and deduplication {#checkpoints-and-deduplication}

The reader keeps a ledger per source: its position, and the provider ids of the changes it dispatched. One read:

1. resumes at the saved position;
2. passes over every change no watch wants;
3. skips a change whose provider id was already dispatched (a redelivery, or a batch read again after a failure);
4. publishes each other change, in the order read, and records its provider id as soon as it is published;
5. acknowledges the batch to the source and saves the position after it.

A publish that fails leaves the batch unacknowledged and the position where it was, so nothing is lost; the changes
published before the failure are recorded, so the retry does not publish them again. The Postgres drivers keep the ledger
in the service's database (`wh_storage_change_cursors` and `wh_storage_change_dispatched`, migration 1600); without a
driver it is kept in process. Provider ids older than the deduplication window are forgotten, at most once an hour.

## How a change becomes an event {#how-a-change-becomes-an-event}

A source reports provider-neutral `StorageChange` values; the reader turns each into the event of its kind
(`StorageChange.ToEvent`) and publishes it through the service's `IDispatcher`, by its concrete type, in a scope of its own
(`DispatcherStorageChangePublisher`).

## Monitoring {#monitoring}

`StorageChangeWorker` raises public events a monitor (or a test) can wait on:

| Event | Raised when |
|---|---|
| `ReadingStarted` | This instance took a source's lock and reads it. |
| `HeldElsewhere` | Another instance holds the source's lock. |
| `Dispatched` | After every read, with a `StorageChangePass`: how many changes were read, dispatched, found already dispatched, and not watched, and the position saved. |
| `ReadFailed` | A read failed; it is read again after the poll interval. |

## Writing a source {#writing-a-source}

A storage provider implements `IStorageChangeSource`:

- `Name`: stable and unique among the service's sources; it keys the saved position and the reader lock.
- `Provider` and `Account`: written into every location it reports.
- `Capabilities`: exactly what is true of the source.
- `DescribeFix(missing)`: how to get capabilities the source lacks, as the start refusal quotes it.
- `ReadAsync(cursor, maxChanges)`: the next changes after the cursor, and the position after them (`null` for a source
  with no position). A `Push` source may wait a little for a change; any other returns at once.
- `AcknowledgeAsync(batch)`: called once every change of the batch was dispatched; a source that is not replayable deletes
  what it delivered.

A provider package registers its source with `AddWhizbangStorageChangeSource`, deciding from its settings when the
container is built (a `StorageChangeSourceSelection` with no source says why).

### The provider contract {#the-provider-contract}

Every source must pass `StorageChangeSourceContractTests` (in `Whizbang.Testing.Contracts`): the provider's test project
inherits it with a source loaded with recorded payloads and the changes it must report from them. It checks that the
source reports exactly those changes in order, in reads no larger than asked; reports only kinds it declares, and that
every declared kind is shown by a recorded change; names its provider, account and a provider id on every change; reads
again from a saved position (replayable) or delivers an acknowledged change once (not replayable); and gives a fix for
every capability it lacks. The in-memory source and both Azure sources pass it.

## Testing with the in-memory source {#testing-with-the-in-memory-source}

`InMemoryStorageChangeSource` (in `Whizbang.Testing`) stands in for a provider in an application's tests: register it as
an `IStorageChangeSource`, record the changes a test needs, and the worker reads and dispatches them as it would a
provider's.

```csharp{
title: "Recording changes for a test"
description: "An in-memory source declares every kind, ordered and replayable, by default; record changes and the reader dispatches them."
category: "Testing"
difficulty: "BEGINNER"
tags: ["storage-changes", "testing"]
testFile: "InMemoryStorageChangeSourceTests.cs"
testMethod: "Record_GivesEachChangeAnIdAPositionAndTheTimeAsync"
}
var source = new InMemoryStorageChangeSource("mem", "acct", timeProvider: time);
services.AddSingleton<IStorageChangeSource>(source);

source.Record(StorageChangeKind.ObjectCreated, "uploads", "a.txt");
source.Record(StorageChangeKind.ObjectRenamed, "uploads", "b.txt", previousPath: "a.txt");
```

Create it with the capabilities a provider has to test a watch against them, without `Replayable` to see a queue's
redelivery, or with `Push` to have a read wait for the next change. `FailNextRead` makes the next read fail, as an
unreachable provider does.

## Related

- [Azure Blob change events](azure-blob-change-events): the change feed and Event Grid sources.
- [Azure Blob Storage](azure-blob): the package and its account.
- [Session locks](../locks/session-locks)
- [Configuration reference](../../operations/configuration/configuration-reference#storage-change-events)
- [Error reference](../../operations/diagnostics/error-reference#storage-change-watch-refused)

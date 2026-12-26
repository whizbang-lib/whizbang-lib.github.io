---
title: Azure Blob Change Events
pageType: reference
verifiedAgainstCommit: c930625b7
verifiedDate: 2026-12-23
version: 1.0.0
category: Fundamentals
order: 3
description: >-
  Whizbang.Storage.AzureBlob reports an account's storage changes from the blob change feed (ordered, durable, replayable)
  or from Event Grid delivered to a Service Bus queue (pushed, low latency). Choose the source with
  Whizbang:Storage:AzureBlob:Changes:Source; each declares what it can report, so the same watch is accepted or refused per
  source.
tags: 'azure-blob, storage-changes, change-feed, event-grid, service-bus, Whizbang:Storage:AzureBlob:Changes, blob-versioning, hierarchical-namespace'
codeReferences:
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobChangeOptions.cs
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobChangeFeedSource.cs
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobChangeFeedMapping.cs
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobEventGridSource.cs
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobEventGridMapping.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobStorageConfiguration.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobStorageServiceCollectionExtensions.cs
testReferences:
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobChangeFeedSourceTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobEventGridSourceTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobChangeSubjectsTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobChangeConfigurationTests.cs
---

# Azure Blob Change Events

`Whizbang.Storage.AzureBlob` reports the changes to an Azure Blob Storage account as
[storage change events](storage-change-events), from one of two sources. Both are configured under
`Whizbang:Storage:AzureBlob:Changes`, on the package's account (or one the section names), and activate with no
registration call.

| | Change feed | Event Grid |
|---|---|---|
| Delivery | Read from the account's change feed | Pushed to a Service Bus queue by an Event Grid subscription |
| Latency | Seconds to minutes | Low (as the change happens) |
| Order | Ordered per blob | Unordered |
| Replay | From a saved position | None: a delivery is completed once dispatched |
| Creates and overwrites | Told apart with blob versioning; otherwise both reported as writes | Cannot be told apart, so both reported as writes |
| Metadata, property, tag and tier changes | Reported | Not published by Event Grid |
| Deletes | Reported | Reported |
| Renames | Not recorded | Reported on an account with the hierarchical namespace |
| Container changes | Not recorded | Not published |
| Declares | `ObjectPropertiesChanged`, `ObjectDeleted`, `Ordered`, `Replayable`, and `ObjectWritten` (or, with `BlobVersioning`, `ObjectCreated` and `ObjectContentUpdated`) | `ObjectWritten`, `ObjectDeleted`, `Push` (plus `ObjectRenamed` with `HierarchicalNamespace`) |

```mermaid{caption="The change feed source reads the account's change feed from its saved position; the Event Grid source receives the subscription's deliveries from a Service Bus queue with the transport's client. Either hands provider-neutral changes to the save step." tests=["AzureBlobChangeFeedSourceTests.WithVersioning_EveryRecordBecomesItsChange_AndSnapshotsArePassedOverAsync", "AzureBlobEventGridSourceTests.Read_ReportsWritesDeletesAndRenames_InBothSchemasAsync"]}
flowchart LR
  A[(Storage account)] -->|"change feed<br/>($blobchangefeed)"| CF["AzureBlobChangeFeedSource<br/>(continuation token)"]
  A -->|"blob events"| EG["Event Grid subscription"]
  EG --> Q[(Service Bus queue)]
  Q -->|"ServiceBusClient<br/>(the transport's)"| EGS["AzureBlobEventGridSource<br/>(peek-lock, complete on ack)"]
  CF --> R["StorageChangeSaveStep"]
  EGS --> R
```

## Choosing a source {#choosing-a-source}

Use the **change feed** when the service needs every change, in order, and must not miss one across a restart: an index of
a container, an audit of an object's history, anything that tells a new object from an overwrite. Use **Event Grid** when
it needs to react quickly to a write or a delete (or, with the hierarchical namespace, a rename) and can do without order or
replay. A service that only needs to know that a file landed or changed watches `ObjectWritten`, which either source serves
(see [watching for writes](storage-change-events#watching-for-writes)).

Each source declares only what is true of it, so the same watch is accepted by one and refused by the other. A watch for
`ObjectCreated` with the Event Grid source stops the start:

```text
Whizbang:StorageChanges:Watches:incoming asks for ObjectCreated, which the storage change source
'azure-blob:acct1:event-grid:blob-events' (provider azure-blob, account acct1) cannot report. Event Grid's BlobCreated cannot
tell a new blob from an overwrite; set Whizbang:Storage:AzureBlob:Changes:Source to ChangeFeed, with blob versioning enabled
on the account and Whizbang:Storage:AzureBlob:Changes:BlobVersioning set to true. Or watch ObjectWritten, which reports every
write without telling them apart.
```

## Configuration {#configuration}

{verified: AzureBlobChangeConfigurationTests.TheChangesSection_BindsEveryKey_OnTheSharedAccountAsync}

```json{
title: "The change feed source, with blob versioning"
description: "Reads the shared account's change feed; with versioning declared, a new blob is told from an overwrite."
category: "Configuration"
difficulty: "BEGINNER"
tags: ["azure-blob", "storage-changes", "change-feed"]
tests: ["AzureBlobChangeConfigurationTests.TheChangesSection_BindsEveryKey_OnTheSharedAccountAsync"]
}
{
  "Whizbang": {
    "Storage": {
      "AzureBlob": {
        "ServiceUri": "https://acct1.blob.core.windows.net",
        "Changes": { "Source": "ChangeFeed", "BlobVersioning": true, "StartFrom": "Now" }
      }
    },
    "StorageChanges": {
      "Watches": { "incoming": { "Containers": [ "uploads" ], "Kinds": "ObjectCreated, ObjectContentUpdated, ObjectDeleted" } }
    }
  }
}
```

| Key | Type | Default | Purpose |
|---|---|---|---|
| `Whizbang:Storage:AzureBlob:Changes:Source` | `ChangeFeed` or `EventGrid` | none | The source. Unset, the account reports no changes. |
| `Whizbang:Storage:AzureBlob:Changes:ServiceUri` | URI | the shared account's | This feature's own account endpoint. |
| `Whizbang:Storage:AzureBlob:Changes:ConnectionString` | string (sensitive) | the shared account's | This feature's own connection string. |
| `Whizbang:Storage:AzureBlob:Changes:BlobVersioning` | bool | `false` | Blob versioning is enabled on the account, so the change feed tells a create from an overwrite; `false` reports both as writes. |
| `Whizbang:Storage:AzureBlob:Changes:HierarchicalNamespace` | bool | `false` | The account has the hierarchical namespace, so Event Grid reports renames. |
| `Whizbang:Storage:AzureBlob:Changes:StartFrom` | `Now` or `Beginning` | `Now` | Where the change feed source starts when no position is saved. |
| `Whizbang:Storage:AzureBlob:Changes:QueueName` | string | none | The Service Bus queue the Event Grid subscription delivers to; required for `EventGrid`. |
| `Whizbang:Storage:AzureBlob:Changes:ReceiveWaitTime` | time span | `00:00:30` | How long one read of the queue waits for a delivery. |

`BlobVersioning` and `HierarchicalNamespace` state facts about the account. Set them only when they are true: a source
declares what they say, and a watch relies on it.

## The change feed source {#the-change-feed-source}

### Setup {#change-feed-setup}

1. Enable the change feed on the storage account (Azure portal: the account's **Data protection** page, **Enable blob
   change feed**; or `az storage account blob-service-properties update --enable-change-feed true`). The change feed is not
   available on an account with the hierarchical namespace.
2. To tell a new blob from an overwrite, enable blob versioning on the same page (or `--enable-versioning true`) and set
   `BlobVersioning` to `true`.
3. Give the service's identity read access to the account's blobs (for example **Storage Blob Data Reader**), and set
   `Source` to `ChangeFeed`.

### What it reports {#change-feed-reports}

| Change feed record | Event |
|---|---|
| `BlobCreated` with no earlier version | `StorageObjectCreated` (with `BlobVersioning`) |
| `BlobCreated` that replaced a version | `StorageObjectContentUpdated` (with `BlobVersioning`) |
| `BlobCreated`, without `BlobVersioning` | `StorageObjectWritten` |
| `BlobPropertiesUpdated` | `StorageObjectPropertiesChanged`: `Metadata` for `SetBlobMetadata`, `Tags` for `SetBlobTags`, otherwise `Properties` |
| `BlobTierChanged` | `StorageObjectPropertiesChanged` with `AccessTier` |
| `BlobDeleted` | `StorageObjectDeleted` |
| `BlobSnapshotCreated`, control and restore point records | Passed over |

Without `BlobVersioning`, the change feed records a create and an overwrite alike, so the source reports a write and declares
neither: calling every one a create would be wrong for each overwrite. Each event carries the record's id, its sequencer as `Position`, the ETag, the version
id, the size and the content type. The position saved after each read is the change feed's continuation token.

## The Event Grid source {#the-event-grid-source}

### Setup {#event-grid-setup}

1. Register the Azure Service Bus transport (`Whizbang.Transports.AzureServiceBus`): the source reads its queue with the
   transport's `ServiceBusClient`.
2. Create a Service Bus queue for the account's blob events, for example `blob-events`.
3. Create an Event Grid subscription on the storage account (its **Events** page, **+ Event Subscription**) with the
   Service Bus queue as its endpoint, the Event Grid or the CloudEvents 1.0 schema, and the event types
   `Microsoft.Storage.BlobCreated` and `Microsoft.Storage.BlobDeleted` (and `Microsoft.Storage.BlobRenamed` on an account with the hierarchical namespace). Other
   types are passed over, so subscribing to them only costs deliveries.
4. Set `Source` to `EventGrid` and `QueueName` to the queue; set `HierarchicalNamespace` to `true` when the account has it.

### What it reports {#event-grid-reports}

| Event Grid event | Event |
|---|---|
| `Microsoft.Storage.BlobCreated` | `StorageObjectWritten`, with the ETag, size and content type: it cannot tell a new blob from an overwrite |
| `Microsoft.Storage.BlobDeleted` | `StorageObjectDeleted` |
| `Microsoft.Storage.BlobRenamed` | `StorageObjectRenamed`, from `sourceUrl` to `destinationUrl` (with `HierarchicalNamespace`) |
| Another account's event, a directory or tier event | Passed over |

A read receives up to the batch size of deliveries, waiting up to `ReceiveWaitTime` for one. Each is held (peek-locked)
until its changes are saved and then completed; one that is not (the service stops, a publish fails) is
delivered again by Service Bus once its lock expires, and what was already dispatched is skipped. A
delivery that is not a storage event is dead-lettered with the reason `NotAStorageEvent` (see the
[error reference](../../operations/diagnostics/error-reference#storage-change-delivery-dead-lettered)).

## The events each source reports {#the-events-each-source-reports}

Both sources read the blob from the event's subject (`/blobServices/default/containers/{container}/blobs/{path}`), and a
rename from its URLs, decoded. The location's provider is `azure-blob` and its account the storage account's name. A
source's name, which keys its saved position and its reader lock, is `azure-blob:{account}:change-feed` or
`azure-blob:{account}:event-grid:{queue}`.

## Dependency notes {#dependency-notes}

The change feed source uses `Azure.Storage.Blobs.ChangeFeed`, MIT licensed and published by Microsoft only as a preview;
the package holds it at the newest preview that depends on a stable `Azure.Storage.Blobs`. It reads the change feed's Avro
files with its own reader (no reflection-based serializer) and is not marked trimmable. The Event Grid source parses
deliveries with `System.Text.Json`'s `JsonDocument`, with no serializer.

## Related

- [Storage change events](storage-change-events)
- [Azure Blob Storage](azure-blob)
- [Azure Service Bus transport](../../messaging/transports/azure-service-bus)
- [Configuration reference](../../operations/configuration/configuration-reference#storage-change-events)

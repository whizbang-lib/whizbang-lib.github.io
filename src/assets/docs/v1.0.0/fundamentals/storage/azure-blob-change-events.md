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
  or from Event Grid, delivered to a Service Bus queue or posted straight to the service (pushed, low latency). Choose the source with
  Whizbang:Storage:AzureBlob:Changes:Source; each declares what it can report, so the same watch is accepted or refused per
  source.
tags: 'azure-blob, storage-changes, change-feed, event-grid, service-bus, webhook, entra-id, shared-secret, Whizbang:Storage:AzureBlob:Changes, blob-versioning, hierarchical-namespace'
codeReferences:
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobChangeOptions.cs
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobChangeFeedSource.cs
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobChangeFeedMapping.cs
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobEventGridSource.cs
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobEventGridMapping.cs
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobEventGridCapabilities.cs
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobEventGridWebhookSource.cs
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobWebhookAuthentication.cs
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobWebhookEndpointCheck.cs
  - src/Whizbang.Storage.AzureBlob/Changes/AzureBlobWebhookOptions.cs
  - src/Whizbang.Hosting.AspNet/StorageChangeEndpoints.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobStorageConfiguration.cs
  - src/Whizbang.Storage.AzureBlob/AzureBlobStorageServiceCollectionExtensions.cs
testReferences:
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobChangeFeedSourceTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobEventGridSourceTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobEventGridWebhookSourceTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobWebhookAuthenticationTests.cs
  - tests/Whizbang.Storage.AzureBlob.Component.Tests/AzureBlobWebhookConfigurationTests.cs
  - tests/Whizbang.Hosting.AspNet.Component.Tests/StorageChangeEndpointsTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobChangeSubjectsTests.cs
  - tests/Whizbang.Storage.AzureBlob.Tests/AzureBlobChangeConfigurationTests.cs
---

# Azure Blob Change Events

`Whizbang.Storage.AzureBlob` reports the changes to an Azure Blob Storage account as
[storage change events](storage-change-events), from one of three sources. All are configured under
`Whizbang:Storage:AzureBlob:Changes`, on the package's account (or one the section names), and activate with no
registration call.

| | Change feed | Event Grid |
|---|---|---|
| Delivery | Read from the account's change feed | Pushed to a Service Bus queue by an Event Grid subscription |
| Latency | Once the change's hour is over and published, which [can be more than an hour](#change-feed-latency) | Low (as the change happens) |
| Order | Ordered per blob | Unordered |
| Replay | From a saved position | None: a delivery is completed once dispatched |
| Creates and overwrites | Told apart with blob versioning; otherwise both reported as writes | Cannot be told apart, so both reported as writes |
| Metadata, property, tag and tier changes | Reported | Not published by Event Grid |
| Deletes | Reported | Reported |
| Renames | Not recorded | Reported on an account with the hierarchical namespace |
| Container changes | Not recorded | Not published |
| Read by | [A schedule](storage-change-events#how-a-polled-source-is-read), on one instance at a time | [Every instance](storage-change-events#a-source-that-pushes), each its share |
| Declares | `ObjectPropertiesChanged`, `ObjectDeleted`, `Ordered`, `Replayable`, and `ObjectWritten` (or, with `BlobVersioning`, `ObjectCreated` and `ObjectContentUpdated`) | `ObjectWritten`, `ObjectDeleted`, `Push` (plus `ObjectRenamed` with `HierarchicalNamespace`) |

The **webhook** source is Event Grid posting straight to the service, with no queue between. It reports exactly what the
Event Grid column says, any instance answers a delivery, and nothing reads it
(see [the webhook source](#the-webhook-source)).

```mermaid{caption="The change feed source reads the account's change feed from its saved position; the Event Grid source receives the subscription's deliveries from a Service Bus queue with the transport's client; the webhook source receives them as requests. Each hands provider-neutral changes to the save step." tests=["AzureBlobChangeFeedSourceTests.WithVersioning_EveryRecordBecomesItsChange_AndSnapshotsArePassedOverAsync", "AzureBlobEventGridSourceTests.Read_ReportsWritesDeletesAndRenames_InBothSchemasAsync"]}
flowchart LR
  A[(Storage account)] -->|"change feed<br/>($blobchangefeed)"| CF["AzureBlobChangeFeedSource<br/>(continuation token)"]
  A -->|"blob events"| EG["Event Grid subscription"]
  EG --> Q[(Service Bus queue)]
  Q -->|"ServiceBusClient<br/>(the transport's)"| EGS["AzureBlobEventGridSource<br/>(peek-lock, complete on ack)"]
  EG -->|"POST"| W["AzureBlobEventGridWebhookSource<br/>(200 once saved)"]
  CF --> R["StorageChangeSaveStep"]
  W --> R
  EGS --> R
```

## Choosing a source {#choosing-a-source}

Use the **change feed** when the service needs every change, in order, and must not miss one across a restart: an index of
a container, an audit of an object's history, anything that tells a new object from an overwrite. It reports a change
[only after its hour is over](#change-feed-latency). Use **Event Grid** when
it needs to react quickly to a write or a delete (or, with the hierarchical namespace, a rename) and can do without order or
replay. Deliver to a **queue** when the service already has Service Bus or may be away for longer than Event Grid keeps
trying (a day at most); use the **webhook** when the service has an HTTPS address Event Grid can reach and should need no
queue. A service that only needs to know that a file landed or changed watches `ObjectWritten`, which every source serves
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
        "Changes": { "BlobVersioning": true }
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
| `Whizbang:Storage:AzureBlob:Changes:Source` | `ChangeFeed`, `EventGrid`, `EventGridWebhook` or `None` | `ChangeFeed` | The source, read only once a [watch](storage-change-events#watching-for-changes) is configured. `None` reports no changes, for a service that watches another source. |
| `Whizbang:Storage:AzureBlob:Changes:ServiceUri` | URI | the shared account's | This feature's own account endpoint. |
| `Whizbang:Storage:AzureBlob:Changes:ConnectionString` | string (sensitive) | the shared account's | This feature's own connection string. |
| `Whizbang:Storage:AzureBlob:Changes:BlobVersioning` | bool | `false` | Blob versioning is enabled on the account, so the change feed tells a create from an overwrite; `false` reports both as writes. |
| `Whizbang:Storage:AzureBlob:Changes:HierarchicalNamespace` | bool | `false` | The account has the hierarchical namespace, so Event Grid reports renames. |
| `Whizbang:Storage:AzureBlob:Changes:StartFrom` | `Now` or `Beginning` | `Now` | [Where the change feed source starts](#change-feed-start) when no position is saved. |
| `Whizbang:Storage:AzureBlob:Changes:QueueName` | string | none | The Service Bus queue the Event Grid subscription delivers to; required for `EventGrid`. |
| `Whizbang:Storage:AzureBlob:Changes:ReceiveWaitTime` | time span | `00:00:30` | How long one read of the queue waits for a delivery. |
| `Whizbang:Storage:AzureBlob:Changes:Webhook:TenantId` | GUID | none | The Microsoft Entra tenant that issues Event Grid's token. |
| `Whizbang:Storage:AzureBlob:Changes:Webhook:Audience` | string | none | The audience of that token: the application id or id URI the event subscription names. |
| `Whizbang:Storage:AzureBlob:Changes:Webhook:AllowedApplicationId` | string | none | The only application whose token is accepted: the tenant's `Microsoft.EventGrid` application. |
| `Whizbang:Storage:AzureBlob:Changes:Webhook:Authority` | https URI | `https://login.microsoftonline.com` | Microsoft Entra's address, for another Azure cloud. |
| `Whizbang:Storage:AzureBlob:Changes:Webhook:SharedSecret` | string (sensitive) | none | Accept this secret instead of a token; at least 32 characters. |
| `Whizbang:Storage:AzureBlob:Changes:Webhook:PreviousSharedSecret` | string (sensitive) | none | The secret before it, accepted too while it is being changed. |

`BlobVersioning` and `HierarchicalNamespace` state facts about the account. Set them only when they are true: a source
declares what they say, and a watch relies on it.

## The change feed source {#the-change-feed-source}

### Setup {#change-feed-setup}

1. Enable the change feed on the storage account (Azure portal: the account's **Data protection** page, **Enable blob
   change feed**; or `az storage account blob-service-properties update --enable-change-feed true`). The change feed is not
   available on an account with the hierarchical namespace.
2. To tell a new blob from an overwrite, enable blob versioning on the same page (or `--enable-versioning true`) and set
   `BlobVersioning` to `true`.
3. Give the service's identity read access to the account's blobs (for example **Storage Blob Data Reader**), and configure a
   watch. `ChangeFeed` is the default `Source`, so nothing else has to be set.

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
id, the size and the content type. The position saved is the change feed's
continuation token, or the time of the first read until the change feed gives one.

### When a change arrives {#change-feed-latency}

{verified: AzureBlobChangeFeedStartTests.AChange_InAnHourTheFeedPublishesLater_IsDeliveredAsync, AzureBlobChangeFeedStartTests.AChange_AfterQuietHoursTheFeedHasNoSegmentFor_IsDeliveredAsync}

Azure keeps the change feed in [hourly segments](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blob-change-feed),
and a segment is read only once Azure has completed it. A change is therefore reported after its hour is over and published,
up to one `PollInterval` later. That can be more than an hour after the change was made, and a shorter `PollInterval` does
not make it earlier. When a service has to react sooner, use [Event Grid](#the-event-grid-source).

### Where it starts {#change-feed-start}

{verified: AzureBlobChangeFeedStartTests.AChange_JustAfterTheStart_IsDelivered_ThoughItsSegmentBeganBeforeAsync, AzureBlobChangeFeedStartTests.TwoInstances_StartingAtOnce_StartFromOneTime_AndDeliverTheChangeOnceAsync, AzureBlobChangeFeedStartTests.AFeedThatCannotBeReadYet_KeepsTheStart_SoAChangeMadeMeanwhileIsDeliveredAsync, AzureBlobChangeFeedSdkTests.ASavedContinuationToken_IsTakenByTheSdkAsync}

With `StartFrom` set to `Now`, the first read saves the time as the source's position, and every change made after it is
dispatched, however long Azure takes to publish the first one. A segment's time is accurate only to within 15 minutes, so the
feed is read from 75 minutes before the start, rounded down to the hour. **Changes made up to about two and a quarter hours
before the first start may be dispatched too.** `Beginning` starts at the oldest change the account still keeps.

The position is kept once it is saved: changing `StartFrom` afterwards changes nothing.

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

## The webhook source {#the-webhook-source}

{verified: AzureBlobEventGridWebhookSourceTests.ADelivery_IsAnswered200_OnceItsChangesAreSaved_InBothSchemasAsync, AzureBlobWebhookConfigurationTests.AServiceWithNoEndpoint_DoesNotStart_AndOneWithItDoesAsync, StorageChangeEndpointsTests.TheEndpoint_CarriesTheRequestToTheSource_AndItsAnswerBackAsync, StorageChangeWorkerTests.APolledSource_ASourceItsProviderCalls_AndOneNoWatchWants_AreNotReceivedFromAsync}

```csharp{title="Map the webhook's endpoint" description="The endpoint Event Grid posts to; the source checks each caller itself." category="Configuration" difficulty="BEGINNER" tags=["azure-blob", "event-grid", "webhook"] tests=["StorageChangeEndpointsTests.TheEndpoint_CarriesTheRequestToTheSource_AndItsAnswerBackAsync"]}
app.MapWhizbangStorageChanges();   // /whizbang/storage-changes, or a route of your own
```

### Setup {#webhook-setup}

1. Reference `Whizbang.Hosting.AspNet` and map the endpoint as above. Event Grid posts to HTTPS addresses only. A service
   with `Source` set to `EventGridWebhook` and no endpoint mapped does not start. It is checked once the host's other
   services have started, because a host may map its endpoints that late.
2. Set `Source` to `EventGridWebhook`, say [who may post](#who-may-post), and set `HierarchicalNamespace` when the account
   has it. Deploy: Event Grid calls the endpoint as the subscription is created.
3. Create the Event Grid subscription on the storage account with a **Web Hook** endpoint, in the Event Grid or the
   CloudEvents 1.0 schema, and the event types the [Event Grid source](#event-grid-setup) names.
4. Give the subscription a [dead-letter location](https://learn.microsoft.com/en-us/azure/event-grid/manage-event-delivery):
   without one, an event Event Grid gives up on is dropped.

If the host's fallback authorization policy refuses callers it does not know, add `.AllowAnonymous()` to the mapped
endpoint: the source checks the caller, and the policy would refuse Event Grid before it does.

### Who may post {#who-may-post}

{verified: AzureBlobWebhookAuthenticationTests.EventGridsToken_IsAccepted_InEitherVersion_AndTheKeysAreReadOnceAsync, AzureBlobWebhookAuthenticationTests.ATokenWithAClaimThatIsNotEventGrids_IsRefusedAsync, AzureBlobWebhookAuthenticationTests.TheSharedSecret_IsAccepted_AsIsTheOneBeforeItAsync, AzureBlobWebhookConfigurationTests.ASourceNobodyCouldBeCheckedFor_IsRefusedAtStart_WithoutShowingTheSecretAsync, AzureBlobEventGridWebhookSourceTests.ACallerThatProvesNothing_IsAnswered401_BeforeTheBodyIsRead_AndLearnsNothingAsync}

The endpoint is public, so the source accepts only a caller that proves it is Event Grid, in one of two ways. With neither
configured, or both, the service does not start.

**A Microsoft Entra token**, the way to prefer: nothing secret is kept anywhere. Set up
[Microsoft Entra delivery](https://learn.microsoft.com/en-us/azure/event-grid/secure-webhook-delivery) and set `TenantId`,
`Audience` (as the token carries it, which is what the subscription names) and `AllowedApplicationId`, the application id of
the tenant's **Microsoft.EventGrid** service principal
([how to find it](https://learn.microsoft.com/en-us/azure/event-grid/scripts/powershell-webhook-secure-delivery-microsoft-entra-app);
it differs between Azure clouds). The token must be signed by a key the tenant publishes, issued by the tenant, for the
audience, to that application, and in its lifetime, give or take five minutes for the clocks. The keys are read when first
needed, once a day, and when a token names a new one.

**A shared secret**, when Microsoft Entra delivery is not possible: set `SharedSecret`, and give the subscription a
[delivery property](https://learn.microsoft.com/en-us/azure/event-grid/delivery-properties) named `Authorization`, marked
secret, with the value `Bearer` and the secret. A header rather than a query parameter, because addresses are written to
access logs. The secret is compared in constant time and never logged. To change it, move the old one to
`PreviousSharedSecret`, update the subscription, then remove it.

A caller that proves nothing is answered 401 with no body, before its request's body is read. Why is in the service's log.

**The one request that needs no proof** is the CloudEvents schema's handshake, an `OPTIONS` request. The
[protocol](https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-cloud-events-schema) does not
authenticate it, so the source cannot require it. Its answer only agrees to be posted to, is the same for every caller, and
lets nobody in: each delivery after it is checked. The Event Grid schema's
[handshake](https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-event-grid-events-schema) is an
ordinary `POST` and is checked like a delivery.

### What Event Grid is answered {#webhook-answers}

{verified: AzureBlobEventGridWebhookSourceTests.WhatWasNotSaved_IsAnswered503_SoEventGridDeliversItAgainAsync, AzureBlobEventGridWebhookSourceTests.ABodyThatIsNotAnEvent_IsAnswered400_WhichEventGridDoesNotDeliverAgainAsync, AzureBlobEventGridWebhookSourceTests.ABodyPastTheBound_IsAnswered413_AndNotReadToItsEndAsync, AzureBlobEventGridWebhookSourceTests.TheEventGridSchemasHandshake_IsAnsweredWithItsCodeAsync, AzureBlobEventGridWebhookSourceTests.TheCloudEventsHandshake_IsAnsweredWithTheOriginItNames_AndNoProofAskedAsync}

The status decides whether Event Grid
[delivers again](https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry): it retries every error but 400, 401,
403 and 413, for up to a day.

| Status | When | Then Event Grid |
|---|---|---|
| 200 | The delivery's events are saved, by this request or an earlier one; or the handshake is answered | Is done |
| 503 | They were not saved: the database is away, the caller's token could not be checked because the tenant's keys could not be read, or the [availability gate](../../resilience/database-availability-middleware) holds the service | Delivers again, after 30 seconds or more |
| 400 | The body is not a storage event delivery | Dead-letters or drops it |
| 413 | The body has more than 2 MB (Event Grid keeps a batch under 1 MB, and a storage event is a few kilobytes) | Dead-letters or drops it |
| 401 | The caller did not prove it is Event Grid | Dead-letters or drops it |

Because a refused event is not delivered again, a wrong `Audience` or secret loses events until it is corrected; the
dead-letter location keeps them. For the same reason, a token that cannot be checked is answered 503, not 401.

The service's own receptors of the events run [from its inbox](storage-change-events#handlers-run-from-the-inbox), after the
answer, so a slow one does not use up the 30 seconds Event Grid waits.

### Where the parts are {#webhook-parts}

The protocol (who may post, the handshakes, the statuses) is in `Whizbang.Storage.AzureBlob` and uses no web framework, so a
service that reads the change feed takes no dependency on ASP.NET Core. `Whizbang.Hosting.AspNet` holds only the endpoint,
which passes a request to whichever provider's source is configured and knows none of them. `Whizbang.Core` holds the
contract between them ([a source the provider calls](storage-change-events#a-source-the-provider-calls)).

## The events each source reports {#the-events-each-source-reports}

Every source reads the blob from the event's subject (`/blobServices/default/containers/{container}/blobs/{path}`), and a
rename from its URLs, decoded. The location's provider is `azure-blob` and its account the storage account's name. A
source's name, which keys its saved position, its dispatched ids and the change feed's schedule, is `azure-blob:{account}:change-feed`,
`azure-blob:{account}:event-grid:{queue}` or `azure-blob:{account}:event-grid-webhook`. A change delivered both to the queue
and to the webhook, while a service moves from one to the other, is therefore dispatched once by each.

## Dependency notes {#dependency-notes}

The change feed source uses `Azure.Storage.Blobs.ChangeFeed`, MIT licensed and published by Microsoft only as a preview;
the package holds it at the newest preview that depends on a stable `Azure.Storage.Blobs`. It reads the change feed's Avro
files with its own reader (no reflection-based serializer) and is not marked trimmable. The Event Grid source parses
deliveries with `System.Text.Json`'s `JsonDocument`, with no serializer. The webhook source adds no package: it checks a token
with .NET's own cryptography.

## Related

- [Storage change events](storage-change-events)
- [Azure Blob Storage](azure-blob)
- [Azure Service Bus transport](../../messaging/transports/azure-service-bus)
- [Configuration reference](../../operations/configuration/configuration-reference#storage-change-events)

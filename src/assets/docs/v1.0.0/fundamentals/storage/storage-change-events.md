---
title: Storage Change Events
pageType: reference
verifiedAgainstCommit: c930625b7
verifiedDate: 2026-12-23
version: 1.0.0
category: Fundamentals
order: 2
description: >-
  Whizbang delivers changes to stored objects (a file lands, is overwritten, has its metadata changed, is renamed or
  deleted) as ordinary events, defined once in Whizbang.Core and reported by every storage provider. Each provider's
  source declares what it can report, a watch that asks for more is refused at start, and a change is dispatched once:
  its event, its provider id and the source's position are saved in one transaction.
tags: 'storage, storage-changes, events, capabilities, watches, exactly-once, StorageObjectWritten, change-feed, event-grid, Whizbang:StorageChanges, deduplication, checkpoint'
codeReferences:
  - src/Whizbang.Core/StorageChanges/StorageChangeEvents.cs
  - src/Whizbang.Core/StorageChanges/StorageChangeCapabilities.cs
  - src/Whizbang.Core/StorageChanges/StorageObjectLocation.cs
  - src/Whizbang.Core/StorageChanges/StorageChange.cs
  - src/Whizbang.Core/StorageChanges/IStorageChangeSource.cs
  - src/Whizbang.Core/StorageChanges/StorageChangeOptions.cs
  - src/Whizbang.Core/StorageChanges/IStorageChangeLedger.cs
  - src/Whizbang.Core/StorageChanges/StorageChangeSaveStep.cs
  - src/Whizbang.Core/StorageChanges/StorageChangeOutbox.cs
  - src/Whizbang.Core/StorageChanges/StorageChangeReader.cs
  - src/Whizbang.Core/StorageChanges/StorageChangeWorker.cs
  - src/Whizbang.Core/StorageChanges/StorageChangeWebhooks.cs
  - src/Whizbang.Core/StorageChanges/StorageChangeServiceCollectionExtensions.cs
  - src/Whizbang.Data.Postgres/StorageChanges/PgStorageChangeLedger.cs
  - src/Whizbang.Testing/StorageChanges/InMemoryStorageChangeSource.cs
  - src/Whizbang.Testing/Contracts/StorageChangeSourceContractTests.cs
testReferences:
  - tests/Whizbang.Core.Tests/StorageChanges/StorageChangeWebhooksTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/StorageChangeEventsTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/StorageChangeCapabilitiesTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/StorageChangeWatchTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/StorageChangeOptionsTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/StorageChangeReaderTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/StorageChangeSaveStepTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/StorageChangeRegistrationTests.cs
  - tests/Whizbang.Core.Tests/StorageChanges/DispatcherStorageChangePublisherTests.cs
  - tests/Whizbang.Core.Component.Tests/StorageChanges/InMemoryStorageChangeLedgerTests.cs
  - tests/Whizbang.Core.Component.Tests/StorageChanges/StorageChangeWorkerTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StorageChangeLedgerSqlTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StorageChanges/StorageChangeSaveTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/StorageChanges/StorageChangeHandlingTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperStorageChangeLedgerTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperStorageChangeSaveTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperStorageChangeHandlingTests.cs
  - tests/Whizbang.Testing.Tests/StorageChanges/InMemoryStorageChangeSourceTests.cs
  - tests/Whizbang.Testing.Tests/StorageChanges/InMemoryStorageChangeSourceContractTests.cs
---

# Storage Change Events

An application often needs to react when an object in its storage changes: a file lands in a container, is
overwritten, has its metadata changed, is renamed or is deleted. Whizbang delivers these changes as ordinary events. The
events are defined once, in `Whizbang.Core`, and every storage provider reports them through a **source**. A receptor, a
perspective or a route handles a storage change event like any other event the service publishes.

```mermaid{caption="A provider's source reports changes; the save step publishes one event per change with its outbox writes held, then saves the events, the provider ids and the source's position in one transaction, and only then acknowledges the batch." tests=["StorageChangeSaveStepTests.Save_StoresWhatWasHeld_OnlyOnceTheWholeBatchIsPublishedAsync", "StorageChangeSaveTests.ACrash_WhileATableIsWritten_LosesNothing_AndDispatchesOnceAsync"]}
flowchart LR
  P[(Storage account)] --> S["IStorageChangeSource<br/>(change feed, Event Grid, in-memory)"]
  S -->|"a batch, and the position it was read from"| V["StorageChangeSaveStep"]
  V -->|"1. publish, writes held"| D["IDispatcher.PublishAsync"]
  D -->|"outbox messages"| V
  V -->|"2. one transaction"| T
  O2 -->|"4. after the save"| H["the service's own receptors"]
  subgraph T["wh_save_storage_changes"]
    direction TB
    C[("position<br/>wh_storage_change_cursors")]
    L[("provider ids<br/>wh_storage_change_dispatched")]
    O[("events<br/>outbox and event store")]
    O2[("events the service handles<br/>its inbox")]
  end
  V -->|"3. acknowledge"| S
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
| `StorageObjectWritten` | `ObjectWritten` | An object's content was written, as a new object or over an existing one: what a source that cannot tell them apart reports, and what a [watch for writes](#watching-for-writes) may ask for. |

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
| `ObjectCreated` ... `ContainerDeleted` | The source reports that kind of change. `AllKinds` is every kind, `ObjectWritten` included. |
| `ObjectWritten` | The source reports a write it cannot classify. A source that tells a new object from an overwrite does not declare it, and still serves a watch that asks for it. |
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
- **Writes** says how a write arrives: see [watching for writes](#watching-for-writes).

Watches can also be declared in code; code given to the registration runs after configuration is bound, and wins:

```csharp{
title: "A watch declared in code"
description: "Adds a watch for created objects in code, beside any configured ones."
category: "Configuration"
difficulty: "BEGINNER"
tags: ["storage-changes", "watches"]
tests: ["StorageChangeRegistrationTests.AWatchDeclaredInCode_IsCheckedAndReadLikeAConfiguredOneAsync"]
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

### Watching for writes {#watching-for-writes}

{verified: StorageChangeReaderTests.AWatchForWrites_DispatchesOneEventPerWrite_AsItAsksForItAsync, StorageChangeOptionsTests.Refusal_AcceptsAWatchForWrites_OnASourceThatClassifiesThem_AndOnOneThatCannotAsync, StorageChangeOptionsTests.Refusal_TwoWatchesThatWantOneWriteAsDifferentEvents_NamesBothAsync}

Some sources know that an object was written and not whether it was new: Event Grid always, and the Azure change feed
without blob versioning. They report the write as `StorageObjectWritten` rather than guess. A watch that asks for
`ObjectWritten` is therefore served by every source that reports writes at all:

| The source | A watch for `ObjectWritten` receives | A watch for `ObjectCreated` or `ObjectContentUpdated` |
|---|---|---|
| Cannot tell a new object from an overwrite | `StorageObjectWritten` | Refused at start; the fix it names includes watching `ObjectWritten` |
| Tells them apart | `StorageObjectCreated` or `StorageObjectContentUpdated`; `StorageObjectWritten` for both with `Writes` set to `Written` | The event of its kind |

`Writes` is set per watch: `Specific`, the default, or `Written`. The default is the specific event because it says
more; `Written` is for a service that wants one event whichever source it runs on.
A watch that sets `Written` and lists kinds without `ObjectWritten` is refused, since it asks for no such event.

**A write is one event.** However many watches match a write, it is dispatched once, so two watches that can match the same
write must want the same event. The start is refused, naming both, when two watches of one source:

- both take one of the kinds the source tells apart (`ObjectCreated` or `ObjectContentUpdated`, or `ObjectWritten`, which takes
  both);
- have different `Writes` settings; and
- can match the same object: they share a container (or one lists none), and one's path prefix starts with the other's (or
  one has none).

Watches that never match the same object may differ, and each write arrives as the watch that matches it says. The rule is
decided from the configuration at start rather than by precedence at run time, because a precedence would silently give one
of the two watches an event its handlers do not have.

## Configuration {#configuration}

`AddWhizbang()` registers storage change events (`AddWhizbangStorageChanges`). With no watch, nothing is read. A storage
provider package registers its sources (see [Azure Blob change events](azure-blob-change-events)).

| Key | Type | Default | Purpose |
|---|---|---|---|
| `Whizbang:StorageChanges:Watches:<name>:Source` | string | the only source | The source's `Name`; required when more than one source is registered. |
| `Whizbang:StorageChanges:Watches:<name>:Containers:<n>` | string | every container | The containers watched. |
| `Whizbang:StorageChanges:Watches:<name>:PathPrefix` | string | every object | Only objects whose path starts with this. |
| `Whizbang:StorageChanges:Watches:<name>:Kinds` | capability names | every kind the source reports | The kinds watched, and any delivery flags required. |
| `Whizbang:StorageChanges:Watches:<name>:Writes` | `Specific` or `Written` | `Specific` | How a write arrives when the source tells a new object from an overwrite ([watching for writes](#watching-for-writes)). |
| `Whizbang:StorageChanges:BatchSize` | int | `100` | The most changes one read takes. |
| `Whizbang:StorageChanges:MaxBatchesPerPoll` | int | `50` | The most batches one poll of a [polled source](#how-a-polled-source-is-read) reads before it leaves the rest to the next. Messages its instance took from the outbox together with the tick are published after the poll, so keep it to what is read in seconds. |
| `Whizbang:StorageChanges:PollRunRetention` | time span | `60.00:00:00` | How long the runs of a polled source's schedule are kept in the run history. |
| `Whizbang:StorageChanges:ReceiveRetryDelay` | time span | `00:00:10` | The wait after a failed receive from a [source that pushes](#a-source-that-pushes). |
| `Whizbang:StorageChanges:PollInterval` | time span | `00:01:00` | How often a [polled source](#how-a-polled-source-is-read) is read: the interval of its schedule. A source that pushes is not polled. |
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
registered; when two watches want the same write as different events ([watching for writes](#watching-for-writes)); and when a
setting is out of range. A watch of a polled source is refused too when the service has
[nothing to run its schedule](#how-a-polled-source-is-read). See the [error reference](../../operations/diagnostics/error-reference#storage-change-watch-refused).

## How a source is read {#how-a-source-is-read}

How a source is read follows from what it declares. No instance is chosen as its reader, and no lock is held.

| The source | Read by | Where |
|---|---|---|
| Is polled: it does not declare `Push` (a change feed) | A schedule, on one instance at a time | [How a polled source is read](#how-a-polled-source-is-read) |
| Pushes: it declares `Push` (a queue) | Every instance at once, each taking its share | [A source that pushes](#a-source-that-pushes) |
| Is called by its provider (a webhook) | Nothing: any instance answers a request | [A source the provider calls](#a-source-the-provider-calls) |

Two instances that hold the same change, or read from the same position, are resolved by [the save](#one-save), so a change
is dispatched once whichever way it came.

### How a polled source is read {#how-a-polled-source-is-read}

{verified: StorageChangePollSchedulerTests.Start_RegistersOneScheduleForEachPolledSource_ThatSkipsWhileATickIsPending_AndKeepsItsRunsAsync, StorageChangePollScheduleTests.AScheduledTick_ReadsTheSource_AndItsChangesAreHandledAsync, StorageChangePollerTests.APoll_ReadsUntilNothingIsLeft_EachBatchFromWhereTheLastEndedAsync, StorageChangePollerTests.APoll_StopsAtItsLimit_AndTheNextOneGoesOnFromThereAsync, StorageChangePollDueReceptorTests.ATick_WhoseReadFails_IsHandled_SoTheNextOneReadsInsteadOfARetryAsync, StorageChangeRegistrationTests.AWatchOfAPolledSource_IsRefused_WithoutTheTemporalEngineOrATransport_SayingWhichAsync}

Each polled source has one schedule of the [temporal engine](../temporal/temporal-engine), with the key
`wh-storage-change-poll:` and the source's name. It fires a `StorageChangePollDue` every `PollInterval`, one instance takes
the tick, and that instance reads the source from its saved position. Every instance registers the schedule at start, which
changes nothing when it is there already. Each source's ticks are on a stream of their own, so a slow source holds back no
other.

- **A poll reads until nothing is left**, one batch of `BatchSize` after another, each saved before the next is read. It
  stops after `MaxBatchesPerPoll` batches, and the next tick goes on from there.
- **Ticks do not queue up.** While one is pending the schedule skips the next: the poll that follows reads what they would
  have.
- **A read that fails** (the provider cannot be reached, a publish fails) is logged, and the next tick reads again from the
  saved position. The tick itself counts as handled, so it is neither retried nor dead-lettered.
- **The schedule's runs** are kept for `PollRunRetention`, so the history shows when each source was due.

**What it needs.** The start is refused when a watch names a polled source and the service has no Postgres driver with the
temporal engine, or no transport: a tick is delivered through the outbox, which only a service with a transport drains. A
source that pushes needs neither.

**Why a schedule rather than a lock.** With a reader lock, every instance asked for the lock at each interval only to be told
that another held it, and a source was read again only once its lock lapsed. A schedule is due once for the whole service, shows
its history where every other schedule does, and passes to another instance without a wait.

### A source that pushes {#a-source-that-pushes}

{verified: StorageChangeWorkerTests.TheWorker_DispatchesEachChangeAsItIsPushed_AndStopsQuietlyWhileItWaitsForOneAsync, StorageChangeWorkerTests.EveryInstanceReceives_AtOnce_WithNothingToWaitForAsync, StorageChangeWorkerTests.AFailedReceive_IsReported_AndTriedAgainAfterTheDelayAsync, StorageChangeWorkerTests.EveryReceive_IsAHoldOfTheInstancesRunPermit_AndAStoppedPermitEndsTheWorkerAsync}

`StorageChangeWorker` receives from it on every instance, for as long as the instance runs. The source gives a delivery to one
receiver at a time, so instances share the load. A receive that fails is logged and tried again after `ReceiveRetryDelay`. An
instance that is paused or standing down receives nothing.

### A source that is removed {#a-source-that-is-removed}

{verified: StorageChangePollSchedulerTests.ALeftoverSchedule_IsCanceled_WhenEveryInstanceOnlineRunsOneVersionAsync, StorageChangePollSchedulerTests.ALeftoverSchedule_IsKept_WhileAnotherVersionIsOnline_AndCanceledOnceItIsGoneAsync, StorageChangePollSchedulerTests.WithNoWatchLeft_ItsSchedulesAreStillFoundAndCanceledAsync, StorageChangePollScheduleTests.AServiceThatNoLongerConfiguresTheSource_CancelsItsSchedule_AndOneThatDoesAgainArmsItAsync, StorageChangePollerTests.ATickOfASourceThisInstanceDoesNotRead_DoesNothing_AndSaysSoAsync}

When no watch names a polled source any more, its schedule is canceled at the next start, once every instance online runs one
version of the library and of the application. Until then it is kept, because during a rolling deployment an instance of the
earlier version would otherwise cancel the schedule of a source the newer one has just added. The instance looks again every
`PollInterval`. A tick of a source an instance does not read does nothing and is logged. A source that is configured again
gets its schedule back and reads on from its saved position.

## Checkpoints and deduplication {#checkpoints-and-deduplication}

A ledger per source keeps its position and the provider ids of the changes dispatched. The Postgres drivers keep it in the
service's database (`wh_storage_change_cursors` and `wh_storage_change_dispatched`, migration 1870). Provider ids older than
the deduplication window are forgotten, at most once an hour per instance.

One read resumes at the saved position, passes over every change no watch wants, and hands the batch to the save step, with
the position it was read from.

### One save {#one-save}

{verified: StorageChangeSaveTests.ACrash_WhileATableIsWritten_LosesNothing_AndDispatchesOnceAsync, StorageChangeSaveTests.TwoCallers_WithTheSamePushedChange_DispatchItOnceAsync, StorageChangeSaveTests.TwoCallers_WithOverlappingBatches_DispatchEveryChangeOnceAsync, StorageChangeSaveTests.TwoReaders_OfTheSamePosition_SaveItOnceAsync, DapperStorageChangeSaveTests.ACrash_WhileATableIsWritten_LosesNothing_AndDispatchesOnceAsync, StorageChangeSaveStepTests.APublishThatFails_KeepsTheChangesBeforeIt_AndReportsASaveThatFailsTooAsync, StorageChangeSaveStepTests.ABatchTakenInsideAHandling_IsPublishedOutsideIt_AndLeavesItAsItWasAsync}

`StorageChangeSaveStep` is the one way a batch becomes events, whatever brought it. `SaveAsync(batch, readPosition)`:

1. looks up which of the wanted changes were dispatched before, and skips them;
2. publishes each other change through the dispatcher, in the order read, **with its outbox writes held** and none of this
   service's handlers run;
3. calls `wh_save_storage_changes`, one statement and so one transaction, which moves the position **only if it is still the
   one the batch was read from**, claims the provider ids, stores the held messages through `store_outbox_messages`, so the
   events reach the outbox and the event store as any published event does, and puts the events this service handles in
   [its own inbox](#handlers-run-from-the-inbox) through `store_inbox_messages`;
4. acknowledges the batch to its provider, only after that.

What each interruption leaves:

| The process stops, or the connection is lost | What is saved | What happens next |
|---|---|---|
| Before the save | Nothing | The batch is read or delivered again and dispatched |
| During the save | Nothing: the transaction rolls back | The same |
| After the save commits, before the caller hears of it | Everything | The batch comes again; its ids are found dispatched, and it is acknowledged |
| After the save, before the acknowledgment | Everything | The same |

And what two callers at once do:

| Two callers hold | Outcome |
|---|---|
| The same pushed change | The save that claims its id first dispatches it. The other waits for that save, then drops the change with everything held for it, saves the rest of its batch, and counts a duplicate, not an error |
| Batches read from the same position | The first save moves the position. The other saves nothing, does not acknowledge its batch, and reports `PositionMoved`; its next read starts from the new position |

A source with no position (one that pushes) is protected by the provider ids alone.

**Why one database function rather than a transaction the caller holds open.** Publishing first and recording after, each as
its own commit, dispatches a change again when the process stops between the two. `PublishOnceAsync` does not close that gap:
its claim and its publish are separate commits, so a stop between them loses the event. Writing all of it in one function
works the same on both Postgres drivers, holds the transaction for one round trip, and leaves no order of calls for a new
trigger to get wrong: `IStorageChangeLedger.SaveAsync` is the only way to record a position or an id, and it takes the events
with them.

**A change that cannot be published** stops its batch there. The changes before it are saved, without moving the position, and
the failure is reported. The batch is not acknowledged, and the next attempt starts with
the change that failed. A later change of the same object never overtakes it.

**An event that is published inside another handler's work** (a schedule's tick) gets an id of its own rather than one derived
from that handling. A handling that is run again reads other changes, and an id derived from its place in the handling would
make the store take a new change for a repeat.

### Handlers run from the inbox {#handlers-run-from-the-inbox}

{verified: StorageChangeHandlingTests.AHandler_RunsOnce_FromTheInbox_WithNoTransportAsync, StorageChangeHandlingTests.AHandler_RunsOnce_FromTheInbox_WhenNoOtherServiceSubscribesAsync, StorageChangeHandlingTests.AnEventThatComesBackFromTheTransport_IsNotHandledAgainAsync, StorageChangeHandlingTests.AFailingHandler_IsRetriedAndDeadLettered_AloneAsync, StorageChangeHandlingTests.ARowQueuedWithAFailingOne_IsHandledBeforeItsRetryAsync, StorageChangeHandlingTests.AServiceThatStoppedAfterTheSave_HandlesTheChangeWhenItStartsAsync, StorageChangeHandlingTests.SeveralInstances_HandleEachChangeOnceAsync, DapperStorageChangeHandlingTests.AFailingHandler_IsRetriedAndDeadLettered_AloneAsync}

A service's own receptors of a storage change run from its inbox, after the save. Nothing of the service runs before it, so
a slow or failing receptor holds back neither its batch, nor the source's position, nor the acknowledgment, and a source that
must answer its provider can answer as soon as the save commits.

- **None is lost.** The event is put in the inbox by the transaction that stores it. If the service stops right after, an
  instance runs the receptors when it next starts.
- **Each event succeeds or fails by itself.** Its inbox message is
  [completed only once its receptors succeeded](../work-coordinator/inbox-dispatch#completed-after-handling). One that fails is
  retried with a growing delay and, after `Whizbang:Workers:InboxDispatch:MaxInboxAttempts` attempts, dead-lettered. A
  retry runs the receptors that did not succeed, and possibly ones that did, so a receptor that acts outside the dispatcher
  must tolerate a repeat, as it must for any message. A later change of the same object waits for the retry, unless it was
  already queued when the first one failed ([the rows behind a failed one](../work-coordinator/inbox-dispatch#behind-a-failed-row)).
- **Each event is handled once per service.** The inbox message carries the event's own id. When the event is also published
  to a topic the service receives, the copy that comes back has the same id, and the inbox takes a message once. The instances
  of a service share the inbox, and one of them claims each message.
- **As the system.** The receptor runs under the context the event was published with, the system's for all tenants, which
  strict message security accepts.

An event no receptor, perspective or tag of the service consumes is not put in its inbox. Perspectives and other services
receive the event as they receive any published one. The distribute lifecycle stages (`PreDistribute`, `Distribute`,
`PostDistribute`) do not run for storage changes: the first runs before a message is stored, and a failure in the last would
fail a batch that is saved.

### Without a database {#without-a-database}

{verified: InMemoryStorageChangeLedgerTests.AStoreThatFails_RecordsNothing_AndTheNextSaveSucceedsAsync, InMemoryStorageChangeLedgerTests.TwoSavesOfOneId_AtTheSameTime_SaveItOnceAsync}

With no Postgres driver the ledger is in process (`InMemoryStorageChangeLedger`) and its guarantee is **best effort, within one
process's lifetime**. Callers in the process take turns, so a change two of them hold at once is dispatched once, and a store
that fails records nothing. It cannot span a restart or a second instance: a restart begins each source again from its
beginning and dispatches what it finds there again. There is no inbox either: the service's receptors run as the event is
published, as they do for any event published in process, and one that fails holds back its batch. It suits tests and a service that can handle a change twice.

## How a change becomes an event {#how-a-change-becomes-an-event}

A source reports provider-neutral `StorageChange` values; the save step turns each into the event of its kind
(`StorageChange.ToEvent`), a write as its watch asks for it, and publishes it through the service's `IDispatcher`, by its concrete type, in a scope of its own
(`DispatcherStorageChangePublisher`).

{verified: DispatcherStorageChangePublisherTests.Publish_IsTheSystemsAct_ForNoOneTenantAsync}

It is published **as the system, for no one tenant** (`AsSystem().ForAllTenants()`). No caller's request made the change, and
the provider does not say whose object it is, so a service that requires a caller of every message
([message security](../security/message-security)) would otherwise refuse the event. A handler that knows which tenant an
object belongs to, from its container or path, dispatches what follows for that tenant (`AsSystem().ForTenant(...)`).

## Monitoring {#monitoring}

A monitor (or a test) can wait on these events:

| Event | Raised when |
|---|---|
| `StorageChangePoller.Polled` | A poll of a polled source ended, with a `StorageChangePoll`: the source, how it ended, and how many batches and changes were read and changes dispatched. |
| `StorageChangeWorker.Dispatched` | After every receive from a source that pushes, with a `StorageChangePass`: how many changes were read, dispatched, found already dispatched, and not watched. |
| `StorageChangeWorker.ReceiveFailed` | A receive failed; it is tried again after `ReceiveRetryDelay`. |

A poll's outcome:

| `StorageChangePollOutcome` | Meaning |
|---|---|
| `CaughtUp` | The source had nothing more. |
| `LimitReached` | It read `MaxBatchesPerPoll` batches and left the rest to the next tick. Seen on every poll, the source reports faster than it is read: raise `BatchSize` or `MaxBatchesPerPoll`, or lower `PollInterval`. |
| `Overtaken` | Another reader saved the position first, and this one stopped. |
| `Failed` | A read failed and was logged; the next tick reads again. |
| `NotConfigured` | This instance does not read the source. |

## Writing a source {#writing-a-source}

A storage provider implements `IStorageChangeSource`:

- `Name`: stable and unique among the service's sources; it keys the saved position and a polled source's schedule.
- `Provider` and `Account`: written into every location it reports.
- `Capabilities`: exactly what is true of the source.
- `DescribeFix(missing)`: how to get capabilities the source lacks, as the start refusal quotes it.
- `ReadAsync(cursor, maxChanges)`: the next changes after the cursor, and the position after them (`null` for a source
  with no position). A `Push` source waits a little for a change, since it is read again at once; any other returns at once.
- `AcknowledgeAsync(batch)`: called once every change of the batch is saved, by the save step and by nothing else; a source that is not replayable deletes
  what it delivered.

A provider package registers its source with `AddWhizbangStorageChangeSource`, deciding from its settings when the
container is built (a `StorageChangeSourceSelection` with no source says why).

### A source the provider calls {#a-source-the-provider-calls}

{verified: StorageChangeWebhooksTests.ARequest_IsGivenToTheSourceItsProviderCalls_AndSavedOnceAsync, StorageChangeWorkerTests.APolledSource_ASourceItsProviderCalls_AndOneNoWatchWants_AreNotReceivedFromAsync}

A provider that posts its changes to the service implements `IStorageChangeWebhookSource`, which adds
`HandleAsync(request, save)`. Nothing reads such a source: any instance answers a request, and the save
keeps two that receive the same change from dispatching it twice. The source owns its provider's protocol. It checks who
calls before it reads the body, and answers that a delivery was taken only after `save` returned. The web host's endpoint
(`MapWhizbangStorageChanges`) hands each request to the service's one such source. A provider package refuses to start when
its source is configured and `StorageChangeWebhooks.IsMapped` says no endpoint is.

### The provider contract {#the-provider-contract}

Every source must pass `StorageChangeSourceContractTests` (in `Whizbang.Testing.Contracts`): the provider's test project
inherits it with a source loaded with recorded payloads and the changes it must report from them. It checks that the
source reports exactly those changes in order, in reads no larger than asked; reports only kinds it declares, and that
every declared kind is shown by a recorded change; names its provider, account and a provider id on every change; reads
again from a saved position (replayable) or delivers an acknowledged change once (not replayable); and gives a fix for
every capability it cannot serve. The in-memory source and the Azure sources pass it.

A source that cannot tell a new object from an overwrite declares `ObjectWritten` and reports each write as one. It never
guesses: a watch for `ObjectCreated` relies on every one being new.

## Testing with the in-memory source {#testing-with-the-in-memory-source}

`InMemoryStorageChangeSource` (in `Whizbang.Testing`) stands in for a provider in an application's tests: register it as
an `IStorageChangeSource`, record the changes a test needs, and the worker reads and dispatches them as it would a
provider's.

```csharp{
title: "Recording changes for a test"
description: "An in-memory source declares every kind, ordered, replayable and pushed, by default; record changes and the reader dispatches them."
category: "Testing"
difficulty: "BEGINNER"
tags: ["storage-changes", "testing"]
tests: ["InMemoryStorageChangeSourceTests.Record_GivesEachChangeAnIdAPositionAndTheTimeAsync"]
}
var source = new InMemoryStorageChangeSource("mem", "acct", timeProvider: time);
services.AddSingleton<IStorageChangeSource>(source);

source.Record(StorageChangeKind.ObjectCreated, "uploads", "a.txt");
source.Record(StorageChangeKind.ObjectRenamed, "uploads", "b.txt", previousPath: "a.txt");
```

By default it pushes: a change is dispatched as it is recorded, and the host needs neither a database nor a transport. Create
it with the capabilities a provider has to test a watch against them, without `Replayable` to see a queue's redelivery, or
without `Push` to have it [polled on a schedule](#how-a-polled-source-is-read). `FailNextRead` makes the next read fail, as an
unreachable provider does.

## Related

- [Azure Blob change events](azure-blob-change-events): the change feed and Event Grid sources.
- [Azure Blob Storage](azure-blob): the package and its account.
- [Temporal engine](../temporal/temporal-engine): the schedules polled sources are read by.
- [Configuration reference](../../operations/configuration/configuration-reference#storage-change-events)
- [Error reference](../../operations/diagnostics/error-reference#storage-change-watch-refused)

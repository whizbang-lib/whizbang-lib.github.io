---
title: Event Body Locator
pageType: concept
description: >-
  Every stored event keeps its envelope; a locator on its body row says where the content is. This release knows two
  kinds: Inline (the body is in the row) and Superseded (the body was given up to a newer copy of the event's key).
  Covers the kinds, the BodyNotInline flag, the one resolver under every read, how a Superseded marker is read and
  how a perspective tells it apart, the MarkerReplay setting, what other services receive, archive and restore of a
  stream that holds markers, protected types, and why a locator change never moves an integrity digest.
version: 1.0.0
category: Core Concepts
order: 21
tags: 'events, event-store, body-locator, storage, superseding, markers, EnvelopeOnly, replay, rebuild, integrity'
codeReferences:
  - src/Whizbang.Core/Messaging/EventBodyLocatorKind.cs
  - src/Whizbang.Core/Messaging/EventBodyResolver.cs
  - src/Whizbang.Core/Messaging/EventFlags.cs
  - src/Whizbang.Core/Observability/MessageEnvelope.cs
  - src/Whizbang.Core/Perspectives/ApplyContext.cs
  - src/Whizbang.Core/Lifecycle/SupersedeLayout.cs
  - src/Whizbang.Core/Lifecycle/SupersedeLayouts.cs
  - src/Whizbang.Core/Configuration/SupersedingLayoutOptions.cs
  - src/Whizbang.Core/Workers/PerspectiveWorker.cs
  - src/Whizbang.Data.Postgres/EventBodyLocatorSql.cs
  - src/Whizbang.Data.EFCore.Postgres/EFCoreEventStore.cs
  - src/Whizbang.Data.Dapper.Postgres/DapperPostgresEventStore.cs
  - src/Whizbang.Data.Postgres/Migrations/2020_ASupersededEventKeepsItsEnvelope.sql
  - src/Whizbang.Data.Postgres/Migrations/2021_AnArchivedMarkerReturnsAsAMarker.sql
  - src/Whizbang.Core/Archival/ArchiveChunk.cs
  - src/Whizbang.Data.Postgres/PostgresObjectArchiveStore.cs
  - src/Whizbang.Data.Postgres/DataProtection/PostgresSubjectErasureStore.cs
  - src/Whizbang.Data.Postgres/DataProtection/RestoredSubjectIds.cs
  - src/Whizbang.Data.Postgres/SupersedingHistoryReconcileStep.cs
testReferences:
  - tests/Whizbang.Core.Unit.Messaging.Tests/Messaging/EventBodyResolverTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SupersededMarkerReadTests.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperSupersededMarkerReadTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SupersededMarkerReadTests.Archive.cs
  - tests/Whizbang.Data.Dapper.Postgres.Tests/DapperSupersededMarkerArchiveTests.cs
  - tests/Whizbang.Data.Postgres.DataProtection.Integration.Tests/SupersededMarkerProtectionTests.cs
  - tests/Whizbang.Core.Unit.Perspectives.Tests/Archival/ArchiveChunkTests.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SupersedingEventReaperSqlTests.Layouts.cs
  - tests/Whizbang.Data.EFCore.Postgres.Tests/SupersedingCountsTheKeySqlTests.Layouts.cs
  - tests/Whizbang.Core.Component.Tests/Workers/PerspectiveWorkerUnreadableFetchedRowTests.cs
---

# Event Body Locator

An event is stored in two parts. Its **envelope** is a row in `wh_event_store`: the id, stream, version, type,
timestamps, scope, flags and positions. Its **body** is a row in `wh_event_body`: the content, and the metadata (hops,
correlation, causation).

The envelope is always kept. The body row carries a **locator** that says where the content is. For almost every event
the answer is "right here", and the locator is empty. The locator exists so that an event can give up its content, or
keep it somewhere else, without losing its place in the stream: its id, its version, its time and what caused it stay
readable.

In this release one thing uses it: a [superseding](./superseding-events) type on the
[`EnvelopeOnly` layout](./superseding-events#layouts), whose older copies give up their bodies to the newest copy of
their key.

```mermaid{caption="An event's envelope row is always kept; its body row holds the content, or a locator that names the newer copy the content was given up to." tests=["SupersedingEventReaperSqlTests.Reap_EnvelopeOnly_KeepsTheEnvelopeWithItsVersionTimestampAndCausation_AndPointsAtTheNewerCopyAsync"]}
flowchart LR
  subgraph V1["Event v1 (older copy of key k)"]
    E1["wh_event_store: id, stream, version, type, time, flags (BodyNotInline)"] --> B1["wh_event_body: event_data NULL, metadata kept, locator_kind 3, locator_target = v2"]
  end
  subgraph V2["Event v2 (newest copy of key k)"]
    E2["wh_event_store: id, stream, version, type, time, flags"] --> B2["wh_event_body: event_data, metadata, no locator (Inline)"]
  end
  B1 -.->|"read as"| B2
  class E1,E2 layer-core
  class B1,B2 layer-read
```

## Kinds {#kinds}

The locator is two columns on `wh_event_body`: `locator_kind` (a `smallint`) and `locator_target` (a `uuid`).

| Kind | `locator_kind` | `event_data` | `locator_target` | A read returns |
|---|---|---|---|---|
| **Inline** | `NULL` | the body | `NULL` | the body |
| **Superseded** | `3` | `NULL`; the metadata stays | the newer copy that replaced this one when it was converted | [a marker](#superseded): the newest value of the key |

In code the kind is `Whizbang.Core.Messaging.EventBodyLocatorKind { Inline = 0, Superseded = 3 }`.

{verified: SupersedingEventReaperSqlTests.Reap_EnvelopeOnly_KeepsTheEnvelopeWithItsVersionTimestampAndCausation_AndPointsAtTheNewerCopyAsync, SupersedingEventReaperSqlTests.AnEventBody_WithNeitherContentNorALocator_IsRefusedAsync}

| Choice | Reason | Verified |
|---|---|---|
| Inline is stored as `NULL`, not as a number. | Every row stored before the locator, and every row stored whole since, is already Inline: adding the locator rewrote nothing, and an inline row costs nothing. | |
| `event_data` is nullable, under a check (`ck_event_body_inline_or_located`): a row with no content must have a locator. | A body can be absent only on purpose. A row with neither content nor a locator is refused when it is written. | {verified: SupersedingEventReaperSqlTests.AnEventBody_WithNeitherContentNorALocator_IsRefusedAsync} |
| The kind is a number, with no constraint over its values. | Later kinds (a body stored as a difference from a base, a body in the archive store, a body whose key was destroyed, a body shared by its content, an archived body released by thinning or by retention) are new numbers, with no change to the column. They are not in this release, which knows Inline and Superseded only. | |
| A kind this release does not know stops the read. It is never read as Inline. | A newer release wrote it. Reading past it would return an event with no content as if it had some. See [unknown event body locator](../../operations/diagnostics/error-reference#unknown-event-body-locator). | {verified: EventBodyResolverTests.Resolve_AKindThisReleaseDoesNotKnow_IsRefused_NamingTheEventAndTheKindAsync} |

The locator was added by migration `2020_ASupersededEventKeepsItsEnvelope.sql`. Rolling it back is lossy: its reverse restores removal and drops the locator, so a copy already converted keeps its envelope and is read as an event with no body.

## The flag {#the-flag}

An event whose body is not inline carries `EventFlags.BodyNotInline` (bit 10, `1024`) on its envelope row. The flag is
set where the locator is written: in this release, by the superseded-event reaper when it converts an older copy. No
writer of events sets it.

| Choice | Reason |
|---|---|
| The flag is on the envelope row, not only on the body row. | A read knows from the row it already has whether the locator must be looked at, so every other read pays nothing. |
| No integrity digest and no eligibility rule reads it. | Where a body is stored is not part of what an event is ([integrity](#integrity)). |
| It never leaves the service. | The locator is local storage; the bit is removed from the flags of an event that is sent to another service ([other services](#other-services)). |

## The read path {#the-read-path}

One resolver, `Whizbang.Core.Messaging.EventBodyResolver`, sits under every read of a stored event, so no reader needs
to know where a body is stored:

- **The event store reads of both Postgres drivers**: `ReadAsync`, `ReadPolymorphicAsync`,
  `ReadPolymorphicManyAsync`, `GetEventsBetweenAsync` and `GetEventsBetweenPolymorphicAsync`. Replay, rewind and
  rebuild read through these.
- **The perspective drain's fetch.**
- **The fetch of events by id**, which the collective applier uses.
- **The redelivery selection** ([other services](#other-services)).

```mermaid{caption="A read joins the body row as before; only the events whose body row came back with no content are resolved, all of one read's in one statement." tests=["SupersededMarkerReadTests.Read_AMarker_ReplaysTheNewerBodyAtItsOwnPosition_WithTheMarkerContextSetAsync", "EventBodyResolverTests.Resolve_AKindThisReleaseDoesNotKnow_IsRefused_NamingTheEventAndTheKindAsync"]}
flowchart TD
  R["A read fetches envelope rows joined to their body rows"] --> C{"Did the body row come back with content?"}
  C -->|"yes (Inline)"| I["Return the event with its own body. No extra statement"]
  C -->|"no"| L["Resolve every such event of the read in one statement"]
  L --> K{"Locator kind"}
  K -->|"Superseded"| S{"MarkerReplay of the marker's type"}
  S -->|"Deliver"| N{"Is a copy of the key, in the marker's lane, still stored whole?"}
  N -->|"yes"| M["Return the newest such copy's payload at the marker's position, with BodyMarker set"]
  N -->|"no"| P["Pass over the event, log a Warning by event id"]
  S -->|"Skip"| Q["Pass over the event"]
  K -->|"a kind this release does not know"| X["Stop the read: UnknownEventBodyLocatorException"]
  class R,L layer-core
  class I,M layer-read
  class P,Q,X layer-command
```

| Choice | Reason | Verified |
|---|---|---|
| An inline event pays nothing. A read joins the body row as before, and only the events whose body row came back with no content are resolved: all of a read's in one statement (`EventBodyLocatorSql`), and no statement when there are none. | Almost every event is inline. The common read must cost what it cost before the locator. | {verified: SupersededMarkerReadTests.Read_AMarker_ReplaysTheNewerBodyAtItsOwnPosition_WithTheMarkerContextSetAsync} |
| One resolver under every read. | A reader that resolved bodies its own way would read a marker as a missing body, or a later kind as an empty event. With one resolver, a new kind is taught in one place. | {verified: SupersededMarkerReadTests.Read_AMarker_ReplaysTheNewerBodyAtItsOwnPosition_WithTheMarkerContextSetAsync, DapperSupersededMarkerReadTests.TheDrainFetch_ReadsAMarkerAsTheNewerBody_WithTheMarkerContextAsync} |
| The EF Core store streams rows as before until the first row whose body is not inline. From there it takes the rest of that read to its end, resolves those rows together, and returns them in order. | One statement runs on a connection at a time, so the resolving statement cannot run while the read's own rows are still streaming. A read with no marker streams exactly as before. | |

### A Superseded marker {#superseded}

An event that gave up its body is a **marker**. It is read as **the newest copy of its key, in its lane, that is still
stored whole**. "Newer" means the origin's order, the same order
[superseding](./superseding-events#redelivered-copies) uses everywhere, and the copy is found once per key per read.

The read returns the event:

- **at the marker's own position**, with the marker's own id, version, metadata and timestamps;
- **carrying the newer copy's payload**, under the newer copy's type name. In a
  [superseding group](./superseding-events#superseding-groups) that type may differ from the type the marker was
  stored as, and a polymorphic read matches its type list against the newer copy's type;
- **with the marker context set** ([marker replay](#marker-replay)).

{verified: SupersededMarkerReadTests.Read_AMarker_ReplaysTheNewerBodyAtItsOwnPosition_WithTheMarkerContextSetAsync}

| Case | What the read does | Verified |
|---|---|---|
| The marker's type is on `MarkerReplay: Deliver` (the default) | Returns the marker as above | {verified: SupersededMarkerReadTests.Read_AMarker_ReplaysTheNewerBodyAtItsOwnPosition_WithTheMarkerContextSetAsync} |
| The marker's type is on `MarkerReplay: Skip` | Passes over it: the read returns nothing at that position | {verified: SupersededMarkerReadTests.TheDrainFetch_ReadsAMarkerAsTheNewerBody_WithTheMarkerContext_AndPassesOverOneItsTypeSkipsAsync} |
| None of the key's copies is stored whole any more (for example, its newer copy was removed by a cut) | Passes over it, and logs a Warning that names the event id | |
| The locator is of a kind this release does not know | Stops with [`UnknownEventBodyLocatorException`](../../operations/diagnostics/error-reference#unknown-event-body-locator) | {verified: EventBodyResolverTests.Resolve_AKindThisReleaseDoesNotKnow_IsRefused_NamingTheEventAndTheKindAsync} |

The marker reads the **newest** whole copy, not the copy its `locator_target` named when it was converted. The target
records what replaced the marker at that moment; a later copy of the key replaces that one in turn, and every marker
of the key then reads the later copy.

**In the perspective drain**, a marker the read passes over is completed without applying. It is not failed and not
dead-lettered, and the perspective worker logs it at Debug (EventId 106). See
[unreadable stored events](../../operations/workers/perspective-worker#unreadable-stored-events).

{verified: PerspectiveWorkerUnreadableFetchedRowTests.AMarkerTheReadPassesOver_IsCompletedWithoutApplying_AndNeitherFailedNorDeadLetteredAsync}

## Marker replay {#marker-replay}

A superseding type is latest-wins: each event holds the whole state of its key. So applying the newest value at an
older position, and again at its own, gives the same model, and a perspective needs no change to replay a stream that
holds markers.

Code that must tell a marker from an event read with its own body reads the marker context: on the envelope of a read
(`MessageEnvelope<T>.BodyMarker`), and inside a perspective's `Apply` (`ApplyContext.Current.BodyMarker`). Both are
null for an event read with its own body, and set on a marker:

```csharp{
title: "The marker context of a read event"
description: "The record a read sets on MessageEnvelope<T>.BodyMarker when the payload it carries is another event's."
framework: "NET10"
category: "Core Concepts"
difficulty: "INTERMEDIATE"
tags: ["events", "body-locator", "markers", "envelope"]
unverified: "Type signature shown for reference; the read that sets it is verified under A Superseded marker"
}
public sealed record EventBodyMarker(
    EventBodyLocatorKind Kind,
    Guid SourceEventId,
    string SourceEventType);
```

| Property | Meaning |
|---|---|
| `Kind` | Why the event has no body of its own: `EventBodyLocatorKind.Superseded` |
| `SourceEventId` | The event whose payload the envelope carries: the newest copy of the key that is still stored whole |
| `SourceEventType` | That event's stored type name, which is the payload's type |

A perspective reads the same marker inside its `Apply`, through `ApplyContext.Current.BodyMarker`: null for an event
applied with its own body, set when the event being applied is a marker. A live apply never sees one (an event is
converted only after every perspective that consumes it has applied it); a rewind, a rebuild and a replay of the stream
see it for each converted event. A perspective that counts updates, for example, must not count a marker as one:

```csharp{
title: "Telling a marker apart inside a perspective's Apply"
description: "A perspective that counts updates reads the marker context of the event being applied, so a converted copy replayed as the newer value is not counted as an update of its own."
framework: "NET10"
category: "Core Concepts"
difficulty: "INTERMEDIATE"
tags: ["perspectives", "body-locator", "markers", "superseding", "replay"]
tests: ["ApplyContextTests.Enter_WithAMarker_MakesItCurrentUntilTheScopeIsDisposed_AndWithoutOneThereIsNoneAsync", "RebuildCreatedAtIntegrationTests.ARebuild_AppliesAMarkerAsTheNewerValue_WithTheMarkerContext_AndGivesTheModelTheLiveRunGaveAsync"]
}
public sealed class EmbeddingStatsPerspective : IPerspectiveFor<EmbeddingStats, DocumentEmbeddingUpdated> {
  public EmbeddingStats Apply(EmbeddingStats current, DocumentEmbeddingUpdated @event) =>
    ApplyContext.Current.BodyMarker is null
      ? current with { Updates = current.Updates + 1, Model = @event.Model }
      : current with { Model = @event.Model };
}
```

{verified: ApplyContextTests.Enter_WithAMarker_MakesItCurrentUntilTheScopeIsDisposed_AndWithoutOneThereIsNoneAsync, RebuildCreatedAtIntegrationTests.ARebuild_AppliesAMarkerAsTheNewerValue_WithTheMarkerContext_AndGivesTheModelTheLiveRunGaveAsync}

Code that reads a stream itself has the envelope, so the check is one line there too:

```csharp{
title: "Ignoring markers when reading a stream"
description: "Reads the envelope of each event of a stream and skips the ones whose payload is a newer copy's, so an older position is not counted as an update of its own."
framework: "NET10"
category: "Core Concepts"
difficulty: "INTERMEDIATE"
tags: ["event-store", "body-locator", "markers", "superseding", "replay"]
unverified: "Illustrative consumer code; the BodyMarker value it reads is verified under A Superseded marker"
}
public static class EmbeddingHistory {
  public static async Task<int> CountUpdatesAsync(
      IEventStore eventStore, Guid documentId, CancellationToken cancellationToken) {
    var updates = 0;
    await foreach (var envelope in eventStore.ReadAsync<DocumentEmbeddingUpdated>(
        documentId, fromSequence: 0, cancellationToken)) {
      if (envelope.BodyMarker is not null) {
        // The payload is the newer copy's (envelope.BodyMarker.SourceEventId), read at this older position.
        continue;
      }
      updates++;
    }
    return updates;
  }
}
```

Keep in mind the [full-state rule](./superseding-events#full-state-payloads-only): a derivation that depends on an
older copy's own value cannot be rebuilt once that value has been given up, marker context or not.

### Passing over markers {#passing-over-markers}

A type whose consumers should never see markers can opt out, in configuration:

```json{
title: "Passing over the markers of one event type"
description: "Every read of this service returns nothing at the position of a converted copy of this type, as under the RemoveOlder layout, while the stored envelope stays."
category: "Configuration"
difficulty: "INTERMEDIATE"
tags: ["superseding", "body-locator", "markers", "configuration"]
tests: ["SupersededMarkerReadTests.TheDrainFetch_ReadsAMarkerAsTheNewerBody_WithTheMarkerContext_AndPassesOverOneItsTypeSkipsAsync"]
}
{
  "Whizbang": {
    "EventStore": {
      "Superseding": {
        "Types": {
          "MyApp.Documents.DocumentEmbeddingUpdated": {
            "Layout": "EnvelopeOnly",
            "MarkerReplay": "Skip"
          }
        }
      }
    }
  }
}
```

| `MarkerReplay` | A read of a marker of the type |
|---|---|
| `Deliver` (the default) | Returns it as the newest copy of its key, at the marker's position, with `BodyMarker` set |
| `Skip` | Passes over it: the read returns nothing at that position, as under `RemoveOlder` |

The setting is `Whizbang:EventStore:Superseding:Types:<Type>:MarkerReplay`, and the enum is
`Whizbang.Core.Lifecycle.MarkerReplay { Deliver, Skip }`. The type is the marker's own stored type, which in a
superseding group may differ from the type of the copy it would have been read as. The
[startup report](./superseding-events#startup-report) names each type's marker replay.

## Other services {#other-services}

The locator is local storage. **Another service always receives a full event.**

- **The redelivery selection leaves a marker out.** A marker has no body of its own to send. The newest copy of its
  key, which the selection does include, carries the key's value.
- **The flag never travels.** `BodyNotInline` is removed from the flags of an event sent to another service.

Each service chooses its own layouts, and what one service converted says nothing about another's copies.

{verified: SupersededMarkerReadTests.Redelivery_LeavesOutAMarker_AndSendsTheNewestCopyOfItsKeyWholeAsync}

## Integrity {#integrity}

A locator change is storage, not cleanup. The envelope is present, so the event is present.

A superseding key is [counted once](./superseding-events#the-digest-counts-the-key), by its anchor: the oldest copy
of the key that the lane holds. A converted copy keeps its row, so it stays the anchor where it always was:

- No digest, seal or origin generation moves.
- Nothing is refolded, and nothing is re-verified.
- A service on `EnvelopeOnly`, a service on `RemoveOlder` and a service that keeps every copy whole fold the same
  digest for the same keys. Two services may choose different layouts for one type and still compare equal.
- The layout is not part of the integrity rule fingerprint, and the rule-semantics version did not change.

{verified: SupersedingCountsTheKeySqlTests.Reap_EnvelopeOnly_LeavesTheDigestTheSealsAndTheGenerationAsTheyWereAsync, SupersedingCountsTheKeySqlTests.AfterAnEnvelopeOnlyReap_TheHealAndTheSealRecheckFindNoDrift_AndStillFindALossAsync, SupersedingCountsTheKeySqlTests.AKeyKeptAsAnEnvelope_CountsAsOneRemovedAndAsOneKeptWholeAsync}

| Choice | Reason | Verified |
|---|---|---|
| The digest follows what an event is, never where its body is stored. | If storage moved a digest, a service could not change a layout without its consumers re-verifying, and two services could not choose differently. | {verified: SupersedingCountsTheKeySqlTests.AKeyKeptAsAnEnvelope_CountsAsOneRemovedAndAsOneKeptWholeAsync} |
| A genuine loss next to a converted copy is still found. | Keeping the envelope must not hide a missing event: the heal and the seal re-check find no drift after a conversion, and still find a loss. | {verified: SupersedingCountsTheKeySqlTests.AfterAnEnvelopeOnlyReap_TheHealAndTheSealRecheckFindNoDrift_AndStillFindALossAsync} |

## Archive and restore {#archive-and-restore}

A stream that holds markers is archived and restored like any other. **A marker leaves as a marker and returns as
one.**

- **The archive carries the locator.** Each archived event keeps its `BodyNotInline` flag (in its flags), its locator
  (`locator_kind`, `locator_target`) and what makes a superseding copy readable: its key, its group and the place it
  inherited from a removed older copy. Both archive stores carry them: the table store in `wh_event_archive`, and the
  object stores on each [line of an object](./archive-store#azure-blob-object-format).
- **A restore puts every one of them back.** The marker returns with no content, its own metadata and its locator, so
  it is read as the newest whole copy of its key, at its own position, exactly as before the archive. Each whole copy
  returns with its key, so a newer copy still supersedes it.
- **No digest moves.** A restore gives each bucket back what its archive carried, and the restored rows fold to the
  same digest they had before the archive.
- **A prefix archive may take the marker and leave the copy it is read as.** The restore brings the marker back beside
  that copy.
- **An archive written before the locator was carried reads as before.** It holds no locator and no key: an event
  archived whole restores whole, and an event archived after its body was removed restores without a body. Nothing is
  made a marker by a restore.

{verified: SupersededMarkerReadTests.ArchiveThenRestore_OfAStreamWithAMarker_BringsItBackAsAMarker_ReadAsTheNewestWholeCopy_WithEveryDigestAsBeforeAsync, SupersededMarkerReadTests.APrefixArchive_ThatTakesOnlyTheMarker_ThenARestore_BringsItBackBesideTheCopyItReadsAsAsync, SupersededMarkerReadTests.ARestore_OfAnArchiveWrittenBeforeLocatorsWereCarried_ReadsAsBeforeAsync, DapperSupersededMarkerArchiveTests.ArchiveToObjects_ThenRestore_BringsTheMarkerBackAsAMarker_ReadAsTheNewestWholeCopy_WithEveryDigestAsBeforeAsync}

| Choice | Reason | Verified |
|---|---|---|
| The archive carries the locator and the key as columns of their own, left out of an object's line when an event has none. | A line without them encodes to the bytes an earlier release wrote, so an object's name (which holds its hash) does not change for an event that is not superseding, and an earlier object reads as before. | {verified: ArchiveChunkTests.TheLocatorAndTheSupersedingKey_RoundTrip_AndAnOlderLineReadsWithNoneAsync} |
| An object sent ahead of its archive holds the same lines the archive stages. | The write then sends nothing again: what was read from the hot store and what the archive moves are the same bytes, locator and key included. | {verified: DapperSupersededMarkerArchiveTests.AnObjectSentAhead_HoldsTheLinesTheArchiveStages_SoTheWriteSendsNothingAgain_AndTheRestoreBringsTheMarkerBackAsync} |

The columns were added by migration `2021_AnArchivedMarkerReturnsAsAMarker.sql`. Rolling it back is lossy: a stream
archived meanwhile loses the key and the locator of its superseding copies, and restores as it did before.

A read through the archive without a restore ([archive-aware reads](./archive-store)) returns an archived marker as
an event with no content, which is passed over; restore the stream to read it as the newest whole copy of its key.

## Protected events {#protected-events}

A type may be both superseding and [protected](../security/subject-data-protection). A marker of such a type holds
no protected content: the content went when the copy was converted, and the newest whole copy of its key holds the
subject's data.

- **Key rotation passes over a marker.** [Eager re-encryption](../security/subject-data-protection#eager-re-encryption)
  re-seals the stored values of a subject's events. A marker has none, so it is left out, and the whole copy of its key
  is re-sealed as itself.
- **A restore names subjects from the whole copies.** When a restored event's row names no subject, the subject is
  read from its payload. A marker has no payload and is left as it is; the whole copy of its key, in the same stream,
  names the subject, so the [erasure cascade](../security/subject-data-protection#the-erasure-cascade) reaches the
  stream.

{verified: SupersededMarkerProtectionTests.ReadEvents_OfASubjectWithAConvertedCopy_ReturnsTheWholeCopy_AndPassesOverTheMarkerAsync, SupersededMarkerProtectionTests.Fill_OnARestoredStreamWithAConvertedCopy_NamesTheWholeCopysSubjects_AndLeavesTheMarkerAsync}

## Other reads of a stored body {#other-reads-of-a-stored-body}

Every part of the library that reads a stored body either resolves a marker through the one resolver, leaves it out
because it has nothing of its own, or is written so that a body with no content reads as no content:

- **A type that joins a superseding group later** has its stored copies stamped with the group. A marker is stamped
  too, and keeps the key it is stored with, since it has no payload to read a key from.
- **The vector history pass** packs and unpacks stored bodies in place. A marker has none and is left as it is.

{verified: SupersedingGroupSqlTests.Reconcile_ACopyAlreadyConverted_OfATypeThatJoinsAGroupLater_IsReStampedWithItsStoredKeyAsync, PackedVectorHistorySqlTests.Pack_AndUnpack_ACopyThatGaveUpItsBody_IsLeftAsItIsAsync}

## Limits {#limits}

- **An object archived by an instance of an earlier release carries no locator.** During a rolling deploy, a stream
  that holds markers and is archived to an object store by an instance still on the earlier release restores with its
  markers as events with no body. Upgrade every instance before setting a type to `EnvelopeOnly`.
- **A rolling deploy.** An instance of an earlier release does not know the locator: it reads a marker as an event
  with no body, and its perspective worker reports a missing body. Upgrade every instance before setting a type to
  `EnvelopeOnly`.
- **Rolling the migration back is lossy.** Its reverse restores removal and drops the locator, so a copy already
  converted keeps its envelope and is read as an event with no body.
- **Only Inline and Superseded are in this release.** The other layouts and kinds (a layered body, an archived body,
  an erased body, a shared body, and the cold tier) are not in this release.

## Related

- [Superseding Events](./superseding-events.md), for layouts, the reaper and its gates
- [Event Store](./event-store.md)
- [Perspective worker: unreadable stored events](../../operations/workers/perspective-worker.md#unreadable-stored-events)
- [Configuration reference: superseding layouts](../../operations/configuration/configuration-reference.md#superseding-layout-options)
- [Error reference: unknown event body locator](../../operations/diagnostics/error-reference.md#unknown-event-body-locator)
- [Stream integrity](../../resilience/stream-integrity.md)
